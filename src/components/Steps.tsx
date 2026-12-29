import type { CSSProperties, ReactNode } from 'react'
import epfl from '../assets/photos/epfl.webp'
import lycee from '../assets/photos/lycee-ddr.webp'
import {
  arrival, assistant, bachelor, bachelorProjects, bachelorYears, home, jobs, master, masterProjects, masterYears,
  maturite, rwb, takeda, type Detail, type Year,
} from '../content'
import { CARD_W, place, type FamilyBox } from '../layout'
import { etape, icone, rond } from '../shapes'
import { logo } from '../theme'
import { Blob } from './Blob'
import { CourseBubble } from './CourseBubble'
import { DetailCard } from './DetailCard'

/** Position dans la scène horizontale, ignorée dans la page verticale. */
const at = (x: number, y: number, w?: number, h?: number) =>
  ({ '--x': x, '--y': y, ...(w && { '--w': w }), ...(h && { '--h': h }) }) as CSSProperties

type DegreeProps = {
  id: string
  x: number
  color: string
  photo: string
  data: { dates: string; title: string; subtitle: string; school: string; place: string; photoAlt: string }
}

function Degree({ id, x, color, photo, data }: DegreeProps) {
  return (
    <section className={`step degree ${id}`} id={id}>
      <div className="step-blob" data-at={x + 60} style={at(x, 96, 580, 500)}>
        <Blob shape={etape} color={color} />
      </div>
      <p className="tag dates" data-at={x + 40} style={at(x - 52, 116)}>{data.dates}</p>
      <div className="degree-text" data-at={x + 200} style={at(x + 62, 206, 470, 190)}>
        <h2>{data.title}</h2>
        {data.subtitle && <p>{data.subtitle}</p>}
      </div>
      <img className="photo" data-at={x + 120} style={at(x - 40, 402, 340, 214)} src={photo} alt={data.photoAlt} width="820" height="546" loading="lazy" />
      <p className="tag place" data-at={x + 300} style={at(x + 272, 434)}>
        <strong>{data.school}</strong> {data.place}
      </p>
    </section>
  )
}

type YearsProps = {
  years: Year[]
  places: typeof place.bachelorYears
  projects: Detail[][]
  tone: string
  color: string
  openFamily: string | null
  toggle: (id: string) => void
}

function Years({ years, places, projects, tone, color, openFamily, toggle }: YearsProps) {
  return years.map((y, i) => {
    const { x, boxes } = places[i].year
    return (
      <section key={y.id} className={`step year ${tone}`}>
        {i === 0 ? (
          <h3 className="tag year-tag" data-at={x + 90} style={at(x + 26, 112)}>
            {y.title} <span>{y.dates}</span>
          </h3>
        ) : (
          <div className="year-node" data-at={x + 60} style={at(x, 176, 280, 250)}>
            <Blob shape={rond} color={color} />
            <h3>
              {y.title} <span>{y.dates}</span>
            </h3>
          </div>
        )}
        {y.families.map((f, j) => {
          const b: FamilyBox = boxes[j]
          const rel = {
            ...at(b.closed.x, b.closed.y, b.closed.w, b.closed.h),
            '--ox': b.open.x - b.closed.x,
            '--oy': b.open.y - b.closed.y,
            '--ow': b.open.w,
            '--oh': b.open.h,
          } as CSSProperties
          return (
            <div key={f.id} className="slot" data-at={b.closed.x + 50} style={rel}>
              <CourseBubble family={f} open={openFamily === f.id} onToggle={() => toggle(f.id)} />
            </div>
          )
        })}
        {projects[i]?.map((p, j) => (
          <Slot key={p.id} x={places[i].cards[j]} y={j % 2 ? 222 : 184}>
            <DetailCard detail={p} />
          </Slot>
        ))}
      </section>
    )
  })
}

const Slot = ({ x, y, w = CARD_W, children }: { x: number; y: number; w?: number; children: ReactNode }) => (
  <div className="card-slot" data-at={x + 80} style={at(x, y, w)}>
    {children}
  </div>
)

