import type { CardTheme, CourseTheme, RoleTheme } from './content'
import { etape, etoile, galet, large, type Shape } from './shapes'

const icons = import.meta.glob<string>('./assets/icones/*.webp', { eager: true, import: 'default' })
const logos = import.meta.glob<string>('./assets/logos/*.webp', { eager: true, import: 'default' })
const captures = import.meta.glob<string>('./assets/captures/*.{png,webp,jpg}', { eager: true, import: 'default' })
export const icon = (n: string) => icons[`./assets/icones/${n}.webp`]
export const logo = (n: string) => logos[`./assets/logos/${n}.webp`]
/** Capture d'un site si le fichier existe, sinon undefined. */
export const capture = (n: string) =>
  Object.entries(captures).find(([path]) => path.startsWith(`./assets/captures/${n}.`))?.[1]

export const courseTheme: Record<CourseTheme, { color: string; shape: (n: number) => Shape }> = {
  maths: { color: '#2D3E86', shape: () => etoile },
  environnement: { color: '#00BF63', shape: (n) => (n > 7 ? etape : n > 3 ? etoile : galet) },
  data: { color: '#E9B3A3', shape: () => large },
  energie: { color: '#C2A300', shape: (n) => (n > 3 ? etape : galet) },
}

type Look = { paper: string; title: string; blob: string; soft: string; icons: string[]; logos?: string[] }
export const cardTheme: Record<CardTheme, Look> = {
  solaire: { paper: '#69D4A0', title: '#007D41', blob: '#A6D16C', soft: '#D9F6E6', icons: ['solaire'] },
  film: { paper: '#FFB5B5', title: '#C4161C', blob: '#FF8787', soft: '#FFE6E6', icons: ['clap-cinema', 'base-de-donnees'] },
  villes: { paper: '#8BE0B2', title: '#007D41', blob: '#4FCF92', soft: '#DDF7E9', icons: ['ville', 'feuille'] },
  suisse: { paper: '#F0DC4E', title: '#6B5900', blob: '#D9BE1C', soft: '#FBF4C6', icons: ['eclair', 'dollar'] },
  graviere: { paper: '#B3E0FF', title: '#1F4FA8', blob: '#D5F0F0', soft: '#E6F5FF', icons: ['goutte'], logos: ['holcim', 'epfl'] },
  verre: { paper: '#C4F7DF', title: '#007D41', blob: '#69D4A0', soft: '#EDFFF7', icons: ['eprouvette', 'co2'], logos: ['epfl'] },
  microbes: { paper: '#FFE3B5', title: '#A84600', blob: '#F4B66B', soft: '#FFF5E3', icons: ['microbes', 'dashboard'], logos: ['epfl'] },
  glycerol: { paper: '#EFE2A0', title: '#6B5900', blob: '#CDB02A', soft: '#FBF6DC', icons: ['electricite', 'chimie'], logos: ['epfl'] },
}

/** Expériences : couleur du blob, couleur des bulles de tâches et de leur texte. */
export const roleTheme: Record<RoleTheme, { blob: string; bubble: string; text: string }> = {
  jobs: { blob: '#C9D1E2', bubble: '#44506E', text: '#FFFFFF' },
  assistant: { blob: '#E0CCFF', bubble: '#6B1FA0', text: '#FFFFFF' },
  rwb: { blob: '#D3B094', bubble: '#5B636B', text: '#FFFFFF' },
  ems: { blob: '#FFC9C9', bubble: '#C4161C', text: '#FFFFFF' },
  ehs: { blob: '#FFC9C9', bubble: '#FF8787', text: '#4A0508' },
}

/** Couleur de chaque phase, reprise sur la frise : celle du blob principal. */
export const phaseColor = {
  maturite: '#3568E0', bachelor: '#007D41', master: '#AE8DF5', rwb: '#D3B094', takeda: '#FF8787', contact: '#3A53BF',
}
