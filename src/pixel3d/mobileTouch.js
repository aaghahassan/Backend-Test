import * as THREE from "three";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Mobile: 1-finger drag orbits the model; 2-finger vertical swipe scrolls
 * the explode/unfold timeline (Lenis / native scroll).
 */
export function bindMobileOrbitScroll(canvas, controls, { getLenis } = {}) {
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.touches.ONE = THREE.TOUCH.ROTATE;
  // Keep TWO defined so OrbitControls doesn't error; we intercept 2-finger ourselves
  controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
  canvas.style.touchAction = "none";
  canvas.style.userSelect = "none";
  canvas.style.webkitUserSelect = "none";

  let twoFinger = null;
  const SCROLL_GAIN = 2.15;

  const midY = (touches) => (touches[0].clientY + touches[1].clientY) * 0.5;

  const onTouchStart = (event) => {
    if (event.touches.length >= 2) {
      controls.enabled = false;
      twoFinger = { y: midY(event.touches) };
    }
  };

  const onTouchMove = (event) => {
    if (event.touches.length < 2 || !twoFinger) return;
    event.preventDefault();
    event.stopPropagation();

    const y = midY(event.touches);
    const dy = twoFinger.y - y;
    twoFinger.y = y;
    if (Math.abs(dy) < 0.15) return;

    const delta = dy * SCROLL_GAIN;
    const lenis = typeof getLenis === "function" ? getLenis() : null;
    if (lenis?.scrollTo) {
      const next = Math.max(0, (lenis.scroll ?? window.scrollY) + delta);
      lenis.scrollTo(next, { immediate: true });
    } else {
      window.scrollBy(0, delta);
    }
    ScrollTrigger.update();
  };

  const endTwoFinger = (event) => {
    if (event.touches.length >= 2) {
      twoFinger = { y: midY(event.touches) };
      return;
    }
    twoFinger = null;
    controls.enabled = true;
  };

  canvas.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
  canvas.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
  canvas.addEventListener("touchend", endTwoFinger, { passive: true, capture: true });
  canvas.addEventListener("touchcancel", endTwoFinger, { passive: true, capture: true });

  return () => {
    canvas.removeEventListener("touchstart", onTouchStart, true);
    canvas.removeEventListener("touchmove", onTouchMove, true);
    canvas.removeEventListener("touchend", endTwoFinger, true);
    canvas.removeEventListener("touchcancel", endTwoFinger, true);
    controls.enabled = true;
  };
}
