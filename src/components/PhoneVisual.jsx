/** CSS/SVG Pixel phone visual — bar or fold, tinted finishes */
export default function PhoneVisual({
  color = "#1c1c1e",
  img,
  fold = false,
  xl = false,
  className = "",
}) {
  if (img) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <img
          src={img}
          alt=""
          className="h-full w-full max-h-[420px] object-contain drop-shadow-xl"
        />
      </div>
    );
  }

  if (fold) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="relative flex gap-1.5 h-full max-h-[380px] aspect-[1.15/1] w-full max-w-[340px]">
          {/* Cover half */}
          <div
            className="relative w-[38%] h-full rounded-[1.4rem] border border-black/10 shadow-lg overflow-hidden"
            style={{ background: `linear-gradient(160deg, ${color}ee, ${color})` }}
          >
            <div className="absolute top-[12%] left-1/2 -translate-x-1/2 w-[70%] h-[11%] rounded-full bg-black/35 border border-white/15 flex items-center justify-center gap-[8%]">
              <span className="w-[22%] aspect-square rounded-full bg-black/55" />
              <span className="w-[18%] aspect-square rounded-full bg-black/55" />
              <span className="w-[14%] aspect-square rounded-full bg-black/45" />
            </div>
            <div className="absolute bottom-[22%] left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border border-white/25 opacity-70" />
          </div>
          {/* Inner half */}
          <div
            className="relative flex-1 h-full rounded-[1.4rem] border border-black/10 shadow-xl overflow-hidden"
            style={{ background: `linear-gradient(145deg, ${color}cc, ${color})` }}
          >
            <div className="absolute inset-y-[8%] left-1/2 w-px -translate-x-1/2 bg-black/20" />
            <div className="absolute inset-[10%] rounded-xl bg-black/15 border border-white/10" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div
        className={`relative h-full max-h-[420px] rounded-[2rem] border border-black/10 shadow-xl overflow-hidden ${
          xl ? "aspect-[9/19.2] w-[46%]" : "aspect-[9/19] w-[42%]"
        }`}
        style={{
          background: `linear-gradient(165deg, ${lighten(color, 18)}, ${color})`,
          minWidth: xl ? 120 : 110,
          maxWidth: xl ? 200 : 180,
        }}
      >
        <div className="absolute top-[11%] left-1/2 -translate-x-1/2 w-[72%] h-[12%] rounded-full bg-black/40 border border-white/20 flex items-center justify-center gap-[9%]">
          <span className="w-[20%] aspect-square rounded-full bg-black/60 border border-white/15" />
          <span className="w-[18%] aspect-square rounded-full bg-black/60 border border-white/15" />
          <span className="w-[14%] aspect-square rounded-full bg-black/50 border border-white/10" />
        </div>
        <div className="absolute top-[42%] left-1/2 -translate-x-1/2 w-6 h-6 rounded-full border border-white/30 opacity-80" />
        <div className="absolute right-0 top-[28%] w-[3px] h-10 rounded-l bg-black/25" />
        <div className="absolute left-0 top-[26%] w-[3px] h-7 rounded-r bg-black/20" />
        <div className="absolute left-0 top-[36%] w-[3px] h-10 rounded-r bg-black/20" />
      </div>
    </div>
  );
}

function lighten(hex, amount = 12) {
  const c = hex.replace("#", "");
  const num = parseInt(c.length === 3 ? c.split("").map((x) => x + x).join("") : c, 16);
  let r = (num >> 16) + amount;
  let g = ((num >> 8) & 0xff) + amount;
  let b = (num & 0xff) + amount;
  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
