import Experience from "../experience/Experience";
import ProductSite from "../components/ProductSite";
import { Link } from "react-router-dom";

/** Immersive Pixel 10 Pro film + feature deep-dive */
export default function FilmPage() {
  return (
    <div className="bg-black text-white">
      <div className="fixed top-20 right-4 md:right-8 z-[60] flex gap-2">
        <Link
          to="/phones"
          className="inline-flex px-4 py-2 rounded-full bg-black/50 border border-white/15 text-xs text-white/80 hover:text-white backdrop-blur-md"
        >
          Phones →
        </Link>
      </div>
      <Experience />
      <ProductSite />
    </div>
  );
}
