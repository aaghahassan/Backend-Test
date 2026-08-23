import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { geminiPanelImg, life1Img, life2Img } from "../utils";

const GeminiSection = () => {
  useGSAP(() => {
    gsap.to("#gemini-title", {
      opacity: 1,
      y: 0,
      scrollTrigger: { trigger: "#gemini-title", start: "top 85%" },
    });
  }, []);

  return (
    <section className="common-padding bg-black">
      <div className="screen-max-width">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-blue text-sm tracking-widest uppercase mb-3">Gemini</p>
            <h2
              id="gemini-title"
              className="section-heading !opacity-0 !translate-y-10 !mb-6"
            >
              AI that lives on your Pixel.
            </h2>
            <p className="text-gray text-lg leading-relaxed max-w-lg">
              Gemini is built in — help write, plan, create, and get things done with
              context from your apps. On Pixel 10 Pro, Tensor G5 keeps intelligence
              fast, private, and ready offline when you need it.
            </p>
            <ul className="mt-8 space-y-3 text-sm md:text-base text-white/80">
              <li className="flex gap-3"><span className="text-blue">▸</span> Gemini Live conversations</li>
              <li className="flex gap-3"><span className="text-blue">▸</span> Camera Coach & creative edits</li>
              <li className="flex gap-3"><span className="text-blue">▸</span> On-device + cloud hybrid AI</li>
            </ul>
          </div>
          <div className="overflow-hidden rounded-3xl border border-white/10">
            <img
              src={geminiPanelImg}
              alt="Gemini on Pixel"
              className="w-full h-[48vh] object-cover"
            />
          </div>
        </div>

        <div className="mt-10 grid md:grid-cols-2 gap-5">
          <img
            src={life1Img}
            alt="Pixel lifestyle"
            className="w-full h-[36vh] object-cover rounded-3xl border border-white/10"
          />
          <img
            src={life2Img}
            alt="Pixel in hand"
            className="w-full h-[36vh] object-cover rounded-3xl border border-white/10"
          />
        </div>
      </div>
    </section>
  );
};

export default GeminiSection;
