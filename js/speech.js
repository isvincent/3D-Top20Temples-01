// 語音導覽：Web Speech API；裝置沒有中文語音時改以閱讀速度自動前進
const syn = window.speechSynthesis; let voices = [], tok = 0, timer, cur = null, voice = null;
const st = { on: true, rate: 1, name: localStorage.getItem('tt-voice') || '' };
const score = v => (/zh[-_]TW|cmn-Hant-TW/i.test(v.lang) ? 100 : /zh[-_]HK/i.test(v.lang) ? -50 : 20) + (/natural|online|neural|premium|enhanced/i.test(v.name) ? 30 : 0) + (/曉臻|HsiaoChen|Mei-?Jia|美佳|國語|Google/i.test(v.name) ? 15 : 0);
function load() { voices = (syn?.getVoices() || []).filter(v => /^(zh|cmn)/i.test(v.lang)).sort((a, b) => score(b) - score(a)); voice = voices.find(v => v.name === st.name) || voices.find(v => score(v) >= 20) || null; speech.onvoices?.(voices); }
export const split = t => t.match(/[^。！？；]+[。！？；]?[」』）]?/g) || [t];
export const speech = {
  st, get voices() { return voices; }, get voice() { return voice; }, setVoice(n) { st.name = n; localStorage.setItem('tt-voice', n); voice = voices.find(v => v.name === n) || voice; },
  stop() { tok++; clearTimeout(timer); syn?.cancel(); cur = null; },
  speak(text, { from = 0, onS, onEnd } = {}) {
    this.stop(); const id = ++tok, ss = split(text); let i = from; const est = s => (s.length / 4.6 + .45) * 1000 / st.rate;
    const next = () => { if (id !== tok) return; if (i >= ss.length) { cur = null; onEnd?.(); return; } const s = ss[i], k = i++; onS?.(k, ss.length); cur = { text, k }; let done = false; const go = () => { if (done || id !== tok) return; done = true; clearTimeout(timer); timer = setTimeout(next, 130); };
      if (st.on && voice && syn) { const u = new SpeechSynthesisUtterance(s.replace(/[「」『』]/g, '').replace(/重簷/g, '蟲簷').replace(/重建/g, '蟲建').replace(/重修/g, '蟲修').replace(/重檐/g, '蟲檐')); u.voice = voice; u.lang = voice.lang; u.rate = st.rate; u.onend = go; u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') { clearTimeout(timer); timer = setTimeout(go, est(s)); } }; speech._u = u; syn.speak(u); timer = setTimeout(go, est(s) * 2.6 + 4000); } else timer = setTimeout(go, est(s)); };
    timer = setTimeout(next, 60);
  },
};
if (syn) { load(); syn.addEventListener?.('voiceschanged', load); setTimeout(load, 900); }
