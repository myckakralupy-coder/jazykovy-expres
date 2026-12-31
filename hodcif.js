/* Rodinný expres – Hodinky: ciferník, na kterém se dá točit ručičkami, čas česky slovy a možnosti k výběru i s důvodem, proč je která špatně.
   Čas T = minuty od půlnoci. Malá ručička (hodiny) je oranžová, velká (minuty) modrá; v tréninku „jako ve skutečnosti“ jsou obě černé. */
'use strict';
const HodCif = (() => {
  const NOM = ['', 'jedna', 'dvě', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset', 'jedenáct', 'dvanáct'], AKU = NOM.slice(), GEN = ['', 'jedné', 'druhé', 'třetí', 'čtvrté', 'páté', 'šesté', 'sedmé', 'osmé', 'deváté', 'desáté', 'jedenácté', 'dvanácté'], RIM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  AKU[1] = 'jednu';
  const mod = (a, n) => ((a % n) + n) % n, h12 = T => mod(Math.floor(T / 60) + 11, 12) + 1, mi = T => mod(Math.round(T), 60), dal = h => h % 12 + 1, pad = n => String(n).padStart(2, '0');
  const cif = T => `${h12(T)}:${pad(mi(T))}`, cif24 = T => `${mod(Math.floor(T / 60), 24)}:${pad(mi(T))}`;
  const minut = n => (n === 1 ? 'minutu' : n === 5 ? 'pět minut' : n === 10 ? 'deset minut' : n < 5 ? `${n} minuty` : `${n} minut`), hodin = h => `${NOM[h]} ${h === 1 ? 'hodina' : h < 5 ? 'hodiny' : 'hodin'}`;
  /* čas tak, jak ho lidi říkají */
  function slovy(T) {
    const h = h12(T), m = mi(T), n = dal(h), kot = k => (k === 15 ? `čtvrt na ${AKU[n]}` : k === 30 ? `půl ${GEN[n]}` : k === 45 ? `tři čtvrtě na ${AKU[n]}` : k ? NOM[n] : hodin(h)); if (m % 15 === 0) return kot(m);
    const k = Math.ceil(m / 15) * 15, e = m - k + 15; return e <= 4 || m === 5 || m === 35 ? `${kot(k - 15)} a ${e === 1 ? 'jedna minuta' : minut(e)}` : `za ${minut(k - m)} ${kot(k)}`;
  }
  const kdyDne = T => { const h = mod(Math.floor(T / 60), 24); return h < 4 ? 'v noci' : h < 9 ? 'ráno' : h < 12 ? 'dopoledne' : h < 18 ? 'odpoledne' : h < 22 ? 'večer' : 'v noci'; };

  /* ===================== možnosti a proč jsou špatně ===================== */
  const mich = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  function moznosti(T, jak) {
    const h = h12(T), m = mi(T), n = dal(h), p = mod(h - 2, 12) + 1, o = [], dej = (v, c) => { if (v && !o.some(x => x.v === v)) o.push({ v, c }); };
    if (jak === 'hod') { dej(String(h), 'ok'); dej(String(n), 'dalsi'); dej(String(p), 'vedle'); dej(String(dal(n)), 'vedle'); }
    else if (jak === 'min') { dej(String(m), 'ok'); if (m % 5 === 0) dej(String(m / 5 || 12), 'krat5'); dej(String(m + (m < 50 ? 5 : -5)), 'petky'); dej(String(m > 9 ? m - (m % 5 ? 1 : 10) : m + 10), 'petky'); dej(String(m + (m < 40 ? 15 : -15)), 'petky'); }
    else if (jak === 'slovy') { const s = x => slovy(mod(x, 720)); dej(s(T), 'ok'); dej(s(T - 60), m ? 'minula' : 'vedle'); if (m === 15 || m === 45) dej(s(T + (m === 15 ? 30 : -30)), 'ctvrt'); if (m % 15) { dej(s(T + 60), 'vedle'); dej(s(T + (m < 30 ? 30 : -30)), 'pulka'); } dej(s(T + 60), 'vedle'); dej(s(T + 15), 'vedle'); }
    else if (jak === '24') { dej(cif24(T), 'ok'); dej(cif(T), 'bez12'); dej(cif24(T - 120), 'deset'); dej(cif24(T + 60), 'dalsi'); }
    else { dej(cif(T), 'ok'); const hm = Math.round(m / 5) % 12 || 12; dej(`${hm}:${pad((h % 12) * 5)}`, hm === h && (h % 12) * 5 === m ? 'ok' : 'proh'); if (m > 18) dej(`${n}:${pad(m)}`, 'dalsi');  if (m && m % 5 === 0) dej(`${h}:${pad(m / 5)}`, 'krat5'); dej(`${h}:${pad(mod(m + (m % 5 ? 2 : 10), 60))}`, 'petky'); dej(`${p}:${pad(m)}`, 'vedle'); dej(`${dal(n)}:${pad(m)}`, 'vedle'); }
    return mich([o[0], ...o.slice(1, 4)]);
  }
  function proc(c, T) {
    const h = h12(T), m = mi(T), n = dal(h), c5 = Math.round(m / 5) || 12;
    return { ok: '', proh: 'To jsou prohozené ručičky. Malá ukazuje hodiny, velká minuty.', dalsi: `Malá ručička k číslu ${n} ještě nedošla. Platí to, které už minula: ${h}.`, krat5: `Velká ukazuje na číslo ${c5}, ale minuty se počítají po pěti: ${c5} krát 5 je ${c5 === 12 ? '60, tedy celá hodina' : c5 * 5}.`, petky: 'Spočítej minuty ještě jednou: od dvanáctky po pěti, zbytek po čárkách.', vedle: 'Podívej se ještě jednou, mezi kterými čísly stojí malá ručička.', minula: `Česky se říká, ke které hodině jdeme. ${h} už bylo, teď se jde k ${n}.`, ctvrt: 'Čtvrt: velká ujela čtvrtinu a je na trojce. Tři čtvrtě: je na devítce.', pulka: 'Pozor, na které půlce je velká ručička.', bez12: `To by bylo ráno. Odpoledne a večer se k číslu přičítá 12: ${h} + 12 = ${h % 12 + 12}.`, deset: `Přičítá se 12, ne 10: ${h} + 12 = ${h % 12 + 12}.` }[c] || '';
  }

  /* ===================== kresba ===================== */
  const P = (a, r) => `${(r * Math.sin(a * Math.PI / 180)).toFixed(2)} ${(-r * Math.cos(a * Math.PI / 180)).toFixed(2)}`;
  const vysec = (a0, a1, r) => { const d = a1 - a0; if (d <= .4) return ''; if (d >= 359.6) return `M0 ${-r}A${r} ${r} 0 1 1 -.02 ${-r}Z`; return `M0 0L${P(a0, r)}A${r} ${r} 0 ${d > 180 ? 1 : 0} 1 ${P(a1, r)}Z`; };
  const ruka = (k, cerna) => (k === 'h' ? `<path class="hcH${cerna ? ' ce' : ''}" d="M-4.600 12V-34Q-4.600 -36 -3.700 -38L0 -51L3.700 -38Q4.600 -36 4.600 -34V12Q4.600 15 0 15T-4.600 12Z"/>` : k === 'm' ? `<path class="hcM${cerna ? ' ce' : ''}" d="M-2.700 17V-66L0 -83L2.700 -66V17Q2.700 19.500 0 19.500T-2.700 17Z"/>` : '<path class="hcS" d="M-.9 22V-84H.9V22ZM0 -58"/>');
  function cifernik(o) {
    const st = o.styl || 'cisla', tl = st === 'nadr', x = [`<circle class="hcK" r="106"/><circle class="hcF" r="100"/>`]; for (let i = 0; i < 60; i++) { const v = i % 5 === 0; if (o.minuty && v) continue; if (o.maly && !v) continue; x.push(`<path class="hcC${v ? ' v' : ''}${tl && v ? ' t' : ''}" d="M${P(i * 6, tl && v ? 73 : v ? 90 : 93.5)}L${P(i * 6, 97)}"/>`); }
    if (o.minuty) for (let i = 1; i <= 12; i++) x.push(`<text class="hcN5" x="${(91.5 * Math.sin(i * Math.PI / 6)).toFixed(1)}" y="${(-91.5 * Math.cos(i * Math.PI / 6) + 3.4).toFixed(1)}">${i * 5}</text>`);
    if (st !== 'bez' && !tl) for (let i = 1; i <= 12; i++) { if (st === 'naram' && i % 3) continue; x.push(`<text class="hcN${st === 'rim' ? ' r' : ''}${st === 'naram' ? ' vel' : ''}" x="${(75 * Math.sin(i * Math.PI / 6)).toFixed(1)}" y="${(-75 * Math.cos(i * Math.PI / 6) + (st === 'naram' ? 8 : st === 'rim' ? 5 : 6.4)).toFixed(1)}">${st === 'rim' ? RIM[i] : i}</text>`); }
    return x.join('');
  }
  /* obrázek hodin bez ovládání (kartičky, výsledky) */
  function obr(T, o) { o = o || {}; const r = o.ruce || 'hm', a = mod(T, 720) / 2, b = mod(T, 60) * 6; return `<svg class="hcs${o.cls ? ' ' + o.cls : ''}" viewBox="-110 -110 220 220" ${o.lab ? `role="img" aria-label="${o.lab}"` : 'aria-hidden="true"'}>${cifernik(o)}${o.sek ? `<path class="hcV" d="${vysec(o.sek[0], o.sek[1], 66)}"/>` : ''}${r.includes('h') ? `<g transform="rotate(${a.toFixed(2)})">${ruka('h', o.cerna)}</g>` : ''}${r.includes('m') ? `<g transform="rotate(${b.toFixed(2)})">${ruka('m', o.cerna)}</g>` : ''}<circle class="hcB" r="4.6"/></svg>`; }

  /* ===================== hodiny k ovládání prstem ===================== */
  class Hodiny {
    constructor(el, o) { this.el = el; this.o = Object.assign({ T: 0, ruce: 'hm', drag: '', snap: 5 }, o); this.T = this.o.T; this.uj = 0; this.kresli(); }
    kresli() {
      const o = this.o; cancelAnimationFrame(this.an); this.el.innerHTML = `<svg class="hcs vel${o.drag ? ' tah' : ''}" viewBox="-112 -112 224 224" tabindex="${o.drag ? 0 : -1}" role="${o.drag ? 'slider' : 'img'}" aria-label="Hodiny">${cifernik(o)}<path class="hcV${o.sekB ? ' ' + o.sekB : ''}" d=""/>${o.cesta ? '<g class="hcCe"><text x="37" y="4">čtvrt</text><text x="0" y="47">půl</text><text x="-37" y="-1">tři</text><text x="-37" y="11">čtvrtě</text></g>' : ''}<g class="gh">${o.ruce.includes('h') ? (/h/.test(o.drag) ? '<circle class="hcU" cy="-40" r="15"/>' : '') + ruka('h', o.cerna) : ''}</g><g class="gm">${o.ruce.includes('m') ? (/m/.test(o.drag) ? '<circle class="hcU m" cy="-66" r="15"/>' : '') + ruka('m', o.cerna) : ''}</g>${o.vter ? `<g class="gs">${ruka('s')}</g>` : ''}<circle class="hcB" r="4.6"/></svg>`;
      this.s = this.el.firstChild; this.v = this.s.querySelector('.hcV'); this.gh = this.s.querySelector('.gh'); this.gm = this.s.querySelector('.gm'); this.gs = this.s.querySelector('.gs'); if (o.drag) this.tah(); this.poloz();
    }
    set(o) { Object.assign(this.o, o); if (o.T != null) this.T = o.T; this.uj = 0; this.kresli(); return this; }
    poloz(T) {
      if (T != null) this.T = T; const o = this.o, t = this.T, a = mod(t, 720) / 2, b = mod(t, 60) * 6; this.gh.setAttribute('transform', `rotate(${a.toFixed(3)})`); this.gm.setAttribute('transform', `rotate(${b.toFixed(3)})`); if (this.gs) this.gs.setAttribute('transform', `rotate(${(mod(o.sec || 0, 60) * 6).toFixed(2)})`);
      const sk = typeof o.sek === 'function' ? o.sek(t) : o.sek || (o.cesta ? [0, b || (t && o.plna ? 360 : 0)] : null); this.v.setAttribute('d', sk ? vysec(sk[0], sk[1], 66) : ''); if (o.drag) { this.s.setAttribute('aria-valuenow', Math.round(mod(t, 720))); this.s.setAttribute('aria-valuetext', o.ruce === 'h' ? `malá ručička na ${h12(t)}` : o.ruce === 'm' ? `velká ručička ${mi(t)} minut` : cif(t)); }
    }
    /* plynule dojet na jiný čas */
    jdi(T, ms, f) { cancelAnimationFrame(this.an); const a = this.T, t0 = performance.now(), d = ms || 700, k = n => { const u = Math.min(1, (n - t0) / d), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; this.poloz(a + (T - a) * e); if (u < 1 && this.s.isConnected) this.an = requestAnimationFrame(k); else { this.poloz(T); if (f) f(); } }; this.an = requestAnimationFrame(k); }
    tah() {
      const s = this.s, o = this.o; let q = null, raw = 0, a0 = 0; const uh = e => { const b = s.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; return { a: mod(Math.atan2(x, -y) * 180 / Math.PI, 360), r: Math.hypot(x, y) / b.width * 224 }; }, roz = (a, b) => mod(a - b + 180, 360) - 180, krok = k => (k === 'h' && o.ruce === 'h' ? o.snapH || 60 : o.snap);
      const dej = (T, tah) => { const k = krok(q), n = Math.round(T / k) * k; if (n === this.T && !tah) return; const st = this.T; this.poloz(n); if (n !== st) { if (Math.floor(n / 5) !== Math.floor(st / 5) && o.zvuk) o.zvuk(); if (o.zmena) o.zmena(n, this); } };
      s.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); cancelAnimationFrame(this.an); const u = uh(e), ma = k => o.drag.includes(k) && o.ruce.includes(k), A = mod(this.T, 720) / 2, Bm = mod(this.T, 60) * 6; if (ma('h') && ma('m')) { const dh = Math.abs(roz(u.a, A)) + (u.r > 62 ? 26 : 0), dm = Math.abs(roz(u.a, Bm)) + (u.r < 34 ? 14 : 0); q = dh < dm ? 'h' : 'm'; } else q = ma('m') ? 'm' : 'h'; raw = this.T; a0 = u.a; const cur = q === 'h' ? A : Bm; if (Math.abs(roz(u.a, cur)) > 34) { raw += roz(u.a, cur) * (q === 'h' ? 2 : 1 / 6); dej(raw); } try { s.setPointerCapture(e.pointerId); } catch (x) { /* nic */ } s.classList.add('drz'); s.focus({ preventScroll: true }); if (o.chyt) o.chyt(q); });
      s.addEventListener('pointermove', e => { if (!q) return; const u = uh(e); if (u.r < 9) return; const d = roz(u.a, a0); a0 = u.a; raw += d * (q === 'h' ? 2 : 1 / 6); this.uj += q === 'm' ? d : d * 12; dej(raw); }); const up = () => { if (!q) return; q = null; s.classList.remove('drz'); if (o.pust) o.pust(this.T, this); }; s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
      s.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 12, PageDown: -12 }[e.key]; if (!k) return; e.preventDefault(); e.stopPropagation(); q = o.drag.includes('m') && o.ruce.includes('m') ? 'm' : 'h'; const kr = krok(q); this.uj += k * kr * 6; dej(this.T + k * kr); q = null; if (o.pust) o.pust(this.T, this); });
    }
  }
  return { slovy, cif, cif24, h12, mi, dal, moznosti, proc, obr, Hodiny, kdyDne, mich, mod, vysec, minut, hodin, NOM, AKU, GEN };
})();
