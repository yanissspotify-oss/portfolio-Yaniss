import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import epfl from './assets/epfl.webp'
import { Blob } from './components/Blob'
import { CourseBubble } from './components/CourseBubble'
import { ProjectCard } from './components/ProjectCard'
import { WalkerFigure } from './components/WalkerFigure'
import { bachelor, site, solarProject, year1 } from './content'
import { groundPath, STAGE_HEIGHT, WORLD_WIDTH } from './layout'
import { etape, galet, rond } from './shapes'
import { useScene, type SceneApi } from './useScene'

// Sous 900 px, ou si les animations sont réduites : page verticale simple.
const sceneQuery = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)')
const useSceneMode = () =>
  useSyncExternalStore(
    (cb) => {
      sceneQuery.addEventListener('change', cb)
      return () => sceneQuery.removeEventListener('change', cb)
    },
    () => sceneQuery.matches,
  )

export function App() {
  const scene = useSceneMode()
  const track = useRef<HTMLElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const figure = useRef<SVGGElement>(null)
  const api = useRef<SceneApi>(null)
  const [moved, setMoved] = useState(false)
  const [openFamily, setOpenFamily] = useState<string | null>(null)

  useScene(scene, { track, world, backdrop, figure }, api, () => setMoved(true))

  useEffect(() => {
    if (!openFamily) return
    const zone = document.querySelector(`[data-family="${openFamily}"] .courses`)
    if (zone) {
      // Taille finale du blob, sans la mise à l'échelle de l'animation d'ouverture.
      const el = zone as HTMLElement
      const r = el.offsetParent!.getBoundingClientRect()
      api.current?.reveal(new DOMRect(r.left + el.offsetLeft, r.top + el.offsetTop, el.offsetWidth, el.offsetHeight))
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenFamily(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openFamily])

  return (
    <main ref={track} className={scene ? 'track scene' : 'track page'}>
      <div className="stage">
        <div ref={backdrop} className="backdrop" aria-hidden="true">
          <Blob shape={galet} color="#FEF6D2" className="b1" />
          <Blob shape={rond} color="#E3F6FF" className="b2" />
          <Blob shape={etape} color="#E4F7EC" className="b3" />
          <Blob shape={galet} color="#F2ECFE" className="b4" />
        </div>

        <header className="banner">
          <svg viewBox="0 0 560 92" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0C22 46 66 84 118 82 172 80 196 58 254 60 318 62 362 92 432 90 500 88 542 56 560 0Z" fill="#32C8FF" />
          </svg>
          <h1>{site.heading}</h1>
        </header>

        <div className="floor">
          <div ref={world} className="world">
            <svg className="lines" viewBox={`0 0 ${WORLD_WIDTH} ${STAGE_HEIGHT}`} aria-hidden="true">
              <path className="ground" d={groundPath(-60, WORLD_WIDTH + 60)} />
              <g data-at="1000" className="arrow">
                <path pathLength="1" d="M662 288C770 206 900 206 1030 282" />
                <path className="tip" d="M1011 283l20 0-9-18" />
              </g>
              <g data-at="1380" className="arrow">
                <path pathLength="1" d="M640 470C800 566 1130 600 1420 492" />
                <path className="tip" d="M1400 489l20 3-9 18" />
              </g>
            </svg>

            <section className="step bachelor">
              <div className="step-blob" data-at="0">
                <Blob shape={etape} color="#007D41" />
              </div>
              <p className="tag dates" data-at="0">{bachelor.dates}</p>
              <h2>{bachelor.title}</h2>
              <img data-at="0" className="photo" src={epfl} alt={bachelor.photoAlt} width="820" height="546" />
              <p className="tag place" data-at="0">
                <strong>{bachelor.school}</strong> {bachelor.place}
              </p>
            </section>

            <section className="step year1">
              <h2 className="tag year" data-at="860">
                {year1.title} <span>{year1.dates}</span>
              </h2>
              {year1.families.map((f, i) => (
                <div key={f.id} className={`slot slot-${i}`} data-at={i ? 1480 : 1090}>
                  <CourseBubble
                    family={f}
                    open={openFamily === f.id}
                    onToggle={() => setOpenFamily((id) => (id === f.id ? null : f.id))}
                  />
                </div>
              ))}
            </section>

            <section className="step project">
              <h2 className="tag year" data-at="2120">{solarProject.period}</h2>
              <div className="card-slot" data-at="2140">
                <ProjectCard project={solarProject} />
              </div>
            </section>
          </div>
          {scene && <WalkerFigure ref={figure} />}
        </div>

        {scene && (
          <p className={`hint ${moved ? 'gone' : ''}`}>
            {site.scrollHint} <span aria-hidden="true">→</span>
          </p>
        )}
      </div>
    </main>
  )
}
