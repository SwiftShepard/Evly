import type { Vehicle } from "@/data/schemas";

/**
 * Pays considérés comme produisant des véhicules avec un score ADEME ≥ 60 (éco-score).
 * La localisation de l'assemblage pèse le plus dans le score : approximation, pas la liste officielle.
 */
const EU_COUNTRIES = [
  "France",
  "Allemagne",
  "Slovaquie",
  "Rép. Tchèque",
  "Pologne",
  "Espagne",
  "Italie",
  "Belgique",
  "Suède",
  "Slovénie",
  "Hongrie",
  "Autriche",
  "Portugal",
];

export function isEU(country: string): boolean {
  return EU_COUNTRIES.includes(country);
}

// Seuils d'éligibilité générale du véhicule
export const CEE_PRICE_CAP_EUR = 47_000;
export const CEE_WEIGHT_CAP_KG = 2_400;

// Type de profil utilisateur
export type UserProfileType = "particular" | "company_small" | "company_large" | "local_authority" | "rental" | "other_legal_entity";

/**
 * Catégories du coup de pouce « véhicules particuliers électriques » depuis le 1er septembre 2026
 * (arrêté du 16 juillet 2026, fiche TRA-EQ-117), d'après le revenu fiscal de référence par part :
 * « precarite » : déciles 1 à 5 (ménage en situation de précarité énergétique) ;
 * « gros_rouleur » : déciles 6 à 8, plus de 12 000 km par an pour le travail avec sa voiture ;
 * « autres » : tous les autres ménages. Pas de catégorie « modeste » (Service-Public F39188,
 * vérifié le 20 novembre 2026, relu le 21 décembre 2026).
 */
export type HouseholdCategory = "precarite" | "gros_rouleur" | "autres";

/** Plafonds de revenu fiscal de référence par part (déciles 5 et 8) */
export const RFR_PART_CEILINGS = {
  precarite: 16_880,
  gros_rouleur: 27_310,
};

/** Leasing social : revenu fiscal de référence par part (Service-Public F39280), même seuil que le décile 5 */
export const LEASING_RFR_PART_CEILING = 16_880;

/** Kilométrage professionnel annuel à dépasser pour la catégorie « gros rouleur » */
export const GROS_ROULEUR_KM = 12_000;
/** La catégorie « gros rouleur » vaut pour les achats engagés avant cette date */
export const GROS_ROULEUR_UNTIL = new Date("2027-01-01T00:00:00+01:00");
export const grosRouleurOpen = (now = new Date()) => now < GROS_ROULEUR_UNTIL;

/**
 * La réglementation fixe un coefficient par catégorie, pas un montant : la prime dépend du prix
 * auquel l'organisme qui la verse valorise ses certificats. Grille de référence : l'offre complète
 * publiée par Renault pour les achats du 1er décembre 2026 au 4 janvier 2027 (mêmes montants depuis
 * octobre ; EDF est à 2 ou 3 % près),
 * renault.fr/certificats-economies-energie-cee.html. Coefficients : 9 / 15 / 9 (précarité, gros
 * rouleur, autres), 12 / 20 / 12 quand la voiture et sa batterie sont produites dans l'Espace
 * économique européen (+1/3) ; la précarité part d'un volume de certificats plus élevé.
 * Même grille partout (fiche, catalogue, comparateur, matcher, simulateurs) ; à mettre à jour ici.
 */
export const PRIME_GRID: Record<"standard" | "europe", Record<HouseholdCategory, number>> = {
  standard: { precarite: 7070, gros_rouleur: 6030, autres: 3620 },
  europe: { precarite: 9420, gros_rouleur: 8050, autres: 4830 },
};
export const CEE_GRID_LABEL = "offre publiée pour les achats de décembre 2026";
/**
 * Jour où les montants de PRIME_GRID ont été relevés sur leur source. L'Action « Veille des aides »
 * (scripts/aids-watch.mjs) ouvre une issue au-delà de 3 mois : à changer à chaque relecture.
 */
export const CEE_GRID_CHECKED = "2026-12-21";

/** Prime de tout ménage, voiture non produite en Europe : celle des prix « après aides » génériques */
export const CEE_BASE_EUR = PRIME_GRID.standard.autres;
/** Prime la plus haute (ménage en précarité), voiture non produite en Europe */
export const CEE_MAX_EUR = PRIME_GRID.standard.precarite;
/** Prime la plus haute, voiture et batterie produites en Europe */
export const CEE_MAX_EUROPE_EUR = PRIME_GRID.europe.precarite;

