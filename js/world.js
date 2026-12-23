// 依廟宇資料組出一座可互動的場景
import { T, pick } from './kit.js';
import { Stage } from './stage.js';
import { SCENES, finishViews } from './scenes.js';
const FIT = { // 職稱 → 服裝
  guide: { top: '#1f6b5a', bottom: '#3a3f45', hat: 'cap', hatCol: '#1f6b5a' }, elder: { top: '#e8e2d2', bottom: '#5b5348', old: true, sleeve: 'short' }, tourist: { top: '#e98a4a', bottom: '#4a5560', prop: 'pack', sleeve: 'short', shorts: true }, pilgrim: { top: '#d9cfae', bottom: '#38424d', prop: 'bag' },
  vendor: { top: '#c94f3d', bottom: '#444', hat: 'cone', coat: '#efe6d2' }, keeper: { top: '#e2b13f', bottom: '#2b2f36', coat: '#e2b13f' }, team: { top: '#d9482f', bottom: '#f2eee6', hat: 'cap', hatCol: '#e8b63c', sleeve: 'short' }, student: { top: '#f4f1ea', bottom: '#2b4a66', prop: 'pack', propCol: '#2468a8', sleeve: 'short', s: .92 }, craft: { top: '#6a5a4a', bottom: '#3a3f45', coat: '#8a6b45', hat: 'cap', hatCol: '#d9cfae' },
  blue: { top: '#3f72b0', robe: true, prop: 'incense' }, monk: { top: '#9a7b3e', robe: true, hat: 'monk' }, scholar: { top: '#2f4a72', robe: true, hat: 'scholar' }, yisheng: { top: '#e0ab3c', robe: true, hat: 'cap', hatCol: '#1c1c22', prop: 'feather', s: .88 }, fisher: { top: '#2f5f8a', bottom: '#2b2f36', hat: 'cap', hatCol: '#2f5f8a', old: true }, taoist: { top: '#22324a', robe: true, hat: 'scholar' }, fire: { top: '#d96a1f', bottom: '#d96a1f', hat: 'helm', hatCol: '#e8c43c' },
};
export function buildWorld(d, ctx) {
  const S = new Stage(ctx); SCENES[d.id](S); finishViews(S); const used = [];
  d.ppl.forEach(([name, role, fit, pose, spot, say], i) => { let [x, z, y = 0] = S.spots[spot] || S.spots.plaza || [i * 2 - 4, 12]; for (let k = 0; k < 14 && (used.some(u => Math.hypot(u[0] - x, u[1] - z) < 2) || (!y && S.hit(x, z, .35) && spot !== 'altar')); k++) { x += Math.cos(k * 2.4) * (.8 + k * .22); z += Math.sin(k * 2.4) * (.8 + k * .22); } used.push([x, z]);
    if (spot === 'altar' && S.altar) { const f = S.altar; x = f.p.x + 1.9 * f.dir.z; z = f.p.z + 3.1 * f.dir.z; y = S.mb ?? f.p.y - .9; }
    S.person({ ...FIT[fit], x, z, y, ry: spot === 'altar' && ['pray', 'incense'].includes(pose) ? Math.PI : (i % 3 - 1) * .5, pose, name, role, say, prop: pose === 'photo' ? 'phone' : pose === 'incense' ? 'incense' : pose === 'sweep' ? 'broom' : FIT[fit].prop, base: pose }); });
  S.finish(); return S;
}