export function Steps({ openFamily, toggle }: { openFamily: string | null; toggle: (id: string) => void }) {
  const p = place
  return (
    <>
      <Degree id="maturite" x={p.maturite} color="#3568E0" photo={lycee} data={maturite} />
      <Degree id="bachelor" x={p.bachelor} color="#007D41" photo={epfl} data={bachelor} />
      <Years
        years={bachelorYears} places={p.bachelorYears} tone="green" color="#007D41"
        projects={bachelorYears.map((_, i) => (i === bachelorYears.length - 1 ? bachelorProjects : []))}
        openFamily={openFamily} toggle={toggle}
      />

      <section className="step jobs">
        <Slot x={p.jobs} y={232} w={350}>
          <DetailCard detail={jobs} className="small" />
        </Slot>
      </section>

      <Degree id="master" x={p.master} color="#AE8DF5" photo={epfl} data={master} />
      <Years
        years={masterYears} places={p.masterYears} tone="violet" color="#AE8DF5" projects={masterProjects}
        openFamily={openFamily} toggle={toggle}
      />

      <section className="step assistant">
        <Slot x={p.assistant} y={196}>
          <DetailCard detail={assistant} />
        </Slot>
      </section>

      <section className="step job rwb" id="rwb">
        <div className="step-blob" data-at={p.rwb + 60} style={at(p.rwb, 96, 580, 490)}>
          <Blob shape={etape} color="#D3B094" />
        </div>
        <p className="tag dates" data-at={p.rwb + 40} style={at(p.rwb - 40, 112)}>{rwb.dates}</p>
        <h2 data-at={p.rwb + 160} style={at(p.rwb + 80, 216, 430)}>{rwb.title}</h2>
        <img className="logo-round" data-at={p.rwb + 200} style={at(p.rwb + 196, 370, 160, 155)} src={logo('rwb')} alt="" />
        <p className="tag place" data-at={p.rwb + 260} style={at(p.rwb + 330, 478)}>
          <strong>{rwb.company}</strong> {rwb.place}
        </p>
        <Slot x={p.rwb + 650} y={190}>
          <DetailCard detail={rwb.detail} />
        </Slot>
      </section>

      <section className="step job takeda" id="takeda">
        <div className="step-blob" data-at={p.takeda + 60} style={at(p.takeda, 90, 640, 510)}>
          <Blob shape={etape} color="#FF8787" />
        </div>
        <p className="tag dates" data-at={p.takeda + 40} style={at(p.takeda - 40, 112)}>{takeda.dates}</p>
        <h2 data-at={p.takeda + 160} style={at(p.takeda + 90, 218, 470)}>{takeda.title}</h2>
        <img className="logo-wide" data-at={p.takeda + 200} style={at(p.takeda + 212, 352, 216, 130)} src={logo('takeda')} alt="" />
        <p className="tag place" data-at={p.takeda + 260} style={at(p.takeda + 420, 500)}>{takeda.place}</p>
        <p className="highlight" data-at={p.takeda + 760} style={at(p.takeda + 670, 196, 520)}>
          <span>{takeda.highlight.before}</span> <strong>{takeda.highlight.figure}</strong> <span>{takeda.highlight.after}</span>
        </p>
        {takeda.details.map((d, i) => (
          <Slot key={d.id} x={p.takeda + 1240 + i * 462} y={i % 2 ? 222 : 184}>
            <DetailCard detail={d} />
          </Slot>
        ))}
      </section>

      <Arrival />
    </>
  )
}

const TAG_COLORS = ['#32C8FF', '#8BE0B2', '#FAE056']
const TILTS = [-3, 2, -2, 3, 1, -3, 2, -1]

function Arrival() {
  const x = place.contact
  return (
    <section className="step contact" id="contact">
      <div className="skills" style={at(x + 10, 118, 580)}>
        {arrival.skills.map((g, i) => (
          <div key={g.title} data-at={x + 80 + i * 60}>
            <h3>{g.title}</h3>
            <ul>
              {g.items.map((s, j) => (
                <li key={s} style={{ background: TAG_COLORS[i], '--tilt': `${TILTS[(j + i) % TILTS.length]}deg` } as CSSProperties}>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="contact-card" data-at={x + 660} style={at(x + 620, 100, 560, 500)}>
        <Blob shape={etape} color="#3A53BF" />
        <Blob shape={icone} color="#FAE056" className="contact-spot" />
        <div>
          <h2>{arrival.title}</h2>
          <p className="available">{arrival.available}</p>
          <p>
            {arrival.email}
            <br />
            {arrival.linkedin.label}
            <br />
            {arrival.place}
          </p>
          <p className="actions">
            <a className="pill main" href={`mailto:${arrival.email}`}>{arrival.emailButton}</a>
            <a className="pill" href={arrival.linkedin.url} target="_blank" rel="noreferrer">{arrival.linkedin.button}</a>
            {__HAS_CV__ && (
              <a className="pill" href={`${import.meta.env.BASE_URL}cv-yaniss-augot.pdf`} download>{home.cv}</a>
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