export const HOUSEHOLD_LABELS: Record<HouseholdCategory, string> = {
  precarite: "Ménage en précarité",
  gros_rouleur: "Gros rouleur",
  autres: "Autres ménages",
};

/** Condition de revenu affichée avec chaque catégorie */
export const HOUSEHOLD_CONDITIONS: Record<HouseholdCategory, string> = {
  precarite: `revenu fiscal ≤ ${RFR_PART_CEILINGS.precarite.toLocaleString("fr-FR")} € par part`,
  gros_rouleur: `${(RFR_PART_CEILINGS.precarite + 1).toLocaleString("fr-FR")} à ${RFR_PART_CEILINGS.gros_rouleur.toLocaleString("fr-FR")} € par part et plus de ${GROS_ROULEUR_KM.toLocaleString("fr-FR")} km/an pour le travail, achat avant 2027`,
  autres: "sans condition de revenu",
};

/** Personnes morales (sociétés, collectivités, loueurs, associations) : même grille de référence */
export const MORAL_PERSON_PRIME_EUR = 600;

/**
 * Production européenne (voiture et batterie dans l'EEE), qui ouvre la grille « europe ». Elle se lit
 * dans la liste officielle de l'ADEME (colonne date_surbonification, fichier daté par
 * ADEME_LIST_CHECKED), jamais dans le pays d'assemblage :
 * - « confirmed » : annoncée par le constructeur pour son offre (Renault : Mégane et Scénic ; DS : N°7),
 *   ou accordée par la liste à toutes les homologations du modèle (Kona, EV4, Puma Gen-E) ou de la
 *   version (`ceeEurope: true` dans la fiche : EV2 61 kWh, Explorer et Capri 77 kWh) ;
 * - « possible » : une partie seulement des homologations l'a, sans pouvoir dire lesquelles d'après
 *   le nom de la version (aide « Majoration » de la fiche) : signalée, jamais comptée ;
 * - « no » : aucune homologation du modèle ou de la version (`ceeEurope: false`).
 */
const EUROPE_BY_MAKER = new Set(["renault-megane", "renault-megane-2026", "renault-scenic", "ds-n7"]);
const EUROPE_BY_ADEME = new Set(["hyundai-kona", "kia-ev4", "ford-puma-gen-e"]);
/** Jour de mise à jour du fichier ADEME relu ; la veille des aides signale une liste plus récente */
export const ADEME_LIST_CHECKED = "2026-12-17";
export type EuropeStatus = "confirmed" | "possible" | "no";

/** Prix de la version demandée, sinon celui de la finition la moins chère du modèle */
function versionPrice(vehicle: Vehicle, price: number | null): number {
  if (price != null) return price;
  const prices = vehicle.trims.map((t) => t.price_EUR).filter((p): p is number => p !== null);
  return prices.length > 0 ? Math.min(...prices) : 0;
}

/** Statut d'une version, retrouvée par son prix comme pour l'éco-score ; sans prix, la moins chère */
export function europeStatus(vehicle: Vehicle, price: number | null): EuropeStatus {
  if (EUROPE_BY_MAKER.has(vehicle.slug) || EUROPE_BY_ADEME.has(vehicle.slug)) return "confirmed";
  const actual = versionPrice(vehicle, price);
  const known = vehicle.configurations.find((c) => c.price_EUR === actual && c.ceeEurope !== undefined);
  if (known) return known.ceeEurope ? "confirmed" : "no";
  return vehicle.availableAids?.some((aid) => /batterie|majoration/i.test(aid.label)) ? "possible" : "no";
}

/** D'où vient une production européenne confirmée, pour l'écrire sur la fiche */
export const europeProof = (vehicle: Vehicle) =>
  EUROPE_BY_MAKER.has(vehicle.slug) ? "selon le constructeur" : "selon la liste officielle de l'ADEME";

/** Prime d'une catégorie pour cette version (grille Europe seulement si la production est confirmée) */
export function primeFor(vehicle: Vehicle, category: HouseholdCategory, price: number | null): number {
  return PRIME_GRID[europeStatus(vehicle, price) === "confirmed" ? "europe" : "standard"][category];
}

/** Grille de la prime d'une version éligible (« europe » si la production est confirmée), null sinon : pour « votre prix » (lib/myPrime) */
export function primeGridOf(vehicle: Vehicle, price: number | null): "standard" | "europe" | null {
  if (!isVehicleEligibleCEE(vehicle, price)) return null;
  return europeStatus(vehicle, price) === "confirmed" ? "europe" : "standard";
}

/**
 * Détermine si le véhicule est éligible au dispositif CEE 2026.
 */
