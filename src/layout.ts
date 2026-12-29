// Géométrie de la scène, en unités : la scène fait toujours 900 unités de haut.
export const WORLD_WIDTH = 2820
export const STAGE_HEIGHT = 900
/** Position du bonhomme, en fraction de la largeur de l'écran. */
export const WALKER_AT = 1 / 3
/** Pixels de défilement pour un pixel de décor. */
export const SCROLL_RATIO = 1.25

/** Hauteur du chemin en x. Le bonhomme et le tracé utilisent la même fonction. */
export const groundY = (x: number) => 782 + 15 * Math.sin(x / 210) + 6 * Math.sin(x / 97 + 1)

export function groundPath(from: number, to: number) {
  let d = ''
  for (let x = from; x <= to; x += 12) d += `${d ? 'L' : 'M'}${x} ${groundY(x).toFixed(1)}`
  return d
}
