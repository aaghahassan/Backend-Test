import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { COLORWAYS, DIM, EXPLODE } from './config.js';
import {
  extrudedLeaf,
  extrudedRoundedRect,
  leafRadii,
  roundedPlane,
  roundedPlaneCorners,
  roundedRectRim,
  stadiumGeometry,
  smoothstep,
} from './geometries.js';
import {
  createBatteryTexture,
  createChipTexture,
  createFrostMap,
  createGoogleGTexture,
  createInnerScreenTexture,
  INNER_PUNCH,
  createLensCoatingTexture,
  createPcbTexture,
  createScreenTexture,
} from './textures.js';
import { createMotherboard } from './board.js';

const { h, leafW, hingeW, d, radius, bezel, plateauW, plateauH } = DIM;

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
  const coverScreen = createScreenTexture();
  const innerScreen = createInnerScreenTexture();
  const frost = createFrostMap();
  frost.repeat.set(3.2, 6.4);
  return {
    frame: mat({
      color: c.frame,
      metalness: 1,
      roughness: 0.045,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.35,
    }),
    back: mat({
      color: c.back,
      metalness: 0.03,
      roughness: 0.82,
      roughnessMap: frost,
      bumpMap: frost,
      bumpScale: 0.28,
      clearcoat: 0.08,
      clearcoatRoughness: 0.75,
      envMapIntensity: 0.32,
    }),
    bar: mat({
      color: c.bar,
      metalness: 0.03,
      roughness: 0.8,
      roughnessMap: frost,
      bumpMap: frost,
      bumpScale: 0.22,
      clearcoat: 0.1,
      clearcoatRoughness: 0.72,
      envMapIntensity: 0.32,
    }),
    chrome: mat({
      color: '#F0F3F7',
      metalness: 1,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.1,
    }),
    cameraGlass: mat({
      color: '#030406',
      metalness: 0.4,
      roughness: 0.028,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.4,
    }),
    glass: mat({
      color: '#eef3fa',
      metalness: 0,
      roughness: 0.02,
      transmission: 0.78,
      thickness: 0.16,
      ior: 1.5,
      transparent: true,
      opacity: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.15,
      depthWrite: false,
    }),
    bezel: mat({ color: '#060708', roughness: 0.55, metalness: 0.08 }),
    hingeMetal: mat({
      color: c.frame,
      metalness: 1,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.1,
    }),
    button: mat({
      color: c.button,
      metalness: 1,
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.8,
    }),
    hingeDark: mat({ color: '#2a2c30', metalness: 0.7, roughness: 0.28 }),
    lensRing: mat({ color: '#2c2e34', metalness: 0.96, roughness: 0.1, envMapIntensity: 1.5 }),
    lensGlass: mat({
      color: '#ffffff',
      map: createLensCoatingTexture(),
      roughness: 0.04,
      metalness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.025,
      envMapIntensity: 2.2,
    }),
    sensor: mat({ color: '#142038', roughness: 0.3, metalness: 0.4, emissive: '#0a1630', emissiveIntensity: 0.25 }),
    flash: mat({
      color: '#fff6e8',
      roughness: 0.08,
      metalness: 0.05,
      emissive: '#ffe9b8',
      emissiveIntensity: 0.55,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    }),
    ldaf: mat({ color: '#101820', metalness: 0.6, roughness: 0.2 }),
    pcb: mat({ color: '#111214', roughness: 0.78, metalness: 0.08, map: createPcbTexture() }),
    shield: mat({ color: '#b8bec6', metalness: 0.95, roughness: 0.28 }),
    chip: mat({ color: '#111318', roughness: 0.4, metalness: 0.3, map: createChipTexture('G5', 'Tensor · 3 nm') }),
    titan: mat({ color: '#16181c', roughness: 0.35, metalness: 0.4, map: createChipTexture('M2', 'Titan', '#12141a') }),
    gold: mat({ color: '#c9a227', metalness: 1, roughness: 0.25 }),
    battery: mat({ color: '#141518', roughness: 0.55, metalness: 0.12 }),
    batteryPrint: mat({ map: createBatteryTexture(), roughness: 0.5, metalness: 0.08 }),
    tab: mat({ color: '#1e8e4e', roughness: 0.5, metalness: 0.05 }),
    graphite: mat({ color: '#2a2c30', roughness: 0.8, metalness: 0.05 }),
    coil: mat({ color: '#b87333', metalness: 0.85, roughness: 0.35 }),
    magnet: mat({ color: '#3a3d44', metalness: 0.7, roughness: 0.4 }),
    speaker: mat({ color: '#111214', roughness: 0.7, metalness: 0.2 }),
    haptic: mat({ color: '#8a9098', metalness: 0.85, roughness: 0.3 }),
    port: mat({ color: '#0a0a0c', roughness: 0.4, metalness: 0.5 }),
    cavity: mat({ color: '#050506', roughness: 0.65, metalness: 0.12 }),
    sim: mat({ color: '#2a2c30', roughness: 0.28, metalness: 0.75 }),
    antenna: mat({ color: '#8d929c', roughness: 0.42, metalness: 0.35 }),
    logo: mat({
      map: createGoogleGTexture(),
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.16,
      metalness: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false,
      envMapIntensity: 1.45,
    }),
    coverDisplay: mat({
      map: coverScreen,
      emissiveMap: coverScreen,
      emissive: '#ffffff',
      emissiveIntensity: 0.72,
      roughness: 0.22,
      metalness: 0,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.22,
      toneMapped: false,
    }),
    innerDisplay: mat({
      map: innerScreen,
      emissiveMap: innerScreen,
      emissive: '#ffffff',
      emissiveIntensity: 0.78,
      roughness: 0.2,
      metalness: 0,
      clearcoat: 0.55,
      clearcoatRoughness: 0.16,
      envMapIntensity: 0.2,
      toneMapped: false,
    }),
  };
}

