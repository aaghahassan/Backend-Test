import { useEffect, useRef } from "react";
import { CHAPTERS, MEDIA, mediaWeight, localT, scrollState } from "./media";

/**
 * Pixel-only media stage — Made by Google video worlds.
 * No iPhone product stills / titanium frames.
 */
export default function MediaStage() {
  const rootRef = useRef(null);
  const layersRef = useRef([]);
  const stripRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let raf = 0;
    let lastP = -1;
    let lastChapter = -1;

    const syncVideo = (chapter) => {
      if (chapter === lastChapter) return;
      lastChapter = chapter;
      root.querySelectorAll("video[data-chapter]").forEach((v) => {
        const idx = Number(v.dataset.chapter);
        if (idx === chapter) {
          if (v.readyState < 2) v.load();
          v.play().catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;

      const p = scrollState.progress;
      const chapter = scrollState.chapter;
      if (Math.abs(p - lastP) < 0.00008 && chapter === lastChapter) return;
      lastP = p;

      syncVideo(chapter);

      layersRef.current.forEach((el, i) => {
        if (!el) return;
        const { start, end } = CHAPTERS[i];
        const w = mediaWeight(p, start, end);
        const t = localT(p, start, end);

        el.style.opacity = String(w);
        el.style.visibility = w > 0.01 ? "visible" : "hidden";
        el.style.zIndex = String(10 + Math.round(w * 20) + i);

        if (i === 6) {
          el.style.transform = "none";
        } else {
          el.style.transform = `scale(${1.02 + t * 0.05})`;
        }
      });

      if (stripRef.current) {
        const { start, end } = CHAPTERS[6];
        const t = localT(p, start, end);
        stripRef.current.style.transform = `translate3d(${-t * 42}%, 0, 0)`;
      }
    };

    raf = requestAnimationFrame(tick);
    root.querySelector('video[data-chapter="0"]')?.play().catch(() => {});

    return () => cancelAnimationFrame(raf);
  }, []);

  const setLayer = (el, i) => {
    layersRef.current[i] = el;
  };

  return (
    <div ref={rootRef} className="absolute inset-0 z-0 overflow-hidden bg-[#0f1a22]">
      {/* 0 Hero */}
      <div
        ref={(el) => setLayer(el, 0)}
        className="media-layer absolute inset-0"
        style={{ opacity: 1, visibility: "visible", zIndex: 12 }}
      >
        <video
          data-chapter="0"
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          loop
          preload="metadata"
          poster={MEDIA.heroPoster}
        >
          <source src={MEDIA.heroVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/25" />
      </div>

      {/* 1 Story */}
      <div ref={(el) => setLayer(el, 1)} className="media-layer absolute inset-0">
        <video
          data-chapter="1"
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          loop
          preload="none"
        >
          <source src={MEDIA.storyVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
      </div>

      {/* 2 Camera — full-bleed Pixel camera film only (no iPhone stills) */}
      <div ref={(el) => setLayer(el, 2)} className="media-layer absolute inset-0">
        <video
          data-chapter="2"
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          loop
          preload="none"
        >
          <source src={MEDIA.cameraVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
      </div>

      {/* 3 Film */}
      <div ref={(el) => setLayer(el, 3)} className="media-layer absolute inset-0">
        <video
          data-chapter="3"
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          loop
          preload="none"
        >
          <source src={MEDIA.filmVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/20 to-transparent" />
      </div>

      {/* 4 Tensor */}
      <div ref={(el) => setLayer(el, 4)} className="media-layer absolute inset-0">
        <video
          data-chapter="4"
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          loop
          preload="none"
        >
          <source src={MEDIA.tensorVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-l from-black/65 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-black/25" />
      </div>

      {/* 5 Gemini */}
      <div ref={(el) => setLayer(el, 5)} className="media-layer absolute inset-0">
        <video
          data-chapter="5"
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          loop
          preload="none"
        >
          <source src={MEDIA.geminiVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent" />
      </div>

      {/* 6 Finishes — full phone cutouts, no crop */}
      <div ref={(el) => setLayer(el, 6)} className="media-layer absolute inset-0 bg-[#e8eef2]">
        <div
          ref={stripRef}
          className="absolute inset-x-0 bottom-0 top-[18%] flex items-end gap-6 md:gap-8 pl-[8vw] md:pl-[36vw] pr-[12vw] pb-[7vh] will-change-transform"
        >
          {MEDIA.finishes.map((c) => (
            <figure
              key={c.name}
              className="relative h-full w-[58vw] md:w-[22vw] max-w-[320px] shrink-0 flex flex-col items-center"
            >
              <div className="flex-1 w-full min-h-0 flex items-center justify-center">
                <img
                  src={c.img}
                  alt={`Pixel 10 Pro in ${c.name}`}
                  className="max-h-full max-w-full w-auto h-auto object-contain"
                />
              </div>
              <figcaption className="mt-3 shrink-0 display text-xl text-[#0f1a22]">{c.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* 7 Close — Pixel film, not titanium iPhone still */}
      <div ref={(el) => setLayer(el, 7)} className="media-layer absolute inset-0">
        <video
          data-chapter="7"
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          loop
          preload="none"
        >
          <source src={MEDIA.heroVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/78" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40" />
      </div>
    </div>
  );
}
