import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { mountPixel3D } from "../pixel3d/experience";
import { useLenis } from "../hooks/useLenis";
import { useTheme } from "../context/ThemeContext";
import "../pixel3d/pixel3d.css";

export default function Pixel3DPage() {
  const rootRef = useRef(null);
  const apiRef = useRef(null);
  const { lenis } = useLenis() || {};
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  const { theme } = useTheme();
  const [searchParams] = useSearchParams();
  const focusParam = searchParams.get("focus");

  useEffect(() => {
    if (!rootRef.current) return undefined;

    let cancelled = false;
    let api = null;
    let poll = null;
    let fallback = null;

    const mount = () => {
      if (cancelled || api || !rootRef.current) return;
      document.body.dataset.pixel3d = "1";
      api = mountPixel3D(rootRef.current, {
        lenis: lenisRef.current || undefined,
        minLoaderMs: 2000,
      });
      apiRef.current = api;
      api.setTheme?.(theme);
    };

    if (lenisRef.current) {
      mount();
    } else {
      poll = window.setInterval(() => {
        if (lenisRef.current) {
          window.clearInterval(poll);
          window.clearTimeout(fallback);
          mount();
        }
      }, 16);
      fallback = window.setTimeout(() => {
        window.clearInterval(poll);
        mount();
      }, 150);
    }

    return () => {
      cancelled = true;
      if (poll) window.clearInterval(poll);
      if (fallback) window.clearTimeout(fallback);
      if (api) {
        api.destroy();
        apiRef.current = null;
        delete document.body.dataset.pixel3d;
      }
    };
    // Mount once; theme updates handled separately
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    apiRef.current?.setTheme?.(theme);
  }, [theme]);

  // Deep link from the AI assistant: /3d?focus=camTele  (or ?focus=pixel-10-pro:camTele)
  useEffect(() => {
    if (!focusParam) return undefined;
    const partId = focusParam.includes(":") ? focusParam.split(":").pop() : focusParam;
    let cancelled = false;
    const timer = window.setInterval(() => {
      const api = apiRef.current;
      if (!api) return;
      window.clearInterval(timer);
      api.ready.then(() => {
        if (!cancelled) api.focusPart(partId);
      });
    }, 50);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [focusParam]);

  return (
    <div className="pixel3d-root" ref={rootRef} data-scene-theme={theme}>
      <div id="loader">
        <div className="loader-inner">
          <div className="loader-g">G</div>
          <p>Building Pixel 10 Pro</p>
          <div className="loader-bar">
            <span />
          </div>
        </div>
      </div>

      <canvas id="scene" />
      <div id="label-layer" />
      <div className="grain" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">G</span>
          <span>Pixel 10 Pro · Inside</span>
        </div>
        <div className="colorways" role="group" aria-label="Colorways">
          <button className="swatch active" data-color="obsidian" title="Obsidian" aria-label="Obsidian" type="button" />
          <button className="swatch" data-color="moonstone" title="Moonstone" aria-label="Moonstone" type="button" />
          <button className="swatch" data-color="jade" title="Jade" aria-label="Jade" type="button" />
          <button className="swatch" data-color="porcelain" title="Porcelain" aria-label="Porcelain" type="button" />
        </div>
      </header>

      <div className="progress-track" aria-hidden="true">
        <span id="progress-fill" />
      </div>

      <div className="scroll-hint" id="scroll-hint">
        <span className="hidden sm:inline">Drag to spin · Click a part · Scroll to open</span>
        <span className="sm:hidden">Drag to spin · 2-finger scroll to open</span>
        <div className="mouse">
          <i />
        </div>
      </div>

      <input
        className="explode-slider"
        id="explode-slider"
        type="range"
        min="0"
        max="100"
        defaultValue="0"
        aria-label="Open phone"
      />

      <aside className="inspect" id="inspect" hidden>
        <button className="inspect-close" id="inspect-close" type="button">
          Back
        </button>
        <p className="inspect-kicker" id="inspect-kicker" />
        <h2 id="inspect-title" />
        <p className="inspect-body" id="inspect-body" />
        <ul className="spec-pills" id="inspect-specs" />
      </aside>

      <main id="scroll-root" aria-hidden="true">
        <section className="chapter" />
        <section className="chapter" />
        <section className="chapter" />
        <section className="chapter chapter-tall" />
        <section className="chapter" />
        <section className="chapter" />
      </main>
    </div>
  );
}
