import { useEffect, useRef } from "react";
import {
  finishObsidianImg,
  finishPorcelainImg,
  finishJadeImg,
  finishMoonstoneImg,
  highlightSecondVideo,
  highlightThirdVideo,
  highlightFirstVideo,
  highlightFourthVideo,
} from "../utils";

const cameraFeatures = [
  {
    title: "Night Sight",
    body: "Bright, detailed photos after dark — without a flash washout.",
    tone: "from-[#1a2740] to-[#0f1a22]",
  },
  {
    title: "Super Res Zoom",
    body: "Optical telephoto plus computational zoom that holds detail farther out.",
    tone: "from-[#243040] to-[#152028]",
  },
  {
    title: "Video Boost",
    body: "Stabilized, cinematic motion with clearer low-light video.",
    tone: "from-[#1e2a38] to-[#121a22]",
  },
  {
    title: "Pro controls",
    body: "Manual focus, exposure, and Pro tools when you want full authorship.",
    tone: "from-[#223038] to-[#141c24]",
  },
];

const geminiFeatures = [
  {
    title: "Ask anything",
    body: "Summarize, translate, and brainstorm from the lock screen or any app.",
  },
  {
    title: "Camera help",
    body: "Describe a scene, find a photo, or draft a caption from what you shot.",
  },
  {
    title: "On-device smarts",
    body: "Private, fast responses powered by Tensor — without waiting on the cloud.",
  },
];

const finishes = [
  { name: "Obsidian", img: finishObsidianImg, tone: "#1c1c1e" },
  { name: "Porcelain", img: finishPorcelainImg, tone: "#e8e4dc" },
  { name: "Jade", img: finishJadeImg, tone: "#4a6b5e" },
  { name: "Moonstone", img: finishMoonstoneImg, tone: "#8a939c" },
];

const specs = [
  { label: "Display", value: "6.3″ / 6.8″ Super Actua · LTPO · up to 3300 nits" },
  { label: "Chip", value: "Google Tensor G5 · Titan M2 security" },
  { label: "Camera", value: "50 MP wide · 48 MP ultrawide · 48 MP 5Ã— telephoto" },
  { label: "Video", value: "Up to 8K · Video Boost · Night Sight Video · 4K60" },
  { label: "Battery", value: "All-day battery · Extreme Battery Saver · Pixelsnap / Qi2" },
  { label: "Durability", value: "IP68 · Gorilla Glass Victus 2 · matte back" },
  { label: "Software", value: "Android 16 · 7 years of OS & security updates" },
  { label: "Audio", value: "Stereo speakers · dual mics · Clear Calling" },
];

const FeatureBand = ({ id, eyebrow, title, body, children, invert = false }) => (
  <section
    id={id}
    className={`py-20 md:py-28 ${invert ? "theme-hero" : "theme-page"}`}
  >
    <div className="screen-max-width">
      <p
        className={`text-[11px] uppercase tracking-[0.28em] mb-4 ${
          invert ? "text-[#9ec9e6]" : "text-[#29648e]"
        }`}
      >
        {eyebrow}
      </p>
      <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold max-w-3xl leading-[1.05]">
        {title}
      </h2>
      {body && (
        <p
          className={`mt-5 max-w-2xl text-lg leading-relaxed ${
            invert ? "opacity-65" : "theme-muted"
          }`}
        >
          {body}
        </p>
      )}
      <div className="mt-12 md:mt-16">{children}</div>
    </div>
  </section>
);

