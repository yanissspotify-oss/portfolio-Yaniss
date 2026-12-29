import { groundY } from './layout'

// Le bonhomme est piloté par la distance parcourue, pas par le temps.
// Un pied posé garde sa position dans le décor jusqu'à ce qu'il se lève : il ne peut pas glisser.

const THIGH = 36
const SHIN = 36
const TORSO = 52
const UPPER_ARM = 27
const FOREARM = 25
const ANKLE = 5

export const BONES = { THIGH, SHIN, TORSO, UPPER_ARM, FOREARM }

type Foot = {
  x: number
  lift: number
  state: 'plant' | 'swing' | 'settle'
  from: number
  liftFrom: number
  t0: number
  k: number
  dir: number
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const ease = (t: number) => t * t * (3 - 2 * t)
const frac = (v: number) => v - Math.floor(v)
const facingTilt = (f: number) => f * 5
export const toward = (v: number, target: number, rate: number, dt: number) =>
  lerp(v, target, 1 - Math.exp(-rate * dt))

export class Walker {
  protected parts: Record<string, SVGElement> = {}
  protected feet: Foot[] = []
  private last: number | null = null
  protected phase = 0
  protected speed = 0
  protected go = 0 // 0 = repos, 1 = marche
  protected run = 0 // 0 = marche, 1 = course
  private facing = 1
  private dir = 1
  private stillFor = 1
  private active = false
  protected wave = 0
  private hat: 'cap' | 'helmet' | null = null
  private hats = { cap: 0, helmet: 0 }

  /** Vitesse à partir de laquelle la marche devient course, et sur quelle plage. */
  protected pace = { from: 280, span: 700 }
  /** Décalage entre les deux pieds, en part de cycle. */
  protected offbeat() {
    return 0.5
  }

  constructor(private root: SVGGElement) {
    root.querySelectorAll<SVGElement>('[data-part]').forEach((el) => {
      this.parts[el.dataset.part!] = el
    })
  }

  /** À appeler quand le décor saute (redimensionnement). */
  reset() {
    this.last = null
  }

  /** Diplôme obtenu : un petit jet de confettis au moment où il coiffe la toque. */
  private celebrate() {
    const party = this.parts.party
    party.classList.remove('burst')
    party.getBoundingClientRect() // relance l'animation CSS
    party.classList.add('burst')
  }

  update(d: number, dt: number, time: number, hat: 'cap' | 'helmet' | null = null, waving = false) {
    if (this.last === null || Math.abs(d - this.last) > 900) {
      this.last = d
      this.speed = this.go = this.run = 0
      this.active = false
      this.feet = [13, -13].map((rel) => ({
        x: d + rel, lift: 0, state: 'plant', from: 0, liftFrom: 0, t0: 0, k: 0, dir: 1,
      }))
    }
    const delta = d - this.last
    this.last = d
    if (Math.abs(delta) > 0.03) {
      this.stillFor = 0
      this.dir = Math.sign(delta)
    } else this.stillFor += dt

    const wasActive = this.active
    this.active = this.stillFor < 0.1
    this.speed = toward(this.speed, Math.abs(delta) / dt, 9, dt)
    this.go = toward(this.go, this.active ? clamp(this.speed / 90, 0, 1) : 0, 9, dt)
    this.run = toward(this.run, clamp((this.speed - this.pace.from) / this.pace.span, 0, 1), 6, dt)
    this.facing = toward(this.facing, this.dir, 13, dt)

    // Demi-foulée au sol, distance d'un cycle, part du cycle où le pied touche le sol.
    const reach = lerp(26, 34, this.run)
    const cycle = lerp(98, 380, this.run)
    const stance = (2 * reach) / cycle

    if (this.active) {
      if (!wasActive) this.takeOff(d, stance)
      this.phase += clamp(delta / cycle, -4 * dt, 4 * dt)
      this.feet.forEach((f, i) => this.stepFoot(f, frac(this.phase + i * this.offbeat()), d, reach, stance, dt))
    } else {
      this.feet.forEach((f, i) => this.settleFoot(f, this.feet[1 - i], d, i ? -13 : 13, dt))
    }
    if (hat === 'cap' && this.hat !== 'cap' && this.dir > 0 && delta > 0 && this.speed < 2600) this.celebrate()
    this.hat = hat
    this.wave = toward(this.wave, waving && !this.active ? 1 : 0, 7, dt)
    for (const name of ['cap', 'helmet'] as const) {
      this.hats[name] = toward(this.hats[name], hat === name ? 1 : 0, 12, dt)
      const v = this.hats[name]
      this.set(name, `translate(0 ${-20 - (1 - v) * 26}) rotate(${(1 - v) * 30 + facingTilt(this.facing)}) scale(${v < 0.01 ? 0 : v})`)
    }
    this.pose(d, time, stance, dt)
  }

  /** Départ : le pied le plus en arrière se lève en premier, l'autre reste posé. */
  private takeOff(d: number, stance: number) {
    const [a, b] = this.feet
    const airborne = a.state !== 'plant' ? 1 : b.state !== 'plant' ? 0 : null
    const support = airborne ?? ((a.x - d) * this.dir > (b.x - d) * this.dir ? 0 : 1)
    this.phase = stance / 2 + support / 2
    this.feet[support].state = 'plant'
  }

  private stepFoot(f: Foot, p: number, d: number, reach: number, stance: number, dt: number) {
    if (p < stance) {
      if (f.state !== 'plant') {
        f.state = 'plant'
        f.x = d + reach * (1 - (2 * p) / stance)
      }
      f.x = clamp(f.x, d - reach - 9, d + reach + 9)
      f.lift = toward(f.lift, 0, 30, dt)
      f.k = 0
      return
    }
    const q = (p - stance) / (1 - stance)
    const progress = this.dir > 0 ? q : 1 - q
    if (f.state !== 'swing' || f.dir !== this.dir) {
      f.state = 'swing'
      f.dir = this.dir
      f.from = f.x - d
      f.liftFrom = f.lift
      f.t0 = Math.min(progress, 0.9)
    }
    f.k = clamp((progress - f.t0) / (1 - f.t0), 0, 1)
    f.x = d + lerp(clamp(f.from, -50, 50), this.dir * reach, ease(f.k))
    f.lift = f.liftFrom * (1 - f.k) + Math.sin(Math.PI * f.k) * lerp(11, 27, this.run)
  }

  /** Arrêt : les pieds se replacent un par un, en se soulevant. */
  private settleFoot(f: Foot, other: Foot, d: number, rest: number, dt: number) {
    if (f.state === 'plant') {
      if (Math.abs(f.x - d - rest) < 3 || other.state !== 'plant') return
    }
    if (f.state !== 'settle') {
      f.state = 'settle'
      f.from = f.x - d
      f.liftFrom = f.lift
      f.k = 0
    }
    f.k = Math.min(1, f.k + dt / 0.24)
    f.x = d + lerp(f.from, rest, ease(f.k))
    f.lift = f.liftFrom * (1 - f.k) + Math.sin(Math.PI * f.k) * 6
    if (f.k === 1) {
      f.state = 'plant'
      f.lift = f.k = 0
    }
  }

  protected pose(d: number, time: number, stance: number, _dt: number) {
    const { go, run, facing } = this
    const breath = Math.sin(time * 1.9) * (1 - go)
    const beat = Math.cos(4 * Math.PI * (this.phase - stance / 2))
    const hipX = 0
    const hipY =
      groundY(d) - lerp(75, lerp(69.5, 65, run), go) - go * beat * lerp(1.8, -3, run) - go * run * 4

    this.feet.forEach((f, i) => {
      const x = f.x - d
      const slope = (Math.atan2(groundY(f.x + 4) - groundY(f.x - 4), 8) * 180) / Math.PI
      const pitch = f.state === 'plant' ? 0 : Math.sin(2 * Math.PI * Math.sqrt(f.k)) * lerp(20, 34, run)
      const y = groundY(f.x) - f.lift - ANKLE
      this.limb(`leg${i}`, hipX, hipY, x, y, THIGH, SHIN, facing)
      this.set(`foot${i}`, `translate(${x + 4 * facing} ${y}) rotate(${slope + pitch * facing})`)
    })

    const lean = ((lerp(3, 12, run) * go * facing + breath * 0.3) * Math.PI) / 180
    const torso = TORSO + breath * 0.9
    const neckX = hipX + Math.sin(lean) * torso
    const neckY = hipY - Math.cos(lean) * torso
    this.bone('torso', hipX, hipY, neckX, neckY, TORSO)
    this.set('party', `translate(${neckX} ${neckY - 50})`)
    this.set(
      'head',
      `translate(${neckX + Math.sin(lean) * 27} ${neckY - 27 - breath * 0.5 + go * beat * 0.8})`,
    )

    // Les bras balancent à l'opposé des jambes.
    const swing = Math.sin(2 * Math.PI * (this.phase - stance / 2))
    ;[0, 1].forEach((i) => {
      const side = i ? 1 : -1
      const walkAngle = -side * swing * lerp(27, 48, run) + 4 * facing
      const restAngle = side * -(17 + breath * 1.6)
      const w = i === 0 ? this.wave : 0 // il salue du bras avant
      const upper = lerp(lerp(restAngle, walkAngle, go), 128 * facing, w)
      const bend = lerp(lerp(side * 7, facing * lerp(18, 78, run), go), (28 + Math.sin(time * 9) * 24) * facing, w)
      const a = (upper * Math.PI) / 180
      const b = ((upper + bend) * Math.PI) / 180
      const sx = neckX
      const sy = neckY + 5
      const ex = sx + Math.sin(a) * UPPER_ARM
      const ey = sy + Math.cos(a) * UPPER_ARM
      const hx = ex + Math.sin(b) * FOREARM
      const hy = ey + Math.cos(b) * FOREARM
      this.bone(`arm${i}a`, sx, sy, ex, ey, UPPER_ARM)
      this.bone(`arm${i}b`, ex, ey, hx, hy, FOREARM)
      this.set(`hand${i}`, `translate(${hx} ${hy})`)
    })
  }

  /** Cinématique inverse à deux segments : place le genou entre la hanche et la cheville. */
  protected limb(name: string, x1: number, y1: number, x2: number, y2: number, a: number, b: number, bend: number) {
    const dist = Math.hypot(x2 - x1, y2 - y1)
    const h = Math.sqrt(Math.max(0, a * a - (dist / 2) ** 2)) * bend
    const kx = (x1 + x2) / 2 + ((y2 - y1) / dist) * h
    const ky = (y1 + y2) / 2 - ((x2 - x1) / dist) * h
    this.bone(`${name}a`, x1, y1, kx, ky, a)
    this.bone(`${name}b`, kx, ky, x2, y2, b)
  }

  protected bone(name: string, x1: number, y1: number, x2: number, y2: number, length: number) {
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI - 90
    const scale = Math.hypot(x2 - x1, y2 - y1) / length
    this.set(name, `translate(${x1} ${y1}) rotate(${angle}) scale(1 ${scale})`)
  }

  protected set(name: string, transform: string) {
    this.parts[name].setAttribute('transform', transform)
  }
}
