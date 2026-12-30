import type { CSSProperties, ReactNode } from 'react'
import epfl from '../assets/photos/epfl.webp'
import lycee from '../assets/photos/lycee-ddr.webp'
import {
  arrival, assistant, bachelor, bachelorProjects, bachelorYears, essentialProjects, home, jobs, journey, master, masterProjects, masterYears,
  maturite, rwb, site, takeda, type CourseFamily, type Detail, type Role, type RoleTheme, type Task, type Year,
} from '../content'
import { CARD_W, groundY, SIGN_W, type BubbleBox, type Layout } from '../layout'
import { etape, icone, rond } from '../shapes'
import { courseTheme, logo, roleTheme } from '../theme'
import { Blob } from './Blob'
import { Bubbles } from './Bubble'
import { DetailCard } from './DetailCard'

/** Position dans la scène horizontale, ignorée dans la page verticale. */
const at = (x: number, y: number, w?: number, h?: number) =>
  ({ '--x': x, '--y': y, ...(w && { '--w': w }), ...(h && { '--h': h }) }) as CSSProperties

// Inclinaison et décalage des étiquettes, réutilisés en boucle quel que soit le nombre de cours.
const LABEL_TILTS = [-5, 3, -3, 5, -4, 3, -5, 4]
const LABEL_SHIFTS = [0, 8, -4, 6, -5, 5, -3, 4]

const courseBubble = (f: CourseFamily) => {
  const { color, shape } = courseTheme[f.theme]
  const n = f.courses.length
  return {
    id: f.id, name: f.name, sub: `${n} ${site.courses}`, color, shape: shape(n), className: `courses ${f.theme}`,
    content: (
      <ul>
        {f.courses.map((course, i) => (
          <li
            key={course}
            style={{ '--tilt': `${LABEL_TILTS[i % 8]}deg`, '--dy': LABEL_SHIFTS[i % 8], '--i': i } as CSSProperties}
          >
            {course}
          </li>
        ))}
      </ul>
    ),
  }
}

const taskBubble = (theme: RoleTheme) => (t: Task) => ({
  id: t.id, name: t.name, sub: '', color: roleTheme[theme].bubble, text: roleTheme[theme].text, shape: rond, className: 'task',
  content: (
    <div className="task-text">
      {t.subtitle && <strong>{t.subtitle}</strong>}
      <ul>
        {t.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  ),
})

/** Panneau planté au bord du chemin, qui annonce une série de projets. */
function Signpost({ x, count, detail }: { x: number; count: number; detail: string }) {
  const top = 236
  return (
    <div className="signpost" data-at={x + 40} style={at(x, top, SIGN_W, groundY(x + SIGN_W / 2) - top)}>
      <p>
        <strong>{site.sign}</strong>
        <span>
          {count} {count > 1 ? site.signCount.many : site.signCount.one} · {detail}
        </span>
      </p>
    </div>
  )
}

type RoleProps = { role: Role; place: { x: number; tasks: BubbleBox[] }; logoName?: string; openId: string | null; toggle: (id: string) => void }

/** Une expérience : un blob de présentation, puis une bulle par tâche. */
function RoleStep({ role, place: { x, tasks }, logoName, openId, toggle }: RoleProps) {
  const big = role.theme === 'ems' || role.theme === 'ehs'
  const w = big ? 450 : role.theme === 'jobs' ? 390 : 410
  return (
    <section className={`step role ${role.theme}`}>
      <div className="role-blob" data-at={x + 60} style={at(x, big ? 120 : 150, w, big ? 460 : 400)}>
        <Blob shape={etape} color={roleTheme[role.theme].blob} />
        <div>
          {role.dates && <p className="tag role-dates">{role.dates}</p>}
          <h3>{role.title}</h3>
          {logoName ? <img src={logo(logoName)} alt={role.summary} /> : <p>{role.summary}</p>}
          {role.logos && (
            <div className="role-logos">
              {role.logos.map((l) => (
                <img key={l.file} src={logo(l.file)} alt={l.alt} />
              ))}
            </div>
          )}
          {role.note && <p className="note">{role.note}</p>}
          {role.link && (
            <a className="pill" href={role.link.url} target="_blank" rel="noreferrer">
              {role.link.label}
            </a>
          )}
        </div>
      </div>
      <div className="tasks">
        <Bubbles items={role.tasks.map(taskBubble(role.theme))} boxes={tasks} openId={openId} toggle={toggle} />
      </div>
    </section>
  )
}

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
  places: Layout['place']['bachelorYears']
  projects: Detail[][]
  tone: string
  openId: string | null
  toggle: (id: string) => void
}

