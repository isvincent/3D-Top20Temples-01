// 臺灣廟宇建築語彙：曲面屋頂、筒瓦、燕尾脊、剪黏雙龍、龍柱、石獅、斗拱、門神、神龕
import { T, Bag, M, template, textMesh, rr, pick, rnd } from './kit.js';
const TAU = Math.PI * 2, abs = Math.abs, lerp = (a, b, t) => a + (b - a) * t;
const prof = (v, c = .42) => 1 - v * (1 + c) + c * v * v;

/* 筒瓦：一次把所有瓦壟做成一個幾何。paths: [[x,y,z]...]，ax 為橫向單位向量 */
function ribs(bag, paths, ax, r, c, capDir) {
  const P = [], ix = []; const cs = [[-1, 0], [-.62, .85], [.62, .85], [1, 0]];
  for (const pts of paths) {
    const b0 = P.length / 3;
    for (const p of pts) for (const [a, h] of cs) P.push(p[0] + ax[0] * a * r, p[1] + h * r, p[2] + ax[2] * a * r);
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 3; j++) { const a = b0 + i * 4 + j, b = a + 1, d = a + 4, e = d + 1; ix.push(a, d, b, b, d, e); }
    const q = pts[pts.length - 1], k = P.length / 3; // 瓦當
    for (let j = 0; j < 7; j++) { const w = j / 7 * TAU; P.push(q[0] + ax[0] * Math.cos(w) * r * 1.35 + capDir[0] * .05, q[1] + Math.sin(w) * r * 1.35, q[2] + ax[2] * Math.cos(w) * r * 1.35 + capDir[2] * .05); }
    for (let j = 1; j < 6; j++) ix.push(k, k + j, k + j + 1);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); bag.geo('tile', g, null, c);
}
const shade = (c, k) => new T.Color(c).multiplyScalar(k).getHex(T.LinearSRGBColorSpace) && '#' + new T.Color(c).multiplyScalar(k).getHexString();

/* ---------- 裝飾模板 ---------- */
export const dragonT = pal => template('dragon' + pal, b => {
  const [A, B, C] = { green: ['#1f8a5f', '#e0a52c', '#2468a8'], blue: ['#2a6fb5', '#e8b63c', '#1d8f74'], gold: ['#d9a028', '#f3cf62', '#b5731d'], stone: ['#a5a39c', '#8d8b84', '#b9b7b0'], fire: ['#d8562a', '#efb537', '#2a8a66'] }[pal];
  const mt = pal === 'gold' ? 'gold' : pal === 'stone' ? 'matte' : 'tile'; const pts = [];
  for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push([lerp(-2.1, 1.5, t), .5 + Math.sin(t * 10.2 + 1.2) * .34 * (1 - t * .3) + (t > .78 ? (t - .78) * 3.4 : 0) + (t < .15 ? (.15 - t) * 5.5 : 0), Math.sin(t * 8.4) * .28]); }
  b.tube(mt, pts, t => .05 + .15 * Math.sin(Math.min(1, t * 1.25) * Math.PI * .62), 7, 0xffffff, (k, i) => i % 3 === 0 ? B : A);
  for (let i = 2; i < 29; i++) { const p = pts[i]; b.cyl(mt, 0, .055, .2, p[0], p[1] + .12, p[2], i % 2 ? '#d2402e' : B, 4); }
  for (const k of [8, 17, 22]) for (const s of [-1, 1]) { const p = pts[k]; b.tube(mt, [[p[0], p[1], p[2]], [p[0] + .16, p[1] - .22, p[2] + s * .26], [p[0] + .36, p[1] - .36, p[2] + s * .34]], .05, 5, A); for (const q of [-.09, 0, .09]) b.cyl(mt, 0, .03, .16, p[0] + .44, p[1] - .42, p[2] + s * .34 + q, '#f3e6c0', 4, 0, -1.2); }
  const h = pts[30]; b.at(h[0] + .1, h[1] + .12, h[2], 0, b => {
    b.sph(mt, .24, 0, 0, 0, A, 1.1, .9, .9, 8); b.box(mt, .42, .13, .26, .26, .0, 0, A); b.box(mt, .36, .07, .22, .24, -.16, 0, C, 0, 0, -.3); b.sph(mt, .08, .46, .13, 0, B, 1, 1, 1.5, 6);
    for (const s of [-1, 1]) { b.sph(mt, .06, .14, .2, s * .15, '#fff', 1, 1, 1, 6); b.sph(mt, .03, .19, .21, s * .16, '#111', 1, 1, 1, 5); b.tube(mt, [[-.05, .16, s * .1], [-.24, .42, s * .16], [-.5, .52, s * .2]], t => .04 * (1.1 - t), 5, B); b.tube(mt, [[.44, .02, s * .12], [.66, .2, s * .26], [.82, .06, s * .4]], t => .02, 4, B); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.cyl(mt, 0, .06, .3, -.2 + Math.cos(a) * .05, -.1 + Math.sin(a) * .2, Math.cos(a) * .24, i % 2 ? '#d2402e' : B, 4, 0, 1.5); }
  });
});
const pearlT = () => template('pearl', b => { b.sph('tile', .26, 0, .55, 0, '#e23c2a', 1, 1, 1, 10); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI; b.cyl('tile', 0, .08, .4, Math.cos(a) * .34, .45 + Math.sin(a) * .32, 0, '#f2b63a', 4, 0, a - 1.57); } b.box('tile', .5, .25, .3, 0, 0, 0, '#2f7f6b'); });
const pagodaT = () => template('minipag', b => { for (let i = 0; i < 5; i++) { const s = 1 - i * .16; b.cyl('tile', .2 * s, .2 * s, .2, 0, i * .32, 0, '#efe4c8', 6); b.cyl('tile', .1 * s, .42 * s, .12, 0, i * .32 + .2, 0, i % 2 ? '#d8912c' : '#2f7f6b', 6); } b.sph('tile', .09, 0, 1.68, 0, '#e8b63c'); b.cyl('tile', 0, .04, .4, 0, 1.7, 0, '#e8b63c', 5); });
const starT = () => template('star3', b => { [[-.55, '#c4392c', '#1a1a1a'], [0, '#e1a32d', '#3a2a20'], [.55, '#2c6f9e', '#f4f1ea']].forEach(([x, c, h], i) => { b.cyl('tile', .1, .24, .8, x, 0, 0, c, 8); b.sph('tile', .13, x, .95, 0, '#f1cfae', 1, 1.1, 1, 8); b.sph('tile', .12, x, 1.06, -.02, i == 2 ? '#f1cfae' : h, 1, .8, 1, 8); b.cyl('tile', .02, .08, .3, x, .62, .1, i == 2 ? '#fff' : h, 5); b.box('tile', .34, .1, .2, x, .5, .1, c); }); b.box('tile', 1.8, .16, .5, 0, -.06, 0, '#2f7f6b'); });
const figT = i => template('fig' + i, b => { const c = ['#c4392c', '#2c6f9e', '#2d8f66', '#d9912c'][i]; b.cyl('tile', .07, .17, .5, 0, 0, 0, c, 6); b.sph('tile', .09, 0, .6, 0, '#f1cfae', 1, 1, 1, 6); b.cyl('tile', 0, .1, .16, 0, .64, 0, '#e8b63c', 5); b.cyl('tile', .015, .015, .8, .16, .1, 0, '#3a2a20', 4); b.box('tile', .3, .08, .12, 0, .36, .04, c); });

