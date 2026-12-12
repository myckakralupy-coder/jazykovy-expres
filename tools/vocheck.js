/* Kontrola obsahu kurzu „Být v obraze“ (vo.js) – spusťte: node tools/vocheck.js
   Ověří formát všech otázek (odpověď je mezi možnostmi, žádné duplicity, vysvětlení), generátory
   a napojení na čerstvá data ze serveru (výměna zastaralých „kdo je kdo“, kurz, sazba).
   Při chybě skončí kódem 1 – pak se nesmí nasazovat. */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math, Date, Object, Array, String, Number, Set, Map, JSON, RegExp, Promise,
  $: () => null, $$: () => [], esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
  ic: n => `<i-${n}>`, mascotInner: () => '', dayNum: () => 20000, lsGet: () => null, lsSet() {}, CUR: () => null, save() {}, S: { progress: {} } };
vm.createContext(ctx);
vm.runInContext(['quiz.js', 'vo.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + '\n;this.OBRAZ = OBRAZ;', ctx);
const M = ctx.OBRAZ, TOP = M._.TOP, err = [];
const bad = /[<>&|]/;
function chk(it, where, allowEsc) {
  if (!it.q || !it.w) err.push(`${where}: chybí otázka nebo vysvětlení`);
  if (!Array.isArray(it.o) || it.o.length < 2 || it.o.length > 5) err.push(`${where}: počet možností ${it.o && it.o.length}`);
  else {
    if (new Set(it.o).size !== it.o.length) err.push(`${where}: duplicitní možnosti ${it.o.join(' | ')}`);
    if (!it.o.includes(it.a)) err.push(`${where}: odpověď „${it.a}“ není mezi ${it.o.join(' | ')}`);
    if (it.o.some(o => !o || !String(o).trim())) err.push(`${where}: prázdná možnost`);
  }
  for (const [k, v] of [['q', it.q], ['w', allowEsc ? String(it.w).replace(/&(amp|lt|gt|quot|#39);/g, '') : it.w], ['a', it.a]].concat((it.o || []).map(o => ['o', o]))) if (bad.test(v)) err.push(`${where}: zakázaný znak v ${k}: ${v}`);
  if (it.wn) for (const k of Object.keys(it.wn)) { if (!it.o.includes(k)) err.push(`${where}: wn mimo možnosti ${k}`); if (k === it.a) err.push(`${where}: wn pro správnou odpověď`); }
  if (/ {2}/.test(it.q + it.w)) err.push(`${where}: dvojitá mezera`);
}
function allTopics(label) {
  let nItems = 0;
  for (const [id, T] of Object.entries(TOP)) {
    const rules = T.rules;
    if (!T.t || !T.d || !T.h || !Array.isArray(rules) || rules.length < 3) err.push(`${label} ${id}: chybí t/d/h/rules`);
    if (T.items) { T.items.forEach((it, i) => { if (it.t !== id) err.push(`${id}#${i}: t=${it.t}`); chk(it, `${id}#${i}`); }); nItems += T.items.length; if (T.items.length < 8) err.push(`${id}: málo otázek ${T.items.length}`); }
    else if (T.gen) { for (let i = 0; i < 1500; i++) { const it = T.gen(); if (it.t !== id) err.push(`${id} gen: t=${it.t}`); chk(it, `${label} ${id} gen ${it.k}`, true); } }
    else err.push(`${id}: nemá items ani gen`);
  }
  return nItems;
}
const nItems = allTopics('bez dat');
const inCh = new Set(M.CHS.flatMap(c => c.topics));
for (const id of Object.keys(TOP)) if (!inCh.has(id)) err.push(`téma ${id} není v žádné kapitole`);
for (const c of M.CHS) for (const id of c.topics) if (!TOP[id]) err.push(`kapitola ${c.t}: neznámé téma ${id}`);

/* čerstvá data: nový premiér po datu ověření se má propsat, starý údaj z Wikidat ne */
const today = new Date().toISOString().slice(0, 10), stat = M.live.pool().filter(x => /českou vládu|předsedou vlády/.test(x.q));
const staticPm = (stat.find(x => /předsedou vlády/.test(x.q)) || {}).a || '';
M.live.set({ at: new Date().toISOString(), who: {
  cz_pm: { name: 'Jana Testová', start: '2099-01-01', q: 'Q1' }, cz_pres: { name: 'Petr Pavel', start: '2023-03-09', q: 'Q2' },
  us: { name: 'Donald Trump', start: '2025-01-20', q: 'Q3' }, fr: { name: 'Emmanuel Macron', start: '2017-05-14', q: 'Q4' }, sk: { name: 'Robert Fico', start: '2023-10-25', q: 'Q5' } },
  fx: { date: today, EUR: 24.5, USD: 22.6, src: 'ČNB' }, repo: { rate: 4, since: '2026-11-06', prev: 3.75 } });
allTopics('s daty');
const pool = M.live.pool();
if (!pool.some(x => x.k === 'Lcz_pm' && x.a === 'Jana Testová')) err.push('nový premiér ze serveru se nepropsal do otázek');
if (pool.some(x => /předsedou vlády/.test(x.q))) err.push('zastaralá otázka na premiéra zůstala');
if (pool.some(x => /tvoří vládu/.test(x.q))) err.push('otázka na složení vlády měla zmizet');
if (!pool.some(x => x.k === 'FEUR') || !pool.some(x => x.k === 'Rrepo')) err.push('chybí otázka na kurz nebo sazbu');
if (!TOP.dnes.rules.join(' ').includes('Jana Testová')) err.push('tahák neukazuje nového premiéra');
M.live.set({ at: new Date().toISOString(), who: { cz_pm: { name: 'Petr Fiala', start: '2021-11-28', q: 'Q6' } } });
if (!M.live.pool().some(x => /předsedou vlády/.test(x.q) && x.a === staticPm)) err.push('starý údaj z Wikidat přepsal ověřenou odpověď');
M.live.set(null);

const uniq = [...new Set(err)];
console.log('témat', Object.keys(TOP).length, '· pevných otázek', nItems);
console.log(uniq.length ? 'CHYBY:\n' + uniq.slice(0, 60).join('\n') : 'OK – žádné chyby');
process.exit(uniq.length ? 1 : 0);
