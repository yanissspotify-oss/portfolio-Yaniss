import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, type RefObject } from 'react'
import { SCROLL_RATIO, WALKER_AT, WORLD_WIDTH } from './layout'
import { Walker } from './walker'

gsap.registerPlugin(ScrollTrigger)

type Refs = {
  track: RefObject<HTMLElement | null>
  world: RefObject<HTMLDivElement | null>
  backdrop: RefObject<HTMLDivElement | null>
  figure: RefObject<SVGGElement | null>
}

export type SceneApi = { reveal: (fromPx: DOMRect) => void }

/** Défilement vertical → déplacement horizontal du décor, et marche du bonhomme. */
export function useScene(enabled: boolean, refs: Refs, api: RefObject<SceneApi | null>, onMove: () => void) {
  useEffect(() => {
    if (!enabled) return
    const track = refs.track.current!
    const stage = track.firstElementChild as HTMLElement
    const world = refs.world.current!
    const backdrop = refs.backdrop.current!
    const walker = new Walker(refs.figure.current!)
    const state = { p: 0 }
    let unit = 1
    let view = 0 // largeur visible, en unités
    let travel = 0 // déplacement total, en unités
    let moved = false

    const reveals = [...world.querySelectorAll<HTMLElement | SVGElement>('[data-at]')]

    const measure = () => {
      unit = Math.min(stage.clientHeight / 900, stage.clientWidth / 1200)
      view = stage.clientWidth / unit
      travel = Math.max(0, WORLD_WIDTH - view)
      track.style.setProperty('--u', `${unit}px`)
      track.style.height = `${stage.clientHeight + travel * unit * SCROLL_RATIO}px`
      walker.reset()
    }
    measure()

    const tween = gsap.to(state, {
      p: 1,
      ease: 'none',
      scrollTrigger: { trigger: track, start: 'top top', end: 'bottom bottom', scrub: 0.45, onRefreshInit: measure },
    })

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
      walker.update(offset + view * WALKER_AT, dt, time)
      const edge = offset + view * 0.93
      for (let i = reveals.length - 1; i >= 0; i--) {
        if (Number(reveals[i].dataset.at) < edge) {
          reveals[i].classList.add('in')
          reveals.splice(i, 1)
        }
      }
      if (!moved && offset > 4) {
        moved = true
        onMove()
      }
    }

    // --- Entrées : pavé tactile horizontal, flèches, focus clavier ---
    let held = 0
    let pressed = false
    let pressedAt = 0
    let velocity = 0
    const locked = () => document.documentElement.classList.contains('locked')

    const scrollTo = { y: 0 }
    const glide = (offset: number) => {
      const top = track.getBoundingClientRect().top + window.scrollY
      scrollTo.y = window.scrollY
      gsap.to(scrollTo, {
        y: top + Math.min(travel, Math.max(0, offset)) * unit * SCROLL_RATIO,
        duration: 0.7,
        ease: 'power2.out',
        overwrite: true,
        onUpdate: () => window.scrollTo(0, scrollTo.y),
      })
    }
    // Amène un rectangle (à l'écran) entièrement dans la vue.
    api.current = {
      reveal: (r) => {
        const margin = 24 * unit
        const width = stage.clientWidth
        const shift =
          r.left < margin ? r.left - margin : r.right > width - margin ? r.right - width + margin : 0
        if (shift) glide(state.p * travel + shift / unit)
      },
    }

    const onWheel = (e: WheelEvent) => {
      if (locked() || e.ctrlKey) return
      gsap.killTweensOf(scrollTo)
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault()
        window.scrollBy(0, e.deltaX * SCROLL_RATIO)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (locked() || e.altKey || e.ctrlKey || e.metaKey) return
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (!d) return
      e.preventDefault()
      gsap.killTweensOf(scrollTo)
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
      if (el.matches(':focus-visible') && !el.closest('dialog'))
        api.current?.reveal((el.closest('.family') ?? el).getBoundingClientRect())
    }

    gsap.ticker.add(tick)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', release)
    world.addEventListener('focusin', onFocus)
    return () => {
      gsap.ticker.remove(tick)
      gsap.killTweensOf(scrollTo)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', release)
      world.removeEventListener('focusin', onFocus)
      tween.scrollTrigger?.kill()
      tween.kill()
      api.current = null
      track.style.removeProperty('height')
      track.style.removeProperty('--u')
      world.style.removeProperty('transform')
    }
  }, [enabled])
}
