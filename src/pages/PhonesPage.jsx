import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { PHONES, SERIES } from "../data/catalog";
import PhoneCard from "../components/PhoneCard";

export default function PhonesPage() {
  const [params, setParams] = useSearchParams();
  const series = params.get("series") || "all";

  const list = useMemo(() => {
    if (series === "all") return PHONES;
    return PHONES.filter((p) => p.series === series);
  }, [series]);

  const setSeries = (id) => {
    if (id === "all") setParams({});
    else setParams({ series: id });
  };

  return (
    <div className="theme-page">
      <section className="theme-hero pt-28 pb-16 md:pb-20">
        <div className="screen-max-width">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9ec9e6] mb-4">Phones</p>
          <h1 className="display text-[clamp(2.2rem,5vw,4rem)] font-semibold">
            Every Pixel. One lineup.
          </h1>
          <p className="mt-4 max-w-2xl text-lg" style={{ color: "var(--text-on-hero-muted)" }}>
            Pixel 10 and Pixel 11 families — including Pro, XL, Fold, and a-series.
          </p>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="screen-max-width">
          <div className="flex flex-wrap gap-2 mb-10">
            <FilterChip active={series === "all"} onClick={() => setSeries("all")}>
              All
            </FilterChip>
            {SERIES.map((s) => (
              <FilterChip
                key={s.id}
                active={series === s.id}
                onClick={() => setSeries(s.id)}
              >
                {s.label}
              </FilterChip>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {list.map((p) => (
              <PhoneCard key={p.slug} phone={p} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
        active ? "theme-chip-active" : "theme-chip hover:opacity-90"
      }`}
    >
      {children}
    </button>
  );
}
