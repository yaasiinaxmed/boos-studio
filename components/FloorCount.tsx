import { useState } from "react";
import Choice from "./Choice";
import { apartment, tower } from "@/lib/designs";

export default function FloorCount({
  style,
  value,
  so,
  change,
}: {
  style: number;
  value: number;
  so: boolean;
  change: (n: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const presets = tower(style) ? 25 : apartment(style) ? 15 : 4;
  const counts = Array.from({ length: presets }, (_, i) => i + 1);
  if (value > presets) counts.push(value);
  const custom = so ? "Tiro gaar ah" : "Custom";
  return (
    <>
      <div className="floorHeading">
        <span>{so ? "Dabaq" : "Floors"}</span>
        <button
          type="button"
          aria-expanded={editing}
          onClick={() => setEditing(!editing)}
        >
          {editing ? (so ? "Jooji" : "Cancel") : custom}
        </button>
      </div>
      {editing ? (
        <form
          className="floorEntry"
          onSubmit={(e) => {
            e.preventDefault();
            change(Number(new FormData(e.currentTarget).get("count")));
            setEditing(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setEditing(false);
          }}
        >
          <label htmlFor="floorCount">
            {so
              ? "Tirada dabaqyada oo dhulka ku jiro"
              : "Total floors including ground"}{" "}
            (1–100)
          </label>
          <div>
            <input
              id="floorCount"
              type="number"
              inputMode="numeric"
              name="count"
              min={1}
              max={100}
              step={1}
              required
              autoFocus
              onFocus={(e) => e.target.select()}
              defaultValue={value}
            />
            <button className="primary" type="submit">
              {so ? "Ku dabaq" : "Apply"}
            </button>
          </div>
        </form>
      ) : (
        <Choice
          wide
          label="Floors"
          index={counts.indexOf(value) + 1}
          change={(i) => (i === 0 ? setEditing(true) : change(counts[i - 1]))}
          options={[
            custom + "…",
            ...counts.map((n) =>
              n === 1
                ? so
                  ? "Hoose"
                  : "Ground floor only"
                : n + " " + (so ? "dabaq" : "floors") + " (G+" + (n - 1) + ")",
            ),
          ]}
        />
      )}
    </>
  );
}
