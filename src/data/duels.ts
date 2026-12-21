/**
 * Duels « X vs Y » (roadmap E10) : les comparaisons que les acheteurs tapent dans un moteur
 * de recherche, une page statique chacune (/comparer/x-vs-y/). Le modèle le plus recherché
 * en premier : il donne l'ordre de l'URL et du titre. Tout le contenu de la page est calculé
 * depuis les fiches (src/lib/duel.ts) ; ajouter une paire suffit. Les paires « à prix égal »
 * (ex-bons plans, src/lib/valueComparisons.ts) s'y ajoutent au build (lib/duel, duelPairs).
 */
/**
 * Modèles les plus recherchés en France : chacun reçoit en plus ses rivaux les plus proches
 * (même gabarit, prix voisin), calculés au build par lib/duel (getDuelGroups). L'ordre ne
 * compte pas ; le modèle de cette liste vient en premier dans l'URL du duel.
 */
export const DUEL_SEEDS: string[] = [
  "renault-5", "peugeot-e-208", "tesla-model-y", "tesla-model-3", "renault-twingo", "citroen-e-c3", "dacia-spring",
  "renault-4", "renault-scenic", "renault-megane-2026", "peugeot-e-2008", "peugeot-e-3008", "peugeot-e-5008", "mg-mg4", "citroen-e-c3-aircross",
  "kia-ev3", "kia-ev2", "kia-ev4", "skoda-elroq", "skoda-enyaq", "vw-id3", "vw-id2", "vw-id4", "bmw-ix1", "bmw-i4",
  "bmw-ix3-neue-klasse", "fiat-grande-panda", "fiat-600e", "hyundai-inster", "hyundai-kona", "hyundai-ioniq-5",
  "byd-dolphin-surf", "byd-atto-3", "citroen-e-c4", "citroen-e-c5-aircross", "volvo-ex30", "mini-cooper", "jeep-avenger",
  "ford-puma-gen-e", "toyota-c-hr-plus", "cupra-born", "opel-frontera-electric", "leapmotor-t03", "audi-q4-e-tron",
  "mercedes-cla", "kia-ev6", "nissan-leaf", "alpine-a290",
];

export const DUEL_GROUPS: { label: string; pairs: [string, string][] }[] = [
  {
    label: "Citadines",
    pairs: [
      ["renault-5", "citroen-e-c3"],
      ["renault-5", "peugeot-e-208"],
      ["renault-5", "mini-cooper"],
      ["renault-5", "fiat-grande-panda"],
      ["renault-5", "byd-dolphin-surf"],
      ["renault-5", "alpine-a290"],
      ["renault-5", "renault-twingo"],
      ["renault-5", "nissan-micra"],
      ["renault-5", "hyundai-inster"],
      ["renault-5", "vw-id2"],
      ["citroen-e-c3", "fiat-grande-panda"],
      ["citroen-e-c3", "dacia-spring"],
      ["dacia-spring", "renault-twingo"],
      ["dacia-spring", "byd-dolphin-surf"],
      ["renault-twingo", "leapmotor-t03"],
      ["renault-twingo", "hyundai-inster"],
      ["peugeot-e-208", "opel-corsa-electric"],
      ["alpine-a290", "mini-cooper"],
    ],
  },
  {
    label: "Petits SUV",
    pairs: [
      ["renault-4", "renault-5"],
      ["renault-4", "peugeot-e-2008"],
      ["renault-4", "kia-ev3"],
      ["renault-4", "skoda-epiq"],
      ["renault-4", "citroen-e-c3-aircross"],
      ["citroen-e-c3", "citroen-e-c3-aircross"],
      ["citroen-e-c3-aircross", "opel-frontera-electric"],
      ["peugeot-e-2008", "jeep-avenger"],
      ["peugeot-e-2008", "opel-mokka-electric"],
      ["peugeot-e-2008", "hyundai-kona"],
      ["jeep-avenger", "fiat-600e"],
      ["volvo-ex30", "mini-aceman"],
      ["volvo-ex30", "smart-1"],
      ["kia-ev3", "skoda-elroq"],
      ["kia-ev3", "volvo-ex30"],
      ["kia-ev3", "mg-s5"],
      ["skoda-elroq", "mg-s5"],
      ["kia-ev3", "hyundai-kona"],
    ],
  },
  {
    label: "Compactes",
    pairs: [
      ["renault-megane-2026", "vw-id3"],
      ["renault-megane-2026", "nissan-leaf"],
      ["kia-ev4", "vw-id3"],
      ["vw-id3", "mg-mg4"],
      ["vw-id3", "cupra-born"],
      ["mg-mg4", "byd-dolphin"],
      ["skoda-elroq", "vw-id3"],
    ],
  },
  {
    label: "SUV familiaux",
    pairs: [
      ["tesla-model-y", "skoda-enyaq"],
      ["tesla-model-y", "vw-id4"],
      ["tesla-model-y", "hyundai-ioniq-5"],
      ["tesla-model-y", "kia-ev6"],
      ["tesla-model-y", "renault-scenic"],
      ["tesla-model-y", "peugeot-e-3008"],
      ["tesla-model-y", "bmw-ix3-neue-klasse"],
      ["tesla-model-y", "polestar-4"],
      ["tesla-model-y", "byd-seal-u"],
      ["peugeot-e-3008", "renault-scenic"],
      ["peugeot-e-3008", "citroen-e-c5-aircross"],
      ["peugeot-e-3008", "opel-grandland-electric"],
      ["renault-scenic", "skoda-enyaq"],
      ["renault-scenic", "mg-s5"],
      ["skoda-elroq", "skoda-enyaq"],
      ["hyundai-ioniq-5", "kia-ev6"],
      ["kia-ev9", "hyundai-ioniq-9"],
    ],
  },
  {
    label: "Berlines",
    pairs: [
      ["tesla-model-3", "tesla-model-y"],
      ["tesla-model-3", "bmw-i4"],
      ["tesla-model-3", "mercedes-cla"],
      ["tesla-model-3", "byd-seal"],
      ["tesla-model-3", "polestar-2"],
      ["tesla-model-3", "vw-id7"],
    ],
  },
  {
    label: "Ludospaces et vans",
    pairs: [
      ["renault-kangoo", "citroen-e-berlingo"],
      ["vw-id-buzz", "peugeot-e-traveller"],
    ],
  },
];

export const DUELS: [string, string][] = DUEL_GROUPS.flatMap((g) => g.pairs);

export const duelSlug = (a: string, b: string) => `${a}-vs-${b}`;
