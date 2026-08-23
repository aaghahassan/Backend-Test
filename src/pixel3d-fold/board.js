import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createCapTexture, createG5PackageTexture, createMotherboardTexture } from './textures.js';

function mat(params) {
  return new THREE.MeshPhysicalMaterial({ roughness: 0.4, metalness: 0.1, ...params });
}

function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function boardOutline() {
  const s = new THREE.Shape();
  const p = [
    [-27, 25],
    [-10, 25],
    [-6, 21],
    [8, 21],
    [14, 25],
    [27, 25],
    [27, 10],
    [23, 5],
    [23, -4],
    [27, -10],
    [27, -18],
    [20, -25],
    [6, -25],
    [2, -21],
    [-8, -25],
    [-27, -20],
    [-27, -8],
    [-22, -2],
    [-27, 8],
    [-27, 18],
  ];
  s.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) s.lineTo(p[i][0], p[i][1]);
  s.closePath();
  return s;
}

function createFpc(length, materials, vertical = false) {
  const g = new THREE.Group();
  const w = vertical ? 2.2 : length;
  const h = vertical ? length : 2.2;
  const housing = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.85), mat({ color: '#1a1c20', roughness: 0.45, metalness: 0.2 }));
  g.add(housing);
  const pins = Math.max(8, Math.floor(length / 0.45));
  const pinGeo = new THREE.BoxGeometry(0.16, 0.7, 0.12);
  for (let i = 0; i < pins; i++) {
    const t = (i / (pins - 1) - 0.5) * (length - 0.5);
    const pin = new THREE.Mesh(pinGeo, materials.gold);
    if (vertical) pin.position.set(0, t, 0.48);
    else pin.position.set(t, 0, 0.48);
    g.add(pin);
  }
  const latch = new THREE.Mesh(
    new THREE.BoxGeometry(vertical ? 2.4 : length + 0.2, vertical ? length + 0.2 : 0.35, 0.18),
    mat({ color: '#3a3d44', roughness: 0.35, metalness: 0.5 })
  );
  latch.position.z = 0.52;
  if (vertical) latch.position.x = 0.9;
  else latch.position.y = 1.05;
  g.add(latch);
  return g;
}

function createShieldCan(w, h, d, materials) {
  const g = new THREE.Group();
  const lid = new THREE.Mesh(
    new RoundedBoxGeometry(w, h, d, 2, 0.15),
    materials.shield
  );
  g.add(lid);
  const lip = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.25, h + 0.25, 0.12),
    materials.shield
  );
  lip.position.z = -d / 2 + 0.04;
  g.add(lip);
  return g;
}

const dummy = new THREE.Object3D();

function addSmdField(parent, ox, oy, areaW, areaH, count, seed, capMat, resMat) {
  const rand = rng(seed);
  const capGeo = new THREE.BoxGeometry(0.55, 0.28, 0.26);
  const resGeo = new THREE.BoxGeometry(0.4, 0.18, 0.12);
  const caps = new THREE.InstancedMesh(capGeo, capMat, count);
  const res = new THREE.InstancedMesh(resGeo, resMat, Math.floor(count * 0.7));
  caps.castShadow = true;
  res.castShadow = true;

  for (let i = 0; i < count; i++) {
    dummy.position.set(ox + (rand() - 0.5) * areaW, oy + (rand() - 0.5) * areaH, 0.22);
    dummy.rotation.set(0, 0, rand() > 0.5 ? 0 : Math.PI / 2);
    dummy.updateMatrix();
    caps.setMatrixAt(i, dummy.matrix);
  }
  for (let i = 0; i < res.count; i++) {
    dummy.position.set(ox + (rand() - 0.5) * areaW, oy + (rand() - 0.5) * areaH, 0.14);
    dummy.rotation.set(0, 0, rand() > 0.55 ? 0 : Math.PI / 2);
    dummy.updateMatrix();
    res.setMatrixAt(i, dummy.matrix);
  }
  parent.add(caps, res);
}

