/* Jazykový expres – cvičení a přehrávač lekcí */
'use strict';
const LX = { s: null, noListen: false, noSpeak: false, rec: null };
const OKS = ['Výborně!', 'Správně!', 'Skvělé!', 'Přesně tak!', 'Paráda!', 'Bezva!'];

/* ---------- výběr cvičení podle síly vzpomínky ---------- */
const canListen = (p, lang) => p.set.listen !== false && !LX.noListen && TTS.can(lang);
const canSpeak = p => p.set.speak !== false && !LX.noSpeak;
function exType(it, phase, card, p) {
  const listen = canListen(p, it.lang), s = card ? card[0] : 0, tl = p.set.type || 'auto';
  const typeOK = tl === 'more' ? s >= 1 : tl === 'less' ? s >= 14 : s >= 3.5;
  const o = [];
  if (it.k === 'w') {
    if (phase === 'recog') return listen && Math.random() < .3 ? 'listen_mc' : 'mc_t2c';
    if (phase === 'prod') { o.push('mc_c2t', 'mc_c2t'); if (it.art) o.push('article', 'article'); if (listen) o.push('listen_mc'); if (tl === 'more') o.push('type_c2t'); return pick(o); }
    o.push('mc_c2t'); if (typeOK) o.push('type_c2t', 'type_c2t', 'type_c2t'); if (it.art) o.push('article'); if (listen) o.push('listen_mc');
    if (s >= 3.5 && canSpeak(p) && Recog.available()) o.push('speak');
    return pick(o);
  }
  if (phase === 'recog') return listen && Math.random() < .35 ? 'listen_mc' : 'mc_t2c';
  if (phase === 'prod') return listen && Math.random() < .25 ? 'tiles_listen' : 'tiles_c2t';
  o.push('tiles_c2t', 'cloze');
  if (typeOK) o.push('type_c2t', 'type_c2t');
  if (listen) o.push(s >= 2 && tl !== 'less' ? 'type_listen' : 'tiles_listen');
  if (canSpeak(p) && s >= 2) o.push('speak');
  return pick(o);
}
function fixType(ex, p) {
  const it = ex.it; if (!it) return;
  if (['listen_mc', 'type_listen', 'tiles_listen'].includes(ex.t) && !canListen(p, it.lang)) ex.t = ex.t === 'listen_mc' ? 'mc_t2c' : it.k === 'w' ? 'mc_c2t' : 'tiles_c2t';
  if (ex.t === 'speak' && !canSpeak(p)) ex.t = it.k === 'w' ? 'mc_c2t' : 'tiles_c2t';
  if (ex.t === 'article' && !it.art) ex.t = 'mc_c2t';
  if (ex.t === 'cloze' && tok(it.disp).length < 2) ex.t = 'mc_t2c';
  if ((ex.t === 'tiles_c2t' || ex.t === 'tiles_listen') && tok(it.disp).length < 2) ex.t = 'mc_c2t';
}

/* ---------- zdroje rušivých možností ---------- */
function overlaps(a, b) {
  if (a.cz === b.cz || norm(a.cz, 'cs') === norm(b.cz, 'cs')) return true;
  const na = new Set(a.ans.map(x => norm(x, a.lang)));
  return b.ans.some(x => na.has(norm(x, b.lang)));
}
function distract(it, n) {
  const pool = shuffle(unitItems(it).filter(x => x.k === it.k && x.id !== it.id)).concat(shuffle(allItems(it.lang).filter(x => x.k === it.k && x.id !== it.id)));
  const seen = new Set([norm(it.disp, it.lang), norm(it.cz, 'cs')]), out = [];
  for (const x of pool) {
    if (out.length >= n) break;
    if (overlaps(it, x)) continue;
    const k1 = norm(x.disp, x.lang), k2 = norm(x.cz, 'cs');
    if (seen.has(k1) || seen.has(k2)) continue;
    seen.add(k1); seen.add(k2); out.push(x);
  }
  return out;
}
function tileExtras(it, words, n) {
  const have = new Set(words.map(w => w.toLowerCase())), out = [];
  const src = shuffle(unitItems(it).filter(x => x.id !== it.id && x.k === 's')).concat(shuffle(allItems(it.lang).filter(x => x.k === 's' && x.id !== it.id)).slice(0, 15));
  for (const x of src) for (const w of tok(x.disp)) {
    if (out.length >= n) return out;
    const lw = w.toLowerCase();
    if (have.has(lw)) continue;
    have.add(lw); out.push(w);
  }
  return out;
}

