// Builds the `components` table rows straight from the frontend's own 3D config files
// (src/pixel3d/config.js and src/pixel3d-fold/config.js), so the AI says exactly what the
// site says, and every component id maps to a real part id (`partId`) in the 3D scene.
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export interface PartInfo {
  kicker: string;
  title: string;
  body: string;
  specs: string[];
}
export interface LabelInfo {
  id: string;
  appear?: number;
}

export interface ComponentInsert {
  id: string;
  phone_id: string;
  name: string;
  category: string;
  summary: string;
  specs: Record<string, unknown>;
  mesh_name: string;
  explode_stage: number;
  camera_target: null;
  source_url: string | null;
}

// pixel-backend/src/data -> pixel-site/src (override with FRONTEND_SRC if your layout differs)
export function frontendSrcDir() {
  return process.env.FRONTEND_SRC ?? fileURLToPath(new URL("../../../src", import.meta.url));
}

export async function loadPartConfig(folder: string) {
  const file = path.join(frontendSrcDir(), folder, "config.js");
  const mod = (await import(pathToFileURL(file).href)) as {
    PART_DETAILS?: Record<string, PartInfo>;
    LABELS?: LabelInfo[];
  };
  if (!mod.PART_DETAILS) throw new Error(`PART_DETAILS not found in ${file}`);
  return { details: mod.PART_DETAILS, labels: mod.LABELS ?? [] };
}

// Scroll position (0..1) at which a part is visible in the opened-up phone.
// Parts with a floating label appear at `appear`; +0.2 puts them well into the explode.
// Tune FOCUS_OFFSET / DEFAULT_STAGE if the camera lands too early or too late.
const FOCUS_OFFSET = 0.2;
const DEFAULT_STAGE = 0.78;
const MAX_STAGE = 0.8;

export function buildComponents(
  phoneId: string,
  details: Record<string, PartInfo>,
  labels: LabelInfo[],
  sourceUrl: string | null
): ComponentInsert[] {
  return Object.entries(details).map(([partId, info]) => {
    const label = labels.find((l) => l.id === partId);
    const stage =
      label && typeof label.appear === "number"
        ? Math.min(MAX_STAGE, Math.round((label.appear + FOCUS_OFFSET) * 100) / 100)
        : DEFAULT_STAGE;
    return {
      id: `${phoneId}:${partId}`,
      phone_id: phoneId,
      name: info.title,
      category: info.kicker,
      summary: info.body,
      specs: { highlights: info.specs ?? [] },
      mesh_name: partId, // the exact part id used by the 3D scene (userData.partId)
      explode_stage: stage,
      camera_target: null, // not needed: the scene frames the part itself
      source_url: sourceUrl,
    };
  });
}
