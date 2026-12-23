// 人物：實例化關節人偶，每個部位一次繪製；動作由姿勢函式計算
import { T, canvas, texOf, rnd, rr, pick } from './kit.js';
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const SKIN = ['#e8bd97', '#d9a57c', '#f0ccab', '#c98f66', '#e2b48c'];
function faceTex() { return texOf(canvas(512, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); const c = 128, y = 122; for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(c + s * 23, y, 11, 6.5, 0, 0, TAU); g.fill(); g.fillStyle = '#241a16'; g.beginPath(); g.arc(c + s * 23, y, 6, 0, TAU); g.fill(); g.fillStyle = '#4a352a'; g.fillRect(c + s * 23 - 13, y - 17, 26, 4); g.fillStyle = 'rgba(226,120,100,.35)'; g.beginPath(); g.arc(c + s * 34, y + 24, 12, 0, TAU); g.fill(); } g.fillStyle = 'rgba(120,70,50,.45)'; g.fillRect(c - 4, y + 10, 8, 8); g.strokeStyle = '#9c3f35'; g.lineWidth = 4; g.beginPath(); g.arc(c, y + 24, 12, .3, Math.PI - .3); g.stroke(); }), { repeat: false }); }
const L = (pts, seg = 10) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg);
function geos() {
  const sq = (g, x, z) => { g.scale(x, 1, z); return g; };
  return {
    torso: sq(L([[0, -.04], [.17, -.04], [.18, .1], [.17, .25], [.205, .42], [.2, .52], [.09, .58], [.06, .62], [0, .62]], 12), 1.08, .72),
    robe: sq(L([[0, -.88], [.3, -.88], [.27, -.6], [.2, -.1], [.18, .04], [0, .06]], 14), 1.05, .85), coat: sq(L([[.24, -.38], [.215, -.1], [.19, .06], [0, .08]], 12), 1.05, .82),
    head: new T.SphereGeometry(.125, 14, 12).scale(.94, 1.14, .98), hair: new T.SphereGeometry(.137, 12, 9, 0, TAU, 0, Math.PI * .56).scale(1, 1.1, 1.02).rotateX(-.42),
    bun: new T.SphereGeometry(.07, 8, 6).translate(0, .06, -.15), arm: new T.CapsuleGeometry(.052, .2, 3, 8).translate(0, -.13, 0), fore: new T.CapsuleGeometry(.04, .19, 3, 8).translate(0, -.12, 0), hand: new T.SphereGeometry(.05, 7, 6).scale(.8, 1.2, .6).translate(0, -.29, 0),
    leg: new T.CapsuleGeometry(.075, .3, 3, 8).translate(0, -.21, 0), shin: new T.CapsuleGeometry(.056, .3, 3, 8).translate(0, -.2, 0), shoe: new T.BoxGeometry(.1, .08, .25).translate(0, -.42, .05),
    cap: (() => { const g = new T.SphereGeometry(.146, 12, 6, 0, TAU, 0, Math.PI / 2).translate(0, .04, 0); return g; })(), brim: new T.BoxGeometry(.2, .015, .14).translate(0, .05, .18), cone: L([[.3, .05], [0, .24]], 14), sq: new T.BoxGeometry(.34, .03, .34).translate(0, .17, 0), helm: L([[.16, .02], [.15, .12], [.08, .2], [.02, .24], [.015, .4], [0, .42]], 10),
    incense: new T.CylinderGeometry(.006, .006, .42, 4).translate(0, -.36, .12).rotateX(-.4), bag: new T.BoxGeometry(.24, .26, .12).translate(0, -.45, .02), phone: new T.BoxGeometry(.08, .15, .012).translate(0, -.36, .05), stick: new T.CylinderGeometry(.018, .018, .5, 6).rotateX(Math.PI / 2).translate(0, -.32, .2), broom: new T.CylinderGeometry(.02, .02, 1.5, 6).translate(0, -.3, .1), feather: new T.ConeGeometry(.05, .8, 5).translate(0, .1, .1), staff: new T.CylinderGeometry(.018, .018, 2.2, 6).translate(0, .1, .06), pennant: (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 1.2, .06, 0, .5, .06, .75, .85, .06], 3)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); return g; })(), tray: new T.CylinderGeometry(.2, .16, .05, 12).translate(0, -.3, .16), pack: new T.BoxGeometry(.28, .36, .16).translate(0, .28, -.2), umbrella: L([[.6, .75], [.35, .95], [0, 1.05]], 10),
  };
}
let G;
const OUT = [['#c94f3d', '#2f3a4a'], ['#3f6f94', '#d8cfc0'], ['#e7b948', '#3a3f45'], ['#f2eee6', '#2b4a66'], ['#5f8a5c', '#6a5a4a'], ['#d98aa0', '#f0ebe2'], ['#7a5a88', '#30343c'], ['#e98a4a', '#4a5560'], ['#9fb7c4', '#444'], ['#f4f1ea', '#8c4038'], ['#38424d', '#b7a98f'], ['#b8d0b0', '#3d4f63']];
export class Crowd {
  constructor(parent, max = 110) {
    G ||= geos(); this.list = []; this.max = max; this.group = new T.Group(); parent.add(this.group); this.im = {}; this.cnt = {}; const ft = faceTex();
    for (const k in G) { const m = new T.MeshStandardMaterial({ roughness: k === 'head' || k === 'hand' ? .65 : .85, side: ['cone', 'coat', 'pennant', 'umbrella', 'cap', 'hair'].includes(k) ? T.DoubleSide : T.FrontSide }); if (k === 'head') m.map = ft; const two = ['arm', 'fore', 'hand', 'leg', 'shin', 'shoe'].includes(k) ? 2 : 1, i = new T.InstancedMesh(G[k], m, max * two); i.frustumCulled = false; i.count = 0; i.instanceMatrix.setUsage(T.DynamicDrawUsage); i.setColorAt(0, new T.Color('#fff')); this.im[k] = i; this.group.add(i); }
    const sg = new T.CircleGeometry(.42, 14).rotateX(-Math.PI / 2); this.sh = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .26, depthWrite: false }), max); this.sh.frustumCulled = false; this.sh.count = 0; this.group.add(this.sh);
  }
  add(o) { if (this.list.length >= this.max) return null; const q = pick(OUT); const p = { x: 0, z: 0, y: 0, ry: 0, s: rr(.93, 1.04), top: q[0], bottom: q[1], skin: pick(SKIN), hair: pick(['#201a17', '#2c211b', '#3a2a20', '#1a1a1c']), long: rnd() < .4, pose: 'idle', ph: rnd() * 10, sp: rr(.75, 1.2), child: false, ...o }; if (p.child) p.s = rr(.62, .76); if (p.old) { p.hair = '#d8d4cc'; p.lean = .14; } this.list.push(p); return p; }
  pose(p, t) { // 回傳關節角
    const q = { y: 0, lean: p.lean || 0, hL: 0, hR: 0, kL: 0, kR: 0, aL: 0, aR: 0, zL: .1, zR: -.1, eL: -.2, eR: -.2, hx: 0, hy: 0, roll: 0 }; const k = t * 1 + p.ph; let m = p.act && t < p.actT ? p.act : p.pose;
    switch (m) {
      case 'walk': case 'march': { const f = k * (m === 'march' ? 4.4 : 5.4) * p.sp, a = m === 'march' ? .62 : .5; q.hL = sin(f) * a; q.hR = -sin(f) * a; q.kL = Math.max(0, -cos(f)) * .8 * (m === 'march' ? 1.3 : 1); q.kR = Math.max(0, cos(f)) * .8 * (m === 'march' ? 1.3 : 1); q.aL = -sin(f) * a * .9; q.aR = sin(f) * a * .9; q.eL = q.eR = -.35; q.y = Math.abs(sin(f)) * .025; break; }
      case 'pray': { const b = Math.pow(Math.max(0, sin(k * .8)), 2); q.lean += .08 + b * .5; q.aL = q.aR = -.75 - b * .2; q.zL = -.28; q.zR = .28; q.eL = q.eR = -1.55; q.hx = b * .3; break; }
      case 'incense': { const b = Math.pow(Math.max(0, sin(k * .7)), 3); q.lean += b * .35; q.aL = q.aR = -1.05 - b * .5; q.zL = -.25; q.zR = .25; q.eL = q.eR = -1.1; q.hx = b * .25; break; }
      case 'kneel': { const b = Math.pow(Math.max(0, sin(k * .55)), 2); q.y = -.46; q.hL = q.hR = .12; q.kL = q.kR = 1.62; q.lean = .1 + b * .95; q.aL = q.aR = -.8 - b * .7; q.zL = -.2; q.zR = .2; q.eL = q.eR = -1.4 + b * .9; break; }
      case 'crawl': { q.y = -.62; q.lean = 1.35; q.hL = -1.2; q.hR = -1.2; q.kL = q.kR = 1.5; q.aL = q.aR = -1.35; q.hx = -.6; break; }
      case 'sit': q.y = -.44; q.hL = q.hR = -1.5; q.kL = q.kR = 1.5; q.aL = -.5 + sin(k) * .1; q.aR = -.6; q.eL = q.eR = -.8; q.hy = sin(k * .5) * .4; break;
      case 'wave': q.aR = -2.75; q.zR = -.35 + sin(k * 7) * .35; q.eR = -.35; q.hx = -.08; break;
      case 'talk': q.aR = -.75 + sin(k * 2.3) * .35; q.eR = -1.0 + sin(k * 3.1) * .3; q.aL = -.3 + sin(k * 1.7) * .25; q.eL = -.9; q.hy = sin(k * 1.1) * .22; q.hx = sin(k * 2) * .06; break;
      case 'point': q.aR = -1.75 + sin(k) * .08; q.zR = -.3; q.eR = -.08; q.hy = sin(k * .7) * .3; break;
      case 'photo': q.aL = q.aR = -1.35; q.eL = q.eR = -.7; q.zL = -.1; q.zR = .1; q.lean += .04; break;
      case 'sweep': q.lean += .25; q.aL = -.9 + sin(k * 2.4) * .25; q.aR = -.7 + sin(k * 2.4) * .3; q.eL = q.eR = -.5; q.hy = sin(k * 2.4) * .2; q.roll = sin(k * 2.4) * .05; break;
      case 'drum': q.aR = -1.5 + Math.max(0, sin(k * 7)) * .9; q.aL = -1.5 + Math.max(0, -sin(k * 7)) * .9; q.eL = q.eR = -.7; q.lean += .08; break;
      case 'cook': q.lean += .16; q.aR = -.95 + sin(k * 4) * .2; q.eR = -.8 + cos(k * 4) * .2; q.aL = -.7; q.eL = -.9; break;
      case 'carry': { const f = k * 5.2; q.hL = sin(f) * .42; q.hR = -sin(f) * .42; q.kL = Math.max(0, -cos(f)) * .7; q.kR = Math.max(0, cos(f)) * .7; q.aR = -2.5; q.zR = -.1; q.eR = -1.5; q.aL = sin(f) * .3; q.y = Math.abs(sin(f)) * .03; break; }
      case 'yi': { const b = Math.floor(k * .32) % 4, u = (k * .32) % 1, e = u < .3 ? u / .3 : 1; const A = [[-1.5, -1.5, 0], [-2.6, -.4, .1], [-1.2, -1.2, .45], [-.5, -2.6, .1]], P = A[(b + 3) % 4], N = A[b]; q.aL = P[0] + (N[0] - P[0]) * e; q.aR = P[1] + (N[1] - P[1]) * e; q.lean = P[2] + (N[2] - P[2]) * e; q.eL = q.eR = -.25; q.hL = b === 1 ? -.35 : 0; q.kL = b === 1 ? .5 : 0; q.hy = b === 1 ? .3 : b === 3 ? -.3 : 0; break; }
      case 'dance': q.y = Math.abs(sin(k * 5)) * .12; q.aL = -2 + sin(k * 5) * .8; q.aR = -2 - sin(k * 5) * .8; q.zL = .5; q.zR = -.5; q.hL = -.4 + sin(k * 5) * .5; q.hR = -.4 - sin(k * 5) * .5; q.kL = q.kR = .7; q.roll = sin(k * 2.5) * .12; break;
      case 'ride': q.y = -.18; q.hL = q.hR = -1.35; q.kL = q.kR = 1.3; q.aL = q.aR = -.95; q.eL = q.eR = -.35; break;
      case 'meditate': q.y = -.72; q.hL = -1.45; q.hR = -1.45; q.kL = q.kR = 2.3; q.aL = q.aR = -.35; q.zL = -.12; q.zR = .12; q.eL = q.eR = -1.1; q.hx = .12; break;
      case 'shou': q.aR = -1.35 + sin(k * 3) * .3; q.zR = sin(k * 1.5) * .35; q.eR = -.4; q.aL = -.5; q.eL = -1; break;
      case 'joy': q.y = Math.abs(sin(k * 6)) * .16; q.aL = q.aR = -2.8 + sin(k * 9) * .15; q.zL = .3; q.zR = -.3; break;
      default: q.aL = sin(k * .9) * .06; q.aR = -sin(k * .9) * .06; q.hy = sin(k * .43) * .45; q.hx = sin(k * .31) * .06; q.lean += sin(k * .7) * .01;
    } return q;
  }
  update(t) {
    const c = this.cnt; for (const k in this.im) c[k] = 0; let n = 0; const put = (k, m, col) => { const i = this.im[k], j = c[k]++; i.setMatrixAt(j, m); if (col) { _c.set(col); i.setColorAt(j, _c); } };
    for (const p of this.list) {
      if (p.hide) continue; const q = this.pose(p, t); this.seat = q.y; _root.compose(_v.set(p.x, p.y + q.y * p.s, p.z), _q.setFromEuler(_e.set(0, p.ry, q.roll)), _s.set(p.s, p.s, p.s));
      _tor.copy(_root).multiply(R(0, .9, 0, q.lean, 0, 0)); put('torso', _tor, p.top); if (p.robe) put('robe', _tmp.copy(_root).multiply(R(0, .9, 0, q.lean * .25, 0, 0)), p.robe === true ? p.top : p.robe); else if (p.coat) put('coat', _tor, p.coat);
      _hd.copy(_tor).multiply(R(0, .72, 0, q.hx, q.hy, 0)); put('head', _hd, p.skin); if (p.hat !== 'monk') put('hair', _hd, p.hair); if (p.long && !p.hat) put('bun', _hd, p.hair);
      if (p.hat === 'cap') { put('cap', _hd, p.hatCol || '#e8b63c'); put('brim', _hd, p.hatCol || '#e8b63c'); } else if (p.hat === 'cone') put('cone', _hd, p.hatCol || '#d9b878'); else if (p.hat === 'scholar') { put('cap', _hd, '#1c1c22'); put('sq', _hd, '#1c1c22'); } else if (p.hat === 'helm') put('helm', _hd, p.hatCol || '#c23a2c');
      for (const s of [-1, 1]) { const Lf = s < 0; _a.copy(_tor).multiply(R(s * .215, .49, 0, Lf ? q.aL : q.aR, 0, Lf ? -q.zL : -q.zR)); put('arm', _a, p.top); _b.copy(_a).multiply(R(0, -.27, 0, Lf ? q.eL : q.eR, 0, 0)); put('fore', _b, p.sleeve === 'short' ? p.skin : p.top); put('hand', _b, p.skin); if (!Lf && p.prop) for (const w of [].concat(p.prop)) { if (w === 'flag') { put('staff', _tmp.copy(_root).multiply(R(.3, 1.1, .28, 0, 0, 0)), '#a98a55'); put('pennant', _tmp, p.propCol || '#e2b13f'); } else if (w === 'pack') put('pack', _tor, p.propCol || '#3f6f94'); else if (w === 'umbrella') { put('staff', _tmp.copy(_root).multiply(R(.28, 1.2, .2, 0, 0, 0, .6)), '#5a3a1e'); put('umbrella', _tmp.copy(_root).multiply(R(.28, 1.05, .2, 0, 0, 0)), p.propCol || '#a8452f'); } else put(w, _b, p.propCol || { incense: '#b9442f', bag: '#c23a2c', phone: '#222', stick: '#8a5a33', broom: '#b08a4c', feather: '#f0ead8', tray: '#8a2a1f' }[w]); }
        if (!(p.robe && !['kneel', 'sit', 'ride', 'meditate'].includes(p.pose))) { _a.copy(_root).multiply(R(s * .092, .88, 0, Lf ? q.hL : q.hR, 0, 0)); put('leg', _a, p.robe ? p.top : p.bottom); _b.copy(_a).multiply(R(0, -.42, 0, Lf ? q.kL : q.kR, 0, 0)); put('shin', _b, p.shorts ? p.skin : p.robe ? p.top : p.bottom); put('shoe', _b, p.shoe || '#35302c'); } else { _a.copy(_root).multiply(R(s * .092, .88, 0, (Lf ? q.hL : q.hR) * .5, 0, 0)); _b.copy(_a).multiply(R(0, -.42, 0, 0, 0, 0)); put('shoe', _b, '#2a2522'); } }
      if (!p.air) this.sh.setMatrixAt(n++, _tmp.makeTranslation(p.x, p.y + .05, p.z));
    }
    for (const k in this.im) { const i = this.im[k]; i.count = c[k]; i.instanceMatrix.needsUpdate = true; if (i.instanceColor) i.instanceColor.needsUpdate = true; i.visible = c[k] > 0; } this.sh.count = n; this.sh.instanceMatrix.needsUpdate = true;
  }
  pick(ray) { let best = null, bd = 1e9; const o = ray.ray.origin, d = ray.ray.direction; for (const p of this.list) { if (p.hide) continue; for (const f of [.35, .85, 1.4]) { _v.set(p.x, p.y + f * p.s, p.z); const k = _v.clone().sub(o).dot(d); if (k < 0 || k > 220) continue; const e = _v.distanceTo(_v2.copy(d).multiplyScalar(k).add(o)); if (e < .34 + k * .004 && k < bd) { bd = k; best = p; } } } return best && { p: best, d: bd }; }
  dispose() { for (const k in this.im) { this.im[k].material.dispose(); this.im[k].dispose(); } this.sh.dispose(); this.group.removeFromParent(); }
}
const _root = new T.Matrix4(), _tor = new T.Matrix4(), _hd = new T.Matrix4(), _a = new T.Matrix4(), _b = new T.Matrix4(), _tmp = new T.Matrix4(), _r = new T.Matrix4(), _v = new T.Vector3(), _v2 = new T.Vector3(), _s = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(), _c = new T.Color(), _one = new T.Vector3(1, 1, 1), _vv = new T.Vector3(), _qq = new T.Quaternion(), _ee = new T.Euler(), _ss = new T.Vector3();
function R(x, y, z, rx, ry, rz, s = 1) { return _r.compose(_vv.set(x, y, z), _qq.setFromEuler(_ee.set(rx, ry, rz, 'YXZ')), s === 1 ? _one : _ss.set(s, s, s)); }
