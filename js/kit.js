// 幾何與材質工具：把大量零件依材質合併成少數網格，讓一座廟只需幾十次繪製
import * as T from '../vendor/three.min.js';

export const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(20260);
export const rr = (a, b) => a + (b - a) * rnd();
export const pick = a => a[Math.floor(rnd() * a.length)];
const TAU = Math.PI * 2;

/* ---------- 程式繪製貼圖 ---------- */
function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h); return c;
}
export function texOf(c, { repeat = true, srgb = true } = {}) {
  const t = new T.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8; return t;
}
function speckle(g, w, h, n, cols, smin, smax, a = .5) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * rnd(); g.fillStyle = pick(cols);
    const s = rr(smin, smax); g.fillRect(rnd() * w, rnd() * h, s, s);
  }
  g.globalAlpha = 1;
}
function blotch(g, w, h, n, cols, r, a) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, q = rr(r * .4, r);
    for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q);
      const c = pick(cols); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x + ox - q, y + oy - q, q * 2, q * 2);
    }
  }
  g.globalAlpha = 1;
}
const D = {
  stone: () => canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#d6d2ca'; g.fillRect(0, 0, w, h);
    blotch(g, w, h, 30, ['#bdb8ae', '#e6e2da', '#aaa59b'], 120, .35);
    speckle(g, w, h, 9000, ['#8d8880', '#fff', '#77726b', '#b9a999'], 1, 2.5, .5);
    g.strokeStyle = 'rgba(70,64,58,.55)'; g.lineWidth = 2.5;
    for (let r = 0; r < 4; r++) {
      const y = r * 128; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      for (let k = 0; k < 2; k++) { const x = (k * 256 + (r % 2) * 128); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 128); g.stroke(); }
    }
  }),
  pave: () => canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#c9c1b4'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
      const o = (y % 2) * 64; g.fillStyle = pick(['#cdc5b8', '#c2baad', '#d3ccbf', '#bcb4a8', '#c8bfae']);
      g.fillRect((x * 128 + o) % w + 1.5, y * 64 + 1.5, 125, 61);
      if (x * 128 + o + 128 > w) g.fillRect(1.5 - 64, y * 64 + 1.5, 125, 61);
    }
    blotch(g, w, h, 26, ['#8f877b', '#e8e2d7'], 90, .22);
    speckle(g, w, h, 6000, ['#7d766b', '#f0ebe0'], 1, 2.5, .35);
  }),
  brickpave: () => canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#7e4a3a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      g.fillStyle = pick(['#a4583f', '#b06549', '#97503a', '#ad5d44', '#9c5540']);
      g.fillRect(x * 64 + 1.5, y * 64 + 1.5, 61, 61);
    }
    blotch(g, w, h, 20, ['#5d3429', '#cb8a6d'], 90, .22); speckle(g, w, h, 5000, ['#5a3228', '#d49a80'], 1, 2, .35);
  }),
  brick: () => canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#cbb9a4'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) {
      g.fillStyle = pick(['#a8452f', '#b5523a', '#9b3f2b', '#ae4c35', '#bb5b41']);
      g.fillRect(x * 64 + (y % 2) * 32 + 1.5, y * 32 + 1.5, 61, 29);
    }
    speckle(g, w, h, 6000, ['#6b281a', '#d9917b'], 1, 2.5, .35);
  }),
  plaster: () => canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#efece6'; g.fillRect(0, 0, w, h);
    blotch(g, w, h, 34, ['#cfc8bd', '#fff', '#b9b0a4'], 130, .25); speckle(g, w, h, 5000, ['#bdb5a8', '#fff'], 1, 2, .3);
    for (let i = 0; i < 40; i++) { g.globalAlpha = .07; g.fillStyle = '#6d6257'; g.fillRect(rnd() * w, 0, rr(2, 9), rr(60, 420)); } g.globalAlpha = 1;
  }),
  wood: () => canvas(256, 512, (g, w, h) => {
    g.fillStyle = '#dcd2c6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      g.globalAlpha = rr(.05, .28); g.strokeStyle = pick(['#6d5a48', '#fff', '#8c7762']); g.lineWidth = rr(.6, 2.4);
      const x = rnd() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rr(-6, 6), h * .3, x + rr(-6, 6), h * .7, x, h); g.stroke();
    } g.globalAlpha = 1;
  }),
  // 金漆木雕：捲草、花鳥、瑞獸剪影
  carve: () => canvas(512, 256, (g, w, h) => {
    g.fillStyle = '#5f1613'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#184c43'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
    g.strokeStyle = '#e2b04a'; g.lineWidth = 5; g.strokeRect(-9, 18, w + 18, h - 36);
    for (let p = 0; p < 4; p++) {
      const x = p * 128 + 64; g.save(); g.translate(x, h / 2);
      g.strokeStyle = '#8a5c18'; g.lineWidth = 3; g.strokeRect(-58, -82, 116, 164);
      for (let i = 0; i < 26; i++) {
        const a = rnd() * TAU, r = rr(8, 62), px = Math.cos(a) * r * .8, py = Math.sin(a) * r * 1.15;
        g.fillStyle = pick(['#f0c65f', '#d79a35', '#ffdf8d', '#b97a24', '#2c7a63', '#c43a2b']);
        g.beginPath(); g.ellipse(px, py, rr(5, 13), rr(3, 8), rnd() * 6, 0, TAU); g.fill();
      }
      g.strokeStyle = '#ffe19a'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-40, 46); g.bezierCurveTo(-60, -30, 10, 30, 0, -20); g.bezierCurveTo(-8, -60, 50, -60, 38, -8); g.stroke();
      g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(38, -12, 9, 0, TAU); g.fill(); g.restore();
    }
  }),
  // 梁枋彩繪
  paint: () => canvas(512, 128, (g, w, h) => {
    g.fillStyle = '#17324f'; g.fillRect(0, 0, w, h);
    for (let p = 0; p < 2; p++) {
      const x = p * 256;
      g.fillStyle = '#a32820'; g.fillRect(x, 10, 62, h - 20); g.fillStyle = '#1c6a58'; g.fillRect(x + 194, 10, 62, h - 20);
      g.fillStyle = '#efe4c8'; g.beginPath(); g.moveTo(x + 66, 64); g.lineTo(x + 88, 16); g.lineTo(x + 168, 16); g.lineTo(x + 190, 64); g.lineTo(x + 168, 112); g.lineTo(x + 88, 112); g.fill();
      g.strokeStyle = '#d8a63c'; g.lineWidth = 4; g.stroke();
      for (let i = 0; i < 9; i++) { g.fillStyle = pick(['#2d5d4a', '#7a2c22', '#33506e', '#a5762c', '#1f1f1f']); g.beginPath(); g.ellipse(x + rr(92, 164), rr(34, 98), rr(3, 9), rr(6, 15), rnd(), 0, TAU); g.fill(); }
      for (let i = 0; i < 6; i++) { g.strokeStyle = '#e9bd55'; g.lineWidth = 3; g.beginPath(); g.arc(x + 31 + (i % 2) * 194, 30 + (i >> 1) * 34, 11, 0, 4.6); g.stroke(); }
    }
    g.fillStyle = '#d8a63c'; g.fillRect(0, 2, w, 6); g.fillRect(0, h - 8, w, 6);
  }),
  // 剪黏：彩瓷花葉
  ceramic: () => canvas(512, 256, (g, w, h) => {
    g.fillStyle = '#e8e2d0'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f7f6b'; g.fillRect(0, 0, w, 20); g.fillRect(0, h - 20, w, 20);
    for (let i = 0; i < 60; i++) {
      const x = rnd() * w, y = rr(36, h - 36), c = pick(['#d2402e', '#e7a92f', '#2a73a8', '#2d9168', '#d9689a', '#f4efe2', '#6d3f93']);
      const n = 6, R = rr(10, 24);
      for (const ox of [0, w, -w]) for (let k = 0; k < n; k++) { const a = k / n * TAU; g.fillStyle = c; g.beginPath(); g.ellipse(x + ox + Math.cos(a) * R * .6, y + Math.sin(a) * R * .6, R * .55, R * .28, a, 0, TAU); g.fill(); g.strokeStyle = 'rgba(40,30,20,.45)'; g.lineWidth = 1; g.stroke(); }
      g.fillStyle = '#ffd766'; g.beginPath(); g.arc(x, y, R * .25, 0, TAU); g.fill();
    }
  }),
  // 石雕堵：浮雕人物花鳥
  relief: () => canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#9b9a94'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 6000, ['#6e6d68', '#c9c8c2'], 1, 2.5, .4);
    const frame = (x, y, a, b) => { g.strokeStyle = '#5d5c57'; g.lineWidth = 6; g.strokeRect(x, y, a, b); g.strokeStyle = '#cfcec7'; g.lineWidth = 2.5; g.strokeRect(x + 7, y + 7, a - 14, b - 14); };
    const leaf = (x, y, s) => { for (let i = 0; i < 9; i++) { const a = rnd() * TAU, d = rnd() * s; const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; g.fillStyle = 'rgba(48,47,44,.6)'; g.beginPath(); g.ellipse(px + 3, py + 4, s * .28, s * .15, a, 0, TAU); g.fill(); g.fillStyle = pick(['#d3d2cb', '#bcbbb4', '#e2e1da']); g.beginPath(); g.ellipse(px, py, s * .28, s * .14, a, 0, TAU); g.fill(); } };
    frame(14, 14, 484, 70); frame(14, 98, 484, 300); frame(14, 412, 484, 86);
    for (let i = 0; i < 7; i++) leaf(60 + i * 65, 49, 24); for (let i = 0; i < 7; i++) leaf(60 + i * 65, 455, 28);
    for (let i = 0; i < 22; i++) leaf(rr(60, 450), rr(140, 360), 34);
    for (const x of [140, 256, 372]) { g.fillStyle = 'rgba(48,47,44,.6)'; g.fillRect(x - 22, 210, 52, 150); g.fillStyle = '#d9d8d1'; g.beginPath(); g.arc(x, 190, 19, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 14, 208); g.lineTo(x + 14, 208); g.lineTo(x + 34, 362); g.lineTo(x - 34, 362); g.fill(); g.strokeStyle = '#8b8a83'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 6 + k * 4, 215); g.lineTo(x - 26 + k * 17, 356); g.stroke(); } }
  }),
  // 門神（左右各一扇）
  gods: () => canvas(1024, 1024, (g, w, h) => {
    for (let s = 0; s < 2; s++) {
      g.save(); g.translate(s * 512, 0); if (s) { g.translate(512, 0); g.scale(-1, 1); }
      g.fillStyle = '#7d1712'; g.fillRect(0, 0, 512, h); g.strokeStyle = '#d9a441'; g.lineWidth = 12; g.strokeRect(20, 20, 472, h - 40);
      const E = (x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
      const P = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
      E(256, 215, 150, 150, '#e2b95a'); E(256, 215, 132, 132, s ? '#24584d' : '#2b4d74');
      for (const x of [110, 165, 350, 405]) P('#e9d8b0', [x, 60], [x + 36, 110], [x + 12, 330], [x - 8, 330]);
      P(s ? '#1f5d50' : '#274a78', [140, 380], [372, 380], [440, 900], [72, 900]);
      P('#c8892e', [170, 340], [342, 340], [356, 610], [156, 610]);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) E(186 + x * 28 + (y % 2) * 8, 365 + y * 28, 13, 11, y % 2 ? '#f0cd74' : '#9d6420');
      P('#b8322a', [150, 610], [362, 610], [336, 860], [256, 900], [176, 860]); P('#f0dca0', [236, 600], [276, 600], [290, 880], [222, 880]);
      E(118, 420, 62, 46, '#d29a3a', .5); E(394, 420, 62, 46, '#d29a3a', -.5);
      E(256, 465, 52, 52, '#f2d27c'); E(256, 465, 36, 36, '#a42720');
      E(256, 232, 74, 88, s ? '#a8523c' : '#f0cfae');
      P('#1b1514', [196, 262], [316, 262], [300, 372], [256, 412], [212, 372]); E(256, 268, 26, 9, '#8e2a20');
      for (const x of [228, 284]) { E(x, 222, 15, 10, '#fff'); E(x, 222, 7, 8, '#111'); g.strokeStyle = '#111'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 20, 200); g.lineTo(x + 20, 192); g.stroke(); }
      P('#d9a441', [172, 190], [190, 108], [256, 70], [322, 108], [340, 190], [256, 165]); E(256, 118, 20, 20, '#c3332a');
      g.fillStyle = '#5a3a1e'; g.fillRect(414, 150, 16, 720); P('#dfe3e4', [422, 60], [452, 150], [422, 190], [392, 150]);
      P('#231a18', [120, 880], [220, 880], [212, 960], [96, 960]); P('#231a18', [292, 880], [392, 880], [416, 960], [300, 960]);
      g.strokeStyle = '#efc766'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(90 + i * 60, 900); g.quadraticCurveTo(112 + i * 55, 760, 130 + i * 50, 640); g.stroke(); }
      g.restore();
    }
  }),
  studs: () => canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#b3211b'; g.fillRect(0, 0, w, h); blotch(g, w, h, 12, ['#8c1713', '#cf3b31'], 160, .3);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) { const X = 43 + x * 85.3, Y = 30 + y * 56.5; g.fillStyle = 'rgba(40,0,0,.5)'; g.beginPath(); g.arc(X + 3, Y + 4, 15, 0, TAU); g.fill(); const q = g.createRadialGradient(X - 5, Y - 5, 1, X, Y, 15); q.addColorStop(0, '#fff0bd'); q.addColorStop(1, '#b8822a'); g.fillStyle = q; g.beginPath(); g.arc(X, Y, 14, 0, TAU); g.fill(); }
    g.fillStyle = '#54100d'; g.fillRect(254, 0, 4, h);
  }),
  lattice: () => canvas(256, 512, (g, w, h) => {
    g.fillStyle = '#7c1a15'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1210'; g.fillRect(24, 24, 208, 290);
    g.strokeStyle = '#c79238'; g.lineWidth = 7;
    for (let i = -8; i < 14; i++) { g.save(); g.beginPath(); g.rect(24, 24, 208, 290); g.clip(); g.beginPath(); g.moveTo(i * 36, 24); g.lineTo(i * 36 + 290, 314); g.moveTo(i * 36 + 290 - 290, 314); g.lineTo(i * 36 + 290, 24); g.stroke(); g.restore(); }
    g.strokeRect(24, 24, 208, 290); g.strokeRect(24, 334, 208, 150); g.fillStyle = '#d9a441'; g.beginPath(); g.ellipse(128, 409, 62, 38, 0, 0, TAU); g.fill();
  }),
  asphalt: () => canvas(256, 256, (g, w, h) => { g.fillStyle = '#5c5e60'; g.fillRect(0, 0, w, h); speckle(g, w, h, 7000, ['#3d3f41', '#85878a', '#6d6f72'], 1, 2.4, .6); }),
  grass: () => canvas(512, 512, (g, w, h) => { g.fillStyle = '#c9d0b4'; g.fillRect(0, 0, w, h); blotch(g, w, h, 40, ['#8f9b72', '#e6ead2', '#a3a886'], 100, .4); for (let i = 0; i < 9000; i++) { g.globalAlpha = rr(.1, .5); g.strokeStyle = pick(['#6d7c4b', '#f0f4dc', '#96a36f']); g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + rr(-3, 3), y - rr(3, 8)); g.stroke(); } g.globalAlpha = 1; }),
  facade: () => canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#d8d3ca'; g.fillRect(0, 0, w, h); blotch(g, w, h, 14, ['#aaa398', '#f2eee6'], 160, .25);
    for (let y = 0; y < 4; y++) { g.fillStyle = '#b4ada1'; g.fillRect(0, y * 128 + 118, w, 10); for (let x = 0; x < 4; x++) { const X = x * 128 + 18, Y = y * 128 + 26; g.fillStyle = '#6f675c'; g.fillRect(X - 5, Y - 5, 102, 84); g.fillStyle = pick(['#3b4d58', '#31424d', '#4a5b63', '#54636a']); g.fillRect(X, Y, 92, 74); g.fillStyle = 'rgba(230,240,245,.25)'; g.fillRect(X, Y, 92, 20); g.fillStyle = '#c9c3b8'; g.fillRect(X + 44, Y, 4, 74); if (rnd() < .5) { g.fillStyle = '#e4e0d8'; g.fillRect(X + 58, Y + 50, 30, 22); g.fillStyle = '#999'; g.beginPath(); g.arc(X + 73, Y + 61, 8, 0, TAU); g.fill(); } } }
  }),
  facadeGlow: () => canvas(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (rnd() < .55) { g.fillStyle = pick(['#ffd694', '#ffe9c4', '#cfe6ff']); g.fillRect(x * 64 + 9, y * 64 + 13, 46, 37); } }),
};

