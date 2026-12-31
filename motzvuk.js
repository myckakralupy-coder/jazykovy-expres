/* Rodinný expres – Motory: zvuk. Všechno se počítá přímo v telefonu, žádné nahrávky.
   Motor = smyčka s výbuchy přesně podle pořadí zapalování, přehrávaná tak rychle, jaké jsou otáčky.
   Benzin duní, nafta k tomu klepe, dvoutakt prská při každé otáčce a elektromotor píská. */
'use strict';
const MotZvuk = (() => {
  const KEY = 'jx1:mo:zvuk', cl = (x, a, b) => (x < a ? a : x > b ? b : x);
  let C = null, ven = null, M = null, on = null;
  const BUF = {};
  function zapnuto() { if (on == null) { const v = typeof lsGet === 'function' ? lsGet(KEY) : null, p = typeof CUR === 'function' ? CUR() : null; on = v ? v === '1' : !(p && p.set && p.set.sfx === false); } return on; }
  function prepni(v) { on = v == null ? !zapnuto() : !!v; if (typeof lsSet === 'function') lsSet(KEY, on ? '1' : '0'); if (ven) ven.gain.setTargetAtTime(on ? 1 : 0, C.currentTime, .03); return on; }
  function ctx() {
    if (C) { if (C.state === 'suspended' && document.visibilityState !== 'hidden') C.resume().catch(() => {}); return C; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { C = new A(); } catch (e) { return null; }
    const k = C.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; ven = C.createGain(); ven.gain.value = zapnuto() ? 1 : 0; ven.connect(k); k.connect(C.destination); document.addEventListener('visibilitychange', () => { try { if (document.visibilityState === 'hidden') C.suspend(); else C.resume(); } catch (e) { /* nic */ } }); return C;
  }
  /* jeden výbuch v čase t (s): dunění dole a k tomu střední tóny, které přehraje i malý reproduktor telefonu */
  const vln = (t, a, tau, f) => a * Math.exp(-t / tau) * Math.sin(2 * Math.PI * f * t);
  const TON = {
    b: t => vln(t, 1, .015, 78) + vln(t, .8, .012, 187) + vln(t, .72, .0095, 415) + vln(t, .3, .006, 830),
    n: t => vln(t, 1, .015, 62) + vln(t, .6, .01, 152) + vln(t, .6, .008, 370) + vln(t, .55, .0042, 1720) + vln(t, .4, .003, 2630),
    d: t => vln(t, .7, .01, 150) + vln(t, .9, .012, 392) + vln(t, .6, .009, 905) + vln(t, .2, .005, 1610)
  };
  const SUM = { b: [.5, .009], n: [.6, .0045], d: [.5, .008] }, BASE = { b: [900, 2300, 5400], n: [850, 1800, 3600], d: [1500, 4000, 9500] };
  /* smyčky pro tři různé otáčky: výbuch tak zní pořád stejně, mění se jen, jak rychle jdou po sobě. Cykly se trochu liší, ať to nezní jako bzučák. */
  function smycka(typ, off, base) {
    const id = typ + base + off.join('_'); if (BUF[id]) return BUF[id]; const sr = C.sampleRate, per = typ === 'd' ? 60 / base : 120 / base, st = typ === 'd' ? 360 : 720, N = Math.max(6, Math.round(.7 / per)), len = Math.round(per * N * sr), b = C.createBuffer(1, len, sr), x = b.getChannelData(0), T = TON[typ], [sa, st2] = SUM[typ], L = Math.round(.085 * sr), P = new Float32Array(L);
    for (let k = 0; k < L; k++) P[k] = T(k / sr) * Math.min(1, k / 22);
    for (let c = 0; c < N; c++) off.forEach((o, i) => { const s0 = Math.round((c + o / st) * per * sr), v = .84 + Math.random() * .26 + (off.length === 8 ? (i % 3 ? -.12 : .2) : 0); let lp = 0; for (let k = 0; k < L; k++) { const nz = (Math.random() * 2 - 1) * Math.exp(-k / sr / st2) * sa; lp += (nz - lp) * (typ === 'n' ? .75 : .45); x[(s0 + k) % len] += v * (P[k] + lp); } });
    let m = 0; for (let k = 0; k < len; k++) m = Math.max(m, Math.abs(x[k])); for (let k = 0; k < len; k++) x[k] *= .82 / m; return (BUF[id] = b);
  }
  /* podíl tří smyček při daných otáčkách */
  const podil = (B, ot) => { const u = Math.log2(Math.max(100, ot)), L = B.map(b => Math.log2(b)), w = [0, 0, 0]; if (u <= L[0]) w[0] = 1; else if (u >= L[2]) w[2] = 1; else { const i = u < L[1] ? 0 : 1, k = (u - L[i]) / (L[i + 1] - L[i]); w[i] = Math.sqrt(1 - k); w[i + 1] = Math.sqrt(k); } return w; };
  const filtr = (typ, ot, z) => 1500 + 3000 * z + ot * (typ === 'd' ? .25 : .3), sila = (typ, z) => (.42 + .48 * z) * (typ === 'd' ? .72 : 1);
  /* spustit motor: typ b / n / d / e, off = kdy který válec zapaluje */
  function start(typ, off) {
    if (!ctx()) return; off = off || [0]; const id = typ + off.join('_'); if (M && M.id === id) return; stop(); const g = C.createGain(); g.gain.value = 0; g.connect(ven); M = { id, typ, g, uz: [], sm: [] }; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.connect(g); M.f = f;
    if (typ === 'e') { f.frequency.value = 2600; for (const [t, k, v] of [['triangle', 1, .5], ['sine', 2.02, .24], ['sawtooth', .5, .06]]) { const o = C.createOscillator(), q = C.createGain(); o.type = t; o.frequency.value = 40; q.gain.value = v; o.connect(q); q.connect(f); o.start(); M.uz.push([o, k]); } }
    else { f.Q.value = .7; f.frequency.value = 1500; for (const b of BASE[typ]) { const s = C.createBufferSource(), q = C.createGain(); s.buffer = smycka(typ, off, b); s.loop = true; q.gain.value = 0; s.connect(q); q.connect(f); s.start(); M.sm.push([s, q, b]); } }
  }
  /* otáčky za minutu a jak moc motor zabírá (0–1) */
  function set(ot, zat) {
    if (!M || !C) return; const t = C.currentTime, z = cl(zat == null ? .4 : zat, 0, 1), k = .05;
    if (M.typ === 'e') { const f = cl(Math.abs(ot) / 60 * 8, 0, 3800); M.uz.forEach(([o, q]) => o.frequency.setTargetAtTime(Math.max(10, f * q), t, k)); M.g.gain.setTargetAtTime(Math.abs(ot) < 15 ? 0 : .06 + .16 * z + .05 * cl(Math.abs(ot) / 9000, 0, 1), t, k); M.f.frequency.setTargetAtTime(1400 + f * 1.4, t, k); return; }
    const w = podil(BASE[M.typ], ot); M.sm.forEach(([s, q, b], i) => { s.playbackRate.setTargetAtTime(cl(ot / b, .05, 5), t, .035); q.gain.setTargetAtTime(w[i], t, .04); }); M.f.frequency.setTargetAtTime(filtr(M.typ, ot, z), t, k); M.g.gain.setTargetAtTime(ot < 60 ? 0 : sila(M.typ, z), t, k);
  }
  function stop() { if (!M || !C) { M = null; return; } const m = M; M = null; const t = C.currentTime; m.g.gain.cancelScheduledValues(t); m.g.gain.setTargetAtTime(0, t, .05); setTimeout(() => { try { m.sm.concat(m.uz).forEach(z => z[0].stop()); m.g.disconnect(); } catch (e) { /* nic */ } }, 400); }
  /* krátké zvuky */
  function sum(dl, f0, f1, v, typ, q) { if (!ctx() || !zapnuto()) return; const n = Math.round(dl * C.sampleRate), b = C.createBuffer(1, n, C.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(), t = C.currentTime; s.buffer = b; f.type = typ || 'bandpass'; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dl); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(.04, dl * .25)); g.gain.exponentialRampToValueAtTime(.0001, t + dl); s.connect(f); f.connect(g); g.connect(ven); s.start(); }
  function ton(f0, f1, dl, v, typ) { if (!ctx() || !zapnuto()) return; const o = C.createOscillator(), g = C.createGain(), t = C.currentTime; o.type = typ || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dl); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dl); o.connect(g); g.connect(ven); o.start(t); o.stop(t + dl + .02); }
  const Z = {
    bum: () => { ton(120, 38, .34, .7); ton(430, 110, .13, .5, 'triangle'); sum(.2, 2600, 260, .5, 'lowpass'); }, bumN: () => { ton(95, 34, .38, .75); ton(330, 90, .12, .5, 'triangle'); sum(.05, 2600, 1700, .7, 'bandpass', 2.5); sum(.17, 1900, 220, .45, 'lowpass'); }, bumD: () => { ton(210, 80, .2, .5); ton(560, 300, .15, .42, 'triangle'); sum(.12, 3000, 500, .4, 'lowpass'); },
    nadech: () => sum(.42, 600, 1300, .34, 'bandpass', .8), vydech: () => sum(.36, 1000, 380, .42, 'bandpass', .7), jiskra: () => sum(.06, 5200, 3400, 1.5, 'bandpass', 2), strik: () => sum(.12, 5200, 3000, .34, 'highpass'),
    cvak: () => { ton(420, 190, .06, .6, 'triangle'); sum(.05, 2100, 1000, .9, 'bandpass', 2); }, skrip: () => { for (let i = 0; i < 7; i++) setTimeout(() => sum(.055, 1500 + Math.random() * 900, 900, 2.4, 'bandpass', 5), i * 38); }, klesk: () => { ton(150, 45, .22, .5, 'triangle'); ton(520, 150, .13, .5, 'triangle'); sum(.12, 1500, 260, .5, 'lowpass'); },
    tik: () => { sum(.016, 4600, 3900, 1.5, 'bandpass', 3); ton(2300, 1700, .02, .16, 'triangle'); }, tak: () => { sum(.018, 3300, 2700, 1.6, 'bandpass', 3); ton(1500, 1100, .024, .16, 'triangle'); }, zapad: () => { sum(.02, 2500, 1700, 1.3, 'bandpass', 2.5); ton(880, 520, .022, .16, 'triangle'); },
    starter: () => { for (let i = 0; i < 9; i++) setTimeout(() => { ton(170 + (i % 2) * 40, 120, .09, .17, 'sawtooth'); sum(.07, 900, 600, .3); }, i * 105); }, prepoust: () => sum(.7, 3200, 900, .2, 'bandpass', 1.2), kapka: () => ton(900, 1500, .08, .34)
  };
  const hraj = k => { try { if (Z[k]) Z[k](); } catch (e) { /* bez zvuku */ } };
  return { zapnuto, prepni, start, set, stop, hraj, odemkni: ctx, bezi: () => !!M, _: { TON, smycka: (t, o, b) => { ctx(); return smycka(t, o, b); }, BASE, podil, filtr, sila } };
})();
