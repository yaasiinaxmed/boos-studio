import { cladding, palette, surfaces, finishes } from "@/lib/finishes";
import type { Land } from "@/types/land";
import Choice from "./Choice";
export function Finishes({
  p,
  edit,
}: {
  p: Land;
  edit: (patch: Partial<Land>) => void;
}) {
  const f = finishes(p);
  return (
    <div className="materials">
      <label>Wall material</label>
      <Choice
        wide
        label="Wall material"
        options={cladding}
        index={p.cladding ?? 0}
        change={(cladding) =>
          edit({ cladding, finish: { ...p.finish, wall: palette[cladding] } })
        }
      />
      <div>
        {surfaces.map((id, i) => (
          <label key={id}>
            <input
              type="color"
              aria-label={id + " color"}
              value={f[id]}
              onChange={(e) =>
                edit({ finish: { ...p.finish, [id]: e.target.value } })
              }
            />
            {["Walls", "Trim", "Glass", "Roof", "Fence"][i]}
          </label>
        ))}
      </div>
      <button
        onClick={() =>
          edit({
            finish: {},
            cladding: p.material.startsWith("Limestone") ? 1 : 0,
          })
        }
      >
        Reset colors & material
      </button>
    </div>
  );
}
