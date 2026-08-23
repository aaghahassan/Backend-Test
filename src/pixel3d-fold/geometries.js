import * as THREE from 'three';

function clampCorner(r, width, height) {
  return Math.min(Math.max(r, 0), width / 2 - 0.01, height / 2 - 0.01);
}

export function addRoundRect(shape, width, height, radii) {
  const x = -width / 2;
  const y = -height / 2;
  const tl = clampCorner(radii.tl ?? radii, width, height);
  const tr = clampCorner(radii.tr ?? radii, width, height);
  const br = clampCorner(radii.br ?? radii, width, height);
  const bl = clampCorner(radii.bl ?? radii, width, height);

  shape.moveTo(x + bl, y);
  shape.lineTo(x + width - br, y);
  if (br > 0.04) shape.absarc(x + width - br, y + br, br, -Math.PI / 2, 0, false);
  else shape.lineTo(x + width, y);
  shape.lineTo(x + width, y + height - tr);
  if (tr > 0.04) shape.absarc(x + width - tr, y + height - tr, tr, 0, Math.PI / 2, false);
  else shape.lineTo(x + width, y + height);
  shape.lineTo(x + tl, y + height);
  if (tl > 0.04) shape.absarc(x + tl, y + height - tl, tl, Math.PI / 2, Math.PI, false);
  else shape.lineTo(x, y + height);
  shape.lineTo(x, y + bl);
  if (bl > 0.04) shape.absarc(x + bl, y + bl, bl, Math.PI, Math.PI * 1.5, false);
  else shape.lineTo(x, y);
}

export function leafRadii(outerR, hingeR, hingeSide) {
  if (hingeSide === 'right') return { tl: outerR, tr: hingeR, br: hingeR, bl: outerR };
  return { tl: hingeR, tr: outerR, br: outerR, bl: hingeR };
}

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

export function extrudedLeaf(width, height, depth, radii, { bevel = 0.12, curveSegments = 16 } = {}) {
  const shape = new THREE.Shape();
  addRoundRect(shape, width, height, radii);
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

export function roundedPlaneCorners(width, height, radii, curveSegments = 18) {
  const shape = new THREE.Shape();
  addRoundRect(shape, width, height, radii);
  const geo = new THREE.ShapeGeometry(shape, curveSegments);
  geo.computeVertexNormals();
  return geo;
}

function roundedRectPath(shape, width, height, radius) {
  const r = Math.min(radius, width / 2 - 0.01, height / 2 - 0.01);
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.absarc(x + width - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + width, y + height - r);
  shape.absarc(x + width - r, y + height - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + height);
  shape.absarc(x + r, y + height - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
}

export function roundedRectRim(width, height, depth, radius, thickness = 0.55, { bevel = 0.06, curveSegments = 22 } = {}) {
  const shape = new THREE.Shape();
  roundedRectPath(shape, width, height, radius);
  const inner = new THREE.Path();
  const iw = width - thickness * 2;
  const ih = height - thickness * 2;
  const ir = Math.max(radius - thickness, 0.15);
  const hx = -iw / 2;
  const hy = -ih / 2;
  inner.moveTo(hx + ir, hy);
  inner.absarc(hx + ir, hy + ir, ir, -Math.PI / 2, Math.PI, true);
  inner.lineTo(hx, hy + ih - ir);
  inner.absarc(hx + ir, hy + ih - ir, ir, Math.PI, Math.PI / 2, true);
  inner.lineTo(hx + iw - ir, hy + ih);
  inner.absarc(hx + iw - ir, hy + ih - ir, ir, Math.PI / 2, 0, true);
  inner.lineTo(hx + iw, hy + ir);
  inner.absarc(hx + iw - ir, hy + ir, ir, 0, -Math.PI / 2, true);
  shape.holes.push(inner);

  const bevelSize = Math.min(bevel, depth / 3);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(depth - bevelSize * 2, 0.05),
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments,
  });
  geo.computeVertexNormals();
  geo.center();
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
