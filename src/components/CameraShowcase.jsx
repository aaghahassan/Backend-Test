import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  camNightImg,
  camZoomImg,
  camVideoImg,
  camPortraitImg,
} from "../utils";

const cards = [
  {
    img: camNightImg,
    title: "Night Sight",
    copy: "Bright, natural low-light photos — no harsh flash.",
  },
  {
    img: camZoomImg,
    title: "Pro Zoom to 100x",
    copy: "Tensor G5 + telephoto detail that holds up far away.",
  },
  {
    img: camVideoImg,
    title: "Video Boost",
    copy: "Stabilized, cinematic clips up to 8K on Pixel 10 Pro.",
  },
  {
    img: camPortraitImg,
    title: "50 MP portraits",
    copy: "Skin tones and depth that feel intentional, not filtered.",
  },
];

const CameraShowcase = () => {
  useGSAP(() => {
    gsap.to("#camera-title", {
      opacity: 1,
      y: 0,
      duration: 1,
      scrollTrigger: { trigger: "#camera-title", start: "top 85%" },
    });
    gsap.utils.toArray(".cam-card").forEach((el, i) => {
      gsap.from(el, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        delay: i * 0.08,
        scrollTrigger: { trigger: el, start: "top 90%" },
      });
    });
  }, []);

  return (
    <section className="common-padding bg-black">
      <div className="screen-max-width">
        <p className="text-blue text-sm tracking-widest uppercase mb-3">Camera</p>
        <h2
          id="camera-title"
          className="section-heading !opacity-0 !translate-y-10 text-white"
        >
          The Pixel Pro camera.
          <br />
          Next-level everything.
        </h2>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-5">
          {cards.map((card) => (
            <article
              key={card.title}
              className="cam-card group relative overflow-hidden rounded-3xl border border-white/10 bg-zinc"
            >
              <img
                src={card.img}
                alt={card.title}
                className="w-full h-[42vh] object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6 md:p-8">
                <h3 className="text-2xl md:text-3xl font-semibold">{card.title}</h3>
                <p className="mt-2 text-gray max-w-md text-sm md:text-base">{card.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CameraShowcase;