/* ---------- sestavení lekce / opakování / testu ---------- */
function dueList(pid, lang) {
  const g = prog(pid, lang), t = dayNum(), out = [];
  for (const [id, c] of Object.entries(g.cards)) { if (c[2] > t) continue; const it = itemById(lang, id); if (it) out.push({ it, c, r: FSRS.retr(c) }); }
  return out.sort((a, b) => a.r - b.r);
}
function weakList(pid, lang, n = 12) {
  const g = prog(pid, lang), out = [];
  for (const [id, c] of Object.entries(g.cards)) { const it = itemById(lang, id); if (it) out.push({ it, c, w: c[0] / (1 + 2 * c[5]) }); }
  return out.sort((a, b) => a.w - b.w).slice(0, n);
}
function randomList(pid, lang, n = 12) {
  const g = prog(pid, lang);
  return shuffle(Object.entries(g.cards)).map(([id, c]) => ({ it: itemById(lang, id), c })).filter(d => d.it).slice(0, n);
}
function buildLesson(p, lang, unit, li) {
  const items = unit.lessons[li], g = prog(p.id, lang), q = [];
  const fresh = items.filter(it => !g.cards[it.id]), known = items.filter(it => g.cards[it.id]);
  for (const it of fresh) { if (it.k === 'w') q.push({ t: 'intro', it }); q.push({ t: exType(it, 'recog', null, p), it }); }
  const words = items.filter(i => i.k === 'w');
  if (words.length >= 4) q.push({ t: 'match', set: shuffle(words).slice(0, 5) });
  const ids = new Set(items.map(i => i.id));
  const rest = fresh.map(it => ({ t: exType(it, 'prod', null, p), it }))
    .concat(known.map(it => ({ t: exType(it, 'rev', g.cards[it.id], p), it })))
    .concat(known.filter(it => it.k === 's').map(it => ({ t: exType(it, 'rev', g.cards[it.id], p), it })))
    .concat(dueList(p.id, lang).filter(d => !ids.has(d.it.id)).slice(0, fresh.length ? 3 : 5).map(d => ({ t: exType(d.it, 'rev', d.c, p), it: d.it, review: true })));
  return q.concat(shuffle(rest));
}
function buildTest(p, lang, ui) {
  const units = COURSE[lang].units, cur = units[ui].lessons.flat(), prev = units.slice(0, ui).flatMap(u => u.lessons.flat());
  let set = shuffle(cur).slice(0, prev.length ? 8 : 12);
  set = set.concat(shuffle(prev).slice(0, 12 - set.length));
  const tl = p.set.type || 'auto';
  return set.map(it => ({ test: true, it, t: it.k === 'w' ? (it.art && Math.random() < .3 ? 'article' : tl === 'less' ? 'mc_c2t' : pick(['mc_c2t', 'type_c2t'])) : pick(['tiles_c2t', 'tiles_c2t', 'cloze']) }));
}
function startSession(o) {
  const p = CUR(); if (!p) return;
  TTS.stop(); LX.noListen = false; LX.noSpeak = false;
  let q;
  if (o.kind === 'lesson') q = buildLesson(p, o.lang, o.unit, o.li);
  else if (o.kind === 'test') q = buildTest(p, o.lang, o.ui);
  else q = (o.list || []).map(d => ({ t: exType(d.it, 'rev', d.c, p), it: d.it, review: true }));
  if (!q.length) { toast('Tady teď není co procvičovat.'); return; }
  if (focusOn(p) && o.kind !== 'test') q = q.slice(0, 8);   /* režim soustředění: krátké kolo */
  LX.s = Object.assign({ p, g: prog(p.id, o.lang), q, i: 0, res: {}, ok: 0, bad: 0, combo: 0, best: 0, t0: Date.now(), req: {}, phase: 'answer' }, o);
  openPlayer(); showEx();
}

