// =====================================================================
// SEED DATA - review before publishing!
//  * Specs below are a DRAFT from general knowledge. Verify every value against
//    Google's official product pages and fix anything that is off.
//  * Prices are null on purpose. Add only prices you can source.
//  * `route`      -> the real frontend route of each phone's 3D page.
//  * `mesh_name`  -> the EXACT object/mesh name in your Three.js scene.
//  * `explode_stage` (0..1) and `camera_target` are placeholders. Tune them to
//    match your GSAP scroll timeline and camera positions.
// =====================================================================

export interface SeedPhone {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  release_date: string | null;
  route: string;
  source_url: string;
  specs: Record<string, unknown>;
  storages: string[];
  colors: string[];
  ram: string;
}

export interface SeedComponent {
  id: string;
  phone_id: string;
  name: string;
  category: string;
  summary: string;
  specs: Record<string, unknown>;
  mesh_name: string;
  explode_stage: number;
  camera_target: { position: number[]; lookAt: number[] };
  source_url: string;
}

export interface SeedAccessory {
  id: string;
  name: string;
  category: string;
  description: string;
  compatible_phone_ids: string[];
  specs: Record<string, unknown>;
  price_usd: number | null;
}

const cam = { position: [0, 0, 3], lookAt: [0, 0, 0] }; // placeholder

export const phones: SeedPhone[] = [
  {
    id: "pixel-10-pro",
    name: "Pixel 10 Pro",
    slug: "pixel-10-pro",
    tagline: "Google's pro smartphone powered by Tensor G5",
    release_date: "2025-08-28",
    route: "/3d", // TODO: your real route
    source_url: "https://store.google.com/", // TODO: exact product page
    ram: "16GB",
    storages: ["128GB", "256GB", "512GB", "1TB"],
    colors: ["Moonstone", "Jade", "Porcelain", "Obsidian"],
    specs: {
      processor: "Google Tensor G5",
      security_chip: "Titan M2",
      display: "6.3-inch Super Actua OLED",
      battery: "4,870 mAh",
      rear_cameras: "50MP main, 48MP ultrawide, 48MP 5x telephoto",
      front_camera: "42MP",
      water_dust_resistance: "IP68",
      os: "Android 16",
    },
  },
  {
    id: "pixel-10-pro-fold",
    name: "Pixel 10 Pro Fold",
    slug: "pixel-10-pro-fold",
    tagline: "Google's foldable with an 8-inch inner display",
    release_date: "2025-10-09",
    route: "/fold-3d", // TODO: your real route
    source_url: "https://store.google.com/", // TODO: exact product page
    ram: "16GB",
    storages: ["256GB", "512GB", "1TB"],
    colors: ["Moonstone", "Jade"],
    specs: {
      processor: "Google Tensor G5",
      security_chip: "Titan M2",
      inner_display: "8-inch foldable OLED",
      cover_display: "6.4-inch OLED",
      battery: "5,015 mAh",
      rear_cameras: "48MP main, 10.5MP ultrawide, 10.8MP 5x telephoto",
      water_dust_resistance: "IP68",
      os: "Android 16",
    },
  },
];

const c = (
  phone_id: string,
  key: string,
  name: string,
  category: string,
  summary: string,
  mesh_name: string,
  explode_stage: number,
  specs: Record<string, unknown> = {}
): SeedComponent => ({
  id: `${phone_id}:${key}`,
  phone_id,
  name,
  category,
  summary,
  specs,
  mesh_name,
  explode_stage,
  camera_target: cam,
  source_url: "https://store.google.com/", // TODO
});

