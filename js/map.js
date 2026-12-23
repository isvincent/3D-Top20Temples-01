// MapLibre 真實地圖（衛星影像需要網路）
let map, ml, marks = {};
export async function openMap(el, list, cur, onPick) {
  if (!ml) ml = await import('../vendor/maplibre-gl.mjs'); const M = ml.default?.Map ? ml.default : ml; const at = '影像 © Esri, Maxar, Earthstar Geographics';
  if (!map) { map = new M.Map({ container: el, style: { version: 8, sources: { sat: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19, attribution: at } }, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#24454f' } }, { id: 'sat', type: 'raster', source: 'sat' }] }, center: [120.9, 23.7], zoom: 6.4, maxPitch: 70, attributionControl: { compact: false } }); map.addControl(new M.NavigationControl({ visualizePitch: true }), 'top-left'); map.addControl(new M.ScaleControl({ unit: 'metric' }), 'bottom-left');
    for (const t of list) { const b = document.createElement('button'); b.className = 'mk'; b.innerHTML = `<i>${t.n}</i><span>${t.short}</span>`; b.setAttribute('aria-label', t.name); b.onclick = e => { e.stopPropagation(); onPick(t); }; marks[t.id] = b; new M.Marker({ element: b, anchor: 'bottom' }).setLngLat([t.ll[1], t.ll[0]]).addTo(map); } map.on('zoom', () => el.classList.toggle('far', map.getZoom() < 9)); el.classList.add('far'); }
  map.resize(); focus(cur);
  return map;
}
export function focus(t) { if (!map) return; for (const k in marks) marks[k].classList.toggle('on', t?.id === k); if (t) map.flyTo({ center: [t.ll[1], t.ll[0]], zoom: t.scale ? 15.6 : 17.6, pitch: 45, duration: 2600 }); else map.flyTo({ center: [120.9, 23.7], zoom: 6.4, pitch: 0, duration: 1600 }); }
