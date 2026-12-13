'use strict';
/* ---------- Rodinný expres – denní rozvrh, body a odměny (v Úkolech) ----------
   Rozvrh: položky s časem pro jednoho člena nebo pro víc (společné), dny v týdnu (jiné o víkendu), odškrtávání, Teď / Další,
   připomínka do telefonu v daný čas. „Učení“ se odškrtne samo podle opravdového času učení (Tm), „Sbalit tašku“ ukáže
   předměty na příští školní den (Skola.bagFor), domluvené učení ze Školy se ukáže v dni samo.
   Body ⭐: úkoly po pochvale (jako dřív), položky rozvrhu, učení (1 ⭐ za 10 minut, nejvýš 5 za den), ručně přidané nebo ubrané.
   Odměny nastaví rodiče; člen si o odměnu řekne, rodič schválí (body se odečtou, zamítnutím se vrátí).
   Data v rodinných datech (S.custom): dr = položka rozvrhu, rwd = odměna, rwr = žádost o odměnu, bdx = ruční body,
   bd-<pid> = body za učení po dnech (zapsané, ať nezmizí, až se staré záznamy času učení promažou).
   Kdo má rozvrh, ten ho neupravuje a odměny neschvaluje – to dělají ostatní se „Zadávat úkoly“ (rodiče). */
