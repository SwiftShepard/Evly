import type { Vehicle, VehicleConfiguration } from "@/data/schemas";
import { LEASING_SOLD_OUT } from "@/data/leasingSocial";

/** Leasing social d'une version ou d'un modèle de la liste officielle (null s'il n'en fait pas partie) */
export interface SocialLease {
  /** « open » : encore proposé ; « sold-out » : volumes du constructeur épuisés */
  state: "open" | "sold-out";
  /** Loyer en cours ; null si épuisé, ou si le constructeur ne le publie pas pour cette version */
  rent: number | null;
  /** Loyer de l'offre avant son épuisement */
  formerRent: number | null;
  /** Épuisement annoncé comme temporaire */
  temporary: boolean;
}

export function getConfigLease(
  v: Pick<Vehicle, "slug">,
  c: Pick<VehicleConfiguration, "id" | "leasingSocialEligible" | "monthlyLease_EUR">,
): SocialLease | null {
  if (!c.leasingSocialEligible) return null;
  const soldOut = LEASING_SOLD_OUT[v.slug];
  if (soldOut && (!soldOut.configs || soldOut.configs.includes(c.id))) {
    return { state: "sold-out", rent: null, formerRent: c.monthlyLease_EUR, temporary: soldOut.temporary ?? false };
  }
  return { state: "open", rent: c.monthlyLease_EUR, formerRent: null, temporary: false };
}

/** Un modèle reste proposé tant qu'une de ses versions l'est ; son loyer est le plus bas des versions en cours */
export function getModelLease(v: Vehicle): SocialLease | null {
  if (!v.leasingSocialEligible) return null;
  const leases = v.configurations.map((c) => getConfigLease(v, c)).filter((l): l is SocialLease => l != null);
  const open = leases.filter((l) => l.state === "open");
  if (open.length > 0) {
    const rents = open.map((l) => l.rent).filter((r): r is number => r != null);
    return { state: "open", rent: rents.length ? Math.min(...rents) : null, formerRent: null, temporary: false };
  }
  return {
    state: "sold-out",
    rent: null,
    formerRent: v.leasingSocial_EUR_per_month,
    temporary: LEASING_SOLD_OUT[v.slug]?.temporary ?? false,
  };
}

/** Modèles encore proposés en leasing social avec leur loyer, du moins cher au plus cher */
export function getOpenLeases(vehicles: Vehicle[]): { vehicle: Vehicle; rent: number }[] {
  return vehicles
    .flatMap((vehicle) => {
      const lease = getModelLease(vehicle);
      return lease?.state === "open" && lease.rent != null ? [{ vehicle, rent: lease.rent }] : [];
    })
    .sort((a, b) => a.rent - b.rent);
}
