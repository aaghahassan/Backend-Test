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
  const isFilm = pathname === "/";
  const isCatalogHero =
    pathname === "/phones" ||
    pathname === "/accessories" ||
    pathname.startsWith("/phones/");
  // Film, catalog heroes, and dark 3D scenes need light nav text until scroll / menu open
  const onDarkHero =
    !scrolled &&
    !open &&
    (isFilm ||
      isCatalogHero ||
      (is3dPage && theme !== "light"));
  const menuOpen = open;
  const solidBar = scrolled || menuOpen;

  const fg = menuOpen || onDarkHero ? "#ffffff" : "var(--text)";
  const border = menuOpen || onDarkHero ? "rgba(255,255,255,0.22)" : "var(--border-strong)";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      {/* Dim page content behind open mobile menu */}
      <button
        type="button"
        aria-label="Close menu"
        className={`md:hidden fixed inset-0 z-[60] bg-black/55 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setOpen(false)}
      />

      <header
        className={`fixed top-0 inset-x-0 z-[70] transition-all duration-300 ${
          solidBar || menuOpen ? "py-3 border-b" : "py-5 bg-transparent border-b border-transparent"
        }`}
        style={
          menuOpen
            ? {
                background: "#0b1016",
                borderColor: "rgba(255,255,255,0.08)",
              }
            : solidBar
              ? {
                  background:
                    theme === "light"
                      ? "rgba(248, 250, 252, 0.96)"
                      : "rgba(10, 14, 18, 0.94)",
                  borderColor:
                    theme === "light" ? "rgba(15, 26, 34, 0.1)" : "rgba(255,255,255,0.1)",
                  backdropFilter: "blur(16px)",
                }
              : undefined
        }
      >
        <nav className="screen-max-width flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <span className="display text-[1.3rem] font-bold tracking-tight" style={{ color: fg }}>
              Pixel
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
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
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

        {/* Mobile slide-down panel — solid dark, same on every phone */}
        <div
          className={`md:hidden overflow-hidden transition-[max-height,opacity] duration-300 ease-out ${
            open ? "max-h-[min(70vh,420px)] opacity-100" : "max-h-0 opacity-0 pointer-events-none"
          }`}
        >
          <div className="screen-max-width pt-2 pb-6 flex flex-col">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `text-left text-[16px] font-medium py-3.5 border-b border-white/[0.06] last:border-0 ${
                    isActive ? "text-white" : "text-white/85"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        </div>
      </header>
    </>
  );
}