export const lionT = () => template('lion', b => {
  const c = '#c4c0b6', d = '#aca89e';
  b.box('stone', 1.15, .5, 1.7, 0, 0, 0, '#b9b5ab'); b.box('stone', 1.3, .14, 1.85, 0, .5, 0, '#cbc7bd'); b.box('stone', 1.3, .12, 1.85, 0, 0, 0, '#cbc7bd');
  b.push(0, .64, 0); b.sph('matte', .42, 0, .42, -.42, c, .95, .95, 1.1); b.sph('matte', .4, 0, .75, .02, c, .9, 1.25, .85);
  for (const s of [-1, 1]) { b.cyl('matte', .12, .14, .75, s * .24, 0, .36, c, 8); b.sph('matte', .16, s * .24, .08, .45, d, 1, .6, 1.3, 8); b.sph('matte', .24, s * .34, .24, -.42, c, .7, 1, 1.2, 8); b.sph('matte', .14, s * .36, .07, -.12, d, 1, .5, 1.5, 8); }
  b.sph('matte', .37, 0, 1.38, .2, c, 1.05, 1, 1); b.box('matte', .42, .24, .26, 0, 1.18, .46, c); b.box('matte', .34, .07, .24, 0, 1.17, .5, '#7e2a22'); b.sph('matte', .09, 0, 1.42, .6, d, 1.5, .8, 1, 6);
  for (const s of [-1, 1]) { b.sph('matte', .085, s * .17, 1.5, .48, '#e9e6dd', 1, 1, 1, 6); b.sph('matte', .045, s * .17, 1.5, .55, '#222', 1, 1, 1, 5); b.sph('matte', .1, s * .36, 1.52, .1, d, .5, 1, 1, 6); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1.75 - (i / 26) * .95; b.sph('matte', .115, Math.sin(a) * .36, y, -.05 - abs(Math.cos(a)) * .24, i % 2 ? d : '#b8b4aa', 1, 1, 1, 6); }
  b.sph('matte', .19, .26, .17, .56, '#d6d2c8', 1, 1, 1, 10); b.tube('matte', [[0, .4, -.8], [0, .75, -.98], [.06, 1.1, -.86]], t => .1 + .06 * Math.sin(t * 3), 6, d); b.pop();
});
/* 龍柱：高 1 單位模板，依高度縮放 */
export const dragonColT = (pal = 'stone') => template('dcol' + pal, b => {
  const [a, c, m] = pal === 'bronze' ? ['#8a6a3a', '#b08a4c', 'metal'] : pal === 'gold' ? ['#8d1f18', '#e2b13f', 'gold'] : ['#9d9b94', '#c9c7bf', 'matte'];
  b.cyl(pal === 'gold' ? 'paint' : pal === 'bronze' ? 'metal' : 'stone', .3, .32, 5, 0, 0, 0, a, 16); b.cyl('stone', .42, .52, .34, 0, 0, 0, '#aaa79f', 8); b.cyl('stone', .46, .36, .24, 0, 4.76, 0, '#aaa79f', 8);
  const pts = []; for (let i = 0; i <= 54; i++) { const t = i / 54, w = t * TAU * 2.6 + .4; const R = .37 + (t > .93 ? (t - .93) * 3 : 0); pts.push([Math.sin(w) * R, .5 + t * 3.85, Math.cos(w) * R]); }
  b.tube(m, pts, t => .035 + .11 * Math.sin(Math.min(1, t * 1.2) * Math.PI * .6), 6, 0xffffff, (k, i) => i % 2 ? c : '#' + new T.Color(c).multiplyScalar(.72).getHexString());
  for (let i = 3; i < 52; i += 2) { const p = pts[i]; b.cyl(m, 0, .045, .15, p[0] * 1.22, p[1] + .04, p[2] * 1.22, c, 4); }
  const h = pts[54]; b.at(h[0] * 1.05, h[1], h[2] * 1.05, Math.atan2(h[0], h[2]), b => { b.sph(m, .19, 0, .05, .02, c, 1, .9, 1.1, 8); b.box(m, .2, .1, .28, 0, .02, .2, c); b.box(m, .17, .06, .24, 0, -.1, .17, c, 0, .3); for (const s of [-1, 1]) { b.tube(m, [[s * .08, .15, -.02], [s * .16, .34, -.12], [s * .2, .42, -.26]], .028, 4, c); b.sph(m, .04, s * .1, .13, .16, '#f4e9c8', 1, 1, 1, 5); } });
  for (const [k, s] of [[12, 1], [22, -1], [34, 1], [44, -1]]) { const p = pts[k]; b.tube(m, [p, [p[0] * 1.35, p[1] - .16, p[2] * 1.35], [p[0] * 1.5 + s * .1, p[1] - .34, p[2] * 1.5]], .042, 5, c); }
  for (let i = 0; i < 16; i++) { const w = i * 2.4, y = .6 + i * .26; b.sph(m, .1, Math.sin(w) * .3, y, Math.cos(w) * .3, a, 1.2, .5, 1.2, 5); }
});
const bracketT = () => template('brk', b => { const R = '#a22a1f', G = '#d7a03a', B = '#1d5f56'; b.box('paint', .3, .16, .3, 0, 0, 0, G); b.box('paint', .8, .14, .16, 0, .16, .05, R); b.box('paint', .16, .14, .8, 0, .16, .12, B); for (const x of [-.34, 0, .34]) b.box('paint', .2, .12, .2, x, .3, .06, G); b.box('paint', 1.15, .13, .15, 0, .42, .1, B); b.box('paint', .15, .13, 1.1, 0, .42, .22, R); for (const x of [-.5, 0, .5]) b.box('paint', .2, .12, .2, x, .55, .12, G); });
const hangT = () => template('hang', b => { b.cyl('gold', .11, .11, .7, 0, .3, 0, '#d9a040', 8); b.lathe('gold', [[0, 0], [.1, .04], [.17, .16], [.2, .3], [.12, .4], [0, .42]], 0, 0, 0, '#efbf55', 10); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.sph('paint', .07, Math.cos(a) * .17, .3, Math.sin(a) * .17, i % 2 ? '#c4392c' : '#2d8f66', 1, 1.5, 1, 5); } });
export const lanternT = (c = '#e2301f') => template('lan' + c, b => { b.sph('lamp', .36, 0, -.42, 0, c, 1, .86, 1, 14); b.cyl('gold', .15, .15, .08, 0, -.14, 0, '#e0ac42', 10); b.cyl('gold', .15, .15, .08, 0, -.76, 0, '#e0ac42', 10); b.cyl('cloth', .04, .07, .36, 0, -1.1, 0, '#e4b23c', 6); b.cyl('matte', .01, .01, .16, 0, -.08, 0, '#222', 4); });

