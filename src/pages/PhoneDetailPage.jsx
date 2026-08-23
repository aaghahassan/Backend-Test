import { useEffect, useMemo, useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { getPhone, formatPrice, PHONES, getPhoneBuyUrl } from "../data/catalog";
import PhoneVisual from "../components/PhoneVisual";
import PhoneCard from "../components/PhoneCard";

export default function PhoneDetailPage() {
  const { slug } = useParams();
  const phone = getPhone(slug);
  const [colorIdx, setColorIdx] = useState(0);

  useEffect(() => {
    setColorIdx(0);
  }, [slug]);

  const related = useMemo(() => {
    if (!phone) return [];
    return PHONES.filter((p) => p.series === phone.series && p.slug !== phone.slug).slice(0, 3);
  }, [phone]);

  if (!phone) return <Navigate to="/phones" replace />;

  const color = phone.colors[Math.min(colorIdx, phone.colors.length - 1)];
  const buyUrl = getPhoneBuyUrl(phone, color.name);

  return (
    <div className="theme-page">
      <section
        className="pt-28 pb-16 md:pb-20 text-white"
        style={{
          background: `radial-gradient(80% 60% at 80% 0%, ${color.hex}55, transparent 50%), linear-gradient(180deg, #0a1016, #0f1a22)`,
        }}
      >
        <div className="screen-max-width grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#9ec9e6] mb-3">
              {phone.badge}
            </p>
            <h1 className="display text-[clamp(2.2rem,5vw,4rem)] font-semibold">{phone.name}</h1>
            <p className="mt-4 text-lg text-white/65 max-w-md">{phone.tagline}</p>
            <p className="mt-6 text-xl font-medium">
              {phone.priceNote} {formatPrice(phone.price)}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex px-6 py-3 rounded-full bg-[#29648e] text-white text-sm font-semibold hover:bg-[#1f4f70] transition-colors"
              >
                Pre-order
              </a>
              {phone.hasFilm && (
                <Link
                  to="/"
                  className="inline-flex px-6 py-3 rounded-full border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
                >
                  Watch the film
                </Link>
              )}
              {phone.has3d && (
                <Link
                  to={phone.threeDPath || "/3d"}
                  className="inline-flex px-6 py-3 rounded-full border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
                >
                  Explore in 3D
                </Link>
              )}
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              {phone.colors.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColorIdx(i)}
                  className="h-8 w-8 rounded-full border-2 transition-transform"
                  style={{
                    backgroundColor: c.hex,
                    borderColor: i === colorIdx ? "#fff" : "transparent",
                    outline: i === colorIdx ? "2px solid #7eb0d0" : "none",
                    outlineOffset: 2,
                  }}
                  aria-label={c.name}
                  title={c.name}
                />
              ))}
              <span className="text-sm text-white/60 ml-1">{color.name}</span>
            </div>
          </div>
          <div className="min-h-[360px] md:min-h-[480px] flex items-center justify-center">
            <PhoneVisual
              key={`${phone.slug}-${color.name}`}
              color={color.hex}
              img={color.img}
              fold={phone.fold}
              xl={phone.size?.includes("6.8") || phone.size?.includes("6.9")}
              className="h-[420px] w-full"
            />
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="screen-max-width grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {phone.highlights.map((h) => (
            <div key={h} className="rounded-2xl theme-card p-5 text-sm leading-relaxed theme-muted">
              <span className="block h-1.5 w-1.5 rounded-full bg-[#29648e] mb-3" />
              {h}
            </div>
          ))}
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="screen-max-width space-y-10">
          {phone.features.map((f, i) => (
            <article
              key={f.title}
              className={`grid md:grid-cols-12 gap-6 md:gap-10 items-start ${
                i % 2 ? "md:text-right" : ""
              }`}
            >
              <div className={`md:col-span-5 ${i % 2 ? "md:col-start-8" : ""}`}>
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#29648e] mb-2">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h2 className="display text-2xl md:text-3xl font-semibold">{f.title}</h2>
                <p className="mt-4 leading-relaxed theme-muted">{f.body}</p>
              </div>
              <div
                className={`md:col-span-6 rounded-2xl overflow-hidden aspect-[4/3] ${
                  i % 2 ? "md:col-start-1 md:row-start-1" : "md:col-start-7"
                }`}
                style={
                  f.img
                    ? { background: "var(--bg-muted)" }
                    : {
                        background: `linear-gradient(145deg, ${color.hex}33, ${phone.heroTone})`,
                      }
                }
              >
                {f.img && (
                  <img
                    src={f.img}
                    alt=""
                    className="w-full h-full object-contain object-center"
                  />
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        className="py-16 md:py-24 border-y"
        style={{ background: "var(--bg-elevated)", borderColor: "var(--border)" }}
      >
        <div className="screen-max-width">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#29648e] mb-4">Specs</p>
          <h2 className="display text-3xl font-semibold mb-10">{phone.name} at a glance</h2>
          <dl className="divide-y" style={{ borderColor: "var(--border)" }}>
            {phone.specs.map((row) => (
              <div key={row.label} className="py-5 grid md:grid-cols-12 gap-2" style={{ borderColor: "var(--border)" }}>
                <dt className="md:col-span-3 text-[12px] uppercase tracking-[0.14em] theme-muted">
                  {row.label}
                </dt>
                <dd className="md:col-span-9 text-lg">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="buy" className="theme-hero py-16 md:py-24 text-center">
        <div className="screen-max-width max-w-xl mx-auto">
          <h2 className="display text-3xl md:text-4xl font-semibold">
            {phone.name} — {phone.priceNote.toLowerCase()} {formatPrice(phone.price)}
          </h2>
          <p className="mt-4" style={{ color: "var(--text-on-hero-muted)" }}>
            Finish: {color.name} · {phone.size} · {phone.chip}
          </p>
          <a
            href={buyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex px-8 py-3.5 rounded-full bg-[#29648e] text-sm font-semibold text-white hover:bg-[#1f4f70] transition-colors"
          >
            Pre-order {phone.name}
          </a>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="screen-max-width">
            <h2 className="display text-2xl md:text-3xl font-semibold mb-8">More in this series</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((p) => (
                <PhoneCard key={p.slug} phone={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
