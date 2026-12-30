// Tous les textes du site. C'est le seul fichier à modifier pour changer un mot, une date, un lien ou un cours.

export type CourseTheme = 'maths' | 'environnement' | 'energie' | 'data'
export type CourseFamily = { id: string; name: string; theme: CourseTheme; courses: string[] }
export type Year = { id: string; title: string; dates: string; families: CourseFamily[] }

export type CardTheme =
  | 'solaire' | 'film' | 'villes' | 'suisse' | 'graviere' | 'verre' | 'microbes' | 'glycerol'

/** Une tâche d'une expérience : une petite bulle, son détail au clic. */
export type Task = { id: string; name: string; subtitle?: string; points: string[] }

export type RoleTheme = 'jobs' | 'assistant' | 'rwb' | 'ems' | 'ehs'
/** Une expérience : un blob avec titre et résumé, puis une bulle par tâche. */
export type Role = {
  theme: RoleTheme
  title: string
  dates?: string
  summary: string
  /** Logos (src/assets/logos) affichés sous le résumé. */
  logos?: { file: string; alt: string }[]
  note?: string
  link?: { label: string; url: string }
  tasks: Task[]
}

/** Une carte de projet : titre et résumé visibles, le reste au clic. */
export type Detail = {
  id: string
  theme: CardTheme
  title: string
  summary: string
  /** Petite étiquette de la carte : durée ou dates. */
  tag: string
  /** Contexte affiché dans le panneau. */
  context: string
  points: string[]
}

/** Mettre l'adresse à la place de 'TODO' quand le site est en ligne. */
export const TODO = 'TODO'

export type Demo = { id: string; name: string; text: string; url: string }

export const site = {
  title: 'Yaniss Augot, ingénieur en environnement EPFL',
  scrollHint: 'Défiler pour avancer',
  courses: 'cours',
  project: 'Projet',
  detail: 'Détail',
  /** Panneau planté avant chaque série de projets. */
  sign: 'Place aux projets !',
  signCount: { one: 'projet', many: 'projets' },
  close: 'Fermer',
  seeDetails: 'Voir les détails',
  openSite: 'Ouvrir le site',
  soon: 'Bientôt en ligne',
  soonShort: 'Bientôt',
}

export const home = {
  name: 'Yaniss Augot',
  job: 'Ingénieur en environnement EPFL, mineur en énergie',
  intro: 'Mes études et mes projets m’ont donné envie d’explorer plusieurs domaines :',
  // Le dernier domaine est précédé de « et surtout l’ ».
  fields: [
    { before: 'l’', word: 'énergie' },
    { before: ', l’', word: 'environnement' },
    { before: ', la ', word: 'durabilité' },
    { before: ', et surtout l’', word: 'analyse de données' },
  ],
  about: 'Ce portfolio est la version vivante et plus complète de mon CV. Bonne balade !',
  photoAlt: 'Portrait de Yaniss Augot',
  cv: 'Télécharger mon CV',
  personal: {
    title: 'Projets personnels',
    demos: [
      {
        id: 'youstats',
        name: 'YouStats',
        text: 'Mes statistiques YouTube en tableau de bord. On peut aussi y charger ses propres données, à demander via Google Takeout.',
        url: 'https://youtube-stats-three.vercel.app',
      },
      {
        id: 'spotistats',
        name: 'SpotiStats',
        text: 'Mes statistiques d’écoute Spotify. On peut aussi y charger ses propres données, à demander à Spotify.',
        url: 'https://spotistats-ynx2.vercel.app/',
      },
      {
        id: 'timelinewrapped',
        name: 'TimelineWrapped',
        text: 'Mes déplacements Google Maps mis en images.',
        url: 'https://timelinetrajets.vercel.app/accueil',
      },
    ] as Demo[],
  },
  academic: {
    title: 'Projet académique',
    demos: [
      {
        id: 'energy',
        name: 'Energy Project',
        text: 'Cartographie énergétique d’un site de production, issue de mon projet de master chez Takeda.',
        url: 'https://energy-mapping.vercel.app',
      },
    ] as Demo[],
  },
}

