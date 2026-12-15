import ChatWidget from "./components/chat/ChatWidget";
import { useCallback, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import gsap from "gsap";
import SmoothScroll from "./components/SmoothScroll";
import ScrollToTop from "./components/ScrollToTop";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import GoogleIntro from "./components/GoogleIntro";
import HomePage from "./pages/HomePage";
import PhonesPage from "./pages/PhonesPage";
import PhoneDetailPage from "./pages/PhoneDetailPage";
import AccessoriesPage from "./pages/AccessoriesPage";
import FilmPage from "./pages/FilmPage";
import Pixel3DPage from "./pages/Pixel3DPage";
import PixelFold3DPage from "./pages/PixelFold3DPage";
import { useLenis } from "./hooks/useLenis";

const INTRO_KEY = "pixel-intro-played";

function AppShell() {
  const { pathname } = useLocation();
  const is3d =
    pathname === "/3d" ||
    pathname === "/fold-3d" ||
    pathname === "/phones/pixel-10-pro/3d" ||
    pathname === "/phones/pixel-10-pro-xl-fold/3d";
  const { lenis } = useLenis() || {};

  const [introDone, setIntroDone] = useState(() => {
    try {
      return sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!introDone) {
      lenis?.stop?.();
      return undefined;
    }
    lenis?.start?.();
    return undefined;
  }, [introDone, lenis]);

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* ignore */
    }
    setIntroDone(true);
    const shell = document.querySelector("[data-site-shell]");
    if (shell) {
      gsap.fromTo(
        shell,
        { opacity: 0.6, scale: 1.04 },
        { opacity: 1, scale: 1, duration: 0.85, ease: "power3.out" }
      );
    }
    lenis?.start?.();
  }, [lenis]);

  return (
    <>
      {!introDone && <GoogleIntro onComplete={handleIntroComplete} />}
      <div
        data-site-shell
        className={`min-h-screen ${is3d ? "" : "theme-page"} ${!introDone ? "site-shell--intro" : ""}`}
        style={is3d ? { background: "var(--bg)" } : undefined}
      >
        <Navbar />
        <Routes>
          <Route path="/" element={<FilmPage />} />
          <Route path="/3d" element={<Pixel3DPage />} />
          <Route path="/fold-3d" element={<PixelFold3DPage />} />
          <Route path="/phones" element={<PhonesPage />} />
          <Route path="/phones/pixel-10-pro/film" element={<Navigate to="/" replace />} />
          <Route path="/phones/pixel-10-pro/3d" element={<Pixel3DPage />} />
          <Route path="/phones/pixel-10-pro-xl-fold/3d" element={<PixelFold3DPage />} />
          <Route path="/phones/:slug" element={<PhoneDetailPage />} />
          <Route path="/accessories" element={<AccessoriesPage />} />
          <Route path="/home" element={<HomePage />} />
        </Routes>
        {!is3d && <Footer />}
      </div>
      {introDone && <ChatWidget />}
    </>
  );
}

const App = () => (
  <SmoothScroll>
    <ScrollToTop />
    <AppShell />
  </SmoothScroll>
);

export default App;
