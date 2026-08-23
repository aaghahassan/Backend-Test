import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { pillars } from "../constants";

const Pillars = () => {
  const ref = useRef(null);

  useGSAP(() => {
    const cards = gsap.utils.toArray(".pillar-card");

    cards.forEach((card, i) => {
      gsap.fromTo(
        card,
        { y: 90, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          delay: i * 0.05,
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            end: "top 55%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  }, []);

  return (
    <section id="pillars" ref={ref} className="relative bg-mist pb-24 md:pb-36">
      <div className="screen-max-width">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12 md:mb-16">
          <h2 className="display text-4xl md:text-6xl font-semibold text-ink max-w-lg">
            Four divisions. One phone.
          </h2>
          <p className="text-slate max-w-sm text-sm md:text-base leading-relaxed">
            Each layer of Pixel 10 Pro is engineered to disappear into daily life — until you need
            more.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          {pillars.map((item) => (
            <article
              key={item.id}
              className="pillar-card group relative overflow-hidden rounded-[1.25rem] md:rounded-[1.5rem] bg-white border border-ink/5 min-h-[280px] md:min-h-[340px] p-7 md:p-10 flex flex-col justify-between transition-colors duration-500 hover:bg-steel hover:border-steel will-change-transform"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="text-[12px] tracking-[0.2em] text-steel group-hover:text-mist/70 transition-colors">
                  {item.number}
                </span>
                <span className="text-[11px] uppercase tracking-[0.18em] text-slate-soft group-hover:text-mist/60 transition-colors">
                  {item.tag}
                </span>
              </div>
              <div>
                <h3 className="display text-3xl md:text-4xl font-semibold text-ink group-hover:text-mist transition-colors">
                  {item.title}
                </h3>
                <p className="mt-4 text-slate max-w-md leading-relaxed group-hover:text-mist/80 transition-colors">
                  {item.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pillars;
