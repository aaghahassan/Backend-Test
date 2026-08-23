import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * Zentry-style site entrance: color rings + Google G assemble, then wipe into the experience.
 */
export default function GoogleIntro({ onComplete }) {
  const rootRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("intro-lock");

    const finish = () => {
      document.documentElement.classList.remove("intro-lock");
      onCompleteRef.current?.();
    };

    if (reduced) {
      finish();
      return undefined;
    }

    const ctx = gsap.context(() => {
      const rings = root.querySelectorAll("[data-ring]");
      const pieces = root.querySelectorAll("[data-g-piece]");
      const mark = root.querySelector("[data-mark]");
      const word = root.querySelector("[data-word]");
      const veil = root.querySelector("[data-veil]");

      gsap.set(rings, { scale: 0, opacity: 1 });
      gsap.set(pieces, { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
      gsap.set([mark, word], { opacity: 0, y: 16 });
      gsap.set(veil, { opacity: 1 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: finish,
      });

      // Color rings burst (Zentry-style energy)
      tl.to(rings, {
        scale: 1,
        duration: 1.05,
        stagger: 0.08,
        ease: "expo.out",
      });

      // G pieces assemble
      tl.to(
        pieces,
        {
          scale: 1,
          opacity: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: "back.out(1.6)",
        },
        "-=0.55"
      );

      tl.to(mark, { opacity: 1, y: 0, duration: 0.45 }, "-=0.15");
      tl.to(word, { opacity: 1, y: 0, duration: 0.5 }, "-=0.25");

      // Soft hold + float
      tl.to(mark, { y: -6, duration: 0.55, ease: "sine.inOut" });
      tl.to(mark, { y: 0, duration: 0.45, ease: "sine.inOut" });

      // Exit: rings & logo scale past viewport, veil lifts — reveal site
      tl.to(
        rings,
        {
          scale: 4.2,
          opacity: 0,
          duration: 0.95,
          stagger: 0.04,
          ease: "power4.in",
        },
        "+=0.1"
      );
      tl.to(
        mark,
        {
          scale: 8,
          opacity: 0,
          duration: 0.85,
          ease: "power4.in",
        },
        "<0.05"
      );
      tl.to(
        word,
        {
          opacity: 0,
          y: -24,
          duration: 0.35,
          ease: "power2.in",
        },
        "<"
      );
      tl.to(
        veil,
        {
          opacity: 0,
          duration: 0.55,
          ease: "power2.out",
        },
        "-=0.35"
      );
    }, root);

    return () => {
      ctx.revert();
      document.documentElement.classList.remove("intro-lock");
    };
  }, []);

  return (
    <div ref={rootRef} className="google-intro" aria-hidden="true">
      <div className="google-intro__veil" data-veil>
        <div className="google-intro__ring google-intro__ring--blue" data-ring />
        <div className="google-intro__ring google-intro__ring--red" data-ring />
        <div className="google-intro__ring google-intro__ring--yellow" data-ring />
        <div className="google-intro__ring google-intro__ring--green" data-ring />

        <div className="google-intro__mark" data-mark>
          <svg
            className="google-intro__g"
            viewBox="0 0 48 48"
            width="88"
            height="88"
            aria-label="Google"
          >
            <path
              data-g-piece
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              data-g-piece
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              data-g-piece
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              data-g-piece
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>
        </div>

        <p className="google-intro__word" data-word>
          Pixel
        </p>
      </div>
    </div>
  );
}
