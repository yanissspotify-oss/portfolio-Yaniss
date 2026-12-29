import { useEffect, useState, type CSSProperties } from 'react'
import { site, type CourseFamily } from '../content'
import { rond } from '../shapes'
import { courseTheme } from '../theme'
import { Blob } from './Blob'

// Inclinaison et décalage des étiquettes, réutilisés en boucle quel que soit le nombre de cours.
const TILTS = [-5, 3, -3, 5, -4, 3, -5, 4]
const SHIFTS = [0, 8, -4, 6, -5, 5, -3, 4]
const DROPS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2 + (i % 2) * 0.25
  const r = 150 + (i % 3) * 34
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8, size: 12 + (i % 4) * 6 }
})

type Props = { family: CourseFamily; open: boolean; onToggle: () => void }

export function CourseBubble({ family, open, onToggle }: Props) {
  const n = family.courses.length
  const { color, shape } = courseTheme[family.theme]
  const [burst, setBurst] = useState(false)

  useEffect(() => {
    if (!open) return
    setBurst(true)
    const t = setTimeout(() => setBurst(false), 700)
    return () => clearTimeout(t)
  }, [open])

  return (
    <div className={`family ${family.theme} ${open ? 'is-open' : ''}`} data-family={family.id}>
      <button type="button" className="bubble" aria-expanded={open} aria-controls={`${family.id}-cours`} onClick={onToggle}>
        <span className="bubble-float">
          <Blob shape={rond} color={color} />
          <span className="bubble-shine" />
          <span className="bubble-text">
            <strong>{family.name}</strong>
            <span className="count">
              <span className="dot">· </span>
              {n} {site.courses}
            </span>
          </span>
          <span className="sign" aria-hidden="true" />
        </span>
      </button>
      {burst && (
        <span className="drops" aria-hidden="true">
          {DROPS.map((d, i) => (
            <i key={i} style={{ '--x': d.x, '--y': d.y, '--s': d.size, background: color } as CSSProperties} />
          ))}
        </span>
      )}
      <div className="courses" id={`${family.id}-cours`} onClick={open ? onToggle : undefined}>
        <Blob shape={shape(n)} color={color} />
        <ul>
          {family.courses.map((course, i) => (
            <li
              key={course}
              style={{ '--tilt': `${TILTS[i % TILTS.length]}deg`, '--dy': SHIFTS[i % SHIFTS.length], '--i': i } as CSSProperties}
            >
              {course}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
