import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { GOOGLE_STORE_PHONES } from "../data/catalog";
import ThemeToggle from "./ThemeToggle";
import { useTheme } from "../context/ThemeContext";

const links = [
  { to: "/", label: "10 Pro Film", end: true },
  { to: "/3d", label: "10 Pro 3D" },
  { to: "/fold-3d", label: "Fold 3D" },
  { to: "/phones", label: "Phones" },
  { to: "/accessories", label: "Accessories" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { theme } = useTheme();
  const is3dPage =
    pathname === "/3d" || pathname === "/fold-3d" || pathname.endsWith("/3d");
  const immersive = pathname === "/" || is3dPage;
  // Film is always a dark hero; 3D light theme has a pale scene — use dark nav text there
  const onDarkHero = immersive && !scrolled && !(is3dPage && theme === "light");
  const fg = onDarkHero ? "#ffffff" : "var(--text)";
  const fgMuted = onDarkHero ? "rgba(255,255,255,0.5)" : "var(--text-faint)";
  const border = onDarkHero ? "rgba(255,255,255,0.2)" : "var(--border-strong)";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "py-3 backdrop-blur-xl border-b" : "py-5 bg-transparent border-b border-transparent"
      }`}
      style={
        scrolled
          ? {
              background: "var(--bg-nav-scrolled)",
              borderColor: "var(--border)",
            }
          : undefined
      }
    >
      <nav className="screen-max-width flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="display text-[1.3rem] font-bold tracking-tight" style={{ color: fg }}>
            Pixel
          </span>
          <span
            className="hidden sm:inline text-[11px] uppercase tracking-[0.18em]"
            style={{ color: fgMuted }}
          >
            by Google
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-7">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `text-[12px] transition-colors ${
                  isActive ? "opacity-100" : "opacity-55 hover:opacity-100"
                }`
              }
              style={{ color: fg }}
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <a
            href={GOOGLE_STORE_PHONES}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#29648e] text-white text-sm font-medium hover:bg-[#1f4f70] transition-colors"
          >
            Shop Pixel
          </a>
          <button
            type="button"
            className="md:hidden w-10 h-10 rounded-full border flex items-center justify-center"
            style={{ borderColor: border, color: fg }}
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative w-4 h-3 block">
              <span
                className={`absolute inset-x-0 h-px transition-all ${open ? "top-1.5 rotate-45" : "top-0"}`}
                style={{ background: fg }}
              />
              <span
                className={`absolute inset-x-0 top-1.5 h-px transition-opacity ${open ? "opacity-0" : "opacity-100"}`}
                style={{ background: fg }}
              />
              <span
                className={`absolute inset-x-0 h-px transition-all ${open ? "top-1.5 -rotate-45" : "top-3"}`}
                style={{ background: fg }}
              />
            </span>
          </button>
        </div>
      </nav>

      <div
        className={`md:hidden overflow-hidden transition-all ${
          open ? "max-h-72 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div
          className="screen-max-width pt-4 pb-6 flex flex-col gap-1 border-t mt-3"
          style={{ borderColor: onDarkHero ? "rgba(255,255,255,0.12)" : "var(--border)" }}
        >
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={() => setOpen(false)}
              className="text-left text-base py-2"
              style={{ color: fg }}
            >
              {l.label}
            </NavLink>
          ))}
        </div>
      </div>
    </header>
  );
}
