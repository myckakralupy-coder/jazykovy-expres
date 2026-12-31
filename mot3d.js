/* Rodinný expres – Motory: 3D modely, na kterých je vidět, jak stroj uvnitř funguje.
   Všechno se staví tady z jednoduchých tvarů, nic se nestahuje. Motor je rozříznutý rovinou z = 0 a dívá se na něj zepředu:
   červený je řez blokem, žlutý řez pístem, modré kuličky jsou vzduch, zelené benzin, žluté nafta, oranžové hoří a šedé jsou spaliny.
   Poloha dílů i kuliček se počítá jen z natočení kliky, takže jde motorem točit dopředu, dozadu i zastavit kdykoli.
   Osy: Y nahoru, X doprava, Z k divákovi. Úhel kliky fi ve stupních, 0 = píst úplně nahoře.
   Knihovnu three.js načítá Fit3D (stejná jako u Fitness). */
'use strict';
const Mot3D = (() => {
  let T = null;
  const D = Math.PI / 180, PI2 = Math.PI * 2;
  const cl = (x, a, b) => (x < a ? a : x > b ? b : x), mix = (a, b, w) => a + (b - a) * w, ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mod = (a, n) => ((a % n) + n) % n;
  const load = () => Fit3D.load().then(t => (T = t));
  let GL = null;
  function hasGL() { if (GL != null) return GL; try { const c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'); GL = !!g; if (g) { const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } } catch (e) { GL = false; } return GL; }
  /* stejná náhoda při každém spuštění, ať obrázek nepřeskakuje */
  const rnd = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  /* ===================== materiály a tvary ===================== */
  let M = null, HATCH = null;
  function hatch() {
    if (HATCH) return HATCH; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(0,0,0,.17)'; g.lineWidth = 7;
    for (let i = -64; i < 128; i += 32) { g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 64, 0); g.stroke(); } HATCH = new T.CanvasTexture(c); HATCH.wrapS = HATCH.wrapT = T.RepeatWrapping; HATCH.repeat.set(3.4, 3.4); HATCH.colorSpace = T.SRGBColorSpace; HATCH.anisotropy = 4; return HATCH;
  }
  function mats() {
    const S = (c, m, r, o) => new T.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r }, o || {}));
    M = {
      ocel: S(0xd3dae0, 1, .26), tmava: S(0x8d99a4, .95, .36), hlinik: S(0xb4bec7, .9, .46), litina: S(0x5c6873, .5, .66), stena: S(0x9aa6b1, .85, .34, { side: T.BackSide }), zada: S(0x37424d, .3, .8), nit: S(0x20262c, .6, .5),
      rez: S(0xb0382a, 0, .72, { map: hatch() }), rezP: S(0xf0b545, .05, .62, { map: hatch() }), rezH: S(0x9e3b2b, 0, .72, { map: hatch() }), voda: S(0x3fb2ee, 0, .25, { transparent: true, opacity: .82, emissive: 0x0b4a72, emissiveIntensity: .5 }), olej: S(0xd99a2b, 0, .2, { transparent: true, opacity: .85, emissive: 0x6b4204, emissiveIntensity: .5 }),
      kanS: S(0x3a83b8, .1, .7, { side: T.BackSide }), kanV: S(0x8d5a44, .1, .75, { side: T.BackSide }), ventS: S(0xa9d3ee, .9, .3), ventV: S(0xe3b592, .9, .34), guma: S(0x1d2126, 0, .85), kotouc: S(0x9aa6b1, .55, .5), vstup: S(0xa9c6de, .8, .34), vystup: S(0xe0b765, .8, .36), oblo: S(0xb98a5a, .05, .8), med: S(0xd9803f, .95, .34), mosaz: S(0xe3b85a, .95, .32), kera: S(0xf3f0ea, 0, .35), cerna: S(0x2a3037, .1, .6), oranz: S(0xff7a1a, .1, .45), cerven: S(0xe03e2f, .1, .45), modr: S(0x2f7fd6, .1, .45), plast: S(0x343c45, .1, .55), hrana: new T.LineBasicMaterial({ color: 0x3a120b }), hranaP: new T.LineBasicMaterial({ color: 0x6b4a0a })
    };
  }
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  const sh = p => { const s = new T.Shape(); p.forEach((q, i) => (i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1]))); s.closePath(); return s; };
  const dira = p => { const s = new T.Path(); p.forEach((q, i) => (i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1]))); s.closePath(); return s; };
  const kruh = (x, y, r, n, a0, a1) => { const o = []; n = n || 24; a0 = a0 || 0; a1 = a1 == null ? PI2 : a1; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (a1 - a0 > PI2 - .01 ? n : n - 1); o.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return o; };
  /* deska z tvaru: přední plocha v z1, zadní v z0; líc = řez, boky = kov */
  function ext(shape, z0, z1, face, side, bev) { const g = new T.ExtrudeGeometry(shape, Object.assign({ depth: z1 - z0 - (bev ? 2 * bev : 0), curveSegments: 18, bevelEnabled: !!bev }, bev ? { bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 2 } : {})); g.translate(0, 0, z0 + (bev || 0)); return new T.Mesh(g, side ? [face, side] : face); }
  function rez(G, pts, holes, z0, mat, side, line) { const s = sh(pts); (holes || []).forEach(h => s.holes.push(dira(h))); const m = ext(s, z0, 0, mat, side); G.add(m); for (const p of [pts, ...(holes || [])]) { const l = new T.LineLoop(new T.BufferGeometry().setFromPoints(p.map(q => V3(q[0], q[1], .003))), line || M.hrana); m.add(l); } return m; }
  const box = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
  function valec(r1, r2, h, m, n, open) { return new T.Mesh(new T.CylinderGeometry(r1, r2, h, n || 40, 1, !!open), m); }
  const osaZ = m => { m.geometry.rotateX(Math.PI / 2); return m; }, osaX = m => { m.geometry.rotateZ(Math.PI / 2); return m; };
  const at = (m, x, y, z) => { m.position.set(x || 0, y || 0, z || 0); return m; };
  const soustr = (pts, m, n) => new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(.0001, p[0]), p[1])), n || 36), m);
  function trubka(pts, r, m, seg, n) { return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2] || 0)), false, 'centripetal'), seg || 48, r, n || 12, false), m); }
  function pruzina(r, w, n, m) { const P = []; for (let i = 0; i <= n * 14; i++) { const a = i / 14 * PI2, k = i / (n * 14); P.push(V3(r * Math.cos(a), k, r * Math.sin(a))); } return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), n * 18, w, 7, false), m); }
  /* ozubené kolo: z zubů, modul m, šířka w; leží v rovině XY */
  function ozub(z, m, w, mat, o) {
    o = o || {}; const r = z * m / 2, ra = r + m * .95, rf = r - m * 1.15, p = [], st = PI2 / z;
    for (let i = 0; i < z; i++) { const a = i * st; for (const [k, q] of [[-.27, rf], [-.235, r - m * .3], [-.19, r + m * .35], [-.115, ra], [.115, ra], [.19, r + m * .35], [.235, r - m * .3], [.27, rf]]) p.push([q * Math.cos(a + k * st), q * Math.sin(a + k * st)]); }
    const s = sh(p); if (o.d) s.holes.push(dira(kruh(0, 0, o.d, 28))); if (o.okna !== 0 && rf > (o.d || .1) + .42) { const n = o.okna || 5, r1 = (o.d || .1) + .2, r2 = rf - .16; for (let i = 0; i < n; i++) { const a0 = i * PI2 / n + .16, a1 = (i + 1) * PI2 / n - .16, h = []; for (let k = 0; k <= 8; k++) h.push([r2 * Math.cos(a0 + (a1 - a0) * k / 8), r2 * Math.sin(a0 + (a1 - a0) * k / 8)]); for (let k = 8; k >= 0; k--) h.push([r1 * Math.cos(a0 + (a1 - a0) * k / 8), r1 * Math.sin(a0 + (a1 - a0) * k / 8)]); s.holes.push(dira(h)); } }
    const g = new T.ExtrudeGeometry(s, { depth: w - .03, bevelEnabled: true, bevelThickness: .015, bevelSize: .012, bevelOffset: -.012, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, -(w - .03) / 2); return new T.Mesh(g, mat);
  }
  const part = (m, id) => { m.userData.dil = id; return m; };
  function nastav(o, f) { o.traverse(f); return o; }

  /* záře výbuchu: měkká koule světla bez hran */
  let GLOW = null;
  function zare() { if (!GLOW) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,240,1)'); q.addColorStop(.22, 'rgba(255,214,110,.95)'); q.addColorStop(.5, 'rgba(255,120,24,.55)'); q.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); GLOW = new T.CanvasTexture(c); GLOW.colorSpace = T.SRGBColorSpace; } const s = new T.Sprite(new T.SpriteMaterial({ map: GLOW, blending: T.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 5; return s; }
  function jiskra() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(3 * 14), 3)); const l = new T.Line(g, new T.LineBasicMaterial({ color: 0xbfe9ff })); l.frustumCulled = false; l.renderOrder = 6; return l; }

  /* kuličky plynu */
  const C = {}; const barva = (k, h) => (C[k] = C[k] || new T.Color(h));
  class Plyn {
    constructor(n, r) { this.n = n; const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .35, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance = vColor * .55;'); }; this.m = new T.InstancedMesh(new T.SphereGeometry(r, 10, 8), m, n); this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.m.frustumCulled = false; this.o = new T.Object3D(); for (let i = 0; i < n; i++) this.m.setColorAt(i, new T.Color(1, 1, 1)); }
    set(i, x, y, z, s, c) { const o = this.o; o.position.set(x, y, z); o.scale.setScalar(Math.max(.0001, s)); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); this.m.setColorAt(i, c); }
    hotovo() { this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
  }
  const bez = (P, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]]; };
  const bezT = (P, t) => { const a = bez(P, Math.max(0, t - .01)), b = bez(P, Math.min(1, t + .01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };

  /* klikové ústrojí společné pro všechny pístové motory */
  const pistY = (fi, r, L) => { const a = fi * D, s = r * Math.sin(a); return r * Math.cos(a) + Math.sqrt(L * L - s * s); };
  function klika(r, o) {
    o = o || {}; const G = new T.Group(), w = [], cw = r + .19;   /* rameno se závažím za ojnicí */
    for (const a of kruh(0, r, .2, 13, 0, Math.PI)) w.push(a); w.push([-.27, 0]); for (const a of kruh(0, 0, cw, 18, 200 * D, 340 * D)) w.push(a); w.push([.27, 0]);
    G.add(part(ext(sh(w), -.36, -.14, M.tmava, null, .025), 'klika')); G.add(part(at(osaZ(valec(.17, .17, .8, M.ocel)), 0, 0, -.62), 'klika')); G.add(part(at(osaZ(valec(.125, .125, .42, M.ocel)), 0, r, .03), 'klika'));
    const kn = part(at(osaZ(valec(.105, .105, .17, M.oranz)), 0, r, .3), 'klika'); kn.name = 'knoflik'; G.add(kn); G.userData.kn = kn; return G;
  }
  function ojnice(L) {
    const G = new T.Group(), s = sh([[-.085, .17], [-.055, L - .1], [.055, L - .1], [.085, .17]]); G.add(ext(s, -.06, .06, M.ocel, null, .015));
    const k = (y, r1, r2) => { const q = sh(kruh(0, y, r1, 32)); q.holes.push(dira(kruh(0, y, r2, 26))); return ext(q, -.095, .095, M.ocel, null, .012); }; G.add(k(0, .2, .128)); G.add(k(L, .135, .07)); G.add(at(osaZ(valec(.068, .068, .24, M.tmava)), 0, L, 0)); nastav(G, m => { if (m.isMesh) part(m, 'ojnice'); }); return G;
  }
  /* rozříznutý píst: korunka v y = 0, čep v y = -h */
  function pist(R, h, sk, dolik) {
    const G = new T.Group(), r = R - .012, p = [[-r, 0]]; if (dolik) { p.push([-.27, 0], [-.255, -.05], [-.2, -.095], [-.12, -.085], [0, -.045], [.12, -.085], [.2, -.095], [.255, -.05], [.27, 0]); } p.push([r, 0]);
    const zl = s => [[s * r, -.05], [s * (r - .055), -.05], [s * (r - .055), -.085], [s * r, -.085], [s * r, -.13], [s * (r - .055), -.13], [s * (r - .055), -.165], [s * r, -.165], [s * r, -.215], [s * (r - .055), -.215], [s * (r - .055), -.255], [s * r, -.255]];
    const dol = -h - sk; p.push(...zl(1), [r, dol], [r - .06, dol], [r - .075, -h + .16], [.19, -h + .2], [.19, -h - .12], [.13, -h - .12]); for (const a of kruh(0, -h, .13, 9, -.9, Math.PI + .9)) p.push(a); p.push([-.13, -h - .12], [-.19, -h - .12], [-.19, -h + .2], [-r + .075, -h + .16], [-r + .06, dol], [-r, dol], ...zl(-1).reverse());
    rez(G, p, null, -.06, M.rezP, M.hlinik, M.hranaP); const pl = soustr([[0, 0], [r, 0], [r, dol], [r - .07, dol]], new T.MeshStandardMaterial({ color: 0xc3ccd4, metalness: .9, roughness: .42, side: T.DoubleSide }), 48); pl.geometry = new T.LatheGeometry([[dolik ? .27 : 0.0001, -.001], [r, -.001], [r, dol]].map(q => new T.Vector2(q[0], q[1])), 48, Math.PI / 2, Math.PI); G.add(pl);
    if (dolik) { const dl = new T.Mesh(new T.LatheGeometry([[0.0001, -.045], [.12, -.085], [.2, -.095], [.255, -.05], [.27, 0]].map(q => new T.Vector2(q[0], q[1])), 40, Math.PI / 2, Math.PI), new T.MeshStandardMaterial({ color: 0x9aa4ad, metalness: .9, roughness: .4, side: T.DoubleSide })); G.add(dl); }
    for (const y of [-.0675, -.1475, -.235]) { const k = new T.Mesh(new T.TorusGeometry(R - .02, .017, 8, 40, Math.PI), M.nit); k.geometry.rotateX(Math.PI / 2); k.geometry.rotateY(0); at(k, 0, y, 0); k.rotation.y = 0; G.add(part(k, 'krouzky')); for (const s of [-1, 1]) { const q = box(.05, .034, .02, M.nit); at(q, s * (R - .035), y, 0); G.add(part(q, 'krouzky')); } }
    nastav(G, m => { if (m.isMesh && !m.userData.dil) part(m, 'pist'); }); return G;
  }

  /* ===================== 1) čtyřtakt: benzin i nafta ===================== */
  function motor4(o) {
    o = o || {}; const nafta = o.typ === 'n', G = new T.Group(), X = {}, R = .5, r = .5, L = 1.7, h = .36, hr = nafta ? 0 : .17, yd = nafta ? 2.585 : 2.6, be = Math.atan(hr / R), yt = yd + .86, W = 1.02, Z = -.98;
    const S = { fi: o.fi || 0, bez: {}, rtg: 0, jis: 0 }; let kolo = null;
    /* --- blok --- */
    const blok = new T.Group(); G.add(blok);
    const zr2 = p => p.map(q => [-q[0], q[1]]).reverse(), plast = [[.5, yd], [.5, 1.2], [.62, 1.2], [.7, 1.12], [.93, .8], [.93, -.5], [.74, -1], [-.74, -1]], vnej = [[-.82, -1.12], [.82, -1.12], [1.05, -.56], [1.05, .86], [.86, 1.2], [.86, yd]], kapsa = [[.6, yd - .12], [.6, 1.5], [.74, 1.5], [.74, yd - .12]];
    rez(blok, [...plast.slice(0, 7), ...zr2(plast.slice(0, 7)), ...zr2(vnej.slice(1)), ...vnej.slice(1)], [kapsa, zr2(kapsa)], Z, M.rez, M.litina); for (const k of [kapsa, zr2(kapsa)]) blok.add(part(ext(sh(k), Z, -.012, M.voda), 'voda'));
    nastav(blok, m => { if (m.isMesh && !m.userData.dil) part(m, 'blok'); }); const bore = at(valec(R, R, yd - 1.2, M.stena, 56, true), 0, (yd + 1.2) / 2, 0); blok.add(part(bore, 'valec'));
    const zad = ext(sh([[-.93, .8], [-.7, 1.12], [-.5, 1.2], [.5, 1.2], [.7, 1.12], [.93, .8], [.93, -.5], [.74, -1], [-.74, -1], [-.93, -.5]]), Z - .04, Z + .02, M.zada); blok.add(part(zad, 'blok')); const ol = ext(sh([[-.84, -.74], [.84, -.74], [.74, -1], [-.74, -1]]), Z + .03, -.012, M.olej); blok.add(part(ol, 'olej'));
    /* --- hlava s kanály --- */
    const hl = new T.Group(); G.add(hl); const u = [Math.cos(be), Math.sin(be)], ax = [-Math.sin(be), Math.cos(be)], sx = -.262, sy = yd + hr * (1 + sx / R), w = .145;
    const P0 = [[sx + ax[0] * .02, sy + ax[1] * .02], [sx + ax[0] * .3, sy + ax[1] * .3], [-.62, yd + .5], [-W, yd + .55]], zed = (sg, m) => { const q = []; for (let i = 0; i <= 14; i++) { const t = i / 14, p = bez(P0, t), d = bezT(P0, t); q.push([(p[0] + sg * d[1] * w) * m, p[1] - sg * d[0] * w]); } return q; };
    const lo = zed(-1, 1), hi = zed(1, 1);      /* vnější (dolní) a vnitřní (horní) stěna sacího kanálu */
    for (const m of [1, -1]) { const q = [[-W * m, yd], [-R * m, yd], [(sx - u[0] * .15) * m, sy - u[1] * .15], ...lo.map(z => [z[0] * m, z[1]])], vd = [[-.9 * m, yd + .1], [-.66 * m, yd + .1], [-.66 * m, yd + .24], [-.9 * m, yd + .24]]; rez(hl, q, [vd], Z, M.rezH, M.litina); hl.add(part(ext(sh(vd), Z, -.012, M.voda), 'voda')); }
    const str = [[(sx + u[0] * .15), sy + u[1] * .15], [0, yd + hr], [-(sx + u[0] * .15), sy + u[1] * .15], ...hi.map(z => [-z[0], z[1]]), [W, yt], [-W, yt], ...hi.slice().reverse()], vs = s => [[s * .1, yd + hr + .16], [s * .2, yd + hr + .2], [s * .17, yd + hr + .42], [s * .1, yd + hr + .42]];
    rez(hl, str, nafta ? null : [vs(1), vs(-1)], Z, M.rezH, M.litina); if (!nafta) for (const s of [1, -1]) hl.add(part(ext(sh(vs(s)), Z, -.012, M.voda), 'voda')); nastav(hl, m => { if (m.isMesh && !m.userData.dil) part(m, 'hlava'); });
    const kan = (m, mt) => { const q = []; for (let i = 0; i <= 12; i++) { const p = bez(P0, i / 12); q.push([p[0] * m, p[1], 0]); } q.push([-W * 1.42 * m, yd + .56, 0]); return trubka(q, w, mt, 40, 18); };
    hl.add(part(kan(1, M.kanS), 'saci'), part(kan(-1, M.kanV), 'vyfuk')); for (const m of [1, -1]) for (const s of [1, -1]) { const y = yd + .555 + s * (w + .035); rez(hl, [[-W * m, y - .035], [-W * m, y + .035], [-W * 1.42 * m, y + .035], [-W * 1.42 * m, y - .035]], null, -.06, m > 0 ? M.modr : M.cerven, M.tmava); }
    const kryt = [...kruh(0, yt - .02, W + .02, 25, .03, Math.PI - .03).map(p => [p[0], yt + (p[1] - yt) * .74]), ...kruh(0, yt - .02, W - .05, 25, .03, Math.PI - .03).map(p => [p[0], yt + (p[1] - yt) * .7]).reverse()]; const kr = rez(hl, kryt, null, Z, M.plast, M.plast); part(kr, 'viko');
    /* --- ventily, pružiny, vačky --- */
    const VL = 1.02, prof = []; const rb = .135, lo0 = .165; for (let a = 0; a < 360; a += 2) { const q = a > 180 ? a - 360 : a, k = Math.abs(q) < 52 ? Math.pow(Math.cos(q / 52 * Math.PI / 2), 1.5) : 0; prof.push(rb + lo0 * k); }
    const zdvihT = []; for (let a = 0; a < 360; a += 2) { let m = 0; for (let b = 0; b < 180; b++) m = Math.max(m, prof[b] * Math.cos((b * 2 - a) * D)); zdvihT.push(m - rb); } const zdvih = a => { const x = mod(a, 360) / 2, i = Math.floor(x), f = x - i; return mix(zdvihT[i % 180], zdvihT[(i + 1) % 180], f); };
    const ventil = (m, mt, id) => {
      const g = new T.Group(), vz = m > 0 ? be : -be; g.position.set(sx * m, sy, 0); g.rotation.z = vz; G.add(g); const v = new T.Group(); g.add(v);
      v.add(part(soustr([[0, -.005], [.185, -.005], [.19, .02], [.16, .05], [.07, .11], [.036, .2], [.03, .3], [.03, VL]], mt), id)); v.add(part(at(valec(.115, .1, .045, M.ocel), 0, VL - .06, 0), 'pruzina')); v.add(part(at(valec(.145, .145, .09, M.hlinik), 0, VL + .035, 0), 'zdvihatko'));
      const pr = pruzina(.09, .017, 5, M.tmava); part(pr, 'pruzina'); pr.position.y = .56; g.add(pr); const c = new T.Group(); c.position.set(0, VL + .08 + rb, 0); g.add(c); const cs = ext(sh(prof.map((q, i) => [q * Math.sin(-i * 2 * D), -q * Math.cos(i * 2 * D)])), -.07, .07, M.mosaz, null, .012); c.add(part(cs, 'vacka')); c.add(part(at(osaZ(valec(.07, .07, 1.2, M.ocel)), 0, 0, -.5), 'vacka')); const sr = part(at(osaZ(valec(.028, .028, .16, M.nit)), 0, 0, .0), 'vacka'); c.add(sr);
      return { g, v, pr, c, vz, m, zd: 0 };
    };
    const vS = ventil(1, M.ventS, 'ventilS'), vV = ventil(-1, M.ventV, 'ventilV'); X.vS = vS; X.vV = vV;
    /* --- svíčka, nebo vstřikovač --- */
    const top = yd + hr, sv = new T.Group(); G.add(sv);
    if (!nafta) { sv.add(part(soustr([[0, -.02], [.018, -.02], [.018, .05], [.05, .05], [.055, .3], [.095, .31], [.095, .4], [.06, .41], [.055, .46], [.055, .47]], M.ocel), 'svicka'), part(soustr([[0, .46], [.05, .46], [.042, .72], [.03, .74], [0, .74]], M.kera), 'svicka'), part(at(valec(.055, .05, .2, M.guma), 0, .82, 0), 'svicka')); const ex = trubka([[.04, .05, 0], [.045, -.045, 0], [0, -.055, 0]], .012, M.ocel, 14, 6); sv.add(part(ex, 'svicka')); sv.add(part(trubka([[0, .9, 0], [0, 1.1, -.04], [.1, 1.25, -.25], [.12, 1.3, -.7]], .035, M.cerven, 24, 8), 'svicka')); }
    else { sv.add(part(soustr([[0, -.03], [.02, -.025], [.028, .06], [.05, .1], [.05, .42], [.075, .44], [.075, .72], [.045, .75], [.045, .9], [0, .9]], M.ocel), 'vstrik')); sv.add(part(trubka([[0, .86, 0], [0, 1.08, -.03], [.08, 1.25, -.25], [.1, 1.3, -.7]], .032, M.mosaz, 24, 8), 'vstrik')); /* žhavicí svíčka: vejde se právě mezi vstřikovač a výfukový ventil */ const zh = new T.Group(); at(zh, .05, -.06, .04); zh.rotation.z = -.112; zh.add(at(valec(.014, .012, .3, new T.MeshStandardMaterial({ color: 0x8a8f94, metalness: .5, roughness: .4, emissive: 0xff4a08, emissiveIntensity: 0 }), 18), 0, .15, 0), at(valec(.023, .023, .3, M.mosaz, 18), 0, .45, 0), at(valec(.034, .034, .13, M.tmava, 6), 0, .665, 0), at(valec(.02, .02, .12, M.cerven, 14), 0, .79, 0)); nastav(zh, m => part(m, 'zhav')); const zs2 = zare(); at(zs2, 0, .06, .03); zs2.visible = false; zh.add(zs2); sv.add(zh); X.zh = zh.children[0]; X.zz = zs2; }
    sv.position.y = top;
    /* --- píst, ojnice, klika, rozvody vzadu --- */
    const pi = pist(R, h, .3, nafta); G.add(pi); const oj = ojnice(L); G.add(oj); const kl = klika(r); G.add(kl); const se = at(osaZ(valec(.98, .98, .16, M.tmava, 64)), 0, 0, Z - .5); G.add(part(se, 'setrvacnik')); const sz = ozub(60, .034, .1, M.ocel, { okna: 0, d: .7 }); at(sz, 0, 0, Z - .5); G.add(part(sz, 'setrvacnik')); G.add(part(at(osaZ(valec(.15, .15, .5, M.ocel)), 0, 0, Z - .25), 'klika'));
    const roz = new T.Group(); G.add(roz); const zr = Z - .2, kr1 = ozub(20, .024, .1, M.ocel, { okna: 0 }), kr2 = ozub(40, .024, .1, M.hlinik, { okna: 4, d: .08 }), kr3 = kr2.clone(); at(kr1, 0, 0, zr); roz.add(part(kr1, 'rozvody'), part(kr2, 'rozvody'), part(kr3, 'rozvody'));
    const vp = v => { const q = V3(0, VL + .08 + rb, 0).applyAxisAngle(V3(0, 0, 1), v.vz); return [sx * v.m + q.x, sy + q.y]; }, c1 = vp(vS), c2 = vp(vV); at(kr2, c1[0], c1[1], zr); at(kr3, c2[0], c2[1], zr);
    const rem = pasek([[0, 0, .24], [.36, 1.35, -.13], [c2[0], c2[1], .48], [c1[0], c1[1], .48]], .1, zr); roz.add(part(rem.m, 'rozvody')); roz.add(part(at(osaZ(valec(.12, .12, .13, M.hlinik)), .36, 1.35, zr), 'rozvody')); X.rem = rem;
    /* --- plyn --- */
    const N = 110, pl = new Plyn(N, .031), q = rnd(7), K = []; G.add(pl.m);
    for (let i = 0; i < N; i++) { let a, b; do { a = q() * 2 - 1; b = -q(); } while (a * a + b * b > .84); const c = q(); K.push({ a, b, c, k: (i * .618034) % 1, k2: (i * .382) % 1, pal: i % 4 === 0, s: .8 + q() * .5, f: q() * PI2, g: q() * PI2, w: 1 + q() * 1.5 }); }
    const za = zare(), zb = zare(); G.add(za, zb); const sve = new T.PointLight(0xffa040, 0, 3.4, 1.6); G.add(sve); const jk = jiskra(); G.add(jk); S.t = 0;
    const strop = x => yd + (nafta ? 0 : hr * (1 - Math.abs(x) / R));
    function uprav(dt) {
      S.t += dt; const f = mod(S.fi, 720), th = S.fi, py = pistY(f, r, L), kor = py + h, b = S.bez;
      pi.position.y = kor; kl.rotation.z = -th * D; se.rotation.z = sz.rotation.z = -th * D; if (kolo) kolo.rotation.z = -th * D; const px = r * Math.sin(th * D), pyk = r * Math.cos(th * D); oj.position.set(px, pyk, 0); oj.rotation.z = Math.asin(px / L);
      const zs = b.remen ? .13 : zdvih((f - 100) / 2), zv = b.remen ? 0 : zdvih((f - 620) / 2) + (b.ventil ? .07 : 0);
      for (const [v, z, m] of [[vS, zs, 100], [vV, zv, 620]]) { v.zd = z; v.v.position.y = -z; const l = VL - .1 - z - .56; v.pr.scale.y = l; if (!b.remen) v.c.rotation.z = -(f - m) / 2 * D; }
      kr1.rotation.z = -th * D; if (!b.remen) { kr2.rotation.z = kr3.rotation.z = -th / 2 * D; rem.posun(th / 360 * PI2 * .24); }
      /* hoření */
      const zap = nafta ? 354 : 352, jede = !(b.jiskra || b.palivo || (nafta && b.studeny)), hor = jede && !o.jen && f > zap && f < 560, tF = f - zap, zari = o.jen ? S.vyb || 0 : hor ? Math.exp(-Math.max(0, tF - 26) / 46) * ss(0, 14, tF) : 0;
      sve.intensity = zari * 17; sve.position.set(0, Math.min(top - .06, (kor + top) / 2 + .06), .16); const cy = (kor + top) / 2, ve = Math.max(.24, top - kor);
      za.visible = zb.visible = zari > .01; za.position.set(0, cy, .05); za.scale.set(1.2, ve * 1.5 + .1, 1); za.material.opacity = Math.min(1, zari * .8); zb.position.set(0, top - .05, .06); zb.scale.setScalar(.4 + zari * .4); zb.material.opacity = Math.min(1, zari * .9);
      const jv = !nafta && !o.jen && (S.jis > 0 || (!b.jiskra && f > 346 && f < 358)); jk.visible = jv; if (S.jis > 0) S.jis -= dt; if (jv) { const p = jk.geometry.attributes.position; for (let i = 0; i < 14; i++) p.setXYZ(i, (Math.random() - .5) * .05 * (i % 13 ? 1 : 0), top - .02 - .036 * i / 13, .02 + (Math.random() - .5) * .03); p.needsUpdate = true; zb.visible = true; zb.scale.setScalar(.34); zb.position.set(0, top - .04, .06); zb.material.opacity = 1; }
      if (X.zh) { S.zt = cl((S.zt || 0) + (S.zhav ? dt / .9 : -dt / 1.6), 0, 1); X.zh.material.emissiveIntensity = 3.2 * S.zt; X.zz.visible = S.zt > .02; X.zz.material.opacity = .75 * S.zt; X.zz.scale.setScalar(.2 + .16 * S.zt); }
      /* kuličky */
      const teplo = f < 200 ? 1 : f < zap ? 1 + 1.4 * ss(200, 355, f) : jede ? 3.6 - 2 * ss(400, 700, f) : 1.6, vz = barva('vz', 0x63bdf7), be2 = barva('be', 0x7ddf3e), na = barva('na', 0xf2cf3a), oh = barva('oh', 0xfff0a0), oo = barva('oo', 0xff7a18), se2 = barva('sp', 0xa3a7ac), tmp = barva('tmp', 0);
      for (let i = 0; i < N; i++) {
        const c = K[i], ti = 14 + 168 * c.k, to = 536 + 168 * c.k2; let x = c.a * (R - .045), z = c.b * (R - .045) - .035, s = c.s, vis = 1; const st = strop(x), jit = .017 * teplo; let y = kor + .045 + c.c * Math.max(.012, st - kor - .085);
        if (nafta && Math.hypot(x, z) < .24) y -= .07 * (1 - c.c) * ss(1.9, 2.5, kor);
        x += Math.sin(S.t * c.w * 5 * teplo + c.f) * jit; y += Math.sin(S.t * c.w * 4.3 * teplo + c.g) * jit * .7; z = Math.min(-.02, z + Math.cos(S.t * c.w * 4 * teplo + c.f) * jit);
        tmp.copy(c.pal ? (nafta ? na : be2) : vz); if (c.pal) s *= nafta ? .8 : .95; if (c.pal && b.palivo) s = 0;
        if (nafta && c.pal) { /* nafta přijde až tryskou na konci stlačení */
          const t0 = 350 + 16 * c.k; if (f < t0) s = 0; else if (f < t0 + 9) { const k = (f - t0) / 9; x = mix(0, x, k); y = mix(top - .03, y, k); z = mix(-.02, z, k); }
        } else if (f < ti) { /* ještě v sání */
          const d = 62, k = (f - (ti - d)) / d; if (k <= 0) s = 0; else { const v2 = 1.42 - 1.42 * Math.min(1, k * 1.25), e = v2 > 1 ? [-W * (1 + (v2 - 1)), yd + .555] : bez(P0, v2), kk = ss(.8, 1, k), oy = (c.c - .5) * .2, tx = mix(e[0], sx + (c.a > 0 ? .19 : -.17), kk), ty = mix(e[1] + oy * (1 - kk), sy - zs - .03, kk); x = tx; y = ty; z = -.03 - Math.abs(c.b) * .09; s *= ss(0, .12, k); } }
        else if (f < ti + 46) { const k = ss(0, 46, f - ti); x = mix(sx + (c.a > 0 ? .19 : -.17), x, k); y = mix(Math.min(sy - zs - .03, st), y, k); z = mix(-.03 - Math.abs(c.b) * .09, z, k); }
        if (jede && f > zap) { const dd = nafta ? Math.hypot(x, y - top + .06, z) * .8 : Math.hypot(x, y - top, z), fb = zap + 4 + 30 * dd; if (f > fb && !(nafta && c.pal && f < 350 + 16 * c.k + 5)) { const k = f - fb; tmp.copy(oh).lerp(oo, ss(0, 46, k)).lerp(se2, ss(70, 175, k)); s *= 1 + .35 * ss(0, 12, k) - .1 * ss(80, 200, k); if (c.pal) s *= 1.25; } }
        if (f > to - 40) { const px2 = -sx + (c.a > 0 ? .17 : -.19), k = ss(-40, 0, f - to); if (f < to) { x = mix(x, px2, k); y = mix(y, sy - zv - .03, k); z = mix(z, -.03 - Math.abs(c.b) * .09, k); } else { const e = (f - to) / 58; if (e > 1) s = 0; else { const v2 = e * 1.42, g = v2 > 1 ? [-W * (1 + (v2 - 1)), yd + .555] : bez(P0, v2); x = -g[0]; y = g[1] + (c.c - .5) * .2 * ss(0, .3, e); z = -.03 - Math.abs(c.b) * .09; s *= 1 - ss(.8, 1, e); } } }
        pl.set(i, x, y, z, s * vis, tmp);
      }
      pl.hotovo();
      /* co ukazují ručičky */
      const v0 = 1 + 1 / ((nafta ? 18 : 10) - 1), v = Math.max(1 / ((nafta ? 18 : 10) - 1), (r + L - py) / (2 * r) + 1 / ((nafta ? 18 : 10) - 1));
      let tl, te; if (f < 185) { tl = .9; te = 40; } else if (f < 360 || !jede) { const k = Math.pow(v0 / v, .36); te = 325 * k - 273; tl = Math.pow(v0 / v, 1.34); if (f > 540) { tl = 1.1; te = 60; } } else { const k = Math.pow(1 / ((nafta ? 18 : 10) - 1) / v, .3); te = (nafta ? 2300 : 2550) * k - 273; tl = (nafta ? 110 : 60) * Math.pow(1 / ((nafta ? 18 : 10) - 1) / v, 1.28) + 1; if (f > 530) { tl = 1.2; te = Math.max(420, te * (1 - .3 * ss(530, 720, f))); } }
      S.tlak = tl; S.teplota = te; S.kor = kor; S.doba = f < 180 ? 0 : f < 360 ? 1 : f < 540 ? 2 : 3; S.hori = zari; S.zs = zs; S.zv = zv;
    }
    const RT = [blok, hl]; const rtg = v => { S.rtg = v; RT.forEach(g => nastav(g, m => { if (!m.isMesh && !m.isLine && !m.isLineLoop) return; if (!m.userData.mat0) { m.userData.mat0 = m.material; m.userData.matX = Array.isArray(m.material) ? m.material.map(z => pru(z)) : pru(m.material); } m.material = v ? m.userData.matX : m.userData.mat0; m.renderOrder = v ? 3 : 0; })); };
    const poz = { pist: () => V3(-.3, S.kor - .3, .02), krouzky: () => V3(.47, S.kor - .14, .02), ojnice: () => V3(oj.position.x * .5, (oj.position.y + pi.position.y - h) / 2, .1), klika: () => V3(-.35 * Math.sin(S.fi * D) - .1, -.35 * Math.cos(S.fi * D) + .1, -.1), valec: () => V3(.48, Math.min(yd - .25, Math.max(S.kor + .25, 1.75)), -.1), ventilS: () => V3(sx - .1, sy - S.zs + .02, .1), ventilV: () => V3(-sx + .1, sy - S.zv + .02, .1), saci: () => V3(-.85, yd + .55, 0), vyfuk: () => V3(.85, yd + .55, 0), svicka: () => V3(.02, top + .62, .05), vstrik: () => V3(.03, top + .62, .05), zhav: () => V3(.115, top + .5, .06), vacka: () => V3(c2[0], c2[1], .08), pruzina: () => V3(-.36 - .1, yd + .95, .08), voda: () => V3(.67, 2.1, 0), olej: () => V3(.5, -.84, 0), hlava: () => V3(.6, yd + .8, 0), blok: () => V3(-.98, .4, 0), setrvacnik: () => V3(.9, -.3, Z - .4), rozvody: () => V3(c1[0] - .3, 1.6, zr), kanal: () => V3(0, 0, 0) };
    if (o.jen) { for (const g of [hl, sv, roz, vS.g, vV.g]) g.visible = false; const vk = new T.Group(); G.add(vk); part(rez(vk, [[-.86, yd], [.86, yd], [.86, yd + .16], [-.86, yd + .16]], null, Z, M.rezH, M.litina), 'hlava'); RT.push(vk); pl.m.visible = false; }
    if (o.jen) {   /* setrvačník s otvory a značkou, ať je vidět, že se točí */
      se.visible = sz.visible = false; const s = sh(kruh(0, 0, 1, 60)); for (let i = 0; i < 6; i++) { const a = i * PI2 / 6 + .52; s.holes.push(dira(kruh(.63 * Math.cos(a), .63 * Math.sin(a), .17, 24))); }
      kolo = new T.Group(); const mk = new T.MeshStandardMaterial({ color: 0xb9c6d1, metalness: .35, roughness: .5 }); kolo.add(ext(s, -.12, .12, mk, null, .025), at(osaZ(valec(.3, .3, .34, M.ocel)), 0, 0, 0), at(box(.13, .3, .3, M.oranz), 0, .845, 0)); at(kolo, 0, 0, Z - .5); nastav(kolo, m => part(m, 'setrvacnik')); G.add(kolo);
    }
    const setr = v => { if (kolo) kolo.visible = v; else se.visible = sz.visible = v; };
    uprav(0);
    return { G, S, uprav, poz, rtg, setr, box: [-1.45, 1.45, -1.12, 4.45, -.5, .3], cam: [0, 4], lim: [-62, 62, -14, 40], per: 720, klika: { c: V3(0, 0, .2), r: 1.05 }, pozadi: roz };
  }
  const pruC = new Map(); const pru = m => { if (!pruC.has(m)) { const q = m.clone(); q.transparent = true; q.opacity = m.isLineBasicMaterial ? .35 : .1; q.depthWrite = false; pruC.set(m, q); } return pruC.get(m); };

  /* ozubený řemen: kolem kladek [x, y, r] po směru hodin; záporné r = kladka zvenku */
  function pasek(K, w, z) {
    const n = K.length, seg = [], P = [];
    for (let i = 0; i < n; i++) { const a = K[i], b = K[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), g = Math.atan2(dy, dx), k = Math.asin(cl((a[2] - b[2]) / d, -1, 1)), q = g - Math.PI / 2 + k; seg.push({ q, a: [a[0] + a[2] * Math.cos(q), a[1] + a[2] * Math.sin(q)], b: [b[0] + b[2] * Math.cos(q), b[1] + b[2] * Math.sin(q)] }); }
    for (let i = 0; i < n; i++) { const s0 = seg[(i + n - 1) % n], s1 = seg[i], c = K[i]; let da = s1.q - s0.q; if (c[2] > 0) { while (da < 0) da += PI2; while (da > PI2) da -= PI2; } else { while (da > 0) da -= PI2; while (da < -PI2) da += PI2; } const m = Math.max(3, Math.ceil(Math.abs(da) / .16)); for (let k = 0; k <= m; k++) { const a = s0.q + da * k / m; P.push([c[0] + c[2] * Math.cos(a), c[1] + c[2] * Math.sin(a)]); } }
    const Lc = [0]; for (let i = 1; i <= P.length; i++) { const a = P[i - 1], b = P[i % P.length]; Lc.push(Lc[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const pos = [], uv = [], ix = [], nn = P.length;
    for (let i = 0; i <= nn; i++) { const p = P[i % nn]; pos.push(p[0], p[1], z - w / 2, p[0], p[1], z + w / 2); uv.push(Lc[i], 0, Lc[i], 1); if (i < nn) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const c = document.createElement('canvas'); c.width = 32; c.height = 8; const x = c.getContext('2d'); x.fillStyle = '#20252b'; x.fillRect(0, 0, 32, 8); x.fillStyle = '#5b6672'; x.fillRect(0, 0, 13, 8); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / .09, 1); t.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: t, roughness: .8, metalness: 0, side: T.DoubleSide })); return { m, posun: s => { t.offset.x = -s / .09; } };
  }

  /* ===================== 2) dvoutakt ===================== */
  function motor2() {
    const G = new T.Group(), R = .5, r = .45, L = 1.55, h = .34, yd = 2.38, dm = .24, Z = -.92, S = { fi: 0, bez: {}, rtg: 0, jis: 0, t: 0 }, Rc = .86, Ro = .98, py0 = 1.46, vyH = 1.84, prH = 1.7;
    const ar = (x, y, q, a, b, n) => kruh(x, y, q, n || 16, a * D, b * D), blok = new T.Group(), hl = new T.Group(); G.add(blok, hl);
    const leva = [[-.5, yd], [-.5, prH], [-.64, prH - .015], [-.745, prH - .09], [-.79, prH - .22], [-.79, .34], ...ar(0, 0, Rc, 158.5, 181, 6), ...ar(0, 0, Ro, 181, 150, 6), [-.92, .56], [-.92, yd]], stenka = [[-.5, .7], [-.5, py0], [-.58, py0 - .03], [-.625, py0 - .13], [-.625, .59], ...ar(0, 0, Rc, 133, 126, 3)];
    const prava = [[.5, py0], [.92, py0], [.92, .62], ...ar(0, 0, Ro, 38, -152, 34), ...ar(0, 0, Rc, -152, 54.4, 36), [.5, .7]], horni = [[.5, yd], [.5, vyH], [.92, vyH], [.92, yd]];
    for (const q of [leva, stenka, prava, horni]) rez(blok, q, null, Z, M.rez, M.litina);
    for (let i = 0; i < 9; i++) { const y = 1.22 + i * .125; rez(blok, [[-.92, y], [-.92, y + .05], [-1.14, y + .05], [-1.14, y]], null, Z, M.rez, M.litina); if (y > vyH + .1) rez(blok, [[.92, y], [.92, y + .05], [1.14, y + .05], [1.14, y]], null, Z, M.rez, M.litina); }
    nastav(blok, m => { if (m.isMesh) part(m, 'blok2'); });
    blok.add(part(at(valec(R, R, yd - .7, M.stena, 56, true), 0, (yd + .7) / 2, 0), 'valec')); const cz = valec(Rc, Rc, .84, new T.MeshStandardMaterial({ color: 0x2a343d, metalness: 0, roughness: 1, envMapIntensity: .35, side: T.BackSide }), 96, true); blok.add(part(at(osaZ(cz), 0, 0, -.44), 'skrin')); const zd = new T.Mesh(new T.CircleGeometry(Rc, 50), M.zada); blok.add(part(at(zd, 0, 0, Z + .04), 'skrin'));
    blok.add(part(trubka([[-.71, .42, 0], [-.71, 1.1, 0], [-.71, 1.38, 0], [-.66, 1.54, 0], [-.5, 1.585, 0]], .1, M.kanS, 36, 16), 'prepoust'));
    /* sání s jazýčkem a výfuk */
    const sx0 = -.86, sy0 = -.225; blok.add(part(trubka([[sx0 + .06, sy0 + .02, 0], [-1.15, -.3, 0], [-1.62, -.33, 0]], .17, M.kanS, 24, 18), 'sani2')); for (const q of [[[-.95, -.02], [-1.15, -.095], [-1.62, -.125], [-1.62, -.19], [-1.16, -.165], [-.97, -.09]], [[-.865, -.47], [-1.13, -.5], [-1.62, -.535], [-1.62, -.47], [-1.15, -.435], [-.9, -.39]]]) rez(blok, q, null, -.05, M.modr, M.tmava);
    const karb = part(at(osaX(valec(.3, .3, .3, M.hlinik, 30)), -1.36, -.32, -.32), 'karb'); blok.add(karb); blok.add(part(at(valec(.14, .14, .5, M.hlinik), -1.36, .1, -.3), 'karb'));
    const jaz = new T.Group(); jaz.position.set(-.86, -.06, 0); const jp = part(ext(sh([[-.012, 0], [.012, 0], [.012, -.33], [-.012, -.33]]), -.32, .01, M.oranz, M.oranz), 'jazycek'); jaz.add(jp); G.add(jaz);
    const VP = [[.5, 1.65], [.8, 1.65], [1.05, 1.62], [1.6, 1.5]]; blok.add(part(trubka([[.5, 1.65, 0], [.8, 1.65, 0], [1.05, 1.62, 0], [1.3, 1.57, 0], [1.68, 1.5, 0]], .19, M.kanV, 30, 18), 'vyfuk')); for (const q of [[[.92, vyH], [.92, vyH + .06], [1.08, vyH + .04], [1.7, 1.77], [1.7, 1.7], [1.07, vyH - .025]], [[.92, py0], [1.06, py0 - .02], [1.7, 1.3], [1.7, 1.23], [1.05, py0 - .085], [.92, py0 - .06]]]) rez(blok, q, null, -.05, M.cerven, M.tmava);
    /* hlava s kopulí */
    const kop = []; for (let i = 0; i <= 16; i++) { const x = -.5 + i / 16; kop.push([x, yd + dm * Math.sqrt(Math.max(0, 1 - Math.pow(x / .5, 2)))]); } rez(hl, [[-.92, yd], ...kop, [.92, yd], [.92, yd + .12], [.62, yd + .42], [.2, yd + .5], [-.2, yd + .5], [-.62, yd + .42], [-.92, yd + .12]], null, Z, M.rezH, M.litina);
    for (let i = 0; i < 4; i++) { const y = yd + .1 + i * .13, x0 = [.9, .84, .7, .55][i], x1 = [1.14, 1.1, 1, .86][i]; for (const k of [1, -1]) rez(hl, [[x0 * k, y], [x1 * k, y], [x1 * k, y + .05], [x0 * k, y + .05]], null, Z, M.rezH, M.litina); } nastav(hl, m => { if (m.isMesh) part(m, 'hlava'); });
    const top = yd + dm, sv = new T.Group(); sv.position.y = top; G.add(sv); sv.add(part(soustr([[0, -.02], [.018, -.02], [.018, .05], [.05, .05], [.055, .26], [.095, .27], [.095, .36], [.06, .37], [.055, .41]], M.ocel), 'svicka'), part(soustr([[0, .41], [.05, .41], [.042, .62], [.03, .64], [0, .64]], M.kera), 'svicka'), part(at(valec(.055, .05, .18, M.guma), 0, .7, 0), 'svicka'), part(trubka([[.04, .05, 0], [.045, -.045, 0], [0, -.055, 0]], .012, M.ocel, 14, 6), 'svicka'), part(trubka([[0, .76, 0], [0, .95, -.05], [.12, 1.06, -.3], [.14, 1.08, -.8]], .035, M.cerven, 24, 8), 'svicka'));
    const pi = pist(R, h, .46); G.add(pi); const oj = ojnice(L); G.add(oj); const kl = klika(r, {}); G.add(kl); const se = part(at(osaZ(valec(.8, .8, .16, M.tmava, 60)), 0, 0, Z - .3), 'setrvacnik'); G.add(se);
    const N = 162, pl = new Plyn(N, .029), q = rnd(11), K = []; G.add(pl.m);
    for (let i = 0; i < N; i++) { let a, b, u, v; do { a = q() * 2 - 1; b = -q(); } while (a * a + b * b > .82); do { u = q() * 2 - 1; v = q(); } while (0); K.push({ g3: i % 3, a, b, c: q(), u, v, w3: q(), k1: (i * .618034) % 1, k2: (i * .382) % 1, k3: (i * .7548) % 1, pal: i % 12 < 3, olej: i % 12 === 5, s: .8 + q() * .5, f: q() * PI2, g: q() * PI2, w: 1 + q() * 1.5 }); }
    const za = zare(), zb = zare(); G.add(za, zb); const sve = new T.PointLight(0xffa040, 0, 3.2, 1.6); G.add(sve); const jk = jiskra(); G.add(jk);
    const strop = x => yd + dm * Math.sqrt(Math.max(0, 1 - Math.pow(x / R, 2)));
    const PRE = [[-.71, .4], [-.71, .8], [-.71, 1.32], [-.6, 1.6]];
    function uprav(dt) {
      S.t += dt; const f = mod(S.fi, 360), th = S.fi, py = pistY(f, r, L), kor = py + h, b = S.bez; pi.position.y = kor; kl.rotation.z = se.rotation.z = -th * D; const px = r * Math.sin(th * D), pyk = r * Math.cos(th * D); oj.position.set(px, pyk, 0); oj.rotation.z = Math.asin(px / L);
      const saje = ss(195, 225, f) * (1 - ss(335, 356, f)); jaz.rotation.z = saje * .75; const jede = !(b.jiskra || b.palivo), fz = f > 180 ? f - 360 : f, tF = fz + 8, zari = jede && fz > -8 && fz < 170 ? Math.exp(-Math.max(0, tF - 22) / 34) * ss(0, 13, tF) : 0;
      sve.intensity = zari * 17; sve.position.set(0, (kor + top) / 2 + .05, .16); const cy = (kor + top) / 2, ve = Math.max(.26, top - kor); za.visible = zb.visible = zari > .01; za.position.set(0, cy, .05); za.scale.set(1.2, ve * 1.5 + .1, 1); za.material.opacity = Math.min(1, zari * .8); zb.position.set(0, top - .06, .06); zb.scale.setScalar(.4 + zari * .4); zb.material.opacity = Math.min(1, zari * .9);
      const jv = !b.jiskra && (S.jis > 0 || (fz > -14 && fz < -2)); jk.visible = jv; if (S.jis > 0) S.jis -= dt; if (jv) { const p = jk.geometry.attributes.position; for (let i = 0; i < 14; i++) p.setXYZ(i, (Math.random() - .5) * .05 * (i % 13 ? 1 : 0), top - .02 - .036 * i / 13, .02 + (Math.random() - .5) * .03); p.needsUpdate = true; zb.visible = true; zb.scale.setScalar(.34); zb.position.set(0, top - .04, .06); zb.material.opacity = 1; }
      const vz = barva('vz', 0x63bdf7), be2 = barva('be', 0x7ddf3e), ol = barva('ol', 0xe8a22a), oh = barva('oh', 0xfff0a0), oo = barva('oo', 0xff7a18), sp = barva('sp', 0xa3a7ac), tmp = barva('tmp', 0), spodek = kor - .24;
      for (let i = 0; i < N; i++) {
        const c = K[i], ps = mod(S.fi + 360 * c.g3, 1080), t1 = 208 + 138 * c.k1, t2 = 474 + 104 * c.k2, t3 = 814 + 116 * c.k3; let x = 0, y = 0, z = -.03, s = c.s, teplo = 1;
        if (c.pal) s *= .95; if (c.olej) s *= .7; tmp.copy(c.olej ? ol : c.pal ? be2 : vz); if ((c.pal || c.olej) && b.palivo) s = 0;
        /* domovské místo ve skříni a ve válci */
        const hx = c.u * .78, mx = Math.sqrt(Math.max(0, .64 - hx * hx)), hor = Math.abs(hx) < .42 ? Math.max(.35, spodek) : mx, hy = -mx + c.v * (hor + mx), hz = -.06 - .74 * c.w3; let cx = c.a * (R - .05), cz2 = c.b * (R - .05) - .035, st = strop(cx), cy2 = kor + .045 + c.c * Math.max(.012, st - kor - .085);
        const J = (a, d) => { const j = .016 * d; x += Math.sin(S.t * c.w * 5 * d + c.f) * j; y += Math.sin(S.t * c.w * 4.3 * d + c.g) * j * .7; };
        if (ps < t1) { const k = (ps - (t1 - 64)) / 64; if (k <= 0) s = 0; else { x = mix(-1.62, sx0 - .02, k); y = mix(-.33, sy0, k) + (c.c - .5) * .22; z = -.03 - c.w3 * .12; s *= ss(0, .15, k); } }
        else if (ps < t2) { const k = ss(0, 60, ps - t1); x = mix(sx0, hx, k); y = mix(sy0 + (c.c - .5) * .22, hy, k); z = mix(-.05, hz, k); J(0, 1); const e = ss(-46, 0, ps - t2); if (e > 0) { x = mix(x, -.71 + (c.c - .5) * .1, e); y = mix(y, .42, e); z = mix(z, -.03, e); } }
        else if (ps < t2 + 34) { const k = (ps - t2) / 34, e = bez(PRE, k); x = e[0] + (c.c - .5) * .1 * (1 - k); y = e[1]; z = -.03 - c.w3 * .05; }
        else { const k = ss(0, 52, ps - t2 - 34), kx = -.46, ky = 1.58; if (k < 1) { const u = 1 - k; x = u * u * kx + 2 * u * k * (-.3) + k * k * cx; y = u * u * Math.max(ky, kor + .04) + 2 * u * k * (top - .12) + k * k * cy2; z = mix(-.04, cz2, k); } else { x = cx; y = cy2; z = cz2; }
          const tp = ps - 712; teplo = tp < 0 ? 1 + 1.3 * ss(620, 716, ps) : jede ? 3.4 - 1.8 * ss(60, 230, tp) : 1.4; J(0, teplo);
          if (jede && tp > 0) { const fb = 3 + 26 * Math.hypot(x, y - top, z); if (tp > fb) { const k2 = tp - fb; tmp.copy(oh).lerp(oo, ss(0, 40, k2)).lerp(sp, ss(56, 120, k2)); s *= 1 + .35 * ss(0, 12, k2) - .1 * ss(70, 150, k2); if (c.pal || c.olej) s *= 1.3; } }
          if (ps > t3 - 34) { const e = ss(-34, 0, ps - t3); if (ps < t3) { x = mix(x, .47, e); y = mix(y, Math.max(kor + .05, 1.52 + c.c * .26), e); } else { const g = (ps - t3) / 60; if (g > 1) s = 0; else { const v = bez(VP, Math.min(1, g)); x = v[0]; y = v[1] + (c.c - .5) * .24; z = -.03 - c.w3 * .12; s *= 1 - ss(.78, 1, g); } } }
        }
        pl.set(i, x, y, Math.min(-.02, z), s, tmp);
      }
      pl.hotovo();
      const e = 8, vc = 1 / (e - 1), v0 = 1 + vc, v = (r + L - py) / (2 * r) + vc; let tl, te; if (f > 180) { const v1 = Math.min(v0 * .62, v); tl = f < 268 ? 1.1 : Math.pow(v0 * .62 / v1, 1.33); te = f < 268 ? 60 : 335 * Math.pow(v0 * .62 / v1, .35) - 273; } else if (jede) { tl = 1 + 38 * Math.pow(vc / v, 1.28); te = 2350 * Math.pow(vc / v, .3) - 273; if (f > 100) { tl = 1.2; te = Math.max(380, te * .75); } } else { tl = 1; te = 60; }
      S.tlak = tl; S.teplota = te; S.kor = kor; S.doba = f > 180 ? 0 : 1; S.hori = zari; S.saje = saje; S.prep = kor < prH - .02; S.vyf = kor < vyH - .02;
    }
    const RT = [blok, hl], rtg = v => { S.rtg = v; RT.forEach(g => nastav(g, m => { if (!m.isMesh && !m.isLineLoop) return; if (!m.userData.mat0) { m.userData.mat0 = m.material; m.userData.matX = Array.isArray(m.material) ? m.material.map(pru) : pru(m.material); } m.material = v ? m.userData.matX : m.userData.mat0; })); };
    const poz = { pist: () => V3(-.3, S.kor - .3, .02), krouzky: () => V3(.47, S.kor - .14, .02), ojnice: () => V3(oj.position.x * .5, (oj.position.y + pi.position.y - h) / 2, .1), klika: () => V3(-.33 * Math.sin(S.fi * D), -.33 * Math.cos(S.fi * D), -.1), svicka: () => V3(.02, top + .5, .05), prepoust: () => V3(-.71, 1.05, 0), sani2: () => V3(-1.3, -.33, 0), vyfuk: () => V3(1.3, 1.57, 0), skrin: () => V3(.6, -.3, -.3), blok2: () => V3(-1.05, 2.06, 0), jazycek: () => V3(-.86 + .15 * S.saje, -.2, 0), valec: () => V3(.47, 2.12, -.1), hlava: () => V3(.75, yd + .3, 0), setrvacnik: () => V3(.7, -.3, Z - .3) };
    uprav(0);
    return { G, S, uprav, poz, rtg, box: [-1.62, 1.7, -1, 3.5, -.5, .3], cam: [0, 4], lim: [-62, 62, -14, 40], per: 360, klika: { c: V3(0, 0, .2), r: 1 } };
  }

  /* písmeno na destičce */
  function cedule(t, barvaP, v, tl) { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.font = `800 ${tl || 74}px Figtree, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = barvaP || '#fff'; g.fillText(t, 48, 52); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(v || .4, v || .4), new T.MeshBasicMaterial({ map: x, transparent: true, depthWrite: false })); m.renderOrder = 4; return m; }
  const vysec = (r1, r2, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D; o.push([r2 * Math.cos(a), r2 * Math.sin(a)]); } for (let i = n; i >= 0; i--) { const a = (a0 + (a1 - a0) * i / n) * D; o.push([r1 * Math.cos(a), r1 * Math.sin(a)]); } return o; };

  /* ===================== 3) elektromotor ===================== */
  function elektro() {
    const G = new T.Group(), S = { th: 90, om: 0, al: 90, I: 0, mod: 'ruka', f: 0, ff: 0, t: 0, gen: 0, bez: {} }, z0 = -.62, z1 = 0, ro = 1.5, UH = { A: 90, B: 210, C: 330 };
    /* plášť s žebry a stator */
    const pl = sh(kruh(0, 0, 1.72, 72)); pl.holes.push(dira(kruh(0, 0, ro, 60))); G.add(part(ext(pl, z0 - .16, -.02, M.hlinik, null, .02), 'plast')); for (let i = 0; i < 36; i++) { const b = box(.13, .05, .56, M.hlinik); b.rotation.z = i * 10 * D; at(b, 1.77 * Math.cos(i * 10 * D), 1.77 * Math.sin(i * 10 * D), z0 / 2 - .06); G.add(part(b, 'plast')); }
    const zad = new T.Mesh(new T.CircleGeometry(ro, 60), M.zada); G.add(part(at(zad, 0, 0, z0 - .12), 'plast')); const jho = sh(kruh(0, 0, ro, 72)); jho.holes.push(dira(kruh(0, 0, 1.3, 60))); G.add(part(ext(jho, z0, z1, M.tmava, M.litina), 'stator'));
    const zuby = []; for (let i = 0; i < 6; i++) {
      const a = 90 + i * 60, fz = ['A', 'C', 'B'][i % 3], sg = i % 2 ? -1 : 1, g = new T.Group(); g.rotation.z = a * D; G.add(g);
      const mt = new T.MeshStandardMaterial({ color: 0x9aa5af, metalness: .75, roughness: .45, emissive: 0x000000 }), t = ext(sh([[1.32, -.17], [1.13, -.17], ...vysec(1, 1.09, -22, 22, 8).slice(9).map(q => q).reverse().slice(0, 0), [1.09 * Math.cos(21 * D), -1.09 * Math.sin(21 * D)], ...vysec(1, 1, -21, 21, 10).slice(0, 11), [1.09 * Math.cos(21 * D), 1.09 * Math.sin(21 * D)], [1.13, .17], [1.32, .17]]), z0, z1, mt); g.add(part(t, 'stator'));
      const cu = new T.MeshStandardMaterial({ color: 0xd9803f, metalness: .9, roughness: .36, emissive: 0x000000 }); for (let k = 0; k < 6; k++) for (let v = 0; v < 2; v++) { const w = .215 + v * .05, d = Math.abs(z0) / 2 + .05 + v * .05, x = 1.155 + k * .032, P = []; for (let q = 0; q < 28; q++) { const b = q / 28 * PI2, c = Math.cos(b), s2 = Math.sin(b), e = .32; P.push(V3(x, w * Math.sign(c) * Math.pow(Math.abs(c), e), z0 / 2 + d * Math.sign(s2) * Math.pow(Math.abs(s2), e))); } g.add(part(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P, true), 44, .0175, 6, true), cu), 'civka')); }
      const l = cedule(fz, '#ffffff', .3); at(l, 1.41 * Math.cos(a * D), 1.41 * Math.sin(a * D), .03); G.add(l); zuby.push({ a, fz, sg, mt, cu });
    }
    /* rotor s magnety */
    const rt = new T.Group(); G.add(rt); const cerv = new T.MeshStandardMaterial({ color: 0xe23b2e, metalness: .1, roughness: .4 }), modr = new T.MeshStandardMaterial({ color: 0x2b78e0, metalness: .1, roughness: .4 });
    rt.add(part(ext(sh(vysec(.6, .94, -84, 84, 28)), z0 + .02, .02, cerv, null, .02), 'magnet'), part(ext(sh(vysec(.6, .94, 96, 264, 28)), z0 + .02, .02, modr, null, .02), 'magnet')); const jd = sh(kruh(0, 0, .6, 48)); for (let i = 0; i < 6; i++) jd.holes.push(dira(kruh(.38 * Math.cos(i * 60 * D), .38 * Math.sin(i * 60 * D), .085, 16))); rt.add(part(ext(jd, z0 + .03, .0, M.tmava, null, .015), 'rotor')); const hr = part(at(osaZ(valec(.16, .16, 1.2, M.tmava)), 0, 0, -.28), 'hridel'); rt.add(hr); rt.add(part(at(box(.07, .08, .2, M.nit), 0, .15, .23), 'hridel'));
    const n1 = cedule('N', '#fff', .36), n2 = cedule('S', '#fff', .36); at(n1, .77, 0, .045); at(n2, -.77, 0, .045); n1.rotation.z = -90 * D; n2.rotation.z = 90 * D; rt.add(n1, n2);
    /* šipka pole */
    const sip = new T.Group(); G.add(sip); const sm = new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .9, depthTest: false }); const sp2 = new T.Mesh(new T.ShapeGeometry(sh([[-.42, -.035], [.26, -.035], [.26, -.12], [.48, 0], [.26, .12], [.26, .035], [-.42, .035]])), sm); sp2.renderOrder = 7; sip.add(at(sp2, 0, 0, .12)); sip.visible = false; S.sipka = false;
    const cC = barva('cC', 0xf01e10), cM = barva('cM', 0x0f5cff), cG = barva('cG', 0x4be36a), nul = barva('nul', 0);
    function uprav(dt) {
      S.t += dt; if (S.mod === 'auto') { S.ff += cl(S.f - S.ff, -dt * .9, dt * .9); S.al += S.ff * 360 * dt; S.I = Math.abs(S.f) > .01 || Math.abs(S.ff) > .02 ? 1 : 0; }
      if (!S.drzi) { const n = Math.max(1, Math.ceil(dt / .004)), h = dt / n; for (let i = 0; i < n; i++) { let m = -S.om * (S.mod === 'gen' ? .35 : S.mod === 'auto' ? 1.1 : 1.5); if (S.I && S.mod !== 'gen') m += 5200 * S.I * Math.sin((S.al - S.th) * D) + (S.mod === 'auto' ? 7 * (S.ff * 360 - S.om) : 0); if (S.mod === 'gen' && S.zatez) m -= S.om * 1.1; S.om += m * h; S.th += S.om * h; } } else { S.th -= S.dfi || 0; S.om = mix(S.om, -(S.dfi || 0) / Math.max(dt, .001), 1 - Math.exp(-dt * 21)); S.dfi = 0; }
      rt.rotation.z = S.th * D; sip.rotation.z = S.al * D; sip.visible = S.sipka && S.I > .05; S.gen = S.mod === 'gen' || S.drzi ? Math.min(1, Math.abs(S.om) / 700) : 0;
      for (const z of zuby) { const k = S.gen ? Math.cos((S.th - z.a) * D) * S.gen : S.I * Math.cos((S.al - z.a) * D); const a = Math.abs(k); if (S.gen) { z.mt.emissive.copy(nul); z.mt.color.setHex(0x9aa5af); z.cu.emissive.copy(cG).multiplyScalar(a * .75); } else { z.mt.color.setHex(0x9aa5af).multiplyScalar(1 - .88 * a); z.mt.emissive.copy(k > 0 ? cM : cC).multiplyScalar(a * 1.05); z.cu.emissive.copy(k > 0 ? cM : cC).multiplyScalar(a * .16); } }
    }
    /* sepnout jednu fázi rukou */
    S.sepni = f => { S.mod = 'ruka'; if (!f) { S.I = 0; return; } let a = UH[f]; S.al = a; S.I = 1; };
    const na = (r, a, z) => () => V3(r * Math.cos(a * D), r * Math.sin(a * D), z || .05), poz = { stator: na(1.4, 118), civka: na(1.24, 30, .15), rotor: () => V3(.3 * Math.cos((S.th + 40) * D), .3 * Math.sin((S.th + 40) * D), .05), magnet: () => V3(.77 * Math.cos((S.th + 45) * D), .77 * Math.sin((S.th + 45) * D), .05), hridel: () => V3(0, 0, .7), plast: na(1.72, -40), A: na(1.24, 90, .2), B: na(1.24, 210, .2), C: na(1.24, 330, .2) };
    uprav(0); return { G, S, uprav, poz, box: [-1.86, 1.86, -1.86, 1.86, -.6, .5], cam: [-16, 10], lim: [-70, 70, -30, 50], klika: { c: V3(0, 0, 0), r: .82 } };
  }

  /* ===================== 4) víc válců ===================== */
  const PORADI = { 1: [0], 2: [0, 360], 3: [0, 480, 240], 4: [0, 540, 180, 360], 6: [0, 480, 240, 600, 120, 360], 8: [0, 450, 270, 180, 90, 540, 360, 630] };   /* o kolik stupňů po prvním válci který zapaluje */
  function rada(o) {
    const n = (o && o.n) || 4, off = PORADI[n], G = new T.Group(), S = { fi: 20, bez: {}, n, dfi: 0 }, V8 = n === 8, m = V8 ? 4 : n, dx = V8 ? .78 : n > 4 ? .6 : .68, R = .245, r = .23, L = .82, h = .17, x0 = -(m - 1) / 2 * dx, sklo = new T.MeshPhysicalMaterial({ color: 0xcfe6f7, metalness: 0, roughness: .08, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false }), cyl = [];
    const hrd = new T.Group(); G.add(hrd); const L2 = (m - 1) * dx + .7; const je = part(at(osaX(valec(.085, .085, L2 + .3, M.ocel)), 0, 0, 0), 'klika'); hrd.add(je);
    for (let i = 0; i < m; i++) { const k = new T.Group(), a0 = V8 ? off[i] + 45 : off[i]; k.position.x = x0 + i * dx; hrd.add(k); const wb = [...kruh(0, r, .1, 11, 0, Math.PI), [-.13, 0], ...kruh(0, 0, .3, 14, 205 * D, 335 * D), [.13, 0]], w = V8 ? .23 : .15; for (const sg of [-1, 1]) { const q = ext(sh(wb), -.035, .035, M.kotouc, null, .01); q.geometry.rotateY(Math.PI / 2); at(q, sg * w, 0, 0); k.add(part(q, 'klika')); } k.add(part(at(osaX(valec(.062, .062, w * 2, M.ocel)), 0, r, 0), 'klika')); k.userData.a = a0; k.rotation.x = 0; cyl.push({ k }); }
    const P = []; for (let i = 0; i < n; i++) {
      const ban = V8 ? (i < 4 ? -45 : 45) : 0, j = V8 ? i % 4 : i, g = new T.Group(); g.position.x = x0 + j * dx + (V8 ? (i < 4 ? -.075 : .075) : 0); g.rotation.x = ban * D; G.add(g); const yd = r + L + h + .02, y0 = L - r - .28;
      const ks = valec(R, R, yd - y0, sklo, 36, true); at(ks, 0, (yd + y0) / 2, 0); ks.renderOrder = 3; g.add(ks); const pr = new T.Mesh(new T.TorusGeometry(R + .005, .012, 8, 40), M.ocel); pr.rotation.x = Math.PI / 2; pr.position.y = yd; g.add(pr); const vk = valec(R + .02, R + .02, .05, new T.MeshStandardMaterial({ color: 0x77838e, metalness: .7, roughness: .45, transparent: true, opacity: .55 }), 36); at(vk, 0, yd + .03, 0); g.add(vk);
      const pi = new T.Group(); pi.add(part(at(valec(R - .012, R - .012, .27, M.hlinik, 40), 0, -.135, 0), 'pist')); for (const y of [-.05, -.09]) { const t = new T.Mesh(new T.TorusGeometry(R - .012, .008, 6, 40), M.nit); t.rotation.x = Math.PI / 2; t.position.y = y; pi.add(t); } g.add(pi);
      const oj = new T.Group(), dr = ext(sh([[-.045, .08], [-.03, L - .06], [.03, L - .06], [.045, .08]]), -.03, .03, M.ocel, null, .008); oj.add(part(dr, 'ojnice')); for (const [y, q, t] of [[0, .1, .1], [L, .07, .1]]) { const c = osaZ(valec(q, q, t, M.ocel, 28)); at(c, 0, y, 0); oj.add(part(c, 'ojnice')); } nastav(oj, z => { if (z.isMesh) z.geometry.rotateY(Math.PI / 2); }); g.add(oj);
      const gm = new T.MeshStandardMaterial({ color: 0x63bdf7, transparent: true, opacity: .5, roughness: .6, emissive: 0x000000, depthWrite: false }), pl = valec(R - .02, R - .02, 1, gm, 32); pl.renderOrder = 2; g.add(pl); const z = zare(); z.scale.setScalar(.8); z.position.y = yd - .1; g.add(z); const lb = cedule(String(i + 1), '#fff', .3); lb.userData.bil = 1; lb.position.y = yd + .27; g.add(lb); P.push({ g, pi, oj, pl, gm, z, yd, off: off[i], ban, lb });
    }
    const sv = part(at(osaX(valec(.5, .5, .12, M.kotouc, 60)), L2 / 2 + .12, 0, 0), 'setrvacnik'), zv = ozub(44, .0235, .05, M.ocel, { okna: 0, d: .46 }); zv.geometry.rotateY(Math.PI / 2); at(zv, L2 / 2 + .12, 0, 0); hrd.add(sv, part(zv, 'setrvacnik')); const re = part(at(osaX(valec(.2, .2, .1, M.cerna, 40)), -L2 / 2 - .12, 0, 0), 'remenice'); hrd.add(re); const zn = box(.13, .05, .05, M.oranz); at(zn, L2 / 2 + .12, .44, 0); hrd.add(zn);
    const cb = [barva('r0', 0x4ab4ff), barva('r1', 0x2f73d8), barva('r2', 0xff8a1e), barva('r3', 0x8d949b)], nul = barva('nul', 0), oe = barva('oe', 0xff5a10);
    function uprav() {
      hrd.rotation.x = S.fi * D; for (const c of cyl) c.k.rotation.x = -c.k.userData.a * D; S.pal = -1; S.doby = [];
      P.forEach((p, i) => { const f = mod(S.fi - p.off, 720), py = pistY(f, r, L), a = f * D; p.pi.position.y = py + h; p.oj.position.set(0, r * Math.cos(a), r * Math.sin(a)); p.oj.rotation.x = -Math.asin(r * Math.sin(a) / L); const kor = py + h, H = Math.max(.02, p.yd - kor); p.pl.scale.y = H; p.pl.position.y = kor + H / 2; const d = Math.floor(f / 180), hor = d === 2 ? Math.exp(-(f - 360) / 70) : 0; p.gm.color.copy(cb[d]); p.gm.opacity = d === 1 ? .45 + .4 * ss(180, 350, f) : d === 2 ? .75 : d === 0 ? .5 : .42; p.gm.emissive.copy(d === 2 ? oe : nul).multiplyScalar(d === 2 ? .35 + hor : 0); p.z.visible = hor > .05; p.z.material.opacity = hor * .9; p.z.scale.setScalar(.55 + hor * .5); if (d === 2) S.pal = i; S.doby[i] = d; });
    }
    const w = L2 / 2 + .25, poz = { klika: () => V3(-dx * .5, -.12, .2), setrvacnik: () => V3(L2 / 2 + .12, -.4, .2), pist: () => { const p = P[0], f = mod(S.fi - p.off, 720); return p.g.localToWorld(V3(0, pistY(f, r, L) + h - .14, R)); }, ojnice: () => { const p = P[P.length > 1 ? 1 : 0], f = mod(S.fi - p.off, 720); return p.g.localToWorld(V3(.05, pistY(f, r, L) * .55, .05)); } }; P.forEach((p, i) => { poz['v' + (i + 1)] = () => p.g.localToWorld(V3(0, p.yd + .27, 0)); });
    uprav(); return { G, S, uprav, poz, box: V8 ? [-w, w, -.5, 1.3, -1.15, 1.15] : [-w, w, -.52, 1.62, -.4, .4], cam: V8 ? [-58, 15] : [-30, 13], lim: [-180, 180, -20, 60], per: 720, bil: P.map(p => p.lb) };
  }

  /* ===================== 5) dvě ozubená kola a závaží ===================== */
  const osy = m => { m.geometry.rotateY(Math.PI / 2); return m; };
  function soukoli(o) {
    const z1 = o.z1 || 12, z2 = o.z2 || 36, G = new T.Group(), S = { th: 0, om: 60, z1, z2, dfi: 0, bez: {} }, m = 3.2 / (z1 + z2), r1 = z1 * m / 2, r2 = z2 * m / 2, x1 = -1.6 + r1, x2 = 1.6 - r2, w = .3;
    const g1 = new T.Group(), g2 = new T.Group(); at(g1, x1, 0, 0); at(g2, x2, 0, 0); G.add(g1, g2); const k1 = part(ozub(z1, m, w, M.vstup, { d: Math.min(.11, r1 * .4) }), 'hnaci'), k2 = part(ozub(z2, m, w, M.vystup, { d: Math.min(.11, r2 * .4) }), 'hnane'); g1.add(k1); g2.add(k2); for (const [g, r] of [[g1, r1], [g2, r2]]) g.add(at(osaZ(valec(Math.min(.105, r * .38), Math.min(.105, r * .38), .8, M.ocel)), 0, 0, -.1)); const ra = Math.max(.12, r1 * .62); const rk = part(at(box(.1, ra + .06, .05, M.cerna), 0, ra / 2, w / 2 + .06), 'knoflik'), kn = part(at(osaZ(valec(.085, .085, .2, M.oranz)), 0, ra, w / 2 + .16), 'knoflik'); g1.add(rk, kn);
    /* buben s lanem a závažím */
    const rb = .26, bub = part(at(osaZ(valec(rb, rb, .34, M.oblo, 30)), 0, 0, w / 2 + .2), 'buben'); g2.add(bub); g2.add(at(osaZ(valec(rb + .06, rb + .06, .04, M.cerna, 30)), 0, 0, w / 2 + .39)); const la = valec(.014, .014, 1, new T.MeshStandardMaterial({ color: 0xe9ddc4, roughness: .9 }), 8); G.add(la); const p = z2 / z1, vh = .26 + .13 * Math.min(4.2, p), zv = new T.Group(); G.add(zv); zv.add(part(at(valec(vh * .5, vh * .62, vh, M.kotouc, 30), 0, -vh / 2 - .06, 0), 'zavazi')); const uch = new T.Mesh(new T.TorusGeometry(.05, .014, 8, 20), M.ocel); zv.add(uch); const cd = cedule(`${Math.round(10 * p)} kg`, '#1b2229', vh * .95, 32); at(cd, 0, -vh / 2 - .06, vh * .6); zv.add(cd);
    const dolu = -Math.max(r1, r2) - .5 - vh; const f2 = Math.PI + PI2 / z2 / 2;
    function uprav(dt) { if (S.drzi) { S.th += S.dfi || 0; S.om = mix(S.om, (S.dfi || 0) / Math.max(dt, .001), .25); S.dfi = 0; } else S.th += S.om * dt; const a = -S.th * D; g1.rotation.z = a; g2.rotation.z = f2 - a * z1 / z2; S.th2 = S.th * z1 / z2; const dr = mod(S.th2 * D * rb, 1.15), k = ss(1.02, 1.15, dr), y = dolu + vh + .1 + mix(dr, 0, k); zv.position.set(x2 + rb, y, w / 2 + .2); const y2 = 0; la.position.set(x2 + rb, (y + y2) / 2 + .03, w / 2 + .2); la.scale.y = y2 - y - .05; }
    uprav(0); return { G, S, uprav, poz: { hnaci: () => V3(x1, -r1 * .4, w / 2), hnane: () => V3(x2 - r2 * .2, r2 * .45, w / 2), zavazi: () => V3(x2 + rb, zv.position.y - .2, .4), buben: () => V3(x2, .1, w / 2 + .4) }, box: [-1.72, 1.72, dolu - .05, Math.max(r1, r2) + .12, -.3, .6], cam: [-14, 9], lim: [-60, 60, -15, 45], klika: { c: V3(x1, 0, .3), r: Math.max(.45, r1 + .1) } };
  }

  /* ===================== 6) převodovka ===================== */
  const PREV = { 1: [11, 40], 2: [17, 34], 3: [22, 29], 4: [26, 25], 5: [29, 22], R: [12, 34] };
  const pomer = g => (g === 'N' || !PREV[g] ? 0 : PREV[g][1] / PREV[g][0]);
  function prevodovka() {
    const G = new T.Group(), S = { g: 'N', th: 0, om: 90, th2: 0, om2: 0, bez: {}, pos: [0, 0, 0], skripe: 0 }, mo = 3.4 / 51, yA = .85, w = .26, X = { 1: -1.95, 2: -1.19, 3: -.4, 4: .36, 5: 1.15, R: 1.91 }, SX = [-1.57, -.02, 1.53], KDE = { 1: [0, -1], 2: [0, 1], 3: [1, -1], 4: [1, 1], 5: [2, -1], R: [2, 1] };
    const hA = new T.Group(), hB = new T.Group(); at(hA, 0, yA, 0); at(hB, 0, -yA, 0); G.add(hA, hB); hA.add(part(at(osaX(valec(.15, .15, 5.1, M.ocel)), -.25, 0, 0), 'vstup')); hB.add(part(at(osaX(valec(.17, .17, 5.2, M.ocel)), .35, 0, 0), 'vystup')); for (const x of [-2.32, 2.32]) for (const y of [yA, -yA]) { const l = new T.Mesh(new T.TorusGeometry(.25, .065, 10, 36), M.tmava); l.rotation.y = Math.PI / 2; G.add(at(l, x, y, 0)); }
    const zl = {}, vol = {}; const mk = c => new T.MeshStandardMaterial({ color: c, metalness: .8, roughness: .36, emissive: 0xff6a10, emissiveIntensity: 0 });
    for (const g of ['1', '2', '3', '4', '5', 'R']) {
      const [a, b] = PREV[g], m1 = mk(0xa9c6de), m2 = mk(0xe0b765), k1 = part(osy(ozub(a, mo, w, m1, { d: .15 })), 'kolo' + g), k2 = part(osy(ozub(b, mo, w, m2, { d: .24 })), 'kolo' + g); k1.position.x = X[g]; hA.add(k1); const q = new T.Group(); at(q, X[g], -yA, 0); q.add(k2); const sm = KDE[g][1], dg = osy(ozub(22, .034, .08, M.ocel, { d: .24, okna: 0 })); dg.position.x = -sm * (w / 2 + .035); q.add(dg); G.add(q); zl[g] = { k1, m1, m2, a, b }; vol[g] = q;
    }
    /* vložené kolo zpátečky */
    const mi = mk(0xc3ccd4), vl = new T.Group(), kv = part(osy(ozub(18, mo, w, mi, { d: .1, okna: 0 })), 'vlozene'); vl.add(kv, at(osaX(valec(.1, .1, .7, M.ocel)), 0, 0, 0)); at(vl, X.R, .589, .965); G.add(vl);
    /* řadicí objímky a vidličky */
    const obj = SX.map((x, i) => { const g = new T.Group(); g.position.set(x, -yA, 0); G.add(g); const jd = part(at(osaX(valec(.33, .33, .2, M.tmava, 30)), 0, 0, 0), 'objimka'); g.add(jd); const po = new T.Group(); g.add(po); const mt = mk(0x5fb0e8); const c = new T.Mesh(new T.LatheGeometry([[.37, -.13], [.52, -.13], [.52, -.05], [.47, -.045], [.47, .045], [.52, .05], [.52, .13], [.37, .13], [.37, -.13]].map(q => new T.Vector2(q[0], q[1])), 44), mt); c.geometry.rotateZ(Math.PI / 2); po.add(part(c, 'objimka')); for (let k = 0; k < 14; k++) { const b = box(.24, .03, .05, M.tmava); const a = k / 14 * PI2; at(b, 0, .365 * Math.cos(a), .365 * Math.sin(a)); b.rotation.x = a; po.add(b); } const vi = new T.Group(); G.add(vi); const tz = new T.Mesh(new T.TorusGeometry(.545, .04, 10, 30, Math.PI), M.oranz); tz.geometry.rotateZ(Math.PI); tz.geometry.rotateY(Math.PI / 2); at(tz, 0, -yA, 0); const ty = at(valec(.04, .04, .95, M.oranz), 0, -yA - 1, 0), ob = at(box(.24, .2, .2, M.oranz), 0, -yA - 1.5, 0); vi.add(part(tz, 'vidlicka'), part(ty, 'vidlicka'), part(ob, 'vidlicka')); vi.position.x = x; G.add(at(osaX(valec(.05, .05, 4.9, M.ocel)), 0, -yA - 1.5, (i - 1) * .0)); return { g, po, vi, x, mt }; });
    function uprav(dt) {
      S.th += S.om * dt; const k = 1 - Math.exp(-dt * 11), ji = S.g !== 'N' ? KDE[S.g] : null, w1 = S.om; for (let i = 0; i < 3; i++) { const c = ji && ji[0] === i ? ji[1] : 0; S.pos[i] += (c - S.pos[i]) * k; obj[i].po.position.x = S.pos[i] * .17; obj[i].vi.position.x = obj[i].x + S.pos[i] * .17; }
      const za = ji && Math.abs(S.pos[ji[0]] - ji[1]) < .12, c = za ? w1 * PREV[S.g][0] / PREV[S.g][1] * (S.g === 'R' ? 1 : -1) : null; if (c != null) S.om2 += (c - S.om2) * (1 - Math.exp(-dt * 14)); else S.om2 *= Math.exp(-dt * .9); S.th2 += S.om2 * dt; S.zaber = za ? S.g : 'N';
      hA.rotation.x = S.th * D; hB.rotation.x = S.th2 * D; for (const g in zl) { const z = zl[g], t = -S.th * D * z.a / z.b; vol[g].rotation.x = g === 'R' ? S.th * D * 12 / 34 : t + Math.PI + Math.PI / z.b; const e = S.zaber === g ? .5 : 0; z.m1.emissiveIntensity = mix(z.m1.emissiveIntensity, e, k); z.m2.emissiveIntensity = mix(z.m2.emissiveIntensity, e, k); z.t = mix(z.t == null ? 1 : z.t, ji && S.g !== g ? .42 : 1, k); z.m1.color.setHex(0xa9c6de).multiplyScalar(z.t); z.m2.color.setHex(0xe0b765).multiplyScalar(z.t); } vl.rotation.x = -S.th * D * 12 / 18 + .1; mi.emissiveIntensity = mix(mi.emissiveIntensity, S.zaber === 'R' ? .5 : 0, k); obj.forEach((o, i) => { o.g.rotation.x = S.th2 * D; o.mt.emissiveIntensity = mix(o.mt.emissiveIntensity, za && ji[0] === i ? .5 : 0, k); });
    }
    const poz = { vstup: () => V3(-2.5, yA, .15), vystup: () => V3(2.6, -yA, .17), objimka: () => V3(SX[0] + S.pos[0] * .17, -yA - .1, .52), vidlicka: () => V3(SX[1] + S.pos[1] * .17, -yA - 1.1, 0), vlozene: () => V3(X.R, .75, 1.45), kolo: () => V3(X[1], -yA + .7, .95) }; for (const g in PREV) poz['kolo' + g] = () => V3(X[g], yA + PREV[g][0] * mo / 2 * .7, PREV[g][0] * mo / 2 * .7);
    uprav(0); return { G, S, uprav, poz, box: [-2.85, 2.95, -2.5, 1.95, -.9, .9], cam: [-24, 14], lim: [-180, 180, -20, 70] };
  }

  /* ===================== 7) spojka ===================== */
  function spojka() {
    const G = new T.Group(), S = { p: 0, om: 220, om2: 220, th: 0, th2: 0, cil: 220, bez: {}, teplo: 0, J: 1, brzda: 0 }, mot = new T.Group(), prv = new T.Group(); G.add(mot, prv);
    mot.add(part(at(osaX(valec(.2, .2, .9, M.ocel)), -1.25, 0, 0), 'klika')); mot.add(part(at(osaX(valec(1.22, 1.22, .26, M.kotouc, 64)), -.72, 0, 0), 'setrvacnik')); mot.add(part(at(osy(ozub(72, .0345, .14, M.ocel, { okna: 0, d: 1.18 })), -.78, 0, 0), 'setrvacnik')); for (let i = 0; i < 6; i++) { const a = i / 6 * PI2, b = part(at(osaX(valec(.055, .055, .1, M.nit, 6)), -.88, .42 * Math.cos(a), .42 * Math.sin(a)), 'setrvacnik'); mot.add(b); } mot.add(at(box(.3, .1, .08, M.oranz), -.72, 1.2, 0));
    const lam = new T.Group(); G.add(lam); const ml = new T.MeshStandardMaterial({ color: 0x9c6b45, metalness: .05, roughness: .85, emissive: 0xff4a08, emissiveIntensity: 0 }), dk = (r1, r2, x0, x1, m) => { const q = sh(kruh(0, 0, r2, 64)); q.holes.push(dira(kruh(0, 0, r1, 48))); const e = ext(q, x0, x1, m, null, .008); e.geometry.rotateY(Math.PI / 2); return e; };
    lam.add(part(dk(.68, 1.12, -.07, .07, ml), 'lamela')); lam.add(at(box(.1, .09, .1, M.oranz), 0, 1.1, 0)); const st = dk(.17, .7, -.018, .018, M.ocel); lam.add(part(st, 'lamela')); for (let i = 0; i < 4; i++) { const a = i / 4 * PI2 + .4, pr = pruzina(.06, .016, 6, M.oranz); pr.scale.y = .3; pr.geometry.translate(0, -.5, 0); const h = new T.Group(); at(h, 0, .44 * Math.cos(a), .44 * Math.sin(a)); h.rotation.x = a; const h2 = new T.Group(); h2.rotation.x = Math.PI / 2; h2.add(pr); h.add(h2); lam.add(part(h, 'lamela')); } for (let i = 0; i < 12; i++) { const a = i / 12 * PI2; for (const x of [-.076, .076]) lam.add(at(osaX(valec(.022, .022, .012, M.mosaz, 10)), x, .89 * Math.cos(a), .89 * Math.sin(a))); } lam.add(part(at(osaX(valec(.24, .24, .2, M.tmava, 30)), .02, 0, 0), 'lamela'));
    const pt = new T.Group(); G.add(pt); pt.add(part(dk(.62, 1.14, -.07, .07, M.vystup), 'pritlacny')); const pz = []; for (let i = 0; i < 16; i++) { const a = i / 16 * PI2, h = new T.Group(); h.rotation.x = a; const f = box(.025, .56, .13, M.vstup); f.position.set(0, .62, 0); const f0 = new T.Group(); f0.position.set(.16, .92, 0); f.position.set(0, -.3, 0); f0.add(f); h.add(f0); mot.add(part(h, 'pruzina2')); pz.push(f0); }
    const kos = new T.MeshPhysicalMaterial({ color: 0xbcd4e6, transparent: true, opacity: .18, roughness: .2, side: T.DoubleSide, depthWrite: false }), ko = new T.Mesh(new T.LatheGeometry([[1.24, -.6], [1.24, .22], [1.02, .38], [.86, .4]].map(q => new T.Vector2(q[0], q[1])), 60), kos); ko.geometry.rotateZ(-Math.PI / 2); mot.add(ko);
    const lo = new T.Group(); G.add(lo); lo.add(part(at(osaX(valec(.36, .36, .16, M.tmava, 40)), 0, 0, 0), 'lozisko')); lo.add(part(at(osaX(valec(.26, .26, .3, M.oranz, 40)), .2, 0, 0), 'lozisko')); const vi = part(at(box(.1, 1.5, .14, M.oranz), .32, -.95, 0), 'vidlicka'); lo.add(vi); prv.add(part(at(osaX(valec(.13, .13, 2.5, M.ocel)), .95, 0, 0), 'vstup')); prv.add(at(osaX(valec(.42, .42, .08, M.tmava, 40)), 2.1, 0, 0)); prv.add(at(box(.12, .1, .08, M.oranz), 2.1, .4, 0));
    function uprav(dt) {
      const sv = S.sv = 1 - ss(.32, .72, S.p), d = S.om - S.om2;
      if (S.tez) {   /* rozjezd s celým autem: motor má jen omezenou sílu, spojka unese podle přítlaku */
        for (let i = 0; i < 8; i++) { const h = dt / 8, tm = cl((S.cil - S.om) * 3.2, 0, 420) * cl((S.om - 60) / 90, 0, 1), q = S.om - S.om2, z = Math.sign(q) * Math.min(sv * sv * 900, Math.abs(q) / (h * 1.5 + 1e-9)); S.om += (tm - z) * h; S.om2 += z / 2 * h; } if (Math.abs(d) > 3) S.teplo = Math.min(1, S.teplo + Math.abs(d) * sv * dt * .003);
      } else { S.om += (S.cil - S.om) * (1 - Math.exp(-dt * 2.4)); const mx = sv * 900 * dt / S.J; if (sv > .97 && Math.abs(d) < 14) { S.om2 = S.om; } else { const z = Math.sign(d) * Math.min(Math.abs(d), mx); S.om2 += z; S.om -= z * .12; S.teplo = Math.min(1, S.teplo + Math.abs(d) * sv * dt * .0022); } } S.om2 *= Math.exp(-dt * (sv < .05 ? .7 + S.brzda * 5 : 0)); S.teplo *= Math.exp(-dt * .5);
      S.th += S.om * dt; S.th2 += S.om2 * dt; mot.rotation.x = S.th * D; prv.rotation.x = S.th2 * D; const g = S.p * .3; lam.position.x = -.515 + g * .5; lam.rotation.x = S.th2 * D; pt.position.x = -.37 + g; pt.rotation.x = S.th * D; ml.emissiveIntensity = S.teplo * 1.3; lo.position.x = .62 - S.p * .24; pz.forEach(f => { f.rotation.z = -.5 + S.p * .5; f.position.x = -.16 + g * .8; });
    }
    uprav(0); return { G, S, uprav, poz: { setrvacnik: () => V3(-.72, .95, .8), lamela: () => V3(lam.position.x, -.7, .75), pritlacny: () => V3(pt.position.x, .3, 1.1), lozisko: () => V3(lo.position.x + .1, .05, .35), vstup: () => V3(1.7, 0, .14), klika: () => V3(-1.5, 0, .2), pruzina2: () => V3(0, .6, .45), vidlicka: () => V3(lo.position.x + .32, -1.3, .05) }, box: [-1.75, 2.2, -1.6, 1.3, -.6, 1], cam: [-20, 9], lim: [-85, 85, -20, 50] };
  }

  /* ===================== 8) kuželová kola, diferenciál a cesta síly autem ===================== */
  function kuzel(z, r, w, ga, mat, d) {      /* osa Z, velký konec v z = 0 */
    const n = z * 6, pos = [], h = PI2 * r / z * .24, sg = Math.sin(ga), cg = Math.cos(ga), R = (k, t) => { const q = k % 6, e = q < 1 || q > 4 ? -h * 1.1 : q === 1 || q === 4 ? h * .2 : h; const s = 1 - w * t * sg / r; return [(r + e * cg) * s, w * t * cg + (e * sg) * s * -1]; }, P = (k, t) => { const [a, b] = R(k, t), f = (k + .5) / n * PI2; return [a * Math.cos(f), a * Math.sin(f), b]; }, tri = (a, b, c) => pos.push(...a, ...b, ...c);
    for (let k = 0; k < n; k++) { const a = P(k, 0), b = P(k + 1, 0), c = P(k, 1), e = P(k + 1, 1), z0 = [0, 0, a[2]], z1 = [0, 0, c[2]]; tri(a, b, c); tri(b, e, c); tri(b, a, z0); tri(c, e, z1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return new T.Mesh(g, mat);
  }
  function kolo(r, w) { const g = new T.Group(), gu = new T.Mesh(new T.LatheGeometry([[r * .64, -w / 2], [r * .93, -w / 2], [r, -w * .32], [r, w * .32], [r * .93, w / 2], [r * .64, w / 2]].map(q => new T.Vector2(q[0], q[1])), 48), M.guma); g.add(gu); const ra = valec(r * .65, r * .65, w * .86, M.kotouc, 40); g.add(ra); for (let i = 0; i < 5; i++) { const a = i / 5 * PI2, b = box(r * .5, w * .96, r * .13, M.hlinik); at(b, r * .36 * Math.cos(a), 0, r * .36 * Math.sin(a)); b.rotation.y = -a; g.add(b); } g.add(valec(r * .16, r * .16, w * 1.05, M.tmava, 24)); const zn = box(r * .12, w * 1.02, r * .2, M.oranz); at(zn, 0, 0, r * .84); g.add(zn); nastav(g, m => { if (m.isMesh) m.geometry.rotateZ(Math.PI / 2); if (m.isMesh && (m.position.x || m.position.z)) { const p = m.position; m.position.set(-p.y, p.x, p.z); if (m.rotation.y) { m.rotation.x = -m.rotation.y; m.rotation.y = 0; m.geometry.rotateZ(-Math.PI / 2); m.geometry.rotateY(0); } } }); return g; }
  function diferencial() {
    const G = new T.Group(), S = { om: 110, d: 0, th: 0, tL: 0, tP: 0, tS: 0, bez: {} }, kl = new T.Group(); G.add(kl); const rk = 1.02, g1 = Math.atan(12 / 40), tal = kuzel(40, rk, .3, Math.PI / 2 - g1, M.vystup); tal.rotation.y = -Math.PI / 2; tal.position.x = .62; kl.add(part(tal, 'talir')); const pa = new T.Group(); G.add(pa); const pas = kuzel(12, rk * 12 / 40, .3, g1, M.vstup); part(pas, 'pastorek'); pas.rotation.y = Math.PI; pa.add(pas); pa.add(part(at(osaZ(valec(.12, .12, 1.5, M.ocel)), 0, 0, .7), 'pastorek')); at(pa, .62 - rk * 12 / 40 - .02, 0, rk + .02);
    for (const y of [1, -1]) { const b = part(at(box(1.05, .1, .34, M.modr), .08, y * .62, 0), 'klec'); kl.add(b); } kl.add(part(at(box(.09, 1.3, .34, M.modr), -.44, 0, 0), 'klec')); kl.add(part(at(valec(.055, .055, 1.3, M.ocel), .06, 0, 0), 'klec'));
    const sat = []; for (const y of [1, -1]) { const h = new T.Group(); at(h, .06, y * .5, 0); const c = kuzel(12, .27, .2, Math.PI / 4, M.oranz); c.rotation.x = y > 0 ? Math.PI / 2 : -Math.PI / 2; h.add(part(c, 'satelit')); kl.add(h); sat.push(h); }
    const pol = [-1, 1].map(s => { const g = new T.Group(); G.add(g); const c = kuzel(12, .27, .2, Math.PI / 4, M.ocel); c.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; c.position.x = .06 + s * .27; g.add(part(c, 'planeta')); g.add(part(at(osaX(valec(.095, .095, 1.3, M.ocel)), .06 + s * .92, 0, 0), 'poloosa')); const k = kolo(.86, .4); k.position.x = .06 + s * 1.68; g.add(k); nastav(k, m => { if (m.isMesh) part(m, 'kolo'); }); return g; });
    const SA = [cedule('1×', '#fff', .55, 44), cedule('1×', '#fff', .55, 44)]; void SA;
    function uprav(dt) { S.th += S.om * dt; const a = 1 - S.d * .42, b = 1 + S.d * .42; S.oL = S.om * a; S.oP = S.om * b; S.tL += S.oL * dt; S.tP += S.oP * dt; S.tS += (S.oP - S.oL) / 2 * dt; kl.rotation.x = S.th * D; pol[0].rotation.x = S.tL * D; pol[1].rotation.x = S.tP * D; sat[0].rotation.y = S.tS * D; sat[1].rotation.y = -S.tS * D; pa.rotation.z = -S.th * D * 40 / 12; }
    uprav(0); return { G, S, uprav, poz: { talir: () => V3(.62, .7, .7), pastorek: () => V3(pa.position.x, 0, 2.2), satelit: () => V3(.06, .42, .2).applyAxisAngle(V3(1, 0, 0), S.th * D), planeta: () => V3(.33, 0, .15), poloosa: () => V3(-1.2, 0, .1), klec: () => V3(-.44, .3, .17).applyAxisAngle(V3(1, 0, 0), S.th * D), koloL: () => V3(-1.62, .8, .3), koloP: () => V3(1.74, .8, .3) }, box: [-1.85, 1.98, -.95, 1.08, -.8, 1.5], cam: [-20, 34], lim: [-180, 180, -10, 88] };
  }
  /* celé auto: kudy jde síla */
  function auto(o) {
    const typ = (o && o.typ) || 'predni', G = new T.Group(), S = { om: 120, th: 0, t: 0, d: 0, bez: {} }, ry = .34, zP = 1.28, zZ = -1.28, xk = .78, el = typ === 'elektro', M2 = (c, m, r) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
    const bok = [[-2.02, .32], [-2.02, .78], [-1.86, .94], [-1.5, 1.0], [-1.12, 1.42], [.32, 1.46], [.98, 1.03], [1.86, .86], [2.0, .66], [2.0, .32], [1.62, .28]]; for (const a of kruh(1.28, .3, .41, 11, .1, Math.PI - .1)) bok.push(a); bok.push([.8, .24], [-.8, .24]); for (const a of kruh(-1.28, .3, .41, 11, .1, Math.PI - .1)) bok.push(a); bok.push([-1.76, .28]);
    const kar = ext(sh(bok), -.86, .86, new T.MeshPhysicalMaterial({ color: 0x9ed0f5, metalness: 0, roughness: .15, transparent: true, opacity: .13, side: T.DoubleSide, depthWrite: false }), null, .07); kar.geometry.rotateY(-Math.PI / 2); kar.renderOrder = 5; G.add(kar); const hr = new T.LineSegments(new T.EdgesGeometry(kar.geometry, 32), new T.LineBasicMaterial({ color: 0xbfe0f7, transparent: true, opacity: .38 })); G.add(hr);
    const kola = [[-xk, zP], [xk, zP], [-xk, zZ], [xk, zZ]].map(([x, z]) => { const h = new T.Group(); at(h, x, ry, z); G.add(h); const k = kolo(ry, .2); h.add(k); return { h, k, x, z }; }); const os = (x0, x1, z, mt) => { const c = part(at(osaX(valec(.035, .035, Math.abs(x1 - x0), mt || M.ocel, 14)), (x0 + x1) / 2, ry, z), 'poloosa'); G.add(c); return c; };
    const cesty = [], P = (...a) => cesty.push(new T.CatmullRomCurve3(a.map(q => V3(...q)), false, 'catmullrom', .05)), poz = { kola: () => V3(xk, .6, typ === 'zadni' ? zZ : zP) };
    const dif = z => { const d = part(new T.Mesh(new T.SphereGeometry(.15, 24, 18), M.vystup), 'diferencial'); d.scale.set(1, 1, .9); G.add(at(d, typ === 'predni' ? .05 : 0, ry, z)); poz.diferencial = () => V3(0, ry + .12, z); os(-xk, 0, z); os(0, xk, z); };
    if (el) { const ba = part(at(box(1.2, .13, 1.75, M2(0x3aa55c, .2, .5)), 0, .27, 0), 'baterie'); G.add(ba); for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) G.add(part(at(box(.52, .03, .24, M2(0x57c97c, .2, .45)), k ? .29 : -.29, .345, -.72 + i * .29), 'baterie')); const mo = part(at(osaX(valec(.2, .2, .42, M.hlinik, 36)), -.18, ry + .02, zZ + .02), 'motor'); G.add(mo); for (let i = 0; i < 7; i++) G.add(part(at(osaX(valec(.215, .215, .02, M.tmava, 36)), -.34 + i * .055, ry + .02, zZ + .02), 'motor')); G.add(part(at(box(.2, .3, .3, M.vystup), .16, ry + .02, zZ), 'reduktor')); os(-xk, xk, zZ); G.add(part(at(box(.5, .1, .3, M.oranz), 0, .55, zZ + .35), 'menic')); poz.baterie = () => V3(.3, .36, .4); poz.motor = () => V3(-.2, .56, zZ); poz.reduktor = () => V3(.2, .5, zZ); poz.menic = () => V3(0, .6, zZ + .4); P([0, .4, .7], [0, .42, -.6], [0, .56, zZ + .35], [-.18, ry, zZ], [.16, ry, zZ], [xk, ry, zZ]); P([.2, .4, .5], [.1, .42, -.6], [0, .56, zZ + .35], [-.18, ry, zZ], [-xk, ry, zZ]); }
    else {
      const pr = typ === 'predni', mz = pr ? zP + .12 : zP - .1, blk = part(pr ? at(box(.62, .42, .34, M2(0xb0382a, .1, .6)), -.26, .56, mz) : at(box(.36, .42, .72, M2(0xb0382a, .1, .6)), 0, .56, mz), 'motor'); G.add(blk); G.add(part(pr ? at(box(.58, .12, .28, M.hlinik), -.26, .82, mz) : at(box(.3, .12, .68, M.hlinik), 0, .82, mz), 'motor')); poz.motor = () => V3(pr ? -.3 : 0, .9, mz);
      if (pr) { G.add(part(at(osaX(valec(.2, .2, .1, M.oranz, 36)), .11, .5, mz), 'spojka')); G.add(part(at(osaX(valec(.19, .14, .44, M.hlinik, 30)), .39, .5, mz), 'prevodovka')); poz.spojka = () => V3(.11, .7, mz); poz.prevodovka = () => V3(.42, .66, mz); dif(zP - .06); P([-.4, .56, mz], [.11, .5, mz], [.5, .5, mz], [.3, .38, zP], [.05, ry, zP - .06], [xk, ry, zP]); P([-.4, .56, mz], [.11, .5, mz], [.5, .5, mz], [.3, .38, zP], [.05, ry, zP - .06], [-xk, ry, zP]); }
      else { G.add(part(at(osaZ(valec(.2, .2, .1, M.oranz, 36)), 0, .5, mz - .42), 'spojka')); G.add(part(at(osaZ(valec(.19, .13, .55, M.hlinik, 30)), 0, .48, mz - .76), 'prevodovka')); const ka = part(at(osaZ(valec(.045, .045, 1.25, M.ocel, 18)), 0, .42, -.42), 'kardan'); ka.rotation.x = -.07; G.add(ka); poz.spojka = () => V3(0, .72, mz - .42); poz.prevodovka = () => V3(0, .66, mz - .8); poz.kardan = () => V3(0, .45, -.45); dif(zZ); const z4 = typ === 'vsechna'; P([0, .56, mz], [0, .5, mz - .42], [0, .48, mz - .8], [0, .42, -.4], [0, ry, zZ], [xk, ry, zZ]); P([0, .56, mz], [0, .5, mz - .42], [0, .48, mz - .8], [0, .42, -.4], [0, ry, zZ], [-xk, ry, zZ]); if (z4) { os(-xk, xk, zP); G.add(part(at(new T.Mesh(new T.SphereGeometry(.13, 20, 16), M.vystup), .12, ry, zP), 'diferencial')); P([0, .56, mz], [0, .48, mz - .8], [.14, .4, mz - .9], [.12, ry, zP], [xk, ry, zP]); P([0, .56, mz], [0, .48, mz - .8], [.14, .4, mz - .9], [.12, ry, zP], [-xk, ry, zP]); } }
    }
    const nk = 22 * cesty.length, tok = new T.InstancedMesh(new T.SphereGeometry(.03, 8, 6), new T.MeshBasicMaterial({ color: el ? 0x6bff9b : 0xffb02e, depthTest: false, transparent: true, opacity: .95 }), nk), O = new T.Object3D(); tok.renderOrder = 8; tok.frustumCulled = false; G.add(tok);
    function uprav(dt) { S.th += S.om * dt; S.t += dt * Math.abs(S.om) / 120 * .32; kola.forEach(k => { k.k.rotation.x = S.th * D; if (k.z > 0) k.h.rotation.y = -S.d * .45; }); let i = 0; cesty.forEach(c => { for (let k = 0; k < 22; k++) { const u = mod(k / 22 + S.t, 1), p = c.getPointAt(u); O.position.copy(p); O.scale.setScalar(ss(0, .05, u) * (1 - ss(.95, 1, u)) + .001); O.updateMatrix(); tok.setMatrixAt(i++, O.matrix); } }); tok.instanceMatrix.needsUpdate = true; }
    uprav(0); return { G, S, uprav, poz, box: [-.95, .95, 0, 1.42, -2.05, 2.05], cam: [-52, 27], lim: [-180, 180, -5, 88] };
  }

  const STAV = { benzin: o => motor4(Object.assign({ typ: 'b' }, o)), nafta: o => motor4(Object.assign({ typ: 'n' }, o)), dvoutakt: motor2, elektro, rada, soukoli, prevodovka, spojka, diferencial, auto };

  /* ===================== jeviště ===================== */
  function prostredi(R) {
    const P = new T.PMREMGenerator(R), s = new T.Scene(); s.background = new T.Color(0x10171e);
    const pl = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    pl(7, 3, 0, 7, 2, '#ffffff', 7); pl(3, 7, -7, 1, 3, '#d5e8ff', 4); pl(2.4, 6, 7, 2, 2, '#ffe6c8', 4); pl(9, 1.2, 0, -1, 8, '#ffffff', 1.4); pl(12, 6, 0, -7, 0, '#5b6b7a', 1); pl(4, 2, 2, 4, 7, '#ffffff', 3);
    const rt = P.fromScene(s, .035); P.dispose(); return rt.texture;
  }
  class Stage {
    constructor(cv, o) {
      o = o || {}; this.cv = cv; this.o = o; this.fov = 26; this.pad = o.pad || 1.05; this.cb = {}; this.sc = new T.Scene(); this.yaw = 0; this.pitch = 4; this.cy = 0; this.cp = 4; this.zo = 1; this.cz = 1; this.popisky = []; this.t = 0;
      this.R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: !!o.keep, powerPreference: 'high-performance' }); this.R.setPixelRatio(Math.min(o.dpr || 2, window.devicePixelRatio || 1)); this.R.outputColorSpace = T.SRGBColorSpace; this.R.toneMapping = T.ACESFilmicToneMapping; this.R.toneMappingExposure = 1.12;
      this.cam = new T.PerspectiveCamera(this.fov, 1, .1, 80); this.sc.environment = prostredi(this.R); const a = new T.DirectionalLight(0xffffff, 1.7); a.position.set(-3, 6, 7); const b = new T.DirectionalLight(0xbfdcff, .6); b.position.set(5, 1, 4); this.sc.add(a, b, new T.HemisphereLight(0xdfeaf5, 0x2a333c, .55));
      this.size(); if (!o.still) { this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv); this.tah(); this.raf = requestAnimationFrame(t => this.loop(t)); }
    }
    on(k, f) { this.cb[k] = f; return this; }
    size(w, h) { w = w || this.cv.clientWidth || 300; h = h || this.cv.clientHeight || 300; if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.R.setSize(w, h, false); this.okraj(this.ot || 0, this.ob || 0, 1); this.snap = true; }
    okraj(t, b, vzdy) { if (!vzdy && t === this.ot && b === this.ob) return; this.ot = t; this.ob = b; const H = this.hh = Math.max(80, this.h - t - b); this.cam.aspect = this.w / H; if (t || b) this.cam.setViewOffset(this.w, H, 0, -t, this.w, this.h); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); }
    nasad(jm, o) { if (!M) mats(); if (this.S) { this.sc.remove(this.S.G); uklid(this.S.G); } this.S = STAV[jm](o || {}); this.S.jm = jm; this.sc.add(this.S.G); this.yaw = this.S.cam[0]; this.pitch = this.S.cam[1]; this.uz = null; this.zo = this.cz = 1; this.snap = true; this.obrys = null; return this.S; }
    pohled(y, p, z, b) { this.uz = null; this.yaw = y; this.pitch = p == null ? this.pitch : p; this.zo = z || 1; this.obrys = b || null; }
    /* tažení prstem: na klice točí motorem, jinde otáčí pohled; dva prsty přibližují */
    tah() {
      const c = this.cv, P = new Map(); let moved = 0, kl = null, tz = 0, d0 = 0, z0 = 1; c.style.touchAction = 'none';
      const uhel = e => { const k = this.S && this.S.klika; if (!k) return null; const b = c.getBoundingClientRect(), p = k.c.clone().project(this.cam), q = k.c.clone().add(V3(k.r, 0, 0)).project(this.cam), cx = b.left + (p.x + 1) / 2 * b.width, cy = b.top + (1 - p.y) / 2 * b.height, r = Math.abs(q.x - p.x) / 2 * b.width; return { a: Math.atan2(e.clientX - cx, -(e.clientY - cy)) / D, d: Math.hypot(e.clientX - cx, e.clientY - cy) / Math.max(20, r) }; };
      c.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; try { c.setPointerCapture(e.pointerId); } catch (x) { /* nic */ } if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = this.zo; kl = null; if (tz) { tz = 0; this.S.S.drzi = false; } return; } const u = uhel(e); if (u && u.d < 1.15 && !this.o.bezKliky) { kl = u.a; tz = 0; } });
      c.addEventListener('pointermove', e => {
        const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); p[0] = e.clientX; p[1] = e.clientY;
        if (P.size === 2) { const [a, b] = [...P.values()]; this.zo = cl(z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(30, d0), .7, 2.6); return; }
        if (kl != null) { const u = uhel(e), d = mod(u.a - kl + 180, 360) - 180; if (!tz) { if (moved < 5) return; tz = 1; this.S.S.drzi = true; this.S.S.om = 0; if (this.cb.chyt) this.cb.chyt(); } kl = u.a; if (this.S.S.fi != null) this.S.S.fi += d; this.S.S.dfi = (this.S.S.dfi || 0) + d; if (this.cb.toci) this.cb.toci(d); return; }
        if (moved > 5) { const L = this.S ? this.S.lim : [-180, 180, -20, 60]; this.uz = this.uz || { y: this.cy, p: this.cp }; this.uz.y = L[1] - L[0] >= 360 ? this.uz.y - dx * .5 : cl(this.uz.y - dx * .42, L[0], L[1]); this.uz.p = cl(this.uz.p + dy * .3, L[2], L[3]); }
      });
      const up = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (kl != null) { kl = null; if (tz) { tz = 0; this.S.S.drzi = false; if (this.cb.pust) this.cb.pust(); } } if (moved <= 7 && e.type === 'pointerup' && this.cb.tap) { const b = c.getBoundingClientRect(); this.cb.tap(this.trefa((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height)); } };
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', e => { e.preventDefault(); this.zo = cl(this.zo * Math.exp(-e.deltaY * .001), .7, 2.6); }, { passive: false });
    }
    trefa(x, y) { if (!this.S) return ''; const r = new T.Raycaster(); r.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), this.cam); const h = r.intersectObject(this.S.G, true).find(z => z.object.isMesh && z.object.visible && z.object.userData.dil && !(this.S.S.rtg && z.object.userData.matX)); return h ? h.object.userData.dil : ''; }
    loop(ts) { if (this.dead) return; this.raf = requestAnimationFrame(t => this.loop(t)); const dt = Math.min(.05, (ts - (this.last || ts)) / 1000); this.last = ts; if (document.visibilityState === 'hidden' || !this.cv.isConnected || !this.S) return; this.t += dt; if (this.cb.krok) this.cb.krok(dt, this.S.S); this.S.uprav(dt); this.kresli(dt); }
    kresli(dt) {
      const S = this.S, ty = this.uz ? this.uz.y : this.yaw, tp = this.uz ? this.uz.p : this.pitch, k = this.snap ? 1 : 1 - Math.exp(-(dt || .016) * (this.uz ? 16 : 3.4)); this.cy += (ty - this.cy) * k; this.cp += (tp - this.cp) * k; this.cz += (this.zo - this.cz) * k;
      const B0 = this.obrys || S.box, B = this.bb && !this.snap ? this.bb.map((v, i) => v + (B0[i] - v) * k) : B0.slice(); this.bb = B; this.snap = false;
      const a = this.cy * D, p = this.cp * D, d = V3(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)), r = V3(Math.cos(a), 0, -Math.sin(a)), u = V3().crossVectors(d, r), tv = Math.tan(this.fov * D / 2), th = tv * this.w / this.hh, c = V3((B[0] + B[1]) / 2, (B[2] + B[3]) / 2, (B[4] + B[5]) / 2), Q = []; for (let i = 0; i < 8; i++) Q.push(V3(B[i & 1], B[2 + (i >> 1 & 1)], B[4 + (i >> 2 & 1)]).sub(c)); let L = 0, sx = 0, sy = 0;
      for (let it = 0; it < 3; it++) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; L = 0; for (const q of Q) { const x = q.dot(r) - sx, y = q.dot(u) - sy, z = q.dot(d); L = Math.max(L, Math.abs(x) / th * this.pad + z, Math.abs(y) / tv * this.pad + z); } for (const q of Q) { const x = q.dot(r) - sx, y = q.dot(u) - sy, z = L - q.dot(d); x0 = Math.min(x0, x / z); x1 = Math.max(x1, x / z); y0 = Math.min(y0, y / z); y1 = Math.max(y1, y / z); } sx += (x0 + x1) / 2 * L; sy += (y0 + y1) / 2 * L; }
      L /= this.cz; const m = c.addScaledVector(r, sx).addScaledVector(u, sy); this.cam.position.copy(m).addScaledVector(d, L); this.cam.lookAt(m); this.cam.updateMatrixWorld(); if (S.bil) for (const b of S.bil) { b.parent.updateWorldMatrix(true, false); const q = new T.Quaternion(); b.parent.getWorldQuaternion(q); b.quaternion.copy(q.invert().multiply(this.cam.quaternion)); } this.R.render(this.sc, this.cam); if (this.cb.snimek) this.cb.snimek();
    }
    klikaPx() { const k = this.S && this.S.klika; if (!k) return null; const f = q => { const p = this.S.G.localToWorld(q.clone()).project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h]; }, a = f(k.c), b = f(k.c.clone().add(V3(k.r, 0, 0))); return { x: a[0], y: a[1], r: Math.hypot(b[0] - a[0], b[1] - a[1]) }; }
    misto(id) { const f = this.S && this.S.poz[id]; if (!f) return null; const p = f(), w = this.S.G.localToWorld(p.clone()).project(this.cam); return { x: (w.x + 1) / 2 * this.w, y: (1 - w.y) / 2 * this.h }; }
    zrus() { this.dead = true; cancelAnimationFrame(this.raf); if (this.ro) this.ro.disconnect(); if (this.S) uklid(this.S.G); if (this.sc.environment) this.sc.environment.dispose(); this.R.dispose(); try { this.R.forceContextLoss(); } catch (e) { /* nic */ } }
  }
  function uklid(G) { G.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }

  /* stavební díly pro další modely (Hodinky): volat až po load() */
  const h = () => { if (!M) mats(); return { T, M, D, PI2, cl, mix, ss, mod, V3, sh, dira, kruh, ext, box, valec, osaZ, osaX, osy, at, soustr, trubka, ozub, part, cedule, nastav }; };

  return { load, hasGL, Stage, STAV, PREV, pomer, PORADI, h, _: { pistY, mod } };
})();
