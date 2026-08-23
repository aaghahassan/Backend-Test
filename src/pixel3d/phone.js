import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { COLORWAYS, DIM, EXPLODE } from './config.js';
import { extrudedRoundedRect, roundedPlane, stadiumGeometry, smoothstep } from './geometries.js';
import {
  createBatteryTexture,
  createChipTexture,
  createGoogleGTexture,
  createPcbTexture,
  createScreenTexture,
} from './textures.js';
import { createMotherboard } from './board.js';

const { w, h, d, radius } = DIM;

function mat(params) {
  return new THREE.MeshPhysicalMaterial({
    roughness: 0.4,
    metalness: 0.1,
    ...params,
  });
}

function enableShadow(obj) {
  obj.traverse((child) => {
    if (child.isMesh && !child.userData.helper) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function ringMesh(outer, inner, depth, material, segments = 48) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, inner, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: segments,
  });
  geo.center();
  return new THREE.Mesh(geo, material);
}

function createMaterials(c) {
  return {
    frame: mat({
      color: c.frame,
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
    }),
    back: mat({
      color: c.back,
      metalness: 0.04,
      roughness: 0.72,
      clearcoat: 0.12,
      clearcoatRoughness: 0.7,
    }),
    bar: mat({
      color: c.bar,
      metalness: 1,
      roughness: 0.12,
      clearcoat: 0.9,
      clearcoatRoughness: 0.06,
    }),
    cameraGlass: mat({
      color: '#0b0c0e',
      metalness: 0.25,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    }),
    button: mat({
      color: c.button,
      metalness: 0.95,
      roughness: 0.18,
    }),
    glass: mat({
      color: '#e8f0ff',
      metalness: 0,
      roughness: 0.015,
      transmission: 0.94,
      thickness: 0.55,
      ior: 1.52,
      transparent: true,
      opacity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.35,
      specularIntensity: 1,
      attenuationColor: new THREE.Color('#c8d8f0'),
      attenuationDistance: 2.5,
    }),
    glassEdge: mat({
      color: '#dce6f2',
      metalness: 0.05,
      roughness: 0.08,
      transparent: true,
      opacity: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      side: THREE.FrontSide,
      depthWrite: false,
    }),
    bezel: mat({ color: '#050506', roughness: 0.42, metalness: 0.15 }),
    lensRing: mat({ color: '#1a1a1c', metalness: 0.95, roughness: 0.12 }),
    lensGlass: mat({
      color: '#0d1520',
      roughness: 0.04,
      metalness: 0.15,
      transmission: 0.35,
      thickness: 0.6,
      ior: 1.5,
      transparent: true,
      opacity: 0.92,
    }),
    sensor: mat({ color: '#142038', roughness: 0.3, metalness: 0.4, emissive: '#0a1630', emissiveIntensity: 0.25 }),
    flash: mat({ color: '#f4f0e4', roughness: 0.2, metalness: 0.1, emissive: '#fff6d8', emissiveIntensity: 0.35 }),
    thermo: mat({ color: '#1c2228', metalness: 0.7, roughness: 0.25 }),
    ldaf: mat({ color: '#101820', metalness: 0.6, roughness: 0.2 }),
    pcb: mat({ color: '#111214', roughness: 0.78, metalness: 0.08, map: createPcbTexture() }),
    shield: mat({ color: '#b8bec6', metalness: 0.95, roughness: 0.28 }),
    chip: mat({ color: '#111318', roughness: 0.4, metalness: 0.3, map: createChipTexture('G5', 'Tensor · 3 nm') }),
    titan: mat({ color: '#16181c', roughness: 0.35, metalness: 0.4, map: createChipTexture('M2', 'Titan', '#12141a') }),
    port: mat({ color: '#1a1c20', roughness: 0.32, metalness: 0.72 }),
    portRim: mat({ color: '#c5cad2', roughness: 0.22, metalness: 0.9 }),
    cavity: mat({ color: '#0c0d10', roughness: 0.55, metalness: 0.2 }),
    sim: mat({ color: '#8b919a', roughness: 0.22, metalness: 0.88 }),
    antenna: mat({ color: '#1a1a1c', roughness: 0.55, metalness: 0.15 }),
    antennaPlastic: mat({ color: '#c8cdd4', roughness: 0.42, metalness: 0.12 }),
    gold: mat({ color: '#e0b84a', metalness: 1, roughness: 0.2, emissive: '#5a4010', emissiveIntensity: 0.15 }),
    battery: mat({ color: '#141518', roughness: 0.55, metalness: 0.12 }),
    batteryPrint: mat({ map: createBatteryTexture(), roughness: 0.5, metalness: 0.08 }),
    tab: mat({ color: '#1e8e4e', roughness: 0.5, metalness: 0.05 }),
    graphite: mat({ color: '#2a2c30', roughness: 0.8, metalness: 0.05 }),
    coil: mat({ color: '#b87333', metalness: 0.85, roughness: 0.35 }),
    magnet: mat({ color: '#3a3d44', metalness: 0.7, roughness: 0.4 }),
    speaker: mat({ color: '#111214', roughness: 0.7, metalness: 0.2 }),
    haptic: mat({ color: '#8a9098', metalness: 0.85, roughness: 0.3 }),
    logo: mat({
      map: createGoogleGTexture(),
      transparent: true,
      roughness: 0.28,
      metalness: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    display: (() => {
      const screen = createScreenTexture();
      return mat({
        map: screen,
        emissiveMap: screen,
        emissive: '#ffffff',
        emissiveIntensity: 1.35,
        roughness: 0.28,
        metalness: 0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.35,
        side: THREE.FrontSide,
        toneMapped: false,
      });
    })(),
    fingerprint: mat({
      color: '#6a90b8',
      roughness: 0.12,
      metalness: 0.05,
      emissive: '#2a4060',
      emissiveIntensity: 0.15,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    }),
  };
}

function createSquareLens(size) {
  const g = new THREE.Group();
  g.name = 'tele';
  const outer = new THREE.Mesh(
    extrudedRoundedRect(size, size, 0.75, 1.35, { bevel: 0.1 }),
    mat({ color: '#1c1e22', metalness: 0.92, roughness: 0.14 })
  );
  const inner = new THREE.Mesh(
    extrudedRoundedRect(size * 0.72, size * 0.72, 0.4, 1.05, { bevel: 0.06 }),
    mat({
      color: '#0b1522',
      roughness: 0.05,
      metalness: 0.2,
      transmission: 0.35,
      thickness: 0.5,
      transparent: true,
      opacity: 0.9,
    })
  );
  inner.position.z = 0.28;
  const aperture = new THREE.Mesh(
    extrudedRoundedRect(size * 0.28, size * 0.28, 0.12, 0.4, { bevel: 0.02 }),
    mat({ color: '#05080c', roughness: 0.2 })
  );
  aperture.position.z = 0.48;
  const housing = new THREE.Mesh(
    extrudedRoundedRect(size + 0.4, size + 0.4, 3.2, 1.4, { bevel: 0.08 }),
    mat({ color: '#1c1e22', metalness: 0.6, roughness: 0.4 })
  );
  housing.position.z = -1.5;
  const sensor = new THREE.Mesh(
    new THREE.BoxGeometry(size * 0.7, size * 0.7, 0.45),
    mat({ color: '#152238', roughness: 0.35, metalness: 0.45, emissive: '#102040', emissiveIntensity: 0.2 })
  );
  sensor.position.z = -3.15;
  g.add(housing, outer, inner, aperture, sensor);
  return g;
}

function createLens(outerR, { name = 'lens' } = {}) {
  const g = new THREE.Group();
  g.name = name;

  const outer = ringMesh(outerR + 0.55, outerR - 0.15, 0.7, mat({ color: '#2a2a2e', metalness: 0.9, roughness: 0.18 }));
  const inner = ringMesh(outerR - 0.2, outerR * 0.42, 0.55, mat({ color: '#0c0c0e', metalness: 0.85, roughness: 0.1 }));
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(outerR * 0.72, outerR * 0.72, 0.32, 48), mat({
    color: '#0b1522',
    roughness: 0.05,
    metalness: 0.2,
    transmission: 0.4,
    thickness: 0.5,
    transparent: true,
    opacity: 0.9,
  }));
  glass.rotation.x = Math.PI / 2;
  const aperture = new THREE.Mesh(
    new THREE.CircleGeometry(outerR * 0.28, 32),
    mat({ color: '#05080c', roughness: 0.2, metalness: 0.1 })
  );
  aperture.position.z = 0.22;

  const housing = new THREE.Mesh(
    new THREE.CylinderGeometry(outerR + 0.2, outerR + 0.35, 3.4, 32),
    mat({ color: '#1c1e22', metalness: 0.6, roughness: 0.4 })
  );
  housing.rotation.x = Math.PI / 2;
  housing.position.z = -1.5;

  const sensor = new THREE.Mesh(
    new THREE.BoxGeometry(outerR * 1.15, outerR * 1.15, 0.45),
    mat({ color: '#152238', roughness: 0.35, metalness: 0.45, emissive: '#102040', emissiveIntensity: 0.2 })
  );
  sensor.position.z = -3.15;

  g.add(housing, outer, inner, glass, aperture, sensor);
  return g;
}

function createBattery(materials) {
  const g = new THREE.Group();
  const cell = new THREE.Mesh(extrudedRoundedRect(58, 72, 3.1, 3.2, { bevel: 0.15 }), materials.battery);
  const print = new THREE.Mesh(new THREE.PlaneGeometry(48, 60), materials.batteryPrint);
  print.position.z = 1.62;
  const tab = new THREE.Mesh(new THREE.BoxGeometry(8, 18, 0.25), materials.tab);
  tab.position.set(-30, 10, 0.4);
  g.add(cell, print, tab);
  return g;
}

function createCoilAndMagnets(materials) {
  const coilG = new THREE.Group();
  const coil = ringMesh(16.5, 8.2, 0.45, materials.coil, 64);
  coilG.add(coil);
  const nfc = ringMesh(18.8, 17.2, 0.2, mat({ color: '#c0c4c8', metalness: 0.8, roughness: 0.3 }), 64);
  coilG.add(nfc);

  const magG = new THREE.Group();
  const count = 18;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const m = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.6, 0.7), materials.magnet);
    m.position.set(Math.cos(a) * 15.2, Math.sin(a) * 15.2, 0);
    m.rotation.z = a;
    magG.add(m);
  }
  return { coilG, magG };
}

