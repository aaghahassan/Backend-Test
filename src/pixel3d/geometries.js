import * as THREE from 'three';

export function extrudedRoundedRect(
  width,
  height,
  depth,
  radius,
  { bevel = 0.12, curveSegments = 14 } = {}
) {
  const r = Math.min(radius, width / 2 - 0.01, height / 2 - 0.01);
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.absarc(x + width - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + width, y + height - r);
  shape.absarc(x + width - r, y + height - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + height);
  shape.absarc(x + r, y + height - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);

  const bevelSize = Math.min(bevel, depth / 3);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(depth - bevelSize * 2, 0.05),
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 3,
    curveSegments,
  });
  geo.computeVertexNormals();
  geo.center();
  return geo;
}

export function roundedPlane(width, height, radius, curveSegments = 16) {
  const r = Math.min(radius, width / 2 - 0.01, height / 2 - 0.01);
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.absarc(x + width - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + width, y + height - r);
  shape.absarc(x + width - r, y + height - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + height);
  shape.absarc(x + r, y + height - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  const geo = new THREE.ShapeGeometry(shape, curveSegments);
  geo.computeVertexNormals();
  return geo;
}

export function stadiumGeometry(width, height, depth, { bevel = 0.2, curveSegments = 18 } = {}) {
  const r = height / 2;
  const shape = new THREE.Shape();
  const x0 = -width / 2 + r;
  const x1 = width / 2 - r;

  shape.absarc(x0, 0, r, Math.PI / 2, Math.PI * 1.5, false);
  shape.absarc(x1, 0, r, -Math.PI / 2, Math.PI / 2, false);

  const bevelSize = Math.min(bevel, depth / 3);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(depth - bevelSize * 2, 0.08),
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 3,
    curveSegments,
  });
  geo.computeVertexNormals();
  geo.center();
  return geo;
}

export function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function lerpKeys(keys, t, pick) {
  if (t <= keys[0].t) return pick(keys[0]);
  if (t >= keys[keys.length - 1].t) return pick(keys[keys.length - 1]);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t >= a.t && t <= b.t) {
      const u = smoothstep(a.t, b.t, t);
      const pa = pick(a);
      const pb = pick(b);
      if (Array.isArray(pa)) return pa.map((v, idx) => lerp(v, pb[idx], u));
      return lerp(pa, pb, u);
    }
  }
  return pick(keys[keys.length - 1]);
}
