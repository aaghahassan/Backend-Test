import { useMemo, useState } from "react";
import { ACCESSORIES, getAccessoryBuyUrl } from "../data/catalog";

const CATEGORIES = ["All", ...Array.from(new Set(ACCESSORIES.map((a) => a.category)))];

export default function AccessoriesPage() {
  const [cat, setCat] = useState("All");

  const list = useMemo(() => {
    if (cat === "All") return ACCESSORIES;
    return ACCESSORIES.filter((a) => a.category === cat);
  }, [cat]);

  return (
    <div className="theme-page">
      <section className="theme-hero pt-28 pb-16 md:pb-20">
        <div className="screen-max-width">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9ec9e6] mb-4">
            Chargers & accessories
          </p>
          <h1 className="display text-[clamp(2.2rem,5vw,4rem)] font-semibold max-w-3xl">
            Power, protect, and pair your Pixel.
          </h1>
          <p className="mt-4 max-w-2xl text-lg" style={{ color: "var(--text-on-hero-muted)" }}>
            Pixelsnap chargers, cases, buds, watch, and glass — photographed for the Pixel lineup.
          </p>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="screen-max-width">
          <div className="flex flex-wrap gap-2 mb-10">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  cat === c ? "theme-chip-active" : "theme-chip hover:opacity-90"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {list.map((a) => (
              <article key={a.id} className="rounded-2xl theme-card shadow-sm overflow-hidden flex flex-col">
                <div
                  className="aspect-square relative flex items-center justify-center overflow-hidden"
                  style={{ background: "var(--bg-muted)" }}
                >
                  <img src={a.img} alt={a.name} className="h-full w-full object-contain" />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-[10px] uppercase tracking-[0.16em] theme-muted">{a.category}</p>
                  <h2 className="display text-xl font-semibold mt-2">{a.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed flex-1 theme-muted">{a.blurb}</p>
                  <ul className="mt-4 space-y-1.5">
                    {a.features.map((f) => (
                      <li key={f} className="text-xs theme-muted flex gap-2">
                        <span className="mt-1.5 h-1 w-1 rounded-full bg-[#29648e] shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex items-center justify-end gap-3">
                    <a
                      href={getAccessoryBuyUrl(a)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-full bg-[#29648e] text-white text-sm font-medium hover:bg-[#1f4f70] transition-colors"
                    >
                      Add
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="py-16 md:py-20 border-t"
        style={{ background: "var(--bg-elevated)", borderColor: "var(--border)" }}
      >
        <div className="screen-max-width grid md:grid-cols-3 gap-8">
          {[
            {
              t: "Pixelsnap / Qi2",
              d: "Magnetic wireless charging that aligns every time — pad or stand.",
            },
            {
              t: "Fast wired",
              d: "30W and 45W USB-C chargers sized for travel, desks, and Pro phones.",
            },
            {
              t: "Made for Pixel",
              d: "Cases cut for the camera bar. Buds and Watch that stay in sync with Gemini.",
            },
          ].map((x) => (
            <div key={x.t}>
              <h3 className="display text-xl font-semibold">{x.t}</h3>
              <p className="mt-3 leading-relaxed theme-muted">{x.d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