function createSpeaker(wS, hS, materials, cols, rows) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(extrudedRoundedRect(wS, hS, 2.2, 0.8, { bevel: 0.08 }), materials.speaker);
  g.add(body);
  const holeMat = mat({ color: '#050506', roughness: 0.8 });
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 8), holeMat);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(
        -wS / 2 + 1.4 + i * ((wS - 2.8) / Math.max(cols - 1, 1)),
        -hS / 2 + 1.1 + j * ((hS - 2.2) / Math.max(rows - 1, 1)),
        1.05
      );
      g.add(hole);
    }
  }
  return g;
}

function createChinBoard(materials) {
  const g = new THREE.Group();
  const board = new THREE.Mesh(extrudedRoundedRect(54, 12, 0.7, 1.2, { bevel: 0.04 }), materials.pcb);
  g.add(board);
  const port = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.2, 2.4), materials.port);
  port.position.set(0, -4.2, 0.4);
  g.add(port);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.4, 1.6), materials.gold);
  inner.position.set(0, -4.6, 0.4);
  g.add(inner);
  return g;
}

function invisibleHit(width, height, depth) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
    })
  );
  mesh.position.y = -0.35;
  mesh.userData.helper = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

function makePortGroup(id, x, y, children, hit) {
  const group = new THREE.Group();
  group.position.set(x, y, 0);
  for (const child of children) group.add(child);
  if (hit) group.add(hit);
  group.traverse((child) => {
    child.userData.partId = id;
  });
  return group;
}