/* ---------- 屋脊與屋面 ---------- */
export function ridge(b, { w, y, lift = 1, h = .62, t = .34, col = '#c8662e', deco, tail = 1, pal = 'green' }) {
  const hw = w / 2, Y = k => y + lift * Math.pow(abs(k), 2.6), n = 22;
  const f = z => (u, v) => { const k = u * 2 - 1; return [k * hw, Y(k) + v * h, z]; };
  b.surf('ceramic', f(t / 2), n, 1, 0xffffff, w / 3.2, 1); b.surf('ceramic', f(-t / 2), n, 1, 0xffffff, w / 3.2, 1, true);
  b.surf('tile', (u, v) => { const k = u * 2 - 1; const a = v * Math.PI; return [k * (hw + .05), Y(k) + h + Math.sin(a) * .13, Math.cos(a) * (t * .5 + .07)]; }, n, 4, col, 1, 1);
  for (const s of [-1, 1]) {
    b.surf('ceramic', (u, v) => [s * hw, Y(1) + v * h, (u - .5) * t * -s], 1, 1, 0xffffff, .2, 1);
    for (const q of [-1, 1]) { const p = []; for (let i = 0; i <= 9; i++) { const k = i / 9; p.push([s * (hw - .35 + k * 1.75 * tail), Y(1) + h * .55 + Math.pow(k, 1.75) * 1.55 * tail, q * k * k * .3]); } b.tube('tile', p, k => .17 * (1 - k) + .02, 6, col); }
  }
  if (deco === false) return;
  const g = Math.min(1.35, Math.max(.62, w / 13)); const m = { pearl: pearlT, pagoda: pagodaT, stars: starT }[deco || 'pearl'];
  b.stamp(m(), M(0, y + h + .05, 0, 0, g));
  for (const s of [-1, 1]) { const k = Math.min(.62, 2.7 * g / hw + .12); b.stamp(dragonT(pal), M(s * hw * k, Y(k) + h * .9, 0, s > 0 ? Math.PI : 0, g, g, g, 0, 0)); }
}
function vergeTube(b, pts, col, r = .17) { b.tube('tile', pts, r, 6, col); }
const cluster = (b, x, y, z, ry = 0, s = 1) => { for (let i = 0; i < 3; i++) b.stamp(figT((i + (x > 0 ? 1 : 0)) % 4), M(x + (i - 1) * .28 * s, y, z, ry, s * (i === 1 ? 1.2 : .95))); };