const Rz = (() => {
  const START = '2026-12-13';
  const LEARN_PER = 10, LEARN_MAX = 5, PTS = [0, 1, 2, 3, 5];
  const pad = n => String(n).padStart(2, '0');
  const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const today = () => dk(Date.now());
  const addD = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dk(d); };
  const wd = k => (new Date(k + 'T12:00:00').getDay() + 6) % 7 + 1; /* 1 = pondělí … 7 = neděle */
  const WD = ['', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
  const hmNow = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const hhmm = s => String(s || '').replace(/^0(\d):/, '$1:');
  const prof = pid => { const x = S.profiles[pid]; return x && !x.deleted ? x : null; };
  const nm = pid => (prof(pid) ? prof(pid).name : '?');
  const names = ids => ids.filter(prof).map(nm).join(', ');
  /* „společně s Dominikem a Maxem“ */
  const withNames = ids => { const L = ids.filter(prof).map(nm); if (!L.length) return ''; const first = sSe(L[0]), rest = L.slice(1).map(n => sklon(n, 7)); return [first, ...rest].join(', ').replace(/, ([^,]*)$/, ' a $1'); };
  const minsOf = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : 0; };
  const put = o => { S.custom[o.id] = o; touch(o); };
  const daysTxt = s => { s = String(s || ''); if (s === '1234567' || !s) return 'každý den'; if (s === '12345') return 'Po–Pá'; if (s === '67') return 'So–Ne'; if (s === '71234' || s === '12347') return 'Ne–Čt večer'; return [...s].sort().map(n => WD[+n]).join(', '); };

  /* ---------- rozvrh ---------- */
  const items = () => Object.values(S.custom).filter(c => c && c.t === 'dr' && !c.deleted);
  const has = pid => items().some(i => (i.who || []).includes(pid));
  const runs = (i, day) => String(i.days || '1234567').includes(String(wd(day)));
  const dayItems = (pid, day) => items().filter(i => (i.who || []).includes(pid) && runs(i, day)).sort((a, b) => (a.tm || '').localeCompare(b.tm || '') || (a.title || '').localeCompare(b.title || '', 'cs'));
  const mk = (m, pid, day) => ((m || {})[pid] || {})[day] || 0;
  function learnSec(pid, day) { if (typeof Tm === 'undefined') return 0; const D = Tm.days(pid)[day]; return D ? Object.values(D).reduce((a, b) => a + b, 0) : 0; }
  const bagOf = pid => (typeof Skola !== 'undefined' && Skola.bagFor ? Skola.bagFor(pid) : null);
  /* hotovo: 'y' odškrtnuto, 'auto' učení splněné podle času, 'skip' zítra není škola (taška), '' ne */
  function state(i, pid, day) {
    const a = mk(i.st, pid, day), u = mk(i.un, pid, day);
    if (a && a > u) return 'y';
    if (i.k === 'learn' && learnSec(pid, day) >= (i.min || 15) * 60) return 'auto';
    if (i.k === 'bag' && day === today() && typeof Skola !== 'undefined' && Skola.kids().some(k => k.id === pid)) { const b = bagOf(pid); if (!b || b.d !== addD(day, 1)) return 'skip'; }
    return '';
  }
  const isDone = s => s === 'y' || s === 'auto';
  /* teď: poslední položka, která už začala; další: první, která teprve přijde */
  function dayRows(pid, day) {
    const its = dayItems(pid, day), t = day === today() ? hmNow() : day < today() ? '99:99' : '00:00';
    let cur = -1; its.forEach((i, n) => { if ((i.tm || '') <= t) cur = n; });
    const sts = its.map(i => state(i, pid, day)), nx = sts.findIndex((s, n) => n > cur && !isDone(s) && s !== 'skip');
    return its.map((i, n) => { const s = sts[n]; return { i, s, pos: isDone(s) ? 'done' : s === 'skip' ? 'skip' : n === cur ? 'now' : n < cur ? 'late' : n === nx ? 'next' : 'later' }; });
  }
  function tick(i, pid, day, on) {
    const t = Date.now();
    if (on) i.st = Object.assign({}, i.st, { [pid]: Object.assign({}, (i.st || {})[pid], { [day]: t }) });
    else i.un = Object.assign({}, i.un, { [pid]: Object.assign({}, (i.un || {})[pid], { [day]: t }) });
    put(i);
    if (on && i.rem) unnote(`dr:${i.id}:${pid}:${day.replace(/-/g, '')}`);
  }

  /* ---------- body ---------- */
  const ledger = pid => { const L = S.custom['bd-' + pid]; return L && !L.deleted ? L : null; };
  const learnPts = (pid, day) => Math.max(Math.min(LEARN_MAX, Math.floor(learnSec(pid, day) / 60 / LEARN_PER)), ((ledger(pid) || {}).lp || {})[day] || 0);
  function earned(pid, from) {
    let n = 0; const f0 = from > START ? from : START, t0 = today();
    for (const t of Object.values(S.custom)) {
      if (!t) continue;
      if (t.t === 'uk' && t.for === pid && t.pts && typeof Uk !== 'undefined') for (const e of Object.values(t.st || {})) { if (Uk._.stat(e) === 'ok' && (!from || dk(e.ok || 0) >= from)) n += t.pts; }
      if (t.t === 'dr' && (t.pts || 0) > 0) {
        for (const d of Object.keys((t.st || {})[pid] || {})) if (d >= f0 && d <= t0 && state(t, pid, d) === 'y') n += t.pts;
        if (!t.deleted && t.k === 'learn' && (t.who || []).includes(pid) && runs(t, t0) && t0 >= f0 && state(t, pid, t0) === 'auto' && !mk(t.st, pid, t0)) n += t.pts;
      }
      if (t.t === 'bdx' && !t.deleted && t.for === pid && (!from || dk(t.at || 0) >= from)) n += t.n || 0;
    }
    const lp = Object.assign({}, (ledger(pid) || {}).lp || {}); lp[t0] = learnPts(pid, t0);
    for (const [d, v] of Object.entries(lp)) if (d >= f0) n += v || 0;
    return n;
  }
  const reqs = () => Object.values(S.custom).filter(c => c && c.t === 'rwr' && !c.deleted).sort((a, b) => (b.at || 0) - (a.at || 0));
  const spent = pid => reqs().filter(r => r.for === pid && r.st !== 'no').reduce((a, r) => a + (r.cost || 0), 0);
  const balance = pid => earned(pid, '') - spent(pid);
  const weekFrom = () => addD(today(), -((new Date().getDay() + 6) % 7));
  const weekPts = pid => earned(pid, weekFrom());
  /* body za učení a automaticky splněné učení zapsat do rodinných dat (z posledních 3 dnů) – jednou za čas na zařízení */
  function sweep() {
    if (lsGet('jx1:rzsweep') === today() + ':' + new Date().getHours()) return;
    lsSet('jx1:rzsweep', today() + ':' + new Date().getHours());
    const ppl = new Set([...items().flatMap(i => i.who || []), ...profilesList().filter(x => x.age !== 'adult').map(x => x.id)]);
    for (const pid of ppl) {
      if (!prof(pid)) continue;
      for (let k = 0; k < 3; k++) {
        const d = addD(today(), -k); if (d < START) continue;
        const v = Math.min(LEARN_MAX, Math.floor(learnSec(pid, d) / 60 / LEARN_PER));
        if (v > (((ledger(pid) || {}).lp || {})[d] || 0)) { const L = ledger(pid) || { id: 'bd-' + pid, t: 'bd', lang: 'task', for: pid, lp: {}, createdAt: Date.now() }; L.lp = Object.assign({}, L.lp, { [d]: v }); put(L); }
        for (const i of items()) if (i.k === 'learn' && (i.who || []).includes(pid) && runs(i, d) && !mk(i.st, pid, d) && learnSec(pid, d) >= (i.min || 15) * 60) tick(i, pid, d, true);
      }
    }
  }

  /* ---------- kdo spravuje: rodiče (Zadávat úkoly), ne ten, kdo má sám rozvrh ---------- */
  const manager = x => !!x && !x.deleted && Acct.can('ukolyZadat', x) && !has(x.id);
  const canManage = p => !!p && (Acct.isAdmin() || manager(p));
  const managers = except => profilesList().filter(x => x.id !== except && (manager(x) || (Acct.acctOf(x.id) || {}).role === 'admin'));

  /* ---------- upozornění přes rodinný server ---------- */
  const nid = s => String(s).toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 80);
  async function note(id, to, title, body, at) {
    if (!Sync.linked || !to || navigator.onLine === false) return false;
    const t = Math.max(at || Date.now(), Date.now());
    try { return await Sync.rpc('expres_fam_note', { p_code: Sync.code, p_id: nid(id), p_to: to, p_kind: 'task', p_title: String(title).slice(0, 90), p_body: String(body || '').slice(0, 240), p_url: './?ukoly', p_at: new Date(t).toISOString() }); }
    catch (e) { return false; }
  }
  async function unnote(id) { if (!Sync.linked || navigator.onLine === false) return; try { await Sync.rpc('expres_fam_note_del', { p_code: Sync.code, p_id: nid(id) }); } catch (e) { /* nic */ } }
  const remBody = (i, pid) => {
    if (i.k === 'bag') { const b = bagOf(pid); return b ? `Na ${b.label}: ${b.subs.join(', ')}${b.pack.length ? '. Nezapomeň: ' + b.pack.join(', ') : ''}.` : 'Připrav si věci na zítra.'; }
    if (i.k === 'learn') return `${i.min || 15} minut učení – klepni a začni.`;
    return i.note || 'Teď je na řadě.';
  };
  /* připomínky na dnešek a zítřek: v čas položky; když je hotovo, zruší se */
  function plan(i, extraWho) {
    const who = new Set([...(i.deleted ? [] : i.who || []), ...(extraWho || [])]);
    for (let k = 0; k < 2; k++) {
      const d = addD(today(), k), at = new Date(`${d}T${i.tm || '08:00'}:00`).getTime();
      for (const pid of who) {
        const id = `dr:${i.id}:${pid}:${d.replace(/-/g, '')}`;
        const want = !i.deleted && i.rem && (i.who || []).includes(pid) && runs(i, d) && at > Date.now() + 60e3 && !isDone(state(i, pid, d)) && state(i, pid, d) !== 'skip';
        if (want) note(id, pid, `${i.emo || '🗓️'} ${i.title}`, remBody(i, pid), at); else unnote(id);
      }
    }
  }
  function topUp() {
    if (!Sync.linked || navigator.onLine === false) return;
    const sig = today() + ':' + items().filter(i => i.rem).map(i => i.id + i.updatedAt).join(',');
    if (lsGet('jx1:rzplan') === sig) return;
    lsSet('jx1:rzplan', sig);
    for (const i of items()) if (i.rem) plan(i);
  }

  /* ---------- zobrazení dne ---------- */
  function subOf(r, pid, day) {
    const i = r.i, bits = [];
    if (i.k === 'learn') { const m = Math.floor(learnSec(pid, day) / 60); bits.push(isDone(r.s) ? `splněno – ${m} min učení` : `${m} z ${i.min || 15} min učení`); }
    if (i.k === 'bag') { if (r.s === 'skip') bits.push('zítra není škola'); else { const b = bagOf(pid); if (b) bits.push(`na ${b.label}: ${b.subs.join(', ')}`, b.pack.length ? 'nezapomeň: ' + b.pack.join(', ') : '', b.tests.length ? '📝 písemka: ' + b.tests.join(', ') : ''); } }
    const oth = (i.who || []).filter(x => x !== pid && prof(x)); if (oth.length) bits.push('společně ' + withNames(oth));
    if (i.note && i.k !== 'learn') bits.push(i.note);
    if (i.pts) bits.push(`⭐ ${i.pts}`);
    return bits.filter(Boolean).join(' · ');
  }
  const POS = { now: 'Teď', next: 'Další', late: 'Nestihl(a)?' };
  function rowHTML(r, pid, day, mine) {
    const i = r.i, done = isDone(r.s), can = mine || canManage(CUR());
    const btn = i.k === 'learn' && !done && day === today() && mine ? `<button class="btn sm" data-act="rzLearn" data-pid="${esc(pid)}">Začít</button>`
      : r.s === 'skip' || r.s === 'auto' ? '' : can ? `<button class="rzck" data-act="rzTick" data-id="${esc(i.id)}" data-pid="${esc(pid)}" data-d="${day}" aria-pressed="${done}" aria-label="${done ? 'Zrušit hotovo' : 'Hotovo'}: ${esc(i.title)}">${ic('check')}</button>` : '';
    const d0 = new Date(), ago = d0.getHours() * 60 + d0.getMinutes() - minsOf(i.tm), lab = r.pos === 'late' ? (ago <= 120 ? POS.late : '') : POS[r.pos];
    return `<div class="rzi rz-${r.pos}"><span class="rztm">${esc(hhmm(i.tm))}</span><span class="rzemo" aria-hidden="true">${esc(i.emo || '🗓️')}</span><div class="grow"><b>${esc(i.title)}</b>${lab && day === today() ? ` <span class="rzpos">${lab}</span>` : ''}${subOf(r, pid, day) ? `<span class="small mut">${esc(subOf(r, pid, day))}</span>` : ''}</div>${btn}</div>`;
  }
  function plansRows(pid, day) {
    if (typeof Skola === 'undefined' || !Skola.plansOn) return [];
    return Skola.plansOn(pid, day).map(o => { const d = new Date(o.at), e = new Date(o.at + o.dur * 6e4); return { tm: `${pad(d.getHours())}:${pad(d.getMinutes())}`, html: `<div class="rzi rz-plan"><span class="rztm">${d.getHours()}:${pad(d.getMinutes())}</span><span class="rzemo" aria-hidden="true">📚</span><div class="grow"><b>Učení${o.s ? ' – ' + esc(o.s) : ''}</b><span class="small mut">${esc(sSe(nm(o.with)))} do ${e.getHours()}:${pad(e.getMinutes())}${o.ok ? ' · domluveno' : ' · čeká na potvrzení'}</span></div><button class="pill" data-act="rzLearn" data-pid="${esc(pid)}">Škola</button></div>` }; });
  }
  /* dnešek: co už bylo (víc než 2 položky) se schová do jednoho řádku, ať je nahoře „Teď“ */
  function listHTML(pid, day, mine) {
    const R = dayRows(pid, day), rows = R.map(r => ({ tm: r.i.tm || '', pos: r.pos, done: isDone(r.s), html: rowHTML(r, pid, day, mine) })).concat(plansRows(pid, day).map(x => Object.assign(x, { pos: 'plan' }))).sort((a, b) => a.tm.localeCompare(b.tm));
    if (!rows.length) return '<p class="small mut" style="margin-top:6px">Dnes v rozvrhu nic není.</p>';
    let cut = 0;
    if (day === today()) { const t = hmNow(), k = rows.findIndex(x => x.pos === 'now'); cut = k >= 0 ? k : rows.findIndex(x => x.tm > t); if (cut < 0) cut = rows.length; }
    const past = rows.slice(0, cut), rest = rows.slice(cut);
    if (past.length < 3) return `<div class="rzlist">${rows.map(x => x.html).join('')}</div>`;
    const dn = past.filter(x => x.done).length;
    return `<details class="rzpast"><summary>Dřív dnes: ✓ ${dn} z ${past.filter(x => x.pos !== 'plan' && x.pos !== 'skip').length}</summary><div class="rzlist">${past.map(x => x.html).join('')}</div></details><div class="rzlist">${rest.map(x => x.html).join('')}</div>`;
  }
  const ptsChip = pid => `<button class="rzpts" data-act="rzRewards" data-pid="${esc(pid)}" aria-label="Body a odměny: ${balance(pid)} bodů">⭐ ${balance(pid)}</button>`;
  /* Úkoly: „Můj den“ pro toho, kdo má rozvrh */
  function dayHTML(p) {
    if (!p || !has(p.id)) return '';
    setTimeout(() => { sweep(); topUp(); }, 400);
    const t0 = today(), rows = dayRows(p.id, t0), dn = rows.filter(r => isDone(r.s)).length, cnt = rows.filter(r => r.s !== 'skip').length, lm = Math.floor(learnSec(p.id, t0) / 60);
    return `<section class="sec rzday"><div class="row rzh"><h2 class="grow">🗓️ Můj den <span class="hubsub">${dn} z ${cnt}</span></h2>${ptsChip(p.id)}<button class="pill" data-act="rzRewards" data-pid="${esc(p.id)}">🎁 Odměny</button></div>
      ${listHTML(p.id, t0, true)}
      <p class="small mut" style="margin-top:8px">+${weekPts(p.id)} ⭐ tento týden · učení dnes ${lm} min = ⭐ ${learnPts(p.id, t0)} (1 ⭐ za ${LEARN_PER} min, nejvýš ${LEARN_MAX} za den)</p></section>`;
  }
  /* Úkoly – rodiče: řádek u každého člena s rozvrhem */
  function kidLine(x) {
    if (!has(x.id)) return '';
    const rows = dayRows(x.id, today()), dn = rows.filter(r => isDone(r.s)).length, cnt = rows.filter(r => r.s !== 'skip').length, now = rows.find(r => r.pos === 'now') || rows.find(r => r.pos === 'next');
    return `<div class="rzkid"><button class="link" data-act="rzDay" data-pid="${esc(x.id)}">🗓️ Rozvrh dnes: ${dn} z ${cnt}${now ? ` · ${now.pos === 'now' ? 'teď' : 'další'}: ${esc(now.i.title)}` : dn >= cnt && cnt ? ' · vše hotovo ✓' : ''}</button></div>`;
  }
  /* Úkoly – rodiče: nástroje a žádosti o odměny */
  function toolsHTML(p) {
    if (!canManage(p)) return '';
    setTimeout(() => { sweep(); topUp(); }, 400);
    const pend = reqs().filter(r => r.st === 'wait' && prof(r.for));
    return `<div class="row wrap rztools"><button class="btn ghost" data-act="rzEditor">🗓️ Denní rozvrh</button><button class="btn ghost" data-act="rzRewards">🎁 Body a odměny${pend.length ? ` (${pend.length})` : ''}</button></div>
      ${pend.length ? `<section class="sec"><h2>🎁 Žádosti o odměnu</h2><div class="rzlist">${pend.map(r => reqRow(r, true)).join('')}</div></section>` : ''}`;
  }
  function reqRow(r, mgr) {
    const st = r.st === 'ok' ? '✓ schváleno' : r.st === 'no' ? 'zamítnuto – body vráceny' : 'čeká na schválení';
    return `<div class="rzi rzreq rq-${r.st}"><span class="rzemo" aria-hidden="true">${esc(r.emo || '🎁')}</span><div class="grow"><b>${mgr ? esc(nm(r.for)) + ': ' : ''}${esc(r.title)}</b><span class="small mut">⭐ ${r.cost} · ${esc(st)} · ${esc(new Date(r.at).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' }))}</span></div>
      ${mgr && r.st === 'wait' ? `<button class="btn sm" data-act="rzApprove" data-id="${esc(r.id)}">Schválit</button><button class="icon-btn" data-act="rzDecline" data-id="${esc(r.id)}" title="Zamítnout" aria-label="Zamítnout">${ic('x')}</button>` : ''}</div>`;
  }
  /* Domů a režim soustředění */
  function homeLine(p) {
    if (!p || !has(p.id)) return null;
    const rows = dayRows(p.id, today()), now = rows.find(r => r.pos === 'now') || rows.find(r => r.pos === 'next');
    return now ? { t: `🗓️ ${now.pos === 'now' ? 'Teď' : 'V ' + hhmm(now.i.tm)}: ${now.i.title}`, hot: now.pos === 'now' } : null;
  }
  const pendingFor = p => (canManage(p) ? reqs().filter(r => r.st === 'wait' && prof(r.for)).length : 0);
  function focusItems(p) {
    if (!p || !has(p.id)) return [];
    const rows = dayRows(p.id, today()).filter(r => ['now', 'next', 'late'].includes(r.pos));
    const ord = { now: 0, late: 1, next: 2 };
    return rows.sort((a, b) => ord[a.pos] - ord[b.pos]).slice(0, 2).map(r => ({ k: 'rz', t: `${r.i.emo || '🗓️'} ${r.i.title}`, sub: r.pos === 'next' ? `V ${hhmm(r.i.tm)}` : r.i.k === 'learn' ? `${Math.floor(learnSec(p.id, today()) / 60)} z ${r.i.min || 15} min učení` : r.pos === 'late' ? `Mělo být v ${hhmm(r.i.tm)}` : `Teď · ${hhmm(r.i.tm)}`,
      btn: r.i.k === 'learn' ? 'Začít učení' : r.pos === 'next' ? 'Rozvrh' : 'Hotovo ✓', act: r.i.k === 'learn' ? `data-act="rzLearn" data-pid="${esc(p.id)}"` : r.pos === 'next' ? 'data-act="tab" data-tab="ukoly"' : `data-act="rzTick" data-id="${esc(r.i.id)}" data-pid="${esc(p.id)}" data-d="${today()}"`, ico: 'task' }));
  }

  /* ---------- úpravy rozvrhu (rodiče) ---------- */
  const TPL = [['⏰', 'Vstávání'], ['🥣', 'Snídaně'], ['🪥', 'Zuby a oblékání'], ['🚶', 'Odchod do školy'], ['🍎', 'Svačina a pauza'], ['🍽️', 'Oběd'], ['📚', 'Úkoly do školy'],
    ['🧠', 'Učení v aplikaci', 'learn'], ['🎒', 'Sbalit tašku na zítra', 'bag'], ['🧹', 'Úklid pokoje'], ['🏃', 'Pohyb a venku'], ['🎮', 'Volno'], ['🍝', 'Večeře'], ['🚿', 'Sprcha a zuby'], ['📖', 'Čtení'], ['😴', 'Spánek']];
  const ppl = () => profilesList();
  function dlgEditor(fp, fd) {
    const p = CUR(); if (!canManage(p)) { toast('Rozvrh upravují rodiče.'); return; }
    fd = fd || String(wd(today()));
    const list = items().filter(i => (!fp || (i.who || []).includes(fp)) && runs(i, addD(today(), (+fd - wd(today()) + 7) % 7))).sort((a, b) => (a.tm || '').localeCompare(b.tm || ''));
    openDlg(`<h2>🗓️ Denní rozvrh</h2>
      <div class="shopwhere rzseg" id="rzP"><button type="button" data-v="" aria-pressed="${!fp}">Všichni</button>${ppl().filter(x => has(x.id) || x.age !== 'adult' || x.id === fp).map(x => `<button type="button" data-v="${esc(x.id)}" aria-pressed="${fp === x.id}">${esc(x.name)}</button>`).join('')}</div>
      <div class="shopwhere rzseg" id="rzD" style="margin-top:8px">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button type="button" data-v="${n}" aria-pressed="${String(n) === fd}">${WD[n]}</button>`).join('')}</div>
      <div class="rzlist" style="margin-top:12px">${list.length ? list.map(i => `<button type="button" class="rzi rzed" data-id="${esc(i.id)}"><span class="rztm">${esc(hhmm(i.tm))}</span><span class="rzemo" aria-hidden="true">${esc(i.emo || '🗓️')}</span><span class="grow"><b>${esc(i.title)}</b><span class="small mut">${esc([names(i.who || []), daysTxt(i.days), i.rem ? '🔔' : '', i.pts ? '⭐ ' + i.pts : '', i.k === 'learn' ? `${i.min || 15} min učení` : ''].filter(Boolean).join(' · '))}</span></span>${ic('edit')}</button>`).join('')
      : `<p class="small mut">${items().length ? 'Na tenhle den nic.' : 'Rozvrh je zatím prázdný. Začněte vzorem a upravte si ho, nebo přidávejte položky.'}</p>`}</div>
      <div class="acts">${!items().length ? '<button class="btn ghost" id="rzTpl">✨ Vložit vzorový rozvrh</button>' : ''}<button class="btn ghost" id="rzAdd">${ic('plus')} Přidat</button><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      $('#rzP', d).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) dlgEditor(b.dataset.v, fd); });
      $('#rzD', d).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) dlgEditor(fp, b.dataset.v); });
      d.addEventListener('click', e => { const b = e.target.closest('.rzed'); if (b) dlgItem(b.dataset.id, null, () => dlgEditor(fp, fd)); });
      $('#rzAdd', d).onclick = () => dlgItem('', { who: fp ? [fp] : [], days: '12345' }, () => dlgEditor(fp, fd));
      const tp = $('#rzTpl', d); if (tp) tp.onclick = () => dlgTpl(() => dlgEditor(fp, fd));
    }, 'Denní rozvrh');
  }
  function dlgItem(id, pre, back) {
    const i0 = id ? S.custom[id] : null, x = i0 || Object.assign({ tm: '16:00', title: '', emo: '', who: [], days: '12345', rem: 0, pts: 1, k: '', min: 15, note: '' }, pre || {});
    let who = new Set(x.who || []), days = new Set(String(x.days || '1234567').split('')), rem = !!x.rem, pts = x.pts == null ? 1 : x.pts, k = x.k || '', emo = x.emo || '', min = x.min || 15;
    const seg = (sid, opts, cur) => `<div class="shopwhere rzseg" id="${sid}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${l}</button>`).join('')}</div>`;
    openDlg(`<h2>${i0 ? 'Upravit položku' : 'Nová položka rozvrhu'}</h2>
      <div class="row" style="gap:10px;margin-top:8px"><label class="field" style="flex:0 0 120px"><span>Čas</span><input class="inp" id="rzT" type="time" value="${esc(x.tm || '16:00')}" required></label>
        <label class="field grow"><span>Co</span><input class="inp" id="rzN" maxlength="60" value="${esc(x.title)}" placeholder="Třeba Úkoly do školy" autocomplete="off"></label></div>
      <div class="rztpl">${TPL.map(([e, t, kk]) => `<button type="button" class="pill" data-e="${e}" data-t="${esc(t)}" data-k="${kk || ''}">${e} ${esc(t)}</button>`).join('')}</div>
      <div class="field"><span>Pro koho <span class="small mut" style="font-weight:400">– víc lidí = společné</span></span><div class="shopwhere rzseg" id="rzW">${ppl().map(p => `<button type="button" data-v="${esc(p.id)}" aria-pressed="${who.has(p.id)}">${esc(p.name)}</button>`).join('')}</div></div>
      <div class="field"><span>Které dny</span>${seg('rzQ', [['12345', 'Po–Pá'], ['67', 'Víkend'], ['1234567', 'Každý den'], ['71234', 'Ne–Čt večer']], [...days].sort().join('') === '1234567' ? '1234567' : [...days].sort().join(''))}
        <div class="shopwhere rzseg" id="rzDd" style="margin-top:6px">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button type="button" data-v="${n}" aria-pressed="${days.has(String(n))}">${WD[n]}</button>`).join('')}</div></div>
      <div class="field"><span>Druh</span>${seg('rzK', [['', 'Běžná položka'], ['learn', '🧠 Učení (odškrtne se samo)'], ['bag', '🎒 Taška na zítra']], k)}
        <div id="rzMinB"${k === 'learn' ? '' : ' hidden'} style="margin-top:6px">${seg('rzM', [[10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min'], [45, '45 min']], min)}<p class="small mut" style="margin-top:4px">Počítá se opravdové učení v aplikaci (předměty a jazyky) – hotovo je samo, jak se nasbírají minuty.</p></div>
        <p class="small mut" id="rzBagH"${k === 'bag' ? '' : ' hidden'} style="margin-top:4px">Ukáže předměty na příští školní den podle rozvrhu (a písemky z Bakalářů). Když zítra není škola, přeskočí se.</p></div>
      <div class="field"><span>Body za splnění</span>${seg('rzS', PTS.map(n => [n, n ? '⭐ ' + n : 'Bez bodů']), pts)}</div>
      <label class="row" style="gap:8px;margin-top:10px;align-items:center"><input type="checkbox" id="rzR"${rem ? ' checked' : ''}> <span>🔔 Připomenout v ten čas do telefonu</span></label>
      <label class="field" style="margin-top:10px"><span>Poznámka <span class="small mut" style="font-weight:400">– nepovinné</span></span><input class="inp" id="rzO" maxlength="100" value="${esc(x.note || '')}"></label>
      <p class="small err" id="rzE" role="alert"></p>
      <div class="acts">${i0 ? '<button class="btn ghost danger" id="rzDel">Smazat</button>' : ''}<button class="btn ghost" id="rzBack">Zpět</button><button class="btn" id="rzSave">Uložit</button></div>`, d => {
      const pick = (sid, multi, fn) => $('#' + sid, d).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; if (!multi) $$('[data-v]', $('#' + sid, d)).forEach(z => z.setAttribute('aria-pressed', String(z === b))); else b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); fn(b.dataset.v); });
      pick('rzW', true, v => { if (who.has(v)) who.delete(v); else who.add(v); });
      pick('rzQ', false, v => { days = new Set(v.split('')); $$('[data-v]', $('#rzDd', d)).forEach(z => z.setAttribute('aria-pressed', String(days.has(z.dataset.v)))); });
      pick('rzDd', true, v => { if (days.has(v)) days.delete(v); else days.add(v); $$('[data-v]', $('#rzQ', d)).forEach(z => z.setAttribute('aria-pressed', String(z.dataset.v === [...days].sort().join('')))); });
      pick('rzK', false, v => { k = v; $('#rzMinB', d).hidden = v !== 'learn'; $('#rzBagH', d).hidden = v !== 'bag'; });
      pick('rzM', false, v => { min = +v; });
      pick('rzS', false, v => { pts = +v; });
      $('.rztpl', d).addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; $('#rzN', d).value = b.dataset.t; emo = b.dataset.e; if (b.dataset.k || k) { k = b.dataset.k; $$('[data-v]', $('#rzK', d)).forEach(z => z.setAttribute('aria-pressed', String(z.dataset.v === k))); $('#rzMinB', d).hidden = k !== 'learn'; $('#rzBagH', d).hidden = k !== 'bag'; } if (k === 'bag') { days = new Set('71234'.split('')); $$('[data-v]', $('#rzDd', d)).forEach(z => z.setAttribute('aria-pressed', String(days.has(z.dataset.v)))); } });
      $('#rzBack', d).onclick = () => (back ? back() : closeDlg());
      const del = $('#rzDel', d); if (del) del.onclick = () => { i0.deleted = true; put(i0); plan(i0, i0.who); toast('Položka smazaná.'); back ? back() : closeDlg(); renderTab(); };
      $('#rzSave', d).onclick = () => {
        const title = $('#rzN', d).value.trim(), tm = $('#rzT', d).value, er = $('#rzE', d);
        if (!title) { er.textContent = 'Napište, co se má dělat.'; return; }
        if (!/^\d{2}:\d{2}$/.test(tm)) { er.textContent = 'Zadejte čas.'; return; }
        if (!who.size) { er.textContent = 'Vyberte, pro koho to je.'; return; }
        if (!days.size) { er.textContent = 'Vyberte aspoň jeden den.'; return; }
        const t = Date.now(), prevWho = i0 ? (i0.who || []).slice() : [];
        const tp = TPL.find(([, l]) => l === title);
        const o = Object.assign(i0 || { id: 'dr-' + uid(), t: 'dr', lang: 'task', st: {}, un: {}, by: CURPID, createdAt: t }, { tm, title: title.slice(0, 60), emo: emo || (tp ? tp[0] : '') || '🗓️', who: [...who], days: [...days].sort().join(''), k, min: k === 'learn' ? min : 0, pts, rem: $('#rzR', d).checked ? 1 : 0, note: $('#rzO', d).value.trim().slice(0, 100) });
        put(o); plan(o, prevWho);
        toast(i0 ? 'Uloženo.' : 'Přidáno do rozvrhu.');
        back ? back() : closeDlg(); renderTab();
      };
    }, 'Položka rozvrhu');
  }
  /* vzor: pro školáky ráno do školy, úkoly, učení, taška; pro ostatní obecný den; stejné položky jsou společné */
  function tplFor(pid) {
    const school = typeof Skola !== 'undefined' && Skola.kids().some(k => k.id === pid);
    const S5 = '12345', W = '67', all = '1234567';
    const base = school ? [
      ['06:45', '⏰', 'Vstávání', S5, 1, 1], ['07:00', '🥣', 'Snídaně', S5, 0, 1], ['07:15', '🪥', 'Zuby a oblékání', S5, 0, 1], ['07:35', '🚶', 'Odchod do školy', S5, 1, 0],
      ['16:30', '📚', 'Úkoly do školy', S5, 1, 2], ['17:15', '🧠', 'Učení v aplikaci', S5, 1, 2, 'learn', 15], ['18:00', '🍝', 'Večeře', all, 0, 0],
      ['19:30', '🎒', 'Sbalit tašku na zítra', '71234', 1, 1, 'bag'], ['20:30', '🚿', 'Sprcha a zuby', all, 0, 1], ['21:15', '😴', 'Spánek', '12347', 1, 1],
      ['08:30', '⏰', 'Vstávání', W, 0, 1], ['09:00', '🥣', 'Snídaně', W, 0, 0], ['10:30', '🧠', 'Učení v aplikaci', W, 0, 2, 'learn', 15], ['11:00', '🧹', 'Úklid pokoje', '6', 0, 2], ['22:00', '😴', 'Spánek', '56', 0, 1]]
      : [['07:30', '⏰', 'Vstávání', S5, 1, 1], ['07:45', '🥣', 'Snídaně', S5, 0, 1], ['09:00', '🧹', 'Úklid pokoje', S5, 1, 2], ['12:00', '🍽️', 'Oběd', all, 0, 0],
        ['16:00', '🧠', 'Učení v aplikaci', all, 1, 2, 'learn', 15], ['17:00', '🏃', 'Pohyb a venku', all, 0, 2], ['18:00', '🍝', 'Večeře', all, 0, 0], ['20:30', '🚿', 'Sprcha a zuby', all, 0, 1],
        ['22:30', '😴', 'Spánek', all, 1, 1], ['09:00', '⏰', 'Vstávání', W, 0, 1]];
    return base.map(([tm, emo, title, days, rem, pts, k, min]) => ({ tm, emo, title, days, rem, pts, k: k || '', min: min || 0 }));
  }
  function applyTpl(pids) {
    const t = Date.now(), made = [];
    for (const pid of pids) for (const x of tplFor(pid)) {
      const same = made.find(m => m.tm === x.tm && m.title === x.title && m.days === x.days && m.k === x.k);
      if (same) { if (!same.who.includes(pid)) same.who.push(pid); continue; }
      made.push(Object.assign({ id: 'dr-' + uid(), t: 'dr', lang: 'task', st: {}, un: {}, by: CURPID, createdAt: t, who: [pid], note: '' }, x));
    }
    for (const o of made) put(o);
    for (const o of made) if (o.rem) plan(o);
    return made.length;
  }
  function dlgTpl(back) {
    let sel = new Set(ppl().filter(x => x.age !== 'adult').map(x => x.id));
    openDlg(`<h2>✨ Vzorový rozvrh</h2><p class="small mut" style="margin-top:4px">Školák dostane ráno do školy, úkoly, učení, tašku na zítra a večer; ostatní obecný den s učením a pohybem. Snídaně, večeře a další stejné položky budou společné. Všechno pak jde upravit nebo smazat.</p>
      <div class="field"><span>Pro koho</span><div class="shopwhere rzseg" id="tpW">${ppl().map(p => `<button type="button" data-v="${esc(p.id)}" aria-pressed="${sel.has(p.id)}">${esc(p.name)}</button>`).join('')}</div></div>
      <p class="small err" id="tpE" role="alert"></p>
      <div class="acts"><button class="btn ghost" id="tpB">Zpět</button><button class="btn" id="tpGo">Vložit</button></div>`, d => {
      $('#tpW', d).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v; if (sel.has(v)) sel.delete(v); else sel.add(v); b.setAttribute('aria-pressed', String(sel.has(v))); });
      $('#tpB', d).onclick = () => (back ? back() : closeDlg());
      $('#tpGo', d).onclick = () => { if (!sel.size) { $('#tpE', d).textContent = 'Vyberte aspoň jednoho člena.'; return; } const n = applyTpl([...sel]); toast(`Vloženo ${n} ${plural(n, 'položka', 'položky', 'položek')} – upravte si časy.`); back ? back() : closeDlg(); renderTab(); };
    }, 'Vzorový rozvrh');
  }
  function dlgDay(pid) {
    const p = CUR(), mine = p && p.id === pid;
    openDlg(`<div class="row" style="gap:10px;align-items:center">${prof(pid) ? avatar(prof(pid)) : ''}<h2 class="grow">${esc(nm(pid))} – dnes</h2>${ptsChip(pid)}</div>
      ${listHTML(pid, today(), mine)}<p class="small mut" style="margin-top:8px">+${weekPts(pid)} ⭐ tento týden · učení dnes ${Math.floor(learnSec(pid, today()) / 60)} min</p>
      <div class="acts">${canManage(p) ? `<button class="btn ghost" data-act="rzEditor" data-pid="${esc(pid)}">🗓️ Upravit rozvrh</button>` : ''}<button class="btn" data-act="dlgClose">Zavřít</button></div>`, null, 'Rozvrh dne');
  }

  /* ---------- odměny ---------- */
  const rewards = () => Object.values(S.custom).filter(c => c && c.t === 'rwd' && !c.deleted).sort((a, b) => (a.cost || 0) - (b.cost || 0));
  const rewardsFor = pid => rewards().filter(r => !(r.who || []).length || r.who.includes(pid));
  const REW0 = [['🍦', 'Dobrota podle výběru', 20], ['📺', 'Film nebo seriál podle výběru', 25], ['🎮', '1 hodina hraní navíc', 30], ['🌙', 'O hodinu později spát (pátek nebo sobota)', 35],
    ['🍕', 'Vybírám večeři', 40], ['🎮', 'Herní odpoledne o víkendu (3 hodiny)', 80], ['💰', '100 Kč navíc', 150], ['🎬', 'Kino nebo výlet podle výběru', 300]];
  const participants = () => ppl().filter(x => has(x.id) || x.age !== 'adult');
  function dlgRewards(pid) {
    const p = CUR(); if (!p) return;
    const mgr = canManage(p), me = pid || (mgr ? '' : p.id);
    if (!mgr || (me && me === p.id)) {
      const bal = balance(me), list = rewardsFor(me), my = reqs().filter(r => r.for === me).slice(0, 8);
      openDlg(`<div class="row" style="align-items:center"><h2 class="grow">🎁 Odměny</h2><span class="rzpts big">⭐ ${bal}</span></div>
        <p class="small mut" style="margin-top:4px">Body máš za úkoly, rozvrh a učení (1 ⭐ za ${LEARN_PER} minut, nejvýš ${LEARN_MAX} za den). Tento týden +${weekPts(me)} ⭐.</p>
        <div class="rzlist" style="margin-top:10px">${list.length ? list.map(r => `<div class="rzi rzrw${bal >= r.cost ? '' : ' far'}"><span class="rzemo" aria-hidden="true">${esc(r.emo || '🎁')}</span><div class="grow"><b>${esc(r.title)}</b><span class="small mut">⭐ ${r.cost}${bal < r.cost ? ` · chybí ${r.cost - bal}` : ''}</span></div>${bal >= r.cost ? `<button class="btn sm" data-act="rzWant" data-id="${esc(r.id)}" data-pid="${esc(me)}">Chci</button>` : ''}</div>`).join('') : '<p class="small mut">Rodiče zatím odměny nenastavili.</p>'}</div>
        ${my.length ? `<h3 style="margin-top:14px">Moje žádosti</h3><div class="rzlist">${my.map(r => reqRow(r, false)).join('')}</div>` : ''}
        <div class="acts"><button class="btn" data-act="dlgClose">Zavřít</button></div>`, null, 'Odměny');
      return;
    }
    const pend = reqs().filter(r => r.st === 'wait' && prof(r.for)), hist = reqs().filter(r => r.st !== 'wait').slice(0, 6);
    openDlg(`<h2>🎁 Body a odměny</h2>
      <div class="rzlist" style="margin-top:8px">${participants().map(x => `<div class="rzi"><span class="rzemo">${avatar(x)}</span><div class="grow"><b>${esc(x.name)}</b><span class="small mut">⭐ ${balance(x.id)} · tento týden +${weekPts(x.id)}</span></div><button class="pill" data-act="rzBonus" data-pid="${esc(x.id)}">± Body</button></div>`).join('') || '<p class="small mut">Body se počítají členům s rozvrhem a dětem.</p>'}</div>
      ${pend.length ? `<h3 style="margin-top:14px">Čeká na schválení</h3><div class="rzlist">${pend.map(r => reqRow(r, true)).join('')}</div>` : ''}
      <div class="row" style="margin-top:14px;align-items:center"><h3 class="grow">Odměny</h3><button class="pill" data-act="rzReward" data-id="">${ic('plus')} Přidat</button></div>
      <div class="rzlist">${rewards().length ? rewards().map(r => `<button type="button" class="rzi rzed" data-act="rzReward" data-id="${esc(r.id)}"><span class="rzemo" aria-hidden="true">${esc(r.emo || '🎁')}</span><span class="grow"><b>${esc(r.title)}</b><span class="small mut">⭐ ${r.cost}${(r.who || []).length ? ' · jen ' + esc(names(r.who)) : ''}</span></span>${ic('edit')}</button>`).join('') : `<p class="small mut">Zatím žádné. <button class="link" id="rwTpl">Vložit příklady</button> (hraní, film, výběr večeře, kino…) a upravte si je.</p>`}</div>
      ${hist.length ? `<h3 style="margin-top:14px">Naposledy</h3><div class="rzlist">${hist.map(r => reqRow(r, true)).join('')}</div>` : ''}
      <p class="small mut" style="margin-top:10px">Body: úkoly po pochvale, položky rozvrhu, učení 1 ⭐ za ${LEARN_PER} minut (nejvýš ${LEARN_MAX} denně). Když si někdo řekne o odměnu, přijde vám upozornění; po schválení se body odečtou, po zamítnutí vrátí.</p>
      <div class="acts"><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      const t = $('#rwTpl', d); if (t) t.onclick = () => { const t0 = Date.now(); REW0.forEach(([emo, title, cost], n) => put({ id: 'rwd-' + uid() + n, t: 'rwd', lang: 'task', emo, title, cost, who: [], by: CURPID, createdAt: t0 })); toast('Příklady odměn jsou vložené – klepnutím je upravíte.'); dlgRewards(); };
    }, 'Body a odměny');
  }
  function dlgReward(id) {
    const r0 = id ? S.custom[id] : null, x = r0 || { emo: '🎁', title: '', cost: 30, who: [] };
    let who = new Set(x.who || []), cost = x.cost || 30;
    openDlg(`<h2>${r0 ? 'Upravit odměnu' : 'Nová odměna'}</h2>
      <div class="row" style="gap:10px;margin-top:8px"><label class="field" style="flex:0 0 80px"><span>Ikona</span><input class="inp" id="rwE" maxlength="4" value="${esc(x.emo || '🎁')}"></label><label class="field grow"><span>Co</span><input class="inp" id="rwN" maxlength="60" value="${esc(x.title)}" placeholder="Třeba 1 hodina hraní navíc"></label></div>
      <label class="field"><span>Kolik bodů ⭐</span><input class="inp" id="rwC" type="number" min="1" max="2000" step="1" value="${cost}" inputmode="numeric"></label>
      <div class="field"><span>Pro koho <span class="small mut" style="font-weight:400">– nic nevybráno = pro všechny</span></span><div class="shopwhere rzseg" id="rwW">${participants().map(p => `<button type="button" data-v="${esc(p.id)}" aria-pressed="${who.has(p.id)}">${esc(p.name)}</button>`).join('')}</div></div>
      <p class="small err" id="rwX" role="alert"></p>
      <div class="acts">${r0 ? '<button class="btn ghost danger" id="rwDel">Smazat</button>' : ''}<button class="btn ghost" id="rwB">Zpět</button><button class="btn" id="rwS">Uložit</button></div>`, d => {
      $('#rwW', d).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v; if (who.has(v)) who.delete(v); else who.add(v); b.setAttribute('aria-pressed', String(who.has(v))); });
      $('#rwB', d).onclick = () => dlgRewards();
      const del = $('#rwDel', d); if (del) del.onclick = () => { r0.deleted = true; put(r0); toast('Odměna smazaná.'); dlgRewards(); };
      $('#rwS', d).onclick = () => {
        const title = $('#rwN', d).value.trim(), c = Math.round(+$('#rwC', d).value);
        if (!title) { $('#rwX', d).textContent = 'Napište, co je odměnou.'; return; }
        if (!(c >= 1 && c <= 2000)) { $('#rwX', d).textContent = 'Body: 1 až 2000.'; return; }
        put(Object.assign(r0 || { id: 'rwd-' + uid(), t: 'rwd', lang: 'task', by: CURPID, createdAt: Date.now() }, { emo: ($('#rwE', d).value.trim() || '🎁').slice(0, 4), title: title.slice(0, 60), cost: c, who: [...who] }));
        toast('Uloženo.'); dlgRewards();
      };
    }, 'Odměna');
  }
  function dlgBonus(pid) {
    let n = 5;
    openDlg(`<h2>± Body – ${esc(nm(pid))}</h2><p class="small mut" style="margin-top:4px">Teď má ⭐ ${balance(pid)}.</p>
      <div class="shopwhere rzseg" id="bxN" style="margin-top:10px">${[1, 2, 5, 10, 20, -5, -10, -20].map(v => `<button type="button" data-v="${v}" aria-pressed="${v === n}">${v > 0 ? '+' + v : '−' + Math.abs(v)}</button>`).join('')}</div>
      <label class="field" style="margin-top:10px"><span>Za co</span><input class="inp" id="bxW" maxlength="80" placeholder="Třeba pomoc s nákupem" autocomplete="off"></label>
      <div class="acts"><button class="btn ghost" id="bxB">Zpět</button><button class="btn" id="bxS">Uložit</button></div>`, d => {
      $('#bxN', d).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; n = +b.dataset.v; $$('[data-v]', $('#bxN', d)).forEach(z => z.setAttribute('aria-pressed', String(z === b))); });
      $('#bxB', d).onclick = () => dlgRewards();
      $('#bxS', d).onclick = () => {
        const why = $('#bxW', d).value.trim().slice(0, 80), t = Date.now();
        put({ id: 'bdx-' + uid(), t: 'bdx', lang: 'task', for: pid, n, why, by: CURPID, at: t, createdAt: t });
        note(`bx:${pid}:${t}`, pid, n > 0 ? `⭐ +${n} bodů` : `⭐ ${n} bodů`, why || (n > 0 ? 'Body navíc od rodičů.' : 'Body ubrané rodiči.'));
        toast(`${nm(pid)}: ${n > 0 ? '+' : ''}${n} ⭐`); dlgRewards();
      };
    }, 'Body');
  }
  function want(rid, pid) {
    const r = S.custom[rid]; if (!r || r.deleted) return;
    if (balance(pid) < r.cost) { toast('Na tuhle odměnu ještě nemáš dost bodů.'); return; }
    const t = Date.now(), q = { id: 'rwr-' + uid(), t: 'rwr', lang: 'task', for: pid, rwd: r.id, title: r.title, emo: r.emo, cost: r.cost, st: 'wait', at: t, createdAt: t };
    put(q);
    for (const m of managers(pid)) note(`rw:${q.id}:${m.id}`, m.id, `🎁 ${nm(pid)} chce: ${r.title}`, `Za ${r.cost} ⭐ – klepněte a schvalte.`);
    toast('Žádost odeslaná. Až ji rodič schválí, body se odečtou.');
  }
  function decide(id, ok) {
    const q = S.custom[id]; if (!q || q.st !== 'wait') return;
    q.st = ok ? 'ok' : 'no'; q.dec = { at: Date.now(), by: CURPID }; put(q);
    for (const m of managers(q.for)) unnote(`rw:${q.id}:${m.id}`);
    note(`rw:${q.id}:res`, q.for, ok ? `🎁 Schváleno: ${q.title} 🎉` : `🎁 Tentokrát ne: ${q.title}`, ok ? `Užij si to! (−${q.cost} ⭐)` : 'Body ti zůstaly.');
    toast(ok ? `Schváleno – ${nm(q.for)} −${q.cost} ⭐.` : 'Zamítnuto, body se vrátily.');
  }

  /* ---------- akce ---------- */
  const rer = () => { if ($('#dlg .dlg') && $('#dlg .dlg').getAttribute('aria-label') === 'Rozvrh dne') { const pid = $('#dlg [data-act=rzEditor]') ? $('#dlg [data-act=rzEditor]').dataset.pid : ''; if (pid) dlgDay(pid); } renderTab(); };
  const acts = {
    rzTick: el => { const i = S.custom[el.dataset.id], pid = el.dataset.pid, day = el.dataset.d || today(); if (!i) return; const on = !isDone(state(i, pid, day)); tick(i, pid, day, on); if (on) toast(i.pts ? `Hotovo! +${i.pts} ⭐` : 'Hotovo!'); rer(); },
    rzLearn: el => { const pid = el.dataset.pid; closeDlg(); V.lang = 'hub'; if (typeof Skola !== 'undefined' && Skola.kids().some(k => k.id === pid) && Acct.can('skola')) { V.tab = 'skola'; V.skTab = 'uceni'; } else V.tab = 'hub'; render(); window.scrollTo(0, 0); },
    rzEditor: el => dlgEditor(el.dataset.pid || ''),
    rzDay: el => dlgDay(el.dataset.pid),
    rzRewards: el => dlgRewards(el.dataset.pid || ''),
    rzReward: el => dlgReward(el.dataset.id || ''),
    rzBonus: el => dlgBonus(el.dataset.pid),
    rzWant: el => { want(el.dataset.id, el.dataset.pid); dlgRewards(el.dataset.pid); },
    rzApprove: el => { decide(el.dataset.id, true); if ($('#dlg .dlg')) dlgRewards(); renderTab(); },
    rzDecline: el => { decide(el.dataset.id, false); if ($('#dlg .dlg')) dlgRewards(); renderTab(); }
  };
  return { acts, dayHTML, kidLine, toolsHTML, homeLine, pendingFor, focusItems, has, balance, weekPts, canManage, sweep, topUp,
    _: { items, dayItems, dayRows, state, tick, earned, spent, learnPts, learnSec, applyTpl, tplFor, plan, want, decide, rewards, reqs, START, LEARN_PER, LEARN_MAX } };
})();
