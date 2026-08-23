import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MediaStage from "./MediaStage";
import Chapters from "./Chapters";
import { chapterIndex, scrollState } from "./media";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    scrollState.progress = 0;
    scrollState.chapter = 0;

    const st = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        scrollState.progress = self.progress;
        scrollState.chapter = chapterIndex(self.progress);
      },
      onRefresh: (self) => {
        scrollState.progress = self.progress;
        scrollState.chapter = chapterIndex(self.progress);
      },
    });

    const refresh = () => ScrollTrigger.refresh();
    const t1 = setTimeout(refresh, 250);
    const t2 = setTimeout(refresh, 900);
    window.addEventListener("load", refresh);
    document.fonts?.ready?.then(refresh);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("load", refresh);
      st.kill();
    };
  }, []);

  return (
    <section id="experience" ref={trackRef} className="relative h-[650vh] bg-black">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-black">
        <MediaStage />
        <Chapters />
      </div>
    </section>
  );
}
