/**
 * Offres de leasing social 2026 encore proposées ou épuisées, marque par marque.
 *
 * Le dispositif reste ouvert tant que l'enveloppe n'est pas consommée (50 000 voitures, sans date de
 * fin annoncée), mais chaque constructeur limite ses propres volumes : une voiture peut figurer sur
 * la liste officielle et ne plus être commandable. À relever de nouveau tous les mois, avec les
 * loyers des versions encore proposées (`monthlyLease_EUR` des fiches) : ils bougent aussi.
 *
 * Relevé du 21/12/2026 :
 * - Renault (page « leasing social 2026 ») : gamme éligible « temporairement épuisée » ;
 * - Peugeot (page « leasing électrique ») : volumes « réservés avec succès » ;
 * - Citroën (site Reprise) : ë-C3 You dès 94 €, ë-C3 Plus dès 151 €, ë-C3 Aircross dès 181 € ;
 * - Opel (page « leasing électrique ») : Frontera 54 kWh dès 166 € jusqu'au 31/12/2026, offres Corsa
 *   et Mokka closes le 30/09/2026 ;
 * - Hyundai (page « leasing électrique ») : Inster 42 kWh à 139 €, seul modèle encore présenté ;
 * - Alfa Romeo, Fiat, Jeep, Kia, Lancia, Nissan : fin annoncée (Bevolt 23/09, Isiohm 29/11/2026).
 * Liste officielle : ministère de la Transition écologique, version du 08/07/2026 (20 modèles).
 */
export const LEASING_SOCIAL_CHECKED = "2026-12-21";

export interface SoldOutLease {
  /** Le constructeur annonce un épuisement temporaire, pas une fin */
  temporary?: boolean;
  /** Versions concernées ; absent : toutes les versions éligibles du modèle */
  configs?: string[];
}

export const LEASING_SOLD_OUT: Record<string, SoldOutLease> = {
  "alfa-romeo-junior": {},
  "fiat-grande-panda": {},
  "hyundai-kona": {},
  "jeep-avenger": {},
  "kia-ev2": {},
  "lancia-ypsilon": {},
  "nissan-micra": {},
  "opel-corsa-electric": {},
  "opel-frontera-electric": { configs: ["opel-frontera-electric-edition-44", "opel-frontera-electric-gs-44"] },
  "opel-mokka-electric": {},
  "peugeot-e-2008": {},
  "peugeot-e-208": {},
  "peugeot-e-308": {},
  "renault-4": { temporary: true },
  "renault-5": { temporary: true },
  "renault-megane": { temporary: true },
  "renault-megane-2026": { temporary: true },
  "renault-twingo": { temporary: true },
};