function createG5Package(materials) {
  const g = new THREE.Group();
  const size = 12.4;

  const underfill = new THREE.Mesh(
    new RoundedBoxGeometry(size + 0.7, size + 0.7, 0.18, 2, 0.2),
    mat({ color: '#0a0a0c', roughness: 0.25, metalness: 0.15, clearcoat: 0.4 })
  );
  underfill.position.z = 0.12;
  g.add(underfill);

  const g5Map = createG5PackageTexture();
  const body = new THREE.Mesh(
    new RoundedBoxGeometry(size, size, 0.82, 2, 0.18),
    mat({
      color: '#ffffff',
      roughness: 0.62,
      metalness: 0.12,
      map: g5Map,
    })
  );
  body.position.z = 0.62;
  g.add(body);

  const top = new THREE.Mesh(
    new THREE.PlaneGeometry(size - 0.35, size - 0.35),
    mat({
      map: g5Map,
      color: '#ffffff',
      roughness: 0.45,
      metalness: 0.06,
    })
  );
  top.position.z = 1.05;
  g.add(top);

  const lip = new THREE.Mesh(
    new THREE.BoxGeometry(size + 0.08, size + 0.08, 0.12),
    mat({ color: '#141518', roughness: 0.2, metalness: 0.25, clearcoat: 0.6 })
  );
  lip.position.z = 0.28;
  g.add(lip);

  const ballGeo = new THREE.SphereGeometry(0.16, 8, 6);
  const cols = 14;
  const balls = new THREE.InstancedMesh(ballGeo, materials.gold, cols * cols);
  const span = size - 1.4;
  let n = 0;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < cols; j++) {
      dummy.position.set(-span / 2 + (i / (cols - 1)) * span, -span / 2 + (j / (cols - 1)) * span, -0.02);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      balls.setMatrixAt(n++, dummy.matrix);
    }
  }
  g.add(balls);
  return g;
}

export function createMotherboard(materials) {
  const g = new THREE.Group();

  const boardMat = mat({
    color: '#111214',
    roughness: 0.78,
    metalness: 0.08,
    map: createMotherboardTexture(),
  });
  const geo = new THREE.ExtrudeGeometry(boardOutline(), {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 1,
  });
  geo.center();
  const board = new THREE.Mesh(geo, boardMat);
  board.castShadow = true;
  board.receiveShadow = true;
  g.add(board);

  const silk = new THREE.Mesh(
    new THREE.ShapeGeometry(boardOutline()),
    mat({
      map: createMotherboardTexture(),
      roughness: 0.78,
      metalness: 0.08,
    })
  );
  silk.position.z = 0.38;
  g.add(silk);

  const capMat = mat({ map: createCapTexture(), roughness: 0.35, metalness: 0.45 });
  const resMat = mat({ color: '#1a1c20', roughness: 0.5, metalness: 0.2 });
  addSmdField(g, -8, 10, 22, 16, 90, 7, capMat, resMat);
  addSmdField(g, 12, 8, 16, 14, 70, 13, capMat, resMat);
  addSmdField(g, 10, -12, 18, 12, 60, 21, capMat, resMat);
  addSmdField(g, -12, -8, 16, 12, 55, 29, capMat, resMat);

  const g5 = createG5Package(materials);
  g5.position.set(-2, -6, 0.42);
  g.add(g5);

  const titan = new THREE.Mesh(
    new RoundedBoxGeometry(5.2, 5.2, 0.65, 2, 0.12),
    materials.titan
  );
  titan.position.set(-18, -10, 0.55);
  g.add(titan);

  const shields = [
    [16, -8, 10, 7, 0.95],
    [17, 2, 8, 6, 0.8],
    [16, 12, 9, 5.5, 0.7],
    [-16, 14, 11, 6, 0.75],
  ];
  for (const [x, y, bw, bh, bd] of shields) {
    const can = createShieldCan(bw, bh, bd, materials);
    can.position.set(x, y, bd / 2 + 0.4);
    g.add(can);
  }

  const fpcA = createFpc(10, materials, false);
  fpcA.position.set(-4, 14, 0.8);
  const fpcB = createFpc(8.5, materials, false);
  fpcB.position.set(8, 14.5, 0.8);
  const fpcC = createFpc(9, materials, true);
  fpcC.position.set(-24, 2, 0.8);
  const fpcD = createFpc(7.5, materials, true);
  fpcD.position.set(24, 8, 0.8);
  const fpcE = createFpc(8, materials, true);
  fpcE.position.set(24, -6, 0.8);
  g.add(fpcA, fpcB, fpcC, fpcD, fpcE);

  const holeMat = mat({ color: '#0a0a0c', roughness: 0.7 });
  const ringMat = materials.gold;
  const holes = [
    [-22, 20],
    [0, 22],
    [22, 20],
    [-22, -4],
    [20, -20],
  ];
  for (const [x, y] of holes) {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.1, 20), holeMat);
    hole.rotation.x = Math.PI / 2;
    hole.position.set(x, y, 0);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.12, 24), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, y, 0.4);
    g.add(hole, ring);
  }

  const mic = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.3, 0.7, 24),
    mat({ color: '#c5c9ce', metalness: 0.9, roughness: 0.22 })
  );
  mic.rotation.x = Math.PI / 2;
  mic.position.set(-20, 18, 0.55);
  g.add(mic);

  return g;
}
