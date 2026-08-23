import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  return { c, ctx };
}

function tex(c, { anisotropy = 16 } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

function paintPixelWallpaper(ctx, w, h, { punch, punchX, punchY } = {}) {
  const base = ctx.createLinearGradient(0, 0, w * 0.12, h);
  base.addColorStop(0, '#07080b');
  base.addColorStop(0.4, '#050506');
  base.addColorStop(1, '#020203');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  const orbs = [
    [w * 0.68, h * 0.18, w * 0.36, 'rgba(70, 76, 88, 0.1)'],
    [w * 0.24, h * 0.42, w * 0.4, 'rgba(40, 44, 52, 0.08)'],
    [w * 0.56, h * 0.7, w * 0.3, 'rgba(90, 96, 108, 0.06)'],
  ];
  for (const [x, y, r, col] of orbs) {
    const rad = ctx.createRadialGradient(x, y, 0, x, y, r);
    rad.addColorStop(0, col);
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);
  }

  const ridges = [
    [0.38, 0.18, 0.55, 0.14, -0.52, '#3a4048', '#16181c'],
    [0.68, 0.3, 0.48, 0.12, -0.46, '#2c3138', '#0e1014'],
    [0.24, 0.48, 0.44, 0.12, -0.4, '#262a30', '#0a0c10'],
    [0.58, 0.66, 0.5, 0.13, -0.48, '#32363c', '#121418'],
    [0.4, 0.86, 0.46, 0.12, -0.38, '#2a2e34', '#0c0e12'],
  ];
  for (const [nx, ny, nrx, nry, rot, hi, mid] of ridges) {
    const x = nx * w;
    const y = ny * h;
    const rx = nrx * w;
    const ry = nry * h;
    const rad = ctx.createRadialGradient(x - rx * 0.22, y - ry * 0.45, 4, x, y, rx);
    rad.addColorStop(0, hi);
    rad.addColorStop(0.28, mid);
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (punch) {
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(punchX ?? w / 2, punchY ?? h * 0.055, Math.max(18, w * 0.02), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWifiIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#fff';
  ctx.fillStyle = '#fff';
  ctx.lineWidth = s * 0.14;
  ctx.lineCap = 'round';
  for (const [r, a0] of [
    [s * 0.92, 0.55],
    [s * 0.62, 0.7],
    [s * 0.34, 0.85],
  ]) {
    ctx.beginPath();
    ctx.arc(0, s * 0.22, r, Math.PI + a0, -a0, false);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, s * 0.28, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSignalIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#fff';
  const barW = s * 0.18;
  const gap = s * 0.1;
  for (let i = 0; i < 4; i++) {
    const bh = s * (0.35 + i * 0.2);
    ctx.fillRect(i * (barW + gap) - s * 0.48, s * 0.42 - bh, barW, bh);
  }
  ctx.restore();
}

function drawBatteryIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const bw = s * 1.15;
  const bh = s * 0.62;
  ctx.fillStyle = '#3ddc84';
  roundRect(ctx, -bw / 2, -bh / 2, bw, bh, bh * 0.28);
  ctx.fill();
  ctx.fillStyle = '#3ddc84';
  ctx.fillRect(bw / 2, -bh * 0.18, s * 0.1, bh * 0.36);
  ctx.fillStyle = '#0b1f14';
  ctx.beginPath();
  ctx.moveTo(-s * 0.08, -s * 0.22);
  ctx.lineTo(s * 0.12, -s * 0.04);
  ctx.lineTo(s * 0.02, -s * 0.04);
  ctx.lineTo(s * 0.14, s * 0.22);
  ctx.lineTo(-s * 0.08, s * 0.02);
  ctx.lineTo(s * 0.02, s * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSunIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#fff';
  ctx.fillStyle = '#fff';
  ctx.lineWidth = s * 0.12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42);
    ctx.lineTo(Math.cos(a) * s * 0.58, Math.sin(a) * s * 0.58);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLockIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = s * 0.14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(0, -s * 0.18, s * 0.28, Math.PI, 0, false);
  ctx.stroke();
  roundRect(ctx, -s * 0.38, -s * 0.12, s * 0.76, s * 0.7, s * 0.16);
  ctx.stroke();
  ctx.restore();
}

function drawWalletIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = s * 0.1;
  ctx.lineJoin = 'round';
  roundRect(ctx, -s * 0.42, -s * 0.28, s * 0.84, s * 0.56, s * 0.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, -s * 0.06);
  ctx.lineTo(s * 0.42, -s * 0.06);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(s * 0.22, s * 0.1, s * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHomeIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = s * 0.1;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.38);
  ctx.lineTo(s * 0.4, -s * 0.02);
  ctx.lineTo(s * 0.4, s * 0.38);
  ctx.lineTo(-s * 0.4, s * 0.38);
  ctx.lineTo(-s * 0.4, -s * 0.02);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 0.12, s * 0.38);
  ctx.lineTo(-s * 0.12, s * 0.08);
  ctx.lineTo(s * 0.12, s * 0.08);
  ctx.lineTo(s * 0.12, s * 0.38);
  ctx.stroke();
  ctx.restore();
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x, y, octaves = 5) {
  let v = 0;
  let a = 0.5;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    v += a * valueNoise(x * f, y * f);
    a *= 0.5;
    f *= 2.03;
  }
  return v;
}