export function gable(b, o) { // 硬山／懸山兩坡頂；y 為簷口高度
  const { w, d, h = d * .3, y = 0, lift = w * .045, col = '#c8662e', trim = '#2f7d5b', ridgeOn = true, wallMat = 'plaster', wallCol = '#d9cbb8', fill = true, rib = .42 } = o;
  const hw = w / 2, hd = d / 2, L = x => lift * Math.pow(abs(x / hw), 2.6), base = shade(col, .72);
  for (const s of [1, -1]) {
    const f = (u, v) => { const x = (u * 2 - 1) * hw; return [x, y + h * prof(v) + L(x), s * hd * v]; };
    b.surf('tile', f, 16, 7, base, 1, 1, s > 0 ? true : false);
    b.surf('wood', (u, v) => { const q = f(u, v); q[1] -= .2; return q; }, 12, 4, '#7d2a1f', 1, 1, s < 0 ? true : false);
    b.surf('paint', (u, v) => { const q = f(u, 1); return [q[0], q[1] - .22 + v * .24, q[2] + s * .02]; }, 16, 1, trim, 1, 1, s < 0);
    const n = Math.round(w / rib), ps = []; for (let i = 0; i <= n; i++) { const x = -hw + .08 + (w - .16) * i / n, p = []; for (let j = 0; j <= 6; j++) { const v = .02 + .985 * j / 6; p.push([x, y + h * prof(v) + L(x) + .01, s * hd * v]); } ps.push(p); }
    ribs(b, ps, [s, 0, 0], .095, col, [0, 0, s]);
    for (const e of [-1, 1]) { const p = []; for (let j = 0; j <= 8; j++) { const v = j / 8 * .9; p.push([e * (hw - .1), y + h * prof(v) + lift + .16, s * hd * v]); } vergeTube(b, p, col); if (o.figs !== false) cluster(b, e * (hw - .15), p[8][1] + .1, s * hd * .84, Math.PI / 2 * e, .9); }
  }
  if (fill) for (const e of [-1, 1]) { const X = e * (hw - (o.inset ?? .35)); b.surf(wallMat, (u, v) => { const z = (u * 2 - 1) * hd * .93, t = h * prof(abs(z) / hd) + lift * .8 - .1; return [X, y - .3 + (t + .3) * v, z * -e]; }, 12, 1, wallCol, 1, 1); b.sph('gold', .34, X + e * .06, y + h * .58 + lift * .6, 0, '#dba640', .3, 1.3, 1, 8); b.sph('tile', .2, X + e * .1, y + h * .58 + lift * .6, 0, '#2a73a8', .3, 1, 1, 8); }
  if (ridgeOn) ridge(b, { w: w + .1, y: y + h - .12, lift, col, deco: o.deco, pal: o.pal, h: o.rh, tail: o.tail });
}
export function skirt(b, o) { // 任意多邊形披簷／攢尖
  const { sides, yi, yo, lift = .7, col = '#c8662e', trim = '#2f7d5b', bulge = 0, hip = true, curl = 1, rib = .42, c = .42 } = o; const base = shade(col, .72);
  for (const S of sides) {
    b.push(0, 0, 0, S.a); const { hi, ho, ri, ro } = S;
    const f = (s, v) => { const H = lerp(hi, ho, v); return [s * H, yo + (yi - yo) * prof(v, c) + bulge * Math.sin(v * Math.PI) + lift * v * v * Math.pow(abs(s), 4.5), lerp(ri, ro, v)]; };
    b.surf('tile', (u, v) => f(u * 2 - 1, v), 12, 6, base, 1, 1, true);
    b.surf('wood', (u, v) => { const q = f(u * 2 - 1, v); q[1] -= .2; q[2] -= .04; return q; }, 10, 3, '#7d2a1f', 1, 1);
    b.surf('paint', (u, v) => { const q = f(u * 2 - 1, 1); return [q[0], q[1] - .22 + v * .24, q[2] + .02]; }, 12, 1, trim);
    const n = Math.max(3, Math.round(ho * 2 / rib)), ps = [];
    for (let i = 0; i <= n; i++) { const x = -ho + .1 + (ho * 2 - .2) * i / n, v0 = abs(x) <= hi ? 0 : (abs(x) - hi) / (ho - hi); if (v0 > .93) continue; const p = []; for (let j = 0; j <= 5; j++) { const v = lerp(v0, 1, j / 5), H = lerp(hi, ho, v); const q = f(Math.max(-1, Math.min(1, x / H)), v); p.push([x, q[1] + .01, q[2]]); } ps.push(p); }
    ribs(b, ps, [1, 0, 0], .095, col, [0, 0, 1]);
    if (hip) { const p = []; for (let j = 0; j <= 7; j++) { const q = f(1, j / 7); p.push([q[0], q[1] + .14, q[2]]); } const e = p[7], dx = e[0] - p[5][0], dz = e[2] - p[5][2], l = Math.hypot(dx, dz) || 1; for (let j = 1; j <= 5; j++) { const k = j / 5; p.push([e[0] + dx / l * k * .75 * curl, e[1] + Math.pow(k, 1.5) * 1.05 * curl, e[2] + dz / l * k * .75 * curl]); } b.tube('tile', p, t => t > .62 ? .17 * (1 - (t - .62) / .42) + .015 : .17, 6, col); if (o.figs !== false) { const q = f(1, .8); b.stamp(figT(S.i % 4), M(q[0], q[1] + .26, q[2], Math.PI / 4, 1.1)); } }
    b.pop();
  }
}
export const rectSides = (w1, d1, w, d) => [0, 1, 2, 3].map(i => ({ i, a: i * Math.PI / 2, hi: (i % 2 ? d1 : w1) / 2, ho: (i % 2 ? d : w) / 2, ri: (i % 2 ? w1 : d1) / 2, ro: (i % 2 ? w : d) / 2 }));
export const polySides = (n, r1, r2, off = 0) => [...Array(n)].map((_, i) => { const k = Math.tan(Math.PI / n); return { i, a: off + i * TAU / n, hi: r1 * k, ho: r2 * k, ri: r1, ro: r2 }; });

export function xieshan(b, o) { // 歇山
  const { w, d, y, s = Math.min(w, d) * .2, h1 = s * .62, h2 = (d - 2 * s) * .34 } = o; const w1 = w - 2 * s, d1 = d - 2 * s;
  skirt(b, { ...o, sides: rectSides(w1 - .5, d1 * .96, w, d), yi: y + h1, yo: y, lift: o.lift ?? w * .04, c: .3 });
  gable(b, { ...o, w: w1, d: d1 + .5, h: h2, y: y + h1 - .05, lift: w1 * .05, inset: .5 });
  return y + h1 + h2;
}
export function band(b, w, d, y, h, kind = 'carve') { // 重簷之間的斗拱與木雕帶
  b.box('paint', w, h, d, 0, y, 0, '#7f1c16');
  for (const [L, a, z] of [[w, 0, d / 2], [w, Math.PI, d / 2], [d, Math.PI / 2, w / 2], [d, -Math.PI / 2, w / 2]]) { b.push(0, 0, 0, a); b.panel(kind, L, h * .62, 0, y + .02, z + .03, 0xffffff, 0, Math.max(1, Math.round(L / 2.4)), 1); const n = Math.max(2, Math.round(L / 1.35)); for (let i = 0; i <= n; i++) b.stamp(bracketT(), M(-L / 2 + L * i / n, y + h - .66, z + .1)); b.pop(); }
}
export function roof(b, type, o) { // 統一入口；o.y 為簷口高
  const { w, d, y } = o;
  if (type === 'gable') return gable(b, o);
  if (type === 'xieshan') return xieshan(b, o);
  if (type === 'double' || type === 'triple') {
    let W = w, D = d, Y = y, n = type === 'triple' ? 2 : 1;
    for (let i = 0; i < n; i++) { const s = Math.min(W, D) * .17, h = s * .72; skirt(b, { ...o, sides: rectSides(W - 2 * s, D - 2 * s, W, D), yi: Y + h, yo: Y, lift: W * .035, c: .3 }); const H = o.gap ?? 1.5; band(b, W - 2 * s - .1, D - 2 * s - .1, Y + h - .35, H + .35, o.bandKind); Y += h + H; W = W - 2 * s + 2.6; D = D - 2 * s + 2.6; }
    return xieshan(b, { ...o, w: W, d: D, y: Y });
  }
  if (type === 'sanchuan') { // 三川脊：中高旁低
    const c = w * (o.mid ?? .44), s = (w - c) / 2 + .9;
    for (const e of [-1, 1]) { b.push(e * (c / 2 + s / 2 - .9), 0, 0); gable(b, { ...o, w: s, h: o.h ?? d * .27, y, lift: .55, deco: false, tail: .8 }); b.pop(); }
    band(b, c - .6, d * .55, y + .3, 1.5); gable(b, { ...o, w: c, d: d + .5, h: (o.h ?? d * .27) + .1, y: y + .95, lift: c * .06 }); return;
  }
  if (type === 'sanchuanX') { // 三川＋歇山升高假四垂
    skirt(b, { ...o, sides: rectSides(w - d * .5, d * .5, w, d), yi: y + d * .16, yo: y, lift: w * .03, c: .3 });
    gable(b, { ...o, w: w - d * .46, d: d * .56, h: d * .13, y: y + d * .15, lift: .5, deco: false, ridgeOn: true });
    const c = w * (o.mid ?? .42); band(b, c - 1.2, d * .5, y + d * .22, 1.9); xieshan(b, { ...o, w: c + 1, d: d * .82, y: y + d * .22 + 1.8, s: 1.3 }); return;
  }
}

