import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, type RefObject } from 'react'
import { groundPath, groundY, pushFrom, SCROLL_RATIO, STAGE_HEIGHT, WALKER_AT, type BubbleBox, type Layout, type StopId } from './layout'
import { Walker } from './walker'

gsap.registerPlugin(ScrollTrigger)

type Refs = {
  hero: RefObject<HTMLElement | null>
  track: RefObject<HTMLElement | null>
  world: RefObject<HTMLDivElement | null>
  backdrop: RefObject<HTMLDivElement | null>
  figure: RefObject<SVGSVGElement | null>
  marker: RefObject<HTMLSpanElement | null>
}
export type SceneApi = {
  /** Amène un rectangle de l'écran entièrement dans la vue. */
  reveal: (r: DOMRect) => void
  goTo: (stop: StopId) => void
  /** Place directement la scène à une étape, sans défiler jusque-là. */
  jump: (stop: StopId) => void
  /** Fait de la place à la bulle ouverte et l'amène dans la vue ; null quand tout est refermé. */
  open: (bubble: BubbleBox | null) => void
}
type Events = { onMove: () => void; onStop: (stop: StopId) => void }

const isLocked = () => document.documentElement.classList.contains('locked')

/** Trajet du bonhomme entre l'accueil et le début du chemin, en unités. */
function buildTrail(from: { x: number; y: number }, to: { x: number; y: number }) {
  const c1 = { x: from.x + 10, y: from.y + 330 }
  const c2 = { x: to.x - 440, y: to.y - 20 }
  const N = 120
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N
    const k = 1 - t
    const at = (a: 'x' | 'y') => k ** 3 * from[a] + 3 * k * k * t * c1[a] + 3 * k * t * t * c2[a] + t ** 3 * to[a]
    return { x: at('x'), y: at('y'), walked: 0 }
  })
  // Distance de marche signée jusqu'à l'arrivée : il se tourne vers l'endroit où il va.
  for (let i = N - 1; i >= 0; i--) {
    const a = pts[i]
    const b = pts[i + 1]
    a.walked = b.walked - Math.hypot(b.x - a.x, b.y - a.y) * 0.8 * (b.x >= a.x ? 1 : -1)
  }
  return {
    d: `M${from.x} ${from.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${to.x} ${to.y}`,
    at(t: number) {
      const f = t * N
      const i = Math.min(N - 1, Math.floor(f))
      const mix = (k: 'x' | 'y' | 'walked') => pts[i][k] + (pts[i + 1][k] - pts[i][k]) * (f - i)
      return { x: mix('x'), y: mix('y'), walked: mix('walked') }
    },
  }
}