/* ---------- přehrávač ---------- */
function openPlayer() {
  $('#layer').innerHTML = `<div class="lx" role="dialog" aria-modal="true" aria-label="${esc(LX.s.title || 'Lekce')}">
  <div class="lx-top"><button class="icon-btn" id="lxClose" aria-label="Ukončit">${ic('x')}</button><div class="bar" role="progressbar" aria-label="Postup" aria-valuemin="0" aria-valuemax="100"><i id="lxBar"></i></div><div class="combo" id="lxCombo" aria-live="polite"></div></div>
  <div class="lx-body" id="lxBody"></div>
  <div class="lx-foot" id="lxFoot"><div class="fb" id="lxFb" aria-live="polite"></div><div class="foot-row"><button class="btn ghost" id="lxSkip" hidden></button><button class="btn" id="lxBtn" disabled>Zkontrolovat</button></div></div></div>`;
  document.body.style.overflow = 'hidden';
  if (focusOn(LX.s.p)) focusTools();
  $('#lxClose').onclick = askQuit;
  $('#lxBtn').onclick = onMain;
  $('#lxSkip').onclick = onSkip;
  const body = $('#lxBody');
  body.addEventListener('click', () => setTimeout(refreshBtn));
  body.addEventListener('input', refreshBtn);
  document.addEventListener('keydown', lxKeys);
}
/* režim soustředění: odpočet 5 minut (pak pochvala a nabídka pauzy) a čtení zadání nahlas česky */
function focusTools() {
  const top = $('.lx-top'); if (!top) return;
  top.insertAdjacentHTML('beforeend', `<button class="icon-btn lxread" id="lxRead" aria-label="Přečíst zadání nahlas">${ic('speaker')}</button><span class="ftim" id="lxFt" role="timer" aria-label="Soustředění 5 minut">5:00</span>`);
  $('#lxRead').onclick = () => {
    const el = $('#lxBody .ex-q, #lxBody .czq, #lxBody .mtask2, #lxBody .mtask, #lxBody .prompt .t, #lxBody .intro'); if (!el || !window.speechSynthesis) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(el.innerText.replace(/\s+/g, ' ').trim()); u.lang = 'cs-CZ'; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) { /* hlas chybí */ }
  };
  const end = Date.now() + 300e3;
  clearInterval(LX.ft);
  LX.ft = setInterval(() => {
    const t = $('#lxFt'); if (!t) { clearInterval(LX.ft); return; }
    const s = Math.max(0, Math.round((end - Date.now()) / 1000));
    t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (!s) { clearInterval(LX.ft); t.classList.add('done'); t.textContent = '✓ 5 min'; toast('Pět minut soustředění máš za sebou – skvělá práce! Můžeš si dát pauzu, nebo pokračovat.'); }
  }, 1000);
}
function closePlayer() {
  clearInterval(LX.ft);
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* nic */ }
  document.removeEventListener('keydown', lxKeys);
  if (LX.rec) { LX.rec.stop(); LX.rec = null; }
  TTS.stop();
  $('#layer').innerHTML = ''; document.body.style.overflow = '';
  LX.s = null;
}
function lxKeys(e) {
  const s = LX.s; if (!s || $('#dlg').firstChild) return;
  if (e.key === 'Escape') { e.preventDefault(); askQuit(); return; }
  if (e.key === 'Enter') {
    if (e.shiftKey && e.target.tagName === 'TEXTAREA') return;
    if (e.target.closest && e.target.closest('button')) return;
    e.preventDefault(); onMain(); return;
  }
  if (s.phase === 'answer' && s.ctl && s.ctl.key && /^[1-9]$/.test(e.key) && e.target.tagName !== 'TEXTAREA') { s.ctl.key(+e.key - 1); refreshBtn(); }
}
function askQuit() {
  const s = LX.s; if (!s) return;
  if (s.phase === 'done' || (s.i === 0 && s.phase === 'answer')) { closePlayer(); afterSession(); return; }
  confirmDlg('Ukončit lekci?', 'Postup v této lekci se neuloží.', 'Ukončit', () => { closePlayer(); afterSession(); }, 'Pokračovat v lekci');
}
function showEx() {
  const s = LX.s, ex = s.q[s.i], body = $('#lxBody');
  s.phase = 'answer'; s.cur = ex; s.ctl = null; s.tries = 0;
  $('#lxFoot').className = 'lx-foot'; $('#lxFb').innerHTML = '';
  body.scrollTop = 0;
  fixType(ex, s.p);
  let ctl;
  try { ctl = RX[ex.t](ex, body, s) || {}; }
  catch (err) { console.error(err); ex.t = ex.it ? 'mc_t2c' : 'intro'; ctl = ex.it ? RX.mc_t2c(ex, body, s) : { auto: true }; }
  s.ctl = ctl;
  const btn = $('#lxBtn'), skip = $('#lxSkip');
  btn.hidden = !!ctl.self; btn.className = 'btn';
  btn.textContent = ctl.auto ? 'Pokračovat' : 'Zkontrolovat';
  skip.hidden = !ctl.skip; if (ctl.skip) skip.textContent = ctl.skip.label;
  refreshBtn(); updBar();
  if (ctl.focus) setTimeout(ctl.focus, 80);
  else if (ctl.auto) setTimeout(() => btn.focus({ preventScroll: true }), 30);
}
function refreshBtn() {
  const s = LX.s; if (!s || s.phase !== 'answer' || !s.ctl) return;
  $('#lxBtn').disabled = !(s.ctl.auto || (s.ctl.ready && s.ctl.ready()));
}
function updBar() {
  const s = LX.s, pct = Math.round(100 * s.i / s.q.length), bar = $('#lxBar');
  bar.style.width = pct + '%'; bar.parentElement.setAttribute('aria-valuenow', pct);
  $('#lxCombo').innerHTML = s.combo >= 3 ? `${ic('flame')}${s.combo}×` : '';
}
function onMain() {
  const s = LX.s; if (!s) return;
  if (s.phase === 'done') { closePlayer(); afterSession(); return; }
  if (s.phase === 'feedback' || (s.ctl && s.ctl.auto)) { next(); return; }
  if (!s.ctl || !s.ctl.ready || !s.ctl.ready()) return;
  grade(s.ctl.check());
}
function onSkip() {
  const s = LX.s; if (!s || !s.ctl || !s.ctl.skip || s.phase !== 'answer') return;
  if (LX.rec) { LX.rec.stop(); LX.rec = null; }
  s.ctl.skip.fn(); showEx();
}
function record(it, ok, warn) {
  const s = LX.s; if (!it) return;
  const r = s.res[it.id] || (s.res[it.id] = { it, n: 0, miss: 0, warn: 0, first: 0 });
  r.n++; if (!ok) r.miss++; else if (warn) r.warn++;
  if (!r.first) r.first = ok ? (warn ? 2 : 3) : 1;
}
function grade(r) {
  const s = LX.s, ex = s.cur;
  if (!s || s.phase !== 'answer') return;
  s.phase = 'feedback';
  for (const x of (r.items || [{ it: ex.it, ok: r.ok, warn: r.warn }])) record(x.it, x.ok, x.warn);
  if (r.ok) { s.ok++; s.combo++; s.best = Math.max(s.best, s.combo); SFX.play('ok'); if (typeof Fun !== 'undefined' && s.kind !== 'test') Fun.ok(); }
  else { s.bad++; s.combo = 0; SFX.play('bad'); requeue(ex); if (typeof Fun !== 'undefined' && s.kind !== 'test') Fun.bad(); }
  showFb(r);
  if (r.ok && ex.it && r.sayAfter !== false && ['mc_c2t', 'type_c2t', 'tiles_c2t', 'cloze'].includes(ex.t)) setTimeout(() => say(ex.it.disp, ex.it.lang), 150);
  updBar();
}
function requeue(ex) {
  const s = LX.s; if (s.kind === 'test' || !ex.it) return;
  const k = ex.it.id; s.req[k] = (s.req[k] || 0) + 1; if (s.req[k] > 2) return;
  const t = ex.t === 'speak' ? 'tiles_c2t' : ex.t === 'listen_mc' ? 'mc_t2c' : ex.t;
  s.q.push({ t, it: ex.it, again: true });
}
function showFb(r) {
  const s = LX.s, ex = s.cur, it = ex.it;
  $('#lxFoot').className = 'lx-foot ' + (r.ok ? 'ok' : 'bad');
  let h;
  if (r.ok) {
    h = `<h3>${mascot(r.warn ? 'wink' : 'happy', 46)}${esc(s.combo >= 5 && !r.warn ? 'Jsi v ráži!' : pick(OKS))}</h3>`;
    if (r.warn) h += `<p class="note">${esc(r.warn)}</p>`;
    if (r.show) h += `<p class="note">${esc(r.show)}</p>`;
  } else {
    h = `<h3>${mascot('oops', 46)}${r.warn ? 'Skoro!' : 'Ještě ne'}</h3>`;
    if (r.warn) h += `<p class="note">${esc(r.warn)}</p>`;
    if (r.correct) h += `<p class="ans"><b>Správně:</b> <span${it && r.correct === it.disp ? ` lang="${it.lang}"` : ''}>${esc(r.correct)}</span></p>`;
    if (it && it.note) h += `<p class="note">${esc(it.note)}</p>`;
  }
  const tools = [];
  if (!r.ok && it && r.correct === it.disp && TTS.can(it.lang)) tools.push(`<button class="link" data-say="${esc(it.disp)}" data-lang="${it.lang}">${ic('speaker')} Poslechnout</button>`);
  if (!r.ok && it && AI.on) tools.push(`<button class="link" id="fbWhy">${ic('spark')} Vysvětli mi to</button>`);
  if (!r.ok && it && r.user) tools.push(`<button class="link" id="fbMine">Moje odpověď je taky správně</button>`);
  if (tools.length) h += `<div class="tools">${tools.join('')}</div>`;
  h += `<div id="fbAI"></div>`;
  $('#lxFb').innerHTML = h;
  const b = $('#lxBtn');
  b.hidden = false; b.disabled = false; b.textContent = 'Pokračovat'; b.className = 'btn ' + (r.ok ? 'okb' : 'badb');
  $('#lxSkip').hidden = true;
  const why = $('#fbWhy'); if (why) why.onclick = () => explain(r, why);
  const mine = $('#fbMine'); if (mine) mine.onclick = () => override(r, mine);
  setTimeout(() => b.focus({ preventScroll: true }), 30);
}
async function explain(r, btn) {
  const s = LX.s, it = s.cur.it, p = s.p, L = LANGS[it.lang], box = $('#fbAI');
  btn.disabled = true;
  box.innerHTML = '<div class="ai">Přemýšlím…</div>';
  const out = $('.ai', box);
  const task = ['mc_t2c', 'listen_mc'].includes(s.cur.t) ? `Student měl poznat význam: „${it.disp}“ (= „${it.cz}“).` : `Úkol: přeložit „${it.cz}“ ${L.adv}. Správně je: „${it.disp}“.`;
  const prompt = `Jsi lektor ${L.gen} pro česky mluvícího studenta (${AGE_AI[p.age]}).\n${task}\n${r.user ? `Student odpověděl: „${r.user}“.\n` : ''}Vysvětli česky ve 2–3 krátkých větách, v čem je chyba a jaké pravidlo nebo pomůcku si zapamatovat. Bez úvodu a bez opakování zadání.${p.age === 'kid' ? ' Piš jednoduše pro dítě.' : ''}`;
  try {
    const res = await AI.text(prompt, { modelTier: 'quick', onText: ({ text }) => { out.textContent = text; } });
    out.textContent = res.text;
  } catch (e) { out.textContent = aiErr(e) || 'Zrušeno.'; btn.disabled = false; }
}
async function override(r, btn) {
  const s = LX.s, it = s.cur.it;
  if (AI.on) {
    btn.disabled = true; btn.textContent = 'Ověřuji…';
    const box = $('#fbAI');
    try {
      const v = await AI.json(`Posuď, zda je odpověď studenta správný a přirozený překlad.\nČesky: „${it.cz}“\nReferenční překlad (${LANGS[it.lang].adv}): „${it.ans.join(' / ')}“\nOdpověď studenta: „${r.user}“\nToleruj chybějící interpunkci a velká písmena. Neuznávej gramatické chyby (špatný člen, pád, tvar slovesa, slovosled) ani posun významu.\nOdpověz jen JSON: {"spravne": true nebo false, "vysvetleni": "jedna krátká věta česky"}`, { modelTier: 'quick' });
      if (!LX.s || LX.s.cur.it !== it) return;
      if (v && v.spravne === true) { accept(r); toast('Uznáno – tuhle odpověď si zapamatuju.'); }
      else { btn.remove(); box.innerHTML = '<div class="ai"></div>'; $('.ai', box).textContent = 'AI: ' + String((v && v.vysvetleni) || 'Odpověď není úplně správně.'); }
    } catch (e) { btn.disabled = false; btn.textContent = 'Moje odpověď je taky správně'; const m = aiErr(e); if (m) toast(m); }
    return;
  }
  accept(r);
}
function accept(r) {
  const s = LX.s, it = s.cur.it, rr = s.res[it.id];
  if (rr) { rr.miss = Math.max(0, rr.miss - 1); if (rr.first === 1 && rr.n === 1) rr.first = 3; }
  s.bad = Math.max(0, s.bad - 1); s.ok++;
  for (let i = s.q.length - 1; i > s.i; i--) if (s.q[i].again && s.q[i].it && s.q[i].it.id === it.id) { s.q.splice(i, 1); break; }
  if (s.req[it.id]) s.req[it.id]--;
  const alts = s.g.alt[it.id] || (s.g.alt[it.id] = []);
  if (r.user && !alts.includes(r.user) && alts.length < 12) alts.push(String(r.user).slice(0, 200));
  showFb({ ok: true, show: 'Tvoje odpověď se teď počítá jako správná.' });
  SFX.play('ok'); updBar();
}
function next() {
  const s = LX.s; TTS.stop();
  if (LX.rec) { LX.rec.stop(); LX.rec = null; }
  s.i++;
  if (s.i >= s.q.length) finish(); else showEx();
}
function finish() {
  const s = LX.s, p = s.p, g = s.g, lang = s.lang, now = Date.now();
  let reviewed = 0;
  const acc = s.ok / Math.max(1, s.ok + s.bad);
  const testPass = s.kind === 'test' && acc >= 0.8;
  for (const r of Object.values(s.res)) {
    const c = g.cards[r.it.id];
    if (s.kind === 'test' && !c) continue;
    const gr = c ? r.first : (r.miss === 0 ? (r.warn ? 2 : 3) : r.miss === 1 ? 2 : 1);
    g.cards[r.it.id] = FSRS.review(c, gr, now);
    if (c) reviewed++;
  }
  g.ans += s.ok + s.bad; g.ok += s.ok;
  const stars = acc >= 0.95 ? 3 : acc >= 0.8 ? 2 : 1;
  let unitDone = false;
  if (s.kind === 'lesson') {
    const k = s.unit.key + 'l' + s.li;
    g.done[k] = Math.max(g.done[k] || 0, stars);
    p.stats.lessons++; if (!s.bad) p.stats.perfect++;
    unitDone = s.unit.lessons.every((_, li) => g.done[s.unit.key + 'l' + li]);
  }
  if (testPass) {
    const units = COURSE[lang].units;
    for (let ui = 0; ui <= s.ui; ui++) units[ui].lessons.forEach((les, li) => {
      const k = units[ui].key + 'l' + li; if (!g.done[k]) g.done[k] = 1;
      for (const it of les) if (!g.cards[it.id]) g.cards[it.id] = [+(2.5 + Math.random() * 2).toFixed(3), 5, dayNum() + 1 + rnd(6), Math.round(now / 6e4), 1, 0];
    });
  }
  p.stats.reviews += reviewed;
  const h = new Date().getHours(); p.flags = p.flags || {}; if (h < 7) p.flags.early = 1; if (h >= 21) p.flags.night = 1;
  const before = todayXP(p);
  const xp = s.ok + (s.kind === 'test' ? 0 : 5) + (!s.bad && s.kind !== 'test' ? 5 : 0);
  const streakUp = addXP(p, xp);
  const fresh = checkAch(p);
  touch(g); touch(p);
  showDone({ xp, acc, stars, mins: (now - s.t0) / 6e4, streakUp, fresh, unitDone, testPass, goalHit: before < p.goal && todayXP(p) >= p.goal });
}
function showDone(r) {
  const s = LX.s, p = s.p;
  s.phase = 'done'; SFX.play('win');
  $('#lxBar').style.width = '100%'; $('#lxCombo').innerHTML = '';
  $('#lxFoot').className = 'lx-foot'; $('#lxFb').innerHTML = '';
  const title = s.kind === 'test' ? (r.testPass ? 'Test zvládnutý!' : 'Tentokrát to nevyšlo') : s.kind === 'lesson' ? (r.unitDone ? 'Stanice projetá!' : 'Lekce hotová!') : 'Opakování hotové!';
  const sub = s.kind === 'test' ? (r.testPass ? `Přeskakuješ až za stanici ${s.unit.station}.` : 'Na přeskočení je potřeba aspoň 80 %. Projeď si lekce a zkus to znovu.') : (s.title || '');
  const mm = Math.floor(r.mins), ss = Math.round((r.mins - mm) * 60) % 60, st = liveStreak(p);
  $('#lxBody').innerHTML = `<div class="done"><div class="done-hero">${mascot(s.kind === 'test' && !r.testPass ? 'oops' : 'cheer', 132, 'hop')}</div>
  ${s.kind === 'lesson' ? `<div class="bigstars" role="img" aria-label="${r.stars} ze 3 hvězd">${[1, 2, 3].map(i => ic('star', i <= r.stars ? '' : 'off')).join('')}</div>` : ''}
  <div class="ticket"><div class="t1">${esc(title)}</div><div class="t2">${esc(sub)}</div><div class="perf"></div>
  <div class="st"><div><b>+${r.xp}</b><span>XP</span></div><div><b>${Math.round(r.acc * 100)} %</b><span>přesnost</span></div><div><b>${mm}:${String(ss).padStart(2, '0')}</b><span>čas</span></div></div></div>
  ${r.streakUp ? `<p class="chip" style="color:#e8590c">${ic('flame')} Série: ${st} ${plural(st, 'den', 'dny', 'dní')}</p>` : ''}
  ${r.goalHit ? `<p class="chip">${ic('check')} Denní cíl splněný!</p>` : ''}
  ${r.fresh.length ? `<div style="width:100%"><h3 style="margin-bottom:12px">Nové razítko do pasu</h3><div class="stamps">${r.fresh.map(a => stampHTML(a, true)).join('')}</div></div>` : ''}
  </div>`;
  const b = $('#lxBtn'); b.hidden = false; b.disabled = false; b.className = 'btn'; b.textContent = 'Pokračovat';
  $('#lxSkip').hidden = true;
  if (s.kind !== 'test' || r.testPass) confetti();
  if (typeof Fun !== 'undefined' && s.kind !== 'test') setTimeout(() => Fun.big('round', s.bad === 0 ? 3 : 2), 300);
  setTimeout(() => b.focus({ preventScroll: true }), 30);
}