/* ---------- 神像與神龕 ---------- */
export function deity(b, o = {}) {
  const { kind = 'mazu', robe = '#d9a030', face = '#e8b98f' } = o, G = '#e8b84a';
  b.box('gold', 1.7, .3, 1.2, 0, 0, 0, '#a9752a');
  if (kind === 'tablet') { // 孔廟不立像，只奉神位
    b.box('paint', 1.5, .5, .9, 0, .3, 0, '#7d1712'); b.box('gold', 1.2, .16, .6, 0, .8, 0, G); b.box('paint', .78, 1.9, .14, 0, .96, 0, '#8f1d16'); b.box('gold', .9, .1, .2, 0, 2.86, 0, G); b.box('gold', .07, 1.9, .2, -.42, .96, 0, G); b.box('gold', .07, 1.9, .2, .42, .96, 0, G); b.sph('gold', .22, 0, 3.02, 0, G, 1.4, .7, .5, 10); for (const s of [-1, 1]) b.sph('gold', .1, s * .42, 2.98, 0, G, 1, 1, 1, 8); return; }
  if (kind === 'buddha') { const g = o.white ? ['paint', '#cfc6b2'] : ['gold', '#e6b84e']; b.lathe(g[0], [[0, 0], [.95, .05], [1.05, .25], [.85, .42], [0, .44]], 0, .3, 0, g[1], 18); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.sph(g[0], .24, Math.cos(a) * .88, .5, Math.sin(a) * .88, g[1], .8, 1.2, .8, 6); } b.sph(g[0], .8, 0, .95, .06, g[1], 1.1, .36, .85); b.sph(g[0], .52, 0, 1.45, 0, g[1], 1, 1.15, .72); b.sph(g[0], .27, 0, 2.2, .02, g[1], .92, 1.15, .95); b.sph(g[0], .27, 0, 2.32, -.03, o.white ? '#dcd6ca' : '#3a4a7a', 1, .9, 1); b.sph(g[0], .13, 0, 2.58, -.03, o.white ? '#dcd6ca' : '#3a4a7a', 1, .9, 1, 8); for (const s of [-1, 1]) { b.tube(g[0], [[s * .46, 1.75, 0], [s * .62, 1.35, .15], [s * .2, 1.1, .5]], .13, 6, g[1]); b.sph(g[0], .07, s * .26, 2.12, 0, g[1], .5, 2, 1, 5); } b.tor('gold', .62, .035, 0, 2.25, -.2, G); return; }
  b.box('paint', 1.5, .8, .9, 0, .3, -.1, '#7d1712'); b.box('gold', 1.6, 1.9, .14, 0, .5, -.6, '#c58f35'); for (const s of [-1, 1]) { b.box('gold', .16, .5, .9, s * .74, 1.05, 0, '#d9a040'); b.sph('gold', .13, s * .74, 1.6, .42, G, 1, 1, 1, 8); }
  b.cyl('paint', .4, .7, 1.1, 0, .32, .22, robe, 12); b.sph('paint', .46, 0, 1.55, 0, robe, 1.05, 1.15, .75); b.box('gold', .5, .5, .06, 0, .75, .72, G, 0, -.25); b.tor('gold', .38, .05, 0, 1.45, .08, G, 1.35);
  for (const s of [-1, 1]) { b.tube('paint', [[s * .42, 1.8, 0], [s * .62, 1.4, .2], [s * .2, 1.25, .55]], .16, 7, robe); b.box('gold', .2, .12, .14, s * .32, 1.24, .46, G); b.sph('paint', .09, s * .08, 1.3, .6, face, 1, 1, 1, 6); } b.box('gold', .1, .6, .04, 0, 1.25, .66, '#f0d27c');
  b.sph('paint', .27, 0, 2.18, .06, face, .92, 1.12, .96); for (const s of [-1, 1]) { b.sph('paint', .035, s * .1, 2.22, .3, '#111', 1.6, .7, .6, 5); b.box('paint', .11, .02, .03, s * .1, 2.29, .3, '#111', 0, 0, s * .2); } b.sph('paint', .04, 0, 2.05, .3, '#a5342a', 1.4, .6, .5, 5); b.sph('paint', .04, 0, 2.14, .33, face, .8, 1.2, 1, 5);
  if (o.beard) { b.cyl('matte', .16, .04, .75, 0, 1.3, .3, o.beard, 7); for (const s of [-1, 1]) b.cyl('matte', .05, .015, .6, s * .16, 1.42, .26, o.beard, 5); }
  if (kind === 'mazu') { b.box('gold', .66, .1, .4, 0, 2.42, .06, G); b.cyl('gold', .3, .27, .2, 0, 2.4, .04, '#d9a040', 10); for (let i = 0; i < 9; i++) { b.cyl('gold', .012, .012, .3, (i - 4) * .075, 2.22, .33, G, 4); b.sph('tile', .035, (i - 4) * .075, 2.2, .34, i % 2 ? '#d2402e' : '#2a73a8', 1, 1, 1, 5); } b.box('gold', .72, .06, .06, 0, 2.52, .26, G); }
  else if (kind === 'scholar') { b.box('paint', .5, .05, .72, 0, 2.52, .06, '#1b1b22'); b.cyl('paint', .24, .26, .2, 0, 2.36, .03, '#1b1b22', 10); for (let i = 0; i < 7; i++) b.cyl('gold', .008, .008, .24, (i - 3) * .07, 2.28, .4, G, 4); }
  else if (kind === 'earth') { b.sph('paint', .29, 0, 2.36, -.02, '#c99a2c', 1.05, .7, 1); b.box('gold', .5, .12, .1, 0, 2.38, .24, G); b.cyl('wood', .03, .03, 2, .78, .3, .4, '#5a3a1e', 6); b.sph('gold', .2, -.45, 1.3, .55, '#f2c955', 1.4, .7, .8, 8); }
  else { b.cyl('gold', .28, .28, .22, 0, 2.38, .03, '#d9a040', 10); b.box('gold', .2, .3, .08, 0, 2.44, .26, G); for (const s of [-1, 1]) { b.box('gold', .5, .09, .05, s * .46, 2.44, -.04, '#1f1a18'); b.sph('gold', .08, s * .7, 2.48, -.04, G, 1, 1, .5, 6); } }
}
/* 光明燈柱 */
export const lightTowerT = () => template('ltower', b => { b.cyl('gold', .55, .62, .3, 0, 0, 0, '#b07b2c', 12); for (let j = 0; j < 13; j++) { const r = .52 - j * .028, y = .38 + j * .2; b.cyl('gold', r * .86, r * .86, .19, 0, y - .03, 0, '#a87429', 12); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.box('lamp', .09, .12, .05, Math.sin(a) * r * .9, y, Math.cos(a) * r * .9, (i * 7 + j * 3) % 11 ? '#ffcf73' : '#ff8d5a', a); } } b.lathe('gold', [[0, 0], [.2, .05], [.12, .25], [.05, .4], [0, .55]], 0, 3, 0, '#e8b84a', 10); });