export const components: SeedComponent[] = [
  // ---------- Pixel 10 Pro ----------
  c("pixel-10-pro", "tensor_g5", "Tensor G5 processor", "processor",
    "Google's custom-designed system-on-chip that runs the phone and powers its on-device AI features.",
    "tensor_g5", 0.45, { model: "Google Tensor G5" }),
  c("pixel-10-pro", "titan_m2", "Titan M2 security chip", "security",
    "A dedicated security chip that protects sensitive data such as lock screen credentials and encryption keys.",
    "titan_m2", 0.5, { model: "Titan M2" }),
  c("pixel-10-pro", "battery", "Battery", "battery",
    "The main battery pack that powers the phone.",
    "battery", 0.6, { capacity: "4,870 mAh" }),
  c("pixel-10-pro", "main_camera", "Main rear camera", "camera",
    "The primary rear camera, used for everyday photos and video.",
    "camera_main", 0.7, { resolution: "50MP" }),
  c("pixel-10-pro", "ultrawide_camera", "Ultrawide rear camera", "camera",
    "A wide-angle rear camera for landscapes, group shots and tight spaces.",
    "camera_ultrawide", 0.72, { resolution: "48MP" }),
  c("pixel-10-pro", "telephoto_camera", "5x telephoto camera", "camera",
    "A telephoto rear camera for zooming in on distant subjects.",
    "camera_telephoto", 0.74, { resolution: "48MP", zoom: "5x optical" }),
  c("pixel-10-pro", "front_camera", "Front camera", "camera",
    "The selfie camera, placed in the display cutout.",
    "camera_front", 0.8, { resolution: "42MP" }),
  c("pixel-10-pro", "display", "Display", "display",
    "The OLED display panel on the front of the phone.",
    "display", 0.9, { size: "6.3-inch", type: "Super Actua OLED" }),

  // ---------- Pixel 10 Pro Fold ----------
  c("pixel-10-pro-fold", "tensor_g5", "Tensor G5 processor", "processor",
    "Google's custom-designed system-on-chip that runs the phone and powers its on-device AI features.",
    "tensor_g5", 0.45, { model: "Google Tensor G5" }),
  c("pixel-10-pro-fold", "titan_m2", "Titan M2 security chip", "security",
    "A dedicated security chip that protects sensitive data such as lock screen credentials and encryption keys.",
    "titan_m2", 0.5, { model: "Titan M2" }),
  c("pixel-10-pro-fold", "battery", "Battery", "battery",
    "The main battery pack that powers the phone.",
    "battery", 0.6, { capacity: "5,015 mAh" }),
  c("pixel-10-pro-fold", "hinge", "Hinge", "hinge",
    "The mechanism that lets the phone fold and unfold between phone and tablet modes.",
    "hinge", 0.55),
  c("pixel-10-pro-fold", "main_camera", "Main rear camera", "camera",
    "The primary rear camera, used for everyday photos and video.",
    "camera_main", 0.7, { resolution: "48MP" }),
  c("pixel-10-pro-fold", "ultrawide_camera", "Ultrawide rear camera", "camera",
    "A wide-angle rear camera for landscapes and group shots.",
    "camera_ultrawide", 0.72, { resolution: "10.5MP" }),
  c("pixel-10-pro-fold", "telephoto_camera", "5x telephoto camera", "camera",
    "A telephoto rear camera for zooming in on distant subjects.",
    "camera_telephoto", 0.74, { resolution: "10.8MP", zoom: "5x optical" }),
  c("pixel-10-pro-fold", "inner_display", "Inner foldable display", "display",
    "The large foldable OLED display that opens up like a tablet.",
    "display_inner", 0.9, { size: "8-inch" }),
  c("pixel-10-pro-fold", "cover_display", "Cover display", "display",
    "The outer display you use while the phone is folded shut.",
    "display_cover", 0.92, { size: "6.4-inch" }),
];

// Fill this from your Accessories page, using only real products and facts you can source.
export const accessories: SeedAccessory[] = [
  // {
  //   id: "pixel-10-pro-case",
  //   name: "Pixel 10 Pro Case",
  //   category: "case",
  //   description: "...",
  //   compatible_phone_ids: ["pixel-10-pro"],
  //   specs: {},
  //   price_usd: null,
  // },
];
