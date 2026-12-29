import type { Ref } from 'react'
import { BONES } from '../walker'

const Bone = ({ part, length }: { part: string; length: number }) => (
  <line data-part={part} y2={length} />
)

/** Squelette SVG du bonhomme. Les positions sont calculées par walker.ts. */
export function WalkerFigure({ ref }: { ref: Ref<SVGGElement> }) {
  const side = (i: number, part: 'arm' | 'leg') =>
    part === 'arm' ? (
      <>
        <Bone part={`arm${i}a`} length={BONES.UPPER_ARM} />
        <Bone part={`arm${i}b`} length={BONES.FOREARM} />
        <circle data-part={`hand${i}`} r="6.6" />
      </>
    ) : (
      <>
        <Bone part={`leg${i}a`} length={BONES.THIGH} />
        <Bone part={`leg${i}b`} length={BONES.SHIN} />
        <ellipse data-part={`foot${i}`} rx="10.5" ry="5" />
      </>
    )
  return (
    <svg className="walker" viewBox="0 0 1 900" aria-hidden="true">
      <g ref={ref}>
        <g className="far">
          {side(1, 'arm')}
          {side(1, 'leg')}
        </g>
        <Bone part="torso" length={BONES.TORSO} />
        <circle data-part="head" r="22.5" />
        {side(0, 'leg')}
        {side(0, 'arm')}
      </g>
    </svg>
  )
}
