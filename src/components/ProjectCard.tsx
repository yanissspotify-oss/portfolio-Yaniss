import gsap from 'gsap'
import { useRef, type MouseEvent, type SyntheticEvent } from 'react'
import camion from '../assets/icones/camion.webp'
import co2 from '../assets/icones/co2.webp'
import panneau from '../assets/icones/panneau-solaire.webp'
import solaire from '../assets/icones/solaire.webp'
import usine from '../assets/icones/usine.webp'
import { site, type Project } from '../content'
import { icone, papier } from '../shapes'
import { Blob } from './Blob'

const PAPER = '#69D4A0'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Usine → panneau → camion, reliés par un pointillé (slide 10). */
function SolarVisual() {
  return (
    <div className="solar" aria-hidden="true">
      <svg viewBox="0 0 600 130" fill="none">
        <path d="M92 96H190Q222 96 222 72T250 60" />
        <path d="M346 60H440Q468 60 468 44T496 36" />
      </svg>
      <img src={usine} alt="" />
      <img src={panneau} alt="" />
      <img src={co2} alt="" />
      <img src={camion} alt="" />
    </div>
  )
}

export function ProjectCard({ project }: { project: Project }) {
  const card = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const closing = useRef(false)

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
    if (reduced()) return
    gsap.fromTo(el, overCard(), { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.5, ease: 'back.out(1.2)', clearProps: 'transform' })
    gsap.fromTo(el.querySelector('.panel-body'), { opacity: 0 }, { opacity: 1, duration: 0.25, delay: 0.16 })
  }

  const finish = () => {
    closing.current = false
    dialog.current!.close()
    document.documentElement.classList.remove('locked')
    gsap.set(dialog.current, { clearProps: 'transform' })
    card.current!.focus({ preventScroll: true })
  }

  const close = () => {
    if (closing.current) return
    closing.current = true
    const el = dialog.current!
    gsap.killTweensOf(el)
    gsap.set(el, { clearProps: 'transform' })
    if (reduced()) return finish()
    gsap.to(el.querySelector('.panel-body'), { opacity: 0, duration: 0.12 })
    gsap.to(el, { ...overCard(), duration: 0.28, ease: 'power2.inOut', onComplete: finish })
  }

  return (
    <>
      <button ref={card} type="button" className="card" aria-haspopup="dialog" onClick={open}>
        <Blob shape={papier} color={PAPER} />
        <span className="card-icon">
          <Blob shape={icone} color="#A6D16C" />
          <img src={solaire} alt="" />
        </span>
        <strong className="card-title">{project.title}</strong>
        <span className="card-summary">{project.summary}</span>
        <span className="card-more">{site.openProject}</span>
        <span className="card-duration">{project.duration}</span>
      </button>

      <dialog
        ref={dialog}
        className="panel"
        aria-labelledby={`${project.id}-titre`}
        onCancel={(e: SyntheticEvent) => {
          e.preventDefault()
          close()
        }}
        onClick={(e: MouseEvent) => {
          if (e.target === dialog.current) close()
        }}
      >
        <Blob shape={papier} color={PAPER} />
        <div className="panel-body">
          <button type="button" className="close" onClick={close} aria-label={site.close} />
          <h3 id={`${project.id}-titre`}>{project.title}</h3>
          <p className="panel-lead">{project.summary}</p>
          <ul>
            {project.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <SolarVisual />
          <p className="panel-meta">
            {project.period} · {project.duration}
          </p>
        </div>
      </dialog>
    </>
  )
}
