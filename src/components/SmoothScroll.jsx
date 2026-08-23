import { useEffect, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LenisContext } from "../hooks/useLenis";

gsap.registerPlugin(ScrollTrigger);

const SmoothScroll = ({ children }) => {
  const [lenis, setLenis] = useState(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    ScrollTrigger.config({
      ignoreMobileResize: true,
    });

    if (reduced) {
      ScrollTrigger.refresh();
      return undefined;
    }

    const instance = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
      syncTouch: false,
      autoRaf: false,
      anchors: false,
      infinite: false,
    });

    instance.on("scroll", ScrollTrigger.update);

    const onTick = (time) => {
      instance.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(500, 33);

    setLenis(instance);
    document.documentElement.classList.add("lenis", "lenis-smooth");

    let refreshTimer;
    const softRefresh = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        instance.resize();
        ScrollTrigger.refresh();
      }, 180);
    };

    const onLoad = () => softRefresh();
    window.addEventListener("resize", softRefresh);
    window.addEventListener("load", onLoad);
    document.fonts?.ready?.then(softRefresh);

    const t1 = setTimeout(softRefresh, 500);

    return () => {
      clearTimeout(refreshTimer);
      clearTimeout(t1);
      window.removeEventListener("resize", softRefresh);
      window.removeEventListener("load", onLoad);
      gsap.ticker.remove(onTick);
      instance.destroy();
      setLenis(null);
      document.documentElement.classList.remove("lenis", "lenis-smooth");
    };
  }, []);

  const scrollTo = (target, options = {}) => {
    if (!lenis) {
      const el =
        typeof target === "string" ? document.querySelector(target) : target;
      el?.scrollIntoView?.({ behavior: "smooth" });
      return;
    }
    lenis.scrollTo(target, {
      offset: -72,
      duration: 1.4,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      ...options,
    });
  };

  return (
    <LenisContext.Provider value={{ lenis, scrollTo }}>
      {children}
    </LenisContext.Provider>
  );
};

export default SmoothScroll;
