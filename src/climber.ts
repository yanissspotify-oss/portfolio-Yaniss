import { BONES, clamp, lerp, toward, Walker } from './walker'

// Version mobile : le même bonhomme descend en rappel. Ses pas suivent la même logique que la marche,
// tournée d'un quart de tour : un pied posé reste fixe sur la paroi. En allant vite, il descend par bonds.
// Repère local : x = 0 au bord gauche de l'écran, y = 0 à la hauteur des hanches.

const HANG = 54 // distance entre la paroi et les hanches
const STAND = 74 // hauteur des hanches, debout
const ANKLE = 5

export type Cliff = {
  /** Bord de la paroi à la hauteur y. */
  wall: (y: number) => number
  /** Point d'attache de la corde. */
  anchor: { x: number; y: number }
  /** Bout de la corde. */
  end: number
  landed: boolean
}

export class Climber extends Walker {
  private cliff: Cliff = { wall: () => 20, anchor: { x: 70, y: -200 }, end: 400, landed: false }
  private land = 0 // 0 = suspendu, 1 = debout sur la corniche
  private out = 0 // élan qui l'écarte de la paroi
  private sway = 0

  protected pace = { from: 120, span: 380 }
  /** Lentement, un pied après l'autre ; vite, les deux ensemble. */
  protected offbeat() {
    return lerp(0.5, 0.07, this.run)
  }

  descend(d: number, dt: number, time: number, hat: 'cap' | 'helmet' | null, cliff: Cliff) {
    this.cliff = cliff
    this.update(d, dt, time, hat, cliff.landed)
  }

  protected pose(d: number, time: number, stance: number, dt: number) {
    const { anchor, wall, end, landed } = this.cliff
    this.land = toward(this.land, landed ? 1 : 0, 9, dt)
    const { land, go, run } = this
    const breath = Math.sin(time * 1.9) * (1 - go)

    // En vol entre deux appuis, tout le corps s'écarte de la paroi.
    const p = this.phase - Math.floor(this.phase)
    const flight = p > stance ? Math.sin((Math.PI * (p - stance)) / (1 - stance)) : 0
    this.out = toward(this.out, flight * run * go * 17, 16, dt)
    this.sway = toward(this.sway, go * run * 16, 4, dt)

    const hipX = lerp(wall(0) + HANG + this.out + breath * 0.8, 72, land)
    const hipY = 0
    this.feet.forEach((f, i) => {
      const along = 12 + clamp(f.x - d, -36, 36)
      const push = f.state === 'plant' ? 0 : f.lift * 0.8
      const x = lerp(wall(along) + ANKLE + push, hipX + (i ? -13 : 13), land)
      const y = lerp(along, STAND - ANKLE, land)
      this.limb(`leg${i}`, hipX, hipY, x, y, BONES.THIGH, BONES.SHIN, land > 0.5 ? 1 : -1)
      this.set(`foot${i}`, `translate(${x + 4 * land} ${y - 4 * (1 - land)}) rotate(${lerp(-84 + push, 0, land)})`)
    })

    const lean = (lerp(17 + this.out * 0.35 + breath, 0, land) * Math.PI) / 180
    const neckX = hipX + Math.sin(lean) * BONES.TORSO
    const neckY = hipY - Math.cos(lean) * BONES.TORSO
    this.bone('torso', hipX, hipY, neckX, neckY, BONES.TORSO)
    // Il regarde sous lui pendant la descente.
    this.set('head', `translate(${lerp(neckX + 3, neckX, land)} ${neckY - 27}) rotate(${lerp(-9, 0, land)})`)
    this.set('party', `translate(${neckX} ${neckY - 50})`)

    // Descendeur à la ceinture : la corde y passe, tendue au-dessus, libre en dessous.
    const belay = { x: hipX - 7, y: hipY - 7 }
    const slide = Math.sin(2 * Math.PI * this.phase) * go * 5
    const grip = 62 + slide
    const t = clamp((belay.y - grip - anchor.y) / (belay.y - anchor.y), 0, 1)
    const up = { x: lerp(anchor.x, belay.x, t), y: belay.y - grip }
    const brake = { x: hipX + 11, y: hipY + 1 - slide * 0.4 }
    const shoulder = { x: neckX, y: neckY + 5 }

    // Debout sur la corniche, il lâche la corde et salue.
    const wave = Math.sin(time * 9) * 9 * this.wave
    const front = { x: lerp(up.x, neckX + 30 + wave, land), y: lerp(up.y, neckY - 30, land) }
    const back = { x: lerp(brake.x, neckX - 17, land), y: lerp(brake.y, neckY + 53, land) }
    ;[front, back].forEach((h, i) => {
      this.limb(`arm${i}`, shoulder.x, shoulder.y, h.x, h.y, BONES.UPPER_ARM, BONES.FOREARM, i ? -1 : 1)
      this.set(`hand${i}`, `translate(${h.x} ${h.y})`)
    })

    const loose = anchor.x + Math.sin(time * 1.4) * 2 - this.sway
    const low = lerp(brake.x, belay.x, land)
    this.parts.rope.setAttribute(
      'd',
      `M${anchor.x} ${anchor.y}L${belay.x} ${belay.y}` +
        (end > 90
          ? `L${low} ${brake.y}C${low + 4} ${brake.y + 46} ${loose} 60 ${loose} 130C${loose} 210 ${anchor.x} 220 ${anchor.x} 320V${Math.max(320, end)}`
          : `L${low} ${end}`),
    )
    this.set('gear', `translate(${hipX} ${hipY})`)
  }
}
