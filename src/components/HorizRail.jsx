import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { hightlightsSlides } from "../constants";

const HorizRail = () => {
  const wrapRef = useRef(null);
  const trackRef = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const track = trackRef.current;
      const wrap = wrapRef.current;
      if (!track || !wrap) return;

      const getX = () => {
        const overflow = track.scrollWidth - window.innerWidth;
        return overflow > 0 ? -overflow : 0;
      };

      const tween = gsap.to(track, {
        x: getX,
        ease: "none",
        scrollTrigger: {
          trigger: wrap,
          start: "top top",
          end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, window.innerHeight)}`,
          pin: true,
          scrub: 0.45,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          fastScrollEnd: true,
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  useGSAP(() => {
    const videos = trackRef.current?.querySelectorAll("video");
    if (!videos?.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { root: null, threshold: 0.35 }
    );

    videos.forEach((v) => {
      v.pause();
      io.observe(v);
    });

    return () => io.disconnect();
  }, []);

  return (
    <section id="phones" ref={wrapRef} className="relative bg-ink text-mist overflow-hidden">
      <div className="screen-max-width pt-20 md:pt-28 pb-8 md:pb-10 relative z-10">
        <p className="text-[11px] uppercase tracking-[0.24em] text-steel mb-4">Highlights</p>
        <h2 className="display text-4xl md:text-6xl font-semibold max-w-2xl">
          Motion in chapters.
        </h2>
        <p className="mt-4 text-mist/55 max-w-md text-sm md:text-base md:hidden">
          Swipe sideways to explore.
        </p>
      </div>

      <div
        ref={trackRef}
        data-lenis-prevent
        className="flex gap-5 md:gap-8 px-5 md:px-10 pb-20 md:pb-28 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none will-change-transform"
        style={{ scrollbarWidth: "none" }}
      >
        {hightlightsSlides.map((slide) => (
          <article
            key={slide.id}
            className="video-carousel_container snap-center relative rounded-[1.5rem] overflow-hidden border border-white/10 bg-[#152530] shrink-0"
          >
            <video
              className="absolute inset-0 h-full w-full object-cover"
              muted
              playsInline
              loop
              preload="metadata"
            >
              <source src={slide.video} type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
              <span className="text-[11px] tracking-[0.2em] text-mist/50">0{slide.id}</span>
              {slide.textLists.map((text) => (
                <p key={text} className="display text-2xl md:text-3xl font-semibold mt-1">
                  {text}
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default HorizRail;