/** essentiel : version courte ; complet : toutes les étapes. */
export type Route = 'essentiel' | 'complet'

export const journey = {
  title: 'Parcours',
  timelineLabel: 'Étapes du parcours',
  routesLabel: 'Longueur du parcours',
  routes: { essentiel: 'L’essentiel', complet: 'Parcours complet' } as Record<Route, string>,
  /** Au bout de la version courte. */
  more: 'Voir le parcours complet',
}

/** Libellés de la frise du bas. */
export const stops = {
  maturite: '2019',
  bachelor: 'Bachelor',
  master: 'Master',
  rwb: 'RWB',
  takeda: 'Takeda',
  contact: 'Contact',
}

export const maturite = {
  dates: '2016–2019',
  title: 'Maturité gymnasiale scientifique',
  subtitle: 'Physique et application des maths',
  school: 'Lycée Denis-de-Rougemont',
  place: 'Neuchâtel',
  photoAlt: 'La façade jaune du lycée Denis-de-Rougemont',
}

export const bachelor = {
  dates: '2019–2023',
  title: 'Bachelor en sciences et ingénierie de l’environnement',
  subtitle: '',
  school: 'EPFL',
  place: 'Écublens',
  photoAlt: 'Les lettres rouges EPFL devant le Rolex Learning Center',
}

export const bachelorYears: Year[] = [
  {
    id: 'b1',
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
    ],
  },
  {
    id: 'b2',
    title: '2ème année',
    dates: '2020–2021',
    families: [
      {
        id: 'b2-maths',
        name: 'Maths, physique & code',
        theme: 'maths',
        courses: [
          'Mécanique des fluides',
          'Analyse mathématique',
          'Physique (électromagnétisme)',
          'Probabilités & statistiques avancées',
          'Programmation (C, Matlab, R, SQL)',
        ],
      },
      {
        id: 'b2-env',
        name: 'Environnement',
        theme: 'environnement',
        courses: [
          'Science du sol',
          'Écologie',
          'Systèmes d’information géographique (SIG)',
          'Chimie environnementale',
          'Microbiologie',
          'Chantier urbain',
        ],
      },
    ],
  },
  {
    id: 'b3',
    title: '3ème année',
    dates: '2021–2022',
    families: [
      {
        id: 'b3-maths',
        name: 'Maths, physique & code',
        theme: 'maths',
        courses: [
          'Optimisation et recherche opérationnelle',
          'Analyse mathématique',
          'Commande de systèmes dynamiques',
          'Signaux, instruments et systèmes',
        ],
      },
      {
        id: 'b3-env',
        name: 'Environnement',
        theme: 'environnement',
        courses: [
          'Hydrologie',
          'Hydraulique',
          'Analyse de cycle de vie',
          'Analyse de systèmes environnementaux',
          'Physique-chimie de l’atmosphère',
          'Télédétection',
          'Législation environnementale',
          'Remédiation des sites',
          'Valorisation des déchets',
          'Écosystèmes',
          'Traitement des eaux',
        ],
      },
    ],
  },
]

export const bachelorProjects: Detail[] = [
  {
    id: 'acv-solaire',
    theme: 'solaire',
    title: 'ACV de panneaux solaires en Norvège',
    summary: 'Le photovoltaïque est-il vraiment avantageux dans un pays à l’électricité déjà renouvelable ?',
    tag: '4 mois',
    context: 'Bachelor, 3ème année',
    points: [
          'Analyse de cycle de vie complète, du berceau à la tombe : fabrication, transport, exploitation, fin de vie.',
          'Bénéfice environnemental réel évalué face à l’électricité du réseau norvégien.',
        ],
  },
]

