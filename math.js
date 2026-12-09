/* Jazykový expres – Matematika pro 7. ročník ZŠ
   Podle učebnice O. Odvárko: Matematika pro 7. ročník ZŠ, 1. díl – Zlomky, celá čísla, racionální čísla (Prometheus).
   Příklady se generují, každý má postup krok za krokem. Vše funguje offline. */
'use strict';
const MATH = (() => {
  /* ===================== čísla a zlomky ===================== */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const P = a => a[Math.floor(Math.random() * a.length)];
  const Q = (n, d = 1) => (d < 0 ? { n: -n, d: -d } : { n, d });
  const red = q => { const g = gcd(q.n, q.d) || 1; return Q(q.n / g, q.d / g); };
  const same = (a, b) => !!a && !!b && a.n * b.d === b.n * a.d;
  const OPF = {
    '+': (a, b) => red(Q(a.n * b.d + b.n * a.d, a.d * b.d)),
    '-': (a, b) => red(Q(a.n * b.d - b.n * a.d, a.d * b.d)),
    '*': (a, b) => red(Q(a.n * b.n, a.d * b.d)),
    ':': (a, b) => (b.n === 0 ? null : red(Q(a.n * b.d, a.d * b.n)))
  };
  const MI = '−';
  function decStr(q) {
    const s = q.n < 0 ? MI : '', n = Math.abs(q.n), d = q.d;
    for (let k = 0; k <= 6; k++) {
      const m = 10 ** k;
      if ((n * m) % d === 0) { const v = String(n * m / d).padStart(k + 1, '0'); return s + (k ? v.slice(0, -k) + ',' + v.slice(-k) : v); }
    }
    return null;
  }

  /* ===================== výrazy ===================== */
  const NQ = (q, o) => Object.assign({ k: 'n', q }, o || {});
  const N = (n, d = 1, o) => NQ(Q(n, d), o);
  const O = (op, a, b, br) => ({ k: 'o', op, a, b, br: !!br });
  const X = { k: 'x' };
  const FX = (top, bot) => ({ k: 'fx', top, bot });
  const EQ = (l, r) => ({ k: 'eq', l, r });
  /* zápis: zlomek 3/4, dělení dvojtečkou, násobení *, záporné číslo v závorce (-3), neznámá x, x/13, 6/x */
  function parse(s) {
    const t = s.replace(/\s+/g, '').match(/\d+\/\d+|x\/\d+|\d+\/x|\d+(?:,\d+)?|x|[-+*:()=]/g) || [];
    let i = 0;
    const peek = () => t[i], next = () => t[i++];
    function factor() {
      const k = next();
      if (k === '(') { const e = expr(); next(); return e.k === 'o' ? Object.assign(e, { br: true }) : e; }
      if (k === '-') { const f = factor(); return f.k === 'n' ? NQ(Q(-f.q.n, f.q.d), { dec: f.dec }) : O('-', N(0), f); }
      if (k === 'x') return X;
      if (/^x\/\d+$/.test(k)) return FX('x', +k.split('/')[1]);
      if (/^\d+\/x$/.test(k)) return FX(+k.split('/')[0], 'x');
      if (k.includes('/')) { const [a, b] = k.split('/').map(Number); return N(a, b); }
      if (k.includes(',')) { const [w, f] = k.split(','); return NQ(Q(+(w + f), 10 ** f.length), { dec: true }); }
      return N(+k);
    }
    function term() { let e = factor(); while (peek() === '*' || peek() === ':') { const op = next(); e = O(op, e, factor()); } return e; }
    function expr() { let e = term(); while (peek() === '+' || peek() === '-') { const op = next(); e = O(op, e, term()); } return e; }
    const l = expr();
    if (peek() === '=') { next(); return EQ(l, expr()); }
    return l;
  }
  const fs = q => (q.d === 1 ? (q.n < 0 ? `(-${-q.n})` : `${q.n}`) : (q.n < 0 ? `(-${-q.n}/${q.d})` : `${q.n}/${q.d}`));
  function ev(e, ops = OPF) {
    if (e.k === 'n') return e.q;
    if (e.k === 'o') { const a = ev(e.a, ops), b = ev(e.b, ops); return a && b ? ops[e.op](a, b) : null; }
    return null;
  }

  /* ===================== zobrazení ===================== */
  const fr = (t, b) => `<span class="fr"><span>${t}</span><span>${b}</span></span>`;
  const par = s => { const t = s.indexOf('class="fr"') >= 0 ? ' tall' : ''; return `<span class="par${t}">(</span>${s}<span class="par${t}">)</span>`; };
  const VX = '<i class="vx">x</i>';
  const OPS = { '+': '+', '-': MI, '*': '·', ':': ':' };
  const opH = o => `<span class="op">${OPS[o] || o}</span>`;
  function hq(q, wrap, dec, f1) {
    let s;
    if (dec && decStr(q)) s = decStr(q);
    else if (q.d === 1 && !f1) s = (q.n < 0 ? MI : '') + Math.abs(q.n);
    else s = (q.n < 0 ? MI : '') + fr(Math.abs(q.n), q.d);
    return wrap && q.n < 0 ? par(s) : s;
  }
  function mixH(q) { const n = Math.abs(q.n), w = Math.floor(n / q.d), r = n % q.d; return (q.n < 0 ? MI : '') + `<span class="mw">${w}</span>` + fr(r, q.d); }
  const ansH = q => hq(q);
  function hx(e, first = true, hl) {
    let s = '';
    switch (e.k) {
      case 'n': s = e.raw ? fr(e.raw[0], e.raw[1]) : hq(e.q, !first && !e.br, e.dec, e.f1); if (e.raw && e.br) s = par(s); break;
      case 'x': s = VX; break;
      case 'fx': s = fr(e.top === 'x' ? VX : e.top, e.bot === 'x' ? VX : e.bot); break;
      case 'cx': s = e.br ? par(e.html) : e.html; break;
      case 'o': s = hx(e.a, e.br ? true : first, hl) + opH(e.op) + hx(e.b, false, hl); if (e.br) s = par(s); break;
      case 'eq': s = hx(e.l, true, hl) + opH('=') + hx(e.r, true, hl); break;
      default: s = '';
    }
    return hl && e === hl ? `<span class="hl">${s}</span>` : s;
  }
  /* malé zlomky v textu: {3/4}, {x/13}, {-2/3} */
  const mt = s => s.replace(/\{(-?)([\dx]+)\/([\dx]+)\}/g, (m, g, a, b) => (g ? MI : '') + fr(a === 'x' ? VX : a, b === 'x' ? VX : b));

  /* ===================== postup krok za krokem ===================== */
  const getAt = (e, p) => p.reduce((n, k) => n[k], e);
  const setAt = (e, p, v) => (p.length ? Object.assign({}, e, { [p[0]]: setAt(e[p[0]], p.slice(1), v) }) : v);
  function findRed(e, path = []) {
    if (e.k !== 'o') return null;
    return findRed(e.a, path.concat('a')) || findRed(e.b, path.concat('b')) || (e.a.k === 'n' && e.b.k === 'n' && !e.a.raw && !e.b.raw ? path : null);
  }
  const countBr = e => (e.k === 'o' ? (e.br ? 1 : 0) + countBr(e.a) + countBr(e.b) : 0);
  const OPN = { '+': 'sčítání', '-': 'odčítání', '*': 'násobení', ':': 'dělení' };
  const cn = (v, nv, pos) => (v === nv ? String(v) : `<span class="cn"><s>${v}</s><i class="${pos}">${nv}</i></span>`);
  const signText = (x, y) => ((x < 0) !== (y < 0) ? 'Různá znaménka → výsledek je záporný.' : 'Stejná znaménka → výsledek je kladný.');
  function signAdd(a, b, op) {
    if (a.n >= 0 && b.n >= 0) return op === '-' && OPF['-'](a, b).n < 0 ? 'Odečítáme větší číslo od menšího – výsledek bude záporný.' : '';
    if (op === '-' && b.n < 0) return 'Odečíst záporné číslo = přičíst číslo opačné.';
    if (op === '+' && b.n < 0 && a.n >= 0) return 'Přičíst záporné číslo = odečíst jeho absolutní hodnotu.';
    const bn = op === '-' ? -b.n : b.n;
    if (a.n < 0 && bn < 0) return 'Obě čísla jsou záporná: sečteme absolutní hodnoty a dáme minus.';
    return 'Různá znaménka: menší absolutní hodnotu odečteme od větší, znaménko má číslo s větší absolutní hodnotou.';
  }
  function addSteps(a, b, op, br) {
    const sg = op === '+' ? 1 : -1;
    if (a.d === 1 && b.d === 1) {
      const r = a.n + sg * b.n, sa = signAdd(a, b, op);
      return [{ node: NQ(Q(r)), note: (sa ? sa + ' ' : '') + `${hq(a)} ${OPS[op]} ${hq(b, true)} = ${hq(Q(r))}.` }];
    }
    const L = lcm(a.d, b.d), A = a.n * (L / a.d), Bv = b.n * (L / b.d), out = [];
    let note;
    if (a.d === b.d) note = `Stejný jmenovatel ${L}: čitatele ${op === '+' ? 'sečteme' : 'odečteme'}, jmenovatel opíšeme.`;
    else {
      const conv = [[a, A], [b, Bv]].filter(([q]) => q.d !== L).map(([q, v]) => `${hq(q)} = ${hq(Q(v, L), false, false, true)}`);
      note = a.d === 1 || b.d === 1 ? `Celé číslo zapíšeme jako zlomek se jmenovatelem ${L}: ${conv.join(', ')}.` : `Společný jmenovatel je ${L} – nejmenší společný násobek čísel ${a.d} a ${b.d}. Rozšíříme: ${conv.join(', ')}.`;
    }
    const sa = signAdd(a, b, op); if (sa) note = sa + ' ' + note;
    const t1 = A < 0 ? MI + (-A) : String(A), t2 = Bv < 0 ? `(${MI}${-Bv})` : String(Bv), top = `${t1} ${OPS[op]} ${t2}`, r = Q(A + sg * Bv, L);
    out.push({ node: { k: 'n', q: r, raw: [top, L], br }, note });
    out.push({ node: NQ(r), note: `${op === '+' ? 'Sečteme' : 'Odečteme'} čitatele: ${top} = ${r.n < 0 ? MI + (-r.n) : r.n}.` });
    const rr = red(r);
    if (rr.d !== r.d) out.push({ node: NQ(rr), note: rr.d === 1 ? `${hq(r)} je celé číslo ${hq(rr)}.` : `Zkrátíme číslem ${r.d / rr.d}: ${hq(r)} = ${hq(rr)}.` });
    return out;
  }
  function mulSteps(a, b, br, f1 = [false, false]) {
    const neg = (a.n < 0) !== (b.n < 0) && a.n !== 0 && b.n !== 0;
    if (a.d === 1 && b.d === 1 && !f1[0] && !f1[1]) {
      const r = a.n * b.n;
      return [{ node: NQ(Q(r)), note: (a.n < 0 || b.n < 0 ? signText(a.n, b.n) + ' ' : '') + `${Math.abs(a.n)} · ${Math.abs(b.n)} = ${Math.abs(r)}.` }];
    }
    const out = [], nu = [Math.abs(a.n), Math.abs(b.n)], de = [a.d, b.d], n0 = nu.slice(), d0 = de.slice(), cuts = [];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const g = gcd(nu[i], de[j]);
      if (g > 1) { cuts.push(`${nu[i]} a ${de[j]} vydělíme ${g} → ${nu[i] / g} a ${de[j] / g}`); nu[i] /= g; de[j] /= g; }
    }
    const sgnTxt = a.n < 0 || b.n < 0 ? signText(a.n, b.n) + ' ' : '';
    if (cuts.length) {
      const one = i => (d0[i] === 1 && !f1[i] ? cn(n0[i], nu[i], 'up') : fr(cn(n0[i], nu[i], 'up'), cn(d0[i], de[i], 'dn')));
      out.push({ node: { k: 'cx', html: (neg ? MI : '') + one(0) + opH('*') + one(1), br }, note: sgnTxt + `Než vynásobíme, krátíme: ${cuts.join('; ')}.` });
    }
    const r = Q((neg ? -1 : 1) * nu[0] * nu[1], de[0] * de[1]);
    const intNote = (a.d === 1 && !f1[0]) || (b.d === 1 && !f1[1]) ? 'Celé číslo násobí jen čitatele. ' : '';
    out.push({ node: NQ(r), note: (cuts.length ? '' : sgnTxt) + intNote + `Čitatel · čitatel: ${nu[0]} · ${nu[1]} = ${nu[0] * nu[1]}, jmenovatel · jmenovatel: ${de[0]} · ${de[1]} = ${de[0] * de[1]}.` });
    return out;
  }
  function divSteps(a, b, br) {
    if (a.d === 1 && b.d === 1 && b.n !== 0 && a.n % b.n === 0) {
      const r = a.n / b.n;
      return [{ node: NQ(Q(r)), note: (a.n < 0 || b.n < 0 ? signText(a.n, b.n) + ' ' : '') + `${Math.abs(a.n)} : ${Math.abs(b.n)} = ${Math.abs(r)}.` }];
    }
    const rb = Q(b.d * (b.n < 0 ? -1 : 1), Math.abs(b.n));
    const note = b.d === 1 ? `Dělit číslem ${hq(b)} je totéž jako násobit zlomkem ${hq(rb)} (převrácené číslo).` : `Dělit zlomkem = násobit převráceným zlomkem dělitele: ${hq(b)} otočíme na ${hq(rb, false, false, true)}.`;
    return [{ node: O('*', NQ(a), NQ(rb, { f1: rb.d === 1 }), br), note }].concat(mulSteps(a, rb, br, [false, rb.d === 1]));
  }
  function decSteps(node) {
    const a = node.a.q, b = node.b.q, op = node.op, r = OPF[op](a, b), d = x => decStr(x) || hq(x);
    const note = op === '+' || op === '-'
      ? (signAdd(a, b, op) + ` ${d(a)} ${OPS[op]} ${b.n < 0 ? '(' + d(b) + ')' : d(b)} = ${d(r)}.`).trim()
      : signText(a.n, b.n) + ` ${d(Q(Math.abs(a.n), a.d))} ${OPS[op]} ${d(Q(Math.abs(b.n), b.d))} = ${d(Q(Math.abs(r.n), r.d))}.`;
    return [{ node: NQ(r, { dec: true }), note }];
  }
  function solve(expr) {
    let cur = expr, nb = 0;
    const tb = countBr(expr), lines = [{ h: hx(cur), note: '' }], groups = [];
    let maxL = 1;
    for (let guard = 0; cur.k === 'o' && guard < 40; guard++) {
      const path = findRed(cur); if (!path) break;
      const node = getAt(cur, path), parent = path.length ? getAt(cur, path.slice(0, -1)) : null;
      let title;
      if (node.br) { nb++; title = tb > 1 ? `${nb}. závorka` : 'Nejdřív závorka'; }
      else if ((node.op === '*' || node.op === ':') && parent && (parent.op === '+' || parent.op === '-')) title = `Přednost má ${OPN[node.op]}`;
      else title = `Teď ${OPN[node.op]}`;
      const g = { title, sub: hx(Object.assign({}, node, { br: false })), before: cur, node, notes: [], from: lines.length - 1 };
      if ((node.op === '+' || node.op === '-') && !node.a.dec) maxL = Math.max(maxL, lcm(node.a.q.d, node.b.q.d));
      if (node.op === ':' && node.b.q.n === 0) return { lines, groups, ans: null, maxL };
      const steps = node.a.dec || node.b.dec ? decSteps(node)
        : node.op === '+' || node.op === '-' ? addSteps(node.a.q, node.b.q, node.op, node.br)
          : node.op === '*' ? mulSteps(node.a.q, node.b.q, node.br, [!!node.a.f1, !!node.b.f1]) : divSteps(node.a.q, node.b.q, node.br);
      for (const st of steps) { cur = setAt(cur, path, st.node); lines.push({ h: hx(cur), note: st.note }); g.notes.push(st.note); }
      g.res = red(steps[steps.length - 1].node.q);
      groups.push(g);
    }
    const ans = cur.k === 'n' ? red(cur.q) : null;
    if (lines.length > 1) lines[lines.length - 1].fin = true;
    return { lines, groups, ans, maxL };
  }
  const mixTip = q => (q && q.d > 1 && Math.abs(q.n) > q.d ? `Výsledek můžeš zapsat i jako smíšené číslo: ${hq(q)} = ${mixH(q)}.` : '');

  /* ===================== rovnice ===================== */
  const hasX = e => e.k === 'x' || e.k === 'fx' || (e.k === 'o' && (hasX(e.a) || hasX(e.b)));
  function subst(e, v) {
    if (e.k === 'x') return NQ(v);
    if (e.k === 'fx') return e.top === 'x' ? NQ(Q(v.n, v.d * e.bot)) : NQ(Q(e.top * v.d, v.n));
    if (e.k === 'o') return Object.assign({}, e, { a: subst(e.a, v), b: subst(e.b, v) });
    return e;
  }
  const RULE = {
    add: 'Neznámý sčítanec = součet − známý sčítanec.',
    subA: 'Neznámý menšenec = rozdíl + menšitel.',
    subB: 'Neznámý menšitel = menšenec − rozdíl.',
    mul: 'Neznámý činitel = součin : známý činitel.',
    divA: 'Neznámý dělenec = podíl · dělitel.',
    divB: 'Neznámý dělitel = dělenec : podíl.'
  };
  function inverse(op, xLeft, oq, cq) {
    const o = NQ(oq), c = NQ(cq);
    if (op === '+') return { rule: RULE.add, e: O('-', c, o) };
    if (op === '-') return xLeft ? { rule: RULE.subA, e: O('+', c, o) } : { rule: RULE.subB, e: O('-', o, c) };
    if (op === '*') return { rule: RULE.mul, e: O(':', c, o) };
    return xLeft ? { rule: RULE.divA, e: O('*', c, o) } : { rule: RULE.divB, e: O(':', o, c) };
  }
  function solveEq(eq) {
    const L = eq.l, C = eq.r.q, lines = [{ h: hx(eq), note: '', st: true }], groups = [];
    if (L.k !== 'o') return { lines, groups, ans: null };
    const xLeft = hasX(L.a), xp = xLeft ? L.a : L.b, other = xLeft ? L.b : L.a, op = L.op;
    let x = null;
    const pushCalc = (lead, e, rule, title) => {
      const s = solve(e);
      lines.push({ h: lead + opH('=') + hx(e), note: rule, st: true });
      s.lines.slice(1).forEach(l => lines.push({ h: l.h, note: l.note }));
      groups.push({ title, sub: hx(e), res: s.ans, notes: [rule].concat(...s.groups.map(g => g.notes)) });
      return s.ans;
    };
    if (other.k !== 'n') return { lines, groups, ans: null };
    if (xp.k === 'x') {
      const inv = inverse(op, xLeft, other.q, C);
      x = pushCalc(VX, inv.e, inv.rule, inv.rule);
    } else if (xp.k === 'fx' && xp.top === 'x' && (op === '+' || op === '-') && other.q.d === xp.bot && C.d === xp.bot) {
      const n = xp.bot, a = other.q.n, c = C.n;
      const inner = xLeft ? `${VX}${opH(op)}${a}${opH('=')}${c}` : `${a}${opH(op)}${VX}${opH('=')}${c}`;
      lines.push({ h: inner, note: `Všechny zlomky mají stejný jmenovatel ${n}, takže stačí počítat s čitateli.`, st: true });
      const inv = inverse(op, xLeft, Q(a), Q(c));
      x = pushCalc(VX, inv.e, inv.rule, `Stačí čitatelé: ${inner}`);
    } else if (xp.k === 'fx' && op === '*') {
      const a = other.q;
      if (xp.top === 'x' && xp.bot * a.d === C.d && C.n % a.n === 0) {
        lines.push({ h: fr(`${VX} · ${a.n}`, `${xp.bot} · ${a.d}`) + opH('=') + hq(C, false, false, true), note: 'Na levé straně vynásobíme čitatele a jmenovatele.', st: true });
        lines.push({ h: `${VX} · ${a.n}${opH('=')}${C.n}`, note: `Jmenovatelé jsou stejné (${xp.bot} · ${a.d} = ${C.d}), takže se musí rovnat i čitatelé.`, st: true });
        x = pushCalc(VX, O(':', N(C.n), N(a.n)), RULE.mul, `Čitatelé se rovnají: x · ${a.n} = ${C.n}`);
      } else if (xp.bot === 'x' && xp.top * a.n === C.n && C.d % a.d === 0) {
        lines.push({ h: fr(`${xp.top} · ${a.n}`, `${VX} · ${a.d}`) + opH('=') + hq(C, false, false, true), note: 'Na levé straně vynásobíme čitatele a jmenovatele.', st: true });
        lines.push({ h: `${VX} · ${a.d}${opH('=')}${C.d}`, note: `Čitatelé jsou stejné (${xp.top} · ${a.n} = ${C.n}), takže se musí rovnat i jmenovatelé.`, st: true });
        x = pushCalc(VX, O(':', N(C.d), N(a.d)), RULE.mul, `Jmenovatelé se rovnají: x · ${a.d} = ${C.d}`);
      }
    }
    if (!x && xp.k === 'fx') {
      const inv = inverse(op, xLeft, other.q, C);
      const V = pushCalc(hx(xp), inv.e, inv.rule + ' Zlomek s x bereme jako neznámou.', `Nejdřív zlomek s x: ${inv.rule}`);
      if (V) {
        const e2 = xp.top === 'x' ? O('*', NQ(V), N(xp.bot)) : O(':', N(xp.top), NQ(V));
        const why = xp.top === 'x' ? `${fr(VX, xp.bot)} = ${hq(V)} znamená x : ${xp.bot} = ${hq(V)}. ${RULE.divA}` : `${fr(xp.top, VX)} = ${hq(V)} znamená ${xp.top} : x = ${hq(V)}. ${RULE.divB}`;
        x = pushCalc(VX, e2, why, 'Teď x');
      }
    }
    if (!x) return { lines, groups, ans: null };
    x = red(x);
    lines.push({ h: VX + opH('=') + hq(x), note: '', st: true, fin: true });
    const sl = subst(L, x), lv = ev(sl), okc = same(lv, C);
    const shown = lv && (lv.n !== C.n || lv.d !== C.d) ? opH('=') + hq(C, false, false, false) : '';
    const check = `Zkouška: ${hx(sl)}${opH('=')}${lv ? hq(lv) : '?'}${okc ? shown + ' ✓' : ' ✗'}`;
    return { lines, groups, ans: x, check, ok: okc };
  }

  /* ===================== chyby, na které se dá upozornit ===================== */
  function flat(e, out) { if (e.k === 'o') { flat(e.a, out); out.push(e.op); flat(e.b, out); } else out.push(e.k === 'n' ? e.q : null); return out; }
  function evNoBr(e, prec) {
    const t = flat(e, []); if (t.some(v => v === null)) return null;
    let s = [t[0]];
    if (prec) { for (let i = 1; i < t.length; i += 2) { if (t[i] === '*' || t[i] === ':') { const r = OPF[t[i]](s.pop(), t[i + 1]); if (!r) return null; s.push(r); } else s.push(t[i], t[i + 1]); } }
    else s = t;
    let r = s[0];
    for (let i = 1; i < s.length; i += 2) { r = OPF[s[i]](r, s[i + 1]); if (!r) return null; }
    return r;
  }
  const WRONG = [
    [{ '+': (a, b) => red(Q(a.n + b.n, a.d + b.d)), '-': (a, b) => (a.d !== b.d ? red(Q(a.n - b.n, a.d - b.d)) : null) }, 'Pozor: zlomky nesčítáme (neodčítáme) tak, že spočítáme zvlášť čitatele a zvlášť jmenovatele. Nejdřív je převeď na společný jmenovatel.'],
    [{ ':': (a, b) => OPF['*'](a, b) }, 'Pozor: při dělení musíš dělitele (zlomek za dvojtečkou) převrátit a teprve potom násobit.'],
    [{ ':': (a, b) => OPF['*'](Q(a.d, a.n), b) }, 'Pozor: převrací se dělitel – zlomek za dvojtečkou, ne ten první.'],
    [{ '*': (a, b) => (a.d === b.d ? red(Q(a.n * b.n, a.d)) : null) }, 'Pozor: při násobení se násobí i jmenovatelé, jmenovatel se neopisuje.']
  ];
  function diagnose(it, user) {
    if (!user) return '';
    if (it.wrong) { const w = it.wrong.find(([q]) => same(q, user)); return w ? w[1] : ''; }
    if (!it.expr || it.expr.k !== 'o') return '';
    const right = it.ans;
    for (const [ops, msg] of WRONG) { const v = ev(it.expr, Object.assign({}, OPF, ops)); if (v && same(v, user) && !same(v, right)) return msg; }
    if (countBr(it.expr)) { const v = evNoBr(it.expr, true); if (v && same(v, user) && !same(v, right)) return 'Pozor na pořadí: nejdřív se počítá, co je v závorce.'; }
    const v = evNoBr(it.expr, false);
    if (!countBr(it.expr) && v && same(v, user) && !same(v, right)) return 'Pozor na pořadí: násobení a dělení má přednost před sčítáním a odčítáním.';
    if (same(Q(-user.n, user.d), right)) return 'Hodnota sedí, ale znaménko ne – zkontroluj plus a minus.';
    return '';
  }
  function eqWrong(eq) {
    const L = eq.l, out = [], C = eq.r.q;
    if (!L || L.k !== 'o') return out;
    const xLeft = hasX(L.a), xp = xLeft ? L.a : L.b, other = xLeft ? L.b : L.a, op = L.op;
    if (other.k !== 'n') return out;
    const o = other.q, W = (q, m) => { if (q) out.push([q, m]); };
    if (xp.k === 'fx' && xp.top === 'x' && other.q.d === xp.bot && C.d === xp.bot) {
      const a = Q(o.n), c = Q(C.n);
      if (op === '-' && xLeft) W(OPF['-'](c, a), RULE.subA);
      if (op === '+') W(OPF['+'](c, a), RULE.add);
      const v = op === '-' ? (xLeft ? OPF['+'](c, a) : OPF['-'](a, c)) : OPF['-'](c, a);
      if (v) W(Q(v.n, v.d * xp.bot), `Hledáme jen x, tedy čitatele: když ${fr(VX, xp.bot)} = ${fr(v.n, xp.bot)}, je x = ${v.n}.`);
      return out;
    }
    if (xp.k !== 'x') return out;
    if (op === '+') W(OPF['+'](C, o), RULE.add + ' Odčítáme, nesčítáme.');
    if (op === '-' && xLeft) W(OPF['-'](C, o), RULE.subA + ' Sčítáme, neodčítáme.');
    if (op === '-' && !xLeft) W(OPF['+'](o, C), RULE.subB);
    if (op === '*') W(OPF['*'](C, o), RULE.mul + ' Dělíme, nenásobíme.');
    if (op === ':' && xLeft) W(OPF[':'](C, o), RULE.divA + ' Násobíme, nedělíme.');
    if (op === ':' && !xLeft) { W(OPF['*'](o, C), RULE.divB + ' Dělíme, nenásobíme.'); W(OPF[':'](C, o), RULE.divB + ' Pozor na pořadí: dělenec : podíl.'); }
    return out;
  }

  /* ===================== generátory příkladů ===================== */
  const DEN = [[2, 3, 4, 5, 6], [2, 3, 4, 5, 6, 8, 9, 10], [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15]];
  function rf(lvl, imp) {
    for (let i = 0; i < 99; i++) { const d = P(DEN[Math.min(3, Math.max(1, lvl)) - 1]), n = R(1, imp ? 2 * d - 1 : d - 1); if (gcd(n, d) === 1) return Q(n, d); }
    return Q(1, 2);
  }
  function tryGen(fn, ok, n = 400) { for (let i = 0; i < n; i++) { let p = null; try { p = fn(); } catch (e) { p = null; } if (p && ok(p)) return p; } return null; }
  function nice(sol, o = {}) {
    if (!sol || !sol.ans || sol.ans.n === 0) return false;
    const pos = o.pos !== false, lim = o.lim || 99;
    if (pos && sol.ans.n < 0) return false;
    for (const g of sol.groups) { if (!g.res || g.res.n === 0) return false; if (pos && g.res.n < 0) return false; if (Math.abs(g.res.n) > lim || g.res.d > lim) return false; }
    if (sol.maxL > (o.dl || 60)) return false;
    return Math.abs(sol.ans.n) <= (o.an || 60) && sol.ans.d <= (o.ad || 60);
  }
  function calcP(topic, s, o = {}) {
    const expr = typeof s === 'string' ? parse(s) : s, sol = solve(expr);
    sol.tip = mixTip(sol.ans);
    return { topic, tpl: o.tpl || topic, task: o.task || 'Vypočítej. Výsledek zkrať na základní tvar.', html: hx(expr), expr, ans: sol.ans, sol, check: 'val' };
  }
  function eqP(topic, s, tpl) {
    const e = parse(s), sol = solveEq(e);
    return { topic, tpl, task: 'Vyřeš rovnici – urči x.', html: hx(e), expr: e, ans: sol.ans, sol, check: 'val', eq: true, wrong: eqWrong(e) };
  }
  /* krácení */
  function krP(n, d) {
    const g = gcd(n, d), r = Q(n / g, d / g);
    const lines = [{ h: fr(n, d), note: '' }, { h: fr(`${n} : ${g}`, `${d} : ${g}`), note: `Největší společný dělitel čísel ${n} a ${d} je ${g}. Čitatele i jmenovatele jím vydělíme.` }, { h: hq(r), note: r.d === 1 ? 'Jmenovatel vyšel 1 – výsledek je celé číslo.' : 'Hotovo: čitatel a jmenovatel už nemají společného dělitele, zlomek je v základním tvaru.', fin: true }];
    return { topic: 'krat', tpl: 'krat', task: 'Zkrať na základní tvar.', html: fr(n, d), ans: r, check: 'val', sol: { lines, groups: [{ title: `Najdi největšího společného dělitele čísel ${n} a ${d}`, sub: fr(n, d), res: r, notes: [lines[1].note] }], tip: 'Krátit můžeš i postupně – třeba nejdřív dvěma, pak třemi – dokud to jde.' } };
  }
  function gKrat(lvl) {
    return tryGen(() => {
      const base = lvl > 1 && Math.random() < 0.2 ? Q(R(2, 5)) : rf(lvl, lvl > 1 && Math.random() < 0.3);
      const k = P(lvl === 1 ? [2, 3, 4, 5] : lvl === 2 ? [2, 3, 4, 5, 6, 8, 10] : [4, 6, 7, 8, 9, 12, 15]);
      return krP(base.n * k, base.d * k);
    }, p => Number(p.html.match(/<span>(\d+)<\/span><\/span>$/)[1]) <= 120);
  }
  /* rozšiřování a celek */
  function exP(tpl, task, html, q, lines, title) {
    return { topic: 'roz', tpl, task, html, ans: red(q), exact: q, check: 'exact', sol: { lines, groups: [{ title: title || task, sub: html, res: q, notes: lines.map(l => l.note).filter(Boolean) }] } };
  }
  function rozP(f, k) {
    const D = f.d * k;
    return exP('roz-a', `Rozšiř zlomek tak, aby měl jmenovatel ${D}.`, `${hq(f)}${opH('=')}${fr('?', D)}`, Q(f.n * k, D), [
      { h: hq(f), note: '' },
      { h: fr(`${f.n} · ${k}`, `${f.d} · ${k}`), note: `${D} : ${f.d} = ${k}, proto čitatele i jmenovatele vynásobíme ${k}.` },
      { h: fr(f.n * k, D), note: 'Hodnota zlomku se rozšířením nezmění.', fin: true }], `Kolikrát je ${D} větší než ${f.d}?`);
  }
  function gRoz(lvl) {
    const v = R(0, 4);
    if (v === 0 || v === 4) return rozP(rf(lvl), R(2, lvl === 1 ? 5 : 9));
    if (v === 1) { const d = R(2, 12); return exP('roz-1', `Zapiš číslo 1 jako zlomek se jmenovatelem ${d}.`, `1${opH('=')}${fr('?', d)}`, Q(d, d), [{ h: `1${opH('=')}${fr(d, d)}`, note: `Celek rozdělený na ${d} stejných dílů – všech ${d} dílů je zase celek. Proto 1 = ${d}/${d}.`, st: true, fin: true }], `Celek má ${d} dílů z ${d}`); }
    if (v === 2) { const m = R(2, 5), d = R(2, 8); return exP('roz-m', `Zapiš číslo ${m} jako zlomek se jmenovatelem ${d}.`, `${m}${opH('=')}${fr('?', d)}`, Q(m * d, d), [{ h: `${m}${opH('=')}${fr(`${m} · ${d}`, d)}${opH('=')}${fr(m * d, d)}`, note: `Jeden celek je ${d}/${d}, ${m} celky jsou ${m} · ${d} = ${m * d} dílů.`, st: true, fin: true }], `${m} celky po ${d} dílech`); }
    const f = rf(lvl);
    return calcP('roz', `${P([1, 1, 2])} - ${fs(f)}`, { tpl: 'roz-1m', task: 'Vypočítej. Celé číslo zapiš jako zlomek.' });
  }
  /* sčítání a odčítání */
  function gScit(lvl) {
    return tryGen(() => {
      const op = P(['+', '-']);
      if (lvl >= 3 && Math.random() < 0.45) {
        const a = rf(3), b = rf(3), c = rf(3), o2 = P(['+', '-']);
        return calcP('scit', `${fs(a)} ${op} ${fs(b)} ${o2} ${fs(c)}`, { tpl: 'scit3' });
      }
      if (lvl >= 2 && Math.random() < 0.25) { const k = R(1, 3), f = rf(lvl); return calcP('scit', op === '+' ? `${k} + ${fs(f)}` : `${k} - ${fs(f)}`, { tpl: 'scit-int' }); }
      let a, b;
      if (lvl === 1 && Math.random() < 0.5) { const d = R(3, 12); a = Q(R(1, d - 1), d); b = Q(R(1, d - 1), d); if (gcd(a.n, d) > 1 || gcd(b.n, d) > 1) return null; }
      else { a = rf(lvl); b = rf(lvl); }
      if (op === '-' && OPF['-'](a, b).n < 0) [a, b] = [b, a];
      return calcP('scit', `${fs(a)} ${op} ${fs(b)}`, { tpl: 'scit' });
    }, p => nice(p.sol, { dl: lvl === 1 ? 24 : lvl === 2 ? 40 : 60, an: 50, ad: 60 }));
  }
  const cancels = p => p.sol.lines.some(l => l.h.indexOf('class="cn"') >= 0);
  function gNas(lvl) {
    return tryGen(() => {
      if (Math.random() < 0.25) { const k = R(2, lvl === 1 ? 5 : 9), f = rf(lvl); return calcP('nas', Math.random() < 0.5 ? `${k} * ${fs(f)}` : `${fs(f)} * ${k}`, { tpl: 'nas-int' }); }
      return calcP('nas', `${fs(rf(lvl, lvl > 1 && Math.random() < 0.3))} * ${fs(rf(lvl, lvl > 1 && Math.random() < 0.3))}`, { tpl: 'nas' });
    }, p => nice(p.sol, { an: 60, ad: 99 }) && (lvl === 1 || cancels(p) || Math.random() < 0.15));
  }
  function gDel(lvl) {
    return tryGen(() => {
      const r = Math.random();
      if (r < 0.2) return calcP('del', `${fs(rf(lvl))} : ${R(2, 6)}`, { tpl: 'del-int' });
      if (r < 0.35) return calcP('del', `${R(2, 6)} : ${fs(rf(lvl))}`, { tpl: 'del-int2' });
      return calcP('del', `${fs(rf(lvl, lvl > 1 && Math.random() < 0.3))} : ${fs(rf(lvl))}`, { tpl: 'del' });
    }, p => nice(p.sol, { an: 60, ad: 60 }));
  }
  /* závorky – typy přesně jako v sešitě */
  function pm2(l) {
    let a = rf(l), b = rf(l); const op = P(['+', '-']);
    if (op === '-') { if (same(a, b)) return null; if (OPF['-'](a, b).n < 0) [a, b] = [b, a]; }
    return `${fs(a)} ${op} ${fs(b)}`;
  }
  const ZAV = {
    T1: l => { const s = pm2(l); return s && `${fs(rf(l))} * (${s})`; },
    T2: l => `${fs(rf(l))} : (${fs(rf(l))} * ${fs(rf(l, true))})`,
    T3: l => { const a = pm2(l), b = pm2(l); return a && b && `(${a}) * (${b})`; },
    T4: l => { const a = pm2(l), b = pm2(l); return a && b && `(${a}) : (${b})`; },
    T5: l => { const s = pm2(l); return s && `(${s}) * ${fs(rf(l))}`; },
    T6: l => `${fs(rf(l))} ${P(['+', '-'])} ${fs(rf(l))} ${P(['*', ':'])} ${fs(rf(l))}`,
    T7: l => { const s = pm2(l); return s && (Math.random() < 0.5 ? `(${s}) : ${fs(rf(l))}` : `${fs(rf(l))} : (${s})`); },
    T8: l => P([`(1 - ${fs(rf(l))}) * ${fs(rf(l))}`, `${fs(rf(l))} : (1 - ${fs(rf(l))})`, `(1 + ${fs(rf(l))}) * ${fs(rf(l))}`])
  };
  function gZav(lvl, tpl) {
    const pool = tpl && ZAV[tpl] ? [tpl] : lvl === 1 ? ['T1', 'T5', 'T7', 'T8'] : lvl === 2 ? ['T1', 'T2', 'T3', 'T4', 'T5', 'T7', 'T8'] : ['T2', 'T3', 'T4', 'T6', 'T7', 'T8'];
    return tryGen(() => { const t = P(pool), s = ZAV[t](Math.min(lvl, 2)); return s ? calcP('zav', s, { tpl: t }) : null; },
      p => nice(p.sol, { dl: lvl === 1 ? 30 : 40, an: 40, ad: 45, lim: 90 }));
  }
  /* rovnice – typy jako v sešitě */
  const ROV = {
    E1: () => { const n = P([5, 7, 9, 11, 13]), op = P(['+', '-']), a = R(1, n - 1); let x, c; if (op === '-') { x = R(a + 1, a + 2 * n); c = x - a; } else { x = R(1, 2 * n); c = x + a; } return op === '+' && Math.random() < 0.3 ? `${a}/${n} + x/${n} = ${c}/${n}` : `x/${n} ${op} ${a}/${n} = ${c}/${n}`; },
    E2: l => { const x = rf(l), a = rf(l), c = OPF['+'](x, a); return Math.random() < 0.5 ? `x + ${fs(a)} = ${fs(c)}` : `${fs(a)} + x = ${fs(c)}`; },
    E3: l => { const x = rf(l, true), a = rf(l), c = OPF['-'](x, a); return c.n > 0 ? `x - ${fs(a)} = ${fs(c)}` : null; },
    E3b: l => { const a = rf(l, true), x = rf(l), c = OPF['-'](a, x); return c.n > 0 ? `${fs(a)} - x = ${fs(c)}` : null; },
    E4: l => { const a = rf(l), c = Math.random() < 0.6 ? Q(R(2, 9)) : rf(l); return `x : ${fs(a)} = ${fs(c)}`; },
    E5: l => { const a = rf(l, true), x = rf(l); return `${fs(a)} : x = ${fs(OPF[':'](a, x))}`; },
    E6: l => { const x = R(2, 9), a = R(1, 9), b = rf(l); return `${a}/x * ${b.n}/${b.d} = ${a * b.n}/${x * b.d}`; },
    E6b: l => { const x = R(2, 12), k = R(2, 9), b = rf(l); return `x/${k} * ${b.n}/${b.d} = ${x * b.n}/${k * b.d}`; },
    E7: l => { const x = rf(l), a = rf(l), c = OPF['*'](a, x); return Math.random() < 0.5 ? `${fs(a)} * x = ${fs(c)}` : `x * ${fs(a)} = ${fs(c)}`; },
    E8: l => `x * ${fs(rf(l))} = ${R(2, 9)}`
  };
  const small = e => (e.k === 'n' ? Math.abs(e.q.n) <= 120 && e.q.d <= 120 : e.k === 'o' ? small(e.a) && small(e.b) : e.k === 'eq' ? small(e.l) && small(e.r) : true);
  function gRov(lvl, tpl) {
    const pool = tpl && ROV[tpl] ? [tpl] : lvl === 1 ? ['E1', 'E2', 'E4', 'E8'] : lvl === 2 ? ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7'] : ['E3b', 'E5', 'E6', 'E6b', 'E7', 'E3', 'E1'];
    return tryGen(() => { const t = P(pool), s = ROV[t](Math.min(lvl, 2)); return s ? eqP('rov', s, t) : null; },
      p => p.ans && p.ans.n > 0 && p.ans.n <= 60 && p.ans.d <= 30 && p.sol.ok && small(p.expr));
  }

  /* ===================== obsah: témata, sešit, test, tahák ===================== */
  const TOP = {
    krat: { t: 'Krácení zlomků', s: '1.5', d: 'Základní tvar zlomku', gen: gKrat },
    roz: { t: 'Rozšiřování a celek', s: '1.3–1.4', d: 'Rozšiřování, 1 = 3/3', gen: gRoz },
    scit: { t: 'Sčítání a odčítání', s: '2.1–2.2', d: 'Společný jmenovatel', gen: gScit, test: 1 },
    nas: { t: 'Násobení', s: '2.3', d: 'Krácení i do kříže', gen: gNas, test: 1 },
    del: { t: 'Dělení', s: '2.4', d: 'Převrácený zlomek', gen: gDel, test: 1 },
    zav: { t: 'Závorky a pořadí', s: '3', d: 'Příklady jako v sešitě', gen: gZav, test: 1 },
    rov: { t: 'Rovnice s neznámou x', s: '', d: 'Neznámý činitel, dělitel…', gen: gRov, test: 1 }
  };
  const CH = [
    { n: 1, t: 'Zlomky', d: 'Celek a jeho část, rozšiřování, krácení', topics: ['roz', 'krat'] },
    { n: 2, t: 'Počítáme se zlomky', d: 'Sčítání, odčítání, násobení, dělení', topics: ['scit', 'nas', 'del'] },
    { n: 3, t: 'Souhrnná cvičení', d: 'Závorky, pořadí operací a rovnice – to bude v testu', topics: ['zav', 'rov'] }
  ];
  /* přesně příklady z fotek ze sešitu */
  const NOTEBOOK = [
    ['calc', '2/7 * (1/2 + 1/5)'], ['calc', '2/3 : (1/9 * 6/4)'], ['calc', '(4/9 + 2/3) * (5/6 - 1/2)'],
    ['calc', '(2/5 + 1/2) : (4/5 - 3/4)'], ['calc', '(5/9 - 1/3) * 3/4'], ['one', 3],
    ['eq', 'x/13 - 2/13 = 12/13'], ['eq', '6/x * 2/7 = 12/21'], ['eq', '2/5 : x = 6/5'], ['eq', 'x : 1/3 = 3']
  ];
  function notebookItems() {
    return NOTEBOOK.map(([k, s]) => {
      if (k === 'calc') return calcP('zav', s, { tpl: 'nb' });
      if (k === 'eq') return eqP('rov', s, 'nb');
      return exP('roz-1', `Zapiš číslo 1 jako zlomek se jmenovatelem ${s}.`, `1${opH('=')}${fr('?', s)}`, Q(s, s), [{ h: `1${opH('=')}${fr(s, s)}${opH('=')}${fr(4, 4)}${opH('=')}${fr(10, 10)}`, note: 'Celek je zlomek, který má stejného čitatele i jmenovatele.', st: true, fin: true }]);
    });
  }
  /* test nanečisto – stejné typy jako v sešitě */
  const TEST = [[gZav, 'T1'], [gZav, 'T2'], [gZav, 'T3'], [gZav, 'T4'], [gZav, 'T5'], [gZav, 'T8'], [gRov, 'E1'], [gRov, 'E6'], [gRov, 'E5'], [gRov, 'E4']];
  const SHEET = [
    { id: 'zl', t: 'Zlomek a celek', items: ['Zlomek {3/4}: čitatel 3 (kolik dílů máme) nad jmenovatelem 4 (na kolik dílů je celek rozdělený).', 'Zlomková čára znamená dělení: {3/4} = 3 : 4.', 'Celek jako zlomek: 1 = {3/3} = {4/4} = {10/10}. Celé číslo: 2 = {2/1} = {6/3}.'] },
    { id: 'krat', t: 'Krácení', items: ['Čitatele i jmenovatele vydělíme stejným číslem. Hodnota zlomku se nezmění: {12/18} = {2/3} (krátíme šesti).', 'Základní tvar = zlomek, který už nejde krátit. Výsledky vždycky zkrať!', 'Nevíš, čím krátit? Zkoušej postupně 2, 3, 5, 7…'], ex: () => krP(24, 36) },
    { id: 'roz', t: 'Rozšiřování', items: ['Čitatele i jmenovatele vynásobíme stejným číslem: {3/4} = {15/20} (rozšiřujeme pěti).', 'Rozšiřujeme, když hledáme společného jmenovatele.', 'Celé číslo převedeme na zlomek se stejným jmenovatelem: 1 − {2/5} = {5/5} − {2/5} = {3/5}.'], ex: () => calcP('roz', '1 - 2/5') },
    { id: 'scit', t: 'Sčítání a odčítání', items: ['Stejný jmenovatel: čitatele sečteme (odečteme), jmenovatel opíšeme: {2/7} + {3/7} = {5/7}.', 'Různé jmenovatele: najdi společného jmenovatele (nejmenší společný násobek), zlomky rozšiř a sečti čitatele: {1/2} + {1/5} = {5/10} + {2/10} = {7/10}.', 'Pozor: {1/2} + {1/3} není {2/5}! Jmenovatele se nesčítají.'], ex: () => calcP('scit', '5/6 - 3/4') },
    { id: 'nas', t: 'Násobení', items: ['Čitatel krát čitatel, jmenovatel krát jmenovatel: {2/3} · {4/5} = {8/15}.', 'Nejdřív krať – i do kříže (čitatel jednoho zlomku s jmenovatelem druhého): {2/7} · {7/10} = {1/5}.', 'Celé číslo · zlomek: násobíme jen čitatele: 3 · {2/7} = {6/7}.'], ex: () => calcP('nas', '4/9 * 3/8') },
    { id: 'del', t: 'Dělení', items: ['Dělit zlomkem = násobit převráceným zlomkem (dělitele otočíme): {2/3} : {1/6} = {2/3} · {6/1} = 4.', 'Otáčí se jen dělitel – zlomek za dvojtečkou. První zlomek zůstane, jak je.', 'Dělení celým číslem: {3/4} : 2 = {3/4} · {1/2} = {3/8}.'], ex: () => calcP('del', '9/10 : 3/5') },
    { id: 'zav', t: 'Závorky a pořadí operací', items: ['1. závorky, 2. násobení a dělení (zleva doprava), 3. sčítání a odčítání (zleva doprava).', 'U (a + b) · (c − d) nejdřív spočítej obě závorky, pak výsledky vynásob.', 'Mezivýsledky průběžně krať – počítá se pak s menšími čísly.'], ex: () => calcP('zav', '(4/9 + 2/3) * (5/6 - 1/2)') },
    { id: 'rov', t: 'Rovnice s neznámou x', items: ['x + a = b → x = b − a (neznámý sčítanec = součet − známý sčítanec)', 'x − a = b → x = b + a (neznámý menšenec = rozdíl + menšitel)', 'a − x = b → x = a − b (neznámý menšitel = menšenec − rozdíl)', 'x · a = b → x = b : a (neznámý činitel = součin : známý činitel)', 'x : a = b → x = b · a (neznámý dělenec = podíl · dělitel)', 'a : x = b → x = a : b (neznámý dělitel = dělenec : podíl)', 'Stejné jmenovatele: {x/13} − {2/13} = {12/13} → stačí čitatelé: x − 2 = 12, x = 14.', 'x ve jmenovateli: {6/x} · {2/7} = {12/21} → čitatelé sedí (6 · 2 = 12), tak i jmenovatelé: x · 7 = 21, x = 3.', 'Nakonec zkouška: dosaď x do zadání a ověř, že obě strany vyjdou stejně.'], ex: () => eqP('rov', '2/5 : x = 6/5', 'ex') }
  ];

  /* ===================== postup žáka ===================== */
  function mp(pid) { const k = pid + '_ma'; if (!S.progress[k]) S.progress[k] = { pid, lang: 'ma', topics: {}, tests: [], seen: {}, updatedAt: 0 }; const g = S.progress[k]; g.topics = g.topics || {}; g.tests = g.tests || []; g.seen = g.seen || {}; return g; }
  function tst(g, id) { return g.topics[id] || (g.topics[id] = { n: 0, ok: 0, lvl: 1, stars: 0, rec: [], last: 0 }); }
  const pct = t => (t && t.rec && t.rec.length ? Math.round(100 * t.rec.reduce((a, b) => a + b, 0) / t.rec.length) : 0);
  const testTopics = () => Object.keys(TOP).filter(k => TOP[k].test);
  function readiness(g) {
    const tp = testTopics().map(k => pct(g.topics[k])), avg = tp.reduce((a, b) => a + b, 0) / tp.length;
    const lt = g.tests[g.tests.length - 1];
    return Math.round(lt ? 0.5 * avg + 0.5 * (100 * lt.pts / lt.max) : avg);
  }
  const bestToday = g => g.tests.filter(t => dayNum(new Date(t.at)) === dayNum()).reduce((m, t) => Math.min(m, t.grade), 9);

  /* ===================== přehrávač příkladů ===================== */
  let SE = null;
  const PADK = ['1', '2', '3', 'del', '4', '5', '6', '/', '7', '8', '9', '-', 'sp', '0', ','];
  const PADA = { del: 'Smazat', '/': 'Zlomková čára', '-': 'Minus', sp: 'Mezera – smíšené číslo', ',': 'Desetinná čárka' };
  function padHTML() {
    const lab = { del: ic('back'), '/': `${fr('a', 'b')}`, '-': MI, sp: '<span class="ksm">smíšené<br>číslo</span>', ',': ',' };
    return `<div class="pad" role="group" aria-label="Klávesnice">${PADK.map(k => `<button type="button" class="key${k === '0' ? ' k0' : ''}${/\d/.test(k) ? '' : ' kf'}" data-k="${k}" aria-label="${PADA[k] || k}">${lab[k] || k}</button>`).join('')}</div>`;
  }
  function inHTML(s, noCar) {
    if (!s) return noCar ? '—' : '<span class="ph">Napiš výsledek</span>';
    const car = noCar ? '' : '<i class="car"></i>', neg = s[0] === '-';
    let t = neg ? s.slice(1) : s, w = '';
    const sp = t.indexOf(' '); if (sp >= 0) { w = t.slice(0, sp); t = t.slice(sp + 1); }
    let h = (neg ? MI : '') + (w ? `<span class="mw">${w}</span>` : '');
    if (t.includes('/')) { const [a, b] = t.split('/'); h += fr(a || '?', (b || '') + car); } else h += t + car;
    return h;
  }
  function parseAns(s) {
    s = String(s || '').trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ');
    let m = s.match(/^(-)?(\d+) (\d+)\/(\d+)$/);
    if (m) { const d = +m[4]; if (!d) return null; const n = +m[2] * d + +m[3]; return { q: Q(m[1] ? -n : n, d), raw: { n: +m[3], d }, mixed: true }; }
    m = s.match(/^(-)?(\d+)\/(\d+)$/);
    if (m) { if (!+m[3]) return null; return { q: Q((m[1] ? -1 : 1) * +m[2], +m[3]), raw: { n: +m[2], d: +m[3] } }; }
    m = s.match(/^(-)?(\d+)(?:,(\d+))?$/);
    if (m) { const f = m[3] || '', n = +(m[2] + f); return { q: Q((m[1] ? -1 : 1) * n, 10 ** f.length), dec: !!f }; }
    return null;
  }
  const reducedForm = pa => (pa.mixed ? pa.raw.n < pa.raw.d && pa.raw.n > 0 && gcd(pa.raw.n, pa.raw.d) === 1 : pa.raw ? gcd(pa.raw.n, pa.raw.d) === 1 : true);
  function verdict(it, inp) {
    const pa = parseAns(inp); if (!pa) return { v: 'parse' };
    if (it.check === 'exact') {
      if (pa.raw && !pa.mixed && pa.q.n === it.exact.n && pa.q.d === it.exact.d) return { v: 'ok', pa };
      return { v: same(pa.q, it.ans) ? 'form' : 'bad', pa };
    }
    if (!same(pa.q, it.ans)) return { v: 'bad', pa };
    return { v: reducedForm(pa) ? 'ok' : 'reduce', pa };
  }
  function solHTML(sol) {
    const li = sol.lines.map((l, i) => `<li class="${l.fin ? 'fin' : ''}"><div class="ml">${i && !l.st ? opH('=') : ''}${l.h}</div>${l.note ? `<p class="mn">${l.note}</p>` : ''}</li>`).join('');
    return `<ol class="msol">${li}</ol>${sol.check ? `<p class="mchk">${sol.check}</p>` : ''}${sol.tip ? `<p class="mtip">${sol.tip}</p>` : ''}`;
  }
  function foot(cls, html) { const f = $('#maFoot'); if (!f) return; f.className = 'lx-foot' + (cls ? ' ' + cls : ''); $('#maFb').innerHTML = html; }
  function row(main, ghost, onGhost) {
    $('#maRow').innerHTML = `${ghost ? `<button class="btn ghost" id="maGhost">${ghost}</button>` : ''}<button class="btn" id="maBtn">${main}</button>`;
    $('#maBtn').onclick = onMain; if (ghost) $('#maGhost').onclick = onGhost;
  }
  function bindPad() { $$('#maBody .key').forEach(b => { b.onclick = () => press(b.dataset.k); }); }
  function updAns() { const a = $('#maAns'); if (a) a.innerHTML = inHTML(SE.inp); const b = $('#maBtn'); if (b && (SE.phase === 'q' || SE.phase === 'g')) b.disabled = !/\d/.test(SE.inp); }
  function press(k) {
    if (!SE || (SE.phase !== 'q' && SE.phase !== 'g')) return;
    let s = SE.inp;
    const end = /\d$/.test(s);
    if (k === 'del') s = s.slice(0, -1);
    else if (k === '-') s = s[0] === '-' ? s.slice(1) : '-' + s;
    else if (k === '/') { if (end && !s.includes('/') && !s.includes(',')) s += '/'; }
    else if (k === 'sp') { if (end && !/[ /,]/.test(s)) s += ' '; }
    else if (k === ',') { if (end && !/[ /,]/.test(s)) s += ','; }
    else if (/^\d$/.test(k) && s.replace(/\D/g, '').length < 9) s += k;
    SE.inp = s; updAns();
  }
  function keys(e) {
    if (!SE || $('#dlg').firstChild) return;
    if (e.key === 'Escape') { e.preventDefault(); quit(); return; }
    if (e.key === 'Enter') { const b = $('#maBtn'); if (b && !b.disabled) { e.preventDefault(); b.click(); } return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const map = { Backspace: 'del', '/': '/', '-': '-', ' ': 'sp', ',': ',', '.': ',' };
    const k = /^\d$/.test(e.key) ? e.key : map[e.key];
    if (k && (SE.phase === 'q' || SE.phase === 'g')) { e.preventDefault(); press(k); }
  }
  const clock = () => { const s = Math.floor((Date.now() - SE.t0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function openSE(o) {
    if (!o.items.length) { toast('Příklady se nepodařilo připravit, zkuste to znovu.'); return; }
    SE = Object.assign({ i: 0, res: [], req: 0, xp: 0, t0: Date.now(), inp: '' }, o);
    overlayShell(o.title, 'ma');
    $('#maClose').onclick = quit;
    document.addEventListener('keydown', keys);
    if (SE.kind === 'test') SE.tm = setInterval(() => { const t = $('#maTime'); if (t && SE) t.textContent = clock(); }, 1000);
    showQ();
  }
  function quit() {
    if (!SE) return;
    if (SE.kind === 'test' && !SE.done && SE.i > 0) { confirmDlg('Ukončit test?', 'Rozpracovaný test se neuloží.', 'Ukončit', closeSE, 'Pokračovat v testu'); return; }
    closeSE();
  }
  function closeSE() { document.removeEventListener('keydown', keys); if (SE) clearInterval(SE.tm); SE = null; closeOverlay(); afterSession(); }
  function showQ() {
    const it = SE.items[SE.i], test = SE.kind === 'test';
    Object.assign(SE, { inp: '', phase: 'q', helped: false, gi: 0, gerr: 0 });
    $('#maBar').style.width = (100 * SE.i / SE.items.length) + '%';
    const multi = it.sol.groups.length > 1;
    $('#maBody').innerHTML = `<div class="mwrap"><p class="mtask">${test ? `Příklad ${SE.i + 1} z ${SE.items.length} · čas <span id="maTime">${clock()}</span>` : `${esc(TOP[it.topic] ? TOP[it.topic].t : '')} · ${SE.i + 1}/${SE.items.length}`}</p>
      <p class="mtask2">${esc(it.task)}</p><div class="mq" id="maQ">${it.html}</div>
      ${test ? '' : `<div class="mtools">${multi ? `<button class="pill" id="maGd">${ic('next')} Řešit po krocích</button>` : ''}<button class="pill" id="maHint">${ic('spark')} Nápověda</button></div>`}
      <div class="mans" id="maAns" aria-live="polite"></div>${padHTML()}</div>`;
    bindPad(); foot('', '');
    if (test) row('Další', 'Přeskočit', () => { SE.res[SE.i] = { v: 'skip', inp: '', pts: 0 }; nextTest(); }); else row('Zkontrolovat');
    updAns();
    if (!test) { $('#maHint').onclick = hint; if (multi) $('#maGd').onclick = startG; }
  }
  function hint() {
    const it = SE.items[SE.i], g = it.sol.groups[0]; SE.helped = true;
    foot('hint', `<h3>${ic('spark')} Nápověda</h3><p class="note"><b>${g.title}.</b> ${g.notes[0] || ''}</p>`);
  }
  function record(it, first, ok) {
    const p = CUR(), g = mp(p.id), t = tst(g, it.topic);
    t.n++; if (first) t.ok++; t.rec.push(first ? 1 : 0); if (t.rec.length > 12) t.rec.shift(); t.last = Date.now();
    g.updatedAt = Date.now(); save();
    SE.res.push({ first, ok, topic: it.topic });
  }
  function regen(it) { const T = TOP[it.topic]; if (!T) return null; const lvl = tst(mp(CUR().id), it.topic).lvl; return T.gen(Math.max(1, Math.min(lvl, 2)), it.tpl === 'nb' ? null : it.tpl); }
  function solBox(it, title) { const b = $('#maBody .mwrap'); if (!b) return; $$('#maBody .pad, #maBody .mtools').forEach(x => x.remove()); const a = $('#maAns'); if (a) a.remove(); b.insertAdjacentHTML('beforeend', `<div class="msolbox"><h4>${title || 'Postup'}</h4>${solHTML(it.sol)}</div>`); }
  function check() {
    const it = SE.items[SE.i], r = verdict(it, SE.inp);
    if (r.v === 'parse') { toast('Takhle výsledek zapsat nejde. Zkus třeba 3/4, 2 nebo 1 1/2.'); return; }
    if (SE.kind === 'test') { SE.res[SE.i] = { v: r.v, inp: SE.inp, pts: r.v === 'ok' ? 1 : r.v === 'reduce' ? 0.5 : 0 }; nextTest(); return; }
    if (r.v === 'reduce') { SE.helped = true; foot('warn', `<h3>${mascot('wink', 40)} Skoro!</h3><p class="note">Výsledek je správně, jen ho ještě zkrať na základní tvar.</p>`); return; }
    if (r.v === 'form') { foot('warn', `<h3>${mascot('wink', 40)} Hodnota sedí</h3><p class="note">Napiš ji ale jako zlomek se jmenovatelem ${it.exact.d}.</p>`); return; }
    const ok = r.v === 'ok';
    record(it, ok && !SE.helped, ok);
    SE.phase = 'fb';
    if (ok) {
      SFX.play('ok'); SE.xp += SE.helped ? 1 : 2;
      foot('ok', `<h3>${mascot('happy', 40)} ${P(['Správně!', 'Výborně!', 'Paráda!', 'Přesně tak!'])}</h3>${it.sol.tip ? `<p class="note">${it.sol.tip}</p>` : ''}<p class="note"><button class="linkb" id="maShow">Ukázat postup</button></p>`);
      $('#maShow').onclick = () => { solBox(it); $('#maShow').remove(); };
    } else {
      SFX.play('bad');
      const d = diagnose(it, r.pa && r.pa.q);
      foot('bad', `<h3>${mascot('oops', 40)} Tohle není ono</h3><p class="ans">Správně: <span class="mq inl">${ansH(it.ans)}</span></p>${d ? `<p class="note">${d}</p>` : '<p class="note">Projdi si postup nahoře – krok po kroku.</p>'}`);
      solBox(it, 'Takhle se to počítá');
      if (SE.req < 3 && SE.kind !== 'notebook') { const np = regen(it); if (np) { SE.items.push(np); SE.req++; } }
    }
    row(SE.i + 1 < SE.items.length ? 'Pokračovat' : 'Dokončit');
  }
  function startG() { SE.phase = 'g'; SE.gi = 0; SE.gerr = 0; SE.helped = true; renderG(); }
  function renderG() {
    const it = SE.items[SE.i], g = it.sol.groups[SE.gi]; SE.inp = ''; SE.phase = 'g';
    $('#maBody').innerHTML = `<div class="mwrap"><p class="mtask">${esc(it.task)} · po krocích</p>
      <div class="gstep"><p class="gk">Krok ${SE.gi + 1} z ${it.sol.groups.length}: <b>${g.title}</b></p><div class="mq">${g.before ? hx(g.before, true, g.node) : it.html}</div><p class="gq">Spočítej: <span class="mq inl">${g.sub}</span><span class="op">=</span>?</p></div>
      <div class="mans" id="maAns" aria-live="polite"></div>${padHTML()}</div>`;
    bindPad(); foot('', ''); row('Zkontrolovat', 'Ukázat krok', () => gAns(null)); updAns();
  }
  function gCheck() { const pa = parseAns(SE.inp); if (!pa) { toast('Takhle výsledek zapsat nejde. Zkus třeba 3/4 nebo 2.'); return; } gAns(pa); }
  function gAns(pa) {
    const it = SE.items[SE.i], g = it.sol.groups[SE.gi], ok = !!pa && same(pa.q, g.res);
    if (!ok) SE.gerr++;
    SE.phase = 'gfb';
    const notes = g.notes.filter(Boolean).map(n => `<li>${n}</li>`).join('');
    foot(ok ? 'ok' : pa ? 'bad' : 'hint', `<h3>${mascot(ok ? 'happy' : pa ? 'oops' : 'wink', 40)} ${ok ? (reducedForm(pa) ? 'Správně!' : 'Správně – a zkrácené:') : pa ? 'Ještě ne' : 'Takhle se to počítá'}</h3><p class="ans"><span class="mq inl">${g.sub}${opH('=')}${ansH(g.res)}</span></p><ul class="gnotes">${notes}</ul>`);
    if (pa) SFX.play(ok ? 'ok' : 'bad');
    row(SE.gi + 1 < it.sol.groups.length ? 'Další krok' : 'Dokončit příklad');
  }
  function gNext() {
    const it = SE.items[SE.i];
    if (++SE.gi < it.sol.groups.length) return renderG();
    record(it, false, SE.gerr === 0);
    SE.phase = 'fb'; if (!SE.gerr) SE.xp += 1;
    $('#maBody').innerHTML = `<div class="mwrap"><p class="mtask">${esc(it.task)}</p><div class="mq">${it.html}</div><div class="msolbox"><h4>Celý postup</h4>${solHTML(it.sol)}</div></div>`;
    foot(SE.gerr ? 'warn' : 'ok', `<h3>${mascot(SE.gerr ? 'wink' : 'cheer', 40)} ${SE.gerr ? 'Hotovo – teď už víš jak' : 'Po krocích bez chyby!'}</h3><p class="ans">Výsledek: <span class="mq inl">${ansH(it.ans)}</span></p>`);
    if (SE.gerr && SE.req < 3 && SE.kind !== 'notebook') { const np = regen(it); if (np) { SE.items.push(np); SE.req++; } }
    row(SE.i + 1 < SE.items.length ? 'Další příklad' : 'Dokončit');
  }
  function onMain() {
    if (!SE) return;
    if (SE.phase === 'q') return check();
    if (SE.phase === 'g') return gCheck();
    if (SE.phase === 'gfb') return gNext();
    if (SE.phase === 'fb') { SE.i++; return SE.i >= SE.items.length ? finish() : showQ(); }
    if (SE.phase === 'end') return closeSE();
  }
  function finish() {
    const p = CUR(), g = mp(p.id), tot = SE.res.length, ok1 = SE.res.filter(r => r.first).length, acc = tot ? ok1 / tot : 0;
    const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.4 ? 1 : 0;
    if (SE.topic) { const t = tst(g, SE.topic); t.stars = Math.max(t.stars || 0, stars); if (acc >= 0.8 && t.lvl < 3) t.lvl++; else if (acc < 0.4 && t.lvl > 1) t.lvl--; }
    if (SE.kind === 'notebook') g.seen.nb = dayNum();
    const xp = SE.xp + (stars === 3 ? 3 : 0);
    addXP(p, xp); p.stats = p.stats || {}; p.stats.math = (p.stats.math || 0) + 1; touch(p); g.updatedAt = Date.now(); save();
    SE.phase = 'end'; $('#maBar').style.width = '100%';
    const msg = acc >= 0.9 ? 'Skvělá práce, tohle už umíš.' : acc >= 0.7 ? 'Dobře! Ještě kolo a bude to sedět.' : acc >= 0.4 ? 'Postup už znáš – procvič si to ještě jednou.' : 'Nevadí. Zkus příklady po krocích a podívej se do taháku.';
    $('#maBody').innerHTML = `<div class="mwrap done-wrap"><div class="done-hero">${mascot(acc >= 0.7 ? 'cheer' : acc >= 0.4 ? 'happy' : 'wink', 132, 'hop')}</div><h2 style="text-align:center">${esc(SE.title)} – hotovo!</h2>${starsHTML(stars)}<p class="mut" style="text-align:center">${msg}</p><div class="kpis" style="margin-top:14px">${kpi(`${ok1} z ${tot}`, 'správně napoprvé')}${kpi('+' + xp, 'XP')}</div></div>`;
    foot('', ''); row('Hotovo', SE.topic ? 'Další kolo' : null, () => { const t = SE.topic; closeSE(); practice(t); });
    if (stars >= 2) confetti();
  }
  function nextTest() { SE.i++; if (SE.i >= SE.items.length) finishTest(); else showQ(); }
  function finishTest() {
    clearInterval(SE.tm); SE.done = true;
    const p = CUR(), g = mp(p.id), max = SE.items.length, pts = SE.res.reduce((a, r) => a + (r ? r.pts : 0), 0);
    const pc = Math.round(100 * pts / max), grade = pc >= 90 ? 1 : pc >= 75 ? 2 : pc >= 50 ? 3 : pc >= 30 ? 4 : 5, sec = Math.round((Date.now() - SE.t0) / 1000);
    g.tests.push({ at: Date.now(), pts, max, grade, sec }); if (g.tests.length > 30) g.tests.shift();
    SE.items.forEach((it, i) => { const r = SE.res[i]; const t = tst(g, it.topic); t.n++; const ok = r && r.v === 'ok'; if (ok) t.ok++; t.rec.push(ok ? 1 : 0); if (t.rec.length > 12) t.rec.shift(); });
    const xp = Math.round(pts * 2) + (grade === 1 ? 5 : 0);
    addXP(p, xp); touch(p); g.updatedAt = Date.now(); save();
    SE.phase = 'end'; $('#maBar').style.width = '100%';
    const wrong = SE.items.filter((it, i) => !SE.res[i] || SE.res[i].v !== 'ok');
    const mark = v => (v === 'ok' ? '✓' : v === 'reduce' ? '½ – nezkráceno' : v === 'skip' ? 'přeskočeno' : '✗');
    $('#maBody').innerHTML = `<div class="mwrap"><div class="tgrade"><div class="grade g${grade}">${grade}</div><div>${mascot(grade <= 2 ? 'cheer' : grade === 3 ? 'happy' : 'oops', 84, grade <= 2 ? 'hop' : '')}</div></div>
      <h2 style="text-align:center">${grade === 1 ? 'Jednička! Na test jsi připravený.' : grade === 2 ? 'Dvojka – skoro to máš.' : grade === 3 ? 'Trojka – ještě to chce procvičit.' : 'Tohle chce ještě trénink.'}</h2>
      <div class="kpis" style="margin:14px 0">${kpi(`${String(pts).replace('.', ',')} z ${max}`, 'bodů')}${kpi(pc + ' %', 'úspěšnost')}${kpi(`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 'čas')}</div>
      <p class="mut small">Známkování: 90 % a víc = 1, 75 % = 2, 50 % = 3, 30 % = 4. Nezkrácený výsledek = půl bodu.</p>
      <ol class="tres">${SE.items.map((it, i) => { const r = SE.res[i] || { v: 'skip', inp: '' }; return `<li class="${r.v}"><div class="mq inl">${it.html}</div><p class="small">Tvoje odpověď: <span class="mq inl">${r.inp ? inHTML(r.inp, true) : '—'}</span> ${mark(r.v)}${r.v === 'ok' ? '' : ` · správně: <span class="mq inl">${ansH(it.ans)}</span>`}</p>${r.v !== 'ok' && it.expr ? `<p class="small note2">${diagnose(it, (parseAns(r.inp) || {}).q)}</p>` : ''}<details><summary>Postup</summary>${solHTML(it.sol)}</details></li>`; }).join('')}</ol></div>`;
    foot('', '');
    SE.wrong = wrong;
    row('Hotovo', wrong.length ? `Procvičit chyby (${wrong.length})` : null, () => { const w = SE.wrong; closeSE(); fixMistakes(w); });
    if (grade <= 2) confetti();
  }

  /* ===================== spouštění ===================== */
  function practice(topic) {
    const g = mp(CUR().id), t = tst(g, topic), items = [];
    for (let i = 0; i < 8; i++) { const p = TOP[topic].gen(t.lvl); if (p) items.push(p); }
    openSE({ kind: 'practice', topic, title: TOP[topic].t, items });
  }
  function mix() {
    const items = [gScit(2), gNas(2), gDel(2), gZav(2), gZav(2), gRov(2), gZav(2), gRov(2)].filter(Boolean);
    openSE({ kind: 'mix', title: 'Rychlý mix', items });
  }
  function notebook() { openSE({ kind: 'notebook', title: 'Příklady ze sešitu', items: notebookItems() }); }
  function test() { const items = TEST.map(([f, t]) => f(2, t)).filter(Boolean); openSE({ kind: 'test', title: 'Test nanečisto', items }); }
  function fixMistakes(list) {
    const items = [];
    list.forEach(it => { for (let k = 0; k < 2; k++) { const p = TOP[it.topic].gen(2, it.tpl); if (p) items.push(p); } });
    openSE({ kind: 'fix', title: 'Oprava chyb z testu', items: items.slice(0, 10) });
  }
  function howTo(id) {
    const sec = SHEET.find(s => s.id === id) || SHEET[0], ex = sec.ex ? sec.ex() : null;
    overlayShell('Jak na to: ' + sec.t, 'ma');
    $('#maClose').onclick = () => { closeOverlay(); };
    let shown = 1;
    const draw = () => {
      $('#maBody').innerHTML = `<div class="mwrap"><h2>${esc(sec.t)}</h2><ul class="mrules">${sec.items.map(x => `<li>${mt(esc(x))}</li>`).join('')}</ul>
        ${ex ? `<h3 style="margin-top:18px">Vzorový příklad</h3><p class="mtask2">${esc(ex.task)}</p><div class="mq">${ex.html}</div><ol class="msol">${ex.sol.lines.slice(1, shown).map(l => `<li class="${l.fin ? 'fin' : ''}"><div class="ml">${l.st ? '' : opH('=')}${l.h}</div>${l.note ? `<p class="mn">${l.note}</p>` : ''}</li>`).join('')}</ol>${shown >= ex.sol.lines.length && ex.sol.check ? `<p class="mchk">${ex.sol.check}</p>` : ''}` : ''}</div>`;
      $('#maBar').style.width = ex ? Math.round(100 * (shown - 1) / Math.max(1, ex.sol.lines.length - 1)) + '%' : '100%';
      const more = ex && shown < ex.sol.lines.length;
      $('#maRow').innerHTML = `${more ? '<button class="btn ghost" id="maAll">Celý postup</button>' : ''}<button class="btn" id="maBtn">${more ? 'Další krok' : TOP[id] ? 'Procvičit' : 'Zavřít'}</button>`;
      $('#maBtn').onclick = () => { if (more) { shown++; draw(); } else { closeOverlay(); if (TOP[id]) practice(id); } };
      if (more) $('#maAll').onclick = () => { shown = ex.sol.lines.length; draw(); };
    };
    draw();
  }

  /* ===================== obrazovky ===================== */
  const tabs = [['mhome', 'math', 'Témata'], ['mtest', 'check', 'Test'], ['msheet', 'book', 'Tahák'], ['family', 'people', 'Rodina'], ['me', 'user', 'Já']];
  const badge = () => `<span class="mbadge" aria-hidden="true">${ic('math')}</span>`;
  function heroArt() {
    return `<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Maskot u tabule se zlomky"><defs><linearGradient id="mhs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdbdff"/><stop offset="1" stop-color="#f4efff"/></linearGradient></defs>
      <rect width="800" height="300" fill="url(#mhs)"/><rect x="300" y="34" width="440" height="200" rx="14" fill="#1f4b3a" stroke="#8a5a2b" stroke-width="12"/>
      <g fill="#f6f3e8" font-family="Lexend, sans-serif" font-weight="600" text-anchor="middle">
        <text x="372" y="112" font-size="34">2</text><rect x="352" y="122" width="40" height="4"/><text x="372" y="160" font-size="34">7</text>
        <text x="420" y="138" font-size="34">·</text><text x="452" y="140" font-size="60" font-weight="300">(</text>
        <text x="496" y="112" font-size="34">1</text><rect x="476" y="122" width="40" height="4"/><text x="496" y="160" font-size="34">2</text>
        <text x="540" y="138" font-size="34">+</text>
        <text x="584" y="112" font-size="34">1</text><rect x="564" y="122" width="40" height="4"/><text x="584" y="160" font-size="34">5</text>
        <text x="628" y="140" font-size="60" font-weight="300">)</text><text x="676" y="138" font-size="34">= ?</text></g>
      <rect x="0" y="262" width="800" height="38" fill="#b9a4f0"/><rect x="290" y="236" width="460" height="10" rx="4" fill="#8a5a2b"/>
      <svg x="92" y="104" width="170" height="170" viewBox="0 0 120 120">${mascotInner('happy')}</svg></svg>`;
  }
  const topicCard = (g, id) => {
    const T = TOP[id], t = g.topics[id], pc = pct(t);
    return `<div class="mtopic"><div class="grow"><b>${esc(T.t)}${T.test ? ' <span class="tag-t">v testu</span>' : ''}</b><span class="mut small">${T.s ? 'Učebnice ' + T.s + ' · ' : ''}${esc(T.d)}</span><div class="mbar" role="img" aria-label="Zvládnuto ${pc} %"><i style="width:${pc}%"></i></div><span class="mut small">${t && t.n ? `Zvládnuto ${pc} % · ${starsHTML(t.stars || 0)}` : 'Zatím nezkoušeno'}</span></div><div class="row wrap mt-acts"><button class="pill" data-act="maHow" data-id="${id}">${ic('book')} Jak na to</button><button class="btn sm" data-act="maGo" data-id="${id}">Procvičit</button></div></div>`;
  };
  function vHome(p) {
    const g = mp(p.id), tx = todayXP(p), goal = p.goal || 20, ready = readiness(g), bt = bestToday(g), today = dayNum();
    const step = (done, txt, act, lab) => `<li class="${done ? 'pdone' : ''}"><span class="ck">${done ? ic('check') : ''}</span><span class="grow">${txt}</span>${act ? `<button class="pill" data-act="${act}">${lab}</button>` : ''}</li>`;
    const tt = testTopics(), tdone = tt.filter(k => (g.topics[k] || {}).stars >= 2).length;
    let h = `<section class="today mhero"><div class="today-art">${heroArt()}<span class="sign">7. ročník</span></div><div class="today-body"><div class="today-top"><div><h2>Matematika – ${esc(p.name)}</h2><p>Zlomky, celá a racionální čísla podle učebnice Odvárko (Prometheus). Každý příklad má postup krok za krokem.</p></div>${ring(Math.min(1, tx / goal), tx, goal)}</div>
      <div class="acts"><button class="btn" data-act="maNb">${ic('book')} Příklady ze sešitu</button><button class="btn tr" data-act="maTest">${ic('check')} Test nanečisto</button></div></div></section>`;
    h += `<div class="card mplan" style="margin-top:14px"><h3>Příprava na test: počítání se zlomky a rovnice</h3><div class="ready"><span class="small">Připravenost</span><div class="mbar"><i style="width:${ready}%"></i></div><b>${ready} %</b></div>
      <ol class="plan">${step(g.seen.sheet === today, 'Projdi si tahák s pravidly', 'maSheet', 'Tahák')}${step(g.seen.nb === today, 'Vyřeš příklady ze sešitu (s postupem)', 'maNb', 'Spustit')}${step(tdone === tt.length, `Procvič témata z testu na 2 hvězdy (${tdone} z ${tt.length})`, 'maMix', 'Rychlý mix')}${step(bt <= 1, bt < 9 ? `Test nanečisto – dnes nejlépe ${bt}, cíl jednička` : 'Test nanečisto – cíl jednička', 'maTest', 'Spustit')}</ol></div>`;
    CH.forEach(c => { h += `<div class="mch"><h2>${c.n} · ${esc(c.t)}</h2><p class="mut small">${esc(c.d)}</p></div><div class="mtopics">${c.topics.map(id => topicCard(g, id)).join('')}</div>`; });
    h += `<p class="mut small" style="margin-top:18px">Celá čísla a racionální čísla (kapitoly 4–6) přibudou v další verzi.</p>`;
    return h;
  }
  function vTest(p) {
    const g = mp(p.id), ts = g.tests.slice().reverse();
    return `<h1 class="ph1">Test nanečisto</h1><div class="card"><p>10 příkladů jako v sešitě: 6× počítání se zlomky a závorkami, 4× rovnice s x. Žádné nápovědy, výsledek se ukáže až na konci – se známkou a postupem u každého příkladu.</p>
      <ul class="mrules small"><li>Piš si postup na papír, sem zadávej jen výsledek.</li><li>Výsledek vždycky zkrať (nezkrácený = půl bodu).</li><li>U rovnic si udělej zkoušku.</li></ul>
      <div class="row wrap" style="margin-top:12px"><button class="btn" data-act="maTest">${ic('check')} Spustit test</button><button class="btn ghost" data-act="maMix">Rychlý mix na rozehřátí</button></div></div>
      <h2 style="margin-top:20px">Moje testy</h2>${ts.length ? `<div class="thist">${ts.map(t => `<div class="trow"><span class="grade sm g${t.grade}">${t.grade}</span><span class="grow"><b>${String(t.pts).replace('.', ',')} z ${t.max} bodů</b><span class="mut small">${esc(ago(t.at))} · ${Math.floor(t.sec / 60)} min ${t.sec % 60} s</span></span></div>`).join('')}</div>` : '<p class="mut">Zatím žádný test. Až ho napíšeš, uvidíš tu známky.</p>'}`;
  }
  function vSheet(p) {
    const g = mp(p.id); if (g.seen.sheet !== dayNum()) { g.seen.sheet = dayNum(); g.updatedAt = Date.now(); save(); }
    return `<h1 class="ph1">Tahák</h1><p class="mut">Všechna pravidla na jednom místě. U každého je vzorový příklad krok za krokem.</p><div class="sheet">${SHEET.map(s => `<section class="card"><h3>${esc(s.t)}</h3><ul class="mrules">${s.items.map(x => `<li>${mt(esc(x))}</li>`).join('')}</ul>${s.ex ? `<button class="pill" data-act="maHow" data-id="${s.id}">${ic('next')} Ukázat příklad krok za krokem</button>` : ''}</section>`).join('')}</div>`;
  }
  const acts = {
    maGo: el => practice(el.dataset.id),
    maHow: el => howTo(el.dataset.id),
    maNb: () => notebook(),
    maTest: () => test(),
    maMix: () => mix(),
    maSheet: () => { V.tab = 'msheet'; renderTab(); window.scrollTo(0, 0); }
  };
  return {
    tabs, badge, acts, views: { mhome: vHome, mtest: vTest, msheet: vSheet }, isTab: t => ['mhome', 'mtest', 'msheet'].includes(t),
    /* pro testy */
    _: { Q, red, same, parse, solve, solveEq, hx, gen: { gKrat, gRoz, gScit, gNas, gDel, gZav, gRov }, ROV, ZAV, TOP, notebookItems, parseAns, verdict, diagnose, TEST, decStr, se: () => SE }
  };
})();
