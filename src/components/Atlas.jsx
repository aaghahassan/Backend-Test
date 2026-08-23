import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  colorObsidianImg,
  colorPorcelainImg,
  colorJadeImg,
  colorMoonstoneImg,
} from "../utils";

const finishes = [
  {
    name: "Obsidian",
    region: "Midnight studio",
    img: colorObsidianImg,
    copy: "Deep graphite with a quiet sheen — made for night shoots and city glass.",
  },
  {
    name: "Porcelain",
    region: "Daylight atelier",
    img: colorPorcelainImg,
    copy: "Warm mineral white that softens under daylight and filmic portraits.",
  },
  {
    name: "Jade",
    region: "Coastal field",
    img: colorJadeImg,
    copy: "Muted green inspired by coastal stone — calm against Super Actua glass.",
  },
  {
    name: "Moonstone",
    region: "Silver line",
    img: colorMoonstoneImg,
    copy: "Cool silver-gray with a soft metallic edge for a modern Pro silhouette.",
  },
];

const Atlas = () => {
  const ref = useRef(null);

  useGSAP(() => {
    gsap.from(".atlas-item", {
      y: 70,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ref.current,
        start: "top 72%",
      },
    });
  }, []);

  return (
    <section id="pixel" ref={ref} className="relative bg-mist py-24 md:py-36">
      <div className="screen-max-width">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12 md:mb-16">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-steel mb-4">Finishes</p>
            <h2 className="display text-4xl md:text-6xl font-semibold text-ink max-w-xl">
              Colorways across the map.
            </h2>
          </div>
          <p className="text-slate max-w-sm leading-relaxed">
            Four finishes. Same Pro DNA. Pick the atmosphere that matches how you shoot.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
          {finishes.map((f) => (
            <article
              key={f.name}
              className="atlas-item group relative overflow-hidden rounded-[1.25rem] min-h-[320px] md:min-h-[420px]"
            >
              <img
                src={f.img}
                alt={f.name}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 md:p-9 text-mist">
                <p className="text-[11px] uppercase tracking-[0.2em] text-mist/55">{f.region}</p>
                <h3 className="display text-3xl md:text-4xl font-semibold mt-2">{f.name}</h3>
                <p className="mt-3 text-mist/75 max-w-sm text-sm md:text-base leading-relaxed">
                  {f.copy}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Atlas;
