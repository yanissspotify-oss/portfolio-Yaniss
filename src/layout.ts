import { assistant, bachelorProjects, bachelorYears, jobs, masterProjects, masterYears, rwb, takeda, type Task, type Year } from './content'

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
 * Une bulle : sa place fermée, son blob ouvert, et `push` : de combien la suite du parcours
 * se décale vers la droite pendant qu'elle est ouverte. Fermées, les bulles peuvent donc se toucher.
 */
export type BubbleBox = { closed: Box; open: Box; push: number }
/** Tout ce qui commence après ce point se décale quand la bulle s'ouvre. */
export const pushFrom = (b: BubbleBox) => b.closed.x + 50

const withPush = (list: { closed: Box; open: Box }[], next: number, gap: number): BubbleBox[] =>
  list.map((b, i) => ({ ...b, push: Math.max(0, b.open.x + b.open.w + gap - (list[i + 1]?.closed.x ?? next)) }))

const YEAR_GAP = 56
/** Largeur de l'étiquette d'année, qui coiffe ses bulles. */
const YEAR_TAG_W = 440

/** Bulles de cours : une rangée serrée sous l'étiquette de l'année. */
function placeYear(year: Year, start: number) {
  let x = start
  const list = year.families.map((f, i) => {
    const size = openSize(f.courses.length)
    const c = CLOSED[i % CLOSED.length]
    const closed = { x, ...c }
    const y = Math.max(196, Math.min(592 - size.h, c.y + c.h / 2 - size.h / 2 + 30))
    const open = { x: i ? x + 14 : x, y, ...size }
    x += c.w + 4
    return { closed, open }
  })
  const end = Math.max(x, start + YEAR_TAG_W)
  return { boxes: withPush(list, end + YEAR_GAP, 26), end }
}

const TASK = { w: 204, h: 178 }
/** Taille ouverte selon la longueur du texte. */
const taskOpen = (t: Task) => (t.points.join().length + (t.subtitle ?? '').length > 145 ? { w: 640, h: 384 } : { w: 450, h: 372 })
const TASK_STEP = 110

/** Bulles de tâches : deux rangées en quinconce, serrées. */
function placeTasks(tasks: Task[], start: number): { boxes: BubbleBox[]; end: number } {
  const count = tasks.length
  const list = tasks.map((task, i) => {
    const x = start + TASK_STEP * i
    const y = count === 1 ? 270 : i % 2 ? 376 : 200
    return {
      closed: { x, y, ...TASK },
      open: { x: i ? x - TASK_STEP + TASK.w + 14 : x, y: 206, ...taskOpen(task) },
    }
  })
  const end = start + TASK_STEP * (count - 1) + TASK.w
  return { boxes: withPush(list, end + 60, 40), end }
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

type YearPlace = { x: number; boxes: BubbleBox[] }
const years = (list: Year[], cardCounts: number[]) =>
  list.map((year, i): { year: YearPlace; sign: number; cards: number[] } => {
    const x = cursor
    const { boxes, end } = placeYear(year, x)
    cursor = end + YEAR_GAP
    const sign = cursor
    if (cardCounts[i]) cursor += SIGN_W + 70
    const cards = Array.from({ length: cardCounts[i] ?? 0 }, () => take(CARD_STEP))
    return { year: { x, boxes }, sign, cards }
  })

type RolePlace = { x: number; tasks: BubbleBox[] }
/** Un blob d'expérience suivi de ses bulles de tâches. */
function role(tasks: Task[], blobWidth: number): RolePlace {
  const x = cursor
  const { boxes, end } = placeTasks(tasks, x + blobWidth + 4)
  cursor = end + 60
  return { x, tasks: boxes }
}

const maturiteX = take(740)
const bachelorX = take(592)
const bachelorPlaces = years(bachelorYears, bachelorYears.map((_, i) => (i === bachelorYears.length - 1 ? bachelorProjects.length : 0)))
const jobsPlace = role(jobs.tasks, 390)
const masterX = take(592)
const masterPlaces = years(masterYears, masterProjects.map((p) => p.length))
const assistantPlace = role(assistant.tasks, 410)
const rwbPlace = role(rwb.tasks, 590)
const takedaX = take(1240)
const takedaRoles = takeda.roles.map((r) => role(r.tasks, 450))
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

/** Coiffe du bonhomme selon l'endroit où il se trouve. */
export function hatAt(x: number): 'cap' | 'helmet' | null {
  // La toque arrive une fois le dernier projet passé, avec quelques confettis (voir walker.ts).
  if (x > jobsPlace.x + 30 && x < masterX - 40) return 'cap'
  if (x > assistantPlace.x + 30 && x < rwbPlace.x - 60) return 'cap'
  if (x > rwbPlace.x - 20 && x < contactX - 60) return 'helmet'
  return null
}

/** Bulles du parcours, par identifiant. */
export const bubbles: Record<string, BubbleBox> = {}
const register = (items: { id: string }[], boxes: BubbleBox[]) => items.forEach((item, i) => (bubbles[item.id] = boxes[i]))
bachelorYears.forEach((y, i) => register(y.families, bachelorPlaces[i].year.boxes))
masterYears.forEach((y, i) => register(y.families, masterPlaces[i].year.boxes))
register(jobs.tasks, jobsPlace.tasks)
register(assistant.tasks, assistantPlace.tasks)
register(rwb.tasks, rwbPlace.tasks)
takeda.roles.forEach((r, i) => register(r.tasks, takedaRoles[i].tasks))