export const jobs: Role = {
  theme: 'jobs',
  title: 'Jobs étudiants',
  dates: '2022–2023',
  summary: 'Deux emplois à 20 % autour du dossier de santé.',
  logos: [
    { file: 'cara', alt: 'CARA' },
    { file: 'mon-dossier-sante', alt: 'Mon Dossier Santé' },
  ],
  tasks: [
    {
      id: 'cara',
      name: 'CARA',
      subtitle: 'Canton de Vaud · avr.–sept. 2023, 20 %',
      points: [
        'Promotion du dossier électronique du patient',
        'Public : cliniques, hôpitaux et médecins',
        'Analyse de données',
      ],
    },
    {
      id: 'mds',
      name: 'MonDossierSanté',
      subtitle: 'Neuchâtel · sept. 2022–févr. 2023, 20 %',
      points: [
        'Accompagnement des usagers',
        'Rédaction de fiches tutoriels',
      ],
    },
  ],
}

export const master = {
  dates: '2023–2026',
  title: 'Master en ingénierie de l’environnement, mineur en énergie',
  subtitle: 'Spécialisation en computation, sensing & modelling',
  school: 'EPFL',
  place: 'Écublens',
  photoAlt: '',
}

export const masterYears: Year[] = [
  {
    id: 'm1',
    title: '1ère année',
    dates: '2023–2024',
    families: [
      {
        id: 'm1-data',
        name: 'Data & mesure',
        theme: 'data',
        courses: [
          'Applied data analysis',
          'Sensor orientation',
          'Sensing & spatial modeling for earth observation',
        ],
      },
      {
        id: 'm1-env',
        name: 'Environnement',
        theme: 'environnement',
        courses: [
          'Processus atmosphériques',
          'Air pollution',
          'Traitement des eaux et des eaux usées',
          'Évaluation de la durabilité des systèmes urbains',
        ],
      },
      {
        id: 'm1-energie',
        name: 'Énergie',
        theme: 'energie',
        courses: [
          'Conversion des énergies',
          'Énergies renouvelables',
          'Introduction à l’ingénierie nucléaire',
          'Principles of power systems',
        ],
      },
    ],
  },
  {
    id: 'm2',
    title: '2ème année',
    dates: '2024–2025',
    families: [
      { id: 'm2-data', name: 'Data & mesure', theme: 'data', courses: ['Analyses statistiques multivariées'] },
      {
        id: 'm2-env',
        name: 'Environnement',
        theme: 'environnement',
        courses: ['Phénomènes de transport des fluides', 'Ingénierie des déchets solides'],
      },
      {
        id: 'm2-energie',
        name: 'Énergie',
        theme: 'energie',
        courses: ['Analyse de cycle de vie des systèmes d’énergie', 'Projet en énergie'],
      },
    ],
  },
]