/* ---------- 殿堂 ---------- */
export function hall(S, o) {
  const { x = 0, z = 0, ry = 0, w = 16, d = 11, H = 4.6, base = .9, bays = 5, porch = 2.4, wall = 'stone', wallCol = '#b7b3aa', door = 'gods', cols = 'dragon', type = 'double', col = '#c8662e', side = 'stone', sideCol = wallCol, name = '殿', open = true } = o;
  const b = S.bag, hw = w / 2, hd = d / 2, y0 = base + (o.y || 0), top = y0 + H;
  b.push(x, 0, z, ry); const E = S.sub(x, z, ry);
  // 臺基與階梯
  b.box('stone', w + 1.6, base + (o.y || 0) + (o.sink || 0), d + 1.6, 0, -(o.sink || 0), 0, '#c6c1b6'); b.box('stone', w + 1.8, .16, d + 1.8, 0, y0 - .16, 0, '#d8d3c8');
  b.box(o.floor || 'brickpave', w, .02, d, 0, y0, 0, '#d8c8b8');
  if (!o.noStep) { const n = Math.max(2, Math.round(base / .18)), sw = o.stepW || w * .42; for (let i = 0; i < n; i++) b.box('stone', sw, base * (n - i) / (n + 1), .36, 0, o.y || 0, hd + .98 + i * .36, i % 2 ? '#cfcabf' : '#c4bfb4'); for (const s of [-1, 1]) b.box('stone', .34, base * .72, n * .36 + .2, s * (sw / 2 + .17), o.y || 0, hd + .8 + n * .18, '#bdb8ad'); }
  // 開間座標（明間較寬）
  const unit = (w - 1) / (bays - 1 + 1.45), X = [-hw + .5]; for (let i = 0; i < bays; i++) X.push(X[i] + (i === (bays - 1) / 2 ? unit * 1.45 : unit));
  const zf = hd - .55, zw = hd - porch;
  // 前簷柱
  X.forEach((cx, i) => {
    const inner = i > 0 && i < bays, near = i === (bays - 1) / 2 || i === (bays + 1) / 2;
    if (cols === 'dragon' && (near || (o.allDragon && inner))) b.stamp(dragonColT(o.colPal), M(cx, y0, zf, i < bays / 2 ? .5 : -.5 + Math.PI, 1, H / 5, 1));
    else { b.cyl('stone', .4, .48, .4, cx, y0, zf, '#b1ada3', 8); b.cyl(o.colMat || 'stone', .27, .29, H - .3, cx, y0 + .3, zf, o.colCol || '#bfbab0', o.colSeg || 12); }
    b.stamp(hangT(), M(cx + .0, top - 1.2, zf + .55)); b.stamp(bracketT(), M(cx, top - .62, zf));
  });
  // 梁枋、木雕、吊筒
  b.box('beam', w - .6, .42, .3, 0, top - 1.1, zf, 0xffffff); b.panel('beam', w - .6, .42, 0, top - 1.1, zf + .17, 0xffffff, 0, Math.round(w / 2.4), 1);
  b.panel('carve', w - .6, .5, 0, top - .66, zf + .1, 0xffffff, 0, Math.round(w / 1.6), 1); b.box('carve', w - .6, .5, .12, 0, top - .66, zf, 0xffffff);
  for (let i = 0; i < bays; i++) { const m = (X[i] + X[i + 1]) / 2; b.stamp(bracketT(), M(m, top - .62, zf)); b.panel('carve', (X[i + 1] - X[i]) * .92, .34, m, top - 1.46, zf + .04, 0xffffff, 0, 2, 1); }
  // 正面牆與門
  const DH = Math.min(3.5, H * .72);
  for (let i = 0; i < bays; i++) {
    const a = X[i], c = X[i + 1], m = (a + c) / 2, bw = c - a, k = abs(i - (bays - 1) / 2), isD = k <= (o.doors ?? 1);
    b.box('stone', .34, H, .42, a, y0, zw, '#a39f95');
    if (isD) {
      const dw = bw - .5, hc = k === 0 && open; b.box('wood', bw, H - DH, .3, m, y0 + DH, zw, '#6d1f18'); b.panel('carve', bw - .3, H - DH - .3, m, y0 + DH + .1, zw + .17, 0xffffff, 0, 2, 1); b.box('stone', dw, .26, .4, m, y0, zw, '#a7a399');
      for (const s of [-1, 1]) { const lw = dw / 2; b.push(m + s * lw, y0 + .2, zw, hc ? s * -1.85 + 0 : 0); const hy = DH - .2; const g = door === 'gods' ? 'gods' : door; b.box('paint', lw, hy, .09, -s * lw / 2, 0, 0, '#5d1410'); for (const f of [1, -1]) { const u0 = s < 0 ? 0 : .5; b.surf(g, (u, v) => [-s * lw / 2 + (f > 0 ? u - .5 : .5 - u) * lw, v * hy, f * .055], 1, 1, 0xffffff, .5, 1); const U = b.buf(g).u; for (let q = U.length - 8; q < U.length; q += 2) U[q] += (g === 'gods' ? u0 : 0); } b.tor('gold', .1, .025, -s * (lw - .22), hy * .5, .1, '#e8b84a'); b.pop(); }
      if (k === 0 && o.drumstone !== false) for (const s of [-1, 1]) { b.cyl('stone', .42, .42, .2, m + s * (dw / 2 + .1), y0 + .32, zw + .52, '#cfcbc1', 18, 0, Math.PI / 2); b.box('stone', .3, .4, .9, m + s * (dw / 2 + .1), y0, zw + .5, '#bab6ac'); }
    } else {
      b.box(wall, bw, H, .3, m, y0, zw, wallCol); b.panel('relief', bw - .44, H * .74, m, y0 + .3, zw + .17, wall === 'brick' ? '#d8a08c' : 0xffffff); if (k % 2 === 0) b.panel('lattice', bw * .5, 1.2, m, y0 + 1.35, zw + .2, 0xffffff);
    }
  }
  b.box('stone', .34, H, .42, X[bays], y0, zw, '#a39f95');
  // 側牆與後牆
  for (const s of [-1, 1]) { b.box(side, .34, H, d - porch, s * (hw - .35), y0, -porch / 2, sideCol); b.box('stone', .4, 1, d - porch, s * (hw - .35), y0, -porch / 2, '#a9a59b'); b.push(s * (hw - .16), 0, 0, s * Math.PI / 2); if (o.sideRelief !== false) for (let i = 0, n = Math.floor((d - porch) / 3); i < n; i++) b.panel('relief', 2.3, H * .6, -s * (-porch / 2 - (d - porch) / 2 + 1.6 + i * 3), y0 + 1.1, .03, side === 'brick' ? '#d8a08c' : 0xffffff); b.pop(); }
  if (o.through) { for (const s of [-1, 1]) b.box(side, w * .3, H, .3, s * (hw - w * .15 - .2), y0, -hd + .3, sideCol); } else b.box(side, w - .5, H, .3, 0, y0, -hd + .3, sideCol);
  // 室內柱
  for (const s of [-1, 1]) for (const q of (d > 13 ? [-.28, .12] : [-.1])) b.cyl('paint', .26, .28, H, s * unit * 1.05, y0, d * q, '#8f1e17', 12);
  // 燈籠
  if (o.lanterns !== 0) for (let i = 0; i < bays; i++) if (cols !== 'none') b.stamp(lanternT(o.lanCol), M((X[i] + X[i + 1]) / 2, top - 1.5, zf - .9));
  // 神龕
  if (o.altar) {
    const A = o.altar, az = -hd + 2.1; b.box('carve', Math.min(w * .7, 9), H - .4, .2, 0, y0, -hd + .6, 0xffffff); b.panel('carve', Math.min(w * .7, 9), H - .4, 0, y0, -hd + .72, 0xffffff, 0, 4, 2);
    b.box('stone', Math.min(w * .6, 7), .9, 2.4, 0, y0, az - .2, '#9d968a'); b.at(0, y0 + .9, az, 0, b => deity(b, A), A.scale || 1);
    for (const s of A.side ? [-1, 1] : []) b.at(s * 2.3, y0 + .9, az + .1, 0, b => deity(b, { ...A.side, robe: s < 0 ? A.side.robe : (A.side.robe2 || A.side.robe), face: s < 0 ? A.side.face : (A.side.face2 || A.side.face) }), .72);
    b.box('wood', 3.6, 1.05, .8, 0, y0, az + 2, '#6d1f18'); b.panel('carve', 3.6, .85, 0, y0 + .1, az + 2.42, 0xffffff, 0, 3, 1);
    for (const s of [-1, 1]) { b.cyl('gold', .05, .09, .45, s * 1.3, y0 + 1.05, az + 2, '#e8b84a', 8); b.cyl('lamp', .045, .045, .3, s * 1.3, y0 + 1.5, az + 2, '#ffb35c', 6); b.lathe('paint', [[0, 0], [.1, .02], [.16, .2], [.07, .36], [.1, .42]], s * .85, y0 + 1.05, az + 2, '#e8e2d5', 10); for (let i = 0; i < 5; i++) b.sph('matte', .09, s * .85 + rr(-.13, .13), y0 + 1.62 + rr(-.05, .12), az + 2 + rr(-.1, .1), pick(['#e4567a', '#f4d35e', '#fff']), 1, 1, 1, 5); if (o.towers !== false) b.stamp(lightTowerT(), M(s * Math.min(hw - 1.4, 4.6), y0, az + .6, 0, 1, Math.min(1, H / 4.4), 1)); }
    b.cyl('metal', .26, .18, .24, 0, y0 + 1.05, az + 2, '#8a6a3a', 12); S.focus(E, 0, y0 + 1.5, az, o); if (A.label) { const p = textMesh(A.label, Math.min(4.2, .62 * [...A.label].length), .7, {}); p.position.set(0, top - .7, az + 1.6); E.add(p); }
  }
  // 匾額、對聯
  if (o.plaque) { const n = [...o.plaque].length, pw = Math.min(X[(bays + 1) / 2] - X[(bays - 1) / 2] + (o.plaqueWide || .6), n * 1), p = textMesh(o.plaque, pw, pw / n * 1.25, o.plaqueStyle); p.position.set(0, top - .72, zf + .62); p.rotation.x = .16; E.add(p); }
  if (o.couplet) for (const s of [-1, 1]) { const p = textMesh(o.couplet[s < 0 ? 1 : 0], .4, 2.7, { vertical: true, bg: '#7d1712' }); p.position.set(s * (abs(X[(bays - 1) / 2]) + .0), y0 + 2.1, zw + .24); E.add(p); }
  // 屋頂（可掀開）
  const R = S.roof(name, x, z, ry, o.liftH); const r = R.bag; const ov = o.over ?? 1.3; r.box('wood', w - .8, .3, d - .8, 0, top - .02, 0, '#5d1a14');
  roof(r, type, { ...o, w: w + ov * 2 * (type === 'gable' || type === 'sanchuan' ? .3 : 1), d: d + ov * 2, y: top + .1, col, wallCol: o.gableCol || '#cbb59c', wallMat: o.gableMat || 'plaster' });
  b.pop();
  S.block(x, z, ry, w, d, H); return { X, top, zf, zw, y0, E };
}

