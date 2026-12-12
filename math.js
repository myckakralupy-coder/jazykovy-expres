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
    if (peek() === '=') { next(); const r = expr(); parse.left = t.length - i; return EQ(l, r); }
    parse.left = t.length - i;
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
  const ansDisp = it => (it.check === 'cmp' ? it.sol.lines[it.sol.lines.length - 1].h : it.check === 'mix' ? mixH(it.ans) : it.check === 'decv' ? (decStr(it.ans) || hq(it.ans)) : hq(it.ans));
  function hx(e, first = true, hl) {
    let s = '';
    switch (e.k) {
      case 'n': s = e.raw ? fr(e.raw[0], e.raw[1]) : hq(e.q, !first && !e.br, e.dec, e.f1); if (e.raw && e.br) s = par(s); break;
      case 'x': s = VX; break;
      case 'fx': s = fr(e.top === 'x' ? VX : e.top, e.bot === 'x' ? VX : e.bot); break;
      case 'cx': s = e.br ? par(e.html) : e.html; break;
      case 'o': s = e.fx ? fr(hx(e.a, true, hl), hx(e.b, true, hl)) : hx(e.a, e.br ? true : first, hl) + opH(e.op) + hx(e.b, false, hl); if (e.br) s = par(s); break;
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
      const rw = op === '-' && b.n < 0 ? `${hq(a)} ${MI} ${hq(b, true)} = ${hq(a)} + ${-b.n} = ${hq(Q(r))}`
        : op === '+' && b.n < 0 ? `${hq(a)} + ${hq(b, true)} = ${hq(a)} ${MI} ${-b.n} = ${hq(Q(r))}`
          : `${hq(a)} ${OPS[op]} ${hq(b, true)} = ${hq(Q(r))}`;
      return [{ node: NQ(Q(r)), note: (sa ? sa + ' ' : '') + rw + '.' }];
    }
    const L = a.d === b.d ? a.d : a.d === 1 || b.d === 1 ? a.d * b.d : a.d * b.d, A = a.n * (L / a.d), Bv = b.n * (L / b.d), out = [];
    let note;
    if (a.d === b.d) note = `Stejný jmenovatel ${L}: čitatele ${op === '+' ? 'sečteme' : 'odečteme'}, jmenovatel opíšeme.`;
    else {
      const conv = [[a, A], [b, Bv]].filter(([q]) => q.d !== L).map(([q, v]) => q.d === 1 ? `${hq(q)} = ${hq(Q(v, L), false, false, true)}` : `${hq(q)} = ${fr(`${Math.abs(q.n)} · ${L / q.d}`, `${q.d} · ${L / q.d}`)} = ${hq(Q(v, L))}`);
      const m = lcm(a.d, b.d);
      note = a.d === 1 || b.d === 1 ? `Celé číslo zapíšeme jako zlomek se jmenovatelem ${L}: ${conv.join(', ')}.` : `Společný jmenovatel najdeme tak, že vynásobíme jmenovatele: ${a.d} · ${b.d} = ${L}. Každý zlomek rozšíříme jmenovatelem toho druhého: ${conv.join(', ')}.${m < L ? ` (Šlo by to i s menším jmenovatelem ${m}, výsledek je stejný.)` : ''}`;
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
  function fxSteps(a, b) {
    const r = Q(a.n * b.d, a.d * b.n), rr = red(r), out = [{ node: NQ(r, { f1: r.d === 1 }), note: `Nahoře vyšlo ${hq(a)}, dole ${hq(b)} – zlomek ${hq(r, false, false, true)}.` }];
    if (rr.d !== r.d || rr.n !== r.n) out.push({ node: NQ(rr), note: rr.d === 1 ? `${hq(r, false, false, true)} je celé číslo ${hq(rr)}.` : `Zkrátíme číslem ${r.d / rr.d}: ${hq(r)} = ${hq(rr)}.` });
    return out;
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
      if (node.fx) title = 'Dopočítej zlomek';
      else if (node.br) { nb++; title = tb > 1 ? `${nb}. závorka` : 'Nejdřív závorka'; }
      else if ((node.op === '*' || node.op === ':') && parent && (parent.op === '+' || parent.op === '-')) title = `Přednost má ${OPN[node.op]}`;
      else title = `Teď ${OPN[node.op]}`;
      const g = { title, sub: hx(Object.assign({}, node, { br: false })), before: cur, node, notes: [], from: lines.length - 1 };
      if ((node.op === '+' || node.op === '-') && !node.a.dec) maxL = Math.max(maxL, node.a.q.d === node.b.q.d ? node.a.q.d : node.a.q.d * node.b.q.d);
      if (node.op === ':' && node.b.q.n === 0) return { lines, groups, ans: null, maxL };
      const steps = node.fx ? fxSteps(node.a.q, node.b.q) : node.a.dec || node.b.dec ? decSteps(node)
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

  /* ===================== co se popletlo a jak to napravit ===================== */
  const negQ = q => Q(-q.n, q.d), absQ = q => Q(Math.abs(q.n), q.d);
  const mkQ = (n, d) => (d ? red(Q(n, d)) : null);
  /* typické chyby v jednom kroku: f vrátí chybné výsledky, co = co se popletlo, jak = jak to napravit */
  const MIST = [
    { ops: '+-', when: (a, b) => a.d !== b.d && a.d > 1 && b.d > 1, f: (a, b, op) => [mkQ(op === '+' ? a.n + b.n : a.n - b.n, op === '+' ? a.d + b.d : a.d - b.d)],
      co: op => `se ${op === '+' ? 'sečetli' : 'odečetli'} zvlášť čitatelé a zvlášť jmenovatelé`, jak: 'Zlomky jde sčítat a odčítat jen se stejným jmenovatelem (stejně velké díly). Nejdřív je převeď na společného jmenovatele, pak počítej jen s čitateli a jmenovatel opiš.' },
    { ops: '+-', when: (a, b) => a.d !== b.d && a.d > 1 && b.d > 1, f: (a, b, op) => { const s = op === '+' ? 1 : -1; return [mkQ(a.n + s * b.n, a.d * b.d), mkQ(a.n + s * b.n, lcm(a.d, b.d))]; },
      co: () => 'se jmenovatelé vynásobili, ale čitatelé se nerozšířili', jak: 'Když jmenovatele vynásobíš nějakým číslem, musíš stejným číslem vynásobit i čitatele – jinak se hodnota zlomku změní.' },
    { ops: '+-', when: (a, b) => a.d !== b.d && a.d > 1 && b.d > 1, f: (a, b, op) => { const s = op === '+' ? 1 : -1, L = a.d * b.d, M = lcm(a.d, b.d); return [mkQ(a.n * b.d + s * b.n, L), mkQ(a.n + s * b.n * a.d, L), mkQ(a.n * (M / a.d) + s * b.n, M), mkQ(a.n + s * b.n * (M / b.d), M)]; },
      co: () => 'se na společného jmenovatele rozšířil jen jeden zlomek', jak: 'Rozšířit se musí oba zlomky: každý čitatel vynásob stejným číslem, kterým jsi vynásobil jeho jmenovatele.' },
    { ops: '+-', when: (a, b) => (a.d === 1) !== (b.d === 1), f: (a, b, op) => [mkQ(op === '+' ? a.n + b.n : a.n - b.n, a.d === 1 ? b.d : a.d)],
      co: op => `se celé číslo ${op === '+' ? 'přičetlo' : 'odečetlo'} jen k čitateli`, jak: 'Celé číslo nejdřív převeď na zlomek se stejným jmenovatelem (třeba 2 = 6/3). Teprve potom počítej s čitateli.' },
    { ops: '-', when: (a, b) => b.n < 0, f: (a, b) => [OPF['+'](a, b)], co: () => 'se při odčítání záporného čísla nezměnilo znaménko', jak: 'Odečíst záporné číslo je totéž jako přičíst kladné: − (−5) = + 5.' },
    { ops: '+', when: (a, b) => b.n < 0, f: (a, b) => [OPF['-'](a, b)], co: () => 'se záporné číslo přičetlo, jako by bylo kladné', jak: 'Přičíst záporné číslo je totéž jako odečíst kladné: + (−5) = − 5.' },
    { ops: '+-', when: (a, b, op) => { const y = op === '+' ? b.n : -b.n; return a.n !== 0 && y !== 0 && (a.n < 0) !== (y < 0); }, f: (a, b, op) => { const s = OPF['+'](absQ(a), absQ(b)); return [s, negQ(s)]; },
      co: () => 'se čísla s různými znaménky sečetla, místo aby se odečetla', jak: 'Různá znaménka: od větší absolutní hodnoty odečti menší a výsledek má znaménko čísla s větší absolutní hodnotou (−3 + 5 = 2).' },
    { ops: '+-', when: (a, b, op) => { const y = op === '+' ? b.n : -b.n; return a.n < 0 && y < 0; }, f: (a, b) => { const s = OPF['-'](absQ(a), absQ(b)); return [s, negQ(s)]; },
      co: () => 'se dvě záporná čísla odečetla, místo aby se sečetla', jak: 'Dvě záporná čísla: sečti jejich absolutní hodnoty a dej minus (−3 + (−5) = −8).' },
    { ops: '*', when: (a, b) => a.d === b.d && a.d > 1, f: (a, b) => [mkQ(a.n * b.n, a.d)], co: () => 'se jmenovatel jen opsal', jak: 'Při násobení zlomků se násobí čitatel s čitatelem a jmenovatel se jmenovatelem. Jmenovatel se opisuje jen při sčítání a odčítání.' },
    { ops: '*', when: (a, b) => a.d > 1 && b.d > 1, f: (a, b) => [mkQ(a.n * b.n, a.d + b.d)], co: () => 'se čitatelé vynásobili, ale jmenovatelé sečetli', jak: 'Při násobení zlomků se násobí obojí: čitatel · čitatel a jmenovatel · jmenovatel.' },
    { ops: '*', when: (a, b) => a.d > 1 || b.d > 1, f: (a, b) => [OPF[':'](a, b)], co: () => 'se násobilo do kříže, jako při dělení', jak: 'Při násobení: čitatel · čitatel a jmenovatel · jmenovatel. Převrací se jen při dělení.' },
    { ops: '*', when: (a, b) => (a.d === 1) !== (b.d === 1) && Math.abs((a.d === 1 ? a : b).n) > 1, f: (a, b) => [a.d === 1 ? b : a], co: () => 'se celým číslem vynásobil čitatel i jmenovatel', jak: 'Celé číslo násobí jen čitatele (3 · 2/7 = 6/7). Vynásobit čitatele i jmenovatele je rozšiřování – hodnota se tím nezmění.' },
    { ops: ':', when: (a, b) => b.n !== 0, f: (a, b) => [OPF['*'](a, b)], co: () => 'se dělitel nepřevrátil a rovnou se násobilo', jak: 'Dělení zlomkem: zlomek za dvojtečkou (dělitele) otoč a pak násob – a/b : c/d = a/b · d/c.' },
    { ops: ':', when: (a, b) => a.n !== 0 && b.n !== 0, f: (a, b) => [OPF['*'](Q(a.d, a.n), b)], co: () => 'se převrátil první zlomek místo druhého', jak: 'Převrací se jen dělitel – zlomek za dvojtečkou. První zlomek zůstává, jak je.' },
    { ops: '+-*:', when: (a, b, op) => a.n < 0 || b.n < 0 || (OPF[op](a, b) || Q(0)).n < 0, f: (a, b, op) => { const r = OPF[op](a, b); return r && r.n ? [negQ(r)] : []; },
      co: () => 'je obráceně znaménko', jak: (a, b, op) => (op === '*' || op === ':' ? 'Při násobení a dělení: stejná znaménka → plus, různá znaménka → minus.' : signAdd(a, b, op) || 'Zkontroluj znaménko výsledku.') }
  ];
  const opNodes = e => { const out = []; (function w(x) { if (x && x.k === 'o') { w(x.a); w(x.b); out.push(x); } })(e); return out; };
  const inside = (x, y) => x === y || (x.k === 'o' && (inside(x.a, y) || inside(x.b, y)));
  const plain = n => Object.assign({}, n, { br: false });
  function evAlt(e, alt) {
    if (alt.has(e)) return alt.get(e);
    if (e.k === 'n') return e.q;
    if (e.k !== 'o') return null;
    const a = evAlt(e.a, alt), b = evAlt(e.b, alt);
    return a && b ? OPF[e.op](a, b) : null;
  }
  /* co muselo vyjít v jedné části, když ta druhá byla spočítaná správně */
  function implied(op, side, u, a, b) {
    if (op === '+') return OPF['-'](u, side === 'a' ? b : a);
    if (op === '-') return side === 'a' ? OPF['+'](u, b) : OPF['-'](a, u);
    if (op === '*') return side === 'a' ? (b.n ? OPF[':'](u, b) : null) : (a.n ? OPF[':'](u, a) : null);
    if (op === ':') return side === 'a' ? OPF['*'](u, b) : (u.n ? OPF[':'](a, u) : null);
    return null;
  }
  function natDen(C) { const a = ev(C.a), b = ev(C.b); if (!a || !b) return 0; return C.op === ':' ? a.d * Math.abs(b.n) : a.d * b.d; }
  const plaus = (C, v) => { const nd = natDen(C), r = red(v); return !!nd && nd % r.d === 0 && Math.abs(r.n) <= 30 * nd; };
  /* najde, kde a jak se žák nejspíš spletl: E = výraz (zadání nebo poslední správný řádek), user = jeho výsledek */
  function findMist(E, user, pa, depth = 0) {
    if (!E || !user || E.k !== 'o' || depth > 4) return null;
    const right = ev(E); if (!right || same(user, right)) return null;
    const nodes = opNodes(E), cands = [];
    for (const nd of nodes) {
      if (nd.fx) continue;
      const a = ev(nd.a), b = ev(nd.b), r = a && b ? OPF[nd.op](a, b) : null; if (!r) continue;
      for (const m of MIST) if (m.ops.includes(nd.op) && m.when(a, b, nd.op)) for (const w of m.f(a, b, nd.op)) if (w && !same(w, r)) cands.push({ nd, m, w, a, b });
    }
    if (depth === 0 && !nodes.some(n => n.fx)) {
      if (countBr(E)) { const v = evNoBr(E, true); if (v && same(v, user)) return { model: true, co: 'se nejdřív nespočítala závorka', jak: 'Co je v závorce, se počítá jako první. Potom násobení a dělení, nakonec sčítání a odčítání.' }; }
      const v = evNoBr(E, false); if (v && same(v, user)) return { model: true, co: 'se počítalo popořadě zleva doprava', jak: 'Násobení a dělení má přednost před sčítáním a odčítáním – když nejsou závorky, počítá se jako první.' };
    }
    const out = c => ({ model: true, at: c.nd, top: c.nd === E && depth === 0, co: c.m.co(c.nd.op), jak: typeof c.m.jak === 'function' ? c.m.jak(c.a, c.b, c.nd.op) : c.m.jak });
    for (const c of cands) { const v = evAlt(E, new Map([[c.nd, c.w]])); if (v && same(v, user)) return out(c); }
    for (let i = 0; i < cands.length; i++) for (let j = i + 1; j < cands.length; j++) {
      const c = cands[i], d = cands[j];
      if (c.m !== d.m || inside(c.nd, d.nd) || inside(d.nd, c.nd)) continue;
      const v = evAlt(E, new Map([[c.nd, c.w], [d.nd, d.w]])); if (v && same(v, user)) return Object.assign(out(c), { twice: true });
    }
    if (depth === 0) {
      for (const nd of nodes) if (nd !== E) { const v = ev(nd); if (v && same(v, user)) return { model: true, at: nd, noMeth: true, co: 'je spočítaná jen tahle část příkladu', jak: 'Výsledek té části dosaď zpátky do příkladu a počítej dál, dokud nezůstane jedno číslo.' }; }
      if (right.n && same(user, Q(right.d, right.n))) return { model: true, co: 'je výsledek převrácený – čitatel a jmenovatel jsou prohozené', jak: 'Převrací se jen dělitel (zlomek za dvojtečkou) a výsledek už se pak nepřevrací.' };
      if (same(negQ(user), right)) return { model: true, co: 'je u výsledku obráceně znaménko', jak: 'Projdi znaménka krok po kroku: minus krát minus je plus, odečíst záporné číslo = přičíst kladné.' };
    }
    if (!E.fx) {
      const a = ev(E.a), b = ev(E.b), tries = [];
      if (a && b) for (const s of ['a', 'b']) if (E[s].k === 'o') { const v = implied(E.op, s, user, a, b); if (v && !same(v, ev(E[s]))) tries.push({ C: E[s], v, ok: plaus(E[s], v) }); }
      tries.sort((x, y) => y.ok - x.ok);
      for (const t of tries) { const sub = findMist(t.C, t.v, null, depth + 1); if (sub && (sub.model || t.ok)) return sub; }
      for (const t of tries) if (t.ok) return { model: false, at: t.C, got: red(t.v), text: `V části <span class="mq inl">${hx(plain(t.C))}</span> podle výsledku vyšlo <span class="mq inl">${hq(red(t.v))}</span> – a to nesedí.`, jak: 'Přepočítej tuhle část znovu, pomalu krok po kroku.' };
    }
    if (depth === 0 && pa && pa.raw && !pa.mixed && (user.n < 0) === (right.n < 0)) {
      const r0 = red(right), U = pa.raw, rn = Math.abs(r0.n);
      if (U.d % r0.d === 0 && rn * (U.d / r0.d) !== U.n) return { model: false, text: `Jmenovatel ${U.d} je v pořádku – chyba je v čitateli.`, jak: 'Projdi, jak vznikl čitatel: při rozšiřování se čitatel násobí stejným číslem jako jmenovatel, pak se čitatelé sčítají (odčítají) nebo násobí.' };
      if (rn && U.n % rn === 0 && r0.d * (U.n / rn) !== U.d) return { model: false, text: `Čitatel ${U.n} je v pořádku – chyba je ve jmenovateli.`, jak: 'Projdi, jak vznikl jmenovatel: při sčítání a odčítání se (společný) jmenovatel jen opíše, při násobení se jmenovatelé násobí.' };
    }
    return null;
  }
  /* chybný řádek: porovná ho s předchozím správným a najde část, která se změnila */
  function lineMist(P, B) {
    if (!P || !B) return null;
    let p = P, b = B;
    for (let k = 0; k < 16; k++) {
      if (p.k === 'o' && b.k === 'o' && p.op === b.op && !p.fx && !b.fx) {
        const sa = same(ev(p.a), ev(b.a)), sb = same(ev(p.b), ev(b.b));
        if (sa && !sb) { p = p.b; b = b.b; continue; }
        if (sb && !sa) { p = p.a; b = b.a; continue; }
      }
      break;
    }
    if (p === P) return null;
    const v = ev(b); if (!v) return null;
    if (p.k === 'n') return { model: true, text: `Při opisování se číslo <span class="mq inl">${hq(p.q)}</span> změnilo na <span class="mq inl">${hx(b)}</span>.`, jak: 'Čísla, se kterými v tomhle kroku nepočítáš, jen přesně opiš.' };
    if (p.k !== 'o') return null;
    return findMist(p, v, null, 1) || { model: false, at: p, text: `V části <span class="mq inl">${hx(plain(p))}</span> ti vyšlo <span class="mq inl">${hx(b)}</span>${b.k === 'n' ? '' : ` = ${hq(v)}`} – a to nesedí.`, jak: 'Přepočítej tuhle část znovu, pomalu krok po kroku.' };
  }
  /* rovnice: typická chyba v opačné operaci + zkouška dosazením */
  function eqMist(it, user) {
    if (!it || !it.eq || !user || !it.expr || it.expr.k !== 'eq') return null;
    const w = (it.wrong || []).find(([q]) => same(q, user)), L = it.expr.l, C = it.expr.r.q;
    let zk = '';
    try { const sl = subst(L, user), lv = ev(sl); if (lv) zk = `Zkouška: když dosadíš x = ${hq(user)}, vyjde <span class="mq inl">${hx(sl)}${opH('=')}${hq(lv)}</span>, ale na pravé straně je <span class="mq inl">${hq(C)}</span>. `; } catch (e) { zk = ''; }
    const g = it.sol.groups[0], rule = g ? String(g.title).replace(/\.\s*$/, '') + '.' : '';
    return { model: !!w, text: w ? w[1] : `Pro x = ${hq(user)} rovnice neplatí.`, jak: `${zk}${eqRoles(it.expr) || rule}` };
  }
  /* rovnice: kdo je kdo (sčítanec, menšenec…) s čísly z příkladu */
  function eqRoles(eq) {
    const L = eq && eq.l; if (!L || L.k !== 'o' || !eq.r || eq.r.k !== 'n') return '';
    const xLeft = hasX(L.a), xp = xLeft ? L.a : L.b, other = xLeft ? L.b : L.a, op = L.op;
    if (xp.k !== 'x' || other.k !== 'n') return '';
    const o = hq(other.q), ow = hq(other.q, true), c = hq(eq.r.q), cw = hq(eq.r.q, true), f = t => `<span class="mq inl">${VX}${opH('=')}${t}</span>`;
    if (op === '+') return `${VX} je sčítanec, ${o} druhý sčítanec a ${c} součet. Sčítanec zjistíš tak, že od součtu odečteš druhý sčítanec: ${f(c + opH('-') + ow)}.`;
    if (op === '-' && xLeft) return `${VX} je menšenec (od něj se odčítá), ${o} menšitel a ${c} rozdíl. Menšenec = rozdíl + menšitel: ${f(c + opH('+') + ow)}.`;
    if (op === '-') return `${VX} je menšitel (ten se odčítá), ${o} menšenec a ${c} rozdíl. Menšitel = menšenec − rozdíl: ${f(o + opH('-') + cw)}.`;
    if (op === '*') return `${VX} je činitel, ${o} druhý činitel a ${c} součin. Činitel = součin : druhý činitel: ${f(c + opH(':') + ow)}.`;
    if (op === ':' && xLeft) return `${VX} je dělenec, ${o} dělitel a ${c} podíl. Dělenec = podíl · dělitel: ${f(c + opH('*') + ow)}.`;
    return `${VX} je dělitel, ${o} dělenec a ${c} podíl. Dělitel = dělenec : podíl: ${f(o + opH(':') + cw)}.`;
  }
  function methodHTML(m, full) {
    try {
      const s = solve(plain(m.at)); if (!s.groups.length) return '';
      if (full) return `Správně: <span class="mq inl">${s.lines.map(l => l.h).join(opH('='))}</span>`;
      const g = m.model ? s.groups[s.groups.length - 1] : s.groups[0], ns = g.notes.filter(Boolean);
      if (m.top && s.groups.length === 1 && ns.length < 2) return '';
      return ns[0] || '';
    } catch (e) { return ''; }
  }
  function mistHTML(m, full, pre) {
    if (!m) return '';
    const where = m.at ? `<span class="mq inl">${hx(plain(m.at))}</span>` : '';
    const co = m.text || (where ? `U kroku ${where} to vypadá, že ${m.co}${m.twice ? ' – a stejně i v dalším kroku' : ''}.` : `Vypadá to, že ${m.co}.`);
    const meth = m.at && !m.noMeth ? methodHTML(m, full) : '';
    return `<p class="note"><b>Co se popletlo:</b> ${pre || ''}${co}</p><p class="note"><b>Jak to napravit:</b> ${m.jak}${meth ? ' ' + meth : ''}</p>`;
  }
  const reduceTip = pa => (pa && pa.raw && !pa.mixed && gcd(pa.raw.n, pa.raw.d) > 1 ? `<p class="note">A ještě: ${fr(pa.raw.n, pa.raw.d)} by šlo zkrátit – výsledek na konci vždycky zkrať.</p>` : '');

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
    }, p => nice(p.sol, { dl: lvl === 1 ? 30 : lvl === 2 ? 60 : 90, an: 50, ad: 60, lim: 150 }));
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
      p => nice(p.sol, { dl: lvl === 1 ? 36 : 60, an: 40, ad: 45, lim: 150 }));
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

  /* ===================== porovnávání, smíšená čísla, celá a racionální čísla ===================== */
  const ri = (a, b) => { let v = 0; while (v === 0) v = R(a, b); return v; };
  const absH = v => `<span class="abs">|</span>${hq(Q(v))}<span class="abs">|</span>`;
  const fsd = q => { const t = decStr(q).replace(MI, '-'); return q.n < 0 ? `(${t})` : t; };
  function osa(from, to, mark, labels) {
    const n = to - from, x = v => (30 + (v - from) * (540 / n)).toFixed(1);
    let h = `<svg class="osa" viewBox="0 0 600 100" role="img" aria-label="Číselná osa"><line x1="12" y1="52" x2="588" y2="52" stroke="currentColor" stroke-width="3"/><path d="M590 52l-13-7v14z" fill="currentColor"/>`;
    for (let v = from; v <= to; v++) {
      h += `<line x1="${x(v)}" y1="${v === 0 ? 36 : 43}" x2="${x(v)}" y2="${v === 0 ? 68 : 61}" stroke="currentColor" stroke-width="${v === 0 ? 4 : 2}"/>`;
      if (labels.includes(v)) h += `<text x="${x(v)}" y="92" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor">${v < 0 ? MI + (-v) : v}</text>`;
    }
    if (mark !== null && mark !== undefined) h += `<circle cx="${x(mark)}" cy="52" r="10" fill="#6a4fb0"/><text x="${x(mark)}" y="26" text-anchor="middle" font-size="22" font-weight="800" fill="#6a4fb0">?</text>`;
    return h + '</svg>';
  }
  function cmpNotes(a, b, dec) {
    const out = [];
    if (a.n === 0 || b.n === 0) { out.push({ h: '', note: 'Nula je větší než každé záporné číslo a menší než každé kladné.' }); return out; }
    if ((a.n < 0) !== (b.n < 0)) { out.push({ h: '', note: 'Záporné číslo je vždy menší než kladné – na číselné ose leží vlevo od nuly.' }); return out; }
    if (dec && decStr(a) && decStr(b)) out.push({ h: `${decStr(a)}<span class="op cmpq">?</span>${decStr(b)}`, note: 'Zapíšeme obě čísla jako desetinná čísla.' });
    else if (a.d !== 1 || b.d !== 1) {
      const L = a.d === b.d ? a.d : a.d * b.d, A = a.n * L / a.d, B = b.n * L / b.d;
      if (a.d !== b.d) out.push({ h: `${hq(Q(A, L), false, false, true)}<span class="op cmpq">?</span>${hq(Q(B, L), false, false, true)}`, note: `Společný jmenovatel: ${a.d} · ${b.d} = ${L}.` });
      out.push({ h: '', note: `Při stejném jmenovateli porovnáme čitatele: ${A < 0 ? MI + (-A) : A} a ${B < 0 ? MI + (-B) : B}.` });
    }
    if (a.n < 0) out.push({ h: '', note: 'Obě čísla jsou záporná: větší je to, které je blíž nule – má menší absolutní hodnotu.' });
    else if (a.d === 1 && b.d === 1) out.push({ h: '', note: 'Větší je to číslo, které leží na číselné ose víc vpravo.' });
    return out;
  }
  const SYM = { '<': '&lt;', '=': '=', '>': '&gt;' };
  function cmpP(topic, a, b, ha, hb, tpl, dec) {
    const r = a.n * b.d - b.n * a.d, sym = r < 0 ? '<' : r > 0 ? '>' : '=';
    const notes = cmpNotes(a, b, dec), q = `${ha}<span class="op cmpq">?</span>${hb}`;
    const lines = [{ h: q, note: '', st: true }].concat(notes.map(n => ({ h: n.h, note: n.note, st: true })), [{ h: `${ha}<span class="op">${SYM[sym]}</span>${hb}`, note: '', st: true, fin: true }]);
    return { topic, tpl, task: 'Porovnej – vyber znak <, = nebo >.', html: q, ans: Q(r < 0 ? -1 : r > 0 ? 1 : 0), sym, check: 'cmp', sol: { lines, groups: [{ title: 'Porovnej obě čísla', sub: q, res: null, notes: notes.map(n => n.note) }] } };
  }
  const oneP = (topic, tpl, task, html, ans, check, lines, title) => ({ topic, tpl, task, html, ans, check, sol: { lines, groups: [{ title: title || task, sub: html, res: ans, notes: lines.map(l => l.note).filter(Boolean) }] } });
  function gPor(lvl) {
    let a = rf(lvl, Math.random() < 0.3), b = rf(lvl, Math.random() < 0.3);
    const v = Math.random();
    if (v < 0.15) { const k = R(2, 4); b = Q(a.n * k, a.d * k); }
    else if (v < 0.35) { const n = R(1, 4), d1 = R(n + 1, 9); let d2 = R(n + 1, 10); if (d2 === d1) d2 = d1 + 1; a = Q(n, d1); b = Q(n, d2); }
    else if (v < 0.5) { const d = R(5, 12); a = Q(R(1, d - 1), d); b = Q(R(1, d - 1), d); }
    return cmpP('por', a, b, hq(a, false, false, a.d === 1), hq(b, false, false, b.d === 1), 'por');
  }
  function smisP(v, lvl) {
    if (v === 0) {
      const d = P([2, 3, 4, 5, 6, 7, 8, 9, 10]), w = R(1, lvl === 1 ? 3 : 6); let r = R(1, d - 1); while (gcd(r, d) !== 1) r = R(1, d - 1);
      const q = Q(w * d + r, d);
      return oneP('smis', 'smis-a', 'Převeď na smíšené číslo.', hq(q), q, 'mix', [{ h: hq(q), note: '', st: true },
        { h: `${q.n} : ${d} = ${w}, zbytek ${r}`, note: 'Vydělíme čitatele jmenovatelem: podíl je celá část, zbytek je nový čitatel, jmenovatel zůstane.', st: true },
        { h: `${hq(q)}${opH('=')}${mixH(q)}`, note: '', st: true, fin: true }], `Vyděl ${q.n} : ${d}`);
    }
    if (v === 1) {
      const d = P([2, 3, 4, 5, 6, 7, 8, 9]), w = R(1, 5); let r = R(1, d - 1); while (gcd(r, d) !== 1) r = R(1, d - 1);
      const q = Q(w * d + r, d);
      return oneP('smis', 'smis-b', 'Převeď smíšené číslo na zlomek.', mixH(q), q, 'frac', [{ h: mixH(q), note: '', st: true },
        { h: fr(`${w} · ${d} + ${r}`, d), note: 'Celou část vynásobíme jmenovatelem a přičteme čitatele. Jmenovatel opíšeme.' },
        { h: hq(q), note: '', fin: true }], `Celá část · jmenovatel + čitatel`);
    }
    if (v === 2) {
      const [d, k] = P([[2, 5], [4, 25], [5, 2], [10, 1], [20, 5], [25, 4], [50, 2]]); let n = R(1, lvl === 1 ? d - 1 : 2 * d); while (gcd(n, d) !== 1) n = R(1, 2 * d);
      const q = Q(n, d), T = d * k;
      const lines = [{ h: hq(q), note: '' }];
      if (k > 1) lines.push({ h: fr(`${n} · ${k}`, `${d} · ${k}`), note: `Rozšíříme na jmenovatel ${T}.` }, { h: fr(n * k, T), note: '' });
      lines.push({ h: decStr(q), note: `${T === 10 ? 'Desetiny' : 'Setiny'}: ${n * k} ${T === 10 ? 'desetin' : 'setin'} = ${decStr(q)}.`, fin: true });
      return oneP('smis', 'smis-c', 'Zapiš jako desetinné číslo.', hq(q), q, 'decv', lines, `Rozšiř na jmenovatel ${T}`);
    }
    const T = P([10, 100]), n0 = T === 10 ? R(1, 19) : R(1, 199);
    if (n0 % 10 === 0 && T === 100) return smisP(3, lvl);
    const q = red(Q(n0, T));
    if (q.d === 1) return smisP(3, lvl);
    return oneP('smis', 'smis-d', 'Zapiš jako zlomek v základním tvaru.', decStr(Q(n0, T)), q, 'frac', [{ h: decStr(Q(n0, T)), note: '' },
      { h: fr(n0, T), note: `${T === 10 ? 'Jedno' : 'Dvě'} desetinn${T === 10 ? 'é místo' : 'á místa'} → jmenovatel ${T}.` },
      { h: hq(q), note: q.d !== T ? `Zkrátíme číslem ${T / q.d}.` : 'Zlomek už zkrátit nejde.', fin: true }], `Zapiš jako zlomek se jmenovatelem ${T}`);
  }
  const gSmis = lvl => smisP(R(0, 3), lvl);
  function gCel1(lvl) {
    const v = R(0, 4), m = lvl === 1 ? 10 : 40;
    if (v === 0) { const a = ri(-m, m); return oneP('cel1', 'cel-abs', 'Urči absolutní hodnotu.', absH(a), Q(Math.abs(a)), 'val', [{ h: absH(a), note: '', st: true }, { h: `${absH(a)}${opH('=')}${Math.abs(a)}`, note: `Absolutní hodnota je vzdálenost čísla od nuly na číselné ose – nikdy není záporná. Číslo ${hq(Q(a))} je od nuly ${Math.abs(a)} dílků daleko.`, st: true, fin: true }]); }
    if (v === 1) { const a = ri(-m, m); return oneP('cel1', 'cel-opp', `Napiš číslo opačné k číslu ${a < 0 ? MI + (-a) : a}.`, `opačné k ${hq(Q(a))}${opH('=')}?`, Q(-a), 'val', [{ h: `opačné k ${hq(Q(a))}${opH('=')}${hq(Q(-a))}`, note: 'Opačné číslo má stejnou absolutní hodnotu a opačné znaménko. Na ose leží souměrně podle nuly.', st: true, fin: true }]); }
    if (v === 2) {
      const a = ri(-m, m); let b = ri(-m, m); if (a > 0 && b > 0) b = -b;
      if (lvl > 1 && Math.random() < 0.35) return cmpP('cel1', Q(Math.abs(a)), Q(b), absH(a), hq(Q(b)), 'cel-cmpabs');
      return cmpP('cel1', Q(a), Q(b), hq(Q(a)), hq(Q(b)), 'cel-cmp');
    }
    if (v === 3) {
      const from = -R(3, 9), to = from + 12, mark = R(from, to);
      if (mark === 0) return gCel1(lvl);
      return oneP('cel1', 'cel-osa', 'Které číslo je na číselné ose označené otazníkem?', osa(from, to, mark, [0]), Q(mark), 'val', [{ h: osa(from, to, mark, [0, mark]), note: `Nula je označená delší čárkou. Bod je od ní ${Math.abs(mark)} ${Math.abs(mark) === 1 ? 'dílek' : Math.abs(mark) < 5 ? 'dílky' : 'dílků'} ${mark < 0 ? 'vlevo – je to záporné číslo' : 'vpravo – je to kladné číslo'}.`, st: true, fin: true }], 'Počítej dílky od nuly');
    }
    const st = ri(-8, 8), k = R(2, 9), left = Math.random() < 0.5, ans = left ? st - k : st + k;
    const lo = Math.min(st, ans) - 1, hi = lo + Math.max(12, Math.abs(st - ans) + 2);
    return oneP('cel1', 'cel-posun', `Které číslo leží na číselné ose o ${k} ${left ? 'vlevo' : 'vpravo'} od čísla ${st < 0 ? MI + (-st) : st}?`, osa(lo, hi, null, [0, st].filter(v => v >= lo && v <= hi)), Q(ans), 'val',
      [{ h: `${hq(Q(st))}${opH(left ? '-' : '+')}${k}${opH('=')}${hq(Q(ans))}`, note: `Posun ${left ? 'vlevo znamená odečítat' : 'vpravo znamená přičítat'}: ${hq(Q(st))} ${left ? MI : '+'} ${k} = ${hq(Q(ans))}.`, st: true, fin: true }], left ? 'Vlevo = odečítáme' : 'Vpravo = přičítáme');
  }
  function gCel2(lvl) {
    return tryGen(() => {
      const m = lvl === 1 ? 10 : lvl === 2 ? 20 : 30;
      if (lvl >= 3 && Math.random() < 0.5) { const a = ri(-m, m), b = ri(-m, m), c = ri(-m, m); return calcP('cel2', `${fs(Q(a))} ${P(['+', '-'])} ${fs(Q(b))} ${P(['+', '-'])} ${fs(Q(c))}`, { tpl: 'cel2-3', task: 'Vypočítej.' }); }
      const a = ri(-m, m), b = ri(-m, m); if (a > 0 && b > 0) return null;
      return calcP('cel2', `${fs(Q(a))} ${P(['+', '-'])} ${fs(Q(b))}`, { tpl: 'cel2', task: 'Vypočítej.' });
    }, p => nice(p.sol, { pos: false, an: 200, ad: 1, lim: 200 }));
  }
  function gCel3(lvl) {
    return tryGen(() => {
      const m = lvl === 1 ? 10 : 12, r = Math.random();
      if (lvl >= 2 && r < 0.35) {
        const sg = () => (Math.random() < 0.5 ? -1 : 1), a = ri(-9, 9), b = sg() * R(2, 9), d = sg() * R(2, 6), c = d * sg() * R(2, 6);
        return calcP('cel3', P([`${fs(Q(a))} * ${fs(Q(b))} + ${fs(Q(c))} : ${fs(Q(d))}`, `${fs(Q(a))} - ${fs(Q(b))} * ${fs(Q(d))}`, `(${fs(Q(a))} - ${fs(Q(b))}) * ${fs(Q(d))}`, `${fs(Q(c))} : ${fs(Q(d))} - ${fs(Q(a))}`]), { tpl: 'cel3-mix', task: 'Vypočítej. Pozor na pořadí operací.' });
      }
      if (r < 0.65) { const a = ri(-m, m), b = ri(-m, m); if (a > 0 && b > 0) return null; return calcP('cel3', `${fs(Q(a))} * ${fs(Q(b))}`, { tpl: 'cel3-mul', task: 'Vypočítej.' }); }
      const b = ri(-m, m), a = b * ri(-m, m); if (a > 0 && b > 0) return null;
      return calcP('cel3', `${fs(Q(a))} : ${fs(Q(b))}`, { tpl: 'cel3-div', task: 'Vypočítej.' });
    }, p => nice(p.sol, { pos: false, an: 200, ad: 1, lim: 200 }));
  }
  const sf = lvl => { const f = rf(Math.min(lvl, 2)); return Q(Math.random() < 0.6 ? -f.n : f.n, f.d); };
  function gRac1(lvl) {
    const v = R(0, 3);
    if (v === 0) { const a = sf(lvl), b = sf(lvl); return cmpP('rac1', a, b, hq(a), hq(b), 'rac-cmp'); }
    if (v === 1) {
      const pick = () => { const d = P([2, 4, 5, 10]); let n = R(1, 2 * d); while (gcd(n, d) !== 1) n = R(1, 2 * d); return Q(Math.random() < 0.7 ? -n : n, d); };
      const a = pick(), b = pick(), dec = Math.random() < 0.5;
      return cmpP('rac1', a, b, dec ? decStr(a) : hq(a), dec ? hq(b) : decStr(b), 'rac-cmpdec', true);
    }
    if (v === 2) {
      const [d, k] = P([[2, 5], [4, 25], [5, 2], [10, 1], [20, 5], [25, 4]]); let n = R(1, 2 * d); while (gcd(n, d) !== 1) n = R(1, 2 * d);
      const q = Q(-n, d), dq = Q(-n * k, d * k);
      return oneP('rac1', 'rac-dec', 'Zapiš jako zlomek v základním tvaru.', decStr(q), q, 'frac', [{ h: decStr(q), note: '' },
        { h: MI + fr(n * k, d * k), note: `Znaménko minus opíšeme, desetinné číslo zapíšeme jako zlomek se jmenovatelem ${d * k}.` },
        { h: hq(q), note: dq.d !== q.d ? `Zkrátíme číslem ${k}.` : 'Zkrátit už nejde.', fin: true }], 'Minus opiš, zbytek převeď na zlomek');
    }
    const a = sf(lvl), opp = Math.random() < 0.5;
    return oneP('rac1', opp ? 'rac-opp' : 'rac-abs', opp ? 'Napiš číslo opačné.' : 'Urči absolutní hodnotu.', opp ? `opačné k ${hq(a)}${opH('=')}?` : `<span class="abs">|</span>${hq(a)}<span class="abs">|</span>`, opp ? Q(-a.n, a.d) : Q(Math.abs(a.n), a.d), 'val',
      [{ h: opp ? `opačné k ${hq(a)}${opH('=')}${hq(Q(-a.n, a.d))}` : `<span class="abs">|</span>${hq(a)}<span class="abs">|</span>${opH('=')}${hq(Q(Math.abs(a.n), a.d))}`, note: opp ? 'Opačné číslo: stejná absolutní hodnota, opačné znaménko.' : 'Absolutní hodnota je vzdálenost od nuly – nikdy není záporná.', st: true, fin: true }]);
  }
  function gRac2(lvl) {
    return tryGen(() => {
      const r = Math.random();
      if (r < 0.25) { const a = Q(ri(-45, 45), 10), b = Q(ri(-45, 45), 10); if (a.n % 10 === 0 || b.n % 10 === 0) return null; return calcP('rac2', `${fsd(a)} ${P(['+', '-'])} ${fsd(b)}`, { tpl: 'rac-dec', task: 'Vypočítej.' }); }
      if (r < 0.37) { const a = Q(ri(-25, 25), 10); if (a.n % 10 === 0) return null; return calcP('rac2', `${fsd(a)} * ${fs(Q((Math.random() < 0.5 ? -1 : 1) * R(2, 6)))}`, { tpl: 'rac-decmul', task: 'Vypočítej.' }); }
      if (lvl >= 3 && r < 0.6) return calcP('rac2', `(${fs(sf(lvl))} ${P(['+', '-'])} ${fs(sf(lvl))}) * ${fs(sf(lvl))}`, { tpl: 'rac-br', task: 'Vypočítej. Výsledek zkrať.' });
      const op = P(lvl === 1 ? ['+', '-', '+', '*'] : ['+', '-', '*', ':']);
      return calcP('rac2', `${fs(sf(lvl))} ${op} ${fs(sf(lvl))}`, { tpl: 'rac', task: 'Vypočítej. Výsledek zkrať.' });
    }, p => nice(p.sol, { pos: false, an: 60, ad: 60, dl: 60, lim: 150 }) && (p.sol.ans.n < 0 || Math.random() < 0.6));
  }

  /* ===================== obsah: témata, sešit, test, tahák ===================== */
  const TOP = {
    krat: { t: 'Krácení zlomků', s: '1.5', d: 'Základní tvar zlomku', gen: gKrat },
    roz: { t: 'Rozšiřování a celek', s: '1.3–1.4', d: 'Rozšiřování, 1 = 3/3', gen: gRoz },
    scit: { t: 'Sčítání a odčítání', s: '2.1–2.2', d: 'Společný jmenovatel', gen: gScit, test: 1 },
    nas: { t: 'Násobení', s: '2.3', d: 'Krácení i do kříže', gen: gNas, test: 1 },
    del: { t: 'Dělení', s: '2.4', d: 'Převrácený zlomek', gen: gDel, test: 1 },
    zav: { t: 'Závorky a pořadí', s: '3', d: 'Příklady jako v sešitě', gen: gZav, test: 1 },
    rov: { t: 'Rovnice s neznámou x', s: '', d: 'Neznámý činitel, dělitel…', gen: gRov, test: 1 },
    por: { t: 'Porovnávání zlomků', s: '1.6', d: 'Větší, menší, nebo stejně?', gen: gPor },
    smis: { t: 'Smíšená a desetinná čísla', s: '1.7', d: '17/5 = 3 2/5, 3/4 = 0,75', gen: gSmis },
    cel1: { t: 'Celá čísla a číselná osa', s: '4.1–4.3', d: 'Absolutní hodnota, opačné číslo, porovnávání', gen: gCel1 },
    cel2: { t: 'Sčítání a odčítání celých čísel', s: '5.1–5.2', d: '5 − (−3) = 5 + 3', gen: gCel2 },
    cel3: { t: 'Násobení a dělení celých čísel', s: '5.3–5.4', d: 'Mínus krát mínus je plus', gen: gCel3 },
    rac1: { t: 'Záporné zlomky a desetinná čísla', s: '6.1–6.2', d: 'Zápis a porovnávání racionálních čísel', gen: gRac1 },
    rac2: { t: 'Počítání s racionálními čísly', s: '6.3–6.4', d: 'Zlomky a desetinná čísla se znaménky', gen: gRac2 }
  };
  const CH = [
    { n: 1, t: 'Zlomky', d: 'Celek a jeho část, rozšiřování, krácení, porovnávání, smíšená čísla', topics: ['roz', 'krat', 'por', 'smis'] },
    { n: 2, t: 'Počítáme se zlomky', d: 'Sčítání, odčítání, násobení, dělení', topics: ['scit', 'nas', 'del'] },
    { n: 3, t: 'Souhrnná cvičení', d: 'Závorky, pořadí operací a rovnice – to bude v testu', topics: ['zav', 'rov'] },
    { n: 4, t: 'Celá čísla', d: 'Číselná osa, absolutní hodnota, porovnávání', topics: ['cel1'] },
    { n: 5, t: 'Počítáme s celými čísly', d: 'Sčítání, odčítání, násobení a dělení se znaménky', topics: ['cel2', 'cel3'] },
    { n: 6, t: 'Racionální čísla', d: 'Záporné zlomky a desetinná čísla', topics: ['rac1', 'rac2'] }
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
    { id: 'scit', t: 'Sčítání a odčítání', items: ['Stejný jmenovatel: čitatele sečteme (odečteme), jmenovatel opíšeme: {2/7} + {3/7} = {5/7}.', 'Různé jmenovatele: společný jmenovatel najdeš tak, že jmenovatele vynásobíš (2 · 5 = 10). Každý zlomek rozšíříš jmenovatelem toho druhého a sečteš čitatele: {1/2} + {1/5} = {5/10} + {2/10} = {7/10}.', 'Na klávesnici to napíšeš celé jako v sešitě: (1·5 + 1·2)/(2·5) → ' + 'a pak zkrať výsledek.', 'Pozor: {1/2} + {1/3} není {2/5}! Jmenovatele se nesčítají.'], ex: () => calcP('scit', '5/6 - 3/4') },
    { id: 'nas', t: 'Násobení', items: ['Čitatel krát čitatel, jmenovatel krát jmenovatel: {2/3} · {4/5} = {8/15}.', 'Nejdřív krať – i do kříže (čitatel jednoho zlomku s jmenovatelem druhého): {2/7} · {7/10} = {1/5}.', 'Celé číslo · zlomek: násobíme jen čitatele: 3 · {2/7} = {6/7}.'], ex: () => calcP('nas', '4/9 * 3/8') },
    { id: 'del', t: 'Dělení', items: ['Dělit zlomkem = násobit převráceným zlomkem (dělitele otočíme): {2/3} : {1/6} = {2/3} · {6/1} = 4.', 'Otáčí se jen dělitel – zlomek za dvojtečkou. První zlomek zůstane, jak je.', 'Dělení celým číslem: {3/4} : 2 = {3/4} · {1/2} = {3/8}.'], ex: () => calcP('del', '9/10 : 3/5') },
    { id: 'zav', t: 'Závorky a pořadí operací', items: ['1. závorky, 2. násobení a dělení (zleva doprava), 3. sčítání a odčítání (zleva doprava).', 'U (a + b) · (c − d) nejdřív spočítej obě závorky, pak výsledky vynásob.', 'Mezivýsledky průběžně krať – počítá se pak s menšími čísly.'], ex: () => calcP('zav', '(4/9 + 2/3) * (5/6 - 1/2)') },
    { id: 'por', t: 'Porovnávání zlomků', items: ['Stejný jmenovatel: větší je zlomek s větším čitatelem: {3/7} < {5/7}.', 'Různé jmenovatele: vynásob jmenovatele (3 · 4 = 12), převeď a porovnej čitatele: {2/3} ? {3/4} → {8/12} < {9/12}.', 'Stejný čitatel: větší je zlomek s menším jmenovatelem: {1/3} > {1/5}.'], ex: () => cmpP('por', Q(5, 6), Q(7, 9), hq(Q(5, 6)), hq(Q(7, 9)), 'ex') },
    { id: 'smis', t: 'Smíšená a desetinná čísla', items: ['Nepravý zlomek → smíšené číslo: vyděl čitatele jmenovatelem. {17/5}: 17 : 5 = 3, zbytek 2 → 3 {2/5}.', 'Smíšené číslo → zlomek: celou část vynásob jmenovatelem a přičti čitatele: 2 {3/4} = {11/4}.', 'Zlomek → desetinné číslo: rozšiř na jmenovatel 10, 100…: {3/4} = {75/100} = 0,75.', 'Desetinné číslo → zlomek: 0,35 = {35/100} = {7/20}.', 'Na klávesnici zapíšeš smíšené číslo takto: celá část, klávesa „smíšené číslo“, pak zlomek.'], ex: () => smisP(0, 1) },
    { id: 'cel1', t: 'Celá čísla', items: ['Celá čísla: … −3, −2, −1, 0, 1, 2, 3 … Záporná čísla leží na číselné ose vlevo od nuly.', 'Absolutní hodnota je vzdálenost od nuly: |−7| = 7, |5| = 5. Nikdy není záporná.', 'Opačné číslo: k 5 je −5, k −8 je 8.', 'Větší je číslo, které leží na ose víc vpravo: −3 > −7, −1 < 0 < 2.'], ex: () => cmpP('cel1', Q(-3), Q(-7), hq(Q(-3)), hq(Q(-7)), 'ex') },
    { id: 'cel2', t: 'Sčítání a odčítání celých čísel', items: ['Přičíst záporné číslo = odečíst: 5 + (−3) = 5 − 3 = 2.', 'Odečíst záporné číslo = přičíst: 5 − (−3) = 5 + 3 = 8.', 'Stejná znaménka: sečti absolutní hodnoty, znaménko zůstane: −4 + (−6) = −10.', 'Různá znaménka: menší absolutní hodnotu odečti od větší, znaménko má číslo s větší absolutní hodnotou: −9 + 4 = −5.'], ex: () => calcP('cel2', '(-7) - (-12)', { task: 'Vypočítej.' }) },
    { id: 'cel3', t: 'Násobení a dělení celých čísel', items: ['Stejná znaménka → výsledek kladný: (−3) · (−4) = 12.', 'Různá znaménka → výsledek záporný: (−3) · 4 = −12.', 'U dělení stejně: (−24) : (−6) = 4, 24 : (−6) = −4.', 'Pořadí: závorky, pak násobení a dělení, nakonec sčítání a odčítání.'], ex: () => calcP('cel3', '(-3) * 4 - (-6) : 2', { task: 'Vypočítej.' }) },
    { id: 'rac1', t: 'Racionální čísla', items: ['Racionální čísla jsou zlomky a desetinná čísla – kladná i záporná: −{3/4}, −0,75, 2,5…', '−{3/4} a −0,75 je totéž číslo, jen jinak zapsané.', 'Záporné číslo je menší než kladné. Ze dvou záporných je větší to, které je blíž nule: −{1/2} > −{2/3}.'], ex: () => cmpP('rac1', Q(-1, 2), Q(-2, 3), hq(Q(-1, 2)), hq(Q(-2, 3)), 'ex') },
    { id: 'rac2', t: 'Počítání s racionálními čísly', items: ['Znaménka určuješ jako u celých čísel, počítáš jako se zlomky.', '−{2/3} + {1/4} = −{8/12} + {3/12} = −{5/12}.', '(−{3/4}) · (−{2/9}) = {1/6} – mínus krát mínus je plus.', 'Desetinná čísla: −1,5 + 2,3 = 0,8.'], ex: () => calcP('rac2', '(-2/3) + 1/4') },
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
  const PADK = ['1', '2', '3', '+', '-', 'del', '4', '5', '6', '*', ':', '/', '7', '8', '9', '(', ')', '=', 'sp', '0', ',', 'x', 'up', 'dn'];
  const PADA = { del: 'Smazat', '/': 'Zlomková čára', '+': 'Plus', '-': 'Minus', '*': 'Krát', ':': 'Děleno', '(': 'Levá závorka', ')': 'Pravá závorka', '=': 'Rovná se', x: 'Neznámá x', up: 'Psát nahoru do čitatele', dn: 'Psát dolů do jmenovatele', sp: 'Mezera – smíšené číslo', ',': 'Desetinná čárka' };
  function padHTML() {
    const lab = { del: ic('back'), '/': `${fr('a', 'b')}`, '+': '+', '-': MI, '*': '·', ':': ':', '=': '=', x: VX, up: '<span class="ksm">↑ nahoru</span>', dn: '<span class="ksm">↓ dolů</span>', sp: '<span class="ksm">smíšené<br>číslo</span>', ',': ',' };
    const cls = k => (/\d/.test(k) ? '' : '+-*:()='.includes(k) ? ' ko' : ' kf');
    return `<div class="pad" role="group" aria-label="Klávesnice">${PADK.map(k => `<button type="button" class="key${cls(k)}" data-k="${k}" aria-label="${PADA[k] || k}">${lab[k] || k}</button>`).join('')}</div>
      <details class="padhelp"><summary>Jak psát postup?</summary><ul><li>Zlomek: klávesa ${fr('a', 'b')} – pak píšeš <b>nahoru</b> do čitatele, klávesou <b>↓ dolů</b> přejdeš do jmenovatele, <b>↑ nahoru</b> zpátky. Nahoru i dolů můžeš psát i součet nebo součin (5 + 2, 9 · 3). Zlomek uzavřeš znovu klávesou ${fr('a', 'b')} (zlomek hotový).</li><li>Rychle: napiš číslo a dej <b>↓ dolů</b> – číslo se stane čitatelem a píšeš jmenovatel.</li><li>Řádek postupu napiš se znaménky + − · : a potvrď <b>Zapsat řádek</b>. Aplikace řekne, jestli sedí.</li><li>Společný jmenovatel jako ve škole: ${fr('a', 'b')}, nahoru <b>4·3 + 2·9</b>, ↓ dolů <b>9·3</b> → ${fr('4 · 3 + 2 · 9', '9 · 3')}</li><li>Krácení (škrtání): napiš řádek, třeba <b>2/7 · 7/10</b>, dej <b>Zapsat řádek</b>, pak u řádku klepni na <b>krátit</b>. Ťukni na číslo nahoře a číslo dole, napiš, čím krátíš, a dej <b>Krátit</b>. Nakonec <b>Hotovo</b> a napiš výsledek.</li><li>Rovná se: můžeš psát i víc kroků za sebou, třeba <b>2/7 · 7/10 = 1/5</b>. Aplikace zkontroluje každou část.</li><li>U rovnic můžeš začít <b>x =</b>, třeba <b>x = 12 + 2 = 14</b>.</li><li>Na konci napiš výsledek (jeden zlomek nebo číslo) a dej <b>Zkontrolovat</b>.</li></ul></details>`;
  }
  function inHTML(s, noCar) {
    if (!s) return noCar ? '—' : '<span class="ph">Napiš výsledek – nebo postup řádek po řádku</span>';
    const car = noCar ? '' : '<i class="car"></i>';
    const m = s.match(/^(-?)(\d+) (\d*)(\/?)(\d*)$/);
    if (m) return (m[1] ? MI : '') + `<span class="mw">${m[2]}</span>` + (m[4] ? fr(m[3] || '?', m[5] + car) : m[3] + car);
    /* (5+2)/10 = zlomek, který má v čitateli součet – jako v sešitě */
    const re = /(?:\(([^()]*)\)|(\d+))\/(?:\(([^()]*)(\)?)|(\d*))/;
    let out = '', rest = s, mm;
    while ((mm = rest.match(re))) {
      const atEnd = mm.index + mm[0].length === rest.length, num = mm[1] !== undefined ? flatH(mm[1], '') : mm[2];
      const den = mm[3] !== undefined ? (mm[4] ? flatH(mm[3], '') + (atEnd ? car : '') : flatH(mm[3], atEnd ? car : '')) : (mm[5] || '') + (atEnd ? car : '');
      out += flatH(rest.slice(0, mm.index), '') + fr(num, den);
      rest = rest.slice(mm.index + mm[0].length);
    }
    return out + (rest || !out ? flatH(rest, car) : '');
  }
  function flatH(s, car) {
    const parts = s.match(/\d+(?:,\d*)?(?:\/\d*)?|[-+*:() =x]/g) || [];
    let h = '';
    parts.forEach((t, i) => {
      const c = i === parts.length - 1 ? car : '';
      if (/^\d/.test(t)) { if (t.includes('/')) { const [a, b] = t.split('/'); h += fr(a, (b || '') + c); } else h += t + c; }
      else if (t === '-' && (i === 0 || /[-+*:(=]/.test(parts[i - 1]))) h += MI + c;
      else if (t === 'x') h += VX + c;
      else if (t === '(' || t === ')') h += `<span class="par">${t}</span>` + c;
      else if (t !== ' ') h += opH(t) + c;
    });
    return h;
  }
  /* výraz, který napsal žák: zlomky a/b, celá a desetinná čísla, + − · : a závorky */
  function parseUser(str) {
    const t = str.match(/\d+\/\d+|\d+(?:,\d+)?|[-+*:()\/]/g) || [];
    if (t.join('') !== str) return null;
    let i = 0;
    const peek = () => t[i], next = () => t[i++];
    function factor() {
      const k = next();
      if (k === undefined) throw new Error('end');
      if (k === '(') {
        const e = expr(); if (next() !== ')') throw new Error('par');
        if (peek() === '/') { next(); return Object.assign(O(':', e.k === 'o' ? Object.assign({}, e, { br: false }) : e, den()), { fx: true }); }
        return e.k === 'o' ? Object.assign(e, { br: true }) : e;
      }
      if (k === '-') { const f = factor(); return f.k === 'n' ? NQ(Q(-f.q.n, f.q.d), { dec: f.dec }) : O('*', N(-1), f); }
      if (/^\d+$/.test(k) && peek() === '/') { next(); return Object.assign(O(':', N(+k), den()), { fx: true }); }
      if (/^\d/.test(k)) {
        if (k.includes('/')) { const [a, b] = k.split('/').map(Number); if (!b) throw new Error('zero'); return N(a, b); }
        if (k.includes(',')) { const [w, f] = k.split(','); return NQ(Q(+(w + f), 10 ** f.length), { dec: true }); }
        return N(+k);
      }
      throw new Error('tok');
    }
    function den() {
      const d = next();
      if (d === '(') { const e = expr(); if (next() !== ')') throw new Error('par'); if (!ev(e) || ev(e).n === 0) throw new Error('zero'); return e.k === 'o' ? Object.assign({}, e, { br: false }) : e; }
      if (!/^\d+$/.test(d || '') || !+d) throw new Error('den'); return N(+d);
    }
    function term() { let e = factor(); while (peek() === '*' || peek() === ':') { const op = next(); e = O(op, e, factor()); } return e; }
    function expr() { let e = term(); while (peek() === '+' || peek() === '-') { const op = next(); e = O(op, e, term()); } return e; }
    try { const e = expr(); return i === t.length ? e : null; } catch (x) { return null; }
  }
  const isExpr = s => /[+*:()]/.test(s) || /[\d)]-/.test(s);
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
    if (it.check === 'cmp') return { v: /^[<=>]$/.test(inp) ? (inp === it.sym ? 'ok' : 'bad') : 'parse' };
    const pa = parseAns(inp); if (!pa) return { v: 'parse' };
    if (it.check === 'mix' || it.check === 'frac' || it.check === 'decv') {
      if (!same(pa.q, it.ans)) return { v: 'bad', pa };
      if (it.check === 'mix') return { v: (pa.mixed && reducedForm(pa)) || (!pa.raw && !pa.dec) ? 'ok' : 'form', pa };
      if (it.check === 'decv') return { v: pa.dec || (!pa.raw && !pa.mixed) ? 'ok' : 'form', pa };
      return { v: pa.mixed || pa.dec ? 'form' : reducedForm(pa) ? 'ok' : 'reduce', pa };
    }
    if (it.check === 'exact') {
      if (pa.raw && !pa.mixed && pa.q.n === it.exact.n && pa.q.d === it.exact.d) return { v: 'ok', pa };
      return { v: same(pa.q, it.ans) ? 'form' : 'bad', pa };
    }
    if (!same(pa.q, it.ans)) return { v: 'bad', pa };
    return { v: reducedForm(pa) ? 'ok' : 'reduce', pa };
  }
  function solHTML(sol) {
    const li = sol.lines.map((l, i) => `<li class="${l.fin ? 'fin' : ''}">${l.h ? `<div class="ml">${i && !l.st ? opH('=') : ''}${l.h}</div>` : ''}${l.note ? `<p class="mn">${l.note}</p>` : ''}</li>`).join('');
    return `<ol class="msol">${li}</ol>${sol.check ? `<p class="mchk">${sol.check}</p>` : ''}${sol.tip ? `<p class="mtip">${sol.tip}</p>` : ''}`;
  }
  function foot(cls, html) { const f = $('#maFoot'); if (!f) return; f.className = 'lx-foot' + (cls ? ' ' + cls : ''); $('#maFb').innerHTML = html; }
  function row(main, ghost, onGhost, onBack) {
    $('#maRow').innerHTML = `${onBack ? `<button class="btn ghost back" id="maBack" aria-label="Zpět na předchozí příklad">${ic('back')}</button>` : ''}${ghost ? `<button class="btn ghost" id="maGhost">${ghost}</button>` : ''}<button class="btn" id="maBtn">${main}</button>`;
    $('#maBtn').onclick = onMain; if (ghost) $('#maGhost').onclick = onGhost; if (onBack) $('#maBack').onclick = onBack;
  }
  function bindPad() { $$('#maBody .key').forEach(b => { b.onclick = () => press(b.dataset.k); }); }
  /* rozepsaný zlomek: SE.fx = { pre, top, bot, at } – píše se nahoru nebo dolů podle volby */
  const wrapFx = x => (/^-?\d+$/.test(x) ? x : `(${x})`);
  function fullInp() { return SE.fx ? SE.fx.pre + wrapFx(SE.fx.top || '0') + '/' + wrapFx(SE.fx.bot || '0') : SE.inp; }
  /* uzavře rozepsaný zlomek; když chybí čitatel nebo jmenovatel, nechá ho otevřený a vrátí false */
  const fxOk = t => !!t && /\d/.test(t) && !/[-+*:(,]$/.test(t) && (t.match(/\(/g) || []).length === (t.match(/\)/g) || []).length;
  function closeFx(silent) {
    if (!SE.fx) return true;
    const f = SE.fx;
    if (!f.top && !f.bot) { SE.fx = null; SE.inp = f.pre; return true; }
    if (!fxOk(f.top) || !fxOk(f.bot)) {
      f.at = fxOk(f.top) ? 'bot' : 'top';
      if (!silent) { updAns(); toast(f.at === 'bot' ? 'Zlomek ještě nemá jmenovatel – napiš ho dolů.' : 'Zlomek ještě nemá hotový čitatel – doplň ho nahoře.'); }
      return false;
    }
    SE.fx = null; SE.inp = f.pre + wrapFx(f.top) + '/' + wrapFx(f.bot);
    return true;
  }
  function fxHTML() {
    const f = SE.fx, box = (t, on) => `<span class="fxbox${on ? ' on' : ''}${t ? '' : ' emp'}">${t ? flatH(t, on ? '<i class="car"></i>' : '') : (on ? '<i class="car"></i>' : '&nbsp;')}</span>`;
    return (f.pre ? inHTML(f.pre, true) : '') + fr(box(f.top, f.at === 'top'), box(f.bot, f.at === 'bot'));
  }
  function updAns() {
    const a = $('#maAns'); if (a) a.innerHTML = SE.fx ? fxHTML() : inHTML(SE.inp);
    $$('#maBody .key[data-k="/"]').forEach(k => { k.innerHTML = !SE.fx ? fr('a', 'b') : SE.fx.at === 'top' ? '<span class="ksm">↓ psát<br>dolů</span>' : '<span class="ksm">zlomek<br>hotový</span>'; });
    const b = $('#maBtn');
    if (b && (SE.phase === 'q' || SE.phase === 'g')) {
      const fi = fullInp();
      b.disabled = !(/\d/.test(fi) || /^[<=>]$/.test(fi));
      b.textContent = lineMode(fi) ? 'Zapsat řádek' : SE.kind === 'test' ? 'Další' : 'Zkontrolovat';
    }
  }
  /* postup řádek po řádku: každý řádek musí mít stejnou hodnotu jako výsledek */
  /* řádek postupu s čísly, která jde škrtat (krátit): čitatel s jmenovatelem v jednom součinu nebo v jednom zlomku */
  function cutRender(e, st) {
    const newChain = () => ++st.chains;
    const atom = (v, pos, ch) => {
      const id = st.atoms.length; st.atoms.push({ v, pos, ch });
      const cur = st.cuts[id], txt = cur !== undefined ? `<span class="cn"><s>${v}</s><i class="${pos === 'n' ? 'up' : 'dn'}">${cur}</i></span>` : String(v);
      return st.inter ? `<button type="button" class="atom${st.sel.includes(id) ? ' on' : ''}" data-a="${id}" aria-label="${pos === 'n' ? 'čitatel' : 'jmenovatel'} ${v}">${txt}</button>` : txt;
    };
    const prodOnly = x => (x.k === 'n' && !x.raw && !x.dec && x.q.d === 1 && x.q.n > 0) || (x.k === 'o' && x.op === '*' && !x.br && !x.fx && prodOnly(x.a) && prodOnly(x.b));
    const prod = (x, pos, ch) => (x.k === 'n' ? atom(x.q.n, pos, ch) : prod(x.a, pos, ch) + opH('*') + prod(x.b, pos, ch));
    function rec(x, first, chain) {
      if (x.k === 'n') {
        if (x.raw || x.dec) return hx(x, first);
        const ch = chain || newChain(), q = x.q, sg = q.n < 0 ? MI : '';
        const h = q.d === 1 && !x.f1 ? sg + atom(Math.abs(q.n), 'n', ch) : sg + fr(atom(Math.abs(q.n), 'n', ch), atom(q.d, 'd', ch));
        return !first && q.n < 0 ? par(h) : h;
      }
      if (x.k !== 'o') return hx(x, first);
      if (x.fx) { const ch = chain || newChain(); return fr(prodOnly(x.a) ? prod(x.a, 'n', ch) : hx(x.a), prodOnly(x.b) ? prod(x.b, 'd', ch) : hx(x.b)); }
      const ch = x.op === '*' ? (chain && !x.br ? chain : newChain()) : null;
      const h = rec(x.a, x.br ? true : first, ch) + opH(x.op) + rec(x.b, false, ch);
      return x.br ? par(h) : h;
    }
    return rec(e, true, null);
  }
  function linesHTML(it) {
    const L = SE.lines || [];
    return L.length ? `<ol class="mlines">${L.map((l, i) => {
      const inter = !!SE.cut && SE.cut.li === i, st = { cuts: l.cuts, sel: inter ? SE.cut.sel : [], inter, atoms: [], chains: 0 }, h = cutRender(l.e, st);
      l.atoms = st.atoms;
      return `<li class="${inter ? 'cutting' : ''}">${it.eq ? VX : ''}${opH('=')}${h}${SE.kind !== 'test' ? `<span class="okm">${ic('check')}</span>` : ''}${st.atoms.length > 1 && !SE.cut && SE.phase === 'q' ? `<button type="button" class="cutb" data-cut="${i}">krátit</button>` : ''}${!SE.cut && (SE.phase === 'q' || SE.phase === 'fbx') && l.raw ? `<button type="button" class="edb" data-ed="${i}" aria-label="Upravit řádek">${ic('edit')}</button>` : ''}</li>`;
    }).join('')}</ol>` : '';
  }
  function drawLines() {
    const it = SE.items[SE.i], el = $('#maLines'); if (!el || !it) return;
    el.innerHTML = linesHTML(it);
    $$('#maLines .cutb').forEach(b => { b.onclick = () => startCut(+b.dataset.cut); });
    $$('#maLines .edb').forEach(b => { b.onclick = () => editLine(+b.dataset.ed); });
    $$('#maLines .atom').forEach(b => { b.onclick = () => pickAtom(+b.dataset.a); });
  }
  const curV = (L, i) => (L.cuts[i] !== undefined ? L.cuts[i] : L.atoms[i].v);
  /* jde v řádku ještě něco krátit? (číslo nahoře a dole ve stejném součinu se společným dělitelem) */
  function cutPair(L) {
    if (!L.atoms) cutRender(L.e, { cuts: L.cuts, sel: [], inter: false, atoms: L.atoms = [], chains: 0 });
    const A = L.atoms;
    for (let i = 0; i < A.length; i++) for (let j = 0; j < A.length; j++) if (A[i].pos === 'n' && A[j].pos === 'd' && A[i].ch === A[j].ch && gcd(curV(L, i), curV(L, j)) > 1) return [curV(L, i), curV(L, j), gcd(curV(L, i), curV(L, j))];
    return null;
  }
  const canCut = L => !!cutPair(L);
  const prodOnlyT = x => (x.k === 'n' && !x.raw && !x.dec && x.q.d === 1 && x.q.n > 0) || (x.k === 'o' && x.op === '*' && !x.br && !x.fx && prodOnlyT(x.a) && prodOnlyT(x.b));
  /* stejné pořadí čísel jako cutRender: dosadí škrtnutá (zkrácená) čísla */
  function treeWithCuts(e, cuts) {
    let id = 0;
    const val = v => { const c = cuts[id]; id++; return c !== undefined ? c : v; };
    const prod = x => (x.k === 'n' ? N(val(x.q.n)) : Object.assign({}, x, { a: prod(x.a), b: prod(x.b) }));
    function rec(x) {
      if (x.k === 'n') {
        if (x.raw || x.dec) return x;
        const sg = x.q.n < 0 ? -1 : 1, n = val(Math.abs(x.q.n));
        if (x.q.d === 1 && !x.f1) return NQ(Q(sg * n, 1));
        return NQ(Q(sg * n, val(x.q.d)), { f1: true });
      }
      if (x.k !== 'o') return x;
      if (x.fx) return Object.assign({}, x, { a: prodOnlyT(x.a) ? prod(x.a) : x.a, b: prodOnlyT(x.b) ? prod(x.b) : x.b });
      return Object.assign({}, x, { a: rec(x.a), b: rec(x.b) });
    }
    return rec(e);
  }
  const noCutMsg = it => `<h3>${ic('check')} Tady už se nic krátit nedá</h3><p class="note">Žádné číslo nahoře nemá s číslem dole společného dělitele. Dej <b>Hotovo</b> a ${it && it.eq ? 'dopočítej' : 'vynásob, co zbylo: čitatel · čitatel a jmenovatel · jmenovatel'}.</p>`;
  function saveDraft() {
    if (SE.kind !== 'test') return;
    if (SE.fx) closeFx(true);
    SE.draft = SE.draft || {}; SE.draft[SE.i] = { inp: SE.inp, lines: SE.lines.slice() };
    const it = SE.items[SE.i], r = SE.inp && !isExpr(SE.inp) && !SE.inp.includes('=') ? verdict(it, SE.inp) : { v: 'parse' };
    SE.res[SE.i] = r.v === 'parse' ? { v: 'skip', inp: SE.inp, pts: 0 } : { v: r.v, inp: SE.inp, pts: r.v === 'ok' ? 1 : r.v === 'reduce' ? 0.5 : 0 };
  }
  function testBack() { saveDraft(); SE.i = Math.max(0, SE.i - 1); showQ(); }
  function qRow() { if (SE.kind === 'test') row('Další', 'Přeskočit', () => { saveDraft(); SE.res[SE.i] = { v: 'skip', inp: SE.inp, pts: 0 }; nextTest(); }, SE.i > 0 ? testBack : null); else row('Zkontrolovat'); }
  function editLine(i) {
    const L = SE.lines[i]; if (!L) return;
    const removed = SE.lines.length - i - 1;
    SE.fx = null; SE.inp = L.raw || ''; SE.lines = SE.lines.slice(0, i); SE.lastBad = null; SE.cut = null;
    if (SE.phase === 'fbx') SE.phase = 'q';
    SE.phase = 'q'; qRow(); drawLines(); updAns();
    foot('hint', `<h3>${ic('edit')} Řádek je zpátky v okénku</h3><p class="note">Oprav ho (šipkou vlevo mažeš) a dej <b>Zapsat řádek</b>.${removed ? ` ${removed === 1 ? 'Řádek pod ním navazoval, tak jsem ho smazal.' : 'Řádky pod ním navazovaly, tak jsem je smazal.'}` : ''}</p>`);
  }
  function startCut(li) {
    if (SE.fx && !closeFx()) return;
    SE.cut = { li, sel: [], inp: '' }; SE.phase = 'cut';
    drawLines();
    if (!canCut(SE.lines[li])) { foot('hint', noCutMsg(SE.items[SE.i])); row('Krátit', 'Hotovo', endCut); updCut(); return; }
    foot('hint', `<h3>${ic('edit')} Krácení</h3><p class="note">Ťukni na číslo nahoře a na číslo dole, které chceš zkrátit (škrtnout). Krátit se smí jen při násobení nebo v jednom zlomku.</p>`);
    row('Krátit', 'Hotovo', endCut); updCut();
  }
  function updCut() {
    const c = SE.cut, a = $('#maAns'), b = $('#maBtn'); if (!c) return;
    if (a) a.innerHTML = c.sel.length === 2 ? `<span class="ph">krátím číslem&nbsp;</span>${c.inp}<i class="car"></i>` : `<span class="ph">${c.sel.length ? 'a teď číslo na druhém řádku zlomku' : 'vyber v řádku nahoře dvě čísla'}</span>`;
    if (b) { b.disabled = !(c.sel.length === 2 && /^\d+$/.test(c.inp)); b.textContent = 'Krátit'; }
  }
  function pickAtom(id) {
    const c = SE.cut; if (!c) return;
    const L = SE.lines[c.li];
    if (c.sel.includes(id)) c.sel = c.sel.filter(x => x !== id); else if (c.sel.length < 2) c.sel.push(id); else c.sel = [id];
    c.inp = '';
    if (c.sel.length === 2) {
      const [x, y] = c.sel.map(i => L.atoms[i]);
      if (x.pos === y.pos) { foot('warn', `<h3>${mascot('wink', 40)} Takhle ne</h3><p class="note">Krátí se vždycky číslo nahoře (v čitateli) s číslem dole (ve jmenovateli).</p>`); c.sel = [id]; }
      else if (x.ch !== y.ch) { foot('warn', `<h3>${mascot('wink', 40)} Tahle dvě čísla krátit nejde</h3><p class="note">Krátit smíš jen při násobení nebo v jednom zlomku – ne přes plus, mínus nebo dělení.</p>`); c.sel = [id]; }
      else foot('hint', `<h3>${ic('edit')} Čím krátíš ${curV(L, c.sel[0])} a ${curV(L, c.sel[1])}?</h3><p class="note">Napiš číslo, kterým jdou obě vydělit, a dej Krátit.</p>`);
    }
    drawLines(); updCut();
  }
  function applyCut() {
    const c = SE.cut, L = SE.lines[c.li], d = +c.inp, [i, j] = c.sel, vi = curV(L, i), vj = curV(L, j);
    if (d < 2) { toast('Krátí se číslem větším než 1.'); return; }
    if (vi % d || vj % d) { c.inp = ''; updCut(); foot('warn', `<h3>${mascot('wink', 40)} Číslem ${d} to nejde</h3><p class="note">Číslem ${d} nejde vydělit obě čísla (${vi} a ${vj}). Zkus jiné.</p>`); return; }
    L.hist = L.hist || []; L.hist.push([i, j, L.cuts[i], L.cuts[j]]);
    L.cuts[i] = vi / d; L.cuts[j] = vj / d; c.sel = []; c.inp = '';
    const g = gcd(vi / d, vj / d);
    drawLines();
    const undo = '<p class="note"><button class="linkb" id="maUndo">Vrátit poslední škrtnutí</button></p>';
    if (!canCut(L)) { foot('hint', `<h3>${ic('check')} Zkráceno</h3><p class="note">${vi} : ${d} = ${vi / d} a ${vj} : ${d} = ${vj / d}. Víc už se krátit nedá – dej <b>Hotovo</b> a ${SE.items[SE.i].eq ? 'dopočítej' : 'vynásob, co zbylo'}.</p>${undo}`); bindUndo(); updCut(); return; }
    foot('hint', `<h3>${ic('check')} Zkráceno</h3><p class="note">${vi} : ${d} = ${vi / d} a ${vj} : ${d} = ${vj / d}.${g > 1 && SE.kind !== 'test' ? ` Ještě jde krátit číslem ${g}.` : ''} Vyber další dvojici, nebo dej Hotovo a napiš další řádek.</p>${undo}`);
    bindUndo(); drawLines(); updCut();
  }
  function bindUndo() { const u = $('#maUndo'); if (u) u.onclick = undoCut; }
  function undoCut() {
    const c = SE.cut; if (!c) return;
    const L = SE.lines[c.li], h = (L.hist || []).pop(); if (!h) return;
    const [i, j, pi, pj] = h;
    if (pi === undefined) delete L.cuts[i]; else L.cuts[i] = pi;
    if (pj === undefined) delete L.cuts[j]; else L.cuts[j] = pj;
    c.sel = []; c.inp = '';
    foot('hint', `<h3>${ic('back')} Škrtnutí je vrácené</h3><p class="note">Vyber znovu číslo nahoře a dole, nebo dej Hotovo.</p>${(L.hist || []).length ? '<p class="note"><button class="linkb" id="maUndo">Vrátit i předchozí škrtnutí</button></p>' : ''}`);
    bindUndo(); drawLines(); updCut();
  }
  function endCut() { SE.cut = null; SE.phase = 'q'; drawLines(); foot('', ''); qRow(); updAns(); }
  const splitInp = s => s.split('=').map(p => p.trim()).filter(p => p && p !== 'x');
  const lineMode = s => { const p = splitInp(s); return isExpr(p[p.length - 1] || '') || /=\s*$/.test(s) && p.length > 0; };
  /* zpracuje řádky postupu (oddělené tlačítkem Zapsat řádek nebo znakem =); vrátí výsledek na konci, pokud tam je */
  function runParts(it, target, onOk) {
    const parts = splitInp(SE.inp);
    if (!parts.length) { toast('Napiš řádek postupu nebo výsledek.'); return null; }
    const last = parts[parts.length - 1], allLines = isExpr(last) || /=\s*$/.test(SE.inp);
    const lines = allLines ? parts : parts.slice(0, -1);
    for (let i = 0; i < lines.length; i++) {
      const e = parseUser(lines[i].replace(/ /g, ''));
      if (!e) { SE.inp = parts.slice(i).join(' = '); updAns(); toast('Řádek ještě není celý – zkontroluj čísla, znaménka a závorky.'); return null; }
      const v = ev(e);
      if (!v) { toast('Nulou dělit nejde.'); return null; }
      if (SE.kind !== 'test' && !same(v, target)) {
        SE.helped = true; SE.lineErr = (SE.lineErr || 0) + 1; SE.inp = parts.slice(i).join(' = '); updAns();
        const P0 = SE.phase === 'g' ? ((it.sol.groups[SE.gi] || {}).node || null) : (curTree(it) || (it.eq ? null : it.expr));
        if (SE.phase === 'q') SE.lastBad = { prev: curTree(it), bad: e };
        let m = null; try { m = P0 ? (lineMist(P0, e) || findMist(P0, v)) : it.eq ? eqMist(it, v) : null; } catch (x) { m = null; }
        foot('warn', `<h3>${mascot('wink', 40)} Tady je chyba</h3><p class="ans"><span class="mq inl">${hx(e)}</span></p>${m ? mistHTML(m) : `<p class="note">Tenhle řádek už nemá stejnou hodnotu jako ${SE.phase === 'q' && SE.lines.length ? 'předchozí řádek' : 'zadání'} – při úpravě se něco změnilo. Klepni na <b>Co dál?</b> – vysvětlí, jak správně pokračovat.</p>`}<p class="note">Řádek oprav (šipkou vlevo mažeš) a zapiš ho znovu.</p>`);
        return null;
      }
      SE.lastBad = null;
      onOk(hx(e), e, lines[i]);
    }
    if (allLines) { SE.inp = ''; updAns(); if (SE.kind !== 'test') foot('hint', `<h3>${ic('check')} ${lines.length > 1 ? 'Řádky sedí' : 'Řádek sedí'}</h3><p class="note">Pokračuj dál, dokud nedojdeš k výsledku – jednomu číslu nebo zlomku.</p>`); return null; }
    return last;
  }
  function pickCmp(c) { if (!SE || SE.phase !== 'q') return; SE.inp = c; $$('#maBody .cmpk').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.c === c))); updAns(); }
  function press(k) {
    if (SE && SE.phase === 'fbx') { fixAgain(); if (/^\d$/.test(k)) SE.inp = ''; }
    if (SE && SE.phase === 'cut') { const c = SE.cut; if (/^\d$/.test(k) && c.sel.length === 2 && c.inp.length < 4) c.inp += k; else if (k === 'del') c.inp = c.inp.slice(0, -1); updCut(); return; }
    if (!SE || (SE.phase !== 'q' && SE.phase !== 'g')) return;
    if (SE.fx) { pressFx(k); return; }
    if (k === 'up') return;
    if (k === '/' || k === 'dn') {
      const it0 = SE.items[SE.i]; if (it0 && it0.check === 'cmp') return;
      let m = SE.inp.match(/(\d+)$/), num = m && m[1];
      if (m) { const before = SE.inp.slice(0, -num.length); if (/(^|[-+*:(=]\s*)-$/.test(before) && /^-$|[-+*:(=]\s*-$/.test(before)) num = '-' + num; }
      if (m && !/[\d,/]$/.test(SE.inp.slice(0, -num.length).slice(-1))) { SE.fx = { pre: SE.inp.slice(0, -num.length), top: num, bot: '', at: 'bot' }; updAns(); return; }
      if (k === '/' && (SE.inp === '' || /[-+*:(=]\s*$/.test(SE.inp))) { SE.fx = { pre: SE.inp, top: '', bot: '', at: 'top' }; updAns(); return; }
      if (k === 'dn') return;
    }
    let s = SE.inp;
    const part = s.split('=').pop(), end = /\d$/.test(s), tok = s.split(/[-+*:() =]/).pop();
    const opens = (part.match(/\(/g) || []).length, closes = (part.match(/\)/g) || []).length;
    const it = SE.items[SE.i], exprOk = !!it && it.check !== 'cmp';
    if (k === 'del') s = s.replace(/ ?= ?$/, '=').slice(0, -1);
    else if (k === '-') { if (s === '' || /[-+*:(=]\s*$/.test(s)) { if (!/-$/.test(s)) s += '-'; } else if (exprOk && /[\d)]$/.test(s) && !part.includes(' ')) s += '-'; }
    else if ('+*:'.includes(k)) { if (exprOk && /[\d)]$/.test(s) && !part.trim().includes(' ')) s += k; }
    else if (k === '(') { if (exprOk && (s === '' || /[-+*:(/=]\s*$/.test(s))) s += '('; }
    else if (k === ')') { if (/[\d)]$/.test(s) && opens > closes) s += ')'; }
    else if (k === '/') { if ((end && !tok.includes('/') && !tok.includes(',')) || /\)$/.test(s)) s += '/'; }
    else if (k === '=') { if (exprOk && (s === '' || /[\d)x]$/.test(s)) && opens === closes) s += s === '' ? '=' : ' = '; }
    else if (k === 'x') { if (it && it.eq && (s === '' || /=\s*$/.test(s))) s += 'x'; }
    else if (k === 'sp') { if (/(^|=\s*)-?\d+$/.test(s)) s += ' '; }
    else if (k === ',') { if (end && !tok.includes('/') && !tok.includes(',') && !part.trim().includes(' ')) s += ','; }
    else if (/^\d$/.test(k) && s.replace(/\D/g, '').length < 30 && !/[)x]$/.test(s)) s += k;
    SE.inp = s; if (!s) SE.lastBad = null; updAns();
  }
  function pressFx(k) {
    const f = SE.fx; let t = f[f.at];
    /* jednoduchý zlomek (číslo nad číslem): znaménko za jmenovatelem zlomek uzavře a pokračuje se vedle */
    if (f.at === 'bot' && /^\d+$/.test(t) && /^-?\d+$/.test(f.top) && '+-*:=)'.includes(k)) { if (closeFx()) press(k); return; }
    if (k === 'up') f.at = 'top';
    else if (k === 'dn') f.at = 'bot';
    else if (k === '/') { if (f.at === 'top') { if (fxOk(t)) f.at = 'bot'; else toast('Nejdřív napiš čitatel nahoru.'); } else closeFx(); }
    else if (k === '=') { if (closeFx() && /[\d)]$/.test(SE.inp)) SE.inp += ' = '; }
    else if (k === 'del') { if (t) f[f.at] = t.slice(0, -1); else if (f.at === 'bot') f.at = 'top'; else if (!f.bot) { SE.fx = null; SE.inp = f.pre; } }
    else if (/^\d$/.test(k)) { if (!/\)$/.test(t) && t.replace(/\D/g, '').length < 12) f[f.at] = t + k; }
    else if ('+*:'.includes(k)) { if (/[\d)]$/.test(t)) f[f.at] = t + k; }
    else if (k === '-') { if (t === '' || /[-+*:(]$/.test(t)) { if (!/-$/.test(t)) f[f.at] = t + '-'; } else if (/[\d)]$/.test(t)) f[f.at] = t + '-'; }
    else if (k === '(') { if (t === '' || /[-+*:(]$/.test(t)) f[f.at] = t + '('; }
    else if (k === ')') { if (/[\d)]$/.test(t) && (t.match(/\(/g) || []).length > (t.match(/\)/g) || []).length) f[f.at] = t + ')'; }
    else if (k === ',') { if (/\d$/.test(t) && !/,\d*$/.test(t)) f[f.at] = t + ','; }
    updAns();
  }
  function keys(e) {
    if (!SE || $('#dlg').firstChild) return;
    if (e.key === 'Escape') { e.preventDefault(); quit(); return; }
    if (e.key === 'Enter') { const b = $('#maBtn'); if (b && !b.disabled) { e.preventDefault(); b.click(); } return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if ('<=>'.includes(e.key) && e.key.length === 1 && SE.phase === 'q' && $('#maBody .cmpk')) { e.preventDefault(); pickCmp(e.key); return; }
    const map = { ArrowUp: 'up', ArrowDown: 'dn', Backspace: 'del', '/': '/', '-': '-', ' ': 'sp', ',': ',', '.': ',', '+': '+', '*': '*', x: 'x', X: 'x', ':': ':', '(': '(', ')': ')', '=': '=' };
    const k = /^\d$/.test(e.key) ? e.key : map[e.key];
    if (k && (SE.phase === 'q' || SE.phase === 'g' || SE.phase === 'cut')) { e.preventDefault(); press(k); }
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
    Object.assign(SE, { inp: '', fx: null, cut: null, lastBad: null, phase: 'q', helped: false, gi: 0, gerr: 0, lines: [], lineErr: 0, tries: 0 });
    if (test && SE.draft && SE.draft[SE.i]) { SE.inp = SE.draft[SE.i].inp || ''; SE.lines = (SE.draft[SE.i].lines || []).slice(); }
    $('#maBar').style.width = (100 * SE.i / SE.items.length) + '%';
    const multi = it.sol.groups.length > 1;
    $('#maBody').innerHTML = `<div class="mwrap"><p class="mtask">${test ? `Příklad ${SE.i + 1} z ${SE.items.length} · čas <span id="maTime">${clock()}</span>` : `${esc(TOP[it.topic] ? TOP[it.topic].t : '')} · ${SE.i + 1}/${SE.items.length}`}</p>
      <p class="mtask2">${esc(it.task)}</p><div class="mq" id="maQ">${it.html}</div>${SE.kind === 'learn' && SE.i === 0 ? '<p class="lhint">Piš postup řádek po řádku a každý řádek potvrď (Zapsat řádek). Hned ti řeknu, jestli sedí – a když ne, vysvětlím, co se popletlo.</p>' : ''}<div id="maLines"></div>
      ${test ? '' : `<div class="mtools">${multi ? `<button class="pill" id="maGd">${ic('next')} Řešit po krocích</button>` : ''}<button class="pill" id="maHint">${ic('spark')} Co dál?</button></div>`}
      ${it.check === 'cmp' ? `<div class="cmpbtns" role="group" aria-label="Vyber znak">${['<', '=', '>'].map(c => `<button type="button" class="key cmpk" data-c="${c}" aria-pressed="false" aria-label="${{ '<': 'je menší než', '=': 'se rovná', '>': 'je větší než' }[c]}">${SYM[c]}</button>`).join('')}</div>` : `<div class="mans" id="maAns" aria-live="polite"></div>${padHTML()}`}</div>`;
    bindPad(); foot('', '');
    { const xk = $('#maBody .key[data-k="x"]'); if (xk && !it.eq) xk.disabled = true; }
    $$('#maBody .cmpk').forEach(b => { b.onclick = () => pickCmp(b.dataset.c); });
    qRow();
    drawLines(); updAns();
    if (!test) { $('#maHint').onclick = () => hint(1); if (multi) $('#maGd').onclick = startG; }
  }
  function curTree(it) { const L = SE.lines[SE.lines.length - 1]; return L ? treeWithCuts(L.e, L.cuts) : it.eq ? null : it.expr || null; }
  function nextLine(E) {
    const s = solve(E);
    for (let k = 1; k < s.lines.length; k++) if (s.lines[k].h.indexOf('class="cn"') < 0) return s.lines[k].h;
    return null;
  }
  /* proč se dělá zrovna tenhle krok */
  function whyOf(g) {
    const n = g.node, out = [];
    if (/závorka/.test(g.title)) out.push('Závorka má přednost – nejdřív se spočítá, co je v ní.');
    else if (/Přednost/.test(g.title)) out.push('Násobení a dělení má přednost před sčítáním a odčítáním.');
    if (n && n.k === 'o') {
      const a = ev(n.a), b = ev(n.b);
      if (n.fx) out.push('Zlomková čára znamená dělení: spočítej, co je nahoře a co dole, a zlomek pak zkrať.');
      else if (a && b && (n.op === '+' || n.op === '-') && (a.d > 1 || b.d > 1)) out.push(a.d === b.d ? 'Stejný jmenovatel znamená stejně velké díly – stačí sečíst (odečíst), kolik jich je, tedy čitatele. Jmenovatel zůstává.' : 'Sčítat a odčítat jde jen stejně velké díly, proto zlomky nejdřív převedeme na společného jmenovatele. Rozšířením se hodnota zlomku nezmění.');
      else if (a && b && n.op === '*' && (a.d > 1 || b.d > 1)) out.push('Zlomky násobíme: čitatel · čitatel, jmenovatel · jmenovatel. Když to jde, nejdřív krátíme (číslo nahoře s číslem dole) – počítá se pak s menšími čísly.');
      else if (a && b && n.op === ':' && (a.d > 1 || b.d > 1 || a.n % b.n)) out.push('Dělit zlomkem je totéž jako násobit převráceným zlomkem – proto dělitele (zlomek za dvojtečkou) otočíme.');
    }
    return out.join(' ');
  }
  /* co udělat teď s výrazem E (zadání nebo poslední řádek) */
  function stepHelp(E, it) {
    if (E.k === 'n') {
      const q = E.q, r = red(q);
      if (r.d !== q.d) return { t: 'Ještě zkrať', x: `Výsledek ${hq(q, false, false, true)} jde zkrátit: čitatel i jmenovatel vyděl číslem ${q.d / r.d}.`, why: 'Zkrácením se hodnota nezmění, jen se zlomek zapíše co nejmenšími čísly. Nezkrácený výsledek je v testu jen za půl bodu.', n: hq(r) };
      return { t: 'Máš výsledek', x: `${it.eq ? 'x = ' : ''}${hq(q)} – napiš ho jako výsledek a dej <b>Zkontrolovat</b>.` };
    }
    const L = SE.lines[SE.lines.length - 1], cp = L && cutPair(L);
    if (cp) return { t: 'Zkrať před násobením', x: `V posledním řádku se násobí a ${cp[0]} nahoře a ${cp[1]} dole jdou obě vydělit ${cp[2]}. Klepni u řádku na <b>krátit</b> a zkrať je.`, why: 'Při násobení smíš krátit kterékoli číslo nahoře s kterýmkoli číslem dole. Počítáš pak s menšími čísly a výsledek vyjde rovnou zkrácený.' };
    const s = solve(E), g = s.groups[0];
    if (!g) return { t: 'Dopočítej', x: 'Spočítej, co zbývá, a napiš výsledek.' };
    const tip = !L && g.notes.some(n => n.indexOf('krátíme') >= 0) ? ' Tip: opiš si příklad jako řádek, dej Zapsat řádek a krať přímo v něm.' : '';
    return { t: g.title, x: `Teď počítáš <span class="mq inl">${g.sub}</span>. ${g.notes[0] || ''}${tip}`, why: whyOf(g), more: g.notes.slice(1).join(' '), n: nextLine(E) };
  }
  function nextHelp() {
    const it = SE.items[SE.i];
    const prevT = () => curTree(it) || (it.eq ? null : it.expr);
    /* rozepsaný řádek: je zatím správně, nebo už je v něm chyba? */
    if (it.check === 'val' && it.expr && !SE.fx && SE.inp.trim()) {
      const parts = splitInp(SE.inp), lp = parts[parts.length - 1] || '', e = isExpr(lp) ? parseUser(lp.replace(/ /g, '')) : null, v = e && ev(e);
      if (v) {
        if (!same(v, it.ans)) {
          const P0 = prevT(); let m = null; try { m = P0 ? (lineMist(P0, e) || findMist(P0, v)) : eqMist(it, v); } catch (x) { m = null; }
          return { t: 'V rozepsaném řádku je chyba', raw: true, x: `<p class="ans"><span class="mq inl">${hx(e)}</span></p>${m ? mistHTML(m) : `<p class="note">Hodnota se při úpravě změnila. ${P0 && P0.k === 'o' ? stepHelp(P0, it).x : ''}</p>`}<p class="note">Řádek oprav (šipkou vlevo mažeš).</p>`, n: P0 && P0.k === 'o' ? nextLine(P0) : null };
        }
        const h = stepHelp(e, it); h.pre = 'Rozepsaný řádek je zatím správně. Další krok: '; return h;
      }
    }
    if (it.check !== 'val' || !it.expr) {
      const g = it.sol.groups[0];
      return { t: g.title, x: g.notes[0] || '', more: g.notes.slice(1).join(' '), n: it.sol.lines.length > 1 ? it.sol.lines[it.sol.lines.length - 1].h : null };
    }
    const E = curTree(it);
    let h;
    if (!E) {
      const g = it.sol.groups[0], roles = eqRoles(it.expr), ns = g.notes.filter(n => n && n.trim() !== String(g.title).trim());
      h = { t: roles ? 'Co je x v rovnici' : g.title, x: roles || ns.slice(0, 1).join(' ') || g.title, why: 'Rovnice je jako příklad, ve kterém chybí jedno číslo. Dopočítáš ho opačnou operací – a zkouškou (dosadíš x zpátky) si ověříš, že sedí.', n: it.sol.lines[1] ? it.sol.lines[1].h : null, st: true };
    } else h = stepHelp(E, it);
    if (SE.fx) h.post = 'Rozepsaný zlomek dopíšeš takhle: nahoru čitatel, klávesou ↓ dolů jmenovatel, pak a/b.';
    else if (SE.inp.trim()) h.post = 'Rozepsaný řádek dopiš podle toho a dej Zapsat řádek.';
    return h;
  }
  function hint(level) {
    const it = SE.items[SE.i]; SE.helped = true;
    let r; try { r = nextHelp(); } catch (e) { const g = it.sol.groups[0]; r = { t: g.title, x: g.notes[0] || '' }; }
    const eqp = it.eq ? VX : '';
    foot('hint', `<h3>${ic('spark')} ${r.t}</h3>${r.raw ? r.x : `<p class="note">${r.pre || ''}${r.x}</p>`}${r.why ? `<p class="note"><b>Proč:</b> ${r.why}</p>` : ''}${level >= 2 && r.more ? `<p class="note">${r.more}</p>` : ''}${r.post ? `<p class="note small mut">${r.post}</p>` : ''}${r.n ? (level >= 2 ? `<p class="ans">Další řádek: <span class="mq inl">${r.st ? '' : eqp + opH('=')}${r.n}</span></p>` : '<p class="note"><button class="linkb" id="maNext">Pořád nevím – ukaž další řádek</button></p>') : ''}`);
    const b = $('#maNext'); if (b) b.onclick = () => hint(2);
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
    if (!closeFx()) return;
    const it = SE.items[SE.i];
    if (it.check !== 'cmp' && (isExpr(SE.inp) || SE.inp.includes('='))) {
      const fin = runParts(it, it.ans, (h, e, raw) => { SE.lines.push({ e, cuts: {}, raw }); drawLines(); });
      if (fin === null) return;
      SE.inp = fin;
    }
    const r = verdict(it, SE.inp);
    if (r.v === 'parse') { toast('Takhle výsledek zapsat nejde. Zkus třeba 3/4, 2 nebo 1 1/2.'); return; }
    if (SE.kind === 'test') { SE.draft = SE.draft || {}; SE.draft[SE.i] = { inp: SE.inp, lines: SE.lines.slice() }; SE.res[SE.i] = { v: r.v, inp: SE.inp, pts: r.v === 'ok' ? 1 : r.v === 'reduce' ? 0.5 : 0 }; nextTest(); return; }
    if (r.v === 'reduce') { SE.helped = true; foot('warn', `<h3>${mascot('wink', 40)} Skoro!</h3><p class="note">Výsledek je správně, jen ho ještě zkrať na základní tvar.</p>`); return; }
    if (r.v === 'form') { foot('warn', `<h3>${mascot('wink', 40)} Hodnota sedí</h3><p class="note">${it.check === 'exact' ? `Napiš ji ale jako zlomek se jmenovatelem ${it.exact.d}.` : it.check === 'mix' ? 'Napiš ji ale jako smíšené číslo: celá část, klávesa „smíšené číslo“ a zlomek.' : it.check === 'decv' ? 'Napiš ji ale jako desetinné číslo (s čárkou).' : 'Napiš ji ale jako zlomek, třeba 7/20.'}</p>`); return; }
    const ok = r.v === 'ok';
    if (!ok) {
      SFX.play('bad'); if (typeof Fun !== 'undefined') Fun.bad(); SE.tries = (SE.tries || 0) + 1; SE.helped = true; SE.lastAns = SE.inp; SE.phase = 'fbx';
      const m = wrongWhy(it, r.pa);
      foot('bad', `<h3>${mascot('oops', 40)} Tohle není ono</h3>${m}${reduceTip(r.pa)}<p class="note">Oprav výsledek${SE.lines.length ? ` (nebo řádek ${ic('edit')})` : ''} a zkus to znovu – nebo si nech ukázat řešení.</p>`);
      row('Opravit', 'Ukázat řešení', revealSol);
      return;
    }
    record(it, ok && !SE.helped, ok);
    SE.phase = 'fb';
    if (ok) {
      SFX.play('ok'); if (typeof Fun !== 'undefined') Fun.ok(); SE.xp += SE.helped ? 1 : 2;
      foot('ok', `<h3>${mascot('happy', 40)} ${P(['Správně!', 'Výborně!', 'Paráda!', 'Přesně tak!'])}</h3>${it.sol.tip ? `<p class="note">${it.sol.tip}</p>` : ''}<p class="note"><button class="linkb" id="maShow">Ukázat postup</button></p>`);
      $('#maShow').onclick = () => { solBox(it); $('#maShow').remove(); };
    }
    row(SE.i + 1 < SE.items.length ? 'Pokračovat' : 'Dokončit');
  }
  /* vysvětlení špatného výsledku v procvičování */
  function wrongWhy(it, pa) {
    const u = pa && pa.q; if (!u) return '';
    let m = null, pre = '';
    try {
      const E = curTree(it);
      if (it.eq && !E) m = eqMist(it, u);
      else if (E && E.k === 'n') return `<p class="note"><b>Co se popletlo:</b> Poslední řádek <span class="mq inl">${hq(E.q, false, false, true)}</span> máš správně – chyba je až při přepisu nebo krácení výsledku.</p><p class="note"><b>Jak to napravit:</b> Čitatel i jmenovatel vyděl stejným číslem (jejich společným dělitelem).</p>`;
      else { m = findMist(E || it.expr, u, pa); if (E && SE.lines.length) pre = 'Řádky postupu máš správně, chyba je až v posledním kroku. '; if (!m && it.eq) m = eqMist(it, u); }
    } catch (e) { m = null; }
    if (m) return mistHTML(m, false, pre);
    return `<p class="note"><b>Co se popletlo:</b> ${SE.lines.length ? 'Řádky postupu máš správně, chyba je až v posledním kroku.' : 'Přesně to nepoznám – ve výsledku je chyba v počítání.'}</p><p class="note"><b>Jak to napravit:</b> ${SE.lines.length ? 'Spočítej poslední krok znovu a pomalu.' : 'Piš postup po řádcích (mezi kroky =) – u každého řádku hned uvidíš, jestli sedí, a když ne, vysvětlím co.'} Když nevíš, klepni na <b>Co dál?</b></p>`;
  }
  function fixAgain() { SE.phase = 'q'; SE.inp = SE.lastAns || ''; foot('hint', `<h3>${ic('edit')} Oprav to</h3><p class="note">Uprav výsledek v okénku${SE.lines.length ? ', nebo klepni na ✎ u řádku, kde je chyba' : ''}. Když nevíš, klepni na <b>Co dál?</b></p>`); qRow(); drawLines(); updAns(); }
  function revealSol() {
    const it = SE.items[SE.i];
    record(it, false, false); SE.phase = 'fb';
    foot('bad', `<h3>${mascot('oops', 40)} Takhle se to počítá</h3><p class="ans">Správně: <span class="mq inl">${ansDisp(it)}</span></p><p class="note">Projdi si postup nahoře – krok po kroku.</p>`);
    solBox(it, 'Takhle se to počítá');
    if (SE.req < 3 && SE.kind !== 'notebook') { const np = regen(it); if (np) { SE.items.push(np); SE.req++; } }
    row(SE.i + 1 < SE.items.length ? 'Pokračovat' : 'Dokončit');
  }
  function startG() { SE.cut = null; SE.phase = 'g'; SE.gi = 0; SE.gerr = 0; SE.helped = true; renderG(); }
  function renderG() {
    const it = SE.items[SE.i], g = it.sol.groups[SE.gi]; SE.inp = ''; SE.fx = null; SE.phase = 'g';
    $('#maBody').innerHTML = `<div class="mwrap"><p class="mtask">${esc(it.task)} · po krocích</p>
      <div class="gstep"><p class="gk">Krok ${SE.gi + 1} z ${it.sol.groups.length}: <b>${g.title}</b></p><div class="mq">${g.before ? hx(g.before, true, g.node) : it.html}</div><p class="gq">Spočítej: <span class="mq inl">${g.sub}</span><span class="op">=</span>?</p><ol class="mlines" id="maGl"></ol></div>
      <div class="mans" id="maAns" aria-live="polite"></div>${padHTML()}</div>`;
    bindPad(); foot('', ''); row('Zkontrolovat', 'Ukázat krok', () => gAns(null)); updAns();
  }
  function gCheck() {
    if (!closeFx()) return;
    const it = SE.items[SE.i], g = it.sol.groups[SE.gi];
    if (isExpr(SE.inp) || SE.inp.includes('=')) {
      const fin = runParts(it, g.res, h => { const el = $('#maGl'); if (el) el.insertAdjacentHTML('beforeend', `<li>${opH('=')}${h}<span class="okm">${ic('check')}</span></li>`); });
      if (fin === null) return;
      SE.inp = fin;
    }
    const pa = parseAns(SE.inp); if (!pa) { toast('Takhle výsledek zapsat nejde. Zkus třeba 3/4 nebo 2.'); return; } gAns(pa);
  }
  function gAns(pa) {
    const it = SE.items[SE.i], g = it.sol.groups[SE.gi], ok = !!pa && same(pa.q, g.res);
    if (!ok) SE.gerr++;
    SE.phase = 'gfb';
    const notes = g.notes.filter(Boolean).map(n => `<li>${n}</li>`).join('');
    let mh = ''; if (!ok && pa && g.node) { try { const m = findMist(g.node, pa.q, pa); if (m) mh = `<p class="note"><b>Co se popletlo:</b> ${m.text || `Vypadá to, že ${m.co}.`}</p><p class="note">${m.jak}</p>`; } catch (e) { mh = ''; } }
    foot(ok ? 'ok' : pa ? 'bad' : 'hint', `<h3>${mascot(ok ? 'happy' : pa ? 'oops' : 'wink', 40)} ${ok ? (reducedForm(pa) ? 'Správně!' : 'Správně – a zkrácené:') : pa ? 'Ještě ne' : 'Takhle se to počítá'}</h3><p class="ans"><span class="mq inl">${g.sub}${opH('=')}${ansH(g.res)}</span></p>${mh}<ul class="gnotes">${notes}</ul>`);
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
    if (SE.phase === 'fbx') return fixAgain();
    if (SE.phase === 'cut') return applyCut();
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
    if (SE.kind === 'learn') g.seen.learn = dayNum();
    const xp = SE.xp + (stars === 3 ? 3 : 0);
    addXP(p, xp); p.stats = p.stats || {}; p.stats.math = (p.stats.math || 0) + 1; touch(p); g.updatedAt = Date.now(); save();
    SE.phase = 'end'; $('#maBar').style.width = '100%';
    const msg = acc >= 0.9 ? 'Skvělá práce, tohle už umíš.' : acc >= 0.7 ? 'Dobře! Ještě kolo a bude to sedět.' : acc >= 0.4 ? 'Postup už znáš – procvič si to ještě jednou.' : 'Nevadí. Zkus příklady po krocích a podívej se do taháku.';
    $('#maBody').innerHTML = `<div class="mwrap done-wrap"><div class="done-hero">${mascot(acc >= 0.7 ? 'cheer' : acc >= 0.4 ? 'happy' : 'wink', 132, 'hop')}</div><h2 style="text-align:center">${esc(SE.title)} – hotovo!</h2>${starsHTML(stars)}<p class="mut" style="text-align:center">${msg}</p><div class="kpis" style="margin-top:14px">${kpi(`${ok1} z ${tot}`, 'správně napoprvé')}${kpi('+' + xp, 'XP')}</div></div>`;
    foot('', ''); row('Hotovo', SE.topic ? 'Další kolo' : null, () => { const t = SE.topic; closeSE(); practice(t); });
    if (stars >= 2) confetti();
    if (typeof Fun !== 'undefined') setTimeout(() => Fun.big('round', stars), 300);
  }
  function nextTest() { SE.i++; if (SE.i >= SE.items.length) finishTest(); else showQ(); }
  function testDiag(it, i) {
    const r = SE.res[i], pa = parseAns(r.inp);
    try {
      if (r.v === 'reduce' && pa && pa.raw) { const g = gcd(pa.raw.n, pa.raw.d); return `<p class="note"><b>Co se popletlo:</b> Výsledek je správně, jen není zkrácený.</p><p class="note"><b>Jak to napravit:</b> Čitatel i jmenovatel vyděl číslem ${g}: <span class="mq inl">${fr(pa.raw.n, pa.raw.d)}${opH('=')}${hq(red(Q(pa.raw.n, pa.raw.d)))}</span>. Na konci vždycky zkontroluj, jestli jde výsledek zkrátit.</p>`; }
      if (r.v !== 'bad') return '';
      const lines = (SE.draft && SE.draft[i] && SE.draft[i].lines) || [];
      let prev = it.eq ? null : it.expr;
      for (let k = 0; k < lines.length; k++) {
        const T = treeWithCuts(lines[k].e, lines[k].cuts || {}), v = ev(T);
        if (v && !same(v, it.ans)) { const m = prev ? (lineMist(prev, T) || findMist(prev, v)) : eqMist(it, v); return `<p class="note"><b>Chyba je v ${k + 1}. řádku:</b> <span class="mq inl">${hx(T)}</span> – ${k ? 'řádek před ním byl ještě správně' : 'má jinou hodnotu než zadání'}.</p>${mistHTML(m, true) || '<p class="note">Porovnej ho s postupem níže.</p>'}`; }
        prev = T;
      }
      if (!pa) return '';
      if (prev && prev.k === 'n') return `<p class="note"><b>Co se popletlo:</b> Postup je správně až k <span class="mq inl">${hq(prev.q, false, false, true)}</span> – chyba je až v posledním kroku (přepis nebo krácení).</p>`;
      let m = prev ? findMist(prev, pa.q, pa) : null;
      if (!m && it.eq) m = eqMist(it, pa.q);
      return (mistHTML(m, true, lines.length ? 'Řádky postupu jsou správně, chyba je až ve výsledku. ' : '') || '<p class="note"><b>Co se popletlo:</b> Přesně to nepoznám – projdi si postup níže krok po kroku a porovnej ho se svým.</p>') + reduceTip(pa);
    } catch (e) { return ''; }
  }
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
      <ol class="tres">${SE.items.map((it, i) => { const r = SE.res[i] || { v: 'skip', inp: '' }; return `<li class="${r.v}"><div class="mq inl">${it.html}</div><p class="small">Tvoje odpověď: <span class="mq inl">${r.inp ? inHTML(r.inp, true) : '—'}</span> ${mark(r.v)}${r.v === 'ok' ? '' : ` · správně: <span class="mq inl">${ansH(it.ans)}</span>`}</p>${r.v !== 'ok' && r.v !== 'skip' ? `<div class="mdiag">${testDiag(it, i)}</div>` : ''}<details><summary>Postup</summary>${solHTML(it.sol)}</details></li>`; }).join('')}</ol></div>`;
    foot('', '');
    SE.wrong = wrong;
    row('Hotovo', wrong.length ? `Procvičit chyby (${wrong.length})` : null, () => { const w = SE.wrong; closeSE(); fixMistakes(w); });
    if (grade <= 2) confetti();
    if (typeof Fun !== 'undefined') setTimeout(() => Fun.big('grade', grade), 300);
  }

  /* ===================== spouštění ===================== */
  const nRound = () => (typeof roundN === 'function' ? roundN(CUR()) : 10);
  function practice(topic) {
    const g = mp(CUR().id), t = tst(g, topic), items = [], n = nRound();
    for (let i = 0; i < n; i++) { const p = TOP[topic].gen(t.lvl); if (p) items.push(p); }
    openSE({ kind: 'practice', topic, title: TOP[topic].t, items });
  }
  function mix() {
    const F = [() => gScit(2), () => gNas(2), () => gDel(2), () => gZav(2), () => gZav(2), () => gRov(2), () => gZav(2), () => gRov(2)], n = nRound();
    openSE({ kind: 'mix', title: 'Rychlý mix', items: Array.from({ length: n }, (_, i) => F[i % F.length]()).filter(Boolean) });
  }
  function mixAll() {
    const g = mp(CUR().id), ids = Object.keys(TOP).sort(() => Math.random() - 0.5), n = nRound();
    openSE({ kind: 'mix', title: 'Souhrnná cvičení', items: Array.from({ length: n }, (_, i) => ids[i % ids.length]).map(id => TOP[id].gen(Math.min(2, tst(g, id).lvl))).filter(Boolean) });
  }
  /* příklad, který poslal někdo z rodiny: zápis jako 2/3 + 1/4, (1/2 - 1/3) * 6, x - 1/2 = 3/4 */
  function customItem(text) {
    const s0 = String(text || '').trim().replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/÷/g, ':').replace(/X/g, 'x').replace(/\s+/g, ' ');
    const s = s0.replace(/ /g, '');
    if (!s || s.length > 60) return null;
    const toks = s.match(/\d+\/\d+|x\/\d+|\d+\/x|\d+(?:,\d+)?|x|[-+*:()=]/g) || [];
    if (toks.join('') !== s) return null;
    let depth = 0; for (const t of toks) { if (t === '(') depth++; if (t === ')') depth--; if (depth < 0) return null; } if (depth) return null;
    if (/\/0(?!\d)/.test(s)) return null;
    try {
      if (s.includes('=')) {
        if (!s.includes('x') || (s.match(/=/g) || []).length > 1) return null;
        const p = eqP('rov', s, 'own'); return p && p.ans && p.sol.ok && !parse.left ? Object.assign(p, { own: true }) : null;
      }
      if (s.includes('x')) return null;
      const e = parse(s); if (!e || e.k !== 'o' || !ev(e) || parse.left) return null;
      const ops = new Set(s.replace(/^-|([-+*:(])-/g, '$1').match(/[-+*:]/g) || []);
      const topic = ops.size === 1 ? ({ '+': 'scit', '-': 'scit', '*': 'nas', ':': 'del' })[[...ops][0]] : 'zav';
      const p = calcP(topic, s, { tpl: 'own' }); return p && p.ans ? Object.assign(p, { own: true }) : null;
    } catch (e) { return null; }
  }
  /* zařadí příklad hned za ten, který se teď počítá (když běží procvičování), jinak vrátí false */
  function addNext(item) { if (!SE || SE.kind === 'test' || SE.phase === 'end') return false; SE.items.splice(SE.i + 1, 0, item); const b = $('#maBar'); if (b) b.style.width = (100 * SE.i / SE.items.length) + '%'; return true; }
  function openCustom(items, title) { openSE({ kind: 'learn', title: title || 'Příklad od rodiny', items }); }
  /* učení na test: stejné typy příkladů jako v testu, ale každý řádek se hned kontroluje a chyba se vysvětlí */
  function learn() {
    const n = nRound(), items = [];
    for (let i = 0; i < n; i++) { const [f, t] = TEST[i % TEST.length]; const p = f(2, t); if (p) items.push(p); }
    openSE({ kind: 'learn', title: 'Učení na test', items });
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
        ${ex ? `<h3 style="margin-top:18px">Vzorový příklad</h3><p class="mtask2">${esc(ex.task)}</p><div class="mq">${ex.html}</div><ol class="msol">${ex.sol.lines.slice(1, shown).map(l => `<li class="${l.fin ? 'fin' : ''}">${l.h ? `<div class="ml">${l.st ? '' : opH('=')}${l.h}</div>` : ''}${l.note ? `<p class="mn">${l.note}</p>` : ''}</li>`).join('')}</ol>${shown >= ex.sol.lines.length && ex.sol.check ? `<p class="mchk">${ex.sol.check}</p>` : ''}` : ''}</div>`;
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
      <g fill="#f6f3e8" font-family="Figtree, sans-serif" font-weight="600" text-anchor="middle">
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
      <div class="acts"><button class="btn" data-act="maLearn">${ic('spark')} Učení na test</button><button class="btn tr" data-act="maNb">${ic('book')} Příklady ze sešitu</button><button class="btn tr" data-act="maTest">${ic('check')} Test nanečisto</button></div></div></section>`;
    if (typeof Foto !== 'undefined') h += `<div class="row wrap" style="margin-top:12px">${Foto.btn('ma', 'Vyfotit příklady ze sešitu')}</div>`;
    h += `<div class="card mlearn" style="margin-top:14px"><div class="row wrap" style="gap:12px;align-items:center"><div class="grow"><h3>Učení na test – s vysvětlením chyb</h3><p class="small mut">Stejné příklady jako v testu, ale bez známky. Každý řádek postupu hned zkontroluju, a když je špatně, vysvětlím, co se popletlo a jak to napravit. Na test nanečisto přijde řada, až to půjde.</p></div><button class="btn" data-act="maLearn">${ic('next')} Začít učení</button></div><div style="margin-top:10px">${typeof roundSeg === 'function' ? roundSeg(p) : ''}</div></div>`;
    h += `<div class="card mplan" style="margin-top:14px"><h3>Příprava na test: počítání se zlomky a rovnice</h3><div class="ready"><span class="small">Připravenost</span><div class="mbar"><i style="width:${ready}%"></i></div><b>${ready} %</b></div>
      <ol class="plan">${step(g.seen.sheet === today, 'Projdi si tahák s pravidly', 'maSheet', 'Tahák')}${step(g.seen.learn === today, 'Uč se na příkladech z testu – chyby se hned vysvětlí', 'maLearn', 'Učení')}${step(g.seen.nb === today, 'Vyřeš příklady ze sešitu (s postupem)', 'maNb', 'Spustit')}${step(tdone === tt.length, `Procvič témata z testu na 2 hvězdy (${tdone} z ${tt.length})`, 'maMix', 'Rychlý mix')}${step(bt <= 1, bt < 9 ? `Test nanečisto – dnes nejlépe ${bt}, cíl jednička` : 'Test nanečisto – cíl jednička', 'maTest', 'Spustit')}</ol></div>`;
    CH.forEach(c => { h += `<div class="mch"><h2>${c.n} · ${esc(c.t)}</h2><p class="mut small">${esc(c.d)}</p></div><div class="mtopics">${c.topics.map(id => topicCard(g, id)).join('')}</div>`; });
    h += `<div class="card" style="margin-top:22px"><h3>7 · Souhrnná cvičení</h3><p class="mut small">Příklady napříč celou učebnicí – zlomky, celá i racionální čísla.</p><button class="btn" data-act="maMixAll" style="margin-top:10px">${ic('spark')} Souhrnný mix</button></div>`;
    return h;
  }
  function vTest(p) {
    const g = mp(p.id), ts = g.tests.slice().reverse();
    return `<h1 class="ph1">Test nanečisto</h1><div class="card"><p>10 příkladů jako v sešitě: 6× počítání se zlomky a závorkami, 4× rovnice s x. Žádné nápovědy, výsledek se ukáže až na konci – se známkou a postupem u každého příkladu.</p>
      <ul class="mrules small"><li>Piš si postup na papír, sem zadávej jen výsledek.</li><li>Výsledek vždycky zkrať (nezkrácený = půl bodu).</li><li>U rovnic si udělej zkoušku.</li></ul>
      <div class="row wrap" style="margin-top:12px"><button class="btn" data-act="maTest">${ic('check')} Spustit test</button><button class="btn ghost" data-act="maLearn">${ic('spark')} Nejdřív se učit (chyby se hned vysvětlí)</button></div></div>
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
    maLearn: () => learn(),
    maMixAll: () => mixAll(),
    maSheet: () => { V.tab = 'msheet'; renderTab(); window.scrollTo(0, 0); }
  };
  function summary(p) {
    const g = S.progress[p.id + '_ma'], ids = Object.keys(TOP);
    if (!g || !g.topics) return { started: false, pct: 0, done: 0, total: ids.length, ready: 0, test: null };
    g.tests = g.tests || [];
    const done = ids.filter(id => (g.topics[id] || {}).stars >= 2).length, lt = g.tests[g.tests.length - 1];
    return { started: Object.keys(g.topics).length > 0 || g.tests.length > 0, pct: Math.round(100 * done / ids.length), done, total: ids.length, ready: readiness(g), test: lt ? lt.grade : null };
  }
  return {
    tabs, badge, acts, summary, views: { mhome: vHome, mtest: vTest, msheet: vSheet }, isTab: t => ['mhome', 'mtest', 'msheet'].includes(t),
    customItem, addNext, openCustom, isOpen: () => !!SE, preview: it => it.html, practice, howTo, TOP,
    /* pro testy */
    _: { Q, red, same, parse, solve, solveEq, hx, gen: { gKrat, gRoz, gScit, gNas, gDel, gZav, gRov, gPor, gSmis, gCel1, gCel2, gCel3, gRac1, gRac2 }, ROV, ZAV, TOP, notebookItems, parseAns, verdict, diagnose, findMist, lineMist, eqMist, mistHTML, testDiag, learn, TEST, decStr, se: () => SE, parseUser, cutRender, fullInp: () => fullInp() }
  };
})();