/** Défilement vertical → descente depuis l'accueil, puis déplacement horizontal du décor. */
export function useScene(enabled: boolean, layout: Layout, refs: Refs, api: RefObject<SceneApi | null>, events: Events) {
  useEffect(() => {
    if (!enabled) return
    const { stops, width: worldWidth, hatAt } = layout
    const root = document.documentElement
    const hero = refs.hero.current!
    const track = refs.track.current!
    const stage = track.firstElementChild as HTMLElement
    const world = refs.world.current!
    const backdrop = refs.backdrop.current!
    const figure = refs.figure.current!
    const marker = refs.marker.current!
    const segments = [...marker.parentElement!.querySelectorAll<HTMLElement>('.progress i')]
    const heroTrail = hero.querySelector('.trail path')!
    const worldTrail = world.querySelector('.trail-end')!
    const ground = world.querySelector('.ground')!
    const walker = new Walker(figure)
    const state = { p: 0 }

    let unit = 1
    let width = 0
    let height = 0
    let view = 0 // largeur visible, en unités
    let travel = 0 // déplacement total, en unités
    let floorTop = 0 // haut de la scène dans la page, en px
    let trail = buildTrail({ x: 0, y: 0 }, { x: 1, y: 1 })
    let moved = false
    let stop: StopId | null = null
    // Bulle ouverte : ce qui commence après `from` est décalé de `by` unités.
    let push = { from: Infinity, by: 0 }
    const shiftOf = (x: number) => (x > push.from ? push.by : 0)

    const placed = [...world.querySelectorAll<HTMLElement>('[data-at]')].map((el) => ({
      el,
      at: Number(el.dataset.at),
      x: Number(el.closest<HTMLElement>('[style*="--x"]')!.style.getPropertyValue('--x')),
    }))
    const reveals = [...placed]

    const measure = () => {
      width = stage.clientWidth
      height = stage.clientHeight
      unit = Math.min(height / STAGE_HEIGHT, width / 1200)
      view = width / unit
      travel = Math.max(0, worldWidth + push.by - view)
      root.style.setProperty('--u', `${unit}px`)
      track.style.height = `${height + travel * unit * SCROLL_RATIO}px`
      floorTop = 2 * height - STAGE_HEIGHT * unit
      const end = view * WALKER_AT
      // Pieds du bonhomme sur l'accueil : voir .hero-link dans styles.css.
      trail = buildTrail({ x: view * 0.47, y: 716 - floorTop / unit }, { x: end, y: groundY(end) })
      heroTrail.setAttribute('d', trail.d)
      heroTrail.setAttribute('transform', `translate(0 ${floorTop}) scale(${unit})`)
      worldTrail.setAttribute('d', trail.d)
      ground.setAttribute('d', groundPath(end + 13, worldWidth + layout.maxPush + 40))
      walker.reset()
    }
    measure()

    const tween = gsap.to(state, {
      p: 1,
      ease: 'none',
      scrollTrigger: { trigger: track, start: 'top top', end: 'bottom bottom', scrub: 0.45, onRefreshInit: measure },
    })

    // --- Flèches du clavier ---
    let held = 0
    let pressed = false
    let pressedAt = 0
    let velocity = 0

    const tick = (time: number, deltaMs: number) => {
      const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000))
      if (held) {
        const active = pressed || time - pressedAt < 0.22
        velocity += ((active ? held * 1050 : 0) - velocity) * (1 - Math.exp(-10 * dt))
        window.scrollBy(0, velocity * dt * unit * SCROLL_RATIO)
        if (!active && Math.abs(velocity) < 12) held = velocity = 0
      }
      const offset = state.p * travel
      world.style.transform = `translate3d(${-offset * unit}px,0,0)`
      backdrop.style.transform = `translate3d(${-offset * unit * 0.72}px,0,0)`

      // Bonhomme : sur le sentier de descente, puis sur le chemin.
      const down = Math.min(1, Math.max(0, window.scrollY / height))
      let d = offset + view * WALKER_AT
      let px = width * WALKER_AT
      let py = height - STAGE_HEIGHT * unit
      if (down < 1 && offset < 1) {
        const at = trail.at(down)
        d = view * WALKER_AT + at.walked
        px = at.x * unit
        py = floorTop + (at.y - groundY(d)) * unit - window.scrollY
      }
      figure.style.transform = `translate3d(${px}px,${py}px,0)`
      walker.update(d, dt, time, down < 1 ? null : hatAt(d > push.from + push.by ? d - push.by : Math.min(d, push.from)), travel - offset < 40)

      const edge = down > 0.35 ? offset + view * 0.93 : -1
      for (let i = reveals.length - 1; i >= 0; i--) {
        if (reveals[i].at + shiftOf(reveals[i].x) < edge) {
          reveals[i].el.classList.add('in')
          reveals.splice(i, 1)
        }
      }

      // Frise : le repère avance régulièrement entre deux étapes.
      let i = stops.length - 1
      const goal = (k: number) => Math.min(travel, Math.max(0, stops[k][1] + shiftOf(stops[k][1])))
      while (i > 0 && offset < goal(i) - 2) i--
      const next = Math.min(stops.length - 1, i + 1)
      const span = goal(next) - goal(i)
      const f = i + (span > 0 ? Math.min(1, Math.max(0, (offset - goal(i)) / span)) : 0)
      marker.style.transform = `translate3d(${(f / (stops.length - 1)) * 100}%,0,0)`
      segments.forEach((s, k) => {
        s.style.transform = `scaleX(${Math.min(1, Math.max(0, f - k))})`
      })
      // La phase change dès que le nouveau blob arrive vers le bonhomme.
      let phase = i
      if (next > i && offset > goal(next) - 480 * unit) phase = next
      if (stops[phase][0] !== stop) {
        stop = stops[phase][0]
        events.onStop(stop)
      }
      if (!moved && offset > 4) {
        moved = true
        events.onMove()
      }
    }

    // --- Déplacements automatiques : frise, focus, ouverture d'une bulle ---
    const auto = { y: 0 }
    const glide = (offset: number) => {
      const top = track.getBoundingClientRect().top + window.scrollY
      const y = top + Math.min(travel, Math.max(0, offset)) * unit * SCROLL_RATIO
      auto.y = window.scrollY
      held = velocity = 0
      gsap.to(auto, {
        y,
        duration: Math.min(2.4, Math.max(0.7, Math.abs(y - auto.y) / (4200 * unit))),
        ease: 'power2.inOut',
        overwrite: true,
        onUpdate: () => window.scrollTo(0, auto.y),
      })
    }
    const stopGlide = () => gsap.killTweensOf(auto)
    const stopX = (id: StopId) => {
      const x = stops.find((s) => s[0] === id)?.[1] ?? 0
      return x + shiftOf(x)
    }
    /** Cale le décor sur le défilement réel, sans l'amorti habituel. */
    const settle = () => {
      const trigger = tween.scrollTrigger!
      trigger.refresh()
      trigger.getTween()?.progress(1)
      // Sa progression peut être périmée d'une image : on part du défilement réel.
      tween.progress(gsap.utils.clamp(0, 1, (window.scrollY - trigger.start) / (trigger.end - trigger.start)))
    }
    api.current = {
      open: () => {},
      goTo: (id) => glide(stopX(id)),
      jump: (id) => {
        stopGlide()
        const top = track.getBoundingClientRect().top + window.scrollY
        window.scrollTo(0, top + Math.min(travel, stopX(id)) * unit * SCROLL_RATIO)
        settle()
        walker.reset()
      },
      reveal: (r) => {
        const margin = 24 * unit
        const shift = r.left < margin ? r.left - margin : r.right > width - margin ? r.right - width + margin : 0
        const above = track.getBoundingClientRect().top > 2
        if (shift || above) glide(state.p * travel + shift / unit)
      },
    }

    api.current.open = (bubble) => {
      const before = push.by
      push = bubble ? { from: pushFrom(bubble), by: bubble.push } : { from: Infinity, by: 0 }
      for (const { el, x } of placed) {
        const by = shiftOf(x)
        el.style.setProperty('--shift', `${by}`)
        // Le panneau reste planté sur le chemin, qui n'est pas plat.
        if (el.classList.contains('signpost')) {
          const foot = x + el.offsetWidth / unit / 2
          el.style.setProperty('--lift', `${groundY(foot + by) - groundY(foot)}`)
        }
      }
      if (push.by !== before) {
        // Le parcours s'allonge : on recale le défilement sans bouger le décor.
        settle()
      }
      if (bubble) {
        const left = (bubble.open.x - state.p * travel) * unit
        api.current?.reveal(new DOMRect(left, 0, bubble.open.w * unit, 1))
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (isLocked() || e.ctrlKey) return
      stopGlide()
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault()
        window.scrollBy(0, e.deltaX * SCROLL_RATIO)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (isLocked() || e.altKey || e.ctrlKey || e.metaKey) return
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (!d) {
        if (/^(Arrow|Page|Home|End| )/.test(e.key)) stopGlide()
        return
      }
      e.preventDefault()
      stopGlide()
      if (!e.repeat) pressedAt = gsap.ticker.time
      held = d
      pressed = true
    }
    const release = () => {
      pressed = false
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if ((e.key === 'ArrowRight' && held === 1) || (e.key === 'ArrowLeft' && held === -1)) release()
    }
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement
      if (!el.matches(':focus-visible') || el.closest('dialog')) return
      // Taille finale, même si l'élément n'est pas encore apparu (il est alors réduit autour de son centre).
      const box = el.closest<HTMLElement>('[data-at]') ?? el
      const r = box.getBoundingClientRect()
      const w = box.offsetWidth
      api.current?.reveal(new DOMRect(r.left + (r.width - w) / 2 - 20 * unit, r.top, w + 60 * unit, r.height))
    }

    gsap.ticker.add(tick)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', stopGlide, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', release)
    world.addEventListener('focusin', onFocus)
    return () => {
      gsap.ticker.remove(tick)
      stopGlide()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', stopGlide)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', release)
      world.removeEventListener('focusin', onFocus)
      tween.scrollTrigger?.kill()
      tween.kill()
      api.current = null
      track.style.removeProperty('height')
      root.style.removeProperty('--u')
      world.style.removeProperty('transform')
    }
  }, [enabled, layout])
}
