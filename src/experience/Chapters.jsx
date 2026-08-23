import { useEffect, useRef } from "react";
import { CHAPTERS, MEDIA, scrollState, localT } from "./media";
import { useLenis } from "../hooks/useLenis";

function Panel({ panelRef, align = "left", vAlign = "center", children }) {
  const v =
    vAlign === "top"
      ? "items-start pt-24 md:pt-28"
      : vAlign === "bottom"
        ? "items-end pb-24"
        : "items-center";
  const h =
    align === "center"
      ? "justify-center text-center"
      : align === "right"
        ? "justify-end"
        : "justify-start";

  return (
    <div
      ref={panelRef}
      className={`absolute inset-0 z-20 flex pointer-events-none ${v} ${h}`}
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <div
        className={`screen-max-width w-full panel-inner ${
          align === "right" ? "ml-auto max-w-sm" : align === "center" ? "max-w-lg" : "max-w-md"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/** Light film caption — no frosted band over the video */
function Caption({ children, light = false }) {
  return (
    <div
      className={
        light
          ? "text-[#0f1a22]"
          : "text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]"
      }
    >
      {children}
    </div>
  );
}

export default function Chapters() {
  const panelsRef = useRef([]);
  const railRef = useRef(null);
  const progressRef = useRef(null);
  const labelRef = useRef(null);
  const finishNameRef = useRef(null);
  const dotsRef = useRef([]);
  const lastChapter = useRef(-1);
  const { lenis } = useLenis() || {};

  useEffect(() => {
    let raf = 0;
    let lastP = -1;
    let lastCh = -1;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;

      const p = scrollState.progress;
      const chapter = scrollState.chapter;
      const chapterChanged = chapter !== lastCh;
      const progressChanged = Math.abs(p - lastP) >= 0.00008;
      if (!chapterChanged && !progressChanged) return;
      lastP = p;
      lastCh = chapter;

      if (chapterChanged) {
        panelsRef.current.forEach((el, i) => {
          if (!el) return;
          const on = i === chapter;
          el.style.opacity = on ? "1" : "0";
          el.style.visibility = on ? "visible" : "hidden";
          el.style.pointerEvents = on ? "auto" : "none";
          const inner = el.querySelector(".panel-inner");
          if (inner) {
            inner.style.transform = on ? "translate3d(0,0,0)" : "translate3d(0,14px,0)";
            inner.style.transition = "transform 0.45s ease";
          }
        });

        if (labelRef.current) {
          const c = CHAPTERS[chapter];
          labelRef.current.textContent = `${String(chapter + 1).padStart(2, "0")} / ${String(
            CHAPTERS.length
          ).padStart(2, "0")} — ${c.label}`;
        }

        if (railRef.current) {
          lastChapter.current = chapter;
          railRef.current.querySelectorAll("[data-rail-item]").forEach((item, i) => {
            item.dataset.active = i === chapter ? "1" : "0";
          });
        }
      }

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.min(1, p)})`;
      }

      if (finishNameRef.current && chapter === 6) {
        const { start, end } = CHAPTERS[6];
        const t = localT(p, start, end);
        const idx = Math.min(MEDIA.finishes.length - 1, Math.floor(t * 0.999 * MEDIA.finishes.length));
        finishNameRef.current.textContent = MEDIA.finishes[idx].name;
        dotsRef.current.forEach((dot, i) => {
          if (!dot) return;
          const on = i === idx;
          dot.style.transform = on ? "scale(1.25)" : "scale(1)";
          dot.style.outline = on ? "2px solid #29648e" : "none";
          dot.style.outlineOffset = "2px";
        });
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const restart = (e) => {
    e.preventDefault();
    const track = document.querySelector("#experience");
    if (!track) return;
    if (lenis) lenis.scrollTo(track.offsetTop, { duration: 1.35 });
    else window.scrollTo({ top: track.offsetTop, behavior: "smooth" });
  };

  const toFeatures = (e) => {
    e.preventDefault();
    const el = document.querySelector("#features");
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.2, offset: -20 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  const setPanel = (el, i) => {
    panelsRef.current[i] = el;
  };

  return (
    <>
      <Panel panelRef={(el) => setPanel(el, 0)} vAlign="top">
        <Caption>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9ec9e6] mb-3">Google Pixel</p>
          <h1 className="display text-[9vw] md:text-[4.25rem] font-bold leading-[0.92]">
            Pixel 10 Pro
          </h1>
          <div className="mt-8">
            <button
              type="button"
              onClick={toFeatures}
              className="pointer-events-auto inline-flex px-5 py-2.5 rounded-full bg-white text-[#0f1a22] text-sm font-semibold hover:bg-[#e8eef2] transition-colors"
            >
              See features
            </button>
          </div>
        </Caption>
      </Panel>

      <Panel panelRef={(el) => setPanel(el, 1)} vAlign="top">
        <Caption>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9ec9e6] mb-3">The proposition</p>
          <h2 className="display text-[clamp(1.5rem,3.4vw,2.6rem)] font-semibold leading-[1.08]">
            Every frame, kept.
          </h2>
        </Caption>
      </Panel>

      <Panel panelRef={(el) => setPanel(el, 2)} vAlign="top">
        <Caption>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9ec9e6] mb-2">01 — Imaging</p>
          <h2 className="display text-3xl md:text-4xl font-semibold">Pro camera</h2>
        </Caption>
      </Panel>

      <Panel panelRef={(el) => setPanel(el, 3)} vAlign="top">
        <Caption>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9ec9e6] mb-2">02 — Motion</p>
          <h2 className="display text-3xl md:text-4xl font-semibold">Video Boost</h2>
        </Caption>
      </Panel>

      <Panel panelRef={(el) => setPanel(el, 4)} align="right" vAlign="top">
        <Caption>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9ec9e6] mb-2">03 — Intelligence</p>
          <h2 className="display text-3xl md:text-4xl font-semibold">Tensor G5</h2>
        </Caption>
      </Panel>

      <Panel panelRef={(el) => setPanel(el, 5)} vAlign="top">
        <Caption>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9ec9e6] mb-2">04 — Assistant</p>
          <h2 className="display text-3xl md:text-4xl font-semibold">Gemini built in</h2>
        </Caption>
      </Panel>

      {/* Finishes — compact top copy so phones stay fully visible */}
      <Panel panelRef={(el) => setPanel(el, 6)} vAlign="top">
        <Caption light>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#29648e] mb-2">05 — Material</p>
          <h2 className="display text-2xl md:text-3xl font-semibold">Colorways</h2>
          <div className="mt-4 flex items-center gap-2.5">
            {MEDIA.finishes.map((c, i) => (
              <span
                key={c.name}
                ref={(el) => {
                  dotsRef.current[i] = el;
                }}
                className="h-3 w-3 rounded-full border border-black/15"
                style={{ backgroundColor: c.tone }}
              />
            ))}
            <span ref={finishNameRef} className="ml-1 text-sm text-[#5a6b76]">
              Obsidian
            </span>
          </div>
        </Caption>
      </Panel>

      <Panel panelRef={(el) => setPanel(el, 7)} align="center">
        <Caption>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9ec9e6] mb-3">Pixel 10 Pro</p>
          <h2 className="display text-3xl md:text-4xl font-semibold">From $999</h2>
          <p className="mt-3 text-white/75">Pro XL from $1,199</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={toFeatures}
              className="pointer-events-auto inline-flex px-6 py-3 rounded-full bg-[#29648e] text-white text-sm font-semibold hover:bg-[#1f4f70] transition-colors"
            >
              Explore features
            </button>
            <button
              type="button"
              onClick={restart}
              className="pointer-events-auto inline-flex px-6 py-3 rounded-full bg-white/15 border border-white/25 text-white text-sm font-semibold hover:bg-white/20 transition-colors"
            >
              Experience again
            </button>
          </div>
        </Caption>
      </Panel>

      <div
        ref={railRef}
        className="chapter-rail absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-3 pointer-events-none text-white/70"
      >
        {CHAPTERS.map((c, i) => (
          <div
            key={c.id}
            data-rail-item
            data-active={i === 0 ? "1" : "0"}
            className="flex items-center justify-end gap-2"
          >
            <span
              data-label
              className="text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 rounded bg-black/45"
            >
              {c.label}
            </span>
            <span className="rail-dot block w-1.5 h-1.5 rounded-full bg-current drop-shadow" />
          </div>
        ))}
      </div>

      <div
        ref={labelRef}
        className="absolute bottom-5 left-4 md:left-8 z-30 text-[11px] tracking-[0.2em] uppercase text-white/85 pointer-events-none px-3 py-1.5 rounded-full bg-black/50 border border-white/10"
      >
        01 / 08 — Pixel
      </div>

      <div className="absolute top-0 inset-x-0 z-30 h-[2px] bg-white/10">
        <div
          ref={progressRef}
          className="h-full bg-[#7eb0d0] origin-left"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </>
  );
}
