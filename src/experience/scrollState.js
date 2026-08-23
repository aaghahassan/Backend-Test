/** Shared mutable scroll state — read in R3F useFrame without React re-renders */
export const scrollState = {
  /** 0 → 1 across the full experience */
  progress: 0,
  /** eased progress for softer 3D follow */
  smooth: 0,
  /** active chapter index */
  chapter: 0,
  /** viewport width for responsive camera */
  width: typeof window !== "undefined" ? window.innerWidth : 1200,
};

export const CHAPTERS = [
  {
    id: "hero",
    label: "Pixel",
    range: [0, 0.14],
  },
  {
    id: "story",
    label: "Story",
    range: [0.14, 0.28],
  },
  {
    id: "camera",
    label: "Camera",
    range: [0.28, 0.44],
  },
  {
    id: "tensor",
    label: "Tensor",
    range: [0.44, 0.58],
  },
  {
    id: "gemini",
    label: "Gemini",
    range: [0.58, 0.72],
  },
  {
    id: "finishes",
    label: "Finishes",
    range: [0.72, 0.88],
  },
  {
    id: "close",
    label: "Pro",
    range: [0.88, 1],
  },
];

export function chapterIndex(p) {
  for (let i = CHAPTERS.length - 1; i >= 0; i -= 1) {
    if (p >= CHAPTERS[i].range[0]) return i;
  }
  return 0;
}

/** Local 0–1 progress inside a chapter range */
export function localProgress(p, [a, b]) {
  return Math.min(1, Math.max(0, (p - a) / (b - a)));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function lerpAngle(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

/** Piecewise keyframes: [[progress, value], ...] */
export function sample(keyframes, p) {
  if (p <= keyframes[0][0]) return keyframes[0][1];
  if (p >= keyframes[keyframes.length - 1][0]) {
    return keyframes[keyframes.length - 1][1];
  }
  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const [p0, v0] = keyframes[i];
    const [p1, v1] = keyframes[i + 1];
    if (p >= p0 && p <= p1) {
      const t = (p - p0) / (p1 - p0);
      const s = t * t * (3 - 2 * t); // smoothstep
      if (Array.isArray(v0)) {
        return v0.map((n, idx) => lerp(n, v1[idx], s));
      }
      return lerp(v0, v1, s);
    }
  }
  return keyframes[keyframes.length - 1][1];
}