function noiseCanvas(size, { scale = 6, contrast = 0.22, mid = 170 } = {}) {
  const { c, ctx } = canvas(size, size);
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm(x / size * scale, y / size * scale);
      const v = Math.max(0, Math.min(255, mid + (n - 0.5) * 255 * contrast));
      const i = (y * size + x) * 4;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

export function createFrostMap(size = 1024) {
  const { c, ctx } = canvas(size, size);
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const broad = fbm(u * 5.5, v * 9);
      const fine = fbm(u * 42, v * 70, 4);
      const sparkle = hash2(x * 0.73, y * 1.17);
      const height = broad * 0.5 + fine * 0.38 + sparkle * 0.12;
      const rough = 0.58 + broad * 0.14 + fine * 0.1;
      const i = (y * size + x) * 4;
      d[i] = height * 255;
      d[i + 1] = rough * 255;
      d[i + 2] = 180;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = tex(c, { anisotropy: 8 });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2.8, 5.6);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

export function createBackTintMap(hex = '#9ea6b8', size = 1024) {
  const { c, ctx } = canvas(size, size);
  const base = new THREE.Color(hex);
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm(x / size * 4.5, y / size * 7.2);
      const m = fbm(x / size * 18, y / size * 22, 3);
      const lift = (n - 0.5) * 0.12 + (m - 0.5) * 0.04;
      const i = (y * size + x) * 4;
      d[i] = Math.max(0, Math.min(255, (base.r + lift * 0.85 + 0.012) * 255));
      d[i + 1] = Math.max(0, Math.min(255, (base.g + lift * 0.7) * 255));
      d[i + 2] = Math.max(0, Math.min(255, (base.b + lift * 0.55 - 0.01) * 255));
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = tex(c, { anisotropy: 8 });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function createLensCoatingTexture(size = 1024) {
  const { c, ctx } = canvas(size, size);
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.49;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.sqrt(dx * dx + dy * dy) / maxR;
      const i = (y * size + x) * 4;
      if (r > 1) {
        d[i] = 0;
        d[i + 1] = 0;
        d[i + 2] = 0;
        d[i + 3] = 0;
        continue;
      }
      const ring = 0.5 + 0.5 * Math.cos(r * 52);
      const coat = Math.pow(1 - r, 0.55);
      const iris = r < 0.22 ? 0 : 1;
      d[i] = (6 + coat * 16 + ring * 14) * iris;
      d[i + 1] = (9 + coat * 28 + ring * 10) * iris;
      d[i + 2] = (14 + coat * 40 + ring * 8) * iris;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const glint = ctx.createRadialGradient(cx - size * 0.18, cy - size * 0.2, 2, cx - size * 0.1, cy - size * 0.12, size * 0.22);
  glint.addColorStop(0, 'rgba(236, 244, 255, 0.55)');
  glint.addColorStop(0.22, 'rgba(190, 210, 235, 0.16)');
  glint.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glint;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#020305';
  ctx.beginPath();
  ctx.arc(cx, cy, maxR * 0.2, 0, Math.PI * 2);
  ctx.fill();

  const t = tex(c, { anisotropy: 16 });
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createFrostNormal(size = 1024, strength = 0.55) {
  const height = noiseCanvas(size, { scale: 14, contrast: 0.35, mid: 128 });
  const hctx = height.getContext('2d');
  const src = hctx.getImageData(0, 0, size, size).data;
  const { c, ctx } = canvas(size, size);
  const dst = ctx.createImageData(size, size);
  const d = dst.data;
  const sample = (x, y) => {
    const xx = ((x % size) + size) % size;
    const yy = ((y % size) + size) % size;
    return src[(yy * size + xx) * 4] / 255;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      let nx = -dx;
      let ny = -dy;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      const i = (y * size + x) * 4;
      d[i] = ((nx / len) * 0.5 + 0.5) * 255;
      d[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      d[i + 2] = ((nz / len) * 0.5 + 0.5) * 255;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(dst, 0, 0);
  const t = tex(c, { anisotropy: 8 });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2.4, 5);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

export function createStudioEquirect(w = 2048, h = 1024) {
  const { c, ctx } = canvas(w, h);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#8a9098');
  sky.addColorStop(0.22, '#3e444c');
  sky.addColorStop(0.5, '#1a1d22');
  sky.addColorStop(0.78, '#121418');
  sky.addColorStop(1, '#07080a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const softbox = (x, y, bw, bh, color, blur = 18) => {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.fillStyle = color;
    roundRect(ctx, x, y, bw, bh, Math.min(bw, bh) * 0.08);
    ctx.fill();
    ctx.restore();
  };

  // Three.js equirect: u≈0.25 is −Z (phone back), u≈0.75 is +Z (cover).
  softbox(w * 0.14, h * 0.18, w * 0.22, h * 0.28, '#ffffff', 42);
  softbox(w * 0.18, h * 0.22, w * 0.14, h * 0.18, '#f4f7fb', 12);
  softbox(w * 0.02, h * 0.34, w * 0.08, h * 0.16, '#dfe6ee', 24);
  softbox(w * 0.32, h * 0.12, w * 0.035, h * 0.22, '#ffffff', 10);
  softbox(w * 0.62, h * 0.24, w * 0.2, h * 0.22, '#e8eef6', 36);
  softbox(w * 0.88, h * 0.3, w * 0.08, h * 0.2, '#cdd6e2', 20);
  softbox(w * 0.46, h * 0.08, w * 0.06, h * 0.14, '#ffffff', 8);

  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

export function createScreenTexture() {
  const w = 1080;
  const h = 2364;
  const { c, ctx } = canvas(w, h);

  function draw() {
    ctx.clearRect(0, 0, w, h);
    paintPixelWallpaper(ctx, w, h, { punch: true });

    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.font = '500 42px Inter, Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('9:41', 72, 118);

    const iconY = 98;
    drawBatteryIcon(ctx, w - 86, iconY, 26);
    drawWifiIcon(ctx, w - 148, iconY, 20);
    drawSignalIcon(ctx, w - 200, iconY, 20);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6f7f9';
    ctx.font = '300 210px Outfit, Inter, sans-serif';
    ctx.fillText('9:41', w / 2, 520);
    ctx.font = '500 40px Inter, Segoe UI, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fillText('Wed, Aug 13  ·  68°', w / 2, 590);

    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(160, h - 280, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w - 160, h - 280, 48, 0, Math.PI * 2);
    ctx.fill();
    drawWalletIcon(ctx, 160, h - 280, 30);
    drawHomeIcon(ctx, w - 160, h - 280, 30);

    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    roundRect(ctx, w / 2 - 78, h - 86, 156, 8, 4);
    ctx.fill();
  }

  draw();
  const t = tex(c, { anisotropy: 16 });
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      draw();
      t.needsUpdate = true;
    });
  }
  return t;
}

export const INNER_PUNCH = { u: 0.918, v: 0.068 };

export function createInnerScreenTexture() {
  const w = 2048;
  const h = 2112;
  const { c, ctx } = canvas(w, h);
  const punchX = w * INNER_PUNCH.u;
  const punchY = h * INNER_PUNCH.v;

  function draw() {
    ctx.clearRect(0, 0, w, h);
    paintPixelWallpaper(ctx, w, h, { punch: true, punchX, punchY });

    const padX = 92;
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.font = '500 46px Inter, Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('9:30', padX, 108);

    const iconY = 88;
    drawBatteryIcon(ctx, w - padX - 18, iconY, 28);
    drawWifiIcon(ctx, w - padX - 78, iconY - 2, 22);
    drawSignalIcon(ctx, w - padX - 128, iconY - 2, 22);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4f5f7';
    ctx.font = '800 430px Outfit, Inter, sans-serif';
    const clockY = h * 0.38;
    ctx.fillText('09', w / 2, clockY);
    ctx.fillText('30', w / 2, clockY + 390);

    ctx.textAlign = 'left';
    ctx.font = '500 44px Inter, Segoe UI, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    const dateY = clockY + 470;
    const dateStr = 'Wed, Aug 13';
    const weatherStr = '68°F';
    const dateW = ctx.measureText(dateStr).width;
    const weatherW = ctx.measureText(weatherStr).width;
    const cluster = dateW + 78 + weatherW;
    const dateX = w / 2 - cluster / 2;
    ctx.fillText(dateStr, dateX, dateY);
    drawSunIcon(ctx, dateX + dateW + 32, dateY - 15, 22);
    ctx.fillText(weatherStr, dateX + dateW + 56, dateY);
    ctx.textAlign = 'center';

    const shortcutR = 52;
    const shortcutY = h - 228;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.arc(168, shortcutY, shortcutR, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w - 168, shortcutY, shortcutR, 0, Math.PI * 2);
    ctx.fill();
    drawWalletIcon(ctx, 168, shortcutY, 34);
    drawHomeIcon(ctx, w - 168, shortcutY, 34);

    drawLockIcon(ctx, w / 2, h - 168, 18);
    ctx.font = '500 34px Inter, Segoe UI, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.fillText('80%  •  Fully charged by 10:20 AM', w / 2, h - 118);

    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    roundRect(ctx, w / 2 - 92, h - 62, 184, 9, 5);
    ctx.fill();
  }

  draw();
  const t = tex(c);
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      draw();
      t.needsUpdate = true;
    });
  }
  return t;
}

