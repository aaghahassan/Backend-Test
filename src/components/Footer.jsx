import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer
      className="border-t py-14"
      style={{
        background: "var(--bg-footer)",
        borderColor: "var(--border)",
        color: "var(--text)",
      }}
    >
      <div className="screen-max-width grid md:grid-cols-3 gap-10">
        <div>
          <p className="display text-xl font-semibold">Pixel</p>
          <p className="mt-3 text-sm max-w-sm leading-relaxed theme-muted">
            Fan demo for the Google Pixel lineup — phones, folds, chargers, and accessories. Not
            affiliated with Google LLC.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm theme-muted">
          <p
            className="text-[10px] uppercase tracking-[0.2em] mb-1"
            style={{ color: "var(--text-faint)" }}
          >
            Explore
          </p>
          <Link to="/" className="hover:opacity-100 opacity-80 transition-opacity" style={{ color: "var(--text)" }}>
            Pixel 10 Pro film
          </Link>
          <Link to="/phones" className="hover:opacity-100 opacity-80 transition-opacity" style={{ color: "var(--text)" }}>
            All phones
          </Link>
          <Link to="/accessories" className="hover:opacity-100 opacity-80 transition-opacity" style={{ color: "var(--text)" }}>
            Chargers & accessories
          </Link>
          <Link to="/3d" className="hover:opacity-100 opacity-80 transition-opacity" style={{ color: "var(--text)" }}>
            10 Pro 3D
          </Link>
          <Link to="/fold-3d" className="hover:opacity-100 opacity-80 transition-opacity" style={{ color: "var(--text)" }}>
            Fold 3D
          </Link>
        </div>
        <p
          className="text-xs tracking-wide md:self-end md:text-right"
          style={{ color: "var(--text-faint)" }}
        >
          © {new Date().getFullYear()} Pixel experience demo
        </p>
      </div>
    </footer>
  );
}
