import { useEffect, useState } from "react";
import type { Vehicle } from "@/data/schemas";

/**
 * Version affichée sur une fiche. Au premier rendu, la version par défaut (comme le HTML du build) ;
 * puis celle du lien (?config=…) si elle existe, et celle choisie ensuite dans n'importe quel
 * sélecteur de la page (événement « config-changed »).
 */
export function useActiveConfigId(vehicle: Vehicle): string {
  const [id, setId] = useState(vehicle.configurations[0]?.id ?? "");

  useEffect(() => {
    const apply = (next: string | null) => {
      if (next && vehicle.configurations.some((c) => c.id === next)) setId(next);
    };
    apply(new URLSearchParams(window.location.search).get("config"));
    const onChange = (e: Event) => apply((e as CustomEvent<{ configId: string }>).detail.configId);
    window.addEventListener("config-changed", onChange);
    return () => window.removeEventListener("config-changed", onChange);
  }, [vehicle]);

  return id;
}
