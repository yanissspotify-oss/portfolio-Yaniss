import type { Shape } from '../shapes'

/** Forme organique décorative, étirée à la taille de son parent. */
export function Blob({ shape, color, className = '' }: { shape: Shape; color: string; className?: string }) {
  return (
    <svg className={`blob ${className}`} viewBox={shape.viewBox} preserveAspectRatio="none" aria-hidden="true">
      <path d={shape.d} transform={shape.transform} fill={color} />
    </svg>
  )
}
