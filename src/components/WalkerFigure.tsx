import type { Ref } from 'react'
import { BONES } from '../walker'

const Bone = ({ part, length }: { part: string; length: number }) => <line data-part={part} y2={length} />

/** Squelette SVG du bonhomme. Les positions sont calculées par walker.ts. */
export function WalkerFigure({ ref }: { ref: Ref<SVGSVGElement> }) {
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
      {arm(0)}
    </svg>
  )
}
