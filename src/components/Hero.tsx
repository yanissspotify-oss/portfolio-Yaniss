import type { MouseEvent, Ref } from 'react'
import portrait from '../assets/photos/portrait.webp'
import { home, journey, site, TODO, type Demo, type Route } from '../content'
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

/** Pictogramme d'un projet, dessiné dans une pastille. */
function Glyph({ id }: { id: string }) {
  return (
    <svg className="glyph" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M21 1C31 0 39 8 39 19S32 39 20 39 1 32 1 21 10 2 21 1Z" fill={{ youstats: '#fff', spotistats: '#16213f', timelinewrapped: '#fae056' }[id] ?? '#fae056'} />
      {id === 'youstats' && (
        <>
          <rect x="8" y="11.5" width="24" height="17" rx="5" fill="#e0211b" />
          <path d="M17.5 15.8l7 4.2-7 4.2z" fill="#fff" />
        </>
      )}
      {id === 'spotistats' && <path d="M10 16q10-4 20 2M12 21.5q8-3 16 1.6M13.5 26.6q6.5-2.2 13 1.3" fill="none" stroke="#5be39a" strokeWidth="2.8" strokeLinecap="round" />}
      {id === 'timelinewrapped' && (
        <path d="M20 32C11 22 13 9 20 9S29 22 20 32ZM20 20.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" fillRule="evenodd" fill="#26377f" />
      )}
      {id === 'energy' && <path d="M23 7L11 22h7l-2 11 13-16h-8z" fill="#16213f" />}
    </svg>
  )
}

/** Vignette d'un projet : un vrai lien vers le site, avec un aperçu au survol ou au focus. */
function DemoTile({ demo: d }: { demo: Demo }) {
  const shot = capture(d.id)
  const online = d.url !== TODO
  const inside = (
    <>
      <span className="tile">
        <Glyph id={d.id} />
        <span className="tile-name">{d.name}</span>
        {online ? (
          <svg className="tile-go" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7.5 16.5L16.5 7.5M9 7.5h7.5V15" />
          </svg>
        ) : (
          <span className="tile-soon">{site.soonShort}</span>
        )}
      </span>
      <span className="demo" id={`demo-${d.id}`}>
        <span className="demo-card">
          <span className="demo-text">{d.text}</span>
          {shot ? <img src={shot} alt="" loading="lazy" /> : <Sketch id={d.id} />}
          <span className="demo-go">{online ? site.openSite : site.soon}</span>
        </span>
      </span>
    </>
  )
  return (
    <li>
      {online ? (
        <a href={d.url} target="_blank" rel="noreferrer" aria-label={`${d.name}, ${site.openSite.toLowerCase()}`} aria-describedby={`demo-${d.id}`}>
          {inside}
        </a>
      ) : (
        <button type="button" aria-disabled="true" aria-label={`${d.name}, ${site.soon.toLowerCase()}`} aria-describedby={`demo-${d.id}`}>
          {inside}
        </button>
      )}
    </li>
  )
}

const Group = ({ title, demos, kind }: { title: string; demos: Demo[]; kind: 'perso' | 'acad' }) => (
  <section className={`demos ${kind}`}>
    <h2>{title}</h2>
    <ul>
      {demos.map((d) => (
        <DemoTile key={d.id} demo={d} />
      ))}
    </ul>
  </section>
)

export function Hero({ ref, onStart }: { ref: Ref<HTMLElement>; onStart: (e: MouseEvent, route: Route) => void }) {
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
            <a className="pill main" href="?essentiel#parcours" onClick={(e) => onStart(e, 'essentiel')}>
              {journey.routes.essentiel}
            </a>
            <a className="pill" href="?complet#parcours" onClick={(e) => onStart(e, 'complet')}>
              {journey.routes.complet}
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
        <Group kind="perso" {...home.personal} />
        <Group kind="acad" {...home.academic} />
      </div>
    </header>
  )
}
