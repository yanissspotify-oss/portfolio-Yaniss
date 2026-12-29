// Tous les textes du site. C'est le seul fichier à modifier pour changer un mot, une date ou un cours.

export type CourseFamily = {
  id: string
  name: string
  theme: 'maths' | 'environnement'
  courses: string[]
}

export type Project = {
  id: string
  period: string
  title: string
  summary: string
  duration: string
  details: string[]
}

export const site = {
  heading: 'Parcours',
  scrollHint: 'Défiler pour avancer',
  courseWord: { one: 'cours', many: 'cours' },
  close: 'Fermer',
  openProject: 'Voir le projet',
}

export const bachelor = {
  dates: '2019–2023',
  title: 'Bachelor en sciences et ingénierie de l’environnement',
  school: 'EPFL',
  place: 'Écublens',
  photoAlt: 'Les lettres rouges EPFL devant le Rolex Learning Center',
}

export const year1 = {
  title: '1ère année',
  dates: '2019–2020',
  families: [
    {
      id: 'b1-maths',
      name: 'Maths, physique & code',
      theme: 'maths',
      courses: [
        'Physique (mécanique)',
        'Analyse mathématique',
        'Algèbre linéaire',
        'Chimie générale avancée',
        'Physique (thermodynamique)',
        'Probabilités & statistiques',
        'Programmation (Python)',
      ],
    },
    {
      id: 'b1-env',
      name: 'Environnement',
      theme: 'environnement',
      courses: ['Ingénierie environnementale', 'Biologie', 'Géomatique'],
    },
  ] satisfies CourseFamily[],
}

export const solarProject: Project = {
  id: 'acv-solaire',
  period: '3ème année',
  title: 'ACV de panneaux solaires en Norvège',
  summary:
    'Le photovoltaïque est-il vraiment avantageux dans un pays à l’électricité déjà renouvelable ?',
  duration: 'Projet de 4 mois',
  details: [
    'Analyse de cycle de vie complète, du berceau à la tombe : fabrication, transport, exploitation, fin de vie.',
    'Bénéfice environnemental réel évalué face à l’électricité du réseau norvégien.',
  ],
}
