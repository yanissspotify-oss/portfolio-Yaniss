import { assistant, bachelorProjects, bachelorYears, jobs, masterProjects, masterYears, rwb, takeda, type Year } from './content'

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

/**
 * Une bulle : sa place fermée, son blob ouvert, et son décalage horizontal quand une voisine s'ouvre.
 * Les voisines s'écartent, donc une bulle ouverte ne recouvre jamais un autre bouton.
 */
export type BubbleBox = { closed: Box; open: Box; moves: number[] }
export type FamilyBox = BubbleBox & { arrow: string; tip: string }

const GAP = 30

/** Bulles de cours : une rangée. */
function placeYear(year: Year, start: number, from: { x: number; y: number }) {
  const sizes = year.families.map((f, i) => ({ open: openSize(f.courses.length), closed: CLOSED[i % CLOSED.length] }))
  const total = sizes.reduce((sum, s) => sum + s.closed.w, 0)
  const width = Math.max(...sizes.map((s) => s.open.w + total - s.closed.w)) + GAP * (sizes.length - 1)
  const gap = (width - total) / (sizes.length + 0.5)

  // Bulles fermées : proches du grand blob, puis espacées régulièrement.
  let x = start + gap * 0.4
  const closedXs = sizes.map((s) => {
    const at = x
    x += s.closed.w + gap
    return at
  })
  // Positions quand la bulle k est ouverte.
  const states = sizes.map((_, k) => {
    const used = sizes.reduce((sum, s, i) => sum + (i === k ? s.open.w : s.closed.w) + GAP, -GAP)
    let at = start + (width - used) * 0.4
    return sizes.map((s, i) => {
      const left = at
      at += (i === k ? s.open.w : s.closed.w) + GAP
      return left
    })
  })

  const boxes = sizes.map(({ open: size, closed: c }, i): FamilyBox => {
    const closed = { x: closedXs[i], ...c }
    const y = Math.max(190, Math.min(592 - size.h, c.y + c.h / 2 - size.h / 2 + 30))
    const open = { x: states[i][i], y, ...size }
    const moves = states.map((state, k) => (k === i ? 0 : state[i] - closed.x))
    const ex = closed.x - 10
    if (i === 0) {
      const ey = closed.y + 86
      const rise = Math.min(130, (ex - from.x) * 0.42)
      return { closed, open, moves, arrow: `M${from.x} ${from.y}Q${(from.x + ex) / 2} ${from.y - rise} ${ex} ${ey}`, tip: tip(ex, ey, 36) }
    }
    const ey = closed.y + (i === 1 ? 162 : 196)
    const sag = i === 1 ? 80 : 185
    const sy = from.y + 150 + i * 14
    const reach = (ex - from.x) * 0.4
    return {
      closed, open, moves,
      arrow: `M${from.x - 26} ${sy}C${from.x + reach * 0.6} ${sy + sag} ${ex - reach} ${ey + sag} ${ex} ${ey}`,
      tip: tip(ex, ey, -24),
    }
  })
  return { boxes, end: start + width }
}

function tip(x: number, y: number, deg: number) {
  const arm = (a: number) => {
    const r = ((deg + a) * Math.PI) / 180
    return `${(x - 21 * Math.cos(r)).toFixed(1)} ${(y - 21 * Math.sin(r)).toFixed(1)}`
  }
  return `M${arm(35)}L${x} ${y}L${arm(-35)}`
}

const TASK = { w: 204, h: 178 }
const TASK_OPEN = { w: 450, h: 372 }

