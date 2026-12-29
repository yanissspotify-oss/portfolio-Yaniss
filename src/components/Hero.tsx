import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type Ref } from 'react'
import portrait from '../assets/photos/portrait.webp'
import { home, site, TODO, type Demo } from '../content'
import { accueil, rond } from '../shapes'
import { capture } from '../theme'
import { Blob } from './Blob'

/** Illustrations abstraites, sans aucun chiffre, tant que les captures n'existent pas. */
function Sketch({ id }: { id: string }) {
  return (
    <svg className="sketch" viewBox="0 0 320 130" aria-hidden="true">
      {id === 'youstats' && (
        <>
          <rect x="18" y="26" width="112" height="78" rx="18" fill="#ff3131" />
          <path d="M62 48l32 17-32 17z" fill="#fff" />
          {[34, 58, 44, 78, 64].map((h, i) => (
            <rect key={i} x={158 + i * 30} y={106 - h} width="20" height={h} rx="6" fill={['#4a7ff7', '#fae056', '#32c8ff', '#ff8787', '#ae8df5'][i]} />
          ))}
        </>
      )}
      {id === 'spotistats' && (
        <>
          <circle cx="68" cy="65" r="46" fill="#16213f" />
          <path d="M42 50q28-10 52 4M45 67q24-8 44 4M48 83q20-6 36 3" fill="none" stroke="#5be39a" strokeWidth="7" strokeLinecap="round" />
          {[22, 46, 70, 38, 84, 56, 30, 62, 40, 20].map((h, i) => (
            <rect key={i} x={142 + i * 17} y={65 - h / 2} width="9" height={h} rx="4.5" fill={i % 2 ? '#3a53bf' : '#fae056'} />
          ))}
        </>
      )}
      {id === 'timelinewrapped' && (
        <>
          <path d="M34 100C90 20 130 120 180 66S270 40 292 84" fill="none" stroke="#16213f" strokeWidth="5" strokeLinecap="round" strokeDasharray="0 12" />
          {[[34, 96, '#ff3131'], [180, 62, '#3a53bf'], [292, 80, '#fbc737']].map(([x, y, c]) => (
            <path key={x} transform={`translate(${x} ${y})`} d="M0 0C-24-28-15-50 0-50S24-28 0 0ZM0-24a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" fillRule="evenodd" fill={c as string} />
          ))}
        </>
      )}
      {id === 'energy' && (
        <>
          <path d="M76 66H150M150 66C190 66 180 28 230 28M150 66H230M150 66C190 66 180 104 230 104" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
          <path d="M20 100V48l22 14V48l22 14V30h18v70z" fill="#fae056" />
          <circle cx="150" cy="66" r="15" fill="#32c8ff" />
          {['#fbc737', '#8fe3ff', '#ffb5b5'].map((c, i) => (
            <circle key={c} cx="248" cy={28 + i * 38} r="16" fill={c} />
          ))}
        </>
      )}
    </svg>
  )
}

type GroupProps = {
  title: string
  demos: Demo[]
  kind: 'perso' | 'acad'
  open: string | null
  setOpen: (id: string | null) => void
}

function Group({ title, demos, kind, open, setOpen }: GroupProps) {
  // Ouverte au survol, la carte reste ouverte si on clique.
  const pinned = useRef(false)
  const hover = (id: string | null) => (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    if (id) {
      if (open !== id) pinned.current = false
      setOpen(id)
    } else if (!pinned.current) setOpen(null)
  }
  return (
    <section className={`demos ${kind}`}>
      <h2>{title}</h2>
      <ul>
        {demos.map((d) => {
          const shot = capture(d.id)
          const isOpen = open === d.id
          return (
            <li key={d.id} className={isOpen ? 'open' : ''} onPointerEnter={hover(d.id)} onPointerLeave={hover(null)}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`demo-${d.id}`}
                onClick={() => {
                  if (isOpen && !pinned.current && matchMedia('(hover: hover)').matches) pinned.current = true
                  else {
                    pinned.current = !isOpen
                    setOpen(isOpen ? null : d.id)
                  }
                }}
              >
                {d.name}
              </button>
              <div className="demo" id={`demo-${d.id}`}>
                <div className="demo-card">
                  <p>{d.text}</p>
                  {shot ? <img src={shot} alt="" loading="lazy" /> : <Sketch id={d.id} />}
                  {d.url === TODO ? (
                    <span className="soon">{site.soon}</span>
                  ) : (
                    <a href={d.url} target="_blank" rel="noreferrer">
                      {site.openSite}
                    </a>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function Hero({ ref, onStart }: { ref: Ref<HTMLElement>; onStart: (e: MouseEvent) => void }) {
  const [open, setOpen] = useState<string | null>(null)
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    const outside = (e: Event) => {
      if (!(e.target as Element).closest?.('.demos li')) setOpen(null)
    }
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', outside)
    window.addEventListener('focusin', outside)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('pointerdown', outside)
      window.removeEventListener('focusin', outside)
    }
  }, [open])

  return (
    <header className="hero" ref={ref}>
      <svg className="trail" aria-hidden="true">
        <path />
      </svg>
      <svg className="banner-top" viewBox="0 0 560 74" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 74C-8 40 34 18 92 22 150 26 186 2 262 4 336 6 372 26 436 20 512 14 572 40 560 74Z" fill="#32C8FF" />
      </svg>
      <div className="hero-name">
        <svg viewBox="0 0 560 92" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0C22 46 66 84 118 82 172 80 196 58 254 60 318 62 362 92 432 90 500 88 542 56 560 0Z" fill="#FAE056" />
        </svg>
        <h1>{home.name}</h1>
      </div>

      <div className="hero-portrait">
        <Blob shape={rond} color="#FAE056" className="sway" />
        <img src={portrait} alt={home.photoAlt} width="464" height="618" />
      </div>
      <svg className="hero-link" viewBox="0 0 60 70" aria-hidden="true">
        <path d="M44 3C14 14 10 38 25 66" />
      </svg>

      <div className="hero-intro">
        <Blob shape={accueil} color="#3A53BF" className="sway" />
        <div>
          <p className="headline">{home.job}</p>
          <p>
            {home.intro}{' '}
            {home.fields.map((f, i) => (
              <span key={f.word}>
                {f.before}
                <strong className={`field f${i}`}>{f.word}</strong>
              </span>
            ))}
            .
          </p>
        </div>
      </div>

      <div className="hero-about">
        <Blob shape={accueil} color="#3A53BF" className="sway slow" />
        <div>
          <p>{home.about}</p>
          <p className="actions">
            <a className="pill main" href="#parcours" onClick={onStart}>
              {home.start}
            </a>
            {__HAS_CV__ && (
              <a className="pill" href={`${import.meta.env.BASE_URL}cv-yaniss-augot.pdf`} download>
                {home.cv}
              </a>
            )}
          </p>
        </div>
      </div>

      <div className="demos-bar">
        <Group kind="perso" {...home.personal} open={open} setOpen={setOpen} />
        <Group kind="acad" {...home.academic} open={open} setOpen={setOpen} />
      </div>
    </header>
  )
}
