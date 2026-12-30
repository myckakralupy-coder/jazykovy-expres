/* Rodinný expres – 3D trenér pro Fitness: figurka, která cviky předvádí.
   Nic se nestahuje z internetu: postava i nářadí se staví tady z jednoduchých tvarů, pohyb se počítá z klíčových poloh (fitanim.js).
   Poloha (pose) = kde je pánev a jak je natočená, prohnutí páteře, kam sahají ruce a kde stojí nohy. Lokty a kolena si dopočítá
   inverzní kinematika, takže chodidla a dlaně při pohybu neklouzají.
   Osy: Y nahoru, figurka se dívá do +Z, její levá strana je +X. Míry v metrech pro postavu 175 cm, úhly ve stupních.
   Knihovna three.js (licence MIT, three.LICENSE.txt) se načte až při prvním otevření Fitness. Když zařízení neumí WebGL,
   figurka se nakreslí zjednodušeně ve 2D. */
'use strict';
const Fit3D = (() => {
  let T = null, loading = null;
  const D = Math.PI / 180;
  const cl = (x, a, b) => (x < a ? a : x > b ? b : x);
  const ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, w) => a + (b - a) * w;
  const mixA = (a, b, w) => a.map((x, i) => mix(x, b[i], w));

  function load(src) {
    if (window.THREE) { T = window.THREE; return Promise.resolve(T); }
    if (loading) return loading;
    loading = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = src || window.JX_THREE || 'three.min.js';
      s.onload = () => { T = window.THREE; T ? ok(T) : no(new Error('3D se nenačetlo.')); };
      s.onerror = () => { loading = null; no(new Error('3D se nenačetlo.')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  /* ---------- svaly, které jde zvýraznit ---------- */
  const MUS = ['prsa', 'ramena', 'zadram', 'biceps', 'triceps', 'predlokti', 'bricho', 'sikme', 'trapez', 'lats', 'stredzad', 'bedra', 'hyzde', 'kvad', 'ham', 'addukt', 'lytka'];
  const MI = Object.fromEntries(MUS.map((m, i) => [m, i]));

  /* ---------- míry těla ---------- */
  const B = { hipX: .092, hipY: -.035, shX: .157, shV: .416, neckV: .48, ua: .285, fa: .25, th: .43, sh: .42, ank: .08 };
  const STANDY = B.th + B.sh + B.ank - B.hipY - .004; /* výška pánve ve stoji */

  /* ---------- drobná matematika ---------- */
  const v3 = (x, y, z) => new T.Vector3(x, y, z);
  const va = a => new T.Vector3(a[0], a[1], a[2]);
  const eul = (x, y, z, o) => new T.Quaternion().setFromEuler(new T.Euler(x * D, y * D, z * D, o || 'YXZ'));
  const ortho = (v, u) => v.clone().addScaledVector(u, -v.dot(u));
  function safeN(v, fb) { const l = v.length(); return l > 1e-5 ? v.multiplyScalar(1 / l) : fb.clone(); }

  /* ---------- poloha: doplnění výchozích hodnot ---------- */
  const Z3 = [0, 0, 0];
  function side(o, s, both, L, R) { /* hodnota pro stranu: vlastní, jinak společná zrcadlená */
    const own = s > 0 ? o[L] : o[R]; if (own != null) return own;
    const c = o[both]; if (c == null) return null;
    if (typeof c === 'string') return c;
    if (typeof c[0] === 'string') return [c[0], c[1] * s, c[2], c[3]];
    return c.length === 3 ? [c[0] * s, c[1], c[2]] : c;
  }
  function norm(o) {
    if (o._n) return o._n;
    const r = o.r || Z3, n = { p: o.p || [0, STANDY, 0], r: [r[0] || 0, r[1] || 0, r[2] || 0, r[3] || 0], s: o.s || Z3, l: o.l || Z3, t: o.t || Z3, n: o.n || Z3, b: o.b || 0, rd: o.rd || 0, sd: {} };
    for (const s of [1, -1]) {
      const K = s > 0 ? 'L' : 'R', a = {}, g = {};
      if (o['h' + K] != null) a.h = o['h' + K]; else if (o['arm' + K]) a.fk = o['arm' + K]; else if (o.h != null) a.h = side(o, s, 'h', 'hL', 'hR'); else a.fk = o.arm || [4, 7, 12, 0];
      a.e = side(o, s, 'e', 'eL', 'eR');
      a.hand = o['hand' + K] || o.hand || 'open';
      a.fd = side(o, s, 'fd', 'fdL', 'fdR'); a.g = side(o, s, 'g', 'gL', 'gR'); a.pn = side(o, s, 'pn', 'pnL', 'pnR');
      if (o['f' + K] != null) g.f = o['f' + K]; else if (o['leg' + K]) g.fk = o['leg' + K]; else if (o.f != null) g.f = side(o, s, 'f', 'fL', 'fR'); else if (o.leg) g.fk = o.leg; else g.f = [.1 * s, B.ank, 0];
      g.k = side(o, s, 'k', 'kL', 'kR');
      g.toe = side(o, s, 'toe', 'toeL', 'toeR') || 'flat';
      n.sd[s] = { a, g };
    }
    Object.defineProperty(o, '_n', { value: n, enumerable: false });
    return n;
  }
  /* zrcadlová poloha (druhá strana) */
  function mirror(o) {
    if (o._m) return o._m;
    const m = {}, fx = v => (v == null || typeof v === 'string' ? v : typeof v[0] === 'string' ? [({ KL: 'KR', KR: 'KL', AL: 'AR', AR: 'AL' })[v[0]] || v[0], -v[1], v[2], v[3]] : v.length === 3 ? [-v[0], v[1], v[2]] : v);
    for (const [k, v] of Object.entries(o)) {
      if (k === 'p') m.p = [-v[0], v[1], v[2]];
      else if (k === 'r') m.r = [v[0], -(v[1] || 0), -(v[2] || 0), -(v[3] || 0)];
      else if (k === 's' || k === 'l' || k === 't' || k === 'n') m[k] = [v[0], -v[1], -v[2]];
      else if (/^(h|e|f|k|toe|fd|g|pn)[LR]$/.test(k)) m[k.slice(0, -1) + (k.endsWith('L') ? 'R' : 'L')] = fx(v);
      else if (/^(arm|leg|hand)[LR]$/.test(k)) m[k.slice(0, -1) + (k.endsWith('L') ? 'R' : 'L')] = v;
      else m[k] = v;
    }
    Object.defineProperty(o, '_m', { value: m, enumerable: false });
    return m;
  }

  /* ---------- výpočet postavy: ze dvou poloh a míry přechodu klouby v prostoru ---------- */
  function ik(S, Tg, a, b, pole) {
    const u = Tg.clone().sub(S); let d = u.length(); if (d < 1e-4) { u.set(0, -1, 0); d = 1e-4; } else u.multiplyScalar(1 / d);
    d = cl(d, Math.abs(a - b) + .002, a + b - .0008);
    let pl = ortho(pole, u); if (pl.lengthSq() < 1e-6) pl = ortho(v3(0, 0, 1), u); if (pl.lengthSq() < 1e-6) pl = ortho(v3(1, 0, 0), u); pl.normalize();
    const c = cl((a * a + d * d - b * b) / (2 * a * d), -1, 1), s = Math.sqrt(1 - c * c);
    return { m: S.clone().addScaledVector(u, a * c).addScaledVector(pl, a * s), e: S.clone().addScaledVector(u, d), pl };
  }
  function solve(A, Bp, w) {
    const a = norm(A), b = norm(Bp), J = {};
    const p = mixA(a.p, b.p, w), r = mixA(a.r, b.r, w), s = mixA(a.s, b.s, w), l = mixA(a.l, b.l, w), t = mixA(a.t, b.t, w), n = mixA(a.n, b.n, w);
    const pel = va(p), qP = eul(r[0], r[1], r[2]).multiply(eul(0, r[3], 0));
    J.pel = pel; J.qP = qP; J.b = mix(a.b, b.b, w); const rd = 1 - mix(a.rd, b.rd, w);   /* rd 1 = ramena stažená dolů i s rukama nahoře */
    /* páteř: plynulý oblouk od pánve ke krku */
    const qv = v => { const e = ss(-.02, .42, v), f = ss(-.03, .2, v), g = ss(.16, .43, v); return qP.clone().multiply(eul(s[0] * e + l[0] * f + t[0] * g, s[2] * e + l[2] * f + t[2] * g, s[1] * e + l[1] * f + t[1] * g)); };
    const N = 21, dv = B.neckV / (N - 1), C = [pel.clone()], Q = [qv(0)], up = v3(0, 1, 0);
    for (let i = 1; i < N; i++) { const q = qv(i * dv); C.push(C[i - 1].clone().add(up.clone().multiplyScalar(dv).applyQuaternion(qv((i - .5) * dv)))); Q.push(q); }
    J.at = v => { if (v <= 0) return { c: pel.clone().add(v3(0, v, 0).applyQuaternion(qP)), q: Q[0] }; const x = cl(v / dv, 0, N - 1), i = Math.min(N - 2, Math.floor(x)), f = x - i, over = v > B.neckV ? v - B.neckV : 0; const c = C[i].clone().lerp(C[i + 1], f); if (over) c.add(v3(0, over, 0).applyQuaternion(Q[N - 1])); return { c, q: Q[i].clone().slerp(Q[i + 1], f) }; };
    const th = J.at(B.shV); J.tho = th.c; J.qT = th.q;
    J.neck = C[N - 1]; J.qN = J.qT.clone().multiply(eul(n[0] * .5, n[2] * .5, n[1] * .5)); J.qH = J.qT.clone().multiply(eul(n[0], n[2], n[1]));
    J.hb = J.neck.clone().add(v3(0, .062, .008).applyQuaternion(J.qN)); J.head = J.hb.clone().add(v3(0, .122, .014).applyQuaternion(J.qH));
    J.sd = {};
    /* nohy napřed (ruce se jich můžou držet) */
    for (const sd of [1, -1]) {
      const X = {}, ga = a.sd[sd].g, gb = b.sd[sd].g, hip = pel.clone().add(v3(B.hipX * sd, B.hipY, 0).applyQuaternion(qP));
      const fk = q => { const f = q[0] * D, ab = q[1] * D, dir = v3(sd * Math.sin(ab), -Math.cos(f) * Math.cos(ab), Math.sin(f) * Math.cos(ab)).normalize(); let ref = safeN(ortho(v3(0, Math.sin(f), Math.cos(f)), dir), v3(0, 0, 1)); ref.applyAxisAngle(dir, -(q[3] || 0) * D * sd); return { dir: dir.applyQuaternion(qP), ref: ref.applyQuaternion(qP), kn: q[2] * D }; };
      const fkEnd = q => { const z = fk(q), kn = hip.clone().addScaledVector(z.dir, B.th), sh = z.dir.clone().multiplyScalar(Math.cos(z.kn)).addScaledVector(z.ref, -Math.sin(z.kn)); return { kn, an: kn.clone().addScaledVector(sh, B.sh), pole: z.ref }; };
      if (ga.fk && gb.fk) { const e = fkEnd(mixA(ga.fk, gb.fk, w)); X.kn = e.kn; X.an = e.an; X.lz = e.pole; }
      else {
        const fwd = v3(0, 0, 1).applyQuaternion(qP), dflt = safeN(v3(fwd.x, Math.max(0, fwd.y) + .0001, fwd.z), v3(0, 0, 1)).add(v3(.12 * sd, 0, 0).applyQuaternion(qP));
        const e1 = ga.fk ? fkEnd(ga.fk) : { an: va(ga.f), pole: ga.k ? va(ga.k) : dflt }, e2 = gb.fk ? fkEnd(gb.fk) : { an: va(gb.f), pole: gb.k ? va(gb.k) : dflt };
        const z = ik(hip, e1.an.clone().lerp(e2.an, w), B.th, B.sh, e1.pole.clone().normalize().lerp(e2.pole.clone().normalize(), w)); X.kn = z.m; X.an = z.e; X.lz = z.pl;
      }
      X.hip = hip;
      /* chodidlo: flat = celé na zemi, tip = na špičce, flex = kolmo k holeni, point = propnutá špička */
      const sd1 = X.an.clone().sub(X.kn).normalize(), front = safeN(ortho(X.lz, sd1), v3(0, 0, 1));
      const td = z => {
        if (Array.isArray(z)) return va(z).normalize();
        if (z === 'flex') return front.clone();
        if (z === 'point') return sd1.clone().multiplyScalar(.92).addScaledVector(front, .38).normalize();
        const h = v3(X.lz.x, 0, X.lz.z), yaw = v3(0, 0, 1).applyQuaternion(qP); if (h.length() < .25) h.set(yaw.x, 0, yaw.z); if (h.length() < .1) h.set(0, 0, 1); h.normalize();
        if (z === 'tip') return h.multiplyScalar(.62).add(v3(0, -.78, 0)).normalize();
        return h;
      };
      X.toe = safeN(td(ga.toe).lerp(td(gb.toe), w), front); X.sd1 = sd1; J.sd[sd] = X;
    }
    const shM = J.tho, qT = J.qT;
    const anchor = (h, sd) => {
      if (typeof h === 'string') {
        if (h === 'hip') return { p: pel.clone().add(v3(.17 * sd, .085, .045).applyQuaternion(qP)), e: v3(1 * sd, .05, -.55).applyQuaternion(qT) };
        if (h === 'head') return { p: J.head.clone().add(v3(.095 * sd, .015, -.075).applyQuaternion(J.qH)), e: v3(1 * sd, .1, -.05).applyQuaternion(qT) };
        if (h === 'temple') return { p: J.head.clone().add(v3(.15 * sd, .0, .02).applyQuaternion(J.qH)), e: v3(1 * sd, .1, .1).applyQuaternion(qT) };
        if (h === 'cross') return { p: shM.clone().add(v3(-.09 * sd, -.09, .165).applyQuaternion(qT)), e: v3(.7 * sd, -.7, .3).applyQuaternion(qT) };
        if (h === 'pray') return { p: shM.clone().add(v3(.02 * sd, -.2, .17).applyQuaternion(qT)), e: v3(.9 * sd, -.5, 0).applyQuaternion(qT), f: v3(-.06 * sd, 1, .18).applyQuaternion(qT), pn: v3(-sd, 0, 0).applyQuaternion(qT) };
        if (h === 'belly') { const z = J.at(.14); return { p: z.c.add(v3(.075 * sd, 0, .15).applyQuaternion(z.q)), e: v3(1 * sd, -.4, -.35).applyQuaternion(qT) }; }
        const X = J.sd[sd], O = J.sd[-sd];
        if (h === 'knee') return { p: X.kn.clone().addScaledVector(X.lz, .085), e: v3(.8 * sd, -.2, -.6).applyQuaternion(qT) };
        if (h === 'thigh') return { p: X.hip.clone().lerp(X.kn, .66).addScaledVector(X.lz, .095), e: v3(.8 * sd, -.2, -.6).applyQuaternion(qT) };
        if (h === 'uthigh') return { p: X.hip.clone().lerp(X.kn, .8).addScaledVector(X.lz, -.1), e: v3(.9 * sd, .1, -.2).applyQuaternion(qT) };
        if (h === 'shin') return { p: X.kn.clone().lerp(X.an, .45).addScaledVector(X.lz, .07), e: v3(.9 * sd, -.1, -.2).applyQuaternion(qT) };
        if (h === 'ankle') return { p: X.an.clone().addScaledVector(X.lz, .06), e: v3(.9 * sd, .1, -.1).applyQuaternion(qT) };
        if (h === 'toe') return { p: X.an.clone().addScaledVector(X.toe, .15).add(v3(0, .0, 0)), e: v3(.9 * sd, .1, -.1).applyQuaternion(qT) };
        if (h === 'oknee') return { p: O.kn.clone().addScaledVector(O.lz, .085), e: v3(.8 * sd, -.4, -.2).applyQuaternion(qT) };
        if (h === 'heel') return { p: X.an.clone().addScaledVector(X.toe, -.05), e: v3(.5 * sd, .2, -.9).applyQuaternion(qT) };
      }
      if (typeof h[0] === 'string') {
        const f = h[0], o = v3(h[1], h[2], h[3]);
        if (f === 'T') return { p: shM.clone().add(o.applyQuaternion(qT)) };
        if (f === 'P') return { p: pel.clone().add(o.applyQuaternion(qP)) };
        if (f === 'H') return { p: J.head.clone().add(o.applyQuaternion(J.qH)) };
        if (f === 'KL' || f === 'KR') return { p: J.sd[f === 'KL' ? 1 : -1].kn.clone().add(o) };
        if (f === 'AL' || f === 'AR') return { p: J.sd[f === 'AL' ? 1 : -1].an.clone().add(o) };
      }
      return { p: va(h) };
    };
    for (const sd of [1, -1]) {
      const X = J.sd[sd], ha = a.sd[sd].a, hb = b.sd[sd].a;
      const fk = q => { const f = q[0] * D, ab = q[1] * D, dir = v3(sd * Math.sin(ab), -Math.cos(f) * Math.cos(ab), Math.sin(f) * Math.cos(ab)).normalize(); let ref = safeN(ortho(v3(0, Math.sin(f), Math.cos(f)), dir), v3(0, 0, 1)); ref.applyAxisAngle(dir, -(q[3] || 0) * D * sd); return { dir: dir.applyQuaternion(qT), ref: ref.applyQuaternion(qT), el: q[2] * D }; };
      /* rameno se při vzpažení zvedá */
      const shAt = dirUp => shM.clone().add(v3((B.shX - .014 * dirUp) * sd, -.004 + .05 * dirUp * rd, -.006).applyQuaternion(qT));
      const upT = v3(0, 1, 0).applyQuaternion(qT);
      const fkEnd = q => { const z = fk(q), S = shAt(ss(-.1, 1, z.dir.dot(upT))), el = S.clone().addScaledVector(z.dir, B.ua), fd = z.dir.clone().multiplyScalar(Math.cos(z.el)).addScaledVector(z.ref, Math.sin(z.el)); return { S, el, wr: el.clone().addScaledVector(fd, B.fa), pole: z.ref.clone().negate() }; };
      if (ha.fk && hb.fk) { const e = fkEnd(mixA(ha.fk.length < 4 ? [...ha.fk, 0] : ha.fk, hb.fk.length < 4 ? [...hb.fk, 0] : hb.fk, w)); X.sh = e.S; X.el = e.el; X.wr = e.wr; X.az = e.pole.negate(); }
      else {
        const dE = v3(.55 * sd, -.8, -.45).applyQuaternion(qT);
        const e = z => { if (z.fk) { const q = fkEnd(z.fk); return { p: q.wr, e: q.pole }; } const q = anchor(z.h, sd); if (q.f) z._d = { f: q.f, pn: q.pn }; return { p: q.p, e: z.e ? va(z.e) : q.e || dE }; };
        const e1 = e(ha), e2 = e(hb), Tg = e1.p.clone().lerp(e2.p, w), S0 = shAt(0), S = shAt(ss(-.1, 1, Tg.clone().sub(S0).normalize().dot(upT)));
        const z = ik(S, Tg, B.ua, B.fa, e1.e.clone().normalize().lerp(e2.e.clone().normalize(), w)); X.sh = S; X.el = z.m; X.wr = z.e; X.az = z.pl.negate();
      }
      const fd = X.wr.clone().sub(X.el).normalize(); X.fd = fd;
      const cur = w < .5 ? ha : hb; X.hand = cur.hand;
      /* směr prstů a dlaně */
      const dirs = z => {
        if (z.hand === 'flat') { const f = z.fd ? va(z.fd).normalize() : v3(0, 0, 1), pn = z.pn ? va(z.pn).normalize() : v3(0, -1, 0); return { f, pn }; }
        if (z._d && !z.fd) return { f: z._d.f.clone().normalize(), pn: z._d.pn.clone() }; const f = z.fd ? va(z.fd).normalize() : fd.clone(), pn = z.pn ? va(z.pn).normalize() : safeN(ortho(X.az, f), v3(0, 0, 1)); return { f, pn };
      };
      const d1 = dirs(ha), d2 = dirs(hb); X.hf = safeN(d1.f.lerp(d2.f, w), fd); X.hn = safeN(ortho(d1.pn.lerp(d2.pn, w), X.hf), safeN(ortho(X.az, X.hf), v3(0, 0, 1)));
      const g1 = ha.g ? va(ha.g) : v3(1, 0, 0).applyQuaternion(qT), g2 = hb.g ? va(hb.g) : v3(1, 0, 0).applyQuaternion(qT);
      X.grip = safeN(ortho(g1.normalize().lerp(g2.normalize(), w), X.hf), safeN(X.hn.clone().cross(X.hf), v3(1, 0, 0)));
      X.hc = X.wr.clone().addScaledVector(X.hf, X.hand === 'fist' ? .052 : .06); /* střed dlaně */
    }
    J.mid = J.sd[1].hc.clone().lerp(J.sd[-1].hc, .5);
    return J;
  }

  /* ---------- plášť z řezů podél osy Y ---------- */
  function loft(rows, seg, mus) {
    const n = rows.length, w = seg + 1, pos = new Float32Array(n * w * 3), idx = [], ck = new Array(n * w), mi = new Uint8Array(n * w * 2), mw = new Float32Array(n * w * 2);
    for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) {
      const r = rows[i], a = j / seg * Math.PI * 2, k = i * w + j; let x = Math.sin(a) * r.rx + (r.cx || 0), y = r.y, z = Math.cos(a) * r.rz + (r.cz || 0);
      if (r.fix) [x, y, z] = r.fix(x, y, z, a);
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; ck[k] = typeof r.c === 'function' ? r.c(x, y, z, a) : r.c;
      if (mus) { let m = mus(r.y, a > Math.PI ? a - 2 * Math.PI : a, i).sort((p, q) => q[1] - p[1]).slice(0, 2); m.forEach(([id, v], q) => { mi[k * 2 + q] = MI[id]; mw[k * 2 + q] = v; }); }
      if (i < n - 1 && j < seg) { const c = k + w; idx.push(k, k + 1, c, k + 1, c + 1, c); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * w * 3), 3)); g.setIndex(idx);
    g.userData = { n, w, ck, mi, mw }; normals(g); return g;
  }
  function normals(g) { /* hladké normály i přes šev */
    const { n, w } = g.userData, P = g.attributes.position.array, O = g.attributes.normal.array, s = w - 1;
    for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) {
      const jj = j % s, a = i * w + (jj + 1) % s, b = i * w + (jj + s - 1) % s; let u = Math.min(n - 1, i + 1), d = Math.max(0, i - 1);
      const k = i * w + j, U = u * w + jj, V = d * w + jj;
      let ax = P[a * 3] - P[b * 3], ay = P[a * 3 + 1] - P[b * 3 + 1], az = P[a * 3 + 2] - P[b * 3 + 2]; const bx = P[U * 3] - P[V * 3], by = P[U * 3 + 1] - P[V * 3 + 1], bz = P[U * 3 + 2] - P[V * 3 + 2];
      let x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax, l = Math.hypot(x, y, z);
      x = -x; y = -y; z = -z;
      if (l < 1e-10) { /* špička: normála podél osy */ const e = i === 0 ? 0 : (n - 1) * w, f = i === 0 ? Math.min(n - 1, 2) * w : Math.max(0, n - 3) * w; x = P[e * 3] - avg(P, f, s, 0); y = P[e * 3 + 1] - avg(P, f, s, 1); z = P[e * 3 + 2] - avg(P, f, s, 2); l = Math.hypot(x, y, z) || 1; }
      O[k * 3] = x / l; O[k * 3 + 1] = y / l; O[k * 3 + 2] = z / l;
    }
    g.attributes.normal.needsUpdate = true;
  }
  const avg = (P, f, s, c) => { let t = 0; for (let i = 0; i < s; i++) t += P[(f + i) * 3 + c]; return t / s; };
  /* zahustit řezy mezi body stejné barvy, ať jsou tvary i zvýraznění svalů hladké */
  function dense(R, step) {
    const o = [];
    for (let i = 0; i < R.length; i++) { const a = R[i], b = R[i + 1]; o.push(a); if (!b || a.c !== b.c || typeof a.c === 'function') continue; const n = Math.floor((b.y - a.y) / step), p = R[i - 1] && R[i - 1].c === a.c ? R[i - 1] : a, q = R[i + 2] && R[i + 2].c === b.c ? R[i + 2] : b; for (let k = 1; k < n; k++) { const t = k / n, cr = f => { const m1 = ((b[f] || 0) - (p[f] || 0)) / Math.max(1e-6, b.y - p.y) * (b.y - a.y), m2 = ((q[f] || 0) - (a[f] || 0)) / Math.max(1e-6, q.y - a.y) * (b.y - a.y), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * (a[f] || 0) + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * (b[f] || 0) + (t3 - t2) * m2; }; o.push({ y: mix(a.y, b.y, t), rx: Math.max(1e-5, cr('rx')), rz: Math.max(1e-5, cr('rz')), cz: cr('cz'), c: a.c }); } }
    return o;
  }
  /* skvrna svalu na povrchu: úhel kolem osy a výška */
  const blob = (a, y, a0, y0, ra, ry) => { let d = a - a0; d = Math.atan2(Math.sin(d), Math.cos(d)) / ra; const e = (y - y0) / ry; return ss(0, .5, 1 - d * d - e * e); };
  /* končetina: půlkulaté konce + profil [y, poloměr x, poloměr z, posun z, barva] */
  function limb(L, r0, c0, prof, r1, c1, mus, seg = 20) {
    const R = [], q = 5;
    for (let i = 0; i < q; i++) { const a = i / q * Math.PI / 2; R.push({ y: -Math.cos(a) * r0, rx: Math.sin(a) * r0 + (i ? 0 : 1e-5), rz: Math.sin(a) * r0 + (i ? 0 : 1e-5), c: c0 }); }
    for (const p of prof) R.push({ y: p[0] * L, rx: p[1], rz: p[2], cz: p[3] || 0, c: p[4] });
    for (let i = q - 1; i >= 0; i--) { const a = i / q * Math.PI / 2; R.push({ y: L + Math.cos(a) * r1, rx: Math.sin(a) * r1 + (i ? 0 : 1e-5), rz: Math.sin(a) * r1 + (i ? 0 : 1e-5), c: c1 }); }
    return loft(dense(R, .014), seg, mus);
  }

  /* ---------- vzhled ---------- */
  const HAIRC = { hneda: '#5b3a26', cerna: '#2b2220', blond: '#d9ad62', zrzava: '#a94f24', seda: '#b9b3ad', bila: '#e9e4dd', tmavoblond: '#9a7442' };
  const SKIN = { svetla: '#f3c9a6', stredni: '#e3ac82', tmava: '#9a6240' };
  function lookOf(o) {
    o = o || {};
    return Object.assign({ shirt: '#2a9d8f', shorts: '#3a322d', skin: SKIN.svetla, hair: 'kratke', hairc: HAIRC.hneda, f: false, kid: 0, old: 0, shoes: true, slim: 1 }, o);
  }
  const lookKey = L => [L.shirt, L.shorts, L.skin, L.hair, L.hairc, L.f ? 1 : 0, L.kid, L.old, L.shoes ? 1 : 0, L.slim].join('|');

  /* ---------- materiál postavy: barva po vrcholech + žhavý sval ---------- */
  const U = { hot: null, pulse: null };
  function figMat(rough) {
    if (!U.hot) { U.hot = { value: new T.Color('#f0381c') }; U.pulse = { value: 1 }; }
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: rough == null ? .78 : rough, metalness: 0 });
    m.onBeforeCompile = s => {
      s.uniforms.uHot = U.hot; s.uniforms.uPulse = U.pulse;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float hot;\nvarying float vHot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHot = hot;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHot;\nuniform float uPulse;\nvarying float vHot;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat hk = clamp(vHot * uPulse, 0.0, 1.0);\ndiffuseColor.rgb = mix(diffuseColor.rgb, uHot, hk);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uHot * hk * 0.32;');
    };
    return m;
  }
  function paint(g, pal) {
    const { ck } = g.userData, C = new Float32Array(ck.length * 3), c = new T.Color(), cache = {};
    ck.forEach((k, i) => { const z = cache[k] || (cache[k] = (() => { c.set(pal[k] || k); return [c.r, c.g, c.b]; })()); C[i * 3] = z[0]; C[i * 3 + 1] = z[1]; C[i * 3 + 2] = z[2]; });
    g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('hot', new T.BufferAttribute(new Float32Array(ck.length), 1));
    return g;
  }

  /* ---------- stavba figurky ---------- */
  const bump = (x, c, r) => Math.max(0, 1 - Math.abs(x - c) / r);
  const sm = x => x * x * (3 - 2 * x);
  function buildFigure(L) {
    const G = new T.Group(), mat = figMat(), parts = [], k = 1 - .1 * L.kid, f = L.f ? 1 : 0, S = L.slim || 1;
    const shade = (hex, m) => { const c = new T.Color(hex), h = {}; c.getHSL(h); c.setHSL(h.h, h.s, cl(h.l * m, 0, 1)); return '#' + c.getHexString(); };
    const pal = { skin: L.skin, shirt: L.shirt, shorts: L.shorts, hair: L.hairc, sock: '#fbf6ee', shoe: '#fdfaf5', sole: '#cc2235', trim: shade(L.shorts, 1.25), hem: shade(L.shirt, .86) };
    const add = (g, m) => { paint(g, pal); const o = new T.Mesh(g, m || mat); o.castShadow = true; o.receiveShadow = true; o.matrixAutoUpdate = false; o.frustumCulled = false; G.add(o); parts.push(o); return o; };

    /* trup: řezy podél páteře; v = vzdálenost od středu pánve */
    const w = (1 - .07 * f) * k * S, hp = (1 + .05 * f) * k * S, wa = (1 - .1 * f) * k * S;
    const TR = [
      [-.128, .012, .02, -.012, 'shorts'], [-.118, .07, .066, -.012, 'shorts'], [-.098, .118, .096, -.014, 'shorts'], [-.066, .148 * hp / k, .115, -.018, 'shorts'], [-.025, .16 * hp / k, .121, -.018, 'shorts'], [.012, .156 * hp / k, .115, -.013, 'shorts'], [.045, .146 * hp / k, .106, -.006, 'shorts'], [.052, .152 * hp / k, .112, -.005, 'hem'], [.058, .152 * hp / k, .112, -.004, 'shirt'],
      [.09, .141 * wa / k, .103, .002, 'shirt'], [.13, .134 * wa / k, .098, .005, 'shirt'], [.18, .137 * wa / k, .098, .007, 'shirt'], [.23, .147 * w / k, .102, .009 + .006 * f, 'shirt'], [.28, .157 * w / k, .108, .011 + .012 * f, 'shirt'], [.33, .163 * w / k, .108, .008 + .01 * f, 'shirt'], [.375, .168 * w / k, .1, .001, 'shirt'], [.405, .171 * w / k, .089, -.004, 'shirt'], [.43, .162 * w / k, .078, -.007, 'shirt'], [.448, .136 * w / k, .069, -.007, 'shirt'], [.463, .1, .062, -.005, 'shirt'], [.472, .076, .058, -.004, 'hem'], [.475, .064, .053, -.003, 'skin'], [.488, .054, .05, .0, 'skin'], [.5, .049, .048, .002, 'skin']
    ];
    const torMus = (v, a) => [['prsa', Math.max(blob(a, v, .5, .335, .62, .068), blob(a, v, -.5, .335, .62, .068))], ['bricho', blob(a, v, 0, .15, .56, .13)], ['sikme', Math.max(blob(a, v, 1.12, .14, .52, .1), blob(a, v, -1.12, .14, .52, .1))],
      ['trapez', Math.max(blob(a, v, Math.PI, .425, 1.15, .075), v > .45 ? .85 : 0)], ['stredzad', blob(a, v, Math.PI, .315, .62, .085)], ['lats', Math.max(blob(a, v, 2.15 - (.27 - v) * 1.2, .25, .62, .115), blob(a, v, -2.15 + (.27 - v) * 1.2, .25, .62, .115))],
      ['bedra', blob(a, v, Math.PI, .115, .62, .085)], ['hyzde', Math.max(blob(a, v, Math.PI - .55, -.045, .78, .078), blob(a, v, Math.PI + .55, -.045, .78, .078))]].filter(z => z[1] > .02);
    const TRD = dense(TR.map(r => ({ y: r[0], rx: r[1] * k, rz: r[2] * k * (S > 1 ? S * 1.03 : S), cz: r[3], c: r[4] })), .013), tg = loft(TRD, 36, torMus), tor = add(tg), rest = tg.attributes.position.array.slice();
    tor.matrix.identity();

    /* ruce */
    const kl = 1 - .1 * L.kid, fl = (1 - .08 * f) * kl * (S > 1 ? 1 + (S - 1) * .7 : S);
    const uaMus = sd => (y, a) => { const u = y / B.ua, lat = -sd * Math.PI / 2; return [['ramena', Math.max(blob(a, u, lat * .75, .1, 1.5, .34), blob(a, u, 0, .08, 1, .3))], ['zadram', blob(a, u, Math.PI + sd * .55, .09, 1.05, .3)], ['biceps', blob(a, u, 0, .66, 1.12, .3)], ['triceps', blob(a, u, Math.PI, .6, 1.15, .34)]].filter(z => z[1] > .02); };
    const faMus = () => y => [['predlokti', ss(0, .5, 1 - Math.pow((y / B.fa - .36) / .42, 2))]].filter(z => z[1] > .02);
    const thMus = sd => (y, a) => { const u = y / B.th; return [['kvad', blob(a, u, -sd * .22, .54, 1.2, .44)], ['ham', blob(a, u, Math.PI, .6, 1.08, .36)], ['addukt', blob(a, u, sd * 1.5, .26, .8, .32)], ['hyzde', blob(a, u, Math.PI, .0, 1.35, .24)]].filter(z => z[1] > .02); };
    const siMus = () => (y, a) => [['lytka', blob(a, y / B.sh, Math.PI, .3, 1.35, .28)]].filter(z => z[1] > .02);
    const P = { L: {}, R: {} };
    for (const sd of [1, -1]) {
      const X = P[sd > 0 ? 'L' : 'R'];
      X.ua = add(limb(B.ua, .054 * fl, 'shirt', [[0, .054 * fl, .055 * fl, 0, 'shirt'], [.14, .0565 * fl, .057 * fl, 0, 'shirt'], [.34, .0565 * fl, .057 * fl, .001, 'shirt'], [.47, .0575 * fl, .058 * fl, .001, 'shirt'], [.485, .0575 * fl, .058 * fl, .001, 'hem'], [.495, .046 * fl, .047 * fl, .002, 'skin'], [.62, .0465 * fl, .0485 * fl, .003, 'skin'], [.8, .042 * fl, .043 * fl, .001, 'skin'], [1, .039 * fl, .039 * fl, 0, 'skin']], .039 * fl, 'skin', uaMus(sd)));
      X.fa = add(limb(B.fa, .039 * fl, 'skin', [[0, .039 * fl, .039 * fl, 0, 'skin'], [.16, .0425 * fl, .0415 * fl, .001, 'skin'], [.34, .041 * fl, .039 * fl, .001, 'skin'], [.62, .034 * fl, .032 * fl, 0, 'skin'], [.86, .028 * fl, .026 * fl, 0, 'skin'], [1, .027 * fl, .025 * fl, 0, 'skin']], .027 * fl, 'skin', faMus()));
      const legk = kl * (1 + .03 * f) * (S > 1 ? 1 + (S - 1) * .6 : S);
      X.th = add(limb(B.th, .087 * legk, 'shorts', [[0, .087 * legk, .09 * legk, -.002, 'shorts'], [.12, .087 * legk, .09 * legk, 0, 'shorts'], [.3, .084 * legk, .087 * legk, .003, 'shorts'], [.44, .083 * legk, .086 * legk, .004, 'shorts'], [.47, .083 * legk, .086 * legk, .004, 'trim'], [.485, .083 * legk, .086 * legk, .004, 'trim'], [.49, .067 * legk, .07 * legk, .005, 'skin'], [.62, .0635 * legk, .067 * legk, .005, 'skin'], [.8, .056 * legk, .058 * legk, .002, 'skin'], [.93, .052 * legk, .053 * legk, .001, 'skin'], [1, .0515 * legk, .0525 * legk, 0, 'skin']], .051 * legk, 'skin', thMus(sd)));
      X.sh = add(limb(B.sh, .051 * legk, 'skin', [[0, .0505 * legk, .0515 * legk, 0, 'skin'], [.1, .049 * legk, .05 * legk, -.003, 'skin'], [.22, .0515 * legk, .055 * legk, -.009, 'skin'], [.34, .05 * legk, .054 * legk, -.01, 'skin'], [.5, .043 * legk, .045 * legk, -.006, 'skin'], [.68, .035 * legk, .036 * legk, -.002, 'skin'], [.78, .032 * legk, .033 * legk, 0, 'skin'], [.785, .036 * legk, .037 * legk, 0, L.shoes ? 'sock' : 'skin'], [.9, .035 * legk, .036 * legk, 0, L.shoes ? 'sock' : 'skin'], [1, .036 * legk, .037 * legk, 0, L.shoes ? 'sock' : 'skin']], .036 * legk, L.shoes ? 'sock' : 'skin', siMus()));
      X.foot = add(footGeo(L, kl, sd)); const hd = handGeo(kl * (1 - .06 * f), sd); X.open = add(hd.open); X.fist = add(hd.fist);
    }
    const nk = add(limb(.085, .049 * kl, 'skin', [[0, .05 * kl, .048 * kl, 0, 'skin'], [.5, .0465 * kl, .046 * kl, 0, 'skin'], [1, .047 * kl, .047 * kl, 0, 'skin']], .047 * kl, 'skin', () => [['trapez', .6]], 18));

    /* hlava, vlasy, obličej */
    const hs = 1.1 + .1 * L.kid, HG = new T.Group(); HG.matrixAutoUpdate = false; G.add(HG);
    const plain = (c, rough) => new T.MeshStandardMaterial({ color: c, roughness: rough == null ? .8 : rough });
    const hm = (geo, m, x, y, z, sx, sy, sz) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); if (sx) o.scale.set(sx, sy, sz); o.castShadow = true; HG.add(o); return o; };
    const sph = new T.SphereGeometry(1, 40, 28), hg = sph.clone(), hp0 = hg.attributes.position;
    const headR = (x, y, z) => { const jaw = 1 - .2 * ss(.05, .95, -y) * (1 - .25 * ss(0, 1, z)); return [x * .1 * jaw, y * .122, z * .106 * (1 - .1 * ss(0, 1, -y) * ss(0, 1, -z))]; };
    for (let i = 0; i < hp0.count; i++) { const [x, y, z] = headR(hp0.getX(i), hp0.getY(i), hp0.getZ(i)); hp0.setXYZ(i, x, y, z); }
    hg.computeVertexNormals(); hm(hg, plain(L.skin, .72)); HG.scale.setScalar(1);
    const dark = plain('#2a1f1a', .35), cheek = new T.MeshStandardMaterial({ color: '#ee8a7a', roughness: .9, transparent: true, opacity: .5 });
    for (const s of [1, -1]) { hm(sph, dark, .036 * s, .012, .0985, .0115, .0165, .008); hm(sph, plain('#ffffff', .3), .0325 * s + .001, .018, .1062, .0034, .0038, .002).castShadow = false; hm(sph, cheek, .058 * s, -.026, .0825, .0165, .0115, .008).castShadow = false; hm(sph, plain(L.skin, .72), .1 * s, -.004, -.002, .014, .027, .02); }
    hm(sph, plain(shade(L.skin, .94), .7), 0, -.012, .107, .0095, .0095, .0095);
    const smile = new T.Mesh(new T.TorusGeometry(.021, .0032, 8, 20, Math.PI * .8), dark); smile.position.set(0, -.034, .0985); smile.rotation.set(.18, 0, Math.PI + Math.PI * .1); HG.add(smile);
    /* vlasy: koule, která je v místě vlasů větší a jinde schovaná v hlavě */
    if (L.hair !== 'zadne') {
      const cap = L.hair === 'ksiltovka', curl = L.hair === 'kudrny', long = L.hair === 'dlouhe', g = sph.clone(), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), az = Math.atan2(Math.abs(x), z) / D, low = long || curl ? -.72 : -.4, ear = long || curl ? -.3 : .1;
        const line = cap ? .3 - .14 * ss(60, 150, az) : az < 62 ? .56 - .06 * ss(0, 62, az) : az < 96 ? mix(.5, ear, ss(62, 96, az)) : mix(ear, low, ss(96, 128, az));
        const on = ss(line - .08, line + .08, y), rr = mix(.9, cap ? 1.09 : curl ? 1.2 : long ? 1.13 : 1.085, on) + (curl && on > .5 ? .045 * Math.sin(x * 17 + 1) * Math.sin(y * 19) * Math.sin(z * 16 + 2) : 0), h = headR(x, y, z);
        p.setXYZ(i, h[0] * rr, h[1] * rr + (on ? .002 : 0), h[2] * rr - (on ? .003 : 0));
      }
      g.computeVertexNormals(); hm(g, plain(cap ? L.shirt : L.hairc, .85));
      if (cap) { const b = hm(new T.CylinderGeometry(.082, .086, .009, 32, 1, false, -Math.PI / 2, Math.PI), plain(shade(L.shirt, .82), .8), 0, .047, .062, 1, 1, 1.3); b.rotation.x = .2; hm(sph, plain(L.hairc, .85), 0, -.01, -.052, .094, .07, .06); }
      if (L.hair === 'drdol') hm(sph, plain(L.hairc, .85), 0, .115, -.072, .043, .04, .043);
      if (L.hair === 'culik') { const c = limb(.15, .02, 'hair', [[0, .024, .024, 0, 'hair'], [.4, .034, .03, 0, 'hair'], [.8, .022, .02, 0, 'hair'], [1, .01, .01, 0, 'hair']], .01, 'hair', null, 14); const o = hm(c, plain(L.hairc, .85), 0, .05, -.108); o.rotation.set(Math.PI + .5, 0, 0); hm(sph, plain(L.shirt, .7), 0, .052, -.106, .022, .022, .014); }
      if (long) hm(sph, plain(L.hairc, .85), 0, -.045, -.042, .106, .118, .074);
    }
    if (L.glasses) { const gm = plain('#3a322d', .4); for (const s of [1, -1]) { const o = hm(new T.TorusGeometry(.024, .003, 8, 28), gm, .037 * s, .01, .109); o.rotation.y = .16 * s; const st = hm(new T.CylinderGeometry(.0024, .0024, .1, 6), gm, .083 * s, .014, .06); st.rotation.set(Math.PI / 2, 0, -.34 * s); } const br = hm(new T.CylinderGeometry(.0025, .0025, .022, 6), gm, 0, .013, .114); br.rotation.z = Math.PI / 2; }

    /* natočení dílů podle kloubů */
    const M = new T.Matrix4(), X3 = v3(), put = (o, P0, Y, Z) => { const z = safeN(ortho(Z, Y), v3(0, 0, 1)); X3.crossVectors(Y, z); o.matrix.makeBasis(X3, Y, z).setPosition(P0); };
    function update(J) {
      const pa = tg.attributes.position.array, { n, w: ww } = tg.userData, v = v3();
      for (let i = 0; i < n; i++) { const F = J.at(TRD[i].y); for (let j = 0; j < ww; j++) { const q = (i * ww + j) * 3; const bz = J.b && rest[q + 2] > 0 ? J.b * .03 * ss(.02, .11, TRD[i].y) * (1 - ss(.2, .33, TRD[i].y)) * ss(0, .09, rest[q + 2]) : 0; v.set(rest[q], 0, rest[q + 2] + bz).applyQuaternion(F.q).add(F.c); pa[q] = v.x; pa[q + 1] = v.y; pa[q + 2] = v.z; } }
      tg.attributes.position.needsUpdate = true; normals(tg);
      for (const sd of [1, -1]) {
        const X = P[sd > 0 ? 'L' : 'R'], Q = J.sd[sd];
        put(X.ua, Q.sh, Q.el.clone().sub(Q.sh).normalize(), Q.az); put(X.fa, Q.el, Q.fd, Q.az);
        put(X.th, Q.hip, Q.kn.clone().sub(Q.hip).normalize(), Q.lz); put(X.sh, Q.kn, Q.sd1, Q.lz);
        const upF = safeN(ortho(Q.sd1.clone().negate(), Q.toe), v3(0, 1, 0)); X3.crossVectors(upF, Q.toe); X.foot.matrix.makeBasis(X3, upF, Q.toe).setPosition(Q.an);
        const fist = Q.hand === 'fist'; X.fist.visible = fist; X.open.visible = !fist;
        (fist ? X.fist : X.open).matrix.makeBasis(Q.hf.clone().cross(Q.hn).normalize(), Q.hf, Q.hn).setPosition(Q.wr);
      }
      put(nk, J.neck, J.hb.clone().sub(J.neck).normalize(), v3(0, 0, 1).applyQuaternion(J.qN));
      M.makeRotationFromQuaternion(J.qH).scale(v3(hs, hs, hs)).setPosition(J.head); HG.matrix.copy(M);
    }
    /* zvýraznění svalů: { sval: síla 0–1 } */
    function setHot(map) {
      for (const o of parts) { const { mi, mw } = o.geometry.userData, h = o.geometry.attributes.hot; if (!mi) continue; for (let i = 0; i < h.count; i++) { let v = 0; for (let q = 0; q < 2; q++) v = Math.max(v, (map[MUS[mi[i * 2 + q]]] || 0) * mw[i * 2 + q]); h.array[i] = v; } h.needsUpdate = true; }
    }
    /* sval pod prstem: trojúhelník z raycastu → sval s největší vahou */
    function muscleAt(hit) { const u = hit.object.geometry.userData; if (!u || !u.mi || !hit.face) return ''; const t = {}; for (const i of [hit.face.a, hit.face.b, hit.face.c]) for (let q = 0; q < 2; q++) { const m = MUS[u.mi[i * 2 + q]]; t[m] = (t[m] || 0) + u.mw[i * 2 + q]; } const b = Object.entries(t).sort((x, y) => y[1] - x[1])[0]; return b && b[1] > .35 ? b[0] : ''; }
    return { G, update, setHot, muscleAt, parts, look: L, dispose() { G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } };
  }
  function footGeo(L, k, sd) {
    const S = L.shoes, r = [], pts = S ? [[-.078, .012, .02, -.05], [-.072, .028, .036, -.045], [-.05, .038, .046, -.038], [-.01, .041, .05, -.034], [.035, .041, .044, -.042], [.08, .045, .035, -.05], [.125, .046, .03, -.054], [.155, .04, .025, -.057], [.175, .027, .018, -.062], [.183, .01, .008, -.066]]
      : [[-.066, .01, .016, -.052], [-.06, .024, .03, -.048], [-.04, .031, .038, -.042], [0, .032, .042, -.038], [.05, .036, .032, -.05], [.1, .041, .023, -.058], [.135, .04, .018, -.063], [.158, .032, .014, -.066], [.17, .012, .008, -.069]];
    for (const [z, hw, hh, cy] of pts) r.push({ y: z, rx: hw * k, rz: hh, cz: cy, fix: (x, y, zz) => { const Y = Math.max(zz, S ? -.08 : -.079); return [x + (z > .06 ? -.006 * sd * ((z - .06) / .1) : 0), Y, y]; }, c: (x, Y) => (S ? (Y < -.064 ? 'sole' : 'shoe') : 'skin') });
    const g = loft(r, 22); /* osa Z je délka chodidla: trojúhelníky otočit */
    const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; }
    g.computeVertexNormals(); return g;
  }
  function merge(list) { /* spojit pár tvarů do jednoho (ruce) */
    let nv = 0, ni = 0; list.forEach(g => { nv += g.attributes.position.count; ni += g.index.count; });
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), I = []; let o = 0;
    list.forEach(g => { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); for (const i of g.index.array) I.push(i + o); o += g.attributes.position.count; });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(I); g.userData = { ck: new Array(nv).fill('skin') }; return g;
  }
  function handGeo(k, sd) { /* Y = směr prstů, Z = dlaň */
    const el = (x, y, z, sx, sy, sz, rx, rz) => { const g = new T.SphereGeometry(1, 16, 12); g.scale(sx * k, sy * k, sz * k); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x * k, y * k, z * k); return g; };
    const cap = (x, y, z, r, l, rx, rz) => { const g = new T.CapsuleGeometry(r * k, l * k, 4, 10); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x * k, y * k, z * k); return g; };
    const s = -sd, open = [el(0, .045, 0, .038, .05, .0165)];
    [[-.024, .1, .034], [-.0085, .107, .04], [.0075, .105, .038], [.023, .096, .028]].forEach(([x, y, l]) => open.push(cap(x * s, y, .001, .0088, l, 0, 0)));
    open.push(cap(-.041 * s, .052, .006, .0098, .03, .15, .62 * s));
    const fist = [el(0, .048, -.004, .037, .04, .026)];
    [-.0235, -.008, .0075, .022].forEach(x => fist.push(cap(x * s, .06, .02, .0105, .022, .35, 0)));
    fist.push(cap(-.02 * s, .043, .031, .0102, .03, 0, 1.15 * s));
    return { open: merge(open), fist: merge(fist) };
  }

  /* ---------- nářadí ---------- */
  const COL = { frame: '#4b4743', pad: '#322d2a', steel: '#c9c5bf', plate: '#cc2235', plate2: '#2f2823', rubber: '#4a4039', wood: '#d8b98c', wall: '#efe4d4', mat: '#d9b98f', bila: '#f7f4ee', pricka: '#c98f52', krem: '#f1ebe0', koral: '#ff6f6a', tyrkys: '#2c9f8b', lim: '#b4cd2d', modra: '#2c7fd1', cerna: '#26211e' };
  const mats = {};
  const mt = (c, r, m) => mats[c + r + m] || (mats[c + r + m] = new T.MeshStandardMaterial({ color: COL[c] || c, roughness: r == null ? .7 : r, metalness: m || 0 }));
  const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
  function rbox(w, h, d, r) { /* kvádr se zaoblenými hranami */
    r = Math.min(r, w / 2 - .001, h / 2 - .001); const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const b = Math.min(r * .5, .012, d / 4), g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * .6, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -d / 2 + b); return g;
  }
  const BX = (w, h, d, m, x, y, z, r) => { const o = mesh(rbox(w, h, d, r == null ? .015 : r), m); o.position.set(x || 0, y || 0, z || 0); return o; };
  const CY = (r, h, m, x, y, z, ax, r2) => { const o = mesh(new T.CylinderGeometry(r2 == null ? r : r2, r, h, 24), m); if (ax === 'x') o.rotation.z = Math.PI / 2; if (ax === 'z') o.rotation.x = Math.PI / 2; o.position.set(x || 0, y || 0, z || 0); return o; };
  function rod(m, r) { const o = CY(r, 1, m); o.matrixAutoUpdate = false; o.set = (a, b) => { const d = b.clone().sub(a), l = Math.max(.001, d.length()); d.multiplyScalar(1 / l); const z = safeN(ortho(Math.abs(d.y) > .9 ? v3(1, 0, 0) : v3(0, 1, 0), d), v3(1, 0, 0)), x = v3().crossVectors(d, z); o.matrix.makeBasis(x, d.clone().multiplyScalar(l), z).setPosition(a.clone().lerp(b, .5)); }; return o; }
  function dumbbell(s) { /* nastavitelná činka: čím těžší, tím víc kotoučů; na konci červené kolečko */ const g = new T.Group(); s = s || 1; g.add(CY(.014, .15, mt('steel', .35, .6), 0, 0, 0, 'x')); const n = Math.max(1, Math.min(5, Math.round(s * 3.6 - 1.4))), k = Math.min(1.12, .82 + s * .2); for (const q of [1, -1]) { let x = .068; for (let i = 0; i < n; i++) { g.add(CY((.062 - i * .0042) * k, .0125, mt('plate2', .6), q * x, 0, 0, 'x')); x += .0165; } g.add(CY(.034 * k, .016, mt('plate', .5), q * (x + .002), 0, 0, 'x')); } return g; }
  function barbell(s, len) { const g = new T.Group(), L = len || 1.75; s = s == null ? 1 : s; g.add(CY(.014, L, mt('steel', .35, .6), 0, 0, 0, 'x')); for (const q of [1, -1]) { g.add(CY(.022, .02, mt('steel', .4, .5), q * (L / 2 - .24), 0, 0, 'x')); if (s > 0) { g.add(CY(.19 * s, .035, mt('plate', .55), q * (L / 2 - .2), 0, 0, 'x')); g.add(CY(.15 * s, .03, mt('plate2', .6), q * (L / 2 - .16), 0, 0, 'x')); g.add(CY(.045, .036, mt('steel', .4, .5), q * (L / 2 - .2), 0, 0, 'x')); } } return g; }
  /* drží se v ruce: osa činky = osa úchopu */
  const holdX = (o, p, ax, upv) => { const x = ax.clone().normalize(), y = safeN(ortho(upv || v3(0, 1, 0), x), safeN(ortho(v3(0, 0, 1), x), v3(0, 1, 0))), z = v3().crossVectors(x, y); o.matrixAutoUpdate = false; o.matrix.makeBasis(x, y, z).setPosition(p); };
  const PROPS = {
    /* žebřiny u zdi: z = rovina příček, d = kam vyčnívá vybavení (r = otočení do strany), hr = hrazda (0,5 m před příčkami), op = bradla s opěrkou zad a předloktí */
    zebriny: q => {
      const g = new T.Group(), z = 0, d = 1, x0 = 0, H = 2.36, w = .46, st = mt('frame', .5, .3), kr = mt('krem', .75); g.position.set(q.x || 0, 0, q.z == null ? -.5 : q.z); g.rotation.y = q.r ? q.r * D : (q.d || 1) < 0 ? Math.PI : 0;
      const R = (a, b, r, m) => { const o = rod(m || st, r || .017); o.set(v3(...a), v3(...b)); g.add(o); };
      for (const s of [1, -1]) g.add(BX(.045, H, .14, mt('bila', .6), x0 + s * w, H / 2, z - d * .02, .01)); for (let i = 0; i < 14; i++) g.add(CY(.0175, w * 2, mt('pricka', .6), x0, .16 + i * .157, z, 'x'));
      if (q.hr) { const y = q.y || 2.2, b = z + d * .5, m = mt('steel', .3, .65); g.add(CY(.0155, .92, m, x0, y, b, 'x')); for (const s of [1, -1]) { R([x0 + s * .46, y, b], [x0 + s * .74, y - .07, b], .0155, m); R([x0 + s * .3, y, b], [x0 + s * .3, y + .03, b + d * .22], .0145, m); R([x0 + s * .3, y - .06, z + d * .03], [x0 + s * .3, y - .015, b - d * .01]); R([x0 + s * .3, y - .44, z + d * .03], [x0 + s * .3, y - .03, b - d * .05]); R([x0 + s * .3, y - .46, z + d * .03], [x0 + s * .3, y + .02, z + d * .03], .02); } R([x0 - .3, y - .44, z + d * .03], [x0 + .3, y - .44, z + d * .03], .014); }
      if (q.op) { const y = q.oy || 1.22; g.add(BX(.27, .34, .06, kr, x0, y + .19, z + d * .09, .03)); for (const s of [1, -1]) { const x = x0 + s * .275; R([x, y - .05, z + d * .02], [x, y - .05, z + d * .58], .02); R([x, y - .32, z + d * .02], [x, y - .06, z + d * .34], .016); R([x, y - .36, z + d * .02], [x, y + .1, z + d * .02], .02); g.add(BX(.125, .065, .34, kr, x, y + .0, z + d * .29, .03)); R([x, y - .03, z + d * .53], [x, y + .15, z + d * .53], .018, mt('cerna', .8)); R([x, y - .05, z + d * .56], [x, y - .05, z + d * .74], .019, mt('cerna', .8)); } R([x0 - .275, y - .34, z + d * .02], [x0 + .275, y - .34, z + d * .02], .014); }
      return { o: g };
    },
    /* závěsný systém: jeden popruh od hrazdy, dole dva k madlům; n = ve smyčkách jsou nohy, j = jen jedna noha */
    trx: q => { const g = new T.Group(), c = mt('koral', .8), k = mt('cerna', .85), a = rod(c, .011), L = [rod(k, .008), rod(k, .008)], h = [CY(.015, .13, mt('cerna', .8)), CY(.015, .13, mt('cerna', .8))], P0 = v3(...q.p), F = [rod(c, .009), rod(c, .009)]; g.add(a, ...L); if (q.n) g.add(...F); else g.add(...h); return { o: g, up: J => { const E = [1, -1].map(s => { const X = J.sd[s]; return q.n ? X.an.clone().add(v3(0, .035, 0)).addScaledVector(X.toe, .02) : X.hc.clone(); }); if (q.j) { const i = (q.j < 0) !== !!q.m ? 1 : 0; E[1 - i] = E[i].clone().add(v3(.03, 0, 0)); } const m = E[0].clone().lerp(E[1], .5), J0 = P0.clone().lerp(m, q.n ? .55 : .45); a.set(P0, J0); [0, 1].forEach(i => { L[i].set(J0, E[i]); if (q.n) { const k = q.j ? ((q.j < 0) !== !!q.m ? 1 : 0) : i, X = J.sd[k ? -1 : 1]; F[i].set(E[i], X.an.clone().add(v3(0, -.045, 0)).addScaledVector(X.toe, .03)); } else { const X = J.sd[i ? -1 : 1]; holdX(h[i], X.hc, X.grip, X.fd); h[i].matrix.multiply(new T.Matrix4().makeRotationZ(Math.PI / 2)); } }); } }; },
    /* gumy s madly: z pevného bodu na žebřinách, nebo zpod chodidel (bez p) */
    gumy: q => { const g = new T.Group(), m = mt(q.c || 'lim', .6), a = rod(m, .0075), b = rod(m, .0075), h = [CY(.016, .12, mt('cerna', .8)), CY(.016, .12, mt('cerna', .8))]; g.add(a, b, ...h); const an = q.p ? v3(...q.p) : null, wd = v3(q.w || 0, 0, 0); return { o: g, up: J => { const L0 = an ? an.clone().add(wd) : J.sd[1].an.clone().add(v3(0, -.07, .03)), R0 = an ? an.clone().sub(wd) : J.sd[-1].an.clone().add(v3(0, -.07, .03)); [1, -1].forEach((s, i) => { const X = J.sd[s]; holdX(h[i], X.hc, X.grip, X.fd); h[i].matrix.multiply(new T.Matrix4().makeRotationZ(Math.PI / 2)); }); a.set(L0, J.sd[1].hc); b.set(R0, J.sd[-1].hc); } }; },
    gumaRuce: q => { const o = rod(mt(q.c || 'lim', .6), .008); return { o, up: J => o.set(J.sd[1].hc, J.sd[-1].hc) }; },
    /* smyčka kolem kotníku (levá noha; zrcadlí se), druhý konec na žebřinách */
    gumaNoha: q => { const g = new T.Group(), m = mt(q.c || 'lim', .6), a = rod(m, .0085), r = mesh(new T.TorusGeometry(.052, .011, 8, 26), mt('cerna', .8)); r.matrixAutoUpdate = false; g.add(a, r); const an = v3(...q.p); return { o: g, up: J => { const X = J.sd[q.m ? -1 : 1], P = X.an.clone().addScaledVector(X.sd1, -.03), y = X.sd1.clone(), x = safeN(ortho(v3(1, 0, 0), y), v3(0, 0, 1)), z = v3().crossVectors(x, y); a.set(an, P); r.matrix.makeBasis(x, z, y).setPosition(P); } }; },
    gumaKrk: () => { /* smyčka: pod chodidly, po hrudníku nahoru a za krkem */ const g = new T.Group(), m = mt('tyrkys', .85), R0 = [1, -1].map(s => [s, rod(m, .013), rod(m, .013), rod(m, .013), rod(m, .013)]), z = rod(m, .013); R0.forEach(r => g.add(...r.slice(1))); g.add(z); return { o: g, up: J => { const at = (k, x, y, d) => { const t = J.at(k); return v3(x, y, d).applyQuaternion(t.q).add(t.c); }, B0 = []; for (const [s, a, b, c, d] of R0) { const F = J.sd[s].an.clone().add(v3(-s * .015, -.075, .05)), P1 = at(.3, s * .085, 0, .128), P2 = at(.41, s * .088, .012, .075), P3 = at(.45, s * .08, .012, -.035), P4 = at(.455, s * .035, .012, -.082); a.set(F, P1); b.set(P1, P2); c.set(P2, P3); d.set(P3, P4); B0.push(P4); } z.set(B0[0], B0[1]); } }; },
    cinkaKycle: q => { const a = dumbbell(q.s || 1.7); return { o: a, up: J => holdX(a, J.pel.clone().add(v3(0, .03, .165).applyQuaternion(J.qP)), v3(1, 0, 0).applyQuaternion(J.qP)) }; },
    /* dva kettlebelly: visí v rukou, nebo leží na předloktí (rack); one = jen v jedné ruce */
    kettle2: q => { const G = new T.Group(), mk1 = () => { const g = new T.Group(), b = mesh(new T.SphereGeometry(.085, 28, 20), mt('plate2', .5)), h = mesh(new T.TorusGeometry(.043, .013, 10, 24, Math.PI * 1.3), mt('steel', .4, .5)); b.position.y = -.125; h.rotation.z = -Math.PI * .15; h.position.y = -.035; g.add(b, h, CY(.05, .012, mt('plate', .6), 0, -.125, .082, 'z')); g.matrixAutoUpdate = false; return g; }, S2 = q.one ? [q.m ? -1 : 1] : [1, -1], K = S2.map(mk1); G.add(...K); return { o: G, mir: 1, up: J => S2.forEach((s, i) => { const X = J.sd[s]; let y, p = X.hc.clone(); if (q.rack) { y = X.wr.clone().sub(X.el).normalize().multiplyScalar(1).add(v3(-s * .75, 0, -.55)).normalize(); p.add(v3(-s * .012, -.004, .012)); } else y = q.kym ? X.fd.clone().negate() : v3(0, 1, 0); const x = safeN(ortho(X.grip, y), v3(1, 0, 0)), z = v3().crossVectors(x, y); K[i].matrix.makeBasis(x, y, z).setPosition(p); }) }; },
    /* stojací boxovací pytel; po zásahu se zhoupne */
    pytel: q => { const G = new T.Group(), g = new T.Group(), z = q.z || .9, r = .19, m = mt('cerna', .5); G.position.set(q.x || 0, 0, z); G.add(CY(.27, .07, mt('cerna', .7), 0, .035, 0), CY(.22, .1, mt('cerna', .7), 0, .11, 0, null, .19)); g.add(CY(r, 1.52, m, 0, .92, 0)); const top = mesh(new T.SphereGeometry(r, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), m); top.scale.y = .3; top.position.y = 1.68; g.add(top); [[1.32, .11], [1.16, .05], [.42, .05]].forEach(([y, h]) => g.add(CY(r + .002, h, mt('plate', .55), 0, y, 0))); G.add(g); return { o: G, up: J => { let p = 0; for (const s of [1, -1]) for (const c of [J.sd[s].hc, J.sd[s].an.clone().addScaledVector(J.sd[s].toe, .08), J.sd[s].kn]) { const dx = c.x - (q.x || 0), dz = c.z - z, l = Math.hypot(dx, dz); if (c.y > .3) p = Math.max(p, r + .055 - l); } g.rotation.x = cl(p, 0, .12) * 1.1; } }; },
    /* boxovací rukavice na obou rukou */
    rukavice: () => { const g = new T.Group(), H = [1, -1].map(() => { const h = new T.Group(), m = mt('plate', .42), a = mesh(new T.SphereGeometry(.07, 30, 22), m), b = mesh(new T.SphereGeometry(.032, 18, 14), m); a.scale.set(1, 1.16, .94); a.position.y = .012; b.scale.set(.85, 1.45, .85); b.position.set(0, .012, .056); h.add(a, b, CY(.05, .07, mt('wall', .8), 0, -.085, 0, null, .046)); g.add(h); return h; }); return { o: g, up: J => [1, -1].forEach((s, i) => { const X = J.sd[s], u = X.wr.clone().sub(X.el).normalize(); holdX(H[i], X.wr.clone().addScaledVector(u, .062), X.grip, u); }) }; },
    /* velký míč: volně, za zády u zdi, pod patami nebo pod holeněmi */
    velkymic: q => { const r = q.s || .31, o = mesh(new T.SphereGeometry(r, 44, 32), mt(q.c || 'lim', .42)); o.position.set(q.x || 0, q.y || r, q.z || 0); const u = { zada: J => { const c = J.at(.17); o.position.copy(c.c).add(v3(0, 0, -(r + .115)).applyQuaternion(c.q)); if (q.zz != null) o.position.z = q.zz + r; }, paty: J => { const m = J.sd[1].an.clone().lerp(J.sd[-1].an, .5); o.position.set(0, r, m.z + (q.dz || 0)); }, holene: J => { const a = J.sd[1], b = J.sd[-1], m = a.an.clone().lerp(b.an, .5).lerp(a.kn.clone().lerp(b.kn, .5), .25); o.position.set(0, r, m.z); } }[q.k]; return u ? { o, up: u } : { o }; },
    podlozka: q => { const o = BX(q.w || .68, .018, q.d || 1.9, mt('mat', .95), q.x || 0, .007, q.z || 0, .008); o.castShadow = false; if (q.r) o.rotation.y = q.r * D; return { o }; },
    cinky: q => { const a = dumbbell(q.s), b = dumbbell(q.s), g = new T.Group(); g.add(a, b); return { o: g, up: J => { holdX(a, J.sd[1].hc, J.sd[1].grip); holdX(b, J.sd[-1].hc, J.sd[-1].grip); } }; },
    cinkaL: q => { const a = dumbbell(q.s); return { o: a, up: J => holdX(a, J.sd[q.m ? -1 : 1].hc, J.sd[q.m ? -1 : 1].grip), mir: 1 }; },
    cinkaR: q => { const a = dumbbell(q.s); return { o: a, up: J => holdX(a, J.sd[q.m ? 1 : -1].hc, J.sd[q.m ? 1 : -1].grip), mir: 1 }; },
    cinka1: q => { const a = dumbbell(q.s || 1.2); return { o: a, up: J => holdX(a, J.mid.clone().add(v3(...(q.off || [0, 0, 0]))), v3(...(q.ax || [0, 1, 0])).applyQuaternion(q.loc ? J.qT : new T.Quaternion())) }; },
    osa: q => { const a = barbell(q.s, q.len); return { o: a, up: J => { const x = J.sd[1].hc.clone().sub(J.sd[-1].hc); holdX(a, J.mid, x); } }; },
    osaZada: q => { const a = barbell(q.s); return { o: a, up: J => { const p = J.at(.44); holdX(a, p.c.clone().add(v3(0, .035, -.1).applyQuaternion(p.q)), v3(1, 0, 0).applyQuaternion(p.q)); } }; },
    osaKycle: q => { const a = barbell(q.s); return { o: a, up: J => holdX(a, J.pel.clone().add(v3(0, .02, .145).applyQuaternion(J.qP)), v3(1, 0, 0).applyQuaternion(J.qP)) }; },
    kettlebell: () => { const g = new T.Group(), b = mesh(new T.SphereGeometry(.085, 28, 20), mt('plate2', .5)); b.position.y = -.125; const h = mesh(new T.TorusGeometry(.043, .013, 10, 24, Math.PI * 1.3), mt('steel', .4, .5)); h.rotation.z = -Math.PI * .15; h.position.y = -.035; const c = CY(.05, .012, mt('plate', .6), 0, -.125, .082, 'z'); g.add(b, h, c); return { o: g, up: J => { const d = J.sd[1].fd.clone().add(J.sd[-1].fd).normalize(), y = d.clone().negate(), x = safeN(ortho(v3(1, 0, 0), y), v3(1, 0, 0)), z = v3().crossVectors(x, y); g.matrixAutoUpdate = false; g.matrix.makeBasis(x, y, z).setPosition(J.mid.clone().addScaledVector(d, -.005)); } }; },
    lavice: q => { /* lavice podél Z; q.a = sklon opěrky, hlava směřuje do −Z */
      const g = new T.Group(), a = (q.a || 0) * D, h = q.h || .43, z0 = q.z || 0, x0 = q.x || 0; const seat = BX(.28, .07, q.a ? .36 : 1.18, mt('pad', .8), x0, h - .035, q.a ? z0 + .2 : z0, .025); g.add(seat);
      if (q.a) { const b = new T.Group(); b.position.set(x0, h - .035, z0 - .0); const p = BX(.28, .07, .78, mt('pad', .8), 0, 0, -.4, .025); b.add(p); b.rotation.x = a; g.add(b); g.add(CY(.018, h * .9 + Math.sin(a) * .35, mt('frame', .5, .3), x0, (h * .9 + Math.sin(a) * .35) / 2, z0 - .45)); if (q.v) { g.add(BX(.05, .05, .34, mt('frame', .5, .3), x0, h - .06, z0 + .5, .01)); for (const s of [1, -1]) g.add(CY(.055, .17, mt('cerna', .95), x0 + s * .11, h - .02, z0 + .64, 'x')); } }
      g.add(BX(.05, .05, q.a ? .9 : 1.0, mt('frame', .5, .3), x0, h - .11, z0 - (q.a ? .1 : 0), .01)); if (q.o) g.rotation.y = Math.PI; for (const s of [1, -1]) { g.add(BX(.05, h - .12, .05, mt('frame', .5, .3), x0, (h - .12) / 2, z0 + s * .42 * (q.a ? .75 : 1) - (q.a ? .1 : 0), .01)); g.add(BX(.42, .04, .05, mt('frame', .5, .3), x0, .02, z0 + s * .42 * (q.a ? .75 : 1) - (q.a ? .1 : 0), .01)); } return { o: g }; },
    lavicka: q => { const g = new T.Group(), h = q.h || .42; g.add(BX(q.l || 1.1, .07, .3, mt('pad', .8), q.x || 0, h - .035, q.z || 0, .025)); for (const s of [1, -1]) g.add(BX(.05, h - .07, .24, mt('frame', .5, .3), (q.x || 0) + s * (q.l || 1.1) * .4, (h - .07) / 2, q.z || 0, .01)); return { o: g }; },
    stojany: q => { const g = new T.Group(), z = q.z || -.18, h = q.h || 1.45, w = q.w || .62; for (const s of [1, -1]) { g.add(BX(.06, h, .06, mt('frame', .5, .3), s * w, h / 2, z, .01)); g.add(BX(.06, .04, .6, mt('frame', .5, .3), s * w, .02, z, .01)); g.add(BX(.05, .03, .12, mt('plate', .5), s * w, h - .12, z + .07, .008)); } g.add(BX(w * 2, .05, .05, mt('frame', .5, .3), 0, .1, z - .24, .01)); return { o: g }; },
    hrazda: q => { const g = new T.Group(), y = q.y || 2.2, z = q.z || 0, w = .78; g.add(CY(.016, w * 2, mt('steel', .35, .6), 0, y, z, 'x')); for (const s of [1, -1]) { g.add(BX(.06, y, .06, mt('frame', .5, .3), s * w, y / 2, z - .22, .01)); g.add(BX(.05, .05, .24, mt('frame', .5, .3), s * w, y, z - .11, .01)); g.add(BX(.06, .04, 1.0, mt('frame', .5, .3), s * w, .02, z - .12, .01)); } g.add(BX(w * 2, .05, .05, mt('frame', .5, .3), 0, .1, z - .5, .01)); return { o: g }; },
    bradla: q => { const g = new T.Group(), y = q.y || 1.15; for (const s of [1, -1]) { g.add(CY(.018, .62, mt('steel', .35, .6), s * .29, y, 0, 'z')); g.add(BX(.055, y, .055, mt('frame', .5, .3), s * .29, y / 2, -.3, .01)); g.add(BX(.055, .04, .9, mt('frame', .5, .3), s * .29, .02, -.05, .01)); } g.add(BX(.6, .05, .05, mt('frame', .5, .3), 0, .3, -.3, .01)); return { o: g }; },
    kladka: q => { /* věž s kladkou: q.p = kde je kladka [x,y,z], lanko vede k rukám */
      const g = new T.Group(), P0 = v3(...q.p), z = P0.z, back = Math.sign(z || 1), h = q.h || 2.2, zz = z + back * .1; for (const s of [1, -1]) g.add(BX(.05, h, .05, mt('frame', .5, .3), P0.x + s * .2, h / 2, zz, .01)); g.add(BX(.46, .06, .06, mt('frame', .5, .3), P0.x, h, zz, .01)); g.add(BX(.5, .05, .5, mt('frame', .5, .3), P0.x, .025, zz, .01)); const st = new T.Group(); for (let i = 0; i < 7; i++) st.add(BX(.3, .05, .1, mt(i ? 'plate2' : 'plate', .6), P0.x, .1 + i * .056, zz, .006)); g.add(st); g.add(CY(.04, .03, mt('steel', .4, .5), P0.x, P0.y, z, 'x'));
      const r = rod(mt('rubber', .8), .005); g.add(r); const bar = q.bar ? CY(.013, q.bar, mt('steel', .35, .6)) : q.lano ? new T.Group() : null; if (bar) g.add(bar); const r2 = q.lano ? [rod(mt('wood', .9), .011), rod(mt('wood', .9), .011)] : null; if (r2) g.add(...r2); let l0 = null;
      return { o: g, up: J => { const m = q.one ? J.sd[q.m ? -q.one : q.one].hc : J.mid, d = m.clone().sub(P0), l = d.length(); const top = q.lano ? m.clone().addScaledVector(d.clone().normalize(), -.12) : m; r.set(P0, top); if (r2) { r2[0].set(top, J.sd[1].hc); r2[1].set(top, J.sd[-1].hc); } else if (bar) { const x = J.sd[1].hc.clone().sub(J.sd[-1].hc).normalize(), y = safeN(ortho(d.clone().normalize(), x), v3(0, 0, 1)); bar.matrixAutoUpdate = false; bar.matrix.makeBasis(y.clone(), x, v3().crossVectors(y, x)).setPosition(m); } if (l0 == null) l0 = q.l0 || l; st.position.y = cl(l - l0, 0, .8); } }; },
    sedatko: q => { const g = new T.Group(), z = q.z || 0, h = q.h || .45; g.add(BX(.36, .07, .36, mt('pad', .8), 0, h - .035, z, .025)); g.add(BX(.06, h - .07, .06, mt('frame', .5, .3), 0, (h - .07) / 2, z, .01)); g.add(BX(.4, .04, .5, mt('frame', .5, .3), 0, .02, z, .01)); if (q.back) { const b = BX(.32, .62, .07, mt('pad', .8), 0, h + .32, z - .21, .025); b.rotation.x = -(q.ba || 6) * D; g.add(b); g.add(BX(.05, .5, .05, mt('frame', .5, .3), 0, h + .1, z - .28, .01)); } if (q.kn) for (const s of [1, -1]) g.add(CY(.05, .16, mt('pad', .8), s * .1, q.kn, z + .3, 'x')); return { o: g }; },
    valec: q => { /* válec stroje na předkopávání a zakopávání: drží se kotníků */ const g = CY(.045, .42, mt('pad', .8)), a = rod(mt('frame', .5, .3), .018), G = new T.Group(), piv = v3(...q.p); G.add(g, a); return { o: G, up: J => { const m = J.sd[1].an.clone().lerp(J.sd[-1].an, .5).add(J.sd[1].lz.clone().multiplyScalar(q.s || .08)); g.position.copy(m); g.rotation.z = Math.PI / 2; a.set(piv.clone().add(v3(.24, 0, 0)), m.clone().add(v3(.24, 0, 0))); } }; },
    legpress: () => { const g = new T.Group(); g.add(BX(.42, .08, .4, mt('pad', .8), 0, .3, -.05, .025)); const b = BX(.42, .08, .75, mt('pad', .8), 0, .56, -.42, .025); b.rotation.x = 42 * D; g.add(b); for (const s of [1, -1]) { const r = BX(.05, .05, 1.7, mt('steel', .4, .5), s * .27, .72, .72, .01); r.rotation.x = -38 * D; g.add(r); } g.add(BX(.6, .05, .06, mt('frame', .5, .3), 0, .03, -.6, .01)); g.add(BX(.6, .05, .06, mt('frame', .5, .3), 0, .03, 1.2, .01)); g.add(BX(.06, 1.2, .06, mt('frame', .5, .3), .27, .6, 1.3, .01)); g.add(BX(.06, 1.2, .06, mt('frame', .5, .3), -.27, .6, 1.3, .01)); const pl = new T.Group(), p = BX(.56, .5, .04, mt('plate2', .6), 0, 0, 0, .01); pl.add(p); for (const s of [1, -1]) pl.add(CY(.16, .06, mt('plate', .55), s * .36, 0, .06, 'x')); g.add(pl); return { o: g, up: J => { const m = J.sd[1].an.clone().lerp(J.sd[-1].an, .5), d = v3(0, Math.sin(38 * D), Math.cos(38 * D)); pl.position.copy(m.clone().addScaledVector(d, .1).add(v3(0, .02, 0))); pl.rotation.x = -38 * D; } }; },
    pecdeck: q => { const g = new T.Group(); g.add(BX(.06, 1.75, .06, mt('frame', .5, .3), 0, .87, -.34, .01)); g.add(BX(.7, .05, .06, mt('frame', .5, .3), 0, 1.72, -.3, .01)); const A = [1, -1].map(s => { const r = rod(mt('frame', .5, .3), .018), p = CY(.03, .22, mt('pad', .8)); g.add(r, p); return { s, r, p }; }); return { o: g, up: J => A.forEach(({ s, r, p }) => { const h = J.sd[s].hc; p.position.copy(h); r.set(v3(s * .3, 1.72, -.28), h.clone().add(v3(0, .11, 0))); }) }; },
    zidle: q => { const g = new T.Group(), w = mt('wood', .75), h = .45, y0 = (q.r || 0) * D; g.add(BX(.44, .04, .42, w, 0, h - .02, 0, .015)); for (const x of [1, -1]) { g.add(CY(.017, h, w, x * .18, h / 2, .17)); g.add(CY(.017, .95, w, x * .18, .475, -.19)); } g.add(BX(.4, .1, .025, w, 0, .87, -.19, .012)); g.add(BX(.4, .06, .02, w, 0, .68, -.19, .01)); g.position.set(q.x || 0, 0, q.z || 0); g.rotation.y = y0; return { o: g }; },
    bedna: q => ({ o: BX(q.w || .62, q.h || .4, q.d || .42, mt('wood', .85), q.x || 0, (q.h || .4) / 2, q.z || 0, .02) }),
    mic: q => { const o = mesh(new T.SphereGeometry(q.s || .3, 36, 26), mt(q.c || 'plate', .45)); o.position.set(q.x || 0, q.y || q.s || .3, q.z || 0); return { o }; },
    micek: q => { const o = mesh(new T.SphereGeometry(q.s || .085, 28, 20), mt('plate', .5)); return { o, up: J => o.position.copy(J.sd[1].kn.clone().lerp(J.sd[-1].kn, .5).add(v3(0, q.dy || 0, q.dz || 0))) }; },
    zed: q => { const o = BX(2.2, 2.3, .05, mt('wall', .95), q.x || 0, 1.15, q.z || 0, .01); if (q.r) o.rotation.y = q.r * D; o.castShadow = false; return { o }; },
    zarubne: q => { const g = new T.Group(); g.add(BX(.1, 2.15, .14, mt('wood', .85), q.x, 1.07, q.z || 0, .01)); return { o: g, mir: 1 }; },
    guma: q => { /* guma z pevného bodu nebo zpod chodidel do rukou */ const g = new T.Group(), m = mt('plate', .75), a = rod(m, .008), b = rod(m, .008); g.add(a, b); const an = q.p ? v3(...q.p) : null; if (an && q.post !== 0) { g.add(BX(.07, Math.max(an.y + .15, .3), .07, mt('wood', .85), an.x, Math.max(an.y + .15, .3) / 2, an.z + Math.sign(an.z || 1) * .05, .01)); } return { o: g, up: J => { const L0 = an || J.sd[1].an.clone().add(v3(0, -.07, .03)), R0 = an || J.sd[-1].an.clone().add(v3(0, -.07, .03)); a.set(L0, J.sd[1].hc); b.set(R0, J.sd[-1].hc); } }; },
    gumaKolena: () => { const o = mesh(new T.TorusGeometry(.11, .012, 10, 36), mt('plate', .75)); o.matrixAutoUpdate = false; return { o, up: J => { const a = J.sd[1], b = J.sd[-1], pa = a.hip.clone().lerp(a.kn, .8), pb = b.hip.clone().lerp(b.kn, .8), x = pa.clone().sub(pb), l = x.length(); x.multiplyScalar(1 / l); const y = safeN(ortho(a.kn.clone().sub(a.hip), x), v3(0, 1, 0)), z = v3().crossVectors(x, y); o.matrix.makeBasis(x.clone().multiplyScalar((l / 2 + .07) / .11), z.clone().multiplyScalar(.07 / .11), y).setPosition(pa.lerp(pb, .5)); } }; },
    gumaShyb: q => { const g = new T.Group(), m = mt('tyrkys', .85), a = rod(m, .014), b = rod(m, .014); g.add(a, b); return { o: g, up: J => { const P0 = v3(0, q.y, 0), k = J.sd[1].kn.clone().lerp(J.sd[-1].kn, .5).add(v3(0, -.03, .02)); a.set(P0.clone().add(v3(.04, 0, 0)), k.clone().add(v3(.07, 0, 0))); b.set(P0.clone().add(v3(-.04, 0, 0)), k.clone().add(v3(-.07, 0, 0))); } }; },
    zavesy: q => { const g = new T.Group(), m = mt('rubber', .85), a = rod(m, .008), b = rod(m, .008), P0 = v3(...q.p); g.add(a, b); const h = [CY(.014, .13, mt('plate', .6)), CY(.014, .13, mt('plate', .6))]; g.add(...h); return { o: g, up: J => { [1, -1].forEach((s, i) => { const X = J.sd[s]; holdX(h[i], X.hc, X.grip, X.fd); h[i].matrix.multiply(new T.Matrix4().makeRotationZ(Math.PI / 2)); }); a.set(P0, J.sd[1].hc); b.set(P0, J.sd[-1].hc); } }; },
    kolecko: () => { const g = new T.Group(); g.add(CY(.09, .05, mt('plate', .6), 0, 0, 0, 'x')); g.add(CY(.013, .34, mt('steel', .35, .6), 0, 0, 0, 'x')); return { o: g, up: J => { g.position.copy(J.mid); } }; },
    svihadlo: () => { const G = new T.Group(), m = mt('plate', .7), segs = Array.from({ length: 18 }, () => rod(m, .006)); G.add(...segs); return { o: G, up: (J, t) => { const a = J.sd[1].hc, b = J.sd[-1].hc, th = -t * Math.PI * 2, pt = u => { const x = a.clone().lerp(b, u), s = Math.sin(u * Math.PI), R = 1.02 * Math.pow(s, .55); x.x *= 1 + .5 * s; return x.add(v3(0, -Math.cos(th) * R, Math.sin(th) * R)); }; segs.forEach((g, i) => g.set(pt(i / 18), pt((i + 1) / 18))); } }; },
    pas: () => { const g = new T.Group(); g.add(BX(.62, .1, 1.55, mt('frame', .6), 0, -.05, .05, .03)); g.add(BX(.48, .012, 1.42, mt('rubber', .95), 0, .002, .05, .004)); for (const s of [1, -1]) g.add(BX(.05, 1.15, .06, mt('frame', .5, .3), s * .33, .52, .78, .015)); g.add(BX(.72, .2, .06, mt('plate2', .6), 0, 1.12, .8, .03)); const r = CY(.018, .7, mt('steel', .4, .5), 0, .95, .7, 'x'); g.add(r); return { o: g }; },
    rotoped: () => { const g = new T.Group(), f = mt('frame', .5, .3); g.add(BX(.5, .05, .07, f, 0, .03, -.45, .01)); g.add(BX(.5, .05, .07, f, 0, .03, .5, .01)); g.add(BX(.07, .07, 1, f, 0, .08, .02, .02)); const st = BX(.06, .8, .06, f, 0, .48, -.24, .015); st.rotation.x = -.18; g.add(st); g.add(BX(.2, .06, .26, mt('pad', .8), 0, .885, -.3, .028)); const hb = BX(.06, 1.02, .06, f, 0, .58, .42, .015); hb.rotation.x = .16; g.add(hb); g.add(CY(.016, .44, mt('steel', .4, .5), 0, 1.12, .42, 'x')); g.add(BX(.2, .13, .03, mt('plate2', .6), 0, 1.2, .5, .02)); const w = CY(.21, .06, mt('plate', .5), 0, .36, .28, 'x'); g.add(w); const c = [rod(mt('steel', .4, .5), .012), rod(mt('steel', .4, .5), .012)]; g.add(...c); return { o: g, up: J => { [1, -1].forEach((s, i) => { const a = J.sd[s].an.clone().add(v3(0, -.075, .05)); c[i].set(v3(s * .06, .36, .12), v3(s * .06, a.y, a.z)); }); } }; },
    /* cesta venku: kamínky po krajích ubíhají dozadu, k = o kolik roztečí za jednu smyčku */
    cesta: q => { const g = new T.Group(), n = 8, d = .42, L = []; g.add(BX(.9, .012, 3.2, mt('mat', .95), 0, .004, 0, .005)); for (const s of [1, -1]) for (let i = 0; i < n; i++) { const b = BX(.055, .02, .19, mt('wall', .9), s * .37, .01, 0, .008); g.add(b); L.push([b, i + (s > 0 ? 0 : .5)]); } return { o: g, up: (J, t) => L.forEach(([b, i]) => { const N = n * d, z = ((i * d - t * d * (q.k || 3)) % N + N) % N - N / 2; b.position.z = z; b.scale.setScalar(Math.max(.001, cl((1.62 - Math.abs(z)) / .4, 0, 1))); }) }; },
    plocha: q => ({ o: BX(q.w || .3, q.h || .1, q.d || .3, mt(q.c || 'wood', .85), q.x || 0, q.y || .05, q.z || 0, .02) })
  };

  /* ---------- pohyb: přehrání klíčových poloh ---------- */
  const EASE = { s: x => x * x * (3 - 2 * x), l: x => x, o: x => 1 - (1 - x) * (1 - x), i: x => x * x, f: x => .5 * x + .5 * x * x * (3 - 2 * x) };
  function clip(an) { /* připravit pohyb: délka smyčky a místa klíčů */
    if (an._c) return an._c;
    let c;
    if (an.fn) c = { T: an.T || 2, fn: an.fn, marks: (an.marks || []).map(m => ({ t: m[0] * (an.T || 2), l: m[1] || '', br: m[2] || '' })) };
    else { let t = 0; const K = an.k.map(([d, h, pose, l, br, e]) => { const o = { a: t, b: t + d, c: t + d + h, pose, l: l || '', br: br || '', e: EASE[e || an.e || 's'] }; t += d + h; return o; }); c = { T: t, K, marks: K.map(q => ({ t: q.a, l: q.l, br: q.br })) }; }
    c.reps = an.reps || 1;
    Object.defineProperty(an, '_c', { value: c, enumerable: false }); return c;
  }
  function jointsAt(an, t, mir) {
    const c = clip(an); t = ((t % c.T) + c.T) % c.T; const M = mir ? mirror : x => x;
    if (c.fn) { const p = M(c.fn(t / c.T)); return solve(p, p, 0); }
    let i = c.K.findIndex(q => t < q.c); if (i < 0) i = c.K.length - 1; const q = c.K[i], p = c.K[(i + c.K.length - 1) % c.K.length];
    return solve(M(p.pose), M(q.pose), t >= q.b ? 1 : q.e(q.b > q.a ? (t - q.a) / (q.b - q.a) : 1));
  }
  const PTS = J => { const o = [J.head, J.head.clone().add(v3(0, .12, 0).applyQuaternion(J.qH)), J.neck, J.pel]; for (const s of [1, -1]) { const X = J.sd[s]; o.push(X.sh, X.el, X.hc, X.kn, X.an, X.an.clone().addScaledVector(X.toe, .16)); } return o; };
  /* kam se dívat, aby se vešel celý pohyb */
  function extent(an, mir) {
    const key = mir ? '_xm' : '_x'; if (an[key]) return an[key];
    const c = clip(an), pts = []; const osa = (an.props || []).find(q => /^osa/.test(q[0]));
    for (let i = 0; i < 14; i++) { const J = jointsAt(an, c.T * i / 14, mir); for (const p of PTS(J)) pts.push(p); if (osa) { const m = osa[0] === 'osa' ? J.mid : osa[0] === 'osaZada' ? J.at(.44).c : J.pel, x = v3(((osa[1] || {}).len || 1.75) / 2 - .16, 0, 0); pts.push(m.clone().add(x), m.clone().sub(x)); } }
    for (const e of an.ext || []) pts.push(v3(mir ? -e[0] : e[0], e[1], e[2]));
    Object.defineProperty(an, key, { value: pts, enumerable: false }); return pts;
  }
  function fit(pts, yaw, pitch, fov, aspect, pad) {
    const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), dir = v3(sy * cp, sp, cy * cp), right = v3(cy, 0, -sy), up = v3().crossVectors(dir, right);
    let r0 = 9, r1 = -9, u0 = 9, u1 = -9; const q = pts.map(p => { const r = p.dot(right), u = p.dot(up), f = p.dot(dir); r0 = Math.min(r0, r); r1 = Math.max(r1, r); u0 = Math.min(u0, u); u1 = Math.max(u1, u); return [r, u, f]; });
    const cr = (r0 + r1) / 2, cu = (u0 + u1) / 2, ty = Math.tan(fov * D / 2), tx = ty * aspect, m = .13; let d = 0;
    for (const [r, u, f] of q) d = Math.max(d, (Math.abs(r - cr) + m) / tx + f, (Math.abs(u - cu) + m) / ty + f);
    d *= pad || 1; return { pos: right.clone().multiplyScalar(cr).addScaledVector(up, cu).addScaledVector(dir, d), look: right.clone().multiplyScalar(cr).addScaledVector(up, cu) };
  }

  /* ---------- jeviště ---------- */
  const hasGL = (() => { let v = null; return () => { if (v == null) { try { const c = document.createElement('canvas'); v = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { v = false; } } return v; }; })();
  function lights(sc, sh) {
    sc.add(new T.HemisphereLight('#fff8ee', '#cdb496', 1.75));
    const k = new T.DirectionalLight('#fff3e2', 2.1); k.position.set(2.2, 4.2, 3); k.castShadow = true; k.shadow.mapSize.set(sh, sh); const c = k.shadow.camera; c.left = -2.1; c.right = 2.1; c.top = 2.4; c.bottom = -1.4; c.near = .5; c.far = 11; k.shadow.bias = -.0006; k.shadow.normalBias = .018; k.shadow.radius = 5; sc.add(k);
    const r = new T.DirectionalLight('#ffe0cf', .75); r.position.set(-3, 2.2, -2.6); sc.add(r);
    return k;
  }
  function floorMesh() { const g = new T.Group(), s = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({ opacity: .2, color: '#3a2413' })); s.rotation.x = -Math.PI / 2; s.position.y = -.001; s.receiveShadow = true; g.add(s); return g; }
  function makeProps(list, mir) { const g = new T.Group(), ups = []; for (const q of list || []) { const d = PROPS[q[0]]; if (!d) continue; const o = Object.assign({}, q[1] || {}, mir ? { m: 1 } : {}); if (mir && o.x) o.x = -o.x; if (mir && o.p) o.p = [-o.p[0], o.p[1], o.p[2]]; if (mir && o.r) o.r = -o.r; const r = d(o); g.add(r.o); if (r.up) ups.push(r.up); } return { g, up: (J, t) => ups.forEach(f => f(J, t)) }; }
  const freeGeo = g => g.traverse(o => { if (o.geometry) o.geometry.dispose(); });

  class Stage {
    constructor(canvas, o) {
      o = o || {}; this.cv = canvas; this.fov = o.fov || 27; this.pad = o.pad || 1.06; this.t = 0; this.speed = 1; this.playing = true; this.mir = false; this.an = null; this.rep = 0;
      this.yaw = 30; this.pitch = 8; this.cy = 30; this.cp = 8; this.user = null; this.auto = o.auto !== false; this.hotMap = {}; this.cbs = {}; this.dead = false; this.dpr = Math.min(o.dpr || 2, window.devicePixelRatio || 1); this.sway = 0;
      this.gl = hasGL();
      if (this.gl) {
        try {
          this.R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!o.keep, powerPreference: 'high-performance' });
          this.R.shadowMap.enabled = true; this.R.shadowMap.type = T.PCFSoftShadowMap; this.R.outputColorSpace = T.SRGBColorSpace; this.R.toneMapping = T.NoToneMapping; this.R.setPixelRatio(this.dpr);
          this.sc = new T.Scene(); this.cam = new T.PerspectiveCamera(this.fov, 1, .1, 60); lights(this.sc, o.shadow || 1024); this.sc.add(floorMesh());
        } catch (e) { this.gl = false; }
      }
      if (!this.gl) this.c2 = canvas.getContext('2d');
      if (o.look) this.setLook(o.look);
      this.size(); if (!o.still) { this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas); if (o.drag !== false) this.bindDrag(); this.last = 0; this.raf = requestAnimationFrame(t => this.loop(t)); }
    }
    on(k, f) { this.cbs[k] = f; return this; }
    size(w, h) { w = w || this.cv.clientWidth || 300; h = h || this.cv.clientHeight || 300; if (w === this.w && h === this.h) return; this.w = w; this.h = h; if (this.gl) { this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); } else { this.cv.width = w * this.dpr; this.cv.height = h * this.dpr; } this.snap = true; if (!this.raf) return; }
    setLook(l) { const L = lookOf(l), k = lookKey(L) + (L.glasses ? 'g' : ''); if (k === this.lk) return this; this.lk = k; this.L = L; if (this.gl) { if (this.fig) { this.sc.remove(this.fig.G); this.fig.dispose(); } this.fig = buildFigure(L); this.sc.add(this.fig.G); this.fig.setHot(this.hotMap); } return this; }
    hot(m) { this.hotMap = m || {}; if (this.fig) this.fig.setHot(this.hotMap); return this; }
    /* spustit cvik: an = pohyb, o.mir = druhá strana, o.hot = svaly */
    play(an, o) {
      o = o || {}; const same = this.an === an && this.mir === !!o.mir; this.an = an; this.mir = !!o.mir;
      if (this.L && this.L.shoes === !!an.bos) this.setLook(Object.assign({}, this.L, { shoes: !an.bos }));
      if (!same && this.gl) { if (this.pr) { this.sc.remove(this.pr.g); freeGeo(this.pr.g); } this.pr = makeProps(an.props, this.mir); this.sc.add(this.pr.g); }
      if (o.hot) this.hot(o.hot);
      if (!same || o.reset) { this.t = o.t || 0; this.rep = 0; this.mk = -1; }
      const y = an.cam || [32, 8]; this.yaw = this.mir ? -y[0] : y[0]; this.pitch = y[1] == null ? 8 : y[1]; if (!same && !o.keepCam) { this.user = null; if (o.cut !== false) this.snap = true; }
      return this;
    }
    view(yaw, pitch) { this.user = null; this.yaw = yaw; if (pitch != null) this.pitch = pitch; }
    bindDrag() {
      let id = null, x = 0, y = 0, moved = 0; const c = this.cv; c.style.touchAction = 'pan-y'; c.style.cursor = 'grab';
      c.addEventListener('pointerdown', e => { id = e.pointerId; x = e.clientX; y = e.clientY; moved = 0; this.user = this.user || { y: this.cy, p: this.cp }; });
      c.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - x, dy = e.clientY - y; moved += Math.abs(dx) + Math.abs(dy); if (moved > 6) { try { c.setPointerCapture(id); } catch (q) { /* nic */ } this.user.y -= dx * .55; this.user.p = cl(this.user.p + dy * .25, -4, 70); x = e.clientX; y = e.clientY; } });
      const up = e => { if (e.pointerId !== id) return; id = null; if (moved <= 6 && this.cbs.tap && e.type === 'pointerup') { const b = c.getBoundingClientRect(); this.cbs.tap(this.pick((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height)); } if (moved <= 6) this.user = this.cbs.tap ? this.user : null; };
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    }
    pick(fx, fy) { if (!this.gl || !this.fig) return ''; const r = new T.Raycaster(); r.setFromCamera(new T.Vector2(fx * 2 - 1, 1 - fy * 2), this.cam); const torso = this.fig.parts[0]; torso.geometry.computeBoundingSphere(); this.fig.parts.forEach(p => { if (!p.geometry.boundingSphere) p.geometry.computeBoundingSphere(); p.matrixWorld.copy(p.matrix); }); const h = r.intersectObjects(this.fig.parts, false).filter(z => z.object.visible)[0]; return h ? this.fig.muscleAt(h) : ''; }
    loop(ts) {
      if (this.dead) return; this.raf = requestAnimationFrame(t => this.loop(t));
      const dt = Math.min(.1, (ts - (this.last || ts)) / 1000); this.last = ts; if (document.visibilityState === 'hidden' || !this.cv.isConnected || !this.an) return;
      if (this.playing) this.step(dt * this.speed);
      this.sway += dt; this.draw(dt);
    }
    step(dt) {
      const c = clip(this.an), p = this.t; this.t += dt; const a = Math.floor(p / c.T), b = Math.floor(this.t / c.T);
      if (b > a) { this.rep += (b - a) * c.reps; if (this.cbs.rep) this.cbs.rep(this.rep); }
      const lt = this.t % c.T; let i = -1; c.marks.forEach((m, k) => { if (lt >= m.t) i = k; }); if ((i !== this.mk || b > a) && i >= 0) { this.mk = i; if (this.cbs.phase) this.cbs.phase(c.marks[i], i); }
    }
    draw(dt) {
      const J = jointsAt(this.an, this.t, this.mir); this.J = J;
      const ty = this.user ? this.user.y : this.yaw + (this.auto ? Math.sin(this.sway * .35) * 9 : 0), tp = this.user ? this.user.p : this.pitch, k = this.snap ? 1 : 1 - Math.exp(-(dt || .016) * (this.user ? 14 : 3)); this.snap = false;
      let dy = ty - this.cy; if (!this.user) dy = ((dy + 540) % 360) - 180; this.cy += dy * k; this.cp += (tp - this.cp) * k;
      const F = fit(extent(this.an, this.mir), this.cy, this.cp, this.fov, this.w / this.h, this.pad); this.F = F;
      if (!this.gl) { this.draw2(J, F); return; }
      this.cam.position.copy(F.pos); this.cam.lookAt(F.look); this.cam.updateMatrixWorld();
      if (U.pulse) U.pulse.value = this.flat ? 1 : .8 + .2 * Math.sin(this.sway * 4.2);
      this.fig.update(J); if (this.pr) this.pr.up(J, this.t / clip(this.an).T); this.R.render(this.sc, this.cam);
    }
    /* bod na postavě → místo na obrazovce (pro popisky) */
    screen(name) {
      const J = this.J; if (!J || !this.F) return null; const X = J.sd[1], Y = J.sd[-1], near = X.kn.distanceTo(this.F.pos) < Y.kn.distanceTo(this.F.pos) ? X : Y, m = { hlava: J.head, krk: J.neck, ramena: near.sh, lokty: near.el, ruce: near.hc, hrudnik: J.at(.33).c, zada: J.at(.3).c, bricho: J.at(.15).c, bedra: J.at(.1).c, panev: J.pel, kycle: near.hip, kolena: near.kn, paty: near.an, spicky: near.an.clone().addScaledVector(near.toe, .15), stehna: near.hip.clone().lerp(near.kn, .5), kvad: near.hip.clone().lerp(near.kn, .5), ham: near.hip.clone().lerp(near.kn, .55), hyzde: J.pel.clone().add(v3(0, -.03, -.11).applyQuaternion(J.qP)) }[name]; if (!m) return null;
      const p = m.clone(); if (this.gl) p.project(this.cam); else { const q = this.proj2(p); return { x: q[0] / this.dpr / this.w, y: q[1] / this.dpr / this.h }; } return { x: (p.x + 1) / 2, y: (1 - p.y) / 2 };
    }
    /* náhradní 2D figurka bez WebGL */
    proj2(p) { const F = this.F, d = F.look.clone().sub(F.pos).normalize(), r = v3().crossVectors(d, v3(0, 1, 0)).normalize(), u = v3().crossVectors(r, d), q = p.clone().sub(F.pos), z = q.dot(d), f = this.h * this.dpr / 2 / Math.tan(this.fov * D / 2) / z; return [this.w * this.dpr / 2 + q.dot(r) * f, this.h * this.dpr / 2 - q.dot(u) * f, z, f]; }
    draw2(J, F) {
      const c = this.c2, L = this.L || lookOf(), W = this.w * this.dpr, H = this.h * this.dpr, h = this.hotMap, hot = (...m) => m.some(x => h[x] > .7), S = []; c.clearRect(0, 0, W, H); c.lineCap = 'round'; c.lineJoin = 'round';
      const seg = (a, b, r, col) => { const p = this.proj2(a), q = this.proj2(b); S.push([(p[2] + q[2]) / 2, () => { c.strokeStyle = col; c.lineWidth = r * 2 * (p[3] + q[3]) / 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }]); };
      for (const s of [1, -1]) { const X = J.sd[s]; seg(X.hip, X.kn, .075, hot('kvad', 'ham', 'addukt') ? '#e4452b' : L.shorts); seg(X.kn, X.an, .045, hot('lytka') ? '#e4452b' : L.skin); seg(X.an, X.an.clone().addScaledVector(X.toe, .15), .04, '#fff'); seg(X.sh, X.el, .046, hot('biceps', 'triceps', 'ramena', 'zadram') ? '#e4452b' : L.shirt); seg(X.el, X.wr, .036, hot('predlokti') ? '#e4452b' : L.skin); seg(X.wr, X.hc, .036, L.skin); }
      for (let i = 0; i < 8; i++) seg(J.at(i * .055).c, J.at((i + 1) * .055).c, i < 2 ? .13 : .125, i < 1 ? L.shorts : hot('prsa', 'bricho', 'lats', 'stredzad', 'bedra', 'sikme') ? '#e4452b' : L.shirt); seg(J.neck, J.hb, .045, L.skin); seg(J.head, J.head.clone().add(v3(0, .02, 0)), .115, L.skin);
      const g = this.proj2(v3(J.pel.x, 0, J.pel.z)); c.fillStyle = 'rgba(60,40,20,.14)'; c.beginPath(); c.ellipse(g[0], g[1], .55 * g[3], .12 * g[3], 0, 0, 7); c.fill(); S.sort((a, b) => b[0] - a[0]).forEach(x => x[1]());
    }
    destroy() { this.dead = true; cancelAnimationFrame(this.raf); if (this.ro) this.ro.disconnect(); if (this.gl) { if (this.pr) freeGeo(this.pr.g); if (this.fig) this.fig.dispose(); this.R.dispose(); try { this.R.forceContextLoss(); } catch (e) { /* nic */ } } }
  }

  /* ---------- náhledy do seznamů: jeden skrytý renderer, obrázky se pamatují ---------- */
  const TH = { st: null, cache: new Map(), q: [], run: false };
  function thumbNow(an, look, hot, px) {
    if (!TH.st) { const c = document.createElement('canvas'); c.width = c.height = px; TH.st = new Stage(c, { still: true, keep: true, dpr: 1, shadow: 512, pad: 1.0 }); }
    const s = TH.st; s.size(px, px); s.setLook(Object.assign({}, look, { shoes: !an.bos })); s.flat = true; s.play(an, { hot }); s.auto = false; s.cy = s.yaw; s.cp = s.pitch; s.t = clip(an).T * (an.th == null ? .5 : an.th); s.snap = true; s.draw(); return s.cv.toDataURL('image/webp', .82);
  }
  /* obrázek cviku: vrátí slib s adresou obrázku, kreslí se postupně, ať se seznam neseká */
  function thumb(id, an, look, hot, px = 220) {
    const key = id + '|' + lookKey(lookOf(look)) + '|' + px; if (TH.cache.has(key)) return Promise.resolve(TH.cache.get(key));
    return new Promise(ok => { TH.q.push({ key, an, look, hot, px, ok }); if (!TH.run) { TH.run = true; const tick = () => { const t0 = performance.now(); while (TH.q.length && performance.now() - t0 < 12) { const j = TH.q.shift(); let u = TH.cache.get(j.key); if (!u) { try { u = thumbNow(j.an, j.look, j.hot, j.px); } catch (e) { u = ''; } TH.cache.set(j.key, u); if (TH.cache.size > 420) TH.cache.delete(TH.cache.keys().next().value); } j.ok(u); } if (TH.q.length) requestAnimationFrame(tick); else TH.run = false; }; requestAnimationFrame(tick); } });
  }
  const dropThumbs = () => { TH.q.length = 0; if (TH.st) { TH.st.destroy(); TH.st = null; } };

  return { load, Stage, thumb, dropThumbs, MUS, HAIRC, SKIN, STANDY, B, lookOf, clip, _: { solve, jointsAt, extent, mirror, norm, hasGL, PROPS } };
})();
