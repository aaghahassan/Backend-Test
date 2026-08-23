import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  return { c, ctx };
}

function tex(c, { anisotropy = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
}

export function createScreenTexture() {
  const w = 768;
  const h = 1716;
  const { c, ctx } = canvas(w, h);

  // Deep OLED wallpaper — cool Pixel-like teal/ink wash
  const base = ctx.createLinearGradient(0, 0, w * 0.2, h);
  base.addColorStop(0, '#0a1628');
  base.addColorStop(0.35, '#12304a');
  base.addColorStop(0.7, '#0c1c30');
  base.addColorStop(1, '#060b14');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Soft luminous orbs (abstract wallpaper depth)
  const orbs = [
    [w * 0.72, h * 0.18, 280, 'rgba(70, 140, 200, 0.45)'],
    [w * 0.22, h * 0.42, 320, 'rgba(40, 90, 140, 0.35)'],
    [w * 0.55, h * 0.62, 260, 'rgba(90, 170, 190, 0.28)'],
    [w * 0.35, h * 0.82, 220, 'rgba(50, 100, 150, 0.3)'],
  ];
  for (const [x, y, r, col] of orbs) {
    const rad = ctx.createRadialGradient(x, y, 0, x, y, r);
    rad.addColorStop(0, col);
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle film grain for OLED texture
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  for (let i = 0; i < data.length; i += 16) {
    const n = (Math.random() - 0.5) * 8;
    data[i] = Math.min(255, Math.max(0, data[i] + n));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);

  // Status bar
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '600 34px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('9:41', 48, 58);
  ctx.font = '500 26px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('5G  ●●●○  86%', w - 48, 56);

  // Soft clock / At a Glance card
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  roundRect(ctx, 48, 220, w - 96, 210, 36);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.font = '300 120px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('9:41', 72, 340);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '500 28px system-ui, sans-serif';
  ctx.fillText('Saturday · Clear 24°', 78, 390);

  // Dock glow
  const dock = ctx.createLinearGradient(0, h - 220, 0, h - 40);
  dock.addColorStop(0, 'rgba(255,255,255,0)');
  dock.addColorStop(0.5, 'rgba(255,255,255,0.06)');
  dock.addColorStop(1, 'rgba(255,255,255,0.1)');
  ctx.fillStyle = dock;
  roundRect(ctx, 64, h - 190, w - 128, 110, 40);
  ctx.fill();

  // App icon dots in dock
  const icons = ['#8ab4f8', '#f28b82', '#81c995', '#fdd663'];
  icons.forEach((col, i) => {
    const x = 140 + i * 130;
    const y = h - 135;
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });

  // Punch-hole camera cutout
  const hx = w / 2;
  const hy = 88;
  ctx.beginPath();
  ctx.arc(hx, hy, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#050608';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hx, hy, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#0a121c';
  ctx.fill();
  const lens = ctx.createRadialGradient(hx - 4, hy - 4, 2, hx, hy, 18);
  lens.addColorStop(0, '#1a3048');
  lens.addColorStop(0.6, '#0c1828');
  lens.addColorStop(1, '#05080e');
  ctx.beginPath();
  ctx.arc(hx, hy, 16, 0, Math.PI * 2);
  ctx.fillStyle = lens;
  ctx.fill();

  // Edge vignette (panel falloff)
  const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, h * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  const t = tex(c, { anisotropy: 16 });
  return t;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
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
    [
      '#EA4335',
      'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z',
    ],
    [
      '#4285F4',
      'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z',
    ],
    [
      '#FBBC05',
      'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z',
    ],
    [
      '#34A853',
      'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z',
    ],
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
