import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

const Intro = () => {
  const ref = useRef(null);

  useGSAP(() => {
    const lines = gsap.utils.toArray(".intro-line");
    gsap.fromTo(
      lines,
      { y: 70, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1.1,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 78%",
          end: "top 40%",
          toggleActions: "play none none reverse",
        },
      }
    );

    gsap.to(ref.current, {
      y: -40,
      ease: "none",
      scrollTrigger: {
        trigger: ref.current,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.8,
      },
    });
  }, []);

  return (
    <section id="intro" ref={ref} className="relative bg-mist py-24 md:py-36 will-change-transform">
      <div className="screen-max-width">
        <p className="intro-line text-[11px] uppercase tracking-[0.24em] text-steel mb-8">
          The proposition
        </p>
        <h2 className="intro-line display text-[clamp(2rem,6vw,4.75rem)] font-semibold text-ink max-w-5xl">
          A phone designed like a tool for makers — precise, quiet, and relentlessly capable.
        </h2>
        <p className="intro-line mt-10 max-w-xl text-slate text-lg md:text-xl leading-relaxed">
          Pixel 10 Pro brings together a professional camera system, on-device AI, and a calm
          material language. Scroll through the divisions that define it.
        </p>
      </div>
    </section>
  );
};

export default Intro;
