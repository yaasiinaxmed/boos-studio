"use client";
import { LayerPanel } from "@/components/LayerPanel";
import Install from "@/components/Install";
import Choice from "@/components/Choice";
import { useState, useCallback, useEffect, useRef } from "react";
import {
  Box,
  Layers,
  SlidersHorizontal,
  Undo2,
  Redo2,
  CloudCheck,
  Download,
  Sparkles,
  SquareDashed,
  House,
  BrickWall,
  ChevronDown,
  PenTool,
  X,
  Copy,
  Scan,
  ChartNoAxesCombined,
  LandPlot,
  Languages,
  Pencil,
  Ruler,
  Grid2x2,
  PanelLeft,
} from "lucide-react";
import { initial, sides, type Land } from "@/types/land";
import { calc, fmt } from "@/lib/calc";
import { prompt } from "@/lib/prompts";
import Scene from "@/components/Scene";
import { Gallery, Planner } from "@/components/Planner";
import { Finishes } from "@/components/Finishes";
import { apartment, tower, designs } from "@/lib/designs";
import Walk from "@/components/Walk";
import { DoorOpen } from "lucide-react";
import Plan from "@/components/Plan";
function download(name: string, data: string) {
  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(new Blob([data]));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function Field({
  label,
  value,
  min = 0,
  max = 100,
  unit = "m",
  change,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  change: (v: number) => void;
}) {
  const [draft, type] = useState<string>();
  return (
    <label className="field">
      {label}
      <span>
        <input
          type="number"
          step="any"
          min={min}
          max={max}
          value={draft ?? value}
          onChange={(e) => {
            type(e.target.value);
            if (e.target.value && e.target.validity.valid)
              change(+e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          onBlur={() => {
            if (draft) change(Math.max(min, Math.min(max, +draft)));
            type(undefined);
          }}
        />
        {unit}
      </span>
    </label>
  );
}
const finishes = ["Ivory plaster & teak", "Sand stucco & teak", "Slate & oak"];
export default function Page() {
  const [history, save] = useState([initial]),
    [idx, index] = useState(0),
    p = history[idx],
    c = calc(p);
  const [view, show] = useState(0),
    [layer, tab] = useState(false),
    [so, lang] = useState(false),
    [sun, light] = useState(true),
    [angle, aim] = useState("Perspective"),
    [modal, open] = useState(""),
    [saved, status] = useState(false),
    [copied, copy] = useState(""),
    [mobile, drawer] = useState(false);
  const camera = useRef(angle),
    report = useCallback((v: string) => {
      camera.current = v;
    }, []);
  const t = (en: string, som: string) => (so ? som : en);
  useEffect(() => {
    try {
      const data = localStorage.getItem("boos-v1");
      if (data) save([{ ...initial, ...JSON.parse(data) }]);
      status(true);
    } catch {}
  }, []);
  useEffect(() => {
    if (saved)
      try {
        localStorage.setItem("boos-v1", JSON.stringify(p));
      } catch {
        status(false);
      }
  }, [p, saved]);
  function edit(patch: Partial<Land>) {
    const next = { ...p, ...patch };
    if (JSON.stringify(next) === JSON.stringify(p)) return;
    const arr = [...history.slice(0, idx + 1), next].slice(-150);
    save(arr);
    index(arr.length - 1);
  }
  const directions = sides.map((s, i) =>
    t(s, ["Waqooyi", "Bari", "Koofur", "Galbeed"][i]),
  );
  const [floor, setLevel] = useState(0),
    level = Math.min(floor, p.floors - 1);
  const zero = { North: 0, South: 0, West: 0, East: 0 };
  const g = p.gaps;
  const stats = [
    [Scan, t("Plot area", "Bedka"), fmt(c.area), "m²"],
    [Grid2x2, t("Boos ratio", "Saamiga booska"), +c.boos.toFixed(4), "boos"],
    [Ruler, t("Perimeter", "Wareegga"), fmt(c.perimeter), "m"],
    [House, t("Footprint", "Raadka guriga"), fmt(c.foot), "m²"],
    [
      BrickWall,
      t("Est. blocks", "Bulukeeti"),
      c.blocks.toLocaleString("en-US"),
      "pcs",
    ],
  ] as const;
  return (
    <main>
      <header>
        <button
          className="phone"
          title="Properties"
          onClick={() => drawer(!mobile)}
        >
          <PanelLeft />
        </button>
        <strong>
          <svg width="33" height="36" viewBox="0 0 34 36" fill="#2665ed">
            <path d="M17 0 33 9 17 18 1 9Z" />
            <path d="M1 12 15.5 20.2V36L1 27.5Z" fill="#1949bc" />
            <path d="M33 12 18.5 20.2V36L33 27.5Z" fill="#4a91ff" />
          </svg>
          Boos Studio
        </strong>

        <div className="grow" />
        <Install so={so} />
        <small>
          <CloudCheck />
          {saved ? "Saved locally" : "Session only"}
        </small>
        <button title="Undo" disabled={!idx} onClick={() => index(idx - 1)}>
          <Undo2 />
        </button>
        <button
          title="Redo"
          disabled={idx === history.length - 1}
          onClick={() => index(idx + 1)}
        >
          <Redo2 />
        </button>
        <button
          className="lang"
          title="English / Soomaali"
          onClick={() => lang(!so)}
        >
          <Languages />
          {so ? "SO" : "EN"}
        </button>
        <button
          className="primary"
          title="Export"
          onClick={() => open("Export")}
        >
          <Download />
          <span>Export</span>
        </button>
      </header>
      <aside className={mobile ? "opened" : ""}>
        <div className="tabs">
          <button className={!layer ? "on" : ""} onClick={() => tab(false)}>
            <SlidersHorizontal />
            {t("Properties", "Dejinta")}
          </button>
          <button className={layer ? "on" : ""} onClick={() => tab(true)}>
            <Layers />
            {t("Layers", "Lakabyada")}
          </button>
        </div>
        <div className="scroll">
          {!layer && (
            <div className="quick">
              <button onClick={() => open("Choose a design")}>
                <img src={"/styles/" + p.style + ".webp"} alt="" />
                <span>
                  {t("Choose a design", "Dooro naqshad")}
                  <b>{designs[p.style].name}</b>
                </span>
                <ChevronDown />
              </button>
              <button onClick={() => open("Plan rooms")}>
                <House />
                {t("Plan rooms", "Qorshee qolalka")}
                <span>
                  {p.rooms[0]} bed · {p.rooms[1]} bath
                  {apartment(p.style) ? " / unit" : ""}
                </span>
              </button>
            </div>
          )}
          {layer ? (
            <LayerPanel {...{ p, so, edit, level, setLevel }} />
          ) : (
            <>
              <details open>
                <summary>
                  <LandPlot />
                  {t("Plot settings", "Dhulka")}
                  <ChevronDown />
                </summary>
                <div className="pair">
                  <Field
                    label={t("Length", "Dherer")}
                    min={Math.max(
                      8,
                      ...p.drawings.flatMap((d) => [d.a[0], d.b[0]]),
                      g.West + g.East + 2,
                    )}
                    value={p.length}
                    change={(length) => edit({ length })}
                  />
                  <Field
                    label={t("Width", "Balac")}
                    min={Math.max(
                      8,
                      ...p.drawings.flatMap((d) => [d.a[1], d.b[1]]),
                      g.North + g.South + 2,
                    )}
                    value={p.width}
                    change={(width) => edit({ width })}
                  />
                </div>
                {tower(p.style) && (
                  <p className="towerNote">
                    {p.style === 8 ? (
                      <>
                        <a
                          href="https://dahabshiil.realestate/developments/dahab-tower"
                          target="_blank"
                          rel="noreferrer"
                        >
                          25 storeys
                        </a>{" "}
                        ·{" "}
                        <a
                          href="https://majestylimited.com/dahab-tower.html"
                          target="_blank"
                          rel="noreferrer"
                        >
                          64,000 m² built-up
                        </a>{" "}
                        reported. Model uses five podium levels and 75% upper
                        plates.{" "}
                      </>
                    ) : (
                      <>Cadani Tower 2 is an illustrative preset. </>
                    )}
                    Plot and height estimated. Current model · {fmt(c.gross)} m²
                    gross · {fmt(p.floors * 3.2)} m high.
                  </p>
                )}
                <label>{t("Road sides", "Dhinacyada waddada")}</label>
                <button
                  className="linkAction"
                  aria-pressed={!p.roads.length}
                  onClick={() => edit({ roads: [] })}
                >
                  {t("No streets", "Waddo la’aan")}
                </button>
                <div className="row">
                  {sides.map((s, i) => (
                    <button
                      key={s}
                      className={p.roads.includes(s) ? "chosen" : ""}
                      onClick={() =>
                        edit({
                          roads: p.roads.includes(s)
                            ? p.roads.filter((x) => x !== s)
                            : [...p.roads, s],
                        })
                      }
                    >
                      {directions[i]}
                    </button>
                  ))}
                </div>
              </details>
              <details open>
                <summary>
                  <House />
                  {t("House design", "Naqshadda guriga")}
                  <ChevronDown />
                </summary>
                <label>{t("Floors", "Dabaq")}</label>
                <Choice
                  wide
                  label="Floors"
                  index={p.floors - 1}
                  change={(i) => edit({ floors: i + 1 })}
                  options={Array.from(
                    {
                      length: tower(p.style) ? 25 : apartment(p.style) ? 15 : 4,
                    },
                    (_, i) =>
                      i
                        ? i + 1 + " " + t("floors", "dabaq") + " (G+" + i + ")"
                        : t("Ground floor only", "Hoose"),
                  )}
                />
                <label>
                  {t("Plot coverage", "Boqolkiiba dhismaha")}
                  <b>{p.coverage}%</b>
                </label>
                <input
                  aria-label="Coverage"
                  type="range"
                  min="10"
                  max="100"
                  value={p.coverage}
                  style={{
                    background: `linear-gradient(90deg,#2563eb ${(p.coverage - 10) / 0.9}%,#e6eaf0 0)`,
                  }}
                  onChange={(e) => edit({ coverage: +e.target.value })}
                />
                <div className="row shortcuts">
                  <button onClick={() => edit({ gaps: zero })}>
                    {t("No setbacks", "Xad la’aan")}
                  </button>
                  <button onClick={() => edit({ gaps: zero, coverage: 100 })}>
                    {t("Use full plot", "Dhulka oo dhan")}
                  </button>
                </div>
                {c.foot + 0.001 < (c.area * p.coverage) / 100 && (
                  <p>
                    Setbacks limit coverage to {fmt((c.foot / c.area) * 100)}%.
                  </p>
                )}
                <label>{t("Exterior finish", "Dusha guriga")}</label>
                <Choice
                  wide
                  label="Exterior finish"
                  index={finishes.indexOf(p.material)}
                  change={(i) =>
                    edit({ material: finishes[i], finish: {}, cladding: 0 })
                  }
                  options={finishes}
                />
                <Finishes p={p} edit={edit} />
              </details>
              <details open>
                <summary>
                  <BrickWall />
                  {t("Compound wall", "Darbi")}
                  <ChevronDown />
                </summary>
                <Field
                  label={t("Wall height", "Dhererka darbiga")}
                  min={0}
                  max={4}
                  value={p.height}
                  change={(height) => edit({ height })}
                />
                <p>
                  {c.walls.length
                    ? "Wall on " + c.walls.join(", ")
                    : "No separate compound wall."}{" "}
                  Edges with less than 0.28 m of space are skipped.
                </p>
                {c.gate && c.clearance[c.gate] < 5 && (
                  <p>Increase the {c.gate} setback to 5 m for parking.</p>
                )}
              </details>
              <details>
                <summary>
                  <SquareDashed />
                  {t("Setbacks", "Fogaanta xadka")}
                  <ChevronDown />
                </summary>
                <div className="pair">
                  {sides.map((s, i) => (
                    <Field
                      key={s}
                      label={directions[i]}
                      min={0}
                      max={fmt(
                        (i % 2 ? p.length : p.width) -
                          2 -
                          g[sides[(i + 2) % 4]],
                      )}
                      value={g[s]}
                      change={(v) => edit({ gaps: { ...g, [s]: v } })}
                    />
                  ))}
                </div>
              </details>
            </>
          )}
          <button className="analysis" onClick={() => open("Land analysis")}>
            <ChartNoAxesCombined />
            {t("Land analysis", "Falanqaynta dhulka")}
          </button>
        </div>
        <div className="bottom">
          <button
            onClick={() => {
              copy("");
              open("AI prompt builder");
            }}
          >
            <Sparkles />
            {t("AI prompt builder", "Qoraalka AI")}
          </button>
          <div className="credit">
            Developed by{" "}
            <a
              href="https://yasinahmed.xyz"
              target="_blank"
              rel="noopener noreferrer"
            >
              Yasin Ahmed
            </a>
          </div>
        </div>
      </aside>
      <article className={sun || view ? "" : "night"}>
        <div className="float views">
          {(
            [
              ["3D View", Box],
              ["2D Plan", PenTool],
              ["Walk inside", DoorOpen],
            ] as const
          ).map(([s, I], i) => (
            <button
              key={s}
              onClick={() => show(i)}
              className={view === i ? "active" : ""}
            >
              <I />
              {s}
            </button>
          ))}
        </div>
        {view === 2 ? (
          <Walk p={p} so={so} report={report} />
        ) : view ? (
          <Plan
            level={level}
            setFloor={setLevel}
            so={so}
            key={view}
            p={p}
            edit={edit}
          />
        ) : (
          <Scene
            {...{ p, angle, setAngle: aim, sun, report }}
            toggle={() => light(!sun)}
          />
        )}
      </article>
      <footer>
        {stats.map(([I, title, v, u]) => (
          <button key={title} onClick={() => open("Land analysis")}>
            <div>
              <I />
            </div>
            <span>
              {title}
              <b>
                {v} <em>{u}</em>
              </b>
            </span>
          </button>
        ))}
      </footer>
      {modal && (
        <div
          className="shade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) open("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") open("");
          }}
        >
          <section
            className={
              ["Choose a design", "Plan rooms"].includes(modal) ? "big" : ""
            }
            role="dialog"
            aria-label={modal}
          >
            <h2>
              {modal}
              <button title="Close" autoFocus onClick={() => open("")}>
                <X />
              </button>
            </h2>
            {modal === "Choose a design" ? (
              <Gallery
                p={p}
                so={so}
                apply={(patch) => {
                  edit(patch);
                  aim("Perspective");
                  show(0);
                  open("");
                  drawer(false);
                }}
              />
            ) : modal === "Plan rooms" ? (
              <Planner
                p={p}
                so={so}
                apply={(patch) => {
                  edit(patch);
                  show(1);
                  open("");
                  drawer(false);
                }}
              />
            ) : modal === "Project" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  edit({
                    lot: String(f.get("lot")),
                    location: String(f.get("where")),
                  });
                  open("");
                }}
              >
                <label>
                  Lot
                  <input required name="lot" defaultValue={p.lot} />
                </label>
                <label>
                  Location
                  <input name="where" required defaultValue={p.location} />
                </label>
                <button className="primary">Save project details</button>
              </form>
            ) : modal === "Land analysis" ? (
              <>
                <b>
                  {p.lot} · {p.location}
                  <button onClick={() => open("Project")}>
                    <Pencil />
                    Edit project details
                  </button>
                </b>
                <p>
                  {fmt(c.area)} m² ÷ 400 m² per boos = {+c.boos.toFixed(4)}{" "}
                  boos. {fmt(c.gross)} m² gross floor area.{" "}
                  {fmt(c.area - c.foot)} m² yard / Barxad.
                </p>
                <h3>Compound wall estimate</h3>
                <p>
                  {c.blocks} blocks for {fmt(c.wallLength)} m of wall assuming
                  400 × 200 mm nominal faces, single thickness and 5% waste.{" "}
                  {c.gate ? "Excludes a 3.6 m gate." : ""} Excludes pillars and
                  foundations.
                </p>
                <h3>5-year land value scenario</h3>
                <Field
                  label="Current USD per m²"
                  unit="$"
                  max={1000000}
                  value={p.price}
                  change={(price) => edit({ price })}
                />
                <div className="pair">
                  <Field
                    label="Annual rate A"
                    unit="%"
                    min={-100}
                    value={p.low}
                    change={(low) => edit({ low })}
                  />
                  <Field
                    label="Annual rate B"
                    min={-100}
                    unit="%"
                    value={p.high}
                    change={(high) => edit({ high })}
                  />
                </div>
                <b>
                  {p.price
                    ? "$" +
                      c.low.toLocaleString() +
                      " – $" +
                      c.high.toLocaleString()
                    : "Enter your price to estimate"}
                </b>
                <p>
                  User assumptions compounded annually. Example rates only. No
                  market data, appraisal or legal advice.
                </p>
                <h3>Plot verification checklist</h3>
                {[
                  "Verify title and seller identity",
                  "Check for disputes and encumbrances",
                  "Confirm surveyed boundaries and road access",
                  "Review permits, setbacks and utilities locally",
                ].map((s) => (
                  <label className="check" key={s}>
                    <input
                      type="checkbox"
                      checked={p.checks.includes(s)}
                      onChange={(e) =>
                        edit({
                          checks: e.target.checked
                            ? [...p.checks, s]
                            : p.checks.filter((q) => q !== s),
                        })
                      }
                    />
                    {s}
                  </label>
                ))}
              </>
            ) : (
              <>
                {modal === "Export" ? (
                  <>
                    <button
                      className="analysis"
                      onClick={() =>
                        download("plot.json", JSON.stringify(p, null, 2))
                      }
                    >
                      Download project JSON
                    </button>
                    <button
                      className="analysis"
                      onClick={() => {
                        if (view === 1) {
                          const svg = document
                            .querySelector(".plan")!
                            .cloneNode(true) as SVGSVGElement;
                          svg.setAttribute(
                            "xmlns",
                            "http://www.w3.org/2000/svg",
                          );
                          download("plan.svg", svg.outerHTML);
                        } else {
                          const a = document.createElement("a");
                          a.href = document
                            .querySelector("canvas")!
                            .toDataURL();
                          a.download = "house.png";
                          a.click();
                        }
                      }}
                    >
                      Download {view === 1 ? "SVG drawing" : "3D render PNG"}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="row">
                      {["Image", "3D mesh"].map((s, i) => (
                        <button
                          key={s}
                          className={
                            modal.endsWith("mesh") === !!i ? "chosen" : ""
                          }
                          onClick={() => {
                            open(
                              i
                                ? "AI prompt builder · mesh"
                                : "AI prompt builder",
                            );
                            copy("");
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <textarea
                      readOnly
                      value={prompt(
                        p,
                        camera.current,
                        sun,
                        modal.endsWith("mesh"),
                      )}
                      onFocus={(e) => e.target.select()}
                    />
                    <button
                      className="primary"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(
                            prompt(
                              p,
                              camera.current,
                              sun,
                              modal.endsWith("mesh"),
                            ),
                          );
                          copy("Copied");
                        } catch {
                          document.querySelector("textarea")?.select();
                          copy("Selected · copy manually");
                        }
                      }}
                    >
                      <Copy />
                      {copied || "Copy prompt"}
                    </button>
                  </>
                )}
                <button
                  className="analysis"
                  onClick={() =>
                    download(
                      "full-3d-setup.txt",
                      prompt(p, camera.current, sun, true),
                    )
                  }
                >
                  <Download />
                  Full 3D Setup Prompt
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
