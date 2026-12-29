import gsap from 'gsap'
import { useEffect, type RefObject } from 'react'
import { groundY, type Layout } from './layout'
import { Walker } from './walker'

const SCALE = 0.5 // taille du bonhomme sur mobile
const railX = (y: number) => 27 + 7 * Math.sin(y / 85)

/** Écran étroit : le bonhomme descend un chemin vertical le long du bord gauche. */
export function useDescent(enabled: boolean, layout: Layout, track: RefObject<HTMLElement | null>, figure: RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    if (!enabled) return
    const el = track.current!
    const svg = figure.current!
    const path = el.querySelector('.rail path')!
    const walker = new Walker(svg)
    let railHeight = 0
    svg.style.width = svg.style.height = `${SCALE}px`

    const draw = () => {
      railHeight = el.clientHeight - 40
      let d = ''
      for (let y = 0; y <= railHeight; y += 12) d += `${d ? 'L' : 'M'}${railX(y).toFixed(1)} ${y}`
      path.setAttribute('d', d)
    }
    const observer = new ResizeObserver(draw)
    observer.observe(el)

    const steps = [...el.querySelectorAll<HTMLElement>('.step')]
    let hat: 'cap' | 'helmet' | null = null
    const tick = (time: number, deltaMs: number, frame: number) => {
      const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000))
      const top = el.getBoundingClientRect().top
      const y = Math.min(railHeight, Math.max(100, window.innerHeight * 0.6 - top))
      const d = y / SCALE
      svg.style.transform = `translate3d(${railX(y)}px,${top + y - groundY(d) * SCALE}px,0)`
      if (frame % 12 === 0) {
        const step = steps.findLast((s) => s.getBoundingClientRect().top < top + y)
        const here = step?.classList
        // Version courte : la toque arrive juste après le diplôme ou le dernier projet.
        const graduated = step?.hasAttribute('data-cap') && step.getBoundingClientRect().bottom < top + y + 60
        hat = graduated ? 'cap' : here?.contains('job') || here?.contains('ems') || here?.contains('ehs') ? 'helmet' : here?.contains('jobs') || here?.contains('assistant') ? 'cap' : null
      }
      walker.update(d, dt, time, hat, railHeight - y < window.innerHeight * 0.4 + 30)
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      observer.disconnect()
      svg.removeAttribute('style')
    }
  }, [enabled, layout])
}
