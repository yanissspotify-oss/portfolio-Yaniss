import gsap from 'gsap'
import { useEffect, type RefObject } from 'react'
import { Climber } from './climber'
import type { Layout } from './layout'
import { clamp, ease, lerp } from './walker'

const SCALE = 0.48 // taille du bonhomme sur mobile
const ANCHOR = { x: 34, y: 92 } // attache de la corde, en px depuis le haut du parcours
const START = 196 // hauteur des hanches au départ
const LEDGE = 22 // hauteur de la corniche d'arrivée
const STAND = 74 * SCALE

/** Bord de la paroi, en px : elle s'amorce sous le titre du parcours. */
const wallX = (y: number) => clamp((y - 56) / 60, 0, 1) * (9 + 2.4 * Math.sin(y / 71) + 1.6 * Math.sin(y / 29))

/** Écran étroit : le bonhomme descend en rappel le long du bord gauche. */
export function useDescent(enabled: boolean, layout: Layout, track: RefObject<HTMLElement | null>, figure: RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    if (!enabled) return
    const el = track.current!
    const svg = figure.current!
    const path = el.querySelector('.cliff path')!
    const climber = new Climber(svg)
    let height = 0
    svg.style.width = svg.style.height = `${SCALE}px`

    const draw = () => {
      height = el.clientHeight
      const floor = height - LEDGE
      let d = 'M0 56'
      for (let y = 56; y <= floor - 14; y += 10) d += `L${wallX(y).toFixed(1)} ${y}`
      path.setAttribute('d', `${d}Q${wallX(floor).toFixed(1)} ${floor} 24 ${floor}H52Q66 ${floor} 62 ${height}H0Z`)
    }
    const observer = new ResizeObserver(draw)
    observer.observe(el)

    const steps = [...el.querySelectorAll<HTMLElement>('.step')]
    let hat: 'cap' | 'helmet' | null = null
    const tick = (time: number, deltaMs: number, frame: number) => {
      const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000))
      const box = el.getBoundingClientRect()
      const top = box.top
      const landing = height - LEDGE - STAND
      // Il reste aux trois cinquièmes de l'écran, puis rejoint la corniche au bout de la page.
      const left = box.bottom - window.innerHeight
      const y = Math.min(landing, Math.max(START, lerp(window.innerHeight * 0.6 - top, landing, ease(clamp(1 - left / 420, 0, 1)))))
      svg.style.transform = `translate3d(0,${top + y}px,0)`
      if (frame % 12 === 0) {
        const step = steps.findLast((s) => s.getBoundingClientRect().top < top + y)
        const here = step?.classList
        // Version courte : la toque arrive après le dernier projet du diplôme.
        const graduated = step?.hasAttribute('data-cap') && step.getBoundingClientRect().bottom < top + y + 120
        hat = graduated ? 'cap' : here?.contains('job') || here?.contains('ems') || here?.contains('ehs') ? 'helmet' : here?.contains('jobs') || here?.contains('assistant') ? 'cap' : null
      }
      climber.descend(y / SCALE, dt, time, hat, {
        wall: (local) => wallX(y + local * SCALE) / SCALE,
        anchor: { x: ANCHOR.x / SCALE, y: (ANCHOR.y - y) / SCALE },
        end: (height - LEDGE - y) / SCALE,
        landed: landing - y < 5,
      })
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      observer.disconnect()
      svg.removeAttribute('style')
    }
  }, [enabled, layout])
}
