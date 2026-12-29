import { bachelorProjects, bachelorYears, masterProjects, masterYears, takeda, type Year } from './content'

// Géométrie de la scène, en unités : la scène fait toujours 900 unités de haut.
// Les positions horizontales se calculent toutes seules à partir du contenu.
export const STAGE_HEIGHT = 900
/** Position du bonhomme, en fraction de la largeur de l'écran. */
export const WALKER_AT = 1 / 3
/** Pixels de défilement pour un pixel de décor. */
export const SCROLL_RATIO = 1.25

/** Hauteur du chemin en x. Le bonhomme et le tracé utilisent la même fonction. */
export const groundY = (x: number) => 782 + 15 * Math.sin(x / 210) + 6 * Math.sin(x / 97 + 1)

export function groundPath(from: number, to: number) {
  let d = ''
  for (let x = from; x <= to; x += 14) d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${groundY(x).toFixed(1)}`
  return d
}

export type Box = { x: number; y: number; w: number; h: number }

/** Taille du blob ouvert selon le nombre de cours. */
function openSize(n: number) {
  if (n <= 2) return { w: 400, h: 330 }
  if (n <= 3) return { w: 440, h: 372 }
  if (n <= 5) return { w: 690, h: 396 }
  if (n <= 7) return { w: 690, h: 404 }
  return { w: 820, h: 412 }
}

const CLOSED = [
  { y: 196, w: 270, h: 240 },
  { y: 330, w: 240, h: 220 },
  { y: 216, w: 240, h: 220 },
]

export type FamilyBox = { closed: Box; open: Box; arrow: string; tip: string }

/**
 * Place les bulles d'une année. Chaque bulle a sa zone réservée, assez large pour son blob ouvert :
 * ouvrir une bulle ne recouvre donc jamais sa voisine.
 */
function placeYear(year: Year, start: number, from: { x: number; y: number }) {
  let x = start
  const boxes: FamilyBox[] = year.families.map((f, i) => {
    const size = openSize(f.courses.length)
    const c = CLOSED[i % CLOSED.length]
    const slack = size.w - c.w
    // La première bulle se rapproche de la suivante, la dernière de la précédente.
    const shift = i === 0 ? slack * 0.7 : slack * (i === year.families.length - 1 ? 0.25 : 0.4)
    const closed = { x: x + shift, ...c }
    const open = { x, y: Math.min(592 - size.h, c.y + c.h / 2 - size.h / 2 + 30), ...size }
    if (open.y < 188) open.y = 188
    x += size.w + 26
    const ex = closed.x - 10
    if (i === 0) {
      const ey = closed.y + 86
      const mx = (from.x + ex) / 2
      return { closed, open, arrow: `M${from.x} ${from.y}Q${mx} ${from.y - 130} ${ex} ${ey}`, tip: tip(ex, ey, 40) }
    }
    const ey = closed.y + (i === 1 ? 162 : 196)
    const sag = i === 1 ? 110 : 150
    const sy = from.y + 170 + i * 12
    return {
      closed, open,
      arrow: `M${from.x - 22} ${sy}C${from.x + 150} ${sy + sag} ${ex - 290} ${ey + sag} ${ex} ${ey}`,
      tip: tip(ex, ey, -22),
    }
  })
  return { boxes, end: x }
}
function tip(x: number, y: number, deg: number) {
  const arm = (a: number) => {
    const r = ((deg + a) * Math.PI) / 180
    return `${(x - 21 * Math.cos(r)).toFixed(1)} ${(y - 21 * Math.sin(r)).toFixed(1)}`
  }
  return `M${arm(35)}L${x} ${y}L${arm(-35)}`
}

const CARD_STEP = 462
export const CARD_W = 390

/** Espace libre au départ : le chemin y arrive depuis l'accueil. */
const START = 640
let cursor = START

const take = (w: number) => {
  const x = cursor
  cursor += w
  return x
}

type YearPlace = { x: number; boxes: FamilyBox[] }
const years = (list: Year[], blobX: number, cardCounts: number[]) =>
  list.map((year, i): { year: YearPlace; cards: number[] } => {
    // La première année part du grand blob du diplôme, les suivantes d'un petit blob d'année.
    const x = cursor
    const first = i === 0
    const { boxes, end } = placeYear(
      year,
      first ? x : x + 330,
      first ? { x: blobX + 562, y: 288 } : { x: x + 262, y: 262 },
    )
    cursor = end + 60
    const cards = Array.from({ length: cardCounts[i] ?? 0 }, () => take(CARD_STEP))
    cursor += 50
    return { year: { x, boxes }, cards }
  })

const maturiteX = take(740)
const bachelorX = take(650)
const bachelorPlaces = years(bachelorYears, bachelorX, bachelorYears.map((_, i) => (i === bachelorYears.length - 1 ? bachelorProjects.length : 0)))
const jobsX = take(500)
const masterX = take(650)
const masterPlaces = years(masterYears, masterX, masterProjects.map((p) => p.length))
const assistantX = take(520)
const rwbX = take(1150)
const takedaX = take(1240 + takeda.details.length * CARD_STEP)
const contactX = take(1210)

export const place = {
  maturite: maturiteX, bachelor: bachelorX, jobs: jobsX, master: masterX,
  assistant: assistantX, rwb: rwbX, takeda: takedaX, contact: contactX,
  bachelorYears: bachelorPlaces, masterYears: masterPlaces,
}
export const WORLD_WIDTH = cursor

/** Étapes de la frise : là où la scène s'arrête quand on clique. */
export const stopXs = {
  maturite: 0,
  bachelor: bachelorX - 60,
  master: masterX - 60,
  rwb: rwbX - 60,
  takeda: takedaX - 60,
  contact: WORLD_WIDTH, // bout du chemin
}
export type StopId = keyof typeof stopXs

const lastCards = (p: { cards: number[] }[]) => p[p.length - 1].cards
/** Coiffe du bonhomme selon l'endroit où il se trouve. */
export function hatAt(x: number): 'cap' | 'helmet' | null {
  if (x > (lastCards(bachelorPlaces)[0] ?? jobsX) && x < masterX - 40) return 'cap'
  if (x > (lastCards(masterPlaces).at(-1) ?? assistantX) && x < assistantX + 480) return 'cap'
  if (x > rwbX - 20 && x < contactX - 60) return 'helmet'
  return null
}
