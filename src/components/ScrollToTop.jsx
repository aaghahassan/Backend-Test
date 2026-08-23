import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLenis } from "../hooks/useLenis";

/** Scroll to top on route change (Lenis-aware) */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  const ctx = useLenis();

  useEffect(() => {
    if (ctx?.lenis) ctx.lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname, ctx]);

  return null;
}
