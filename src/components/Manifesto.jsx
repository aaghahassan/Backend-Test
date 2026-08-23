import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { camNightImg, camZoomImg, geminiPanelImg, chipImg } from "../utils";

const specs = [
  { label: "Chip", value: "Google Tensor G5" },
  { label: "Display", value: "Super Actua LTPO OLED" },
  { label: "Zoom", value: "Up to 100× Super Res" },
  { label: "AI", value: "Gemini built in" },
  { label: "Video", value: "Video Boost + Audio Magic Eraser" },
  { label: "Sizes", value: '6.3″ Pro · 6.8″ Pro XL' },
];

const Manifesto = () => {
  const ref = useRef(null);

  useGSAP(() => {
    gsap.from(".manifest-block", {
      y: 50,
      opacity: 0,
      duration: 0.85,
      stagger: 0.12,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ref.current,
        start: "top 75%",
      },
    });
  }, []);

  return (
    <section id="support" ref={ref} className="relative atmosphere-dark text-mist py-24 md:py-36">
      <div className="screen-max-width">
        <div className="manifest-block max-w-3xl mb-14 md:mb-20">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#7eb0d0] mb-4">Capability</p>
          <h2 className="display text-4xl md:text-6xl font-semibold">
            Built for the shot you almost missed.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 mb-16 md:mb-24">
          <figure className="manifest-block lg:col-span-7 relative overflow-hidden rounded-[1.25rem] min-h-[280px] md:min-h-[420px]">
            <img src={camNightImg} alt="Night sight" className="absolute inset-0 h-full w-full object-cover" />
            <figcaption className="absolute bottom-0 inset-x-0 p-6 md:p-8 bg-gradient-to-t from-ink/90 to-transparent">
              <p className="display text-2xl md:text-3xl font-semibold">Night Sight</p>
              <p className="text-mist/65 mt-2 max-w-md text-sm md:text-base">
                Low light, high fidelity — stills that hold detail where other phones give up.
              </p>
            </figcaption>
          </figure>
          <div className="lg:col-span-5 flex flex-col gap-4 md:gap-5">
            <figure className="manifest-block relative overflow-hidden rounded-[1.25rem] flex-1 min-h-[200px]">
              <img src={camZoomImg} alt="Zoom" className="absolute inset-0 h-full w-full object-cover" />
              <figcaption className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-ink/90 to-transparent">
                <p className="display text-xl font-semibold">100× Zoom</p>
              </figcaption>
            </figure>
            <figure className="manifest-block relative overflow-hidden rounded-[1.25rem] flex-1 min-h-[200px]">
              <img src={geminiPanelImg} alt="Gemini" className="absolute inset-0 h-full w-full object-cover" />
              <figcaption className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-ink/90 to-transparent">
                <p className="display text-xl font-semibold">Gemini on device</p>
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="manifest-block grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] gap-10 md:gap-16 items-center">
          <div>
            <h3 className="display text-3xl md:text-4xl font-semibold mb-8">At a glance</h3>
            <dl className="space-y-0 divide-y divide-white/10 border-y border-white/10">
              {specs.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 py-4"
                >
                  <dt className="text-[12px] uppercase tracking-[0.16em] text-mist/45">{row.label}</dt>
                  <dd className="text-base md:text-lg text-mist">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative overflow-hidden rounded-[1.25rem] aspect-[4/5] md:aspect-auto md:min-h-[420px]">
            <img src={chipImg} alt="Tensor G5" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
            <p className="absolute bottom-6 left-6 right-6 display text-2xl font-semibold">
              Tensor G5
            </p>
          </div>
        </div>

        <div className="manifest-block mt-20 md:mt-28 text-center">
          <p className="display text-3xl md:text-5xl font-semibold max-w-3xl mx-auto">
            From $999. Pro XL from $1,199.
          </p>
          <a href="#top" className="btn mt-8 bg-mist text-ink hover:bg-white">
            Back to top
          </a>
        </div>
      </div>
    </section>
  );
};

export default Manifesto;