function createLens(outerR, materials, { name = 'lens' } = {}) {
  const g = new THREE.Group();
  g.name = name;

  const well = new THREE.Mesh(
    new THREE.CylinderGeometry(outerR + 0.22, outerR + 0.38, 0.85, 64),
    mat({ color: '#0a0b0e', metalness: 0.4, roughness: 0.38 })
  );
  well.rotation.x = Math.PI / 2;
  well.position.z = -0.16;

  const outer = ringMesh(outerR + 0.32, outerR * 0.92, 0.38, materials.lensRing, 64);
  outer.position.z = 0.06;
  const inner = ringMesh(
    outerR * 0.9,
    outerR * 0.62,
    0.22,
    mat({ color: '#14161a', metalness: 0.9, roughness: 0.08, envMapIntensity: 1.4 }),
    64
  );
  inner.position.z = 0.1;

  const face = new THREE.Mesh(new THREE.CircleGeometry(outerR * 0.78, 64), materials.lensGlass);
  face.position.z = 0.14;

  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(outerR * 0.78, 64),
    mat({
      color: '#f4f8ff',
      roughness: 0.02,
      metalness: 0,
      transparent: true,
      opacity: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.8,
      depthWrite: false,
    })
  );
  glass.position.z = 0.18;

  const aperture = new THREE.Mesh(
    new THREE.CircleGeometry(outerR * 0.22, 32),
    mat({ color: '#020305', roughness: 0.55, metalness: 0.08 })
  );
  aperture.position.z = 0.08;

  g.add(well, outer, inner, aperture, face, glass);
  return g;
}

function createBattery(width, height, materials) {
  const g = new THREE.Group();
  const cell = new THREE.Mesh(extrudedRoundedRect(width, height, 2.4, 2.4, { bevel: 0.12 }), materials.battery);
  const print = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.72, height * 0.7), materials.batteryPrint);
  print.position.z = 1.28;
  const tab = new THREE.Mesh(new THREE.BoxGeometry(7, 14, 0.22), materials.tab);
  tab.position.set(-width * 0.42, height * 0.12, 0.3);
  g.add(cell, print, tab);
  return g;
}

