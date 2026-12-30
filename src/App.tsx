import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from 'react'
import { Blob } from './components/Blob'
import { Hero } from './components/Hero'
import { Steps } from './components/Steps'
import { WalkerFigure } from './components/WalkerFigure'
import { journey, site, stops, type Route } from './content'
import { layouts, STAGE_HEIGHT, type StopId } from './layout'
import { etape, galet, rond } from './shapes'
import { useDescent } from './useDescent'
import { phaseColor } from './theme'
import { useScene, type SceneApi } from './useScene'

const wide = matchMedia('(min-width: 900px)')
const calm = matchMedia('(prefers-reduced-motion: reduce)')
/** scene : défilement horizontal ; path : descente en rappel ; still : page simple, sans animation. */
type Mode = 'scene' | 'path' | 'still'
const readMode = (): Mode => (calm.matches ? 'still' : wide.matches ? 'scene' : 'path')
const useMode = () =>
  useSyncExternalStore((cb) => {
    wide.addEventListener('change', cb)
    calm.addEventListener('change', cb)
    return () => {
      wide.removeEventListener('change', cb)
      calm.removeEventListener('change', cb)
    }
  }, readMode)

const PALE = ['#FEF6D2', '#E3F6FF', '#E4F7EC', '#F2ECFE', '#FFEDEA']
const SHAPES = [galet, rond, etape]
const backdropFor = (width: number) => Array.from({ length: Math.ceil((width * 0.72 + 1700) / 560) }, (_, i) => ({
  shape: SHAPES[i % 3],
  color: PALE[i % PALE.length],
  style: { '--x': 520 + i * 560, '--y': [60, 330, 80, 250][i % 4], '--w': 480 + (i % 3) * 60, '--h': 450 + ((i * 2) % 3) * 60 },
}))

const ROUTES: Route[] = ['essentiel', 'complet']
/** La version courte s'affiche par défaut ; l'adresse terminée par ?complet ouvre la version complète. */
const readRoute = (): Route => (new URLSearchParams(location.search).has('complet') ? 'complet' : 'essentiel')
function writeRoute(route: Route) {
  try {
    history.replaceState(null, '', route === 'complet' ? '?complet' : location.pathname)
  } catch {
    // Page affichée dans un cadre qui interdit de changer l'adresse : le parcours change quand même.
  }
}

