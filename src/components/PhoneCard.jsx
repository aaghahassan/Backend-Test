import { Link } from "react-router-dom";
import PhoneVisual from "./PhoneVisual";
import { formatPrice } from "../data/catalog";

export default function PhoneCard({ phone }) {
  const color = phone.colors[0];

  return (
    <Link
      to={`/phones/${phone.slug}`}
      className="group flex flex-col rounded-2xl theme-card shadow-sm overflow-hidden hover:shadow-md transition-shadow"
    >
      <div
        className="aspect-[4/5] flex items-center justify-center px-4 py-6"
        style={{
          background: `linear-gradient(165deg, ${color.hex}22, var(--bg-muted) 55%)`,
        }}
      >
        <PhoneVisual
          color={color.hex}
          img={color.img}
          fold={phone.fold}
          xl={phone.size?.includes("6.8") || phone.size?.includes("6.9")}
          className="h-full w-full"
        />
      </div>
      <div className="px-5 py-5 flex flex-col gap-2 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center justify-between gap-2">
          <h3
            className="display text-xl font-semibold group-hover:text-[#29648e] transition-colors"
            style={{ color: "var(--text)" }}
          >
            {phone.name}
          </h3>
          {phone.badge && (
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#29648e] bg-[#29648e]/10 px-2 py-1 rounded-full shrink-0">
              {phone.badge}
            </span>
          )}
        </div>
        <p className="text-sm line-clamp-2 theme-muted">{phone.tagline}</p>
        <p className="text-sm font-medium mt-1" style={{ color: "var(--text)" }}>
          {phone.priceNote} {formatPrice(phone.price)}
        </p>
      </div>
    </Link>
  );
}
