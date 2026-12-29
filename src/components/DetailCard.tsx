import gsap from 'gsap'
import { useRef, type CSSProperties, type MouseEvent, type SyntheticEvent } from 'react'
import { site, type Detail } from '../content'
import { icone, papier } from '../shapes'
import { cardTheme, icon, logo } from '../theme'
import { Blob } from './Blob'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Usine → panneau → camion, reliés par un pointillé (slide 10). */
function SolarVisual() {
  return (
    <div className="solar" aria-hidden="true">
      <svg viewBox="0 0 600 130" fill="none">
        <path d="M92 96H190Q222 96 222 72T250 60" />
        <path d="M346 60H440Q468 60 468 44T496 36" />
      </svg>
      {['usine', 'panneau-solaire', 'co2', 'camion'].map((n) => (
        <img key={n} src={icon(n)} alt="" />
      ))}
    </div>
  )
}

/** Carte « papier » qui s'agrandit en panneau de détails. */
export function DetailCard({ detail, className = '' }: { detail: Detail; className?: string }) {
  const card = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const closing = useRef(false)
  const look = cardTheme[detail.theme]
  const colors = { '--title': look.title, '--soft': look.soft } as CSSProperties

  // Transformation qui superpose le panneau à la carte d'origine.
  const overCard = () => {
    const a = card.current!.getBoundingClientRect()
    const b = dialog.current!.getBoundingClientRect()
    return {
      x: a.left + a.width / 2 - (b.left + b.width / 2),
      y: a.top + a.height / 2 - (b.top + b.height / 2),
      scaleX: a.width / b.width,
      scaleY: a.height / b.height,
    }
  }

  const open = () => {
    const el = dialog.current!
    if (el.open) return
    document.documentElement.classList.add('locked')
    el.showModal()
    el.querySelector('.panel-body')!.scrollTop = 0
    if (reduced()) return
    gsap.fromTo(el, overCard(), { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.5, ease: 'back.out(1.2)', clearProps: 'transform' })
    gsap.fromTo(el.querySelector('.panel-body'), { opacity: 0 }, { opacity: 1, duration: 0.25, delay: 0.16 })
  }

  const finish = () => {
    closing.current = false
    dialog.current!.close()
    document.documentElement.classList.remove('locked')
    gsap.set([dialog.current, dialog.current!.querySelector('.panel-body')], { clearProps: 'transform,opacity' })
    card.current!.focus({ preventScroll: true })
  }

  const close = () => {
    if (closing.current) return
    closing.current = true
    const el = dialog.current!
    gsap.killTweensOf(el)
    gsap.set(el, { clearProps: 'transform' })
    if (reduced()) return finish()
    gsap.to(el.querySelector('.panel-body'), { opacity: 0, duration: 0.12, overwrite: true })
    gsap.to(el, { ...overCard(), duration: 0.28, ease: 'power2.inOut', onComplete: finish })
  }

  return (
    <>
      <button ref={card} type="button" className={`card ${className}`} style={colors} aria-haspopup="dialog" onClick={open}>
        <Blob shape={papier} color={look.paper} />
        <span className="card-icon">
          <Blob shape={icone} color={look.blob} />
          <img src={icon(look.icons[0])} alt="" />
        </span>
        <strong className="card-title">{detail.title}</strong>
        <span className="card-summary">{detail.summary}</span>
        <span className="card-more">{site.seeDetails}</span>
        <span className="card-tag">{detail.tag}</span>
      </button>

      <dialog
        ref={dialog}
        className="panel"
        style={colors}
        aria-labelledby={`${detail.id}-titre`}
        onCancel={(e: SyntheticEvent) => {
          e.preventDefault()
          close()
        }}
        onClick={(e: MouseEvent) => {
          if (e.target === dialog.current) close()
        }}
      >
        <Blob shape={papier} color={look.paper} />
        <div className="panel-body">
          <button type="button" className="close" onClick={close} aria-label={site.close} />
          <h3 id={`${detail.id}-titre`}>{detail.title}</h3>
          <p className="panel-lead">{detail.summary}</p>
          {detail.sections.map((s, i) => (
            <div key={i} className="panel-section">
              {s.title && <h4>{s.title}</h4>}
              <ul>
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          ))}
          {detail.theme === 'solaire' && <SolarVisual />}
          <div className="panel-foot">
            {detail.link && (
              <a className="pill" href={detail.link.url} target="_blank" rel="noreferrer">
                {detail.link.label}
              </a>
            )}
            {detail.theme !== 'solaire' && (
              <span className="panel-icons" aria-hidden="true">
                {!look.logos?.length || look.icons.length > 1
                  ? look.icons.map((n) => <img key={n} src={icon(n)} alt="" />)
                  : null}
                {look.logos?.map((n) => <img key={n} className="logo" src={logo(n)} alt="" />)}
              </span>
            )}
            <p className="panel-meta">
              {detail.context} · {detail.tag}
            </p>
          </div>
        </div>
      </dialog>
    </>
  )
}