export function createGoogleGTexture() {
  const s = 512;
  const { c, ctx } = canvas(s, s);
  ctx.clearRect(0, 0, s, s);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const pad = 28;
  const scale = (s - pad * 2) / 48;
  ctx.save();
  ctx.translate(pad, pad);
  ctx.scale(scale, scale);

  const pieces = [
    ['#cfd4dc', 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'],
    ['#eef1f5', 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'],
    ['#b8bec8', 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'],
    ['#dfe3ea', 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z'],
  ];

  for (const [color, d] of pieces) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  }
  ctx.restore();

  const t = tex(c);
  t.premultiplyAlpha = true;
  return t;
}

export function createG5PackageTexture() {
  const s = 1024;
  const { c, ctx } = canvas(s, s);

  ctx.fillStyle = '#32363c';
  ctx.fillRect(0, 0, s, s);

  const grain = ctx.getImageData(0, 0, s, s);
  const d = grain.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 22;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(grain, 0, 0);

  ctx.fillStyle = '#1c1e22';
  ctx.fillRect(0, 0, s, 22);
  ctx.fillRect(0, s - 22, s, 22);
  ctx.fillRect(0, 0, 22, s);
  ctx.fillRect(s - 22, 0, 22, s);

  function dataMatrix(x, y, size, cells) {
    const cell = size / cells;
    ctx.fillStyle = '#b8bcc2';
    ctx.fillRect(x - 2, y - 2, size + 4, size + 4);
    ctx.fillStyle = '#1c1e22';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#d0d4d8';
    for (let i = 0; i < cells; i++) {
      for (let j = 0; j < cells; j++) {
        const on = ((i * 13 + j * 7 + i * j) % 5) > 1;
        if (on) ctx.fillRect(x + j * cell, y + i * cell, cell - 0.4, cell - 0.4);
      }
    }
  }

  dataMatrix(40, 40, 88, 12);
  dataMatrix(40, 890, 80, 10);
  dataMatrix(890, 890, 72, 10);

  ctx.fillStyle = '#c5c9ce';
  ctx.textAlign = 'left';
  ctx.font = '600 28px Inter, Arial, sans-serif';
  ctx.fillText('SEC 346', 720, 70);
  ctx.fillText('K3KL4L4', 720, 106);
  ctx.fillText('OEM', 720, 142);
  ctx.font = '600 26px Inter, Arial, sans-serif';
  ctx.fillText('L8C', 48, 820);
  ctx.fillText('P.61', 430, 960);
  ctx.fillText('A2 2', 820, 430);
  ctx.fillText('BG', 820, 520);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f2f4f6';
  ctx.font = '800 340px Inter, Arial, sans-serif';
  ctx.fillText('G5', s / 2, s / 2 - 10);

  ctx.font = '600 42px Inter, Arial, sans-serif';
  ctx.fillStyle = '#d8dce0';
  ctx.fillText('TENSOR', s / 2, s / 2 + 210);

  ctx.beginPath();
  ctx.fillStyle = '#eceff3';
  ctx.arc(960, 960, 12, 0, Math.PI * 2);
  ctx.fill();

  return tex(c, { anisotropy: 16 });
}

export function createChipTexture(title, subtitle, bg = '#16181c') {
  const { c, ctx } = canvas(256, 256);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#2a2e34';
  ctx.fillRect(12, 12, 232, 232);
  ctx.fillStyle = '#0c0e12';
  ctx.fillRect(28, 28, 200, 200);
  ctx.fillStyle = '#c5c9ce';
  ctx.font = '700 34px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 124);
  ctx.fillStyle = '#9aa3ad';
  ctx.font = '500 18px Inter, sans-serif';
  ctx.fillText(subtitle, 128, 152);
  return tex(c);
}

export function createCapTexture() {
  const { c, ctx } = canvas(64, 32);
  ctx.fillStyle = '#c9b896';
  ctx.fillRect(0, 0, 64, 32);
  ctx.fillStyle = '#c5cdd4';
  ctx.fillRect(0, 0, 12, 32);
  ctx.fillRect(52, 0, 12, 32);
  ctx.fillStyle = '#9aa3ad';
  ctx.fillRect(11, 0, 2, 32);
  ctx.fillRect(51, 0, 2, 32);
  return tex(c);
}

export function createMotherboardTexture() {
  const s = 2048;
  const { c, ctx } = canvas(s, s);
  ctx.fillStyle = '#0c0d10';
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(42, 48, 40, 0.7)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 64; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 32);
    ctx.lineTo(s, i * 32);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i * 32, 0);
    ctx.lineTo(i * 32, s);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(90, 110, 70, 0.35)';
  ctx.lineWidth = 2;
  const traces = [
    [80, 200, 600, 200, 640, 280, 1200, 280],
    [100, 900, 400, 900, 480, 700, 900, 700],
    [1400, 120, 1400, 500, 1700, 500, 1700, 900],
    [200, 1600, 800, 1600, 860, 1400, 1500, 1400],
    [300, 400, 300, 800, 80, 800],
  ];
  for (const pts of traces) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke();
  }

  ctx.fillStyle = '#c9a24a';
  for (let i = 0; i < 220; i++) {
    const x = 40 + ((i * 97) % 1960);
    const y = 40 + ((i * 53) % 1960);
    ctx.fillRect(x, y, 6, 10);
  }

  ctx.fillStyle = '#e8eaed';
  ctx.font = '600 42px Inter, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('AT&S  HX8  SH  •  •', 620, 1680);
  ctx.font = '500 36px Inter, Arial, sans-serif';
  ctx.fillText('94V-0   08 . 2', 620, 1740);
  ctx.fillText('2526   RU  us', 620, 1796);

  ctx.fillStyle = '#e8eaed';
  ctx.fillRect(470, 1650, 110, 110);
  ctx.fillStyle = '#111';
  ctx.fillRect(476, 1656, 98, 98);
  ctx.fillStyle = '#eee';
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 10; j++) {
      if (((i * 11 + j * 5) % 3) !== 0) ctx.fillRect(480 + j * 9, 1660 + i * 9, 8, 8);
    }
  }

  return tex(c, { anisotropy: 16 });
}

