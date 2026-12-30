// Contenu de la séance. Les identifiants servent de clés aux coches enregistrées :
// changer un texte est sans risque, changer un identifiant perd la coche correspondante.
export interface Exercise {
  id: string;
  name: string;
  /** Matériel, en petit sous le nom. */
  gear?: string;
  /** Une case par série, toutes avec le même objectif. */
  sets?: { count: number; target: string };
}

export interface Block {
  id: string;
  name: string;
  exercises: Exercise[];
}

const NB = "\u00a0"; // espace insécable : ni « : » ni unité seuls en début de ligne

export const WORKOUT: Block[] = [
  {
    id: "echauffement",
    name: "Échauffement",
    exercises: [
      { id: "marche", name: `Marche sur place genoux hauts${NB}: 2${NB}min` },
      { id: "cercles", name: `Cercles de bras${NB}: 10${NB}avant, 10${NB}arrière` },
      { id: "squats", name: `Squats à vide${NB}: 10` },
      { id: "tirage", name: `Tirage vertical${NB}: 10`, gear: `Élastique 10${NB}kg` },
    ],
  },
  {
    id: "seance",
    name: "Séance principale",
    exercises: [
      { id: "tirage", name: "Tirage vertical", gear: `Élastique 30${NB}kg`, sets: { count: 3, target: "10-12" } },
      { id: "squat", name: "Squat", gear: `2 haltères de 5${NB}kg`, sets: { count: 3, target: "12-15" } },
      { id: "pompes", name: "Pompes", sets: { count: 3, target: "8-12" } },
      {
        id: "souleve",
        name: "Soulevé de terre jambes semi-tendues",
        gear: `Élastique 20 ou 30${NB}kg`,
        sets: { count: 3, target: "12-15" },
      },
      { id: "epaules", name: "Développé épaules", gear: `2 haltères de 5${NB}kg`, sets: { count: 3, target: "10-12" } },
      { id: "gainage", name: "Gainage avant-bras", sets: { count: 3, target: `20-40${NB}s` } },
    ],
  },
  {
    id: "bonus",
    name: "Bonus bras",
    exercises: [
      { id: "curl", name: "Curl biceps", gear: `2 haltères de 5${NB}kg`, sets: { count: 2, target: "12-15" } },
      {
        id: "triceps",
        name: "Extension triceps",
        gear: `Élastique 10${NB}kg au plafond`,
        sets: { count: 2, target: "12-15" },
      },
    ],
  },
];

export const exerciseId = (b: Block, e: Exercise) => `${b.id}.${e.id}`;
export const setId = (b: Block, e: Exercise, n: number) => `${b.id}.${e.id}.${n}`;
export const setLabel = (n: number, target: string) => `Série ${n}${NB}: ${target}`;

export const setNumbers = (e: Exercise): number[] => Array.from({ length: e.sets?.count ?? 0 }, (_, i) => i + 1);

export const ALL_IDS: string[] = WORKOUT.flatMap((b) => [
  b.id,
  ...b.exercises.flatMap((e) => [exerciseId(b, e), ...setNumbers(e).map((n) => setId(b, e, n))]),
]);