function createBottomEdge(materials) {
  const g = new THREE.Group();
  const ports = {};

  // Bottom rail face — sits flush with the chassis edge
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(w - 22, 0.55, d - 0.45),
    materials.frame
  );
  plate.userData.partId = 'frame';
  g.add(plate);

  function insetSlot(width, depthZ, material, thick = 0.42) {
    const radius = Math.min(depthZ, thick, width) * 0.45;
    return new THREE.Mesh(
      new RoundedBoxGeometry(width, thick, depthZ, 4, radius),
      material
    );
  }

  // Speaker grill — recessed pill in the rail, not hanging below
  const grillWell = insetSlot(14.2, 1.55, materials.cavity, 0.38);
  grillWell.position.y = 0.02;
  const grillLip = insetSlot(14.8, 1.85, materials.port, 0.22);
  grillLip.position.y = -0.12;
  const grillHoles = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.55, 10),
      materials.portRim
    );
    hole.rotation.x = Math.PI / 2;
    hole.position.set(-5.6 + i * 1.6, -0.18, 0);
    grillHoles.add(hole);
  }
  const speakerGrill = makePortGroup(
    'speakerGrill',
    -18.8,
    -0.18,
    [grillLip, grillWell, grillHoles],
    invisibleHit(15.5, 1.8, 3)
  );
  ports.speakerGrill = speakerGrill;

  // USB-C — recessed into the bottom face
  const usbLip = new THREE.Mesh(new RoundedBoxGeometry(8.9, 0.28, 2.7, 5, 1.1), materials.portRim);
  usbLip.position.y = -0.14;
  const usb = new THREE.Mesh(new RoundedBoxGeometry(8.2, 2.1, 2.4, 5, 1.05), materials.port);
  usb.position.y = 0.55;
  const usbIn = new THREE.Mesh(new RoundedBoxGeometry(6.8, 1.2, 1.35, 4, 0.65), materials.cavity);
  usbIn.position.y = 0.35;
  const usbTongue = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.2, 0.42), materials.gold);
  usbTongue.position.y = 0.05;
  const usbC = makePortGroup(
    'usbC',
    0,
    -0.22,
    [usbLip, usb, usbIn, usbTongue],
    invisibleHit(10, 2.4, 3.4)
  );
  ports.usbC = usbC;

  // Antenna break — flush plastic band across the rail thickness
  const antenna = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, d - 0.85), materials.antennaPlastic);
  antenna.position.y = 0.05;
  const antennaLine = makePortGroup(
    'antennaLine',
    10.2,
    0,
    [antenna],
    invisibleHit(3, 1.6, d - 0.4)
  );
  ports.antennaLine = antennaLine;

  // Bottom mic — small recess flush with rail
  const micLip = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.2, 20), materials.portRim);
  micLip.position.y = -0.12;
  const mic = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 14), materials.cavity);
  mic.position.y = 0.08;
  const bottomMic = makePortGroup(
    'bottomMic',
    16.2,
    -0.12,
    [micLip, mic],
    invisibleHit(2.8, 1.6, 2.8)
  );
  ports.bottomMic = bottomMic;

  // SIM tray — flush metal pill inside the rail, kept clear of the corner radius
  const simLip = insetSlot(11.2, 1.7, materials.portRim, 0.22);
  simLip.position.y = -0.12;
  const sim = insetSlot(10.6, 1.45, materials.sim, 0.38);
  sim.position.y = 0.02;
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), materials.cavity);
  pin.position.set(4.8, -0.05, 0);
  const simTray = makePortGroup(
    'simTray',
    23.2,
    -0.14,
    [simLip, sim, pin],
    invisibleHit(12.5, 1.8, 3)
  );
  ports.simTray = simTray;

  g.add(speakerGrill, usbC, antennaLine, bottomMic, simTray);
  g.userData.ports = ports;
  return g;
}

