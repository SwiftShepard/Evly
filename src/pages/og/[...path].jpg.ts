import type { APIRoute, GetStaticPaths } from "astro";
import { renderPageCard, renderVehicleCard, type PageCardData, type VehicleCardData } from "@/lib/og";
import { getPageCards } from "@/lib/ogPages";
import { getAllVehicles } from "@/lib/vehicles";
import { getBrands } from "@/lib/brands";
import { CATEGORIES } from "@/data/categories";
import { getAllDuels } from "@/lib/duel";
import { getVehicleSeoFacts } from "@/lib/seo";
import { duration, getTripResults, stopsText, tripTitle } from "@/lib/roadTrips";
import { formatPrice } from "@/lib/format";
import { energyLabel, getEvVsIce, pairLabel } from "@/lib/evVsIce";
import { eur as eurCents } from "@/lib/chargingCost";

/**
 * Cartes de partage (Open Graph) générées au build :
 *   /og/vehicules/{slug}.jpg, /og/marques/{marque}.jpg,
 *   /og/selections/{slug}.jpg, /og/duels/{a}-vs-{b}.jpg, /og/trajets/{slug}.jpg,
 *   /og/electrique-ou-essence/{slug}.jpg, /og/pages/{clé}.jpg
 */

type Card = { kind: "vehicle"; data: VehicleCardData } | { kind: "page"; data: PageCardData };

export const getStaticPaths = (async () => {
  const all = getAllVehicles();
  const paths: { params: { path: string }; props: Card }[] = [];

  for (const v of all) {
    const f = getVehicleSeoFacts(v);
    paths.push({
      params: { path: `vehicules/${v.slug}` },
      props: {
        kind: "vehicle",
        data: {
          slug: v.slug,
          brand: v.brand,
          model: v.model,
          stats: [
            { value: `${f.rangeBest} km`, label: `Autonomie réelle ${f.rangeBestMeasured ? "mesurée" : "estimée"}`, accent: true },
            { value: f.priceMin != null ? formatPrice(f.priceMin) : "NC", label: f.priceMin != null ? "Prix d'entrée" : "Prix non communiqué" },
            f.dcMin != null
              ? { value: `${f.dcMin} min`, label: "Recharge 10 → 80 %" }
              : { value: `${v.chargingAC.onboardCharger_kW.toString().replace(".", ",")} kW`, label: "Recharge AC" },
          ],
        },
      },
    });
  }

  for (const b of getBrands()) {
    const models = b.vehicles.length;
    paths.push({
      params: { path: `marques/${b.slug}` },
      props: {
        kind: "page",
        data: {
          eyebrow: "Marque",
          title: `Voitures électriques ${b.name}`,
          subtitle:
            b.priceMin != null
              ? `${models} modèle${models > 1 ? "s" : ""}, de ${formatPrice(b.priceMin)} à ${formatPrice(b.priceMax!)}. Autonomies réelles et prix.`
              : `${models} modèle${models > 1 ? "s" : ""} comparé${models > 1 ? "s" : ""}.`,
          vehicles: (b.cars.length ? b.cars : b.vehicles).slice(0, 3).map((v) => v.slug),
        },
      },
    });
  }

  for (const c of CATEGORIES) {
    const list = c.select(all);
    paths.push({
      params: { path: `selections/${c.slug}` },
      props: {
        kind: "page",
        data: { eyebrow: c.eyebrow, title: c.h1, subtitle: undefined, vehicles: list.slice(0, 3).map((v) => v.slug) },
      },
    });
  }

  for (const d of getAllDuels()) {
    paths.push({
      params: { path: `duels/${d.slug}` },
      props: {
        kind: "page",
        data: {
          eyebrow: "Duel",
          title: `${d.a.name} ou ${d.b.name} ?`,
          subtitle: `${d.a.facts.rangeBest} km contre ${d.b.facts.rangeBest} km d'autonomie réelle. Prix, recharge et coffre.`,
          vehicles: [d.a.v.slug, d.b.v.slug],
        },
      },
    });
  }

  for (const r of await getTripResults()) {
    const noStop = r.rows.filter((x) => x.summer.stops === 0).length;
    const fastest = r.rows[0];
    paths.push({
      params: { path: `trajets/${r.axis.slug}` },
      props: {
        kind: "page",
        data: {
          eyebrow: "Grand trajet en électrique",
          title: `${tripTitle(r.axis)} : combien d'arrêts ?`,
          subtitle: [
            `${Math.round(r.km)} km, ${r.rows.length} modèles classés.`,
            noStop ? `${noStop} sans arrêt l'été.` : "",
            fastest ? `Le plus rapide : ${fastest.name}, ${duration(fastest.summer.totalMin)} (${stopsText(fastest.summer.stops)}).` : "",
          ].filter(Boolean).join(" "),
          vehicles: r.rows.slice(0, 3).map((x) => x.vehicle.slug),
        },
      },
    });
  }

  for (const c of getEvVsIce()) {
    const energy = energyLabel(c.twin);
    paths.push({
      params: { path: `electrique-ou-essence/${c.twin.slug}` },
      props: {
        kind: "page",
        data: {
          eyebrow: `Électrique ou ${energy}`,
          title: `${pairLabel(c)} ?`,
          subtitle: `${eurCents(c.ev100)} contre ${eurCents(c.ice100)} aux 100 km. Achat après prime, coût sur 5 ans et rentabilité.`,
          vehicles: [c.vehicle.slug],
        },
      },
    });
  }

  for (const [key, data] of Object.entries(getPageCards())) {
    paths.push({ params: { path: `pages/${key}` }, props: { kind: "page", data } });
  }

  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const card = props as Card;
  const buffer = card.kind === "vehicle" ? await renderVehicleCard(card.data) : await renderPageCard(card.data);
  return new Response(new Uint8Array(buffer), {
    headers: { "Content-Type": "image/jpeg" },
  });
};