const MATS = {};
let waterU = { t: { value: 0 } };
export const uni = { time: { value: 0 }, wind: { value: .35 }, night: { value: 0 }, px: { value: 800 }, smokeB: { value: 1 } };
const defs = {
  tile: { rough: .32, metal: .05, side: 2 },
  stone: { map: 'stone', uv: 3.2, bump: .6, rough: .86 },
  mass: { map: 'plaster', uv: 13, bump: .3, rough: .9 },
  pave: { map: 'pave', uv: 4, bump: .5, rough: .88 },
  brickpave: { map: 'brickpave', uv: 3.2, bump: .5, rough: .85 },
  brick: { map: 'brick', uv: 2.2, bump: .7, rough: .9 },
  plaster: { map: 'plaster', uv: 5, bump: .25, rough: .92 },
  wood: { map: 'wood', uv: 1.8, bump: .3, rough: .55 },
  paint: { rough: .5 },
  matte: { rough: .95 },
  skin: { rough: .7 },
  gold: { rough: .3, metal: .85, base: 0xffffff },
  metal: { rough: .42, metal: .75 },
  carve: { map: 'carve', uv: 0, bump: 1.2, rough: .42, metal: .25 },
  beam: { map: 'paint', uv: 0, bump: .2, rough: .6 },
  ceramic: { map: 'ceramic', uv: 0, bump: .8, rough: .3 },
  relief: { map: 'relief', uv: 0, bump: 1.6, rough: .8 },
  gods: { map: 'gods', uv: 0, rough: .5 },
  studs: { map: 'studs', uv: 0, bump: 1, rough: .45 },
  lattice: { map: 'lattice', uv: 0, bump: .8, rough: .6 },
  asphalt: { map: 'asphalt', uv: 5, bump: .3, rough: .95 },
  grass: { map: 'grass', uv: 7, bump: .4, rough: 1 },
  facade: { map: 'facade', uv: 12.8, bump: .5, rough: .8, glow: 'facadeGlow' },
  glass: { rough: .08, metal: .2, opacity: .45 },
  leaf: { rough: .85, leaf: true },
  cloth: { rough: .8, side: 2, sway: true },
  lamp: { lamp: true },
};
export function mat(name) {
  if (MATS[name]) return MATS[name];
  const d = defs[name]; if (!d) throw new Error('no material ' + name);
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: d.rough ?? .8, metalness: d.metal ?? 0, side: d.side ?? T.FrontSide });
  m.name = name;
  if (d.map) { const c = D[d.map](); m.map = texOf(c); if (d.bump) { m.bumpMap = texOf(c, { srgb: false }); m.bumpScale = d.bump * 2; } }
  if (d.glow) { m.emissiveMap = texOf(D[d.glow]()); m.emissive = new T.Color(0xffffff); m.emissiveIntensity = 0; }
  if (d.opacity) { m.transparent = true; m.opacity = d.opacity; m.depthWrite = false; }
  if (d.lamp) { m.emissive = new T.Color(0xffffff); m.emissiveIntensity = .35; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor.rgb;'); }; }
  if (d.leaf || d.sway) m.onBeforeCompile = s => {
    s.uniforms.uT = uni.time; s.uniforms.uW = uni.wind;
    s.vertexShader = 'uniform float uT,uW;\n' + s.vertexShader.replace('#include <begin_vertex>', d.leaf
      ? `#include <begin_vertex>
         float ph=position.x*.7+position.z*.9; transformed.x+=sin(uT*1.7+ph)*.10*uW*min(1.,position.y*.2); transformed.z+=cos(uT*1.3+ph*1.3)*.08*uW*min(1.,position.y*.2);`
      : `#include <begin_vertex>
         float ph=uT*(2.+uW*4.)+position.x*1.7+position.y*1.1+position.z*1.3; transformed.z+=sin(ph)*.16*uW*uv.y; transformed.x+=cos(ph*.8)*.08*uW*uv.y;`);
  };
  return MATS[name] = m;
}
export const uvScale = n => defs[n].uv || 0;

