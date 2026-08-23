import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { heroVideo, heroPosterImg } from "../utils";
import { useLenis } from "../hooks/useLenis";

const Hero = () => {
  const { scrollTo } = useLenis() || {};

  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(".hero-brand", { y: 72, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 })
      .fromTo(".hero-line", { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85 }, "-=0.55")
      .fromTo(".hero-cta", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75 }, "-=0.4")
      .fromTo(".hero-scroll", { opacity: 0 }, { opacity: 1, duration: 0.65 }, "-=0.25");

    gsap.to(".hero-media", {
      scale: 1.12,
      yPercent: 8,
      ease: "none",
      scrollTrigger: {
        trigger: "#top",
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
      },
    });

    gsap.to(".hero-content", {
      yPercent: 18,
      opacity: 0.15,
      ease: "none",
      scrollTrigger: {
        trigger: "#top",
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
      },
    });
  }, []);

  const go = (e, href) => {
    e.preventDefault();
    scrollTo?.(href);
  };

  return (
    <section
      id="top"
      className="relative h-[100svh] w-full overflow-hidden atmosphere grain flex flex-col"
    >
      <div className="absolute inset-0">
        <video
          className="hero-media absolute inset-0 h-full w-full object-cover opacity-40 scale-105 will-change-transform"
          autoPlay
          muted
          playsInline
          loop
          poster={heroPosterImg}
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-mist via-mist/75 to-mist/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-mist via-transparent to-mist/50" />
      </div>

      <div className="hero-content relative z-10 flex-1 screen-max-width flex flex-col justify-center pt-20 pb-24 will-change-transform">
        <p className="hero-line text-[11px] md:text-xs uppercase tracking-[0.28em] text-steel mb-4 md:mb-5">
          Google Pixel
        </p>
        <h1 className="hero-brand display text-[14vw] sm:text-[12vw] md:text-[9vw] lg:text-[7.5rem] font-bold text-ink leading-[0.92] max-w-[11ch]">
          Pixel 10 Pro
        </h1>
        <p className="hero-line mt-5 md:mt-6 max-w-md text-base md:text-lg text-slate leading-relaxed">
          Pro camera. Tensor intelligence. Gemini built in — crafted for the way you see the world.
        </p>
        <div className="hero-cta mt-7 flex flex-wrap items-center gap-3">
          <a href="#pillars" className="btn" onClick={(e) => go(e, "#pillars")}>
            Discover
          </a>
          <a href="#explore" className="btn-ghost" onClick={(e) => go(e, "#explore")}>
            Take a closer look
          </a>
        </div>
      </div>

      <a
        href="#intro"
        onClick={(e) => go(e, "#intro")}
        className="hero-scroll absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-slate"
      >
        <span>Scroll to discover</span>
        <span className="scroll-hint w-px h-7 bg-steel/60" />
      </a>
    </section>
  );
};

export default Hero;
