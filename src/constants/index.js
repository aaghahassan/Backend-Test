import {
  highlightFirstVideo,
  highlightFourthVideo,
  highlightSecondVideo,
  highlightThirdVideo,
  obsidianImg,
  porcelainImg,
  jadeImg,
  moonstoneImg,
} from "../utils";

export const navLists = [
  { label: "Discover", href: "#intro" },
  { label: "Highlights", href: "#phones" },
  { label: "Explore", href: "#explore" },
  { label: "Finishes", href: "#pixel" },
];

export const pillars = [
  {
    id: 1,
    number: "01",
    tag: "Imaging",
    title: "Pro camera",
    body: "A calibrated triple system with Night Sight, 100× Super Res Zoom, and Video Boost for cinematic motion.",
  },
  {
    id: 2,
    number: "02",
    tag: "Intelligence",
    title: "Tensor G5",
    body: "On-device AI that powers photography, call clarity, and responsive Gemini — without shouting about it.",
  },
  {
    id: 3,
    number: "03",
    tag: "Assistant",
    title: "Gemini built in",
    body: "Ask, draft, plan, and create from the lock screen to the camera roll — help that stays in your pocket.",
  },
  {
    id: 4,
    number: "04",
    tag: "Material",
    title: "Actua design",
    body: "Super Actua display, refined camera bar, and finishes that feel architectural rather than decorative.",
  },
];

export const hightlightsSlides = [
  {
    id: 1,
    textLists: ["Meet Tensor G5.", "Built for Gemini."],
    video: highlightFirstVideo,
    videoDuration: 4,
  },
  {
    id: 2,
    textLists: ["Pro camera system.", "50 MP. 100x zoom."],
    video: highlightSecondVideo,
    videoDuration: 4,
  },
  {
    id: 3,
    textLists: ["Video Boost.", "Cinematic. Super steady."],
    video: highlightThirdVideo,
    videoDuration: 4,
  },
  {
    id: 4,
    textLists: ["Gemini. Built in.", "Ask anything."],
    video: highlightFourthVideo,
    videoDuration: 4,
  },
];

export const models = [
  {
    id: 1,
    title: "Pixel 10 Pro in Obsidian",
    color: ["#2E2E2E", "#4a4a4a", "#0d0d0d"],
    img: obsidianImg,
  },
  {
    id: 2,
    title: "Pixel 10 Pro in Porcelain",
    color: ["#E8E4DC", "#ffffff", "#C9C5BC"],
    img: porcelainImg,
  },
  {
    id: 3,
    title: "Pixel 10 Pro in Jade",
    color: ["#5A7A6E", "#7a9a8c", "#2f423a"],
    img: jadeImg,
  },
  {
    id: 4,
    title: "Pixel 10 Pro in Moonstone",
    color: ["#A8B0B8", "#c5ccd3", "#6f767e"],
    img: moonstoneImg,
  },
];

export const sizes = [
  { label: '6.3"', value: "small" },
  { label: '6.8"', value: "large" },
];

export const footerLinks = [
  "Privacy Policy",
  "Terms of Use",
  "Sales Policy",
  "Legal",
  "Site Map",
];
