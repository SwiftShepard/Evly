/**
 * Dates des données affichées sur le site, d'après l'historique git des fiches (lib/dataUpdates,
 * qui sert aussi la page /nouveautes/ et le sitemap).
 */
import type { Vehicle } from "@/data/schemas";
import { getAllVehicles } from "@/lib/vehicles";
import { formatKm, formatNumber, formatPrice } from "@/lib/format";
import { RANK, updatedOnFor, type ChangeItem, type ChangeKind, type VehicleChange } from "@/lib/dataUpdates";

export * from "@/lib/dataUpdates";

/** Date d'une fiche (voir updatedOnFor) : seule source des dates de données affichées */
export function vehicleUpdatedOn(v: Vehicle): string {
  return updatedOnFor(v.slug, v.lastUpdated);
}

/** Dernière mise à jour d'un groupe de fiches, tout le catalogue par défaut */
export function dataUpdatedOn(list: Vehicle[] = getAllVehicles()): string {
  return list.reduce((latest, v) => {
    const day = vehicleUpdatedOn(v);
    return day > latest ? day : latest;
  }, "");
}

/* ── Textes (page des nouveautés et flux RSS) ─────────────────── */

const and = (parts: string[]) => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} et ${parts.at(-1)}`);

/** Une ligne par changement d'une version */
export function itemText(it: ChangeItem): string {
  const v = it.version ?? "";
  switch (it.kind) {
    case "model":
      return it.after && Number.isFinite(it.after) ? `Entrée au catalogue, dès ${formatPrice(it.after)}` : "Entrée au catalogue";
    case "version":
      return `Nouvelle version : ${v}${it.after ? `, ${formatPrice(it.after)}` : ""}`;
    case "measured":
      return `${v} : autonomie mesurée, ${formatKm(it.after ?? 0)} en mixte${it.source ? ` (${it.source})` : ""}`;
    case "remeasured":
      return `${v} : autonomie revue, ${formatKm(it.before ?? 0)} → ${formatKm(it.after ?? 0)}${it.source ? ` (${it.source})` : ""}`;
    case "price":
      return it.before ? `${v} : ${formatPrice(it.before)} → ${formatPrice(it.after ?? 0)}` : `${v} : prix publié, ${formatPrice(it.after ?? 0)}`;
    case "curve":
      return `${v} : courbe de recharge mesurée${it.after ? `, 10 → 80 % en ${formatNumber(it.after)} min` : ""}`;
  }
}

/** Ce qui a changé pour un modèle, en une phrase (titre RSS, ligne de la page) */
export function changeSummary(v: VehicleChange): string {
  const n = (k: ChangeKind) => v.items.filter((i) => i.kind === k);
  if (n("model").length) return "Nouveau au catalogue";
  const parts: string[] = [];
  const measured = n("measured");
  if (measured.length === 1) parts.push(`autonomie mesurée (${formatKm(measured[0]!.after ?? 0)} en mixte)`);
  else if (measured.length > 1) {
    const kms = [...new Set(measured.map((m) => m.after ?? 0))].sort((x, y) => x - y);
    const span = kms.length === 1 ? formatKm(kms[0]!) : `de ${formatNumber(kms[0]!)} à ${formatKm(kms.at(-1)!)}`;
    parts.push(`autonomie mesurée sur ${measured.length} versions (${span} en mixte)`);
  }
  if (n("remeasured").length) parts.push("autonomie revue");
  if (n("curve").length) parts.push(n("curve").length > 1 ? `${n("curve").length} courbes de recharge mesurées` : "courbe de recharge mesurée");
  if (n("version").length) parts.push(n("version").length > 1 ? `${n("version").length} nouvelles versions` : "nouvelle version");
  if (n("price").length) parts.push(n("price").length > 1 ? `${n("price").length} prix mis à jour` : "prix mis à jour");
  const text = and(parts);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const COUNT_LABELS: Record<ChangeKind, [string, string]> = {
  model: ["nouveau modèle", "nouveaux modèles"],
  measured: ["autonomie mesurée", "autonomies mesurées"],
  remeasured: ["autonomie revue", "autonomies revues"],
  curve: ["courbe de recharge", "courbes de recharge"],
  version: ["nouvelle version", "nouvelles versions"],
  price: ["prix mis à jour", "prix mis à jour"],
};

/** « 4 nouveaux modèles · 16 autonomies mesurées » */
export function countsText(counts: Record<ChangeKind, number>): string[] {
  return (Object.keys(RANK) as ChangeKind[])
    .sort((a, b) => RANK[b] - RANK[a])
    .filter((k) => counts[k] > 0)
    .map((k) => `${formatNumber(counts[k])} ${COUNT_LABELS[k][counts[k] > 1 ? 1 : 0]}`);
}
