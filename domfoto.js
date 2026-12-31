/* Rodinný expres – Domácí práce: co je na fotce prádla. Všechno počítá telefon, nic se neposílá ani neukládá.
   1) barvy: oddělí prádlo od podkladu, srovná bílou a najde hlavní barvy
   2) druh: malá neuronová síť (MobileNetV3 small, 8bitové váhy v domsit.bin) napsaná tady v čistém JavaScriptu
   3) visačka: text přečte Tesseract, který už v aplikaci je kvůli úlohám ze sešitu, složení z něj vytáhne DomData.ctiText */
'use strict';
const DomFoto = (() => {
  const SK = Object.fromEntries(DomData.BARVY.map(b => [b.id, b.sk]));

  /* ===================== barvy ===================== */
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, LIN = Float32Array.from({ length: 256 }, (_, i) => lin(i));
  const ff = t => (t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  function lab(r, g, b) { const X = ff((.4124 * r + .3576 * g + .1805 * b) / .95047), Y = ff(.2126 * r + .7152 * g + .0722 * b), Z = ff((.0193 * r + .1192 * g + .9505 * b) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; }
  /* co je prádlo a co podklad: barvy uprostřed proti barvám u okraje, k tomu přednost středu */
  function popredi(L, w, h) {
    const n = w * h, bin = new Int32Array(n), Q = 12 * 10 * 10, S = new Float32Array(Q), O = new Float32Array(Q); let ss = 0, so = 0;
    for (let i = 0; i < n; i++) { const a = Math.min(11, Math.max(0, L[i * 3] / 8.4 | 0)), b = Math.min(9, Math.max(0, (L[i * 3 + 1] + 60) / 12 | 0)), c = Math.min(9, Math.max(0, (L[i * 3 + 2] + 60) / 12 | 0)); bin[i] = (a * 10 + b) * 10 + c; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, u = (x + .5) / w - .5, v = (y + .5) / h - .5, d = Math.sqrt(u * u + v * v), e = Math.min(x + .5, w - x - .5, (y + .5) * w / h, (h - y - .5) * w / h) / w; if (d < .27) { S[bin[i]]++; ss++; } if (e < .06) { O[bin[i]]++; so++; } }
    /* rozmazat histogramy do sousedních přihrádek světlosti, ať stíny nedělají díry */
    const bl = H => { const R = new Float32Array(Q); for (let q = 0; q < Q; q++) R[q] = H[q] * .6 + (q >= 100 ? H[q - 100] * .2 : 0) + (q + 100 < Q ? H[q + 100] * .2 : 0); return R; }, s = bl(S), o = bl(O), P = new Float32Array(n);
    /* když je na fotce dost barev, které u okraje vůbec nejsou, prádlo se pozná samo a středu se nenadržuje (hromádka s podlahou uprostřed) */
  let si = 0; for (let i = 0; i < n; i++) if (s[bin[i]] / ss > 3 * o[bin[i]] / so + 1e-4) si++; const jas2 = si > n * .13;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, u = (x + .5) / w - .5, v = (y + .5) / h - .5, d = Math.sqrt(u * u + v * v), a = s[bin[i]] / ss, b = o[bin[i]] / so, k = jas2 ? (d < .4 ? .95 : d < .5 ? .7 : .45) : d < .2 ? 1.6 : d < .4 ? 1 : d < .5 ? .55 : .25; P[i] = (a + 2e-5) * k / ((a + 2e-5) * k + b + 2e-5); }
    /* vyhladit 5×5 */
    const R = new Float32Array(n), r = 2; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0, c = 0; for (let b = -r; b <= r; b++) { const yy = y + b; if (yy < 0 || yy >= h) continue; for (let a = -r; a <= r; a++) { const xx = x + a; if (xx < 0 || xx >= w) continue; t += P[yy * w + xx]; c++; } } R[y * w + x] = t / c; } return R;
  }
  /* bílá na fotce není vždycky bílá: najdi nejsvětlejší skoro neutrální plochu a podle ní srovnej barvy i jas */
  function vyvaz(rgb, n) {
    const J = []; for (let i = 0; i < n; i++) { const r = LIN[rgb[i * 4]], g = LIN[rgb[i * 4 + 1]], b = LIN[rgb[i * 4 + 2]]; J.push([.2126 * r + .7152 * g + .0722 * b, r, g, b]); }
    const s = J.map(x => x[0]).sort((a, b) => a - b), p97 = s[Math.floor(n * .97)] || 1, R = [0, 0, 0]; let c = 0;
    for (const [y, r, g, b] of J) if (y > p97 * .62 && y < 1.01) { const mx = Math.max(r, g, b), mi = Math.min(r, g, b); if ((mx - mi) / mx < .42 && Math.max(r, g, b) < .985) { R[0] += r; R[1] += g; R[2] += b; c++; } }
    let k = [1, 1, 1]; if (c > n * .03) { const m = (R[0] + R[1] + R[2]) / 3; k = R.map(v => Math.max(.78, Math.min(1.32, m / Math.max(v, 1e-6)))); const sila = Math.min(1, c / (n * .12)) * .75; k = k.map(v => 1 + (v - 1) * sila); }
    const jas = Math.max(1, Math.min(1.75, .8 / Math.max(p97, .01))); return { k, jas };
  }
  const NEU = L => (L > 79 ? 'bila' : L > 60 ? 'svseda' : L > 42 ? 'seda' : L > 25 ? 'tmseda' : 'cerna');
  function jmeno(L, a, b) {
    const C = Math.hypot(a, b); let h = Math.atan2(b, a) * 180 / Math.PI; if (h < 0) h += 360;
    if (L < 12 || (L < 18 && C < 12)) return 'cerna'; if (C < (L > 60 && h > 200 && h < 310 ? 5.5 : L > 75 ? 7.5 : L < 30 ? 7 : 8)) return NEU(L);
    if (L > 86 && C < 11) return 'bila';
    if (h < 20 || h >= 345) return L > 66 ? 'ruzova' : L < 34 && C < 46 ? (C < 15 ? 'hneda' : 'vinova') : C < 18 ? (L > 52 ? 'ruzova' : 'hneda') : (h < 12 || h > 345) && (L > 48 || h > 345) ? 'sytruz' : 'cervena';
    if (h < 46) return C < 20 ? (L > 62 ? 'kremova' : L < 22 ? 'cerna' : 'hneda') : L < 30 ? (C > 26 ? 'vinova' : 'hneda') : L > 72 && C < 34 ? 'ruzova' : L < 46 && C < 36 ? 'hneda' : h < 38 ? 'cervena' : L > 50 ? 'oranzova' : 'cervena';
    if (h < 72) return C < 28 ? (L > 60 ? 'kremova' : L < 22 ? 'cerna' : 'hneda') : L < 48 ? 'hneda' : C < 36 ? (L > 60 ? 'kremova' : 'hneda') : 'oranzova';
    if (h < 104) return C < 30 ? (L > 60 ? 'kremova' : L < 26 ? 'tmseda' : 'khaki') : L > 82 && C < 40 ? 'svzluta' : L < 48 ? 'khaki' : 'zluta';
    if (h < 175) return (L > 76 && C < 34) || (L > 66 && C < 20) ? 'svzelena' : L < 32 ? 'tmzelena' : C < 15 && L < 58 ? 'khaki' : 'zelena';
    if (h < 228) return L > 70 && C < 24 ? 'svzelena' : L < 30 || (L < 38 && C < 15) ? 'tmmodra' : C < 12 ? NEU(L) : 'tyrkys';
    if (h < 302) return L > 62 && C < 32 ? 'svmodra' : L < 32 || (L < 41 && C < 20) ? 'tmmodra' : C < 12 ? NEU(L) : 'modra';
    return L > 66 && C < 36 ? (h > 325 ? 'ruzova' : 'lila') : L < 30 || (L < 40 && C < 18) ? (h > 330 ? 'vinova' : 'tmfialova') : h > 332 ? 'sytruz' : 'fialova';
  }
  /* k jaké hromádce barva patří: rozhoduje světlost a sytost, jméno je jen pro lidi */
  const skupina = (L, a, b, id, SK) => { const C = Math.hypot(a, b); if (id === 'seda') return L > 54 ? 'svetla' : 'tmava'; if (id === 'khaki') return L < 47 ? 'tmava' : 'barevna'; if (id === 'cervena' || id === 'sytruz') return 'barevna'; if (SK[id] === 'barevna' && L < 33 && C < 40) return 'tmava'; return SK[id]; };
  function barvy(im, SK) { /* im: { w, h, d: RGBA } nejlíp kolem 96 bodů na kratší straně */
    const { w, h, d } = im, n = w * h, { k, jas } = vyvaz(d, n), L = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const q = lab(Math.min(1, LIN[d[i * 4]] * k[0] * jas), Math.min(1, LIN[d[i * 4 + 1]] * k[1] * jas), Math.min(1, LIN[d[i * 4 + 2]] * k[2] * jas)); L[i * 3] = q[0]; L[i * 3 + 1] = q[1]; L[i * 3 + 2] = q[2]; }
    const P = popredi(L, w, h); return { L, P, k, jas, skup: shluky(L, P, w, h, SK) };
  }
  /* k-průměrů s vahou popředí, světlost má menší váhu kvůli stínům */
  function shluky(L, P, w, h, SK) {
    const n = w * h, K = 5, wl = .55, C = []; let nej = 0, sum = 0; for (let i = 0; i < n; i++) { sum += P[i]; }
    /* první středy: co nejdál od sebe */
    const F = (i, c) => { const a = (L[i * 3] - c[0]) * wl, b = L[i * 3 + 1] - c[1], e = L[i * 3 + 2] - c[2]; return a * a + b * b + e * e; }; let m = [0, 0, 0]; for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) m[q] += L[i * 3 + q] * P[i]; C.push(m.map(v => v / sum));
    while (C.length < K) { let bi = 0, bd = -1; for (let i = 0; i < n; i += 3) { if (P[i] < .5) continue; let md = 1e9; for (const c of C) md = Math.min(md, F(i, c)); md *= P[i]; if (md > bd) { bd = md; bi = i; } } C.push([L[bi * 3], L[bi * 3 + 1], L[bi * 3 + 2]]); }
    const A = new Uint8Array(n); for (let it = 0; it < 9; it++) { const S = C.map(() => [0, 0, 0, 0]); for (let i = 0; i < n; i++) { let b = 0, bd = 1e9; for (let c = 0; c < K; c++) { const q = F(i, C[c]); if (q < bd) { bd = q; b = c; } } A[i] = b; const v = P[i] * P[i]; const s = S[b]; s[0] += L[i * 3] * v; s[1] += L[i * 3 + 1] * v; s[2] += L[i * 3 + 2] * v; s[3] += v; } S.forEach((s, c) => { if (s[3] > 0) C[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; }); }
    const V = C.map(() => [0, 0, 0]); let cel = 0; for (let i = 0; i < n; i++) { const v = P[i] > .5 ? P[i] : 0, x = i % w, y = i / w | 0; V[A[i]][0] += v; V[A[i]][1] += v * x; V[A[i]][2] += v * y; cel += v; }
    let G = C.map((c, i) => ({ c, v: V[i][0] / (cel || 1), x: V[i][1], y: V[i][2], s: V[i][0], id: jmeno(c[0], c[1], c[2]), cl: [i] })).filter(g => g.v > .02);
    /* stejné jméno nebo skoro stejný odstín = jedna barva (stín a světlo na téže látce) */
    const sp = (a, b) => { a.x += b.x; a.y += b.y; const t = a.v + b.v; a.c = a.c.map((q, i) => (q * a.v + b.c[i] * b.v) / t); a.v = t; a.s += b.s; a.cl = a.cl.concat(b.cl); a.id = jmeno(...a.c); };
    G.sort((a, b) => b.v - a.v); for (let zm = 1; zm;) { zm = 0; for (let i = 0; i < G.length && !zm; i++) for (let j = i + 1; j < G.length && !zm; j++) { const a = G[i], b = G[j], da = Math.hypot(a.c[1] - b.c[1], a.c[2] - b.c[2]), dl = Math.abs(a.c[0] - b.c[0]); if (a.id === b.id || (da < 9 && dl < 24) || (da < 15 && dl < 14)) { sp(a, b); G.splice(j, 1); zm = 1; } } }
    G.sort((a, b) => b.v - a.v); G.forEach(g => { g.x = g.s ? g.x / g.s / w : .5; g.y = g.s ? g.y / g.s / h : .5; g.sk = skupina(g.c[0], g.c[1], g.c[2], g.id, SK); }); void nej; return { G, A, w, h };
  }

  /* ===================== neuronová síť ===================== */
  /* k.krok.po_kanálech.vstup.výstup.aktivace, s = váha kanálů, ( + ) = zkratka kolem bloku */
  const SPEC = '3.2.0.3.16.2 3.2.1.16.16.1 s16.8 1.1.0.16.16.0 ( 1.1.0.16.72.1 3.2.1.72.72.1 1.1.0.72.24.0 ) ( 1.1.0.24.88.1 3.1.1.88.88.1 1.1.0.88.24.0 + ( 1.1.0.24.96.2 5.2.1.96.96.2 s96.24 1.1.0.96.40.0 ) ( 1.1.0.40.240.2 5.1.1.240.240.2 s240.64 1.1.0.240.40.0 + ( 1.1.0.40.240.2 5.1.1.240.240.2 s240.64 1.1.0.240.40.0 + ( 1.1.0.40.120.2 5.1.1.120.120.2 s120.32 1.1.0.120.48.0 ) ( 1.1.0.48.144.2 5.1.1.144.144.2 s144.40 1.1.0.144.48.0 + ( 1.1.0.48.288.2 5.2.1.288.288.2 s288.72 1.1.0.288.96.0 ) ( 1.1.0.96.576.2 5.1.1.576.576.2 s576.144 1.1.0.576.96.0 + ( 1.1.0.96.576.2 5.1.1.576.576.2 s576.144 1.1.0.576.96.0 + 1.1.0.96.576.2';
  const hsw = x => { for (let i = 0; i < x.length; i++) { const v = x[i]; x[i] = v <= -3 ? 0 : v >= 3 ? v : v * (v + 3) / 6; } }, rel = x => { for (let i = 0; i < x.length; i++) if (x[i] < 0) x[i] = 0; };
  function pw(x, ci, co, n, W, B) { const y = new Float32Array(co * n), c4 = ci - ci % 4; for (let o = 0; o < co; o++) { const q = o * n, b = B[o], r = o * ci; for (let p = 0; p < n; p++) y[q + p] = b; let i = 0; for (; i < c4; i += 4) { const w0 = W[r + i], w1 = W[r + i + 1], w2 = W[r + i + 2], w3 = W[r + i + 3], a0 = i * n, a1 = a0 + n, a2 = a1 + n, a3 = a2 + n; for (let p = 0; p < n; p++) y[q + p] += w0 * x[a0 + p] + w1 * x[a1 + p] + w2 * x[a2 + p] + w3 * x[a3 + p]; } for (; i < ci; i++) { const w = W[r + i], a = i * n; for (let p = 0; p < n; p++) y[q + p] += w * x[a + p]; } } return y; }
  function dw(x, c, h, w, k, s, W, B) { const P = k >> 1, H = Math.floor((h + 2 * P - k) / s) + 1, V = Math.floor((w + 2 * P - k) / s) + 1, y = new Float32Array(c * H * V); for (let ch = 0; ch < c; ch++) { const I = ch * h * w, O = ch * H * V, K = ch * k * k, b = B[ch]; for (let j = 0; j < H; j++) for (let i = 0; i < V; i++) { let t = b; const y0 = j * s - P, x0 = i * s - P, ka = y0 < 0 ? -y0 : 0, kb = y0 + k > h ? h - y0 : k, la = x0 < 0 ? -x0 : 0, lb = x0 + k > w ? w - x0 : k; for (let a = ka; a < kb; a++) { let r = I + (y0 + a) * w + x0 + la, q = K + a * k + la; for (let l = la; l < lb; l++) t += x[r++] * W[q++]; } y[O + j * V + i] = t; } } return [y, H, V]; }
  function kon(x, ci, h, w, co, k, s, W, B) { const P = k >> 1, H = Math.floor((h + 2 * P - k) / s) + 1, V = Math.floor((w + 2 * P - k) / s) + 1, y = new Float32Array(co * H * V); for (let o = 0; o < co; o++) for (let j = 0; j < H; j++) for (let i = 0; i < V; i++) { let t = B[o]; for (let c = 0; c < ci; c++) for (let a = 0; a < k; a++) { const yy = j * s - P + a; if (yy < 0 || yy >= h) continue; for (let l = 0; l < k; l++) { const xx = i * s - P + l; if (xx < 0 || xx >= w) continue; t += x[(c * h + yy) * w + xx] * W[((o * ci + c) * k + a) * k + l]; } } y[(o * H + j) * V + i] = t; } return [y, H, V]; }
  let SIT = null, ceka = null;
  function rozbal(buf) {
    let o = 0; const vez = (co, m) => { const sc = new Float32Array(buf, o, co); o += co * 4; const B = new Float32Array(buf, o, co); o += co * 4; const q = new Int8Array(buf, o, co * m); o += co * m; o += (4 - o % 4) % 4; const W = new Float32Array(co * m); for (let a = 0; a < co; a++) for (let b = 0; b < m; b++) W[a * m + b] = q[a * m + b] * sc[a]; return { W, B }; };
    const L = SPEC.split(' ').map(t => { if (t === '(' || t === '+' || t === ')') return { t }; if (t[0] === 's') { const [c, r] = t.slice(1).split('.').map(Number); return { t: 's', c, r, a: vez(r, c), b: vez(c, r) }; } const [k, s, g, ci, co, act] = t.split('.').map(Number); return Object.assign({ t: 'c', k, s, g, ci, co, act }, vez(co, (g ? 1 : ci) * k * k)); });
    return { L, hl: vez(HL.length, 576), mezi: vez(1024, 576), in1k: vez(IN.length, 1024) };
  }
  function sit() { if (SIT) return Promise.resolve(SIT); if (!ceka) ceka = fetch('domsit.bin').then(r => { if (!r.ok) throw new Error('síť'); return r.arrayBuffer(); }).then(b => (SIT = rozbal(b))).catch(e => { ceka = null; throw e; }); return ceka; }
  /* 576 příznaků obrázku 224×224 */
  function rysy(S, x) {
    let c = 3, h = 224, w = 224; const Z = [];
    for (const l of S.L) {
      if (l.t === '(') Z.push(x); else if (l.t === ')') Z.pop(); else if (l.t === '+') { const a = Z.pop(); for (let i = 0; i < x.length; i++) x[i] += a[i]; }
      else if (l.t === 's') { const n = h * w, m = new Float32Array(l.c); for (let i = 0; i < l.c; i++) { let s = 0; for (let p = i * n, e = p + n; p < e; p++) s += x[p]; m[i] = s / n; } const a = pw(m, l.c, l.r, 1, l.a.W, l.a.B); rel(a); const g = pw(a, l.r, l.c, 1, l.b.W, l.b.B); for (let i = 0; i < l.c; i++) { const v = g[i] <= -3 ? 0 : g[i] >= 3 ? 1 : (g[i] + 3) / 6; for (let p = i * n, e = p + n; p < e; p++) x[p] *= v; } }
      else { if (l.k === 1) x = pw(x, l.ci, l.co, h * w, l.W, l.B); else if (l.g) [x, h, w] = dw(x, l.co, h, w, l.k, l.s, l.W, l.B); else [x, h, w] = kon(x, l.ci, h, w, l.co, l.k, l.s, l.W, l.B); c = l.co; if (l.act === 2) hsw(x); else if (l.act === 1) rel(x); }
    }
    const n = h * w, f = new Float32Array(c); for (let i = 0; i < c; i++) { let s = 0; for (let p = i * n, e = p + n; p < e; p++) s += x[p]; f[i] = s / n; } return f;
  }
  /* druhy: 11 naučených na volně šířených fotkách oblečení (Clothing dataset, 5 tisíc fotek), zbytek podle tříd ImageNetu */
  const HL = ['triko', 'dlouhe', 'mikina', 'kosile', 'kalhoty', 'kratasy', 'saty', 'bunda', 'sako', 'cepice', 'boty'], IN = [399, 400, 411, 414, 434, 443, 445, 459, 474, 501, 502, 514, 529, 533, 568, 578, 591, 601, 608, 610, 617, 630, 638, 639, 655, 658, 689, 697, 721, 728, 735, 750, 770, 774, 775, 794, 797, 806, 824, 834, 841, 842, 869, 885, 887, 905, 911];
  const NAV = { rucnik: [434], ponozky: [806], podprsenka: [459], povleceni: [750, 721], deka: [797], uterka: [533, 591], plavky: [445, 639], pyzamo: [697], zaclona: [794, 905], puncochy: [638], cepice: [824, 658], svetr: [911, 474], dziny: [608] };
  const NOVE = ['rucnik', 'ponozky', 'podprsenka', 'povleceni', 'deka', 'uterka', 'plavky', 'pyzamo', 'zaclona', 'puncochy'], IX = Object.fromEntries(IN.map((k, i) => [k, i]));
  const VAHA = { pyzamo: .55, zaclona: .55, deka: .85, plavky: .8, puncochy: .8 }; /* pletou se s obyčejným oblečením, proto s menší vahou */
  const MODRE = ['modra', 'tmmodra', 'svmodra', 'seda', 'tmseda', 'svseda', 'cerna', 'tyrkys', 'bila'];
  function vstup(rgba) { const n = 224 * 224, x = new Float32Array(3 * n), M = [.485, .456, .406], Q = [.229, .224, .225]; for (let c = 0; c < 3; c++) for (let p = 0; p < n; p++) x[c * n + p] = (rgba[p * 4 + c] / 255 - M[c]) / Q[c]; return x; }
  const sm = v => { let m = -1e9, s = 0; for (const a of v) if (a > m) m = a; const o = Array.from(v, a => Math.exp(a - m)); for (const a of o) s += a; return o.map(a => a / s); };
  /* F: příznaky jednoho nebo víc pohledů, bar: hlavní barva. Vrací [[druh, jistota], …] od nejpravděpodobnějšího */
  function odhad(N, F, bar) {
    const L = new Float64Array(HL.length), G = new Float64Array(IN.length);
    for (const f of F) { const a = pw(f, 576, HL.length, 1, N.hl.W, N.hl.B), m = pw(f, 576, 1024, 1, N.mezi.W, N.mezi.B); hsw(m); const g = pw(m, 1024, IN.length, 1, N.in1k.W, N.in1k.B); for (let i = 0; i < L.length; i++) L[i] += a[i] / F.length; for (let i = 0; i < G.length; i++) G[i] += g[i] / F.length; }
    const p = sm(L), P = sm(G), O = {}, q = {}; HL.forEach((t, i) => { O[t] = p[i]; }); for (const [t, k] of Object.entries(NAV)) q[t] = k.reduce((s, i) => s + P[IX[i]], 0);
    let z = 0; for (const t of NOVE) if (q[t] > .14) { O[t] = Math.min(.97, q[t] * (VAHA[t] || 1.15)); z += O[t]; } if (z) for (const t of HL) O[t] *= 1 - Math.min(.96, z);
    if (q.cepice > .25) O.cepice = Math.max(O.cepice, q.cepice * .9);
    /* džíny jen v barvách, ve kterých bývají; svetr a tričko s dlouhým rukávem se na fotce pletou, proto se nabídnou oba */
    const j = !bar || MODRE.includes(bar) ? Math.max(0, Math.min(1, (q.dziny - .08) / .35)) : 0; O.dziny = O.kalhoty * j; O.kalhoty *= 1 - j; const s = Math.min(.8, .3 + q.svetr * 1.6); O.svetr = O.dlouhe * s; O.dlouhe *= 1 - s; O.sako *= .75;
    return Object.entries(O).sort((a, b) => b[1] - a[1]);
  }

  /* ===================== fotka ===================== */
  async function nacti(file, max) {
    let b; try { b = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { b = await new Promise((ok, ne) => { const i = new Image(); i.onload = () => { URL.revokeObjectURL(i.src); ok(i); }; i.onerror = () => ne(new Error('fotka')); i.src = URL.createObjectURL(file); }); }
    const k = Math.min(1, (max || 900) / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, c.width, c.height); if (b.close) b.close(); return c;
  }
  const kus = (c, x, y, w, h, W, H) => { const o = document.createElement('canvas'); o.width = W; o.height = H; const g = o.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, w, h, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
  function rozbor(c) { const k = 96 / Math.min(c.width, c.height), w = Math.max(8, Math.min(240, Math.round(c.width * k))), h = Math.max(8, Math.min(240, Math.round(c.height * k))); return slozka({ w, h, d: kus(c, 0, 0, c.width, c.height, w, h) }); }
  /* hlavní barva, další barvy, jednotlivé kusy na fotce (hromádka) a rámeček prádla */
  function slozka(im) {
    const { w, h } = im, R = barvy(im, SK), { G, A } = R.skup, P = R.P, n = w * h, hl = G[0] || { id: 'svseda', sk: 'svetla', v: 1, x: .5, y: .5 };
    /* souvislé plochy jednotlivých barev */
    const Z = new Int16Array(n).fill(-1), C = []; let ce = 0; for (let i = 0; i < n; i++) if (P[i] > .5) ce++;
    G.forEach((g, gi) => { const S = new Set(g.cl), st = []; for (let i = 0; i < n; i++) { if (Z[i] !== -1 || P[i] <= .5 || !S.has(A[i])) continue; const c = { gi, i: C.length, c: 0, sx: 0, sy: 0, x0: w, x1: 0, y0: h, y1: 0, p: 0, kr: 0, ob: 0, so: {} }; st.push(i); Z[i] = c.i; while (st.length) { const q = st.pop(), x = q % w, y = q / w | 0; c.c++; c.sx += x; c.sy += y; c.p += P[q]; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y; if (!x || !y || x === w - 1 || y === h - 1) c.kr++; const T = [x ? q - 1 : -1, x < w - 1 ? q + 1 : -1, y ? q - w : -1, y < h - 1 ? q + w : -1]; for (const t of T) if (t >= 0 && Z[t] === -1 && P[t] > .5 && S.has(A[t])) { Z[t] = c.i; st.push(t); } } C.push(c); } });
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = Z[i]; for (const t of [x < w - 1 ? i + 1 : -1, y < h - 1 ? i + w : -1]) { if (t < 0) continue; const b = Z[t]; if (a === b) continue; if (a >= 0) C[a].ob++; if (b >= 0) C[b].ob++; if (a >= 0 && b >= 0) { C[a].so[b] = (C[a].so[b] || 0) + 1; C[b].so[a] = (C[b].so[a] || 0) + 1; } } }
    for (const g of G) { const k = C.filter(c => G[c.gi] === g).sort((a, b) => b.c - a.c)[0]; if (k) { g.x = k.sx / k.c / w; g.y = k.sy / k.c / h; } }
    /* spojit, co se dotýká dlouhou hranou (rukáv a tělo), a co leží uvnitř (potisk); zbylé kusy leží zvlášť */
    const V = C.filter(c => c.c > n * .012), ro = V.map((_, i) => i), koren = i => { while (ro[i] !== i) i = ro[i]; return i; };
    for (let i = 0; i < V.length; i++) for (let j = 0; j < i; j++) { const a = V[i], b = V[j], d = (a.so[b.i] || 0) / Math.max(1, Math.min(a.ob, b.ob)), m = a.c < b.c ? a : b, v = m === a ? b : a, iw = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) + 1), ih = Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) + 1), uv = iw * ih / ((m.x1 - m.x0 + 1) * (m.y1 - m.y0 + 1)); void v; if (d > .12 || uv > .72) ro[koren(i)] = koren(j); }
    const M = {}; V.forEach((c, i) => { (M[koren(i)] = M[koren(i)] || []).push(c); });
    const kusy = Object.values(M).map(k => { const c = k.reduce((s, q) => s + q.c, 0), b = [Math.min(...k.map(q => q.x0)), Math.min(...k.map(q => q.y0)), Math.max(...k.map(q => q.x1)) + 1, Math.max(...k.map(q => q.y1)) + 1], v = {}; for (const q of k) v[q.gi] = (v[q.gi] || 0) + q.c; const o = Object.entries(v).sort((x, y) => y[1] - x[1]), g = G[+o[0][0]], g2 = o[1] && o[1][1] > c * .2 ? G[+o[1][0]] : null, hv = k.sort((x, y) => y.c - x.c)[0]; return { id: g.id, sk: g.sk, vzor: g2 && g2.sk !== g.sk ? 1 : 0, c: c / n, p: k.reduce((s, q) => s + q.p, 0) / c, kr: k.reduce((s, q) => s + q.kr, 0) / Math.sqrt(c), pln: c / ((b[2] - b[0]) * (b[3] - b[1])), x: hv.sx / hv.c / w, y: hv.sy / hv.c / h, bb: [b[0] / w, b[1] / h, b[2] / w, b[3] / h] }; }).filter(k => k.c > .035 && k.p > .66 && k.kr < 1.1 && k.pln > .3).sort((a, b) => b.c - a.c).slice(0, 6);
    const D = G.filter(g => g.v >= .13), vic = new Set(D.map(g => g.sk)).size > 1 || kusy.length > 1, hrom = kusy.length > 1 && kusy[1].c > kusy[0].c * .16 ? 1 : 0;
    /* rámeček popředí bez zbloudilých bodů */
    const sl = new Float32Array(w), ra = new Float32Array(h); for (let i = 0; i < n; i++) if (P[i] > .5) { sl[i % w]++; ra[i / w | 0]++; } const kv = (a, p) => { let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (s >= ce * p) return i; } return a.length - 1; };
    const bb = ce > n * .04 ? [kv(sl, .02) / w, kv(ra, .02) / h, (kv(sl, .98) + 1) / w, (kv(ra, .98) + 1) / h] : [0, 0, 1, 1];
    return { hl, G: D.length ? D : [hl], kusy, vic, hrom, bb, w, h, L: R.L };
  }
  function bod(R, x, y) { const { w, h, L } = R, r = Math.max(2, Math.round(Math.min(w, h) * .045)), cx = Math.round(x * w), cy = Math.round(y * h), a = [[], [], []]; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const u = cx + i, v = cy + j; if (u < 0 || v < 0 || u >= w || v >= h || i * i + j * j > r * r) continue; for (let q = 0; q < 3; q++) a[q].push(L[(v * w + u) * 3 + q]); } if (!a[0].length) return R.hl; const m = a.map(v => v.sort((p, q) => p - q)[v.length >> 1]), id = jmeno(...m); return { id, sk: skupina(m[0], m[1], m[2], id, SK) }; }
  const vyrez = (c, b) => { const W = c.width, H = c.height, cx = (b[0] + b[2]) / 2 * W, cy = (b[1] + b[3]) / 2 * H, s = Math.min(Math.max((b[2] - b[0]) * W, (b[3] - b[1]) * H) * 1.12, Math.max(W, H)), bw = Math.min(W, s), bh = Math.min(H, s); return vstup(kus(c, Math.max(0, Math.min(W - bw, cx - bw / 2)), Math.max(0, Math.min(H - bh, cy - bh / 2)), bw, bh, 224, 224)); };
  /* jeden kus z hromádky */
  async function druhK(c, k) { const N = await sit(); return odhad(N, [rysy(N, vyrez(c, k.bb))], k.id); }
  /* dva pohledy: výřez kolem prádla a celá fotka */
  async function druh(c, R) {
    const N = await sit(), W = c.width, H = c.height, F = [];
    F.push(rysy(N, vyrez(c, R.bb))); await new Promise(r => setTimeout(r, 0)); F.push(rysy(N, vstup(kus(c, 0, 0, W, H, 224, 224)))); return odhad(N, F, R.hl.id);
  }

  /* ===================== visačka ===================== */
  /* čtečka textu je společná s focením úloh; první použití ji stáhne */
  async function visacka(file, cv, prog) {
    const c = await nacti(file, 1900), g = c.getContext('2d', { willReadFrequently: true }), D0 = g.getImageData(0, 0, c.width, c.height), a = D0.data, n = a.length / 4;
    /* šedá a místní vyrovnání kontrastu, ať je drobné písmo čitelné i ve stínu */
    const G = new Float32Array(n), w = c.width, h = c.height; for (let i = 0; i < n; i++) G[i] = .299 * a[i * 4] + .587 * a[i * 4 + 1] + .114 * a[i * 4 + 2]; const I = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += G[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } } const r = Math.max(12, Math.round(Math.min(w, h) / 22));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1), m = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)), v = Math.max(0, Math.min(255, 200 + (G[y * w + x] - m) * 2.1)), i = (y * w + x) * 4; a[i] = a[i + 1] = a[i + 2] = v; } g.putImageData(D0, 0, 0);
    if (cv) { cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); }
    const W = await Foto._.getWorker('ces+eng', m => { if (prog && m.status === 'recognizing text') prog(Math.round(100 * (m.progress || 0))); });
    /* visačka bývá na fotce i na boku: když z ní nic není, zkusí se pootočená */
    let nej = null; for (const o of [0, 90, 270]) { let q = c; if (o) { q = document.createElement('canvas'); q.width = c.height; q.height = c.width; const t = q.getContext('2d'); t.translate(q.width / 2, q.height / 2); t.rotate(o * Math.PI / 180); t.drawImage(c, -c.width / 2, -c.height / 2); } const { data } = await W.recognize(q), x = Object.assign({ text: data.text || '' }, DomData.ctiText(data.text)); if (!nej || x.jiste > nej.jiste || (x.jiste === nej.jiste && Object.keys(x.vis).length > Object.keys(nej.vis).length)) nej = x; if (nej.jiste > 1) break; }
    return nej;
  }
  return { nacti, rozbor, slozka, bod, druh, druhK, visacka, sit, _: { barvy, jmeno, lab, skupina, SK, rozbal, rysy, vstup, odhad, HL, IN, zapni: b => (SIT = rozbal(b)) } };
})();
