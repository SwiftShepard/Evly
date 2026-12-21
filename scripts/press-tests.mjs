/**
 * Essais presse sourcés (roadmap A16), appliqués aux fiches par scripts/sync-nyland-ranges.mjs.
 * Une entrée par version essayée : configurations de la fiche qui ont la même batterie et le même
 * moteur (suffixes d'id, comme la table Nyland), lien de l'article, mesures telles que publiées.
 *
 * derive : l'essai donne des vitesses stabilisées à 90 km/h et à 120 km/h (ou 110 et 130, dont on
 * tire 120 par la moyenne des consommations) : l'autonomie de la fiche en est tirée comme pour
 * Nyland (mixte = moyenne 90 / 120 km/h, 130 km/h mesuré, ville = 1,1 × 90 km/h, hiver par le
 * modèle unique) et passe en « tested ». Sinon (boucle mixte, autoroute seule, autre carrosserie)
 * l'essai est joint au tableau de la fiche et l'autonomie reste estimée.
 * capacity : capacité retenue pour ce calcul (celle mesurée par le média quand il la donne).
 * Ne jamais saisir une valeur qui n'est pas dans l'article.
 */

const AP = "automobile-propre";
const t = (o) => ({
  sourceId: o.source,
  testDate: o.date,
  speed_kmh: o.speed ?? null,
  range_km: o.range ?? null,
  consumption_kWh_100km: o.conso,
  temperature_C: o.temp ?? null,
  wheelSize_inches: o.wheel ?? null,
  tyreModel: o.tyre ?? null,
  protocol: "tested-other",
  videoUrl: null,
  url: o.url,
  notes: o.notes,
});

/** Supertest Automobile Propre : boucle mixte puis vitesses stabilisées */
function supertest({ url, date, wheel, tyre, loopTemp, loop, speeds, version, rangeNote = "" }) {
  const base = { source: AP, url, date, wheel, tyre };
  return [
    ...(loop ? [t({ ...base, conso: loop[0], range: loop[1], temp: loopTemp, notes: `Supertest Automobile Propre (${version}), parcours mixte.${rangeNote}` })] : []),
    ...speeds.map(([speed, conso, range]) =>
      t({ ...base, speed, conso, range, notes: `Supertest Automobile Propre (${version}), vitesse stabilisée.${rangeNote}` })
    ),
  ];
}

const kWh = (x) => String(x).replace(".", ",");

/** Essai L'argus : boucle routière de 141 km, puis autoroute à 130 km/h réels (essai joint) */
function largus({ url, date, version, capacity, route, highway, temp = null, wheel = null, tyre = null }) {
  const base = { source: "largus", url, date, temp, wheel, tyre };
  const weather = temp == null ? "" : ` par ${temp} °C`;
  return [
    t({ ...base, conso: route[0], range: route[1], notes: `Essai L'argus (${version}), boucle routière de 141 km${weather} ; autonomie calculée sur les ${kWh(capacity)} kWh utiles.` }),
    t({ ...base, speed: 130, conso: highway[0], range: highway[1], notes: `Essai L'argus (${version}), autoroute à 130 km/h réels${weather}.` }),
  ];
}

/** Essai ArenaEV : vitesses stabilisées à 60, 90 et 130 km/h, sans 120 km/h (essai joint) */
function arenaev({ url, date, version, temp, speeds }) {
  return speeds.map(([speed, conso, range]) =>
    t({ source: "arenaev", url, date, speed, conso, range, temp, notes: `Essai ArenaEV (${version}), vitesse stabilisée.` })
  );
}

/**
 * Essai alVolante : moyenne mesurée, puis autonomies relevées sur autoroute à 110 et 130 km/h, sans
 * 90 km/h stabilisé (essai joint). Le magazine publie les km : consommation = capacité utile / km.
 */