/* ---------- Bag：依材質累積頂點，最後一次合併 ---------- */
const _m = new T.Matrix4(), _n = new T.Matrix3(), _v = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(), _s = new T.Vector3(), _c = new T.Color(), _p = new T.Vector3();
const protos = new Map();
const proto = (k, f) => { let g = protos.get(k); if (!g) { g = f(); if (!g.index) { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); } protos.set(k, g); } return g; };
export function M(x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) {
  return new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz));
}
export class Bag {
  constructor() { this.bufs = new Map(); this.st = [new T.Matrix4()]; }
  get top() { return this.st[this.st.length - 1]; }
  push(...a) { this.st.push(this.top.clone().multiply(a[0]?.isMatrix4 ? a[0] : M(...a))); return this; }
  pop() { this.st.pop(); return this; }
  at(x, y, z, ry, f, s = 1) { this.push(x, y, z, ry, s); f(this); this.pop(); return this; }
  buf(n) { let b = this.bufs.get(n); if (!b) this.bufs.set(n, b = { p: [], n: [], u: [], c: [], i: [] }); return b; }
  geo(mn, g, m, color = 0xffffff) {
    const b = this.buf(mn), base = b.p.length / 3; _m.copy(this.top); if (m) _m.multiply(m);
    _n.getNormalMatrix(_m); const flip = _m.determinant() < 0; _c.set(color);
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, us = uvScale(mn), C = g.attributes.color;
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); const x = _v.x, y = _v.y, z = _v.z; b.p.push(x, y, z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); b.n.push(_v.x, _v.y, _v.z);
      if (us) { const ax = Math.abs(_v.x), ay = Math.abs(_v.y), az = Math.abs(_v.z); if (ay > ax && ay > az) b.u.push(x / us, z / us); else if (ax > az) b.u.push(z / us, y / us); else b.u.push(x / us, y / us); }
      else b.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
      if (C) b.c.push(C.getX(i) * _c.r, C.getY(i) * _c.g, C.getZ(i) * _c.b); else b.c.push(_c.r, _c.g, _c.b);
    }
    const I = g.index; for (let i = 0; i < I.count; i += 3) flip ? b.i.push(base + I.getX(i), base + I.getX(i + 2), base + I.getX(i + 1)) : b.i.push(base + I.getX(i), base + I.getX(i + 1), base + I.getX(i + 2));
    return this;
  }
  // y 為底面高度
  box(mn, w, h, d, x = 0, y = 0, z = 0, c, ry = 0, rx = 0, rz = 0) { return this.geo(mn, proto('box', () => new T.BoxGeometry(1, 1, 1)), M(x, y + h / 2, z, ry, w, h, d, rx, rz), c); }
  // 正面可指定貼圖重複的薄板
  panel(mn, w, h, x, y, z, c, ry = 0, ru = 1, rv = 1, flipU = false) {
    const g = proto('pl' + ru + '_' + rv + flipU, () => { const q = new T.PlaneGeometry(1, 1), u = q.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (flipU ? 1 - u.getX(i) : u.getX(i)) * ru, u.getY(i) * rv); return q; });
    return this.geo(mn, g, M(x, y + h / 2, z, ry, w, h, 1), c);
  }
  cyl(mn, rt, rb, h, x = 0, y = 0, z = 0, c, seg = 14, rx = 0, rz = 0, ry = 0) {
    const k = rb ? rt / rb : 99; const R = rb || rt;
    return this.geo(mn, proto(`cy${k.toFixed(2)}_${seg}`, () => new T.CylinderGeometry(rb ? rt / rb : 1, rb ? 1 : 0, 1, seg)), M(x, y + h / 2, z, ry, R, h, R, rx, rz), c);
  }
  sph(mn, r, x = 0, y = 0, z = 0, c, sx = 1, sy = 1, sz = 1, seg = 12) { return this.geo(mn, proto('sp' + seg, () => new T.SphereGeometry(1, seg, Math.max(6, seg * .7 | 0))), M(x, y, z, 0, r * sx, r * sy, r * sz), c); }
  tor(mn, R, r, x, y, z, c, rx = 0, ry = 0, arc = TAU, seg = 20) { const k = (r / R).toFixed(2); return this.geo(mn, proto(`to${k}_${arc.toFixed(2)}_${seg}`, () => new T.TorusGeometry(1, r / R, 8, seg, arc)), M(x, y, z, ry, R, R, R, rx), c); }
  lathe(mn, pts, x, y, z, c, seg = 20, s = 1) { return this.geo(mn, proto('la' + pts.flat().join() + seg, () => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg)), M(x, y, z, 0, s), c); }
  // 任意參數曲面 f(u,v)->[x,y,z]
  surf(mn, f, nu, nv, c = 0xffffff, ru = 1, rv = 1, flip = false) {
    const p = [], u = [], ix = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); p.push(q[0], q[1], q[2]); u.push(i / nu * ru, j / nv * rv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; flip ? ix.push(a, d, b, b, d, e) : ix.push(a, b, d, b, e, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals();
    return this.geo(mn, g, null, c);
  }
  // 沿路徑掃掠圓管；rf(t) 為半徑，cf(t) 可給顏色
  tube(mn, pts, rf, seg = 6, c = 0xffffff, cf) {
    const n = pts.length, P = [], N = [], C = [], U = [], ix = []; const V = pts.map(p => new T.Vector3(...p)); let up = new T.Vector3(.13, 1, .21).normalize();
    for (let i = 0; i < n; i++) {
      const t = V[Math.min(n - 1, i + 1)].clone().sub(V[Math.max(0, i - 1)]).normalize(); const a = up.clone().cross(t).normalize(), b = t.clone().cross(a); up = b.clone();
      const k = i / (n - 1), r = typeof rf === 'function' ? rf(k) : rf; if (cf) _c.set(cf(k, i));
      for (let j = 0; j <= seg; j++) { const w = j / seg * TAU, x = a.clone().multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)); P.push(V[i].x + x.x * r, V[i].y + x.y * r, V[i].z + x.z * r); N.push(x.x, x.y, x.z); U.push(j / seg, k); if (cf) C.push(_c.r, _c.g, _c.b); }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + 1, d = a + seg + 1, e = d + 1; ix.push(a, b, d, b, e, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (cf) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(ix);
    return this.geo(mn, g, null, c);
  }
  // 蓋印：把另一個 Bag 當模板貼上
  stamp(o, m, tint) {
    const X = this.top.clone(); if (m) X.multiply(m); _n.getNormalMatrix(X); const flip = X.determinant() < 0; const e = X.elements, ne = _n.elements; if (tint) _c.set(tint);
    for (const [k, s] of o.bufs) {
      const b = this.buf(k), base = b.p.length / 3, us = uvScale(k);
      for (let i = 0; i < s.p.length; i += 3) {
        const x = s.p[i], y = s.p[i + 1], z = s.p[i + 2]; const px = e[0] * x + e[4] * y + e[8] * z + e[12], py = e[1] * x + e[5] * y + e[9] * z + e[13], pz = e[2] * x + e[6] * y + e[10] * z + e[14]; b.p.push(px, py, pz);
        const a = s.n[i], f = s.n[i + 1], g = s.n[i + 2]; let nx = ne[0] * a + ne[3] * f + ne[6] * g, ny = ne[1] * a + ne[4] * f + ne[7] * g, nz = ne[2] * a + ne[5] * f + ne[8] * g; const l = Math.hypot(nx, ny, nz) || 1; b.n.push(nx / l, ny / l, nz / l);
        if (tint) b.c.push(s.c[i] * _c.r, s.c[i + 1] * _c.g, s.c[i + 2] * _c.b); else b.c.push(s.c[i], s.c[i + 1], s.c[i + 2]);
        const q = i / 3 * 2; b.u.push(s.u[q], s.u[q + 1]);
      }
      for (let i = 0; i < s.i.length; i += 3) flip ? b.i.push(base + s.i[i], base + s.i[i + 2], base + s.i[i + 1]) : b.i.push(base + s.i[i], base + s.i[i + 1], base + s.i[i + 2]);
    }
    return this;
  }
  build({ shadow = true } = {}) {
    const g = new T.Group();
    for (const [k, b] of this.bufs) {
      if (!b.i.length) continue; const q = new T.BufferGeometry();
      q.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); q.setAttribute('color', new T.Float32BufferAttribute(b.c, 3)); q.setIndex(b.i);
      const m = new T.Mesh(q, mat(k)); m.name = k; m.castShadow = shadow && !['glass', 'lamp', 'pave', 'brickpave', 'asphalt', 'grass'].includes(k); m.receiveShadow = k !== 'lamp'; g.add(m);
    }
    this.bufs.clear(); return g;
  }
}
const tpl = new Map();
export function template(key, f) { let b = tpl.get(key); if (!b) { b = new Bag(); f(b); tpl.set(key, b); } return b; }