function Years({ years, places, projects, tone, openId, toggle }: YearsProps) {
  return years.map((y, i) => {
    const { x, boxes } = places[i].year
    return (
      <section key={y.id} className={`step year ${tone}`}>
        <h3 className="tag year-tag" data-at={x + 90} style={at(x + 14, 96)}>
          {y.title} <span>{y.dates}</span>
        </h3>
        <Bubbles items={y.families.map(courseBubble)} boxes={boxes} openId={openId} toggle={toggle} />
        {projects[i]?.length > 0 && <Signpost x={places[i].sign} count={projects[i].length} detail={y.title} />}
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

type PicksProps = { degree: keyof typeof essentialProjects; tone: string; sign: number; cards: number[] }

/** Version courte : tous les projets d'un diplôme à la suite. */
function Picks({ degree, tone, sign, cards }: PicksProps) {
  const { sign: detail, projects } = essentialProjects[degree]
  return (
    <section className={`step year ${tone}`}>
      <Signpost x={sign} count={projects.length} detail={detail} />
      {projects.map((p, j) => (
        <Slot key={p.id} x={cards[j]} y={j % 2 ? 222 : 184}>
          <DetailCard detail={p} />
        </Slot>
      ))}
    </section>
  )
}

type StepsProps = { layout: Layout; openId: string | null; toggle: (id: string) => void; onMore: () => void }

export function Steps({ layout, openId, toggle, onMore }: StepsProps) {
  const p = layout.place
  const full = layout.route === 'complet'
  return (
    <>
      {p.maturite !== null && <Degree id="maturite" x={p.maturite} color="#3568E0" photo={lycee} data={maturite} />}
      <Degree id="bachelor" x={p.bachelor} color="#007D41" photo={epfl} data={bachelor} />
      {p.bachelorPicks && <Picks degree="bachelor" tone="green" {...p.bachelorPicks} />}
      {full && <Years
        years={bachelorYears} places={p.bachelorYears} tone="green"
        projects={bachelorYears.map((_, i) => (i === bachelorYears.length - 1 ? bachelorProjects : []))}
        openId={openId} toggle={toggle}
      />}

      <RoleStep role={jobs} place={p.jobs} openId={openId} toggle={toggle} />

      <Degree id="master" x={p.master} color="#AE8DF5" photo={epfl} data={master} />
      {full && <Years
        years={masterYears} places={p.masterYears} tone="violet" projects={masterProjects}
        openId={openId} toggle={toggle}
      />}
      {p.masterPicks && <Picks degree="master" tone="violet" {...p.masterPicks} />}

      <RoleStep role={assistant} place={p.assistant} logoName="epfl" openId={openId} toggle={toggle} />

      <section className="step job rwb" id="rwb">
        <div className="step-blob" data-at={p.rwb.x + 60} style={at(p.rwb.x, 96, 580, 490)}>
          <Blob shape={etape} color="#D3B094" />
        </div>
        <p className="tag dates" data-at={p.rwb.x + 40} style={at(p.rwb.x - 40, 112)}>{rwb.dates}</p>
        <h2 data-at={p.rwb.x + 160} style={at(p.rwb.x + 80, 216, 430)}>{rwb.title}</h2>
        <img className="logo-round" data-at={p.rwb.x + 200} style={at(p.rwb.x + 196, 370, 160, 155)} src={logo('rwb')} alt="" />
        <p className="tag place" data-at={p.rwb.x + 260} style={at(p.rwb.x + 330, 478)}>
          <strong>{rwb.company}</strong> {rwb.place}
        </p>
        <div className="tasks">
          <Bubbles items={rwb.tasks.map(taskBubble('rwb'))} boxes={p.rwb.tasks} openId={openId} toggle={toggle} />
        </div>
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
      </section>

      {takeda.roles.map((role, i) => (
        <RoleStep key={role.theme} role={role} place={p.takedaRoles[i]} openId={openId} toggle={toggle} />
      ))}

      <Arrival x={p.contact} onMore={full ? undefined : onMore} />
    </>
  )
}

const TAG_COLORS = ['#32C8FF', '#8BE0B2', '#FAE056']
const TILTS = [-3, 2, -2, 3, 1, -3, 2, -1]

function Arrival({ x, onMore }: { x: number; onMore?: () => void }) {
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
      {onMore && (
        <button type="button" className="pill more" data-at={x + 700} style={at(x + 730, 628)} onClick={onMore}>
          {journey.more} <span aria-hidden="true">→</span>
        </button>
      )}
    </section>
  )
}
