import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from 'react'
import { Blob } from './components/Blob'
import { Hero } from './components/Hero'
import { Steps } from './components/Steps'
import { WalkerFigure } from './components/WalkerFigure'
import { bachelorYears, journey, masterYears, site, stops } from './content'
import { place, STAGE_HEIGHT, WORLD_WIDTH, type StopId } from './layout'
import { etape, galet, rond } from './shapes'
import { useDescent } from './useDescent'
import { phaseColor } from './theme'
import { useScene, type SceneApi } from './useScene'

const wide = matchMedia('(min-width: 900px)')
const calm = matchMedia('(prefers-reduced-motion: reduce)')
/** scene : défilement horizontal ; path : chemin vertical ; still : page simple, sans animation. */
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
const BACKDROP = Array.from({ length: Math.ceil((WORLD_WIDTH * 0.72 + 1700) / 560) }, (_, i) => ({
  shape: SHAPES[i % 3],
  color: PALE[i % PALE.length],
  style: { '--x': 520 + i * 560, '--y': [60, 330, 80, 250][i % 4], '--w': 480 + (i % 3) * 60, '--h': 450 + ((i * 2) % 3) * 60 },
}))

const YEARS = [...bachelorYears, ...masterYears]
const ARROWS = [...place.bachelorYears, ...place.masterYears].flatMap((p, i) =>
  p.year.boxes.map((box) => ({ ...box, families: YEARS[i].families.map((f) => f.id) })),
)
const STOP_IDS = Object.keys(stops) as StopId[]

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
  const [stop, setStop] = useState<StopId>('maturite')
  const [openFamily, setOpenFamily] = useState<string | null>(null)

  useScene(scene, { hero, track, world, backdrop, figure, marker }, api, { onMove: () => setMoved(true), onStop: setStop })
  useDescent(mode === 'path', track, figure)

  // Les animations d'ambiance ne tournent que pour ce qui est à l'écran.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)),
      { rootMargin: '100px' },
    )
    document.querySelectorAll('.hero, .slot').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!openFamily) return
    const zone = document.querySelector<HTMLElement>(`[data-family="${openFamily}"] .opened`)
    if (zone) {
      // Place finale du blob, sans les animations d'ouverture ou d'écartement en cours.
      const r = zone.closest('.slot')!.getBoundingClientRect()
      api.current?.reveal(new DOMRect(r.left + zone.offsetLeft, r.top, zone.offsetWidth, zone.offsetHeight))
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setOpenFamily(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openFamily])

  const start = (e: MouseEvent) => {
    if (!api.current) return
    e.preventDefault()
    api.current.goTo('maturite')
  }

  return (
    <div className={`app ${scene ? 'scene' : `page ${mode}`}`}>
      <Hero ref={hero} onStart={start} />
      <main ref={track} className="track" id="parcours">
        <div className="stage">
          <div ref={backdrop} className="backdrop" aria-hidden="true">
            {BACKDROP.map((b, i) => (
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
          {mode === 'path' && (
            <svg className="rail" aria-hidden="true">
              <path />
            </svg>
          )}
          <div className="floor">
            <div ref={world} className="world" style={scene ? { width: `calc(var(--u) * ${WORLD_WIDTH})` } : undefined}>
              <svg className="lines" viewBox={`0 0 ${WORLD_WIDTH} ${STAGE_HEIGHT}`} aria-hidden="true">
                <path className="trail-end" />
                <path className="ground" />
                {ARROWS.map((a, i) => (
                  <g key={i} data-at={a.closed.x + 10} className={`arrow ${openFamily && a.families.includes(openFamily) ? 'away' : ''}`}>
                    <path pathLength="1" d={a.arrow} />
                    <path className="tip" d={a.tip} />
                  </g>
                ))}
              </svg>
              <Steps openId={openFamily} toggle={(id) => setOpenFamily((o) => (o === id ? null : id))} />
            </div>
          </div>
          {scene && (
            <>
              <p className={`hint ${moved ? 'gone' : ''}`}>
                {site.scrollHint} <span aria-hidden="true">→</span>
              </p>
              <nav className="timeline" aria-label={journey.timelineLabel}>
                <span className="progress" aria-hidden="true">
                  {STOP_IDS.slice(1).map((_, i) => (
                    <i key={i} style={{ background: phaseColor[STOP_IDS[i]] }} />
                  ))}
                </span>
                <span ref={marker} className="marker" aria-hidden="true" style={{ '--phase': phaseColor[stop] } as CSSProperties} />
                <ol>
                  {STOP_IDS.map((id, i) => (
                    <li key={id} className={i <= STOP_IDS.indexOf(stop) ? 'reached' : ''} style={{ '--phase': phaseColor[id] } as CSSProperties}>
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
      {mode !== 'still' && <WalkerFigure key={mode} ref={figure} />}
    </div>
  )
}
