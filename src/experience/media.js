import {
  heroVideo,
  highlightFirstVideo,
  highlightSecondVideo,
  highlightThirdVideo,
  highlightFourthVideo,
  heroPosterImg,
  finishObsidianImg,
  finishPorcelainImg,
  finishJadeImg,
  finishMoonstoneImg,
} from "../utils";

/** Contiguous chapters — exclusive ownership (no overlapping text) */
export const CHAPTERS = [
  { id: "hero", label: "Pixel", start: 0, end: 0.125 },
  { id: "story", label: "Story", start: 0.125, end: 0.25 },
  { id: "camera", label: "Camera", start: 0.25, end: 0.4 },
  { id: "film", label: "Film", start: 0.4, end: 0.55 },
  { id: "tensor", label: "Tensor", start: 0.55, end: 0.675 },
  { id: "gemini", label: "Gemini", start: 0.675, end: 0.8 },
  { id: "finishes", label: "Finishes", start: 0.8, end: 0.9 },
  { id: "close", label: "Pro", start: 0.9, end: 1.001 },
];

/** Pixel-only media — Made by Google film. No iPhone product stills. */
export const MEDIA = {
  heroVideo,
  heroPoster: heroPosterImg,
  storyVideo: highlightFirstVideo,
  cameraVideo: highlightSecondVideo,
  filmVideo: highlightThirdVideo,
  tensorVideo: highlightFirstVideo,
  geminiVideo: highlightFourthVideo,
  finishes: [
    { name: "Obsidian", tone: "#1c1c1e", img: finishObsidianImg },
    { name: "Porcelain", tone: "#e8e4dc", img: finishPorcelainImg },
    { name: "Jade", tone: "#4a6b5e", img: finishJadeImg },
    { name: "Moonstone", tone: "#8a939c", img: finishMoonstoneImg },
  ],
};

export const scrollState = {
  progress: 0,
  chapter: 0,
};

export function chapterIndex(p) {
  for (let i = CHAPTERS.length - 1; i >= 0; i -= 1) {
    if (p >= CHAPTERS[i].start) return i;
  }
  return 0;
}

/** Media can soft-blend; keep short so only one world dominates */
export function mediaWeight(p, start, end) {
  const isLast = end > 1;
  const fade = 0.02;
  if (p < start - fade) return 0;
  if (!isLast && p >= end + fade) return 0;
  if (isLast && p > 1) return 0;
  if (p < start) return (p - (start - fade)) / fade;
  if (!isLast && p >= end) return 1 - (p - end) / fade;
  return 1;
}

export function localT(p, start, end) {
  const span = Math.max(Math.min(end, 1) - start, 0.001);
  return Math.min(1, Math.max(0, (p - start) / span));
}