/* ---------- vykreslení jednotlivých cvičení ---------- */
const wordHTML = it => it.art ? `<span class="a-${it.art}">${it.art}</span> ${esc(it.bare)}` : esc(it.disp);
const spk = (text, lang, slow) => TTS.can(lang) ? `<button class="spk${slow ? ' slow' : ''}" data-say="${esc(text)}" data-lang="${lang}"${slow ? ' data-slow="1"' : ''} aria-label="${slow ? 'Přehrát pomalu' : 'Přehrát'}">${ic(slow ? 'slow' : 'speaker')}</button>` : '';
const listenHTML = it => `<div class="listen">${spk(it.disp, it.lang)}${spk(it.disp, it.lang, true)}</div>`;
const tag = ex => ex.again ? `<div class="ex-kind">${ic('review')} Oprava chyby</div>` : ex.review ? `<div class="ex-kind">${ic('review')} Opakování</div>` : ex.test ? `<div class="ex-kind">${ic('skip')} Test na přeskočení</div>` : '';
const optsHTML = (labels, lang) => `<div class="opts">${labels.map((h, i) => `<button class="opt" data-i="${i}" aria-pressed="false"${lang ? ` lang="${lang}"` : ''}><kbd>${i + 1}</kbd><span>${h}</span></button>`).join('')}</div>`;
function bindOpts(body, onSel) {
  const box = $('.opts', body);
  const sel = i => { $$('.opt', box).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); onSel(i); };
  box.addEventListener('click', e => { const b = e.target.closest('.opt'); if (b && !b.disabled && LX.s.phase === 'answer') { sel(+b.dataset.i); SFX.play('tap'); } });
  return i => { if (LX.s.phase === 'answer') sel(i); };
}
function markOpts(body, right, chosen) { $$('.opt', body).forEach((b, j) => { b.disabled = true; if (j === right) b.classList.add('right'); else if (j === chosen) b.classList.add('wrong'); }); }
const CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];
function charsHTML() { return `<div class="chars" aria-label="Německé znaky">${CHARS.map(c => `<button type="button" data-ch="${c}" aria-label="Vložit ${c}">${c}</button>`).join('')}</div>`; }
function bindChars(root, ta) {
  const box = $('.chars', root); if (!box) return;
  box.addEventListener('pointerdown', e => { if (e.target.closest('[data-ch]')) e.preventDefault(); });
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-ch]'); if (!b || ta.disabled) return;
    const ch = b.dataset.ch, st = ta.selectionStart == null ? ta.value.length : ta.selectionStart, en = ta.selectionEnd == null ? st : ta.selectionEnd;
    ta.value = ta.value.slice(0, st) + ch + ta.value.slice(en);
    ta.selectionStart = ta.selectionEnd = st + ch.length;
    ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