export function createPixel10Pro(colorwayId = 'obsidian') {
  const root = new THREE.Group();
  const parts = {};
  const materials = createMaterials(COLORWAYS[colorwayId]);

  const barY = h / 2 - DIM.barTop - DIM.barH / 2;
  const displayW = w - DIM.bezel * 2;
  const displayH = h - DIM.bezel * 2;

  const frame = new THREE.Mesh(extrudedRoundedRect(w, h, d, radius, { bevel: 0.16, curveSegments: 16 }), materials.frame);
  frame.name = 'frame';
  frame.geometry.computeBoundingBox();

  const antennaMat = materials.antenna;
  const bandTop = new THREE.Mesh(new THREE.BoxGeometry(0.35, 18, d - 1.2), antennaMat);
  bandTop.position.set(w / 2 - 0.15, h / 2 - 22, 0);
  const bandBot = bandTop.clone();
  bandBot.position.set(w / 2 - 0.15, -h / 2 + 22, 0);
  const bandTopL = bandTop.clone();
  bandTopL.position.set(-w / 2 + 0.15, h / 2 - 22, 0);
  const bandBotL = bandTop.clone();
  bandBotL.position.set(-w / 2 + 0.15, -h / 2 + 22, 0);
  frame.add(bandTop, bandBot, bandTopL, bandBotL);

  const bottomEdge = createBottomEdge(materials);
  // Keep the rail inside the frame silhouette (not hanging past the corner)
  bottomEdge.position.y = frame.geometry.boundingBox.min.y + 0.28;
  frame.add(bottomEdge);

  const bezel = new THREE.Mesh(
    extrudedRoundedRect(displayW + 0.6, displayH + 0.6, 0.35, radius - 1.6, { bevel: 0.04 }),
    materials.bezel
  );
  bezel.position.z = d / 2 - 0.12;
  const earpiece = new THREE.Mesh(stadiumGeometry(11.5, 1.55, 0.28, { bevel: 0.04 }), materials.port);
  earpiece.position.set(0, displayH / 2 - 2.4, 0.22);
  bezel.add(earpiece);

  const display = new THREE.Group();
  const displayBack = new THREE.Mesh(
    extrudedRoundedRect(displayW - 0.05, displayH - 0.05, 0.28, radius - 2.0, { bevel: 0.02 }),
    materials.bezel
  );
  // Soft OLED panel glow behind the pixels
  const oledGlow = new THREE.Mesh(
    roundedPlane(displayW - 0.5, displayH - 0.5, radius - 2.3),
    mat({
      color: '#0a2038',
      emissive: '#1a4068',
      emissiveIntensity: 0.45,
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 0.9,
      toneMapped: false,
    })
  );
  oledGlow.position.z = 0.08;
  const screen = new THREE.Mesh(
    roundedPlane(displayW - 0.4, displayH - 0.4, radius - 2.25),
    materials.display
  );
  screen.position.z = 0.16;
  display.add(displayBack, oledGlow, screen);
  display.position.z = d / 2 + 0.06;

  // 2.5D cover glass with thicker bevel for Victus-style edge
  const frontGlass = new THREE.Mesh(
    extrudedRoundedRect(displayW + 0.35, displayH + 0.35, 0.38, radius - 1.75, {
      bevel: 0.11,
      curveSegments: 20,
    }),
    materials.glass
  );
  frontGlass.position.z = d / 2 + 0.32;
  // Subtle specular sheen on top of glass (catch lights)
  const glassSheen = new THREE.Mesh(
    roundedPlane(displayW + 0.15, displayH + 0.15, radius - 1.85),
    materials.glassEdge
  );
  glassSheen.position.z = 0.22;
  frontGlass.add(glassSheen);

  const frontCamera = new THREE.Group();
  const punchRing = new THREE.Mesh(
    new THREE.RingGeometry(1.85, 2.25, 48),
    mat({ color: '#1a1c20', metalness: 0.6, roughness: 0.25 })
  );
  punchRing.position.z = 0.02;
  const punch = new THREE.Mesh(
    new THREE.CircleGeometry(1.85, 48),
    mat({ color: '#050608', roughness: 0.4 })
  );
  const selfie = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.35, 0.4, 48),
    materials.lensGlass
  );
  selfie.rotation.x = Math.PI / 2;
  selfie.position.z = 0.14;
  const selfieHighlight = new THREE.Mesh(
    new THREE.CircleGeometry(0.45, 24),
    mat({
      color: '#ffffff',
      emissive: '#a8c8e8',
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    })
  );
  selfieHighlight.position.set(-0.35, 0.35, 0.36);
  frontCamera.add(punch, punchRing, selfie, selfieHighlight);
  frontCamera.position.set(0, displayH / 2 - 5.2, d / 2 + 0.34);

  const fingerprint = new THREE.Mesh(new THREE.CircleGeometry(8.2, 48), materials.fingerprint);
  fingerprint.position.set(0, -20, d / 2 + 0.2);

  const backGlass = new THREE.Mesh(
    extrudedRoundedRect(w - 0.7, h - 0.7, 0.45, radius - 0.4, { bevel: 0.08 }),
    materials.back
  );
  backGlass.position.z = -d / 2 + 0.05;

  const logo = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 9.6), materials.logo);
  logo.position.set(0, -13, -0.28);
  logo.rotation.y = Math.PI;
  backGlass.add(logo);

  const cameraBar = new THREE.Group();
  const housing = new THREE.Mesh(
    stadiumGeometry(DIM.barW, DIM.barH, DIM.barD, { bevel: 0.32, curveSegments: 24 }),
    materials.bar
  );
  const glassInsert = new THREE.Mesh(
    stadiumGeometry(DIM.barW - 3.8, DIM.barH - 3.6, 0.42, { bevel: 0.08, curveSegments: 24 }),
    materials.cameraGlass
  );
  glassInsert.position.z = -DIM.barD / 2 + 0.12;
  cameraBar.add(housing, glassInsert);
  cameraBar.position.set(0, barY, -d / 2 - DIM.barD / 2 + 0.18);

  const barOuterZ = -d / 2 - DIM.barD + 0.28;
  const camWide = createLens(5.85, { name: 'wide' });
  camWide.rotation.y = Math.PI;
  camWide.position.set(-18.6, barY, barOuterZ);
  const ldaf = new THREE.Group();
  const ldafBody = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.9, 24), materials.ldaf);
  ldafBody.rotation.x = Math.PI / 2;
  ldaf.add(ldafBody);
  ldaf.position.set(-9.4, barY - 5.4, barOuterZ);
  const camUw = createLens(4.65, { name: 'uw' });
  camUw.rotation.y = Math.PI;
  camUw.position.set(-4.2, barY, barOuterZ);
  const camTele = createSquareLens(9.4);
  camTele.rotation.y = Math.PI;
  camTele.position.set(9.2, barY, barOuterZ);

  const flash = new THREE.Group();
  const flashRing = ringMesh(1.65, 1.0, 0.4, materials.lensRing);
  const flashGlass = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), materials.flash);
  flashGlass.position.z = -0.18;
  flashGlass.rotation.y = Math.PI;
  flash.add(flashRing, flashGlass);
  flash.position.set(22.4, barY + 3.6, barOuterZ);

  const thermometer = new THREE.Group();
  const th = new THREE.Mesh(stadiumGeometry(3.4, 1.7, 0.55, { bevel: 0.08 }), materials.thermo);
  thermometer.add(th);
  thermometer.position.set(22.4, barY - 3.6, barOuterZ);

  const buttons = new THREE.Group();
  const pwr = new THREE.Mesh(extrudedRoundedRect(0.7, 8.6, 2.4, 0.32, { bevel: 0.08 }), materials.button);
  pwr.position.set(w / 2 + 0.28, 22, 0);
  const vol = new THREE.Mesh(extrudedRoundedRect(0.7, 18, 2.4, 0.32, { bevel: 0.08 }), materials.button);
  vol.position.set(w / 2 + 0.28, 5.5, 0);
  buttons.add(pwr, vol);

  const motherboard = createMotherboard(materials);
  motherboard.position.set(0, 22, -0.2);

  const battery = createBattery(materials);
  battery.position.set(0, -18, -0.4);

  const graphite = new THREE.Mesh(extrudedRoundedRect(56, 70, 0.18, 3, { bevel: 0.02 }), materials.graphite);
  graphite.position.set(0, -16, -2.15);

  const { coilG, magG } = createCoilAndMagnets(materials);
  coilG.position.set(0, -10, -2.55);
  magG.position.set(0, -10, -3.05);

  const chinBoard = createChinBoard(materials);
  chinBoard.position.set(0, -68, -0.2);

  const speakerBottom = createSpeaker(22, 8.5, materials, 8, 3);
  speakerBottom.position.set(-17, -64, 0.4);

  const speakerTop = createSpeaker(18, 5.2, materials, 8, 2);
  speakerTop.position.set(0, 68.5, 0.8);

  const haptic = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 10, 20), materials.haptic);
  haptic.rotation.z = Math.PI / 2;
  haptic.position.set(18, -58, 0.6);

  const map = {
    frame,
    display,
    frontGlass,
    frontCamera,
    fingerprint,
    backGlass,
    cameraBar,
    camWide,
    camUw,
    camTele,
    ldaf,
    flash,
    thermometer,
    buttons,
    motherboard,
    battery,
    graphite,
    coil: coilG,
    magnets: magG,
    chinBoard,
    speakerBottom,
    speakerTop,
    haptic,
  };

  for (const [id, obj] of Object.entries(map)) {
    obj.traverse((child) => {
      child.userData.partId = id;
    });
    obj.userData.restPos = obj.position.clone();
    obj.userData.restRot = obj.rotation.clone();
    const ex = EXPLODE[id] || { pos: [0, 0, 0], rot: [0, 0, 0], delay: 0 };
    obj.userData.explodePos = new THREE.Vector3(...ex.pos);
    obj.userData.explodeRot = ex.rot;
    obj.userData.delay = ex.delay ?? 0;
    parts[id] = obj;
    root.add(obj);
  }

  bezel.userData.restPos = bezel.position.clone();
  bezel.userData.restRot = bezel.rotation.clone();
  bezel.userData.explodePos = new THREE.Vector3(0, 4, 40);
  bezel.userData.explodeRot = [0.03, 0, 0];
  bezel.userData.delay = 0.04;
  bezel.traverse((child) => {
    child.userData.partId = 'display';
  });
  parts.bezel = bezel;
  root.add(bezel);
  frontGlass.traverse((child) => {
    child.userData.partId = 'display';
  });

  for (const [id, obj] of Object.entries(bottomEdge.userData.ports)) {
    obj.traverse((child) => {
      child.userData.partId = id;
    });
    obj.userData.restPos = obj.position.clone();
    obj.userData.restRot = obj.rotation.clone();
    // Stay attached to the rail; only tip slightly open on teardown
    obj.userData.explodePos = new THREE.Vector3(0, -1.2, 1.5);
    obj.userData.explodeRot = [0.08, 0, 0];
    obj.userData.delay = 0.32;
    obj.userData.nestedInspect = true;
    parts[id] = obj;
  }

  enableShadow(root);

  function setExplode(amount) {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    for (const obj of Object.values(parts)) {
      if (!obj.userData.restPos) continue;
      const local = smoothstep(obj.userData.delay, obj.userData.delay + 0.42, t);
      const rest = obj.userData.restPos;
      const off = obj.userData.explodePos || new THREE.Vector3();
      obj.position.set(
        rest.x + off.x * local,
        rest.y + off.y * local,
        rest.z + off.z * local
      );
      const rr = obj.userData.restRot;
      const er = obj.userData.explodeRot || [0, 0, 0];
      if (rr) {
        obj.rotation.set(rr.x + er[0] * local, rr.y + er[1] * local, rr.z + er[2] * local);
      }
    }
    const showInnards = t > 0.12;
    graphite.visible = showInnards;
    coilG.visible = showInnards;
    magG.visible = showInnards;
    motherboard.visible = showInnards;
    battery.visible = showInnards;
    chinBoard.visible = showInnards;
    haptic.visible = showInnards;
    speakerBottom.visible = showInnards;
    speakerTop.visible = showInnards;
    fingerprint.visible = t > 0.2;
  }

  function setColorway(id) {
    const c = COLORWAYS[id];
    if (!c) return;
    materials.frame.color.set(c.frame);
    materials.back.color.set(c.back);
    materials.bar.color.set(c.bar);
    materials.button.color.set(c.button);
  }

  setExplode(0);

  return { root, parts, materials, setExplode, setColorway };
}
