import ConfigSelector from "@/components/compare/ConfigSelector";
import { useActiveConfigId } from "@/lib/useActiveConfigId";
import type { Vehicle } from "@/data/schemas";

interface Props {
  vehicle: Vehicle;
}

export default function VehicleConfigSelector({ vehicle }: Props) {
  const activeConfigId = useActiveConfigId(vehicle);

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-4 md:p-5 shadow-sm">
      <ConfigSelector
        vehicle={vehicle}
        activeConfigId={activeConfigId}
        onConfigChange={(id) => {
          const event = new CustomEvent("config-changed", { detail: { configId: id } });
          window.dispatchEvent(event);
        }}
      />
    </div>
  );
}
