import type { CSSProperties, Ref } from 'react'
import { BONES } from '../walker'

const Bone = ({ part, length }: { part: string; length: number }) => <line data-part={part} y2={length} />

/** Confettis du diplôme : quelques morceaux qui jaillissent de la toque puis retombent. */
const COLORS = ['#fae056', '#32c8ff', '#00bf63', '#ff5a4f', '#ae8df5']
const CONFETTI = Array.from({ length: 22 }, (_, i) => {
  const side = i % 2 ? 1 : -1
  const spread = 5 + ((i * 37) % 84)
  return {
    color: COLORS[i % COLORS.length],
    round: i % 4 === 0,
    style: {
      '--fly': `${side * spread}px`, '--up': `${-34 - ((i * 23) % 38)}px`, '--down': `${54 + ((i * 29) % 70)}px`,
      '--r': `${side * (200 + ((i * 53) % 260))}deg`, '--d': `${(i % 5) * 0.03}s`,
    } as CSSProperties,
  }
})

/** Squelette SVG du bonhomme. Les positions sont calculées par walker.ts, ou climber.ts en rappel. */
export function WalkerFigure({ ref, rappel }: { ref: Ref<SVGSVGElement>; rappel: boolean }) {
  const arm = (i: number) => (
    <>
      <Bone part={`arm${i}a`} length={BONES.UPPER_ARM} />
      <Bone part={`arm${i}b`} length={BONES.FOREARM} />
      <circle data-part={`hand${i}`} r="6.6" />
    </>
  )
  const leg = (i: number) => (
    <>
      <Bone part={`leg${i}a`} length={BONES.THIGH} />
      <Bone part={`leg${i}b`} length={BONES.SHIN} />
      <ellipse data-part={`foot${i}`} rx="10.5" ry="5" />
    </>
  )
  return (
    <svg ref={ref} className="walker" viewBox="0 0 1 1" aria-hidden="true">
      {rappel && <path data-part="rope" className="rope" />}
      <g className="far">
        {arm(1)}
        {leg(1)}
      </g>
      <Bone part="torso" length={BONES.TORSO} />
      <g data-part="head">
        <circle r="22.5" />
        <g data-part="cap" className="hat">
          <path d="M-14 -3V6Q0 13 14 6V-3Z" fill="#16213f" />
          <path d="M-29 -5L0 -16 29 -5 0 6Z" fill="#26345f" />
          <path d="M0 -5L23 -1V11" fill="none" stroke="#fae056" strokeWidth="2.4" />
          <path d="M20 10h6v8h-6z" fill="#fae056" />
        </g>
        <g data-part="helmet" className="hat">
          <path d="M-22 6A22 21 0 0 1 22 6Z" fill="#fff" stroke="#16213f" strokeWidth="2.4" />
          <path d="M-5 -14Q0 -17 5 -14V5H-5Z" fill="#32c8ff" stroke="#16213f" strokeWidth="2" />
          <path d="M-26 6H31" fill="none" stroke="#16213f" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
      {leg(0)}
      {rappel && (
        <g data-part="gear" className="gear">
          <path d="M-8 -9L8 -5" />
          <circle cx="-8" cy="-7" r="5" />
        </g>
      )}
      {arm(0)}
      <g data-part="party" className="party">
        {CONFETTI.map((c, i) => (
          <rect key={i} x="-4" y="-3" width={c.round ? 7 : 9} height={c.round ? 7 : 5} rx={c.round ? 3.5 : 1} fill={c.color} style={c.style} />
        ))}
      </g>
    </svg>
  )
}
