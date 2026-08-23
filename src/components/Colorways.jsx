import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  colorObsidianImg,
  colorPorcelainImg,
  colorJadeImg,
  colorMoonstoneImg,
} from "../utils";

const swatches = [
  { name: "Obsidian", img: colorObsidianImg, hex: "#2E2E2E" },
  { name: "Porcelain", img: colorPorcelainImg, hex: "#E8E4DC" },
  { name: "Jade", img: colorJadeImg, hex: "#5A7A6E" },
  { name: "Moonstone", img: colorMoonstoneImg, hex: "#A8B0B8" },
];

const Colorways = () => {
  useGSAP(() => {
    gsap.to("#color-title", {
      opacity: 1,
      y: 0,
      scrollTrigger: { trigger: "#color-title", start: "top 85%" },
    });
  }, []);

  return (
    <section className="common-padding bg-zinc">
      <div className="screen-max-width">
        <p className="text-blue text-sm tracking-widest uppercase mb-3">Finishes</p>
        <h2 id="color-title" className="section-heading !opacity-0 !translate-y-10">
          Four finishes. One presence.
        </h2>
        <p className="mt-4 text-gray max-w-2xl text-lg">
          Matte, fingerprint-resistant colorways designed to look calm in the hand —
          from deep Obsidian to luminous Porcelain.
        </p>

        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {swatches.map((s) => (
            <figure key={s.name} className="group">
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-black">
                <img
                  src={s.img}
                  alt={`Pixel 10 Pro ${s.name}`}
                  className="w-full aspect-[5/6] object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <figcaption className="mt-4 flex items-center gap-3">
                <span
                  className="inline-block w-4 h-4 rounded-full border border-white/30"
                  style={{ backgroundColor: s.hex }}
                />
                <span className="text-sm tracking-wide">{s.name}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Colorways;