export function isVehicleEligibleCEE(vehicle: Vehicle, price: number | null): boolean {
  // Éco-score ADEME ≥ 60 : renseigné dans la fiche par la présence d'une prime CEE.
  // (Le pays seul ne suffit pas : Inster coréen et Grande Panda serbe sont éligibles.)
  const hasEcoScore = vehicle.availableAids?.some((aid) => /cee|coup de pouce/i.test(aid.label)) ?? false;
  if (!hasEcoScore) return false;

  // Si le prix d'achat de la configuration ou finition dépasse le plafond
  const actualPrice = versionPrice(vehicle, price);
  if (actualPrice > CEE_PRICE_CAP_EUR) return false;

  // Version sortie de la liste ADEME alors que le modèle y reste, retrouvée par son prix (propre,
  // contrôlé par le schéma). Les résumés par modèle partent de la version la moins chère : si elle
  // est exclue, ils n'affichent pas de prime (cas de l'Inster).
  if (vehicle.configurations.some((c) => c.ceeEligible === false && c.price_EUR === actualPrice)) return false;

  // Poids < 2,4 tonnes
  if (vehicle.mass_kg && vehicle.mass_kg >= CEE_WEIGHT_CAP_KG) return false;

  return true;
}

/**
 * Prime CEE d'une version sans profil fiscal : `base` (tout ménage), `max` (ménage en précarité),
 * `europeMax` (précarité si la production européenne, seulement possible, se confirme).
 */
export function ceeRange(
  vehicle: Vehicle,
  price: number | null
): { base: number; max: number; europeMax: number | null } | null {
  if (!isVehicleEligibleCEE(vehicle, price)) return null;
  return {
    base: primeFor(vehicle, "autres", price),
    max: primeFor(vehicle, "precarite", price),
    europeMax: europeStatus(vehicle, price) === "possible" ? PRIME_GRID.europe.precarite : null,
  };
}

/**
 * Catégorie du foyer d'après le revenu fiscal de référence et le nombre de parts.
 */
export function getHouseholdCategory(taxIncome: number, taxParts: number, bigCommuter = false, now = new Date()): HouseholdCategory {
  const perPart = taxIncome / Math.max(1, taxParts);
  if (perPart <= RFR_PART_CEILINGS.precarite) return "precarite";
  if (bigCommuter && perPart <= RFR_PART_CEILINGS.gros_rouleur && grosRouleurOpen(now)) return "gros_rouleur";
  return "autres";
}

/**
 * Calcule le montant de la prime CEE selon le profil et la version. `category` force la catégorie
 * (profil non renseigné, réponse du matcher).
 */
export function calculateCeeAid({
  vehicle,
  price,
  profileType,
  taxIncome = 30000,
  taxParts = 1,
  bigCommuter = false,
  category: forcedCategory,
}: {
  vehicle: Vehicle;
  price: number | null;
  profileType: UserProfileType;
  taxIncome?: number;
  taxParts?: number;
  bigCommuter?: boolean;
  category?: HouseholdCategory;
}): {
  amount: number;
  isEligible: boolean;
  category?: HouseholdCategory;
  /** Production européenne de la version (« possible » : prime plus élevée à confirmer, non comprise) */
  europe: EuropeStatus;
  label: string;
} {
  const isEligible = isVehicleEligibleCEE(vehicle, price);
  const europe = europeStatus(vehicle, price);

  if (!isEligible) {
    return { amount: 0, isEligible: false, europe, label: "Non éligible" };
  }

  if (profileType !== "particular") {
    return { amount: MORAL_PERSON_PRIME_EUR, isEligible: true, europe, label: "Prime CEE personne morale" };
  }

  const category = forcedCategory ?? getHouseholdCategory(taxIncome, taxParts, bigCommuter);
  return { amount: primeFor(vehicle, category, price), isEligible: true, category, europe, label: "Coup de pouce CEE" };
}

/**
 * Prime CEE d'une version pour le profil du visiteur : sans profil renseigné, la prime de tout
 * ménage (même chiffre que la fiche et le catalogue).
 */
export function ceeForProfile(
  vehicle: Vehicle,
  price: number | null,
  profile: { profileType: UserProfileType; taxIncome: number; taxParts: number; bigCommuter: boolean; hasConfigured: boolean }
) {
  return profile.hasConfigured
    ? calculateCeeAid({
        vehicle,
        price,
        profileType: profile.profileType,
        taxIncome: profile.taxIncome,
        taxParts: profile.taxParts,
        bigCommuter: profile.bigCommuter,
      })
    : calculateCeeAid({ vehicle, price, profileType: "particular", category: "autres" });
}