function createCoilAndMagnets(materials) {
  const coilG = new THREE.Group();
  coilG.add(ringMesh(15.2, 7.6, 0.4, materials.coil, 64));
  coilG.add(ringMesh(17.4, 16, 0.18, mat({ color: '#c0c4c8', metalness: 0.8, roughness: 0.3 }), 64));
  const magG = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const m = new THREE.Mesh(new THREE.BoxGeometry(3, 4.2, 0.6), materials.magnet);
    m.position.set(Math.cos(a) * 14.2, Math.sin(a) * 14.2, 0);
    m.rotation.z = a;
    magG.add(m);
  }
  return { coilG, magG };
}

function createSpeaker(wS, hS, materials, cols, rows) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(extrudedRoundedRect(wS, hS, 1.8, 0.7, { bevel: 0.06 }), materials.speaker));
  const holeMat = mat({ color: '#050506', roughness: 0.8 });
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.35, 8), holeMat);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(
        -wS / 2 + 1.2 + i * ((wS - 2.4) / Math.max(cols - 1, 1)),
        -hS / 2 + 1 + j * ((hS - 2) / Math.max(rows - 1, 1)),
        0.9
      );
      g.add(hole);
    }
  }
  return g;
}

function createHinge(materials) {
  const g = new THREE.Group();
  const spine = new THREE.Mesh(
    new RoundedBoxGeometry(Math.max(hingeW * 0.9, 2), h - 0.7, d - 0.12, 3, 0.55),
    materials.hingeMetal
  );
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(d * 0.72, d * 0.72, h - 2.2, 32),
    materials.hingeMetal
  );
  g.add(spine, barrel);
  g.userData.barrel = barrel;
  return g;
}

function createBottomPorts(materials) {
  const g = new THREE.Group();
  const y = -h / 2;
  const z = -d / 2 + 1.05;

  const face = new THREE.Mesh(new THREE.BoxGeometry(leafW - 14, 0.42, 3.4), materials.port);
  face.position.set(0, y + 0.04, z);
  face.raycast = () => {};
  g.add(face);

  const usbC = new THREE.Group();
  const usb = new THREE.Mesh(new RoundedBoxGeometry(9.6, 1.4, 3.2, 3, 0.42), materials.port);
  const usbIn = new THREE.Mesh(new RoundedBoxGeometry(7.6, 1.0, 2.05, 3, 0.28), materials.cavity);
  usbIn.position.y = -0.28;
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.55), materials.gold);
  tongue.position.y = -0.42;
  usbC.add(usb, usbIn, tongue);
  usbC.position.set(0, y - 0.12, z);
  g.add(usbC);

  const speakerGrill = new THREE.Group();
  const holeGeo = new THREE.CylinderGeometry(0.58, 0.58, 1.45, 16);
  for (let i = 0; i < 6; i++) {
    const hole = new THREE.Mesh(holeGeo, materials.cavity);
    hole.position.set(8.4 + i * 1.65, y - 0.12, z);
    speakerGrill.add(hole);
  }
  g.add(speakerGrill);

  const bottomMic = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.3, 14), materials.cavity);
  bottomMic.position.set(-10.6, y - 0.12, z);
  g.add(bottomMic);

  const botAnt = (x) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.9, 3.2), materials.antenna);
    m.position.set(x, y - 0.06, z);
    return m;
  };
  g.add(botAnt(20.2), botAnt(-20.6));

  return { group: g, usbC, speakerGrill, bottomMic };
}