/* ---------- 文字牌匾 ---------- */
export const KAI = '"Temple Kai","DFKai-SB","BiauKai","Kaiti TC","標楷體",serif';
export function textMesh(txt, w, h, { bg = '#16110f', fg = '#e9bd55', border = '#c0862b', vertical = false, res = 90, font = KAI, emissive = 0, pad = .12 } = {}) {
  const c = canvas(Math.min(2048, w * res | 0), Math.min(2048, h * res | 0), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (border) { g.strokeStyle = border; g.lineWidth = Math.min(W, H) * .07; g.strokeRect(g.lineWidth * .5, g.lineWidth * .5, W - g.lineWidth, H - g.lineWidth); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = [...txt];
    if (vertical) { const s = Math.min(W * (1 - pad * 2), H * (1 - pad * .7) / n.length); g.font = `700 ${s}px ${font}`; n.forEach((q, i) => g.fillText(q, W / 2, H / 2 + (i - (n.length - 1) / 2) * Math.min(s * 1.12, H * .92 / n.length))); }
    else { const s = Math.min(H * (1 - pad * 2), W * (1 - pad) / n.length); g.font = `700 ${s}px ${font}`; g.fillText(txt, W / 2, H / 2 + s * .04); }
  });
  const t = texOf(c, { repeat: false }); const m = new T.MeshStandardMaterial({ map: t, roughness: .5, metalness: .1 });
  if (emissive) { m.emissiveMap = t; m.emissive = new T.Color(0xffffff); m.emissiveIntensity = emissive; }
  const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.userData.own = true; return q;
}
export { T, canvas, waterU };