/** Bulles de tâches : deux rangées en quinconce. */
function placeTasks(count: number, start: number): { boxes: BubbleBox[]; end: number } {
  const col = TASK.w + 18
  const columns = (k: number) => Math.ceil(k / 2) + Math.ceil((count - 1 - k) / 2)
  const width = Math.max(...Array.from({ length: count }, (_, k) => columns(k))) * col + TASK_OPEN.w
  const step = Math.min(TASK.w * 0.92, (width - TASK.w) / Math.max(1, count - 1))
  const lead = (width - TASK.w - step * (count - 1)) * 0.25
  const boxes = Array.from({ length: count }, (_, i): BubbleBox => {
    const closed = { x: start + lead + step * i, y: i % 2 ? 396 : 190, ...TASK }
    const slack = (k: number) => (width - columns(k) * col - TASK_OPEN.w) / 2
    const openX = (k: number) => start + slack(k) + Math.ceil(k / 2) * col
    const moves = Array.from({ length: count }, (_, k) => {
      if (k === i) return 0
      const x = i < k ? start + slack(k) + Math.floor(i / 2) * col : openX(k) + TASK_OPEN.w + 18 + Math.floor((i - k - 1) / 2) * col
      return x - closed.x
    })
    return { closed, open: { x: openX(i), y: 206, ...TASK_OPEN }, moves }
  })
  return { boxes, end: start + width }
}

const CARD_STEP = 462
export const CARD_W = 390
export const SIGN_W = 290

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
  list.map((year, i): { year: YearPlace; sign: number; cards: number[] } => {
    // La première année part du grand blob du diplôme, les suivantes d'un petit blob d'année.
    const x = cursor
    const first = i === 0
    const { boxes, end } = placeYear(
      year,
      first ? x : x + 346,
      first ? { x: blobX + 562, y: 288 } : { x: x + 306, y: 262 },
    )
    cursor = end + 40
    const sign = cursor
    if (cardCounts[i]) cursor += SIGN_W + 70
    const cards = Array.from({ length: cardCounts[i] ?? 0 }, () => take(CARD_STEP))
    cursor += 50
    return { year: { x, boxes }, sign, cards }
  })

type RolePlace = { x: number; tasks: BubbleBox[] }
/** Un blob d'expérience suivi de ses bulles de tâches. */
function role(count: number, blobWidth: number): RolePlace {
  const x = cursor
  const { boxes, end } = placeTasks(count, x + blobWidth + 24)
  cursor = end + 70
  return { x, tasks: boxes }
}

const maturiteX = take(740)
const bachelorX = take(612)
const bachelorPlaces = years(bachelorYears, bachelorX, bachelorYears.map((_, i) => (i === bachelorYears.length - 1 ? bachelorProjects.length : 0)))
const jobsPlace = role(jobs.tasks.length, 390)
const masterX = take(612)
const masterPlaces = years(masterYears, masterX, masterProjects.map((p) => p.length))
const assistantPlace = role(assistant.tasks.length, 410)
const rwbPlace = role(rwb.tasks.length, 590)
const takedaX = take(1240)
const takedaRoles = takeda.roles.map((r) => role(r.tasks.length, 450))
const contactX = take(1210)

export const place = {
  maturite: maturiteX, bachelor: bachelorX, jobs: jobsPlace, master: masterX,
  assistant: assistantPlace, rwb: rwbPlace, takeda: takedaX, takedaRoles, contact: contactX,
  bachelorYears: bachelorPlaces, masterYears: masterPlaces,
}
export const WORLD_WIDTH = cursor

/** Étapes de la frise : là où la scène s'arrête quand on clique. */
export const stopXs = {
  maturite: 0,
  bachelor: bachelorX - 60,
  master: masterX - 60,
  rwb: rwbPlace.x - 60,
  takeda: takedaX - 60,
  contact: WORLD_WIDTH, // bout du chemin
}
export type StopId = keyof typeof stopXs

const lastCards = (p: { cards: number[] }[]) => p[p.length - 1].cards
/** Coiffe du bonhomme selon l'endroit où il se trouve. */
export function hatAt(x: number): 'cap' | 'helmet' | null {
  if (x > (lastCards(bachelorPlaces)[0] ?? jobsPlace.x) && x < masterX - 40) return 'cap'
  if (x > (lastCards(masterPlaces).at(-1) ?? assistantPlace.x) && x < rwbPlace.x - 60) return 'cap'
  if (x > rwbPlace.x - 20 && x < contactX - 60) return 'helmet'
  return null
}