/* ---------- 樓塔與牌樓 ---------- */
export function tower(S, o) { // 鐘鼓樓、文昌閣、寶塔
  const { x = 0, z = 0, ry = 0, y = 0, n = 6, r = 2.6, H = 3.2, tiers = 2, shrink = .86, col = '#c8662e', bodyMat = 'plaster', bodyCol = '#d9cbb8', over = 1.2, bulge = 0 } = o;
  const b = S.bag; b.push(x, y, z, ry); const off = n === 4 ? 0 : Math.PI / n; let Y = 0, R = r;
  b.cyl('stone', r * 1.35, r * 1.45, .7, 0, 0, 0, '#c1bcb1', n, 0, 0, Math.PI / n); Y = .7;
  for (let t = 0; t < tiers; t++) {
    const h = H * (t ? (o.upper ?? .82) : 1) * Math.pow(o.hs ?? 1, t); const k = Math.cos(Math.PI / n); b.cyl(bodyMat, R / k * .94, R / k * .94, h, 0, Y, 0, bodyCol, n, 0, 0, Math.PI / n);
    for (let i = 0; i < n; i++) { const a = i * TAU / n, q = R * .94; b.push(0, Y, 0, a); const f = 2 * q * Math.tan(Math.PI / n); if (o.win !== false) { b.panel(o.winMat || 'lattice', f * .46, h * .6, 0, h * .18, q + .02, 0xffffff); } b.panel('carve', f * .98, h * .16, 0, h * .84, q + .03, 0xffffff, 0, 2, 1); b.cyl(o.postMat || 'paint', .12, .13, h, f / 2, 0, q, o.postCol || '#96241b', 8); if (o.rail && t) { b.box('paint', f * 1.25, .1, .08, 0, .62, q + .62, '#c9c2b4'); b.box('paint', f * 1.25, .08, .06, 0, .3, q + .62, '#c9c2b4'); } b.pop(); }
    Y += h; const last = t === tiers - 1; const R2 = R * shrink, ro = R + over * Math.pow(.96, t);
    skirt(b, { sides: polySides(n, last ? .22 : R2 * .96, ro), yi: Y + (last ? ro * (o.peak ?? .78) : (ro - R2) * .5), yo: Y - .05, lift: o.lift ?? .55, col, trim: o.trim, bulge: last ? bulge : 0, curl: o.curl ?? .75, rib: o.rib || .42, figs: o.figs });
    if (last) { const T0 = Y + ro * (o.peak ?? .78); b.lathe('gold', [[0, 0], [.34, .05], [.22, .3], [.34, .55], [.12, .85], [.05, 1.3], [0, 1.5]], 0, T0 - .1, 0, '#e2ab3c', 12, Math.max(.7, r / 3)); }
    else Y += (ro - R2) * .42; R = R2;
  }
  if (o.bell) { b.lathe('metal', [[0, 1.3], [.3, 1.25], [.46, .9], [.52, .3], [.6, 0], [.52, 0], [.42, .9], [0, 1.15]], 0, .7 + H * 1.1, 0, '#8a7a48', 16); }
  b.pop(); S.block(x, z, ry, r * 2, r * 2, H * tiers); return Y;
}
export function archway(S, o) { // 牌樓
  const { x = 0, z = 0, ry = 0, y = 0, w = 16, H = 7, col = '#d2872c', name = '', mat = 'stone', matCol = '#cfcac0', gold = false } = o; const b = S.bag; b.push(x, y, z, ry); const E = S.sub(x, z, ry, y);
  const P = [-w / 2, -w * .23, w * .23, w / 2], hs = [H * .74, H, H, H * .74]; const gm = gold ? 'gold' : mat, gc = gold ? '#e3b040' : matCol;
  P.forEach((p, i) => { b.box('stone', 1.35, .9, 1.6, p, 0, 0, '#b8b3a8'); b.box(gm, .8, hs[i], .8, p, .8, 0, gc); if (gold) b.stamp(dragonColT('gold'), M(p, .9, .75, 0, .9, hs[i] / 5.6, .9)); });
  for (const s of [-1, 1]) { b.box(gm, w * .27, .8, .7, s * w * .365, H * .74 - .3, 0, gc); b.panel('carve', w * .25, .7, s * w * .365, H * .74 - .25, .37, 0xffffff, 0, 3, 1); b.box(gm, w * .27, .6, .55, s * w * .365, H * .56, 0, gc); b.panel('relief', w * .25, .5, s * w * .365, H * .57, .29); b.at(s * w * .365, H * .74 + .6, 0, 0, b => { band(b, w * .25, 1, 0, .9); gable(b, { w: w * .31, d: 3, h: .95, y: .9, col, deco: false, lift: .45, tail: .7, figs: false }); }); }
  b.box(gm, w * .5, .9, .8, 0, H * .78, 0, gc); b.box(gm, w * .5, .7, .8, 0, H + .2, 0, gc); b.panel('carve', w * .46, .6, 0, H + .24, .43, 0xffffff, 0, 5, 1); b.box('paint', w * .46, H * .12, .5, 0, H * .88, 0, '#7d1712');
  b.at(0, H + .9, 0, 0, b => { band(b, w * .46, 1.3, 0, 1); gable(b, { w: w * .54, d: 3.8, h: 1.25, y: 1, col, lift: .75, pal: o.pal || 'green', deco: o.deco }); });
  if (name) for (const s of [1, -1]) { const n = [...name].length, h = Math.min(H * .15, w * .42 / n), p = textMesh(name, h * n * 1.12, h * 1.25, o.plaque || {}); p.position.set(0, H * .925, s * .5); if (s < 0) p.rotation.y = Math.PI; E.add(p); }
  b.pop(); for (const p of P) S.block(x + Math.cos(ry) * p, z - Math.sin(ry) * p, 0, 1.4, 1.6, H);
}
export function wallRun(S, x1, z1, x2, z2, h = 2.2, matN = 'brick', c = '#ffffff', capCol = '#c8662e') {
  const b = S.bag, L = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(-(z2 - z1), x2 - x1); b.push((x1 + x2) / 2, 0, (z1 + z2) / 2, a); b.box(matN, L, h, .4, 0, 0, 0, c); b.box('stone', L, .5, .5, 0, 0, 0, '#aaa69c');
  for (const s of [1, -1]) b.surf('tile', (u, v) => [(u - .5) * L, h + .34 - v * .32, s * v * .5], 1, 2, capCol, 1, 1, s > 0); b.cyl('tile', .1, .1, L, 0, h + .3 - L / 2, 0, capCol, 6, 0, Math.PI / 2); b.pop(); S.block((x1 + x2) / 2, (z1 + z2) / 2, a, L, .5, h);
}