function createCameraIsland(materials) {
  const g = new THREE.Group();
  const islandD = 3.35;
  const housing = new THREE.Mesh(
    extrudedRoundedRect(plateauW, plateauH, islandD, 11.4, { bevel: 0.42, curveSegments: 32 }),
    materials.bar
  );
  const rim = new THREE.Mesh(
    roundedRectRim(plateauW + 0.55, plateauH + 0.55, 0.46, 11.65, 0.55, { bevel: 0.08, curveSegments: 32 }),
    materials.chrome
  );
  rim.position.z = -islandD / 2 + 0.02;
  const lip = new THREE.Mesh(
    roundedRectRim(plateauW + 0.12, plateauH + 0.12, 0.16, 11.48, 0.22, { bevel: 0.03, curveSegments: 32 }),
    materials.chrome
  );
  lip.position.z = -islandD / 2 - 0.14;
  g.add(housing, rim, lip);

  const ao = new THREE.Mesh(
    extrudedRoundedRect(plateauW + 4.6, plateauH + 4.6, 0.05, 13.2, { bevel: 0.02, curveSegments: 24 }),
    mat({ color: '#000000', roughness: 1, metalness: 0, transparent: true, opacity: 0.48, depthWrite: false })
  );
  ao.position.z = islandD / 2 + 0.14;
  g.add(ao);

  const pillW = 26.8;
  const pillH = 11.2;
  const pillX = -6.4;
  const pillZ = -islandD / 2 - 0.08;
  const wellMat = mat({ color: '#050608', roughness: 0.45, metalness: 0.12 });
  const topWell = new THREE.Mesh(stadiumGeometry(pillW + 0.35, pillH + 0.35, 0.28, { bevel: 0.05, curveSegments: 28 }), wellMat);
  topWell.position.set(pillX, 6.05, pillZ + 0.12);
  const botWell = new THREE.Mesh(stadiumGeometry(pillW + 0.35, pillH + 0.35, 0.28, { bevel: 0.05, curveSegments: 28 }), wellMat);
  botWell.position.set(pillX, -6.05, pillZ + 0.12);
  const topPill = new THREE.Mesh(stadiumGeometry(pillW, pillH, 0.38, { bevel: 0.1, curveSegments: 32 }), materials.cameraGlass);
  topPill.position.set(pillX, 6.05, pillZ);
  const botPill = new THREE.Mesh(stadiumGeometry(pillW, pillH, 0.38, { bevel: 0.1, curveSegments: 32 }), materials.cameraGlass);
  botPill.position.set(pillX, -6.05, pillZ);
  g.add(topWell, botWell, topPill, botPill);
  g.userData.islandD = islandD;
  g.userData.pillX = pillX;
  g.userData.pillZ = pillZ;

  return g;
}

function punchCamera(size, materials) {
  const g = new THREE.Group();
  const punch = new THREE.Mesh(new THREE.CircleGeometry(size, 28), mat({ color: '#050506', roughness: 0.3 }));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.62, size * 0.62, 0.28, 28), materials.lensGlass);
  lens.rotation.x = Math.PI / 2;
  lens.position.z = 0.1;
  g.add(punch, lens);
  return g;
}

function register(parts, id, obj, extra = {}) {
  obj.traverse((child) => {
    if (!child.userData.partId) child.userData.partId = extra.partId || id;
  });
  obj.userData.restPos = obj.position.clone();
  obj.userData.restRot = obj.rotation.clone();
  const ex = EXPLODE[id] || { pos: [0, 0, 0], rot: [0, 0, 0], delay: 0 };
  obj.userData.explodePos = new THREE.Vector3(...ex.pos);
  obj.userData.explodeRot = ex.rot;
  obj.userData.delay = ex.delay ?? 0;
  parts[id] = obj;
}

function stamp(obj, id) {
  obj.traverse((child) => {
    child.userData.partId = id;
  });
}

function tag(parts, id, obj) {
  stamp(obj, id);
  parts[id] = obj;
}

