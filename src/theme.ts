import type { CardTheme, CourseTheme } from './content'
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
  jobs: { paper: '#E8EBF2', title: '#44506E', blob: '#C9D1E2', soft: '#F8F9FC', icons: ['epingle'] },
  assistant: { paper: '#E6D3FF', title: '#6B1FA0', blob: '#C9A9FA', soft: '#F6EFFF', icons: ['dashboard'], logos: ['epfl'] },
  rwb: { paper: '#D9DDE1', title: '#4A5159', blob: '#D3B094', soft: '#F4F5F6', icons: ['goutte'], logos: ['rwb'] },
  takeda: { paper: '#FFC9C9', title: '#C4161C', blob: '#FF8787', soft: '#FFECEC', icons: ['usine'], logos: ['takeda'] },
}