export default function ProductSite() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const videos = [...root.querySelectorAll("video")];
    if (!videos.length) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target;
          if (!(video instanceof HTMLVideoElement)) continue;
          if (entry.isIntersecting && entry.intersectionRatio > 0.35) {
            video.play().catch(() => {});
          } else if (!video.paused) {
            video.pause();
          }
        }
      },
      { threshold: [0, 0.35, 0.6], rootMargin: "80px 0px" }
    );

    videos.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, []);

  return (
    <div id="features" ref={rootRef} className="relative z-10 theme-page">
      {/* Intro */}
      <section className="border-t py-16 md:py-24 theme-card">
        <div className="screen-max-width grid lg:grid-cols-12 gap-10 lg:gap-16 items-end">
          <div className="lg:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#29648e] mb-4">
              Pixel 10 Pro
            </p>
            <h2 className="display text-[clamp(2.2rem,5vw,4rem)] font-semibold  leading-[1.02]">
              Everything that makes it Pro — in one place.
            </h2>
          </div>
          <p className="lg:col-span-5 theme-muted text-lg leading-relaxed">
            The film above is the mood. Below is the product: camera, Tensor, Gemini, display,
            battery, finishes, and the full spec sheet.
          </p>
        </div>
      </section>

      {/* Pillars */}
      <section className="py-16 md:py-20">
        <div className="screen-max-width grid sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          {[
            { n: "01", t: "Pro camera", d: "Night Sight, zoom, and Video Boost in one system." },
            { n: "02", t: "Tensor G5", d: "On-device AI for photos, calls, and Gemini." },
            { n: "03", t: "Gemini", d: "Help that lives on the lock screen and camera roll." },
            { n: "04", t: "Super Actua", d: "Bright, smooth, outdoor-ready display." },
          ].map((p) => (
            <div key={p.n} className="border-t border-[#0f1a22]/15 pt-6">
              <p className="text-[11px] tracking-[0.2em] text-[#29648e] mb-3">{p.n}</p>
              <h3 className="display text-2xl font-semibold ">{p.t}</h3>
              <p className="mt-3 theme-muted leading-relaxed">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Camera */}
      <FeatureBand
        id="camera"
        eyebrow="Imaging"
        title="A camera system built for real light."
        body="From midnight streets to midday zoom, Pixel's computational photography is tuned for the moments you actually take."
        invert
      >
        <div className="grid lg:grid-cols-2 gap-6 md:gap-8 mb-10">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-black">
            <video
              className="absolute inset-0 h-full w-full object-cover opacity-90"
              muted
              playsInline
              loop
              preload="none"
            >
              <source src={highlightSecondVideo} type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <p className="absolute bottom-5 left-5 text-sm tracking-wide text-white/90">
              Pro camera film
            </p>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-black">
            <video
              className="absolute inset-0 h-full w-full object-cover opacity-90"
              muted
              playsInline
              loop
              preload="none"
            >
              <source src={highlightThirdVideo} type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <p className="absolute bottom-5 left-5 text-sm tracking-wide text-white/90">
              Video Boost
            </p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {cameraFeatures.map((f) => (
            <article
              key={f.title}
              className={`rounded-2xl p-6 bg-gradient-to-br ${f.tone} border border-white/10`}
            >
              <h3 className="display text-xl font-semibold">{f.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/65">{f.body}</p>
            </article>
          ))}
        </div>
      </FeatureBand>

      {/* Display */}
      <FeatureBand
        id="display"
        eyebrow="Display"
        title="Super Actua. Built for outdoors."
        body="A bright, smooth LTPO panel that stays readable in sun, with adaptive refresh that saves power when you don't need 120 Hz."
      >
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { t: "Up to 3300 nits", d: "Peak brightness for harsh daylight." },
            { t: "1–120 Hz LTPO", d: "Fluid when scrolling, thrifty at rest." },
            { t: "Pro sizes", d: "6.3″ Pro or 6.8″ Pro XL — same DNA." },
          ].map((item) => (
            <div key={item.t} className="rounded-2xl theme-card p-7 shadow-sm">
              <h3 className="display text-2xl font-semibold ">{item.t}</h3>
              <p className="mt-3 theme-muted leading-relaxed">{item.d}</p>
            </div>
          ))}
        </div>
      </FeatureBand>

      {/* Tensor */}
      <FeatureBand
        id="tensor"
        eyebrow="Intelligence"
        title="Tensor G5 — AI that lives on the device."
        body="Photography, speech, security, and Gemini share one custom chip designed by Google for Pixel."
        invert
      >
        <div className="grid lg:grid-cols-5 gap-8 items-center">
          <div className="lg:col-span-3 relative aspect-video overflow-hidden rounded-2xl bg-black">
            <video
              className="absolute inset-0 h-full w-full object-cover"
              muted
              playsInline
              loop
              preload="none"
            >
              <source src={highlightFirstVideo} type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-[#0b1520]/40" />
          </div>
          <ul className="lg:col-span-2 space-y-6">
            {[
              "Real Tone & Magic Editor powered on-device",
              "Clear Calling that cuts through wind and chatter",
              "Titan M2 hardware security",
              "Efficient AI for longer battery life",
            ].map((line) => (
              <li key={line} className="flex gap-3 text-white/80 leading-relaxed">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7eb0d0]" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </FeatureBand>

      {/* Gemini */}
      <FeatureBand
        id="gemini"
        eyebrow="Assistant"
        title="Gemini built in — not bolted on."
        body="Ask, draft, plan, and create without leaving the moment. Help that feels like part of Pixel, not another app."
      >
        <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-stretch">
          <div className="relative min-h-[280px] overflow-hidden rounded-2xl bg-[#0f1a22]">
            <video
              className="absolute inset-0 h-full w-full object-cover opacity-80"
              muted
              playsInline
              loop
              preload="none"
            >
              <source src={highlightFourthVideo} type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-r from-[#0f1a22]/80 to-transparent" />
            <p className="absolute bottom-6 left-6 display text-2xl text-white">Gemini on Pixel</p>
          </div>
          <div className="grid gap-5">
            {geminiFeatures.map((f) => (
              <div key={f.title} className="rounded-2xl theme-card p-6 shadow-sm">
                <h3 className="display text-xl font-semibold ">{f.title}</h3>
                <p className="mt-2 theme-muted leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </FeatureBand>

      {/* Battery & durability */}
      <FeatureBand
        id="battery"
        eyebrow="All day"
        title="Battery that keeps up. Build that holds up."
        body="All-day endurance, Extreme Battery Saver when you need it, and IP68 protection for real life — not lab demos."
        invert
      >
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { t: "All-day battery", d: "Adaptive charging and efficient Tensor keep you going." },
            { t: "Pixelsnap / Qi2", d: "Magnetic wireless charging that snaps into place." },
            { t: "IP68 + Victus 2", d: "Dust, splash, and drop resistance with tough glass." },
          ].map((item) => (
            <div key={item.t} className="rounded-2xl border border-white/10 bg-white/5 p-7">
              <h3 className="display text-xl font-semibold">{item.t}</h3>
              <p className="mt-3 text-white/60 leading-relaxed">{item.d}</p>
            </div>
          ))}
        </div>
      </FeatureBand>

      {/* Finishes */}
      <FeatureBand
        id="finishes"
        eyebrow="Material"
        title="Four finishes. One camera bar."
        body="Obsidian, Porcelain, Jade, and Moonstone — matte backs with Pixel's signature horizontal camera bar."
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {finishes.map((f) => (
            <figure
              key={f.name}
              className="group overflow-hidden rounded-2xl theme-card shadow-sm"
            >
              <div className="aspect-[2/3] flex items-center justify-center px-4 py-6" style={{ background: "var(--bg-muted)" }}>
                <img
                  src={f.img}
                  alt={`Pixel 10 Pro in ${f.name}`}
                  className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <figcaption className="px-5 py-4 flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-full border border-black/10"
                  style={{ backgroundColor: f.tone }}
                />
                <span className="display text-lg font-semibold ">{f.name}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </FeatureBand>

      {/* Specs */}
      <section id="specs" className="py-20 md:py-28 border-y theme-card">
        <div className="screen-max-width">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#29648e] mb-4">Specs</p>
          <h2 className="display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold ">
            Pixel 10 Pro at a glance
          </h2>
          <dl className="mt-12 divide-y divide-black/10">
            {specs.map((row) => (
              <div
                key={row.label}
                className="py-5 md:py-6 grid md:grid-cols-12 gap-2 md:gap-8"
              >
                <dt className="md:col-span-3 text-[12px] uppercase tracking-[0.16em] theme-muted">
                  {row.label}
                </dt>
                <dd className="md:col-span-9 text-lg md:text-xl ">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* CTA */}
      <section id="buy" className="py-20 md:py-28 theme-hero">
        <div className="screen-max-width text-center max-w-2xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9ec9e6] mb-4">Get yours</p>
          <h2 className="display text-[clamp(2.2rem,5vw,3.8rem)] font-semibold">
            Pixel 10 Pro from $999
          </h2>
          <p className="mt-4 text-white/60 text-lg">
            Pro XL from $1,199 · Obsidian, Porcelain, Jade, Moonstone
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a
              href="https://store.google.com/us/config/pixel_10_pro?hl=en-US"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex px-7 py-3.5 rounded-full bg-[#29648e] text-white text-sm font-semibold hover:bg-[#1f4f70] transition-colors"
            >
              Pre-order
            </a>
            <a
              href="#experience"
              className="inline-flex px-7 py-3.5 rounded-full border border-white/20 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
            >
              Watch the film again
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