/** Projets du master, rangés par année (même ordre que masterYears). */
export const masterProjects: Detail[][] = [
  [
    {
      id: 'film',
      theme: 'film',
      title: 'Prédire le succès d’un film',
      summary: 'Machine learning pour prédire la note IMDb et les recettes au box-office.',
      tag: '4 mois',
      context: 'Master, 1ère année',
      points: [
            'Environ 40 000 films : acteurs principaux (sexe, âge, notoriété), synopsis, pays de production, thèmes.',
            'Modèles prédisant les revenus et la note IMDb à partir de ces paramètres.',
          ],
    },
    {
      id: 'villes',
      theme: 'villes',
      title: 'Noter la durabilité des villes',
      summary: 'Une note de durabilité et de qualité de vie pour comparer des villes.',
      tag: '4 mois',
      context: 'Master, 1ère année',
      points: [
            'Une dizaine d’indicateurs : propreté de l’eau, coût de la vie, CO₂, pollution lumineuse et sonore, pauvreté, « walkability », transports en commun, chômage, pouvoir d’achat.',
            'Indice agrégé et classement des villes.',
          ],
    },
    {
      id: 'suisse-2050',
      theme: 'suisse',
      title: 'Quelles énergies pour la Suisse en 2050 ?',
      summary: 'Évaluation économique (CAPEX et OPEX) de la transition net-zéro.',
      tag: '4 mois',
      context: 'Master, 1ère année',
      points: [
            'Comparaison des énergies utilisables en Suisse et des baisses de prix probables selon les avancées technologiques.',
            'Diagramme de Sankey attribuant un type d’énergie à chaque secteur, pour estimer CAPEX et OPEX annuels jusqu’en 2050.',
          ],
    },
  ],
  [
    {
      id: 'graviere',
      theme: 'graviere',
      title: 'Impact d’une gravière sur la nappe phréatique et la biodiversité',
      summary: 'Modélisation de la nappe et suivi du site, dans la plaine du Rhône.',
      tag: '4 mois',
      context: 'Master, 2ème année, avec Holcim',
      points: [
            'Modélisation de la nappe avec MODFLOW, dans la plaine du Rhône, en Valais.',
            'Analyses chimiques, suivi des néophytes envahissantes et d’une espèce d’oiseau sur le site.',
          ],
    },
    {
      id: 'verre',
      theme: 'verre',
      title: 'Verre ou plastique au laboratoire ?',
      summary: 'Analyse de cycle de vie d’ustensiles de laboratoire.',
      tag: '4 mois',
      context: 'Master, 2ème année',
      points: [
            'Verrerie réutilisable comparée au plastique à usage unique : production, utilisation, fin de vie.',
            'Consommations d’énergie et d’eau du lavage et de l’autoclave.',
            'Scénarios d’utilisation et de fin de vie (incinération, durée de vie), analyses de sensibilité.',
          ],
    },
    {
      id: 'microbes',
      theme: 'microbes',
      title: 'Les microbes qui produisent du méthane',
      summary: 'Analyse de réseaux microbiens pour améliorer la production de biométhane.',
      tag: '4 mois',
      context: 'Master, 2ème année',
      points: [
            'Graphes de co-occurrence pour identifier les micro-organismes qui favorisent ou inhibent la production dans les digesteurs anaérobies.',
            'Définition d’une communauté microbienne type associée à une production élevée.',
          ],
    },
    {
      id: 'glycerol',
      theme: 'glycerol',
      title: 'De l’électricité à partir du glycérol',
      summary: 'Conversion électrochimique du glycérol.',
      tag: '4 mois',
      context: 'Master, 2ème année',
      points: ['Variation des paramètres du procédé pour optimiser la production d’électricité.'],
    },
  ],
]

/** Version courte : tous les projets, regroupés par diplôme. `sign` est écrit sur le panneau. */
export const essentialProjects = {
  bachelor: { sign: 'Bachelor', projects: bachelorProjects },
  master: { sign: 'Master', projects: masterProjects.flat() },
}

export const assistant: Role = {
  theme: 'assistant',
  title: 'Assistant de cours, analyses multivariées',
  dates: 'Juin–nov. 2025',
  summary: 'EPFL',
  tasks: [
    {
      id: 'notebooks',
      name: 'Notebooks & exercices',
      points: [
        'Refonte du cours en notebooks R',
        'Statistiques multivariées, tests d’hypothèses',
        'Arbres de décision et boosted trees',
        'Exercices, corrections et quiz',
      ],
    },
  ],
}