export function App() {
  const mode = useMode()
  const scene = mode === 'scene'
  const hero = useRef<HTMLElement>(null)
  const track = useRef<HTMLElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const figure = useRef<SVGSVGElement>(null)
  const marker = useRef<HTMLSpanElement>(null)
  const api = useRef<SceneApi>(null)
  const [moved, setMoved] = useState(false)
  const [route, setRoute] = useState(readRoute)
  const layout = layouts[route]
  const stopIds = layout.stops.map(([id]) => id)
  const [current, setStop] = useState<StopId>('maturite')
  const stop = stopIds.includes(current) ? current : stopIds[0]
  /** Où aller une fois le nouveau parcours en place. */
  const arrival = useRef<{ stop: StopId; glide: boolean }>(null)
  const [openFamily, setOpenFamily] = useState<string | null>(null)

  useScene(scene, layout, { hero, track, world, backdrop, figure, marker }, api, { onMove: () => setMoved(true), onStop: setStop })
  useDescent(mode === 'path', layout, track, figure)

  // Les animations d'ambiance ne tournent que pour ce qui est à l'écran.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)),
      { rootMargin: '100px' },
    )
    document.querySelectorAll('.hero, .slot').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [route])

  useEffect(() => {
    const to = arrival.current
    arrival.current = null
    if (to) api.current?.[to.glide ? 'goTo' : 'jump'](to.stop)
  }, [route])

  useEffect(() => {
    api.current?.open(openFamily ? layout.bubbles[openFamily] ?? null : null)
    if (!openFamily) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setOpenFamily(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openFamily, scene])

  const change = (next: Route, to: { stop: StopId; glide: boolean }) => {
    writeRoute(next)
    if (next === route) {
      api.current?.[to.glide ? 'goTo' : 'jump'](to.stop)
      return
    }
    setOpenFamily(null)
    arrival.current = to
    setRoute(next)
  }
  const first = (r: Route) => layouts[r].stops[0][0]
  const toTop = () => {
    if (!scene) track.current?.scrollIntoView({ behavior: mode === 'path' ? 'smooth' : 'auto' })
  }

  const start = (e: MouseEvent, next: Route) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    change(next, { stop: first(next), glide: true })
    toTop()
  }
  /** Change de version en restant à la même étape, si elle existe des deux côtés. */
  const swap = (next: Route) => {
    if (next !== route) change(next, { stop: layouts[next].stops.some(([id]) => id === stop) ? stop : first(next), glide: false })
  }
  const more = () => {
    change('complet', { stop: first('complet'), glide: false })
    toTop()
  }

  return (
    <div className={`app ${scene ? 'scene' : `page ${mode}`}`}>
      <Hero ref={hero} onStart={start} />
      <main ref={track} className="track" id="parcours">
        <div className="stage">
          <div ref={backdrop} className="backdrop" aria-hidden="true">
            {backdropFor(layout.width).map((b, i) => (
              <div key={i} style={b.style as CSSProperties}>
                <Blob shape={b.shape} color={b.color} />
              </div>
            ))}
          </div>
          <div className="banner">
            <svg viewBox="0 0 560 92" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 0C22 46 66 84 118 82 172 80 196 58 254 60 318 62 362 92 432 90 500 88 542 56 560 0Z" fill="#32C8FF" />
            </svg>
            <h2>{journey.title}</h2>
          </div>
          <div className="routes" role="group" aria-label={journey.routesLabel}>
            {ROUTES.map((r) => (
              <button key={r} type="button" aria-pressed={r === route} onClick={() => swap(r)}>
                {journey.routes[r]}
              </button>
            ))}
          </div>
          {mode === 'path' && (
            <svg className="cliff" aria-hidden="true">
              <path />
              <circle cx="34" cy="88" r="6.5" />
            </svg>
          )}
          <div className="floor">
            <div key={route} ref={world} className="world" style={scene ? { width: `calc(var(--u) * ${layout.width})` } : undefined}>
              <svg className="lines" viewBox={`0 0 ${layout.width} ${STAGE_HEIGHT}`} aria-hidden="true">
                <path className="trail-end" />
                <path className="ground" />
              </svg>
              <Steps layout={layout} onMore={more} openId={openFamily} toggle={(id) => setOpenFamily((o) => (o === id ? null : id))} />
            </div>
          </div>
          {scene && (
            <>
              <p className={`hint ${moved ? 'gone' : ''}`}>
                {site.scrollHint} <span aria-hidden="true">→</span>
              </p>
              <nav className="timeline" aria-label={journey.timelineLabel} style={{ '--n': stopIds.length } as CSSProperties}>
                <span className="progress" aria-hidden="true">
                  {stopIds.slice(1).map((id, i) => (
                    <i key={id} style={{ background: phaseColor[stopIds[i]] }} />
                  ))}
                </span>
                <span ref={marker} className="marker" aria-hidden="true" style={{ '--phase': phaseColor[stop] } as CSSProperties} />
                <ol>
                  {stopIds.map((id, i) => (
                    <li key={id} className={i <= stopIds.indexOf(stop) ? 'reached' : ''} style={{ '--phase': phaseColor[id] } as CSSProperties}>
                      <button type="button" aria-current={stop === id ? 'step' : undefined} onClick={() => api.current?.goTo(id)}>
                        {stops[id]}
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            </>
          )}
        </div>
      </main>
      {mode !== 'still' && <WalkerFigure key={mode} ref={figure} rappel={mode === 'path'} />}
    </div>
  )
}