export function createBatteryTexture() {
  const { c, ctx } = canvas(512, 640);
  ctx.fillStyle = '#121316';
  ctx.fillRect(0, 0, 512, 640);

  ctx.fillStyle = '#8b9098';
  ctx.font = '700 42px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Google', 256, 220);
  ctx.fillStyle = '#c5c9ce';
  ctx.font = '600 36px Outfit, sans-serif';
  ctx.fillText('4870 mAh', 256, 280);
  ctx.fillStyle = '#6a7078';
  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillText('Li-Polymer  ·  3.87 V', 256, 330);
  ctx.fillText('Pixel 10 Pro', 256, 368);

  ctx.fillStyle = '#1e8e4e';
  roundRect(ctx, 36, 500, 440, 54, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('SERVICE PULL TAB', 256, 535);

  return tex(c);
}

export function createPcbTexture() {
  const { c, ctx } = canvas(512, 512);
  ctx.fillStyle = '#0f1a14';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(40, 90, 55, 0.9)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 22);
    ctx.lineTo(512, i * 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i * 22, 0);
    ctx.lineTo(i * 22, 512);
    ctx.stroke();
  }

  ctx.fillStyle = '#d4a017';
  for (let i = 0; i < 80; i++) {
    const x = (i * 67) % 500;
    const y = (i * 41) % 500;
    ctx.fillRect(x, y, 4, 4);
  }

  ctx.strokeStyle = 'rgba(80, 180, 110, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 80);
  ctx.lineTo(200, 80);
  ctx.lineTo(220, 140);
  ctx.lineTo(480, 140);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(40, 400);
  ctx.lineTo(300, 400);
  ctx.lineTo(340, 300);
  ctx.stroke();

  return tex(c);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