export const rwb = {
  dates: 'Sept. 2025–févr. 2026',
  title: 'Stagiaire ingénieur hydraulicien',
  company: 'RWB Valais SA',
  place: 'Martigny',
  tasks: [
    {
      id: 'reseaux',
      name: 'Réseaux d’eau',
      points: [
        'Modélisation de réseaux d’eau et de PGEE pour éviter les inondations',
        'Modélisation des eaux à l’échelle d’un bassin versant',
        'Appui sur des projets de STEP',
      ],
    },
    {
      id: 'automatisation',
      name: 'Inspections & SIG',
      points: [
        'Observations caméra des conduites (fichiers db3) transposées dans un SIG',
        'Coordonnées et qualification de chaque observation directement dans QGIS',
        'Abaques hydrauliques transformés en modèles de calcul',
        'Python, SQL, QGIS',
      ],
    },
    {
      id: 'chantiers',
      name: 'Chantiers & appels d’offres',
      points: [
        'Évaluation d’appels d’offres',
        'Suivi de chantiers avec les chefs de projet',
        'Contrôle des prix',
      ],
    },
    {
      id: 'eponge',
      name: 'Ville éponge',
      points: [
        'Aide à un chef de projet pour écrire une proposition de projet',
        'En collaboration avec une ville valaisanne',
        'But : promouvoir l’efficacité de ce type de projets',
      ],
    },
  ] as Task[],
}

export const takeda = {
  dates: 'Avr.–sept. 2026',
  title: 'Takeda Pharmaceuticals',
  place: 'Neuchâtel',
  highlight: { before: 'Jusqu’à', figure: '500 000 CHF', after: 'd’économies par an' },
  roles: [
    {
      theme: 'ems',
      title: 'Chef de projet, Energy Management System',
      summary: 'Réduire les consommations d’électricité, d’eau et de gaz d’un site de production.',
      note: 'Projet de master, note 5.75/6',
      link: { label: 'Voir le projet', url: 'https://energy-mapping.vercel.app' },
      tasks: [
        {
          id: 'audit',
          name: 'Audit énergétique',
          points: [
            'Lecture de centaines de P&ID et de schémas unifilaires',
            'Cartographie des consommateurs d’eau, de gaz et d’électricité',
            'Cheminement des utilités du site',
            'Données de 180 points de mesure',
          ],
        },
        {
          id: 'analyse',
          name: 'Analyse en Python',
          points: [
            'Deux ans de consommations et de factures',
            'Baseline, surconsommations, fuites',
            'Indicateurs de performance (ISO 50001)',
          ],
        },
        {
          id: 'solutions',
          name: 'KPI & rendements',
          points: [
            'Mise en observation des KPI de process',
            'Rendements des machines comparés aux indicateurs des constructeurs',
            'Estimation des baisses de coûts à partir de ces indicateurs',
            'Aussi étudiés : pompes à chaleur, récupération de chaleur, photovoltaïque',
          ],
        },
        {
          id: 'capex',
          name: 'CAPEX & appels d’offres',
          points: [
            'Initiation à l’estimation de CAPEX',
            'Initiation aux appels d’offres',
          ],
        },
      ],
    },
    {
      theme: 'ehs',
      title: 'Stagiaire EHS',
      summary: 'Digitaliser les permis de travail et suivre les risques du site.',
      tasks: [
        {
          id: 'powerapps',
          name: 'Power Apps',
          points: [
            'Digitalisation des permis de travail',
            'Suivi des entrées et sorties du site',
          ],
        },
        {
          id: 'powerbi',
          name: 'Power BI',
          points: [
            'Permis à risque',
            'Détection des co-activités',
            'Alertes de renouvellement des formations',
          ],
        },
      ],
    },
  ] as Role[],
}

export const arrival = {
  title: 'Contact',
  available: 'Disponible immédiatement',
  place: 'Lausanne',
  email: 'augotyaniss@gmail.com',
  emailButton: 'M’écrire',
  linkedin: { label: 'linkedin.com/in/yaniss-augot-904b60271', button: 'LinkedIn', url: 'https://www.linkedin.com/in/yaniss-augot-904b60271/' },
  skills: [
    { title: 'Données & programmation', items: ['Python', 'Excel', 'Power BI', 'Power Apps', 'SQL', 'R', 'Matlab', 'C'] },
    { title: 'Ingénierie', items: ['QGIS', 'MODFLOW', 'OpenLCA', 'MS Visio'] },
    { title: 'Langues', items: ['français (langue maternelle)', 'anglais (C1)', 'allemand (B1–B2)'] },
  ],
}
