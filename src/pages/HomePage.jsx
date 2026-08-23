import { Link } from "react-router-dom";
import { PHONES, SERIES, ACCESSORIES } from "../data/catalog";
import PhoneCard from "../components/PhoneCard";
import PhoneVisual from "../components/PhoneVisual";

export default function HomePage() {
  const featured = PHONES.filter((p) =>
    ["pixel-10-pro", "pixel-10-pro-xl-fold", "pixel-11-pro", "pixel-10a"].includes(p.slug)
  );
  const chargers = ACCESSORIES.filter((a) => a.category === "Charging").slice(0, 3);

  return (
    <div className="theme-page">
      <section className="relative min-h-[92svh] flex items-end overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(90% 70% at 70% 20%, rgba(41,100,142,0.45), transparent 55%), radial-gradient(60% 50% at 10% 80%, rgba(74,107,94,0.25), transparent 50%), linear-gradient(180deg, #0a1016 0%, #0f1a22 50%, #152530 100%)",
          }}
        />
        <div className="absolute right-[-5%] top-[12%] hidden lg:block w-[42%] h-[70%] opacity-90 pointer-events-none">
          <PhoneVisual
            color="#1c1c1e"
            img={PHONES.find((p) => p.slug === "pixel-10-pro")?.colors[0].img}
            className="h-full w-full"
          />
        </div>
        <div className="relative screen-max-width w-full pb-20 pt-36 md:pb-28">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9ec9e6] mb-4">Google Pixel</p>
          <h1 className="display text-[clamp(2.8rem,8vw,5.5rem)] font-bold leading-[0.95] max-w-3xl">
            The Pixel lineup.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/65 leading-relaxed">
            From Pixel 10a to 11 Pro XL Fold — cameras, Gemini, Tensor, finishes, and the accessories
            that power them.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/phones"
              className="inline-flex px-7 py-3.5 rounded-full bg-[#29648e] text-white text-sm font-semibold hover:bg-[#1f4f70] transition-colors"
            >
              Explore phones
            </Link>
            <Link
              to="/accessories"
              className="inline-flex px-7 py-3.5 rounded-full border border-white/20 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
            >
              Chargers & accessories
            </Link>
            <Link
              to="/"
              className="inline-flex px-7 py-3.5 rounded-full border border-white/20 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
            >
              Watch 10 Pro film
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="screen-max-width">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#29648e] mb-4">Series</p>
          <h2 className="display text-[clamp(2rem,4vw,3.2rem)] font-semibold">Two generations.</h2>
          <div className="mt-12 grid md:grid-cols-2 gap-6">
            {SERIES.map((s) => (
              <Link
                key={s.id}
                to={`/phones?series=${s.id}`}
                className="rounded-2xl theme-card p-8 md:p-10 hover:shadow-md transition-shadow"
              >
                <h3 className="display text-3xl font-semibold">{s.label}</h3>
                <p className="mt-3 theme-muted">{s.blurb}</p>
                <p className="mt-8 text-sm font-medium text-[#29648e]">View models →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20 md:pb-28">
        <div className="screen-max-width">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#29648e] mb-3">Featured</p>
              <h2 className="display text-[clamp(1.8rem,3.5vw,2.8rem)] font-semibold">
                Pick your Pixel
              </h2>
            </div>
            <Link to="/phones" className="text-sm text-[#29648e] font-medium hidden sm:inline">
              See all →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((p) => (
              <PhoneCard key={p.slug} phone={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="theme-hero py-20 md:py-28">
        <div className="screen-max-width">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9ec9e6] mb-4">Power up</p>
          <h2 className="display text-[clamp(1.8rem,3.5vw,2.8rem)] font-semibold max-w-2xl">
            Chargers, cases, buds — built for Pixel.
          </h2>
          <div className="mt-12 grid md:grid-cols-3 gap-5">
            {chargers.map((a) => (
              <Link
                key={a.id}
                to="/accessories"
                className="rounded-2xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition-colors"
              >
                <div className="h-36 rounded-xl mb-5 bg-white/10 flex items-center justify-center px-4 overflow-hidden">
                  {a.img ? (
                    <img src={a.img} alt="" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <div
                      className="h-full w-full rounded-xl"
                      style={{ background: `linear-gradient(135deg, ${a.tone}, ${a.tone}99)` }}
                    />
                  )}
                </div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-white/45">{a.category}</p>
                <h3 className="display text-xl font-semibold mt-2">{a.name}</h3>
                <p className="mt-2 text-sm text-white/55 line-clamp-2">{a.blurb}</p>
              </Link>
            ))}
          </div>
          <Link
            to="/accessories"
            className="inline-flex mt-10 px-6 py-3 rounded-full text-sm font-semibold transition-colors"
            style={{ background: "var(--bg-inverse)", color: "var(--bg)" }}
          >
            Shop accessories
          </Link>
        </div>
      </section>
    </div>
  );
}