export function createPixel10Pro(colorwayId = 'moonstone') {
  const root = new THREE.Group();
  const parts = {};
  const materials = createMaterials(COLORWAYS[colorwayId] || COLORWAYS.moonstone);
  const displayW = leafW - bezel * 2;
  const displayH = h - bezel * 2;
  const hingeR = 1.15;
  const coverRadii = leafRadii(radius, hingeR, 'right');
  const cameraRadii = leafRadii(radius, hingeR, 'left');
  const innerCoverRadii = leafRadii(radius - 2.2, 0.7, 'right');
  const innerCameraRadii = leafRadii(radius - 2.2, 0.7, 'left');
  const crease = 1.25;
  const innerW = leafW + hingeW / 2 - bezel - crease / 2;
  const innerShift = (innerW - displayW) / 2;
  const leafOffset = (leafW + hingeW) / 2;
  const innerLeftMat = materials.innerDisplay.clone();
  innerLeftMat.map = materials.innerDisplay.map.clone();
  innerLeftMat.map.offset.set(0, 0);
  innerLeftMat.map.repeat.set(0.5, 1);
  innerLeftMat.emissiveMap = innerLeftMat.map;
  const innerRightMat = materials.innerDisplay.clone();
  innerRightMat.map = materials.innerDisplay.map.clone();
  innerRightMat.map.offset.set(0.5, 0);
  innerRightMat.map.repeat.set(0.5, 1);
  innerRightMat.emissiveMap = innerRightMat.map;
  innerLeftMat.map.colorSpace = THREE.SRGBColorSpace;
  innerLeftMat.map.needsUpdate = true;
  innerRightMat.map.colorSpace = THREE.SRGBColorSpace;
  innerRightMat.map.needsUpdate = true;
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      materials.innerDisplay.map.needsUpdate = true;
      innerLeftMat.map.needsUpdate = true;
      innerRightMat.map.needsUpdate = true;
    });
  }

  const coverPivot = new THREE.Group();
  coverPivot.position.set(0, 0, d / 2);
  const coverLeaf = new THREE.Group();
  coverLeaf.position.set(-leafOffset, 0, -d / 2);
  coverPivot.add(coverLeaf);

  const cameraLeaf = new THREE.Group();
  cameraLeaf.position.set(leafOffset, 0, 0);

  const coverFrame = new THREE.Mesh(
    extrudedLeaf(leafW, h, d, coverRadii, { bevel: 0.48, curveSegments: 28 }),
    materials.frame
  );
  coverLeaf.add(coverFrame);

  const cameraFrame = new THREE.Mesh(
    extrudedLeaf(leafW, h, d, cameraRadii, { bevel: 0.48, curveSegments: 28 }),
    materials.frame
  );
  cameraLeaf.add(cameraFrame);

  const band = (x, y, w = 0.16, hh = 13) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d - 1.8), materials.antenna);
    m.position.set(x, y, 0);
    return m;
  };
  const topSplit = (x) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, d - 0.55), materials.antenna);
    m.position.set(x, h / 2 - 0.02, 0);
    return m;
  };
  coverFrame.add(band(-leafW / 2 + 0.06, h / 2 - 26), band(-leafW / 2 + 0.06, -h / 2 + 26));
  cameraFrame.add(band(leafW / 2 - 0.06, h / 2 - 26), band(leafW / 2 - 0.06, -h / 2 + 26));
  const antenna = topSplit(-leafW / 2 + 9.2);
  cameraFrame.add(antenna, topSplit(-leafW / 2 + 13.6));
  coverFrame.add(topSplit(leafW / 2 - 9.2), topSplit(leafW / 2 - 13.6));

  const coverInnerBezel = new THREE.Mesh(
    extrudedLeaf(innerW + 0.45, displayH + 0.55, 0.16, innerCoverRadii, { bevel: 0.02, curveSegments: 16 }),
    materials.bezel
  );
  coverInnerBezel.position.set(innerShift, 0, d / 2 + 0.02);
  const coverInner = new THREE.Mesh(roundedPlaneCorners(innerW, displayH, innerCoverRadii), innerLeftMat);
  coverInner.position.set(innerShift, 0, d / 2 + 0.08);

  const cameraInnerBezel = new THREE.Mesh(
    extrudedLeaf(innerW + 0.45, displayH + 0.55, 0.16, innerCameraRadii, { bevel: 0.02, curveSegments: 16 }),
    materials.bezel
  );
  cameraInnerBezel.position.set(-innerShift, 0, d / 2 + 0.02);
  const cameraInner = new THREE.Mesh(roundedPlaneCorners(innerW, displayH, innerCameraRadii), innerRightMat);
  cameraInner.position.set(-innerShift, 0, d / 2 + 0.08);
  const innerGlassL = new THREE.Mesh(
    extrudedLeaf(innerW + 0.2, displayH + 0.2, 0.1, innerCoverRadii, { bevel: 0.02, curveSegments: 14 }),
    materials.glass
  );
  innerGlassL.position.set(innerShift, 0, d / 2 + 0.14);
  const innerGlassR = new THREE.Mesh(
    extrudedLeaf(innerW + 0.2, displayH + 0.2, 0.1, innerCameraRadii, { bevel: 0.02, curveSegments: 14 }),
    materials.glass
  );
  innerGlassR.position.set(-innerShift, 0, d / 2 + 0.14);
  coverLeaf.add(coverInnerBezel, coverInner, innerGlassL);
  cameraLeaf.add(cameraInnerBezel, cameraInner, innerGlassR);
  innerGlassL.userData.partId = 'innerDisplay';
  innerGlassR.userData.partId = 'innerDisplay';

  const innerCamera = punchCamera(1.45, materials);
  innerCamera.position.set(
    -innerW / 2 + ((INNER_PUNCH.u - 0.5) / 0.5) * innerW,
    displayH / 2 - INNER_PUNCH.v * displayH,
    0.07
  );
  cameraInner.add(innerCamera);

  const coverGlass = new THREE.Mesh(
    extrudedRoundedRect(displayW + 0.35, displayH + 0.35, 0.2, radius - 1.8, { bevel: 0.05 }),
    materials.glass
  );
  coverGlass.position.z = -d / 2 - 0.14;
  coverGlass.userData.partId = 'coverDisplay';
  coverLeaf.add(coverGlass);

  const coverBezel = new THREE.Mesh(
    extrudedRoundedRect(displayW + 0.55, displayH + 0.55, 0.16, radius - 1.8, { bevel: 0.03 }),
    materials.bezel
  );
  coverBezel.position.z = -d / 2 - 0.01;
  coverLeaf.add(coverBezel);

  const coverDisplay = new THREE.Mesh(roundedPlane(displayW - 0.1, displayH - 0.1, radius - 2.5), materials.coverDisplay);
  coverDisplay.position.z = -d / 2 - 0.05;
  coverDisplay.rotation.y = Math.PI;
  coverLeaf.add(coverDisplay);

  const coverCamera = punchCamera(1.7, materials);
  coverCamera.position.set(0, displayH / 2 - 8.2, 0.05);
  coverDisplay.add(coverCamera);

  const backGlass = new THREE.Mesh(
    extrudedLeaf(leafW - 0.45, h - 0.45, 0.62, leafRadii(radius - 0.4, 0.9, 'left'), { bevel: 0.16, curveSegments: 22 }),
    materials.back
  );
  backGlass.position.z = -d / 2 + 0.02;
  cameraLeaf.add(backGlass);

  const logo = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 8.2), materials.logo);
  logo.position.set(0, -28, -0.3);
  logo.rotation.y = Math.PI;
  backGlass.add(logo);

  const cameraBar = createCameraIsland(materials);
  cameraBar.position.set(leafW / 2 - plateauW / 2 - 4.2, h / 2 - plateauH / 2 - 7.2, -d / 2 - 1.52);
  const lz = cameraBar.userData.pillZ - 0.02;
  const px = cameraBar.userData.pillX;
  const camUw = createLens(3.45, materials, { name: 'uw' });
  camUw.rotation.y = Math.PI;
  camUw.position.set(px - 6.2, 6.05, lz);
  const camWide = createLens(3.7, materials, { name: 'wide' });
  camWide.rotation.y = Math.PI;
  camWide.position.set(px + 6.2, 6.05, lz);
  const ldaf = createLens(3.45, materials, { name: 'ldaf' });
  ldaf.rotation.y = Math.PI;
  ldaf.position.set(px - 6.2, -6.05, lz);
  const camTele = createLens(3.55, materials, { name: 'tele' });
  camTele.rotation.y = Math.PI;
  camTele.position.set(px + 6.2, -6.05, lz);
  const flash = new THREE.Mesh(new THREE.CircleGeometry(1.45, 28), materials.flash);
  flash.rotation.y = Math.PI;
  flash.position.set(16.2, 5.9, lz + 0.06);
  const flashRing = ringMesh(1.7, 1.42, 0.12, materials.chrome);
  flashRing.rotation.y = Math.PI;
  flashRing.position.copy(flash.position);
  flashRing.position.z += 0.02;
  const micHole = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), materials.cavity);
  micHole.rotation.y = Math.PI;
  micHole.position.set(16.2, -1.1, lz + 0.06);
  cameraBar.add(camUw, camWide, ldaf, camTele, flash, flashRing, micHole);
  flashRing.userData.partId = 'flash';
  cameraLeaf.add(cameraBar);

  const hinge = createHinge(materials);
  hinge.position.z = 0;

  const buttons = new THREE.Group();
  const power = new THREE.Mesh(new RoundedBoxGeometry(0.7, 14, 2.2, 2, 0.25), materials.button);
  const fp = new THREE.Mesh(new THREE.CircleGeometry(1.05, 20), mat({ color: '#1a1c20', roughness: 0.25, metalness: 0.4 }));
  fp.rotation.y = Math.PI / 2;
  fp.position.set(0.38, 2.2, 0);
  power.add(fp);
  power.position.set(leafW / 2 + 0.15, -6, 0);
  const vol = new THREE.Mesh(new RoundedBoxGeometry(0.7, 22, 2.2, 2, 0.25), materials.button);
  vol.position.set(leafW / 2 + 0.15, 18, 0);
  buttons.add(power, vol);
  cameraLeaf.add(buttons);

  const earpiece = new THREE.Mesh(stadiumGeometry(11, 1.35, 0.22, { bevel: 0.04 }), materials.cavity);
  earpiece.position.set(0, displayH / 2 - 3.4, 0.04);
  coverBezel.add(earpiece);

  const { group: bottomPorts, usbC, speakerGrill, bottomMic } = createBottomPorts(materials);
  cameraLeaf.add(bottomPorts);

  const simTray = new THREE.Group();
  const simBody = new THREE.Mesh(new RoundedBoxGeometry(12.2, 0.95, 2.35, 3, 0.32), materials.sim);
  const simPin = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.05, 12), materials.cavity);
  simPin.position.set(7.4, 0, 0);
  simTray.add(simBody, simPin);
  simTray.position.set(-8.5, h / 2 + 0.08, -d / 2 + 1.05);
  cameraLeaf.add(simTray);

  const motherboard = createMotherboard(materials);
  motherboard.scale.setScalar(0.72);
  motherboard.position.set(2, 6, 0.15);
  cameraLeaf.add(motherboard);

  const battery = createBattery(48, 88, materials);
  battery.position.set(0, -4, 0.1);
  coverLeaf.add(battery);

  const batteryInner = createBattery(36, 52, materials);
  batteryInner.position.set(4, -36, 0.1);
  cameraLeaf.add(batteryInner);

  const graphite = new THREE.Mesh(extrudedRoundedRect(40, 50, 0.2, 2, { bevel: 0.02 }), materials.graphite);
  graphite.position.set(2, 4, -0.6);
  cameraLeaf.add(graphite);

  const { coilG, magG } = createCoilAndMagnets(materials);
  coilG.position.set(0, -22, -d / 2 + 0.7);
  magG.position.copy(coilG.position);
  cameraLeaf.add(coilG, magG);

  const speakerBottom = createSpeaker(16, 8, materials, 7, 3);
  speakerBottom.position.set(-8, -58, 0.2);
  coverLeaf.add(speakerBottom);

  const speakerTop = createSpeaker(14, 5, materials, 6, 2);
  speakerTop.position.set(0, 62, -0.8);
  coverLeaf.add(speakerTop);

  const haptic = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 9, 16), materials.haptic);
  haptic.rotation.z = Math.PI / 2;
  haptic.position.set(18, -52, 0.3);
  cameraLeaf.add(haptic);

  root.add(coverPivot, cameraLeaf, hinge);

  register(parts, 'coverFrame', coverFrame, { partId: 'frame' });
  register(parts, 'cameraFrame', cameraFrame, { partId: 'frame' });
  register(parts, 'frame', cameraFrame);
  register(parts, 'coverDisplay', coverDisplay);
  coverBezel.traverse((c) => {
    c.userData.partId = 'coverDisplay';
  });
  stamp(coverCamera, 'coverCamera');
  register(parts, 'coverCamera', coverCamera);
  register(parts, 'innerDisplay', cameraInner);
  coverInnerBezel.traverse((c) => {
    c.userData.partId = 'innerDisplay';
  });
  cameraInnerBezel.traverse((c) => {
    c.userData.partId = 'innerDisplay';
  });
  register(parts, 'innerLeft', coverInner, { partId: 'innerDisplay' });
  stamp(innerCamera, 'innerCamera');
  register(parts, 'innerCamera', innerCamera);
  register(parts, 'hinge', hinge);
  register(parts, 'backGlass', backGlass);
  tag(parts, 'logo', logo);
  stamp(camWide, 'camWide');
  stamp(camUw, 'camUw');
  stamp(camTele, 'camTele');
  stamp(ldaf, 'ldaf');
  stamp(flash, 'flash');
  stamp(flashRing, 'flash');
  stamp(micHole, 'mic');
  register(parts, 'cameraBar', cameraBar);
  register(parts, 'camWide', camWide);
  register(parts, 'camUw', camUw);
  register(parts, 'camTele', camTele);
  register(parts, 'ldaf', ldaf);
  register(parts, 'flash', flash);
  tag(parts, 'mic', micHole);
  stamp(vol, 'volume');
  stamp(power, 'power');
  stamp(fp, 'fingerprint');
  register(parts, 'buttons', buttons);
  tag(parts, 'volume', vol);
  tag(parts, 'power', power);
  tag(parts, 'fingerprint', fp);
  tag(parts, 'earpiece', earpiece);
  tag(parts, 'antenna', antenna);
  register(parts, 'usbC', usbC);
  register(parts, 'speakerGrill', speakerGrill);
  tag(parts, 'bottomMic', bottomMic);
  register(parts, 'simTray', simTray);
  register(parts, 'motherboard', motherboard);
  register(parts, 'battery', battery);
  register(parts, 'batteryInner', batteryInner);
  register(parts, 'graphite', graphite);
  register(parts, 'coil', coilG);
  register(parts, 'magnets', magG);
  register(parts, 'speakerBottom', speakerBottom);
  register(parts, 'speakerTop', speakerTop);
  register(parts, 'haptic', haptic);

  enableShadow(root);

  function setFold(amount) {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    coverPivot.rotation.y = (1 - t) * Math.PI;
    const barrel = hinge.userData.barrel;
    if (barrel) {
      barrel.visible = t < 0.62;
      const s = 1 - t * 0.72;
      barrel.scale.set(s, 1, s);
    }
  }

  function setExplode(amount) {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    for (const obj of Object.values(parts)) {
      if (!obj.userData.restPos) continue;
      const local = smoothstep(obj.userData.delay, obj.userData.delay + 0.42, t);
      const rest = obj.userData.restPos;
      const off = obj.userData.explodePos;
      obj.position.set(rest.x + off.x * local, rest.y + off.y * local, rest.z + off.z * local);
      const rr = obj.userData.restRot;
      const er = obj.userData.explodeRot || [0, 0, 0];
      obj.rotation.set(rr.x + er[0] * local, rr.y + er[1] * local, rr.z + er[2] * local);
    }
    const showInnards = t > 0.12;
    graphite.visible = showInnards;
    coilG.visible = showInnards;
    magG.visible = showInnards;
    motherboard.visible = showInnards;
    battery.visible = showInnards;
    batteryInner.visible = showInnards;
    haptic.visible = showInnards;
    speakerBottom.visible = showInnards;
    speakerTop.visible = showInnards;
  }

  function setColorway(id) {
    const c = COLORWAYS[id];
    if (!c) return;
    materials.frame.color.set(c.frame);
    materials.back.color.set(c.back);
    materials.bar.color.set(c.bar);
    materials.button.color.set(c.button);
    materials.hingeMetal.color.set(c.frame);
  }

  setFold(0);
  setExplode(0);

  return { root, parts, materials, setFold, setExplode, setColorway };
}
