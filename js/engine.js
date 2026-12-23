// 引擎：繪圖器、天空、日照、鏡頭飛行與畫質調節
import * as T from '../vendor/three.min.js';
import { uni, mat } from './kit.js';
const gsap = window.gsap, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const C = h => new T.Color(h);
const PAL = [ // 太陽高度角(度)：天頂、地平、日光、環境光
  [-14, '#070d1f', '#182238', '#8ea2dc', .5, .62], [-4, '#1a2850', '#7a5a78', '#8d8fc8', .4, .5], [3, '#3d5c94', '#f2a572', '#ffa25e', 1.7, .62], [14, '#4f86c2', '#f5d9b4', '#ffd2a0', 2.7, .8], [34, '#3f83c9', '#cfe3ee', '#fff1dc', 3.3, .92], [90, '#3278c4', '#cfe4f0', '#fff8ec', 3.5, .95]].map(p => [p[0], C(p[1]), C(p[2]), C(p[3]), p[4], p[5]]);
const SKYV = 'varying vec3 d; void main(){ d=normalize(position); vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }';
const SKYF = `varying vec3 d; uniform vec3 top,hor,sunC,sun,gnd; uniform float night,uT,env,cloud;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){ vec3 v=normalize(d); float y=v.y; vec3 c=mix(hor,top,pow(clamp(y,0.,1.),.55)); float s=max(0.,dot(v,sun)); c+=sunC*(pow(s,9.)*.16+pow(s,60.)*.22)*(1.-night*.8);
 if(env<.5){ c+=sunC*smoothstep(.9994,.9997,s)*4.*(1.-night); c+=vec3(.9,.93,1.)*smoothstep(.9991,.9995,s)*night*1.2;
  if(y>.015){ vec2 q=v.xz/(y+.16); float f=fbm(q*1.15+vec2(uT*.006,0.)); float k=smoothstep(.5,.82,f)*smoothstep(.015,.2,y)*cloud; vec3 cc=mix(mix(hor,vec3(1.),.6)+sunC*.08,vec3(.13,.16,.25),night); cc*=mix(1.,.82,smoothstep(.62,.95,f)); c=mix(c,cc,k*.85); }
  if(night>.05&&y>0.){ vec2 g=vec2(atan(v.x,v.z)*90.,asin(y)*90.); vec2 id=floor(g); float r=h2(id); vec2 o=fract(g)-.5; c+=vec3(.9,.95,1.)*step(.985,r)*smoothstep(.22,.0,length(o))*night*(.6+.4*sin(uT*2.+r*90.)); } }
 c=mix(c,gnd,smoothstep(0.,-.12,y)); gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export class Engine {
  constructor(cv, { hq = 1 } = {}) {
    const r = this.r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.info.autoReset = false;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(46, 1, .3, 1600); this.scene.add(this.cam); this.scene.fog = new T.Fog('#cfe3ee', 120, 460);
    this.ctl = new T.OrbitControls(this.cam, cv); Object.assign(this.ctl, { enableDamping: true, dampingFactor: .08, rotateSpeed: .62, zoomSpeed: .9, panSpeed: .7, maxPolarAngle: 1.52, minDistance: 1.6, maxDistance: 200, screenSpacePanning: false }); this.ctl.touches = { ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_PAN };
    this.sun = new T.DirectionalLight('#fff', 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .05; this.scene.add(this.sun, this.sun.target);
    this.hemi = new T.HemisphereLight('#dfeaf5', '#8c7a63', 1); this.scene.add(this.hemi);
    this.flood = [0, 1].map(() => { const l = new T.SpotLight('#ffc98a', 0, 0, .95, .9, 0); this.scene.add(l, l.target); return l; });
    const U = this.U = { top: { value: C('#3278c4') }, hor: { value: C('#cfe4f0') }, sunC: { value: C('#fff') }, sun: { value: new T.Vector3(0, 1, 0) }, gnd: { value: C('#8d8a7c') }, night: uni.night, uT: uni.time, env: { value: 0 }, cloud: { value: 1 } };
    const sm = new T.ShaderMaterial({ vertexShader: SKYV, fragmentShader: SKYF, uniforms: U, side: T.BackSide, depthWrite: false }); this.sky = new T.Mesh(new T.SphereGeometry(10, 32, 20), sm); this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.scene.add(this.sky);
    const em = new T.ShaderMaterial({ vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: SKYF.replace(/#include <\w+>/g, ''), uniforms: { ...U, env: { value: 1 } }, side: T.BackSide }); this.envS = new T.Scene(); this.envS.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), em)); this.pm = new T.PMREMGenerator(r);
    this.h = 15; this.range = 55; this.center = new T.Vector3(); this.auto = true; this.pr = 1; this.hq = hq; this.off = [0, 0]; this.setHour(15); this.resize();
    this.touched = 0; this.ctl.addEventListener('start', () => { this.touched = performance.now(); this.stop(); this.onUser?.(); });
  }
  shadow() { this.r.shadowMap.needsUpdate = true; }
  setHour(h) {
    this.h = h; const el = Math.sin((h - 6) / 12 * Math.PI) * 64, az = (h - 12) / 6 * 1.25; let i = 0; while (i < PAL.length - 2 && el > PAL[i + 1][0]) i++; const A = PAL[i], B = PAL[i + 1], k = clamp((el - A[0]) / (B[0] - A[0]), 0, 1), U = this.U;
    U.top.value.lerpColors(A[1], B[1], k); U.hor.value.lerpColors(A[2], B[2], k); U.sunC.value.lerpColors(A[3], B[3], k); const n = uni.night.value = clamp((6 - el) / 10, 0, 1);
    const e = (el < -2 ? 48 : Math.max(el, 7)) * Math.PI / 180, a = el < -2 ? .7 : az; U.sun.value.set(-Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).normalize();
    this.sun.color.copy(U.sunC.value); this.sun.intensity = mix(A[4], B[4], k); this.hemi.color.copy(U.hor.value).lerp(C('#ffffff'), .35 * (1 - n)); this.hemi.groundColor.set(n > .5 ? '#3a2f33' : '#9a876c'); this.hemi.intensity = mix(A[5], B[5], k) * (1 + n * .5);
    U.gnd.value.copy(U.hor.value).multiplyScalar(.55); this.scene.fog.color.copy(U.hor.value).lerp(U.top.value, .12); this.r.toneMappingExposure = 1.02 + n * .22;
    mat('lamp').emissiveIntensity = .35 + n * 2.1; mat('facade').emissiveIntensity = n * .9; (uni.smokeB ||= { value: 1 }).value = 1 - n * .84; for (const l of this.flood) l.intensity = n * (this.floodK ?? 0);  this.place(); clearTimeout(this.et); if (!this.scene.environment) this.envUp(); else this.et = setTimeout(() => this.envUp(), 160); this.onHour?.(h);
  }
  envUp() { const o = this.rt; this.rt = this.pm.fromScene(this.envS, .02, .1, 30); this.scene.environment = this.rt.texture; this.scene.environmentIntensity = .75 - uni.night.value * .3; o?.dispose(); }
  lightTemple(S) { const f = this.flood, w = S.W || 18, k = S.far ? 2 : 1; f[0].position.set(-w * 1.1 * k, 11 * k, (S.fz || 5) + 24 * k); f[0].target.position.set(2, 6 * k, 0); f[1].position.set(w * 1.2 * k, 24 * k, (S.fz || 5) + 12 * k); f[1].target.position.set(0, 5 * k, S.mz || -18); for (const l of f) l.target.updateMatrixWorld(); this.floodK = 2.3; }
  tweenHour(h, d = 2) { this.ht?.kill(); const o = { h: this.h }; this.ht = gsap.to(o, { h, duration: d, ease: 'sine.inOut', onUpdate: () => this.setHour(o.h) }); }
  place(c, r) { if (c) this.center.copy(c); if (r) this.range = r; const s = this.sun; s.target.position.copy(this.center); s.position.copy(this.center).addScaledVector(this.U.sun.value, 150); s.target.updateMatrixWorld(); const k = s.shadow.camera; k.left = k.bottom = -this.range; k.right = k.top = this.range; k.near = 20; k.far = 320; k.updateProjectionMatrix(); this.shadow(); }
  resize() { const w = this.w = innerWidth, h = this.H = innerHeight; this.max = Math.min(devicePixelRatio || 1, this.hq > 1 ? 2 : 1.5); this.pr = Math.min(this.pr, this.max); this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.fit(); if (this.comp) { this.comp.setPixelRatio(this.pr); this.comp.setSize(w, h); } }
  /* 側欄與底欄會遮住畫面，將主體移到剩餘可視區域的中心 */
  fit(l = this.off[0], b = this.off[1], t = this.off[2] || 0) { this.off = [l, b, t]; const w = this.w, h = this.H, vw = w - l, vh = h - b - t, a = vw / vh; const base = 46, need = 2 * Math.atan(Math.tan(base * Math.PI / 360) * Math.max(1, 1.25 / a)) * 180 / Math.PI, vf = Math.min(74, need); this.cam.fov = 2 * Math.atan(Math.tan(vf * Math.PI / 360) * h / vh) * 180 / Math.PI; this.cam.fov = Math.min(96, this.cam.fov); this.cam.setViewOffset(w, h, l / 2, (b - t) / 2, w, h); this.cam.updateProjectionMatrix(); uni.px.value = h * this.pr / (2 * Math.tan(this.cam.fov * Math.PI / 360)); }
  stop() { this.tw?.kill(); this.tw = null; this.flying = false; }
  fly(p, t, d = 2.4, { arc = .12, done } = {}) {
    this.stop(); const c = this.cam, P0 = c.position.clone(), T0 = this.ctl.target.clone(), P1 = new T.Vector3(...p), T1 = new T.Vector3(...t), L = P0.distanceTo(P1), o = { k: 0 }, S0 = new T.Spherical().setFromVector3(P0.clone().sub(T0)), S1 = new T.Spherical().setFromVector3(P1.clone().sub(T1)); let da = S1.theta - S0.theta; da = Math.atan2(Math.sin(da), Math.cos(da)); const sp = new T.Spherical(); this.flying = true;
    const up = () => { const k = o.k; this.ctl.target.lerpVectors(T0, T1, k); sp.set(mix(S0.radius, S1.radius, k) + Math.sin(k * Math.PI) * L * arc, mix(S0.phi, S1.phi, k), S0.theta + da * k); c.position.setFromSpherical(sp).add(this.ctl.target); c.lookAt(this.ctl.target); };
    if (!d) { o.k = 1; up(); this.flying = false; done?.(); return; } this.tw = gsap.to(o, { k: 1, duration: d, ease: 'power2.inOut', onUpdate: up, onComplete: () => { this.flying = false; done?.(); } });
  }
  bloom(on) { if (on && !this.comp) { const c = this.comp = new T.EffectComposer(this.r, new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, samples: 4 })); c.addPass(new T.RenderPass(this.scene, this.cam)); this.bp = new T.UnrealBloomPass(new T.Vector2(innerWidth / 2, innerHeight / 2), .42, .6, .92); c.addPass(this.bp); c.addPass(new T.OutputPass()); c.setPixelRatio(this.pr); c.setSize(this.w, this.H); } this.bl = on; }
  frame(dt) {
    if (!this.flying) this.ctl.update(); if (this.minY != null && this.cam.position.y < this.minY) this.cam.position.y = this.minY; this.r.info.reset();
    if (this.bl && uni.night.value > .4) this.comp.render(dt); else this.r.render(this.scene, this.cam);
    const f = this.fa = mix(this.fa || dt, dt, .05); this.fn = (this.fn || 0) + 1; if (this.auto && this.fn > 70 && !document.hidden) { let q = this.pr; if (f > 1 / 34) q *= .86; else if (f < 1 / 54) q *= 1.08; q = clamp(q, .7, this.max); if (Math.abs(q - this.pr) > .02) { this.pr = q; this.r.setPixelRatio(q); this.r.setSize(this.w, this.H, false); if (this.comp) { this.comp.setPixelRatio(q); } this.fit(); } this.fn = 0; }
  }
}
export { T, clamp, mix };
