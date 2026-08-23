import { CHAPTERS, localProgress, lerp } from "./scrollState";

/**
 * Each chapter has a distinct motion language — not one shared float.
 * `scale` is a multiplier on top of the GLB's native ~15 unit size.
 */
export function getChapterPose(p, time = 0, width = 1200) {
  const mobile = width < 768;
  const chapter = CHAPTERS.findIndex((c) => p >= c.range[0] && p < c.range[1]);
  const idx = chapter === -1 ? CHAPTERS.length - 1 : chapter;
  const range = CHAPTERS[idx].range;
  const t = localProgress(p, range);
  const ease = t * t * (3 - 2 * t);

  let pose = {
    position: [0.45, -0.05, 0],
    rotation: [0.12, 0.35, 0.02],
    scale: mobile ? 0.85 : 1,
    cam: [0, 0.05, 4.2],
    lookAt: [0, 0, 0],
    bg: "#dfe7ed",
    keyIntensity: 1.6,
    rimIntensity: 0.55,
    ambient: 0.85,
    shadowOpacity: 0.35,
  };

  switch (idx) {
    case 0: {
      const yaw = 0.55 + Math.sin(time * 0.35) * 0.12;
      const bob = Math.sin(time * 0.7) * 0.04;
      pose = {
        ...pose,
        position: [mobile ? 0.05 : 0.55, bob - 0.02, 0],
        rotation: [0.18, yaw, 0.04],
        scale: mobile ? 0.88 : 1.05,
        cam: [0, 0.08, 4.4],
        bg: "#e8eef3",
        keyIntensity: 1.7,
        rimIntensity: 0.45,
      };
      break;
    }
    case 1: {
      pose = {
        ...pose,
        position: [
          lerp(mobile ? 0.05 : 0.45, mobile ? 0 : 0.2, ease),
          lerp(-0.02, 0.05, ease),
          lerp(0, -0.25, ease),
        ],
        rotation: [lerp(0.18, 0.08, ease), lerp(0.55, 0.85, ease), 0.02],
        scale: lerp(mobile ? 0.88 : 1.05, mobile ? 0.75 : 0.9, ease),
        cam: [0, 0.05, lerp(4.4, 5.1, ease)],
        bg: "#d5e0e8",
        keyIntensity: 1.35,
        ambient: 1.0,
      };
      break;
    }
    case 2: {
      const dive = ease;
      pose = {
        ...pose,
        position: [
          lerp(mobile ? 0 : 0.15, 0, dive),
          lerp(0.05, 0.45, dive),
          lerp(-0.1, 0.6, dive),
        ],
        rotation: [
          lerp(0.08, 0.85, dive),
          lerp(0.85, Math.PI + 0.15, dive),
          lerp(0.02, -0.08, dive),
        ],
        scale: lerp(mobile ? 0.75 : 0.9, mobile ? 1.2 : 1.45, dive),
        cam: [0, lerp(0.05, 0.45, dive), lerp(5.1, 2.6, dive)],
        lookAt: [0, lerp(0, 0.35, dive), 0],
        bg: "#c8d6e2",
        keyIntensity: 2.1,
        rimIntensity: 0.9,
        ambient: 0.55,
      };
      break;
    }
    case 3: {
      const spin = t * Math.PI * 2;
      const radius = mobile ? 3.6 : 4.0;
      pose = {
        ...pose,
        position: [0, 0.05, 0],
        rotation: [0.1, spin * 0.85, Math.sin(spin) * 0.06],
        scale: mobile ? 0.9 : 1.08,
        cam: [
          Math.sin(spin) * radius,
          0.35 + Math.sin(spin * 0.5) * 0.15,
          Math.cos(spin) * radius,
        ],
        lookAt: [0, 0.05, 0],
        bg: "#152530",
        keyIntensity: 1.2,
        rimIntensity: 1.4,
        ambient: 0.35,
      };
      break;
    }
    case 4: {
      pose = {
        ...pose,
        position: [mobile ? 0 : -0.45, 0.02, 0.1],
        rotation: [lerp(0.05, -0.05, ease), lerp(0.2, 0.05, ease), 0],
        scale: mobile ? 0.95 : 1.12,
        cam: [0, 0.02, lerp(4.2, 3.6, ease)],
        bg: "#0f1a22",
        keyIntensity: 1.5,
        rimIntensity: 0.7,
        ambient: 0.45,
      };
      break;
    }
    case 5: {
      const turn = t * Math.PI * 2.25;
      pose = {
        ...pose,
        position: [mobile ? 0.05 : 0.5, -0.02, 0],
        rotation: [0.15, turn, 0.03],
        scale: mobile ? 0.88 : 1.05,
        cam: [0, 0.08, 4.3],
        bg: "#d9e2ea",
        keyIntensity: 1.75,
        rimIntensity: 0.6,
        ambient: 0.9,
      };
      break;
    }
    case 6:
    default: {
      pose = {
        ...pose,
        position: [0, -0.04, 0],
        rotation: [0.16, 0.45 + Math.sin(time * 0.25) * 0.05, 0.02],
        scale: mobile ? 0.95 : 1.12,
        cam: [0, 0.05, 4.0],
        bg: "#0f1a22",
        keyIntensity: 1.55,
        rimIntensity: 0.85,
        ambient: 0.4,
      };
      break;
    }
  }

  return { ...pose, chapter: idx, local: t };
}