function mcT2C(ex, body, listen) {
  const it = ex.it, opts = shuffle([it].concat(distract(it, it.k === 'w' ? 3 : 2)));
  const prompt = listen ? listenHTML(it) : `<div class="prompt" lang="${it.lang}">${spk(it.disp, it.lang)}<div class="t">${wordHTML(it)}</div></div>`;
  body.innerHTML = tag(ex) + `<h2 class="ex-q">${listen ? 'Co slyšíš? Vyber význam' : 'Co to znamená?'}</h2>` + prompt + optsHTML(opts.map(o => esc(o.cz)));
  say(it.disp, it.lang);
  let sel = -1;
  const choose = bindOpts(body, i => { sel = i; });
  return {
    ready: () => sel >= 0, key: i => { if (i < opts.length) choose(i); },
    check: () => { const right = opts.indexOf(it); markOpts(body, right, sel); return { ok: sel === right, correct: it.cz }; },
    skip: listen ? { label: 'Teď nemůžu poslouchat', fn: () => { LX.noListen = true; } } : null
  };
}
function tiles(ex, body, listen) {
  const it = ex.it, lang = it.lang, words = tok(it.disp);
  const extra = tileExtras(it, words, Math.min(5, Math.max(2, Math.ceil(words.length / 2))));
  const tl = shuffle(words.concat(extra)).map((w, i) => ({ w, i }));
  body.innerHTML = tag(ex) + `<h2 class="ex-q">${listen ? 'Poskládej, co slyšíš' : 'Přelož větu'}</h2>` + (listen ? listenHTML(it) : `<div class="prompt"><div class="t">${esc(it.cz)}</div></div>`) +
    `<div class="tiles-ans" id="tAns" aria-label="Tvoje odpověď" lang="${lang}"></div><div class="tiles-bank" id="tBank" lang="${lang}">${tl.map(t => `<button class="tile" data-i="${t.i}">${esc(t.w)}</button>`).join('')}</div>`;
  if (listen) say(it.disp, lang);
  const ans = [], ansEl = $('#tAns', body), bank = $('#tBank', body);
  const draw = () => { ansEl.innerHTML = ans.map((t, k) => `<button class="tile" data-k="${k}">${esc(t.w)}</button>`).join(''); };
  bank.addEventListener('click', e => {
    const b = e.target.closest('.tile'); if (!b || b.classList.contains('used') || LX.s.phase !== 'answer') return;
    b.classList.add('used'); b.setAttribute('aria-disabled', 'true'); ans.push(tl[+b.dataset.i]); draw(); SFX.play('tap');
  });
  ansEl.addEventListener('click', e => {
    const b = e.target.closest('.tile'); if (!b || LX.s.phase !== 'answer') return;
    const t = ans.splice(+b.dataset.k, 1)[0], bb = $(`.tile[data-i="${t.i}"]`, bank);
    bb.classList.remove('used'); bb.removeAttribute('aria-disabled'); draw();
  });
  return {
    ready: () => ans.length > 0,
    check: () => { const user = ans.map(t => t.w).join(' '), r = checkAnswer(user, it, LX.s.g.alt[it.id]); return { ok: !!(r.ok && r.exact), correct: it.disp, user }; },
    skip: listen ? { label: 'Teď nemůžu poslouchat', fn: () => { LX.noListen = true; } } : null
  };
}
function typed(ex, body, listen) {
  const it = ex.it, lang = it.lang, one = it.k === 'w', L = LANGS[lang];
  body.innerHTML = tag(ex) + `<h2 class="ex-q">${listen ? 'Napiš, co slyšíš' : 'Napiš ' + L.adv}</h2>` + (listen ? listenHTML(it) : `<div class="prompt"><div class="t">${esc(it.cz)}</div></div>`) +
    `<textarea class="typed${one ? ' one' : ''}" id="tIn" rows="${one ? 1 : 3}" lang="${lang}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Tvoje odpověď" placeholder="${listen ? 'Napiš, co slyšíš…' : 'Napiš ' + L.adv + '…'}"></textarea>` + (lang === 'de' ? charsHTML() : '');
  if (listen) say(it.disp, lang);
  const ta = $('#tIn', body);
  bindChars(body, ta);
  return {
    ready: () => ta.value.trim().length > 0,
    focus: () => { try { ta.focus({ preventScroll: true }); } catch (e) { /* nic */ } },
    check: () => {
      const v = ta.value.trim(), r = checkAnswer(v, it, LX.s.g.alt[it.id]);
      ta.disabled = true;
      return { ok: r.ok, warn: r.warn, correct: r.ok ? null : (r.match || it.disp), show: r.ok && !r.warn && norm(it.disp, lang) !== norm(v, lang) ? 'Jiná možnost: ' + it.disp : null, user: v };
    },
    skip: listen ? { label: 'Teď nemůžu poslouchat', fn: () => { LX.noListen = true; } } : null
  };
}
const RX = {
  intro(ex, body) {
    const it = ex.it;
    body.innerHTML = `<div class="intro"><span class="newtag">${ic('star')} Nové slovo</span>
    <div class="word" lang="${it.lang}">${spk(it.disp, it.lang)}<span>${wordHTML(it)}</span></div>
    <div class="cz">${esc(it.cz)}</div>
    ${it.ans.length > 1 ? `<div class="note">Také: <span lang="${it.lang}">${esc(it.ans.slice(1).join(', '))}</span></div>` : ''}
    ${it.note ? `<div class="note">${esc(it.note)}</div>` : ''}
    ${it.art ? `<div class="note"><span class="a-${it.art}">${it.art}</span> = ${{ der: 'mužský rod', die: it.cz.match(/^(děti|boty|hory|peníze|kalhoty)$/) ? 'množné číslo' : 'ženský rod', das: 'střední rod' }[it.art]}</div>` : ''}</div>`;
    say(it.disp, it.lang);
    return { auto: true };
  },
  mc_t2c: (ex, body) => mcT2C(ex, body, false),
  listen_mc: (ex, body) => mcT2C(ex, body, true),
  mc_c2t(ex, body) {
    const it = ex.it, opts = shuffle([it].concat(distract(it, it.k === 'w' ? 3 : 2)));
    body.innerHTML = tag(ex) + `<h2 class="ex-q">Jak se to řekne ${LANGS[it.lang].adv}?</h2><div class="prompt"><div class="t">${esc(it.cz)}</div></div>` + optsHTML(opts.map(wordHTML), it.lang);
    let sel = -1;
    const choose = bindOpts(body, i => { sel = i; say(opts[i].disp, it.lang); });
    return { ready: () => sel >= 0, key: i => { if (i < opts.length) choose(i); }, check: () => { const right = opts.indexOf(it); markOpts(body, right, sel); return { ok: sel === right, correct: it.disp }; } };
  },
  tiles_c2t: (ex, body) => tiles(ex, body, false),
  tiles_listen: (ex, body) => tiles(ex, body, true),
  type_c2t: (ex, body) => typed(ex, body, false),
  type_listen: (ex, body) => typed(ex, body, true),
  match(ex, body) {
    const set = ex.set, lang = set[0].lang, A = shuffle(set), B = shuffle(set), miss = {};
    body.innerHTML = `<h2 class="ex-q">Spoj dvojice</h2><div class="match"><div class="col" lang="${lang}">${A.map(it => `<button class="opt" data-id="${it.id}" data-s="t" aria-pressed="false">${wordHTML(it)}</button>`).join('')}</div><div class="col">${B.map(it => `<button class="opt" data-id="${it.id}" data-s="c" aria-pressed="false">${esc(it.cz)}</button>`).join('')}</div></div>`;
    let a = null, b = null, left = set.length;
    const clear = () => { [a, b].forEach(x => x && x.setAttribute('aria-pressed', 'false')); a = b = null; };
    const done = () => { if (LX.s.phase === 'answer') grade({ ok: true, items: set.map(it => ({ it, ok: !miss[it.id] })), show: Object.keys(miss).length ? 'Pár přehmatů, ale dvojice máš.' : null, sayAfter: false }); };
    $('.match', body).addEventListener('click', e => {
      const el = e.target.closest('.opt'); if (!el || el.disabled || LX.s.phase !== 'answer') return;
      if (el.dataset.s === 't') { if (a) a.setAttribute('aria-pressed', 'false'); a = el; const it = set.find(x => x.id === el.dataset.id); if (it) say(it.disp, it.lang); }
      else { if (b) b.setAttribute('aria-pressed', 'false'); b = el; }
      el.setAttribute('aria-pressed', 'true');
      if (!a || !b) return;
      if (a.dataset.id === b.dataset.id) {
        a.classList.add('gone'); b.classList.add('gone'); a.disabled = b.disabled = true; SFX.play('tap'); clear();
        if (--left === 0) setTimeout(done, 280);
      } else {
        miss[a.dataset.id] = 1; miss[b.dataset.id] = 1; SFX.play('bad');
        const x = a, y = b; x.classList.add('shake'); y.classList.add('shake');
        setTimeout(() => { x.classList.remove('shake'); y.classList.remove('shake'); }, 320); clear();
      }
    });
    return { self: true };
  },
  article(ex, body) {
    const it = ex.it, arts = ['der', 'die', 'das'];
    body.innerHTML = tag(ex) + `<h2 class="ex-q">der, die, nebo das?</h2><div class="art-q" lang="de"><span class="blank" id="aBlank"></span>${esc(it.bare)}</div><div class="art-cz">${esc(it.cz)}</div><div class="opts art-opts">${arts.map((x, i) => `<button class="opt" data-i="${i}" aria-pressed="false"><span class="a-${x}">${x}</span></button>`).join('')}</div>`;
    let sel = -1;
    const choose = bindOpts(body, i => { sel = i; });
    return {
      ready: () => sel >= 0, key: i => { if (i < 3) choose(i); },
      check: () => { const right = arts.indexOf(it.art); markOpts(body, right, sel); const bl = $('#aBlank', body); bl.className = 'a-' + it.art; bl.textContent = it.art + ' '; say(it.disp, 'de'); return { ok: sel === right, correct: it.disp, sayAfter: false }; }
    };
  },
  cloze(ex, body) {
    const it = ex.it, lang = it.lang, raw = it.disp.split(' ');
    const cores = raw.map(w => w.replace(/^[„“"‚'(«¿¡]+|[.,!?;:“”"»)…]+$/g, ''));
    const idxs = cores.map((c, i) => i).filter(i => cores[i].length >= 2);
    const pref = idxs.filter(i => cores[i].length >= 3 && !/^(the|a|an)$/i.test(cores[i]));
    const bi = pick(pref.length ? pref : idxs), word = cores[bi];
    const cap = /^[A-ZÄÖÜ]/.test(word);
    const extra = shuffle(tileExtras(it, cores, 8).filter(w => w.toLowerCase() !== word.toLowerCase())).sort((x, y) => (/^[A-ZÄÖÜ]/.test(y) === cap) - (/^[A-ZÄÖÜ]/.test(x) === cap)).slice(0, 2);
    const opts = shuffle([word].concat(extra));
    const sentence = raw.map((w, i) => { if (i !== bi) return esc(w); const k = w.indexOf(word); return esc(w.slice(0, k)) + '<span class="gap" id="cGap">?</span>' + esc(w.slice(k + word.length)); }).join(' ');
    body.innerHTML = tag(ex) + `<h2 class="ex-q">Doplň chybějící slovo</h2><p class="cz-hint">${esc(it.cz)}</p><p class="cloze" lang="${lang}">${sentence}</p>` + optsHTML(opts.map(esc), lang);
    let sel = -1;
    const choose = bindOpts(body, i => { sel = i; $('#cGap', body).textContent = opts[i]; });
    return {
      ready: () => sel >= 0, key: i => { if (i < opts.length) choose(i); },
      check: () => { const right = opts.indexOf(word); markOpts(body, right, sel); $('#cGap', body).textContent = word; return { ok: opts[sel] === word, correct: it.disp }; }
    };
  },
  speak(ex, body) {
    const it = ex.it, lang = it.lang, live = Recog.available();
    body.innerHTML = tag(ex) + `<h2 class="ex-q">Řekni nahlas</h2><div class="prompt" lang="${lang}">${spk(it.disp, lang)}<div class="t">${esc(it.disp)}</div></div><p class="cz-hint">${esc(it.cz)}</p>` +
      (live ? `<div class="speak-box"><button class="mic" id="sMic" aria-label="Začít mluvit">${ic('mic')}</button><div class="heard" id="sHeard" aria-live="polite">Klepni na mikrofon a přečti to nahlas.</div></div>`
        : `<div class="speak-box"><p class="mut">Poslechni si to, nahlas zopakuj a pak řekni, jak ti to šlo.</p><div class="row wrap" style="justify-content:center"><button class="btn ghost" id="sNo">Ještě to nejde</button><button class="btn" id="sYes">${ic('check')} Řekl(a) jsem to</button></div></div>`);
    say(it.disp, lang);
    const fin = (ok, warn) => { if (LX.s && LX.s.phase === 'answer') grade({ ok, correct: it.disp, warn, sayAfter: false }); };
    if (live) {
      const mic = $('#sMic', body), heard = $('#sHeard', body);
      mic.addEventListener('click', () => {
        if (LX.rec) { LX.rec.stop(); return; }
        TTS.stop();
        mic.classList.add('on'); mic.setAttribute('aria-label', 'Zastavit'); heard.textContent = 'Poslouchám…';
        LX.rec = Recog.start(lang, ev => {
          if (ev.partial != null) heard.textContent = ev.partial || 'Poslouchám…';
          if (!ev.end) return;
          LX.rec = null; mic.classList.remove('on'); mic.setAttribute('aria-label', 'Začít mluvit');
          if (!ev.text) {
            heard.textContent = ev.error === 'no-speech' || !ev.error ? 'Nic jsem neslyšel – zkus to znovu.' : 'Mikrofon teď nejde. Zkus to znovu, nebo cvičení přeskoč.';
            if (!Recog.available()) setTimeout(() => { if (LX.s && LX.s.cur === ex && LX.s.phase === 'answer') showEx(); }, 1400);
            return;
          }
          const sc = speechScore(ev.text, it.disp, lang);
          heard.textContent = '„' + ev.text + '“';
          if (sc >= 0.75) fin(true, sc < 0.95 ? 'Skoro přesně – poslechni si to ještě jednou.' : null);
          else { LX.s.tries = (LX.s.tries || 0) + 1; heard.textContent = `Slyšel jsem: „${ev.text}“. Zkus to znovu.`; if (LX.s.tries >= 3) fin(false); }
        });
      });
    } else {
      $('#sYes', body).onclick = () => fin(true);
      $('#sNo', body).onclick = () => fin(true, 'Nevadí – poslouchej a opakuj, příště to půjde líp.');
    }
    return { self: true, skip: { label: 'Teď nemůžu mluvit', fn: () => { LX.noSpeak = true; } } };
  }
};