function alvolante({ url, date, version, capacity, mean, km110, km130, road, wheel = null }) {
  const base = { source: "alvolante", url, date, wheel };
  const conso = (km) => Math.round((capacity / km) * 1000) / 10;
  const note = ` Consommation calculée sur les ${kWh(capacity)} kWh utiles.`;
  return [
    t({ ...base, conso: mean[0], range: mean[1], notes: `Essai alVolante (${version}), moyenne de l'essai ; ${road} km relevés sur route.` }),
    t({ ...base, speed: 110, conso: conso(km110), range: km110, notes: `Essai alVolante (${version}), autoroute à 110 km/h.${note}` }),
    t({ ...base, speed: 130, conso: conso(km130), range: km130, notes: `Essai alVolante (${version}), autoroute à 130 km/h.${note}` }),
  ];
}

export const PRESS_TESTS = {
  "renault-4": [{
    configs: ["evolution-52", "techno-52", "iconic-52"],
    derive: true,
    capacity: 52,
    tests: supertest({
      url: "https://www.automobile-propre.com/articles/supertest-renault-4-e-tech-les-consommations-et-autonomies-mesurees-de-notre-essai/",
      date: "2026-03", wheel: 18, tyre: "Michelin e.Primacy 195/60 R18", version: "Techno 52 kWh",
      loopTemp: 14, loop: [16.3, 319],
      speeds: [[90, 14.7, 354], [110, 19.0, 274], [130, 24.1, 216]],
    }),
  }],
  "skoda-elroq": [{
    configs: ["85-77-kwh-210-kw-rwd--77", "85-sportline-77-kwh-210-kw-rwd--77"],
    derive: true,
    capacity: 77,
    tests: supertest({
      url: "https://www.automobile-propre.com/articles/supertest-skoda-elroq-iv-85-les-consommations-et-autonomies-mesurees-de-notre-essai/",
      date: "2025-09", wheel: 21, tyre: "Hankook Ventus S1 Evo3 235/45 R21 et 255/40 R21", version: "85, jantes 21 pouces",
      loopTemp: 14, loop: [16.9, 456],
      speeds: [[90, 16.2, 475], [110, 19.7, 391], [130, 24.0, 321]],
    }),
  }],
  "renault-twingo": [{
    configs: ["evolution", "techno"],
    derive: true,
    capacity: 27.5,
    tests: supertest({
      url: "https://www.automobile-propre.com/articles/supertest-renault-twingo-e-tech-les-consommations-et-autonomies-mesurees-de-notre-essai/",
      date: "2026-05", wheel: 18, tyre: "Continental EcoContact 7 205/45 R18", version: "jantes 18 pouces en option",
      loopTemp: 15, loop: [13.5, 204],
      // Autonomies aux vitesses stabilisées : capacité utile de 27,5 kWh / consommation publiée (14 °C)
      speeds: [[90, 12.3, 224], [110, 16.3, 169], [130, 20.6, 133]],
      rangeNote: " Autonomie calculée sur les 27,5 kWh utiles.",
    }),
  }],
  "ds-n8": [{
    configs: ["n8-97", "pallas-97", "etoile-97"],
    derive: true,
    // Automobile Propre a mesuré 91 kWh exploitables en moyenne (97,2 kWh annoncés)
    capacity: 91,
    tests: supertest({
      url: "https://www.automobile-propre.com/articles/supertest-ds-numero-8-les-consommations-et-autonomies-mesurees-de-notre-essai/",
      date: "2025-11", wheel: 19, tyre: "Goodyear Eagle F1 Asymmetric 6 235/55 R19", version: "FWD Long Range 97,2 kWh",
      loopTemp: 14, loop: [16.1, 604],
      speeds: [[90, 13.5, 720], [110, 17.2, 565], [130, 21.6, 450]],
      rangeNote: " Autonomies publiées sur 97,2 kWh annoncés ; capacité mesurée 91 kWh, retenue pour la fiche.",
    }),
  }],
  "alpine-a390": [{
    configs: ["alpine-a390-gt"],
    derive: true,
    capacity: 89,
    tests: supertest({
      url: "https://www.automobile-propre.com/articles/supertest-alpine-a390-gt-les-consommations-et-autonomies-mesurees-de-notre-essai/",
      date: "2026-02", wheel: 20, tyre: "Michelin Pilot Sport EV 245/45 R20", version: "GT",
      loopTemp: 12, loop: [20.3, 438],
      speeds: [[90, 18.6, 480], [110, 22.5, null], [130, 27.8, 320]],
    }),
  }],
  "mg-mg4-urban": [{
    configs: ["comfort-54", "premium-54"],
    derive: true,
    // Capacité utile mesurée par Automobile Propre
    capacity: 52.6,
    tests: supertest({
      url: "https://www.automobile-propre.com/articles/supertest-mg-4-urban-54-kwh-les-consommations-et-autonomies-mesurees-avec-quelques-records-battus/",
      date: "2026-09", wheel: 17, tyre: "Maxxis Waltz MS1 205/50 R17", version: "54 kWh",
      loopTemp: 14, loop: [13.4, 392],
      speeds: [[90, 13.3, 395], [110, 17.3, 304], [130, 21.5, 245]],
      rangeNote: " Autonomie calculée sur les 52,6 kWh utiles mesurés.",
    }),
  }],
  "peugeot-e-3008": [{
    // Pas de mesure à 90 km/h : essai joint, autonomie estimée
    configs: ["allure-210-ch-73", "gt-210-ch-73", "gt-exclusive-210-ch-73"],
    derive: false,
    tests: supertest({
      url: "https://www.automobile-propre.com/articles/essai-peugeot-e-3008-les-consommations-et-autonomies-mesurees-de-notre-supertest",
      date: "2024-04", wheel: 20, tyre: "Michelin e.Primacy 235/50 R20", version: "GT 73 kWh",
      loopTemp: 14, loop: [17.4, 420],
      speeds: [[110, 19.6, 372], [130, 24.4, 300]],
    }),
  }],
  "leapmotor-t03": [{
    configs: ["design"],
    derive: false,
    tests: supertest({
      url: "https://www.automobile-propre.com/essai-leapmotor-t03-les-consommations-et-autonomies-mesurees-de-notre-supertest/",
      date: "2023-10", wheel: 15, tyre: "Nexen N'Blue Eco 165/65 R15", version: "T03",
      loopTemp: 18, loop: [15.4, 240],
      speeds: [[110, 17.8, 208], [130, 23.6, 157]],
    }),
  }],
  "kia-pv5-cargo": [{
    // Essai d'un L2H1 (plus long que la version L1H1 de la fiche) : joint, autonomie estimée
    configs: ["essential-71"],
    derive: false,
    tests: supertest({
      url: "https://www.automobile-propre.com/articles/supertest-kia-pv5-cargo-les-autonomies-et-temps-de-recharge-mesures-de-notre-essai/",
      date: "2026-06", wheel: 16, tyre: "Nexen N Blue S 215/65 R16", version: "L2H1 71,2 kWh",
      loopTemp: 15, loop: [19.7, 345],
      speeds: [[90, 17.2, null], [110, 22.6, null], [130, 28.8, null]],
    }),
  }],
  "peugeot-e-2008": [{
    // ArenaEV roule à 60, 90 et 130 km/h : pas de 120 km/h, essai joint
    configs: ["style-54", "allure-54", "gt-54", "gt-exclusive-54"],
    derive: false,
    tests: [[60, 9.7, 524], [90, 14.6, 348], [130, 22.0, 231]].map(([speed, conso, range]) =>
      t({
        source: "arenaev", url: "https://www.arenaev.com/peugeot_e2008_real_world_range_test-news-3372.php",
        date: "2024-04", speed, conso, range, temp: 17, notes: "Essai ArenaEV (54 kWh, 156 ch), vitesse stabilisée.",
      })
    ),
  }],
  "toyota-c-hr-plus": [{
    configs: ["design-77"],
    derive: false,
    tests: [
      t({ source: "largus", url: "https://www.largus.fr/actualite-automobile/essai-toyota-c-hr-electrique-2026-quelle-est-lautonomie-reelle-de-la-version-77-kwh-2199510.html", date: "2026-06", conso: 14.8, range: 486, wheel: 18, tyre: "235/60 R18", notes: "Essai L'argus (Design 77 kWh), boucle routière de 141 km par 17 à 20 °C ; autonomie calculée sur les 72 kWh utiles." }),
      t({ source: "largus", url: "https://www.largus.fr/actualite-automobile/essai-toyota-c-hr-electrique-2026-quelle-est-lautonomie-reelle-de-la-version-77-kwh-2199510.html", date: "2026-06", speed: 130, conso: 21.5, range: 334, wheel: 18, tyre: "235/60 R18", notes: "Essai L'argus (Design 77 kWh), autoroute à 130 km/h réels par 22 à 24 °C." }),
    ],
  }],
  "citroen-e-c5-aircross": [
    {
      configs: ["max-73"],
      derive: false,
      tests: [
        t({ source: "largus", url: "https://www.largus.fr/actualite-automobile/essai-citroen-e-c5-aircross-2025-le-test-verite-sur-son-autonomie-electrique-30043734.html", date: "2025-10", conso: 18.1, range: 403, temp: 11, wheel: 19, notes: "Essai L'argus (Max 73 kWh), boucle routière de 141 km ; autonomie calculée sur les 73 kWh utiles." }),
        t({ source: "largus", url: "https://www.largus.fr/actualite-automobile/essai-citroen-e-c5-aircross-2025-le-test-verite-sur-son-autonomie-electrique-30043734.html", date: "2025-10", speed: 130, conso: 24.7, range: 295, wheel: 19, notes: "Essai L'argus (Max 73 kWh), autoroute à 130 km/h réels." }),
      ],
    },
    {
      configs: ["max-97"],
      derive: false,
      tests: [
        t({ source: "largus", url: "https://www.largus.fr/actualite-automobile/essai-citroen-e-c5-aircross-2025-le-test-verite-sur-son-autonomie-electrique-30043734.html", date: "2025-10", conso: 17.2, range: 564, temp: 22, wheel: 19, notes: "Essai L'argus (Max 97 kWh), boucle routière de 141 km ; autonomie calculée sur les 97,2 kWh utiles." }),
        t({ source: "largus", url: "https://www.largus.fr/actualite-automobile/essai-citroen-e-c5-aircross-2025-le-test-verite-sur-son-autonomie-electrique-30043734.html", date: "2025-10", speed: 130, conso: 22.2, range: 437, wheel: 19, notes: "Essai L'argus (Max 97 kWh), autoroute à 130 km/h réels." }),
      ],
    },
  ],
  "vw-id2": [{
    // Batterie NMC de 52 kWh ; l'essai Nyland (même batterie) prime, ce Supertest est joint
    configs: ["life-52-211", "style-52-211"],
    derive: true,
    capacity: 52,
    tests: supertest({
      url: "https://www.bevolt.com/fr-fr/automobile/essais-et-tests/supertests-electrique/343858-supertest-volkswagen-id-polo-52-kwh-les-consommations-et-autonomies-mesurees-un-record-de-sobriete/",
      date: "2026-11", wheel: 19, tyre: "Hankook iOn Evo 225/40 R19", version: "Style 52 kWh",
      loopTemp: 14, loop: [13.6, 380],
      speeds: [[90, 13.3, null], [110, 16.4, null], [130, 20.4, null]],
    }),
  }],
  "alpine-a290": [{
    // Moteur 180 ch : la GT Performance et la GTS (220 ch, autres pneus) n'ont pas d'essai
    configs: ["gt", "gt-collection"],
    derive: false,
    tests: largus({
      url: "https://www.largus.fr/actualite-automobile/essai-alpine-a290-gt-180-ch-que-vaut-la-moins-chere-des-alpine-30039258.html",
      date: "2025-03", version: "GT 180 ch", capacity: 52, temp: 17, wheel: 19, tyre: "Michelin Pilot Sport EV 225/40 R19",
      route: [17.6, 296], highway: [27.3, 190],
    }),
  }],
  "fiat-grande-panda": [{
    // Essai britannique jusqu'à batterie vide : distance et efficience publiées en miles, converties
    configs: ["pop-44", "icone-44", "la-prima-44"],
    derive: false,
    tests: [
      t({ source: "auto-express", url: "https://www.autoexpress.co.uk/features/367456/electric-cars-driven-until-they-die-truth-about-ev-range", date: "2025-07", conso: 20.0, range: 216, temp: 20, notes: "Essai Auto Express (La Prima 44 kWh), conduite normale sur route et autoroute jusqu'à batterie vide par environ 20 °C : 134 miles parcourus à 3,1 miles/kWh, convertis en km et en kWh/100 km." }),
      // 5,2 km/kWh publiés, soit 19,2 kWh/100 km
      ...alvolante({ url: "https://www.alvolante.it/prova/fiat-grande-panda-elettrica", date: "2025-12", version: "La Prima 44 kWh", capacity: 43.8, mean: [19.2, 240], km110: 188, km130: 148, road: 286, wheel: 17 }),
    ],
  }],
  "byd-dolphin-surf": [{
    // Comfort 156 ch seulement : la Boost a un moteur de 88 ch
    configs: ["comfort"],
    derive: false,
    tests: [
      t({ source: "auto-express", url: "https://www.autoexpress.co.uk/features/367456/electric-cars-driven-until-they-die-truth-about-ev-range", date: "2025-07", conso: 15.9, range: 270, temp: 20, notes: "Essai Auto Express (Comfort 43,2 kWh), conduite normale sur route et autoroute jusqu'à batterie vide par environ 20 °C : 168 miles parcourus à 3,9 miles/kWh, convertis en km et en kWh/100 km." }),
    ],
  }],
  "peugeot-e-408": [{
    configs: ["allure-58", "gt-58", "gt-exclusive-58"],
    derive: false,
    tests: largus({
      url: "https://www.largus.fr/actualite-automobile/essai-peugeot-e-408-2025-quelle-est-l-autonomie-reelle-de-la-408-electrique-30042692.html",
      date: "2025-07", version: "58,2 kWh, 210 ch", capacity: 58.2, wheel: 19, tyre: "225/50 R19",
      route: [15, 389], highway: [20.2, 288],
    }),
  }],
  "ds-n7": [{
    // Long Range 245 ch, deux roues motrices : l'AWD 350 ch n'a pas d'essai
    configs: ["n7-97", "pallas-97", "etoile-97", "la-premiere-97"],
    derive: false,
    tests: largus({
      url: "https://www.largus.fr/actualite-automobile/essai-ds-n7-e-tense-quelle-est-la-vraie-autonomie-de-la-ds7-electrique-40009710.html",
      date: "2026-10", version: "Long Range 245 ch, 97,2 kWh", capacity: 97.2, temp: 18, wheel: 19, tyre: "235/55 R19",
      route: [15.9, 613], highway: [21.4, 454],
    }),
  }],
  "ds-3": [{
    // Batterie de 54 kWh (51 utiles) et moteur de 156 ch du restylage 2023, ceux de la fiche
    configs: ["pallas", "performance-line", "maison-sarah-lavoine", "etoile"],
    derive: false,
    tests: largus({
      url: "https://www.largus.fr/actualite-automobile/essai-ds3-e-tense-2023-plus-qu-un-restylage-pour-l-electrique-30024266.html",
      date: "2023-01", version: "Performance Line+ 156 ch, 51 kWh", capacity: 51, wheel: 18,
      route: [15.6, 328], highway: [24.6, 207],
    }),
  }],
  "genesis-gv60": [{
    // Premium 318 ch : la Pure (propulsion) et la Luxury (390 ch) n'ont pas d'essai
    configs: ["premium-awd"],
    derive: false,
    tests: largus({
      url: "https://www.largus.fr/actualite-automobile/essai-genesis-gv60-faut-il-craquer-pour-lovni-coreen-2198759.html",
      date: "2026-06", version: "Premium AWD 318 ch", capacity: 80,
      route: [17.6, 455], highway: [25.1, 319],
    }),
  }],
  "cadillac-lyriq": [{
    configs: ["luxury-awd", "sport-awd"],
    derive: false,
    tests: largus({
      url: "https://www.largus.fr/actualite-automobile/essai-cadillac-lyriq-electrique-2024-la-tesla-des-renegats-30037319.html",
      date: "2024-11", version: "Luxury AWD 528 ch", capacity: 100, wheel: 21, tyre: "275/45 R21",
      route: [21.8, 458], highway: [31.7, 316],
    }),
  }],
  "jeep-compass": [{
    configs: ["altitude-73", "summit-73"],
    derive: false,
    tests: arenaev({
      url: "https://www.arenaev.com/2026_jeep_compass_e_fwd_real_life_range_test-news-5762.php",
      date: "2026-04", version: "Compass e FWD 73,7 kWh", temp: 7,
      speeds: [[60, 10.9, 676], [90, 17.0, 434], [130, 25.8, 286]],
    }),
  }],
  "alfa-romeo-junior": [{
    // Veloce 280 ch seulement : les versions de 156 ch n'ont pas d'essai
    configs: ["veloce"],
    derive: false,
    tests: arenaev({
      url: "https://www.arenaev.com/alfa_romeo_junior_elettrica_veloce_real_world_range_test-news-4724.php",
      date: "2025-05", version: "Junior Elettrica Veloce 280 ch", temp: 14,
      speeds: [[60, 11.3, 449], [90, 16.1, 315], [130, 24.5, 207]],
    }),
  }],
  "mg-s5": [{
    // Essai de la Luxury ; la Comfort 64 a la même batterie et le même moteur. Joint aux mesures Nyland, qui priment.
    configs: ["comfort-64", "luxury-64"],
    derive: true,
    // Capacité utile mesurée par Automobile Propre (62,2 kWh annoncés)
    capacity: 63,
    tests: supertest({
      url: "https://www.bevolt.com/fr-fr/automobile/essais-et-tests/supertests-electrique/272996-supertest-mg-s5-ev-les-consommations-et-autonomies-mesurees-de-notre-essai/",
      date: "2025-11", wheel: 18, tyre: "Bridgestone Turanza T005 225/55 R18", version: "Luxury 64 kWh",
      loopTemp: 14, loop: [15.5, 401],
      speeds: [[90, 14.4, 432], [110, 18.0, 346], [130, 22.8, 273]],
    }),
  }],
  "citroen-e-c3-aircross": [{
    // Seule la 44 kWh a été essayée, sans vitesses stabilisées publiées : essais joints, autonomie estimée.
    configs: ["you-44"],
    derive: false,
    tests: [
      t({ source: "auto-bild", url: "https://www.autobild.de/artikel/citroen-c3-aircross-e-c3-aircross-28300367.html", date: "2025-09", conso: 18.4, range: 255, wheel: 17, notes: "Essai Auto Bild (44 kWh), boucle de 155 km. L'article donne aussi 222 km d'autonomie à 130 km/h." }),
      t({ source: "largus", url: "https://www.largus.fr/actualite-automobile/essai-citroen-c3-aircross-electrique-2025-mieux-que-l-hybride-30038825.html", date: "2025-02", conso: 19.3, range: 217, temp: 10, wheel: 17, notes: "Essai L'argus (44 kWh), 175 km entre routes à 90 km/h et voie rapide à 110 km/h, avec du vent. L'article compte une recharge tous les 160 km environ à 130 km/h." }),
    ],
  }],
  "opel-frontera-electric": [{
    // Seule la 44 kWh a été essayée, sans 90 km/h stabilisé : essais joints, autonomie estimée.
    configs: ["edition-44", "gs-44", "ultimate-44"],
    derive: false,
    tests: [
      // 4,7 km/kWh publiés, soit 21,3 kWh/100 km
      ...alvolante({ url: "https://www.alvolante.it/prova/opel-frontera-electric-44-kwh", date: "2026-02", version: "GS 44 kWh", capacity: 43.8, mean: [21.3, 239], km110: 218, km130: 166, road: 275 }),
      t({ source: AP, url: "https://www.bevolt.com/fr-fr/automobile/essais-et-tests/essais-de-voitures-electriques/315435-opel-frontera-electrique-essai-44-kwh-autonomie-prix/", date: "2026-05", conso: 22, temp: 0, wheel: 17, notes: "Essai Bevolt (GS 44 kWh), 1 700 km en hiver entre -2 et 2 °C ; l'article en tire 190 à 210 km d'autonomie." }),
    ],
  }],
  "opel-grandland-electric": [{
    // Long Range GS allemande (97 kWh, 231 ch), celle de la fiche. Ni 90 ni 120 km/h : essais joints.
    // La 82 kWh essayée par auto motor und sport n'est pas vendue en France.
    configs: ["edition-97", "gs-97", "ultimate-97"],
    derive: false,
    tests: [
      t({ source: "adac", url: "https://www.adac.de/rund-ums-fahrzeug/autokatalog/marken-modelle/opel/grandland/2generation/345308/", date: "2025-12", conso: 20.2, range: 550, wheel: 20, tyre: "Michelin e.Primacy 235/50 R20", notes: "Ecotest ADAC (Long Range GS, 97 kWh), cycle mixte ; consommation pertes de charge comprises (110,9 kWh pour remplir 96,9 kWh utiles)." }),
      t({ source: "auto-bild", url: "https://www.autobild.de/artikel/opel-grandland-electric-lr-gs-test-28289191.html", date: "2025-09", conso: 19.7, range: 538, temp: 21, wheel: 20, tyre: "Michelin Pilot Sport 4 SUV 235/50 R20", notes: "Essai Auto Bild (Long Range GS, 97 kWh), boucle de 155 km ; autonomie telle que publiée." }),
    ],
  }],
};

/** Toutes les URL d'articles de la table (reconnaître ces essais dans les fiches) */
export const PRESS_URLS = new Set(Object.values(PRESS_TESTS).flat().flatMap((e) => e.tests.map((x) => x.url)));

/**
 * Autonomie d'une version tirée d'un essai presse (même règle que Nyland), ou null si l'essai
 * ne donne pas 90 km/h et 120 km/h (direct, ou 110 + 130).
 */
export function deriveRange(tests, capacity) {
  const at = (s) => tests.find((x) => x.speed_kmh === s)?.consumption_kWh_100km;
  const c90 = at(90);
  const c120 = at(120) ?? (at(110) && at(130) ? (at(110) + at(130)) / 2 : undefined);
  if (!c90 || !c120) return null;
  const range = (c) => (capacity / c) * 100;
  const r90 = range(c90);
  const r120 = range(c120);
  const c130 = at(130);
  return {
    mixed_km: Math.round((r90 + r120) / 2),
    highway_130_km: Math.round(c130 ? range(c130) : r120 * 0.9),
    urban_km: Math.round(r90 * 1.1),
  };
}
