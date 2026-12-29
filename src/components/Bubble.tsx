import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import type { BubbleBox } from '../layout'
import { rond, type Shape } from '../shapes'
import { Blob } from './Blob'

const DROPS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2 + (i % 2) * 0.25
  const r = 150 + (i % 3) * 34
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8, size: 12 + (i % 4) * 6 }
})

type GroupProps = {
  items: {
    id: string
    name: string
    /** Petite ligne sous le nom, par exemple le nombre de cours. */
    sub: string
    color: string
    text?: string
    shape: Shape
    className?: string
    content: ReactNode
  }[]
  boxes: BubbleBox[]
  openId: string | null
  toggle: (id: string) => void
}

/** Une série de bulles : quand l'une s'ouvre, les autres s'écartent. */
export function Bubbles({ items, boxes, openId, toggle }: GroupProps) {
  const openIndex = items.findIndex((i) => i.id === openId)
  return items.map((item, i) => {
    const { closed, open, moves } = boxes[i]
    const style = {
      '--x': closed.x, '--y': closed.y, '--w': closed.w, '--h': closed.h,
      '--ox': open.x - closed.x, '--oy': open.y - closed.y, '--ow': open.w, '--oh': open.h,
      '--move': openIndex < 0 ? 0 : moves[openIndex],
      '--color': item.color, '--text': item.text,
    } as CSSProperties
    return (
      <div key={item.id} className="slot" data-at={closed.x + 50} style={style}>
        <Bubble {...item} isOpen={openId === item.id} onToggle={() => toggle(item.id)} />
      </div>
    )
  })
}

type Props = GroupProps['items'][number] & { isOpen: boolean; onToggle: () => void }

function Bubble({ id, name, sub, color, shape, className = '', content, isOpen, onToggle }: Props) {
  const [burst, setBurst] = useState(false)
  useEffect(() => {
    if (!isOpen) return
    setBurst(true)
    const t = setTimeout(() => setBurst(false), 700)
    return () => clearTimeout(t)
  }, [isOpen])

  return (
    <div className={`family ${className} ${isOpen ? 'is-open' : ''}`} data-family={id}>
      <button type="button" className="bubble" aria-expanded={isOpen} aria-controls={`${id}-contenu`} onClick={onToggle}>
        <span className="bubble-float">
          <Blob shape={rond} color={color} />
          <span className="bubble-shine" />
          <span className="bubble-text">
            <strong>{name}</strong>
            {sub && <span className="count">{sub}</span>}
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
      <div className="opened" id={`${id}-contenu`} onClick={isOpen ? onToggle : undefined}>
        <Blob shape={shape} color={color} />
        {content}
      </div>
    </div>
  )
}
