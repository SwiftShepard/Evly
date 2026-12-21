/**
 * Registre central des sources d'Evly.
 *
 * Chaque source documente un éditeur (tester, magazine, constructeur,
 * agrégateur, source réglementaire). Les fiches véhicule référencent
 * ces sources par leur `id` court, soit via `vehicle.sources`, soit
 * via `vehicle.rangeTests[].sourceId`.
 *
 * Niveau de confiance :
 *   - high   : tester reconnu avec protocole documenté + reproductible
 *   - medium : presse VE professionnelle ou constructeur officiel
 *   - low    : source à vérifier ou peu documentée
 */

export type SourceType =
  | "tester"
  | "magazine"
  | "manufacturer"
  | "aggregator"
  | "regulatory";

export type TrustLevel = "high" | "medium" | "low";

export interface Source {
  id: string;
  name: string;
  type: SourceType;
  url: string;
  description: string;
  protocolUrl: string | null;
  trustLevel: TrustLevel;
}

export const SOURCES: Record<string, Source> = {
  nyland: {
    id: "nyland",
    name: "Bjørn Nyland",
    type: "tester",
    url: "https://www.youtube.com/@bjornnyland",
    description:
      "Tester norvégien, référence mondiale du test VE indépendant. Protocoles publics reconnus : range test à 90 et 120 km/h, 1000 km challenge, banana box test pour le volume utile, capacité réelle batterie.",
    protocolUrl: "https://docs.google.com/spreadsheets/d/1upor1bSinLP0d7DAjEMyVMBSr-X-bUegmM3OvCqfdT0",
    trustLevel: "high",
  },
  evkx: {
    id: "evkx",
    name: "EVKX",
    type: "aggregator",
    url: "https://evkx.net",
    description:
      "Agrégateur scandinave de fiches techniques détaillées, avec courbes de charge mesurées et analyse efficience par condition. Recoupements systématiques avec les tests Nyland.",
    protocolUrl: null,
    trustLevel: "high",
  },
  arenaev: {
    id: "arenaev",
    name: "ArenaEV",
    type: "magazine",
    url: "https://www.arenaev.com",
    description:
      "Tests range structurés par tranches de vitesse (60, 90, 130 km/h) sur banc d'essai contrôlé. Méthodologie reproductible et résultats comparables entre modèles.",
    protocolUrl: null,
    trustLevel: "high",
  },
  "auto-express": {
    id: "auto-express",
    name: "Auto Express",
    type: "magazine",
    url: "https://www.autoexpress.co.uk",
    description:
      "Magazine automobile britannique. Essais comparatifs sur route ouverte, dont des essais d'autonomie roulés jusqu'à batterie vide en conduite normale : distance parcourue et efficience calculée, sans vitesses stabilisées.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  adac: {
    id: "adac",
    name: "ADAC",
    type: "magazine",
    url: "https://www.adac.de",
    description:
      "Automobile-club allemand. Autotest et Ecotest sur protocole constant : consommation mesurée pertes de charge comprises, courbe de recharge rapide relevée de 10 à 80 %.",
    protocolUrl: null,
    trustLevel: "high",
  },
  alvolante: {
    id: "alvolante",
    name: "alVolante",
    type: "magazine",
    url: "https://www.alvolante.it",
    description:
      "Magazine automobile italien. Essais avec relevés propres : autonomie sur route et sur autoroute à 110 et 130 km/h, accélérations, vitesse de pointe et freinage.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "auto-bild": {
    id: "auto-bild",
    name: "Auto Bild",
    type: "magazine",
    url: "https://www.autobild.de",
    description:
      "Magazine automobile allemand. Essais chiffrés sur une boucle routière de 155 km, avec consommation et autonomie publiées.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "insideevs-de": {
    id: "insideevs-de",
    name: "InsideEVs Allemagne",
    type: "magazine",
    url: "https://insideevs.de",
    description:
      "Édition allemande d'InsideEVs. Relais et contextualisation des tests Nyland avec analyse complémentaire (efficience, comparaison segmentaire).",
    protocolUrl: null,
    trustLevel: "high",
  },
  caradisiac: {
    id: "caradisiac",
    name: "Caradisiac",
    type: "magazine",
    url: "https://www.caradisiac.com",
    description:
      "Presse auto généraliste française. Essais structurés sur parcours mixtes réels. Protocole non publié mais consistance temporelle sur les conditions de mesure.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "automobile-propre": {
    id: "automobile-propre",
    name: "Automobile Propre",
    type: "magazine",
    url: "https://www.automobile-propre.com",
    description:
      "Presse VE française spécialisée. Supertests détaillés : conso autoroutière à 130, recharge réelle, comportement hiver. Sources les plus fiables côté FR.",
    protocolUrl: "https://www.automobile-propre.com/supertest-vehicule-electrique/",
    trustLevel: "high",
  },
  largus: {
    id: "largus",
    name: "L'Argus",
    type: "magazine",
    url: "https://www.largus.fr",
    description:
      "Presse auto de référence en France. Essais classiques avec données d'autonomie et de recharge sur parcours imposés.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  touring: {
    id: "touring",
    name: "Touring (Belgique)",
    type: "magazine",
    url: "https://www.touring.be",
    description:
      "Magazine du Touring Club belge. Tests menés en conditions belges proches du contexte français (climat tempéré, autoroutes 120 km/h).",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "actua-auto": {
    id: "actua-auto",
    name: "Actua Auto",
    type: "magazine",
    url: "https://www.actua-auto.com",
    description:
      "Magazine VE en ligne français. Essais terrain sur parcours mixtes urbain et périurbain.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "kia-fr": {
    id: "kia-fr",
    name: "Kia France",
    type: "manufacturer",
    url: "https://www.kia.com/fr",
    description:
      "Données constructeur officielles : fiches techniques, garanties, prix catalogue, finitions. Officiel mais à recouper systématiquement avec les mesures terrain.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "gouv-fr-aides": {
    id: "gouv-fr-aides",
    name: "Service-Public.fr",
    type: "regulatory",
    url: "https://www.service-public.fr",
    description:
      "Source réglementaire officielle pour les dispositifs d'aide à l'achat (Prime CEE, prime à la conversion, leasing social).",
    protocolUrl: null,
    trustLevel: "high",
  },
  "ademe-ecoscore": {
    id: "ademe-ecoscore",
    name: "ADEME, liste de l'éco-score",
    type: "regulatory",
    url: "https://data.ademe.fr/datasets/bonus-ecologique-score-environnemental",
    description:
      "Liste officielle des versions (code TVV) qui atteignent le score environnemental et ouvrent droit au coup de pouce CEE, avec leur période d'éligibilité et la surbonification « production européenne ». Licence Ouverte.",
    protocolUrl: null,
    trustLevel: "high",
  },
  "la-chaine-ev": {
    id: "la-chaine-ev",
    name: "La Chaîne EV",
    type: "magazine",
    url: "https://www.lachaineev.com",
    description:
      "Magazine VE en ligne français et chaîne YouTube. Tests pratiques extrêmement pointus sur parcours réels avec focus autonomie, protocole de charge détaillé et analyse d'efficience très précise.",
    protocolUrl: "https://www.lachaineev.com",
    trustLevel: "high",
  },
  "renault-fr": {
    id: "renault-fr",
    name: "Renault France",
    type: "manufacturer",
    url: "https://www.renault.fr",
    description:
      "Données constructeur officielles : fiches techniques, garanties, prix catalogue, finitions. À recouper avec les mesures terrain pour les données d'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "genesis-fr": {
    id: "genesis-fr",
    name: "Genesis France",
    type: "manufacturer",
    url: "https://www.genesis.com/fr",
    description:
      "Données constructeur officielles : fiches techniques, garanties, prix catalogue, finitions. À recouper avec les mesures terrain pour les données d'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "constructeur": {
    id: "constructeur",
    name: "Données constructeur",
    type: "manufacturer",
    url: "https://www.ev-ly.com/methodologie/",
    description:
      "Données constructeur officielles : fiches techniques, garanties, prix catalogue, finitions. À recouper avec les mesures terrain pour les données d'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "citroen-fr": {
    id: "citroen-fr",
    name: "Citroën France",
    type: "manufacturer",
    url: "https://www.citroen.fr",
    description:
      "Données constructeur officielles : fiches techniques, garanties, prix catalogue, finitions. À recouper avec les mesures terrain pour les données d'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "ds-fr": {
    id: "ds-fr",
    name: "DS Automobiles France (tarifs et caractéristiques)",
    type: "manufacturer",
    url: "https://www.dsautomobiles.fr/outils/demandez-une-brochure.html",
    description:
      "Grilles « Tarifs & caractéristiques techniques » officielles (octobre 2026 pour N°4, N°7 et N°8, juin 2026 pour la DS 3) : prix, masses, temps de recharge. Autonomie et consommation WLTP de chaque version relevées dans le configurateur DS Store. À recouper avec les mesures terrain pour l'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "mg-fr": {
    id: "mg-fr",
    name: "MG Motor France (tarifs et caractéristiques)",
    type: "manufacturer",
    url: "https://www.mgmotor.fr/",
    description:
      "Tarifs et fiches techniques officiels : prix catalogue, équipements, batteries, temps de recharge et autonomie WLTP de chaque version. Le prix affiché en ligne peut être celui d'une offre du mois. À recouper avec les mesures terrain pour l'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "fiat-fr": {
    id: "fiat-fr",
    name: "Fiat France (tarifs et caractéristiques)",
    type: "manufacturer",
    url: "https://www.fiat.fr/modeles/grande-panda-electrique",
    description:
      "Brochure officielle : équipements, packs, options, masses et temps de recharge. Autonomie et consommation WLTP de chaque version relevées dans le configurateur, dont les prix en ligne déduisent la remise du moment. À recouper avec les mesures terrain pour l'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "opel-fr": {
    id: "opel-fr",
    name: "Opel France (tarifs et caractéristiques)",
    type: "manufacturer",
    url: "https://www.opel.fr/tools/brochures-price-lists.html",
    description:
      "Grilles « Tarifs » officielles (décembre 2026 pour le Grandland et le Frontera) : prix catalogue, équipements, masses, temps de recharge. Autonomie et consommation WLTP de chaque version relevées dans le configurateur Opel Store. À recouper avec les mesures terrain pour l'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "dacia-presse": {
    id: "dacia-presse",
    name: "Dacia (espace presse)",
    type: "manufacturer",
    url: "https://media.dacia.fr",
    description:
      "Données constructeur officielles : fiches techniques, garanties, prix catalogue, finitions. À recouper avec les mesures terrain pour les données d'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "geely-presse": {
    id: "geely-presse",
    name: "Geely (espace presse)",
    type: "manufacturer",
    url: "https://www.geely.com",
    description:
      "Données constructeur officielles : fiches techniques, garanties, prix catalogue, finitions. À recouper avec les mesures terrain pour les données d'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "hyundai-presse": {
    id: "hyundai-presse",
    name: "Hyundai (espace presse)",
    type: "manufacturer",
    url: "https://www.hyundai.news/fr",
    description:
      "Données constructeur officielles : fiches techniques, garanties, prix catalogue, finitions. À recouper avec les mesures terrain pour les données d'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "volvo-fr": {
    id: "volvo-fr",
    name: "Volvo Cars France",
    type: "manufacturer",
    url: "https://www.volvocars.com/fr",
    description:
      "Données constructeur officielles : fiches techniques, garanties, prix catalogue, finitions. À recouper avec les mesures terrain pour les données d'autonomie réelle.",
    protocolUrl: null,
    trustLevel: "medium",
  },
  "ev-database": {
    id: "ev-database",
    name: "EV Database",
    type: "aggregator",
    url: "https://ev-database.org",
    description:
      "Base de données européenne des véhicules électriques : caractéristiques techniques homogènes (puissance, couple, masse, dimensions, recharge) et estimations d'autonomie réelle. Utilisée pour recouper les fiches techniques.",
    protocolUrl: "https://ev-database.org/cheatsheet/range-electric-car",
    trustLevel: "medium",
  },
  presse: {
    id: "presse",
    name: "Presse automobile",
    type: "magazine",
    url: "https://www.ev-ly.com/methodologie/",
    description:
      "Articles de presse automobile généraliste, sans essai d'autonomie détaillé. Source d'appoint à remplacer par une référence précise.",
    protocolUrl: null,
    trustLevel: "low",
  },
  wikipedia: {
    id: "wikipedia",
    name: "Wikipédia",
    type: "aggregator",
    url: "https://fr.wikipedia.org",
    description:
      "Encyclopédie collaborative, utilisée uniquement pour des informations générales (lancement, usine). Source d'appoint à remplacer par une référence primaire.",
    protocolUrl: null,
    trustLevel: "low",
  },
};

export function getSource(id: string): Source | undefined {
  return SOURCES[id];
}

export function getSources(ids: string[]): Source[] {
  return ids
    .map((id) => SOURCES[id])
    .filter((source): source is Source => source !== undefined);
}

export function allSources(): Source[] {
  return Object.values(SOURCES);
}
