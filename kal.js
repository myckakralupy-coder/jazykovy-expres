/* Rodinný expres – rodinný kalendář s odpočtem.
   Co v něm je: narozeniny a svátky rodiny (narozeniny si každý zadá sám v profilu, svátky podle kalendáře jmen),
   Vánoce, Velikonoce, státní svátky, školní rok a prázdniny (ZŠ Dobříš, okres Příbram – jarní prázdniny podle okresu),
   vlastní události rodiny (sdílí se s rodinou jako ostatní data) a rodinný kalendář Google
   (adresu iCal vloží správce, stahuje ji server expres-cal; tady se jen ukáže).
   Kdo kalendář vidí, nastavuje správce u člena (Co smí → Rodinný kalendář). */
'use strict';
const Kal = (() => {
  const MES = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
  const MES1 = ['Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen', 'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'];
  const DNY = ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'];
  const GK = 'jx1:kalg';
  /* školní rok podle MŠMT (Organizace školního roku 2026/2027 a 2027/2028); jarní prázdniny pro okres Příbram.
     Jarní prázdniny 2028 pro Příbram doplnit, až je MŠMT zveřejní pro další rok (rozpis se každý rok posouvá o týden). */
  const SCHOOL = [
    ['2026-09-01', '', 'Začátek školního roku', 'sk'],
    ['2026-10-29', '2026-10-30', 'Podzimní prázdniny', 'pr'],
    ['2026-12-23', '2027-01-02', 'Vánoční prázdniny', 'pr'],
    ['2027-01-04', '', 'Zase do školy', 'sk'],
    ['2027-01-28', '', 'Pololetní vysvědčení', 'sk'],
    ['2027-01-29', '', 'Pololetní prázdniny', 'pr'],
    ['2027-02-08', '2027-02-14', 'Jarní prázdniny', 'pr'],
    ['2027-03-25', '', 'Velikonoční prázdniny', 'pr'],
    ['2027-06-30', '', 'Konec školního roku – vysvědčení', 'sk'],
    ['2027-07-01', '2027-08-31', 'Letní prázdniny', 'pr'],
    ['2027-09-01', '', 'Začátek školního roku', 'sk'],
    ['2027-10-27', '2027-10-29', 'Podzimní prázdniny', 'pr'],
    ['2027-12-23', '2028-01-02', 'Vánoční prázdniny', 'pr'],
    ['2028-01-03', '', 'Zase do školy', 'sk'],
    ['2028-01-31', '', 'Pololetní vysvědčení', 'sk'],
    ['2028-02-04', '', 'Pololetní prázdniny', 'pr'],
    ['2028-04-13', '', 'Velikonoční prázdniny', 'pr'],
    ['2028-06-30', '', 'Konec školního roku – vysvědčení', 'sk'],
    ['2028-07-01', '2028-09-03', 'Letní prázdniny', 'pr']
  ];
  const FIX = [['01-01', 'Nový rok', 'st'], ['05-01', 'Svátek práce', 'st'], ['05-08', 'Den vítězství', 'st'], ['07-05', 'Cyril a Metoděj', 'st'], ['07-06', 'Mistr Jan Hus', 'st'],
    ['09-28', 'Den české státnosti', 'st'], ['10-28', 'Vznik Československa', 'st'], ['11-17', 'Den boje za svobodu a demokracii', 'st'], ['12-05', 'Mikuláš', 'fun'],
    ['12-24', 'Štědrý den – Vánoce', 'big'], ['12-25', '1. svátek vánoční', 'st'], ['12-26', '2. svátek vánoční', 'st'], ['12-31', 'Silvestr', 'fun']];
  const KIND = { nar: 'Narozeniny', sv: 'Svátek', pr: 'Prázdniny', sk: 'Škola', st: 'Státní svátek', big: 'Svátky', fun: 'Rodina', ev: 'Rodina', g: 'Google', dk: 'Dárky' };
  const ALIAS = { max: 'Maxmilián', dom: 'Dominik', zuza: 'Zuzana', mara: 'Marie', kuba: 'Jakub', honza: 'Jan', pepa: 'Josef', fanda: 'František', jirka: 'Jiří', tom: 'Tomáš' };

  /* ---------- data ---------- */
  const p2 = n => String(n).padStart(2, '0');
  const isoOf = x => `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}`;
  const dOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today0 = () => { const x = new Date(); x.setHours(0, 0, 0, 0); return x; };
  const daysTo = s => Math.round((dOf(s) - today0()) / 864e5);
  const addDays = (s, n) => { const x = dOf(s); x.setDate(x.getDate() + n); return isoOf(x); };
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return `${y}-${p2(mo)}-${p2(da)}`; }
  function secondSunday(y, m) { const x = new Date(y, m - 1, 1); const add = (7 - x.getDay()) % 7; x.setDate(1 + add + 7); return isoOf(x); }
  /* „20. 4. 1980“, „20.4.“, „1980-04-20“ → RRRR-MM-DD nebo MM-DD; prázdné → ''; nesmysl → null */
  function parseDay(s) {
    s = String(s || '').trim(); if (!s) return '';
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) return ok3(+m[1], +m[2], +m[3]);
    m = s.match(/^(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]?\s*(\d{4})?\s*\.?$/);
    if (!m) return null;
    return ok3(m[3] ? +m[3] : 0, +m[2], +m[1]);
    function ok3(y, mo, d) { if (mo < 1 || mo > 12 || d < 1 || d > 31 || (y && (y < 1900 || y > 2100))) return null; const x = new Date(y || 2000, mo - 1, d); if (x.getDate() !== d) return null; return (y ? y + '-' : '') + p2(mo) + '-' + p2(d); }
  }
  const showDay = v => { if (!v) return ''; const s = String(v), md = s.slice(-5).split('-').map(Number); return `${md[1]}. ${md[0]}.${s.length === 10 ? ' ' + s.slice(0, 4) : ''}`; };
  const ndOf = name => { if (typeof Dk === 'undefined' || !Dk._ || !Dk._.ndFor) return []; const f = String(name || '').trim().split(/\s+/)[0]; const a = ALIAS[f.toLowerCase()]; return Dk._.ndFor(a || f); };
  /* nejbližší výskyt MM-DD od dneška (letos, nebo příští rok) */
  function nextMD(md, from) { const t = from || today0(), y = t.getFullYear(); let s = `${y}-${md}`; if (dOf(s) < t) s = `${y + 1}-${md}`; return s; }

  const google = () => { try { const o = JSON.parse(lsGet(GK) || 'null'); return o && o.code === Sync.code ? o : null; } catch (e) { return null; } };
  const own = () => Object.values(S.custom).filter(c => c && c.t === 'kal' && !c.deleted);

  /* všechny události od dneška na 13 měsíců (opakované: nejbližší výskyty) */
  function events(opt) {
    const o = Object.assign({ days: 400, all: true }, opt || {}), t = today0(), y0 = t.getFullYear(), until = addDays(isoOf(t), o.days), out = [], from = isoOf(t);
    const push = (e) => { const end = e.d2 || e.d; if (end < from || e.d > until) return; out.push(e); };
    const ps = profilesList();
    for (const p of ps) {
      if (p.bday) { const md = String(p.bday).slice(-5), d = nextMD(md, t), y = String(p.bday).length === 10 ? +String(p.bday).slice(0, 4) : 0; push({ id: 'nar-' + p.id, k: 'nar', t: `Narozeniny: ${p.name}${y ? ` (${+d.slice(0, 4) - y})` : ''}`, d, who: [p.id] }); }
      const nd = ndOf(p.name);
      if (nd.length) push({ id: 'sv-' + p.id, k: 'sv', t: `Svátek: ${p.name}`, d: nextMD(nd[0], t), who: [p.id] });
    }
    for (let y = y0; y <= y0 + 1; y++) {
      for (const [md, ti, k] of FIX) push({ id: `fx-${y}-${md}`, k, t: ti, d: `${y}-${md}` });
      const e = easter(y);
      push({ id: 'vp-' + y, k: 'st', t: 'Velký pátek', d: addDays(e, -2) });
      push({ id: 've-' + y, k: 'big', t: 'Velikonoce', d: e, d2: addDays(e, 1) });
      push({ id: 'dm-' + y, k: 'fun', t: 'Den matek', d: secondSunday(y, 5) });
    }
    SCHOOL.forEach(([d, d2, ti, k], i) => push({ id: 'sk-' + i, k, t: ti, d, d2: d2 || '' }));
    for (const c of own()) {
      if (c.yearly && c.d) { const md = c.d.slice(5), d = nextMD(md, t), len = c.d2 ? Math.round((dOf(c.d2) - dOf(c.d)) / 864e5) : 0; push({ id: c.id, k: 'ev', t: c.title, d, d2: len ? addDays(d, len) : '', tm: c.tm || '', who: c.who, own: c }); }
      else push({ id: c.id, k: 'ev', t: c.title, d: c.d, d2: c.d2 || '', tm: c.tm || '', who: c.who, own: c });
    }
    if (o.all && typeof Dk !== 'undefined' && Dk._ && Acct.mine() && Acct.can('darky')) {
      const names = new Set(ps.map(p => p.name.toLowerCase()));
      for (const p of Dk._.people()) {
        if (names.has(String(p.name || '').toLowerCase())) continue;
        if (p.bday) push({ id: 'dkn-' + p.id, k: 'dk', t: `Narozeniny: ${p.name}`, d: nextMD(String(p.bday).slice(-5), t) });
        if (p.nd) push({ id: 'dks-' + p.id, k: 'dk', t: `Svátek: ${p.name}`, d: nextMD(String(p.nd).slice(-5), t) });
      }
    }
    const g = google();
    if (g && g.data && Array.isArray(g.data.ev)) {
      const mine = new Set(own().map(c => (c.title || '').toLowerCase() + '|' + c.d));
      for (const e of g.data.ev) if (!mine.has(String(e.t).toLowerCase() + '|' + e.d)) push({ id: 'g-' + e.id, k: 'g', t: e.t, d: e.d, d2: e.d2 && e.d2 !== e.d ? e.d2 : '', tm: e.tm || '', e: e.e || '', loc: e.loc || '' });
    }
    return out.sort((a, b) => (a.d + (a.tm || '')).localeCompare(b.d + (b.tm || '')) || a.t.localeCompare(b.t, 'cs'));
  }
  /* kolik dní: 0 = dnes; u probíhajícího období záporné a „ještě X dní“ */
  function when(e) {
    const a = daysTo(e.d), b = e.d2 ? daysTo(e.d2) : a;
    if (a <= 0 && b >= 0 && e.d2) return { n: b, txt: b === 0 ? 'dnes končí' : `ještě ${b} ${plural(b, 'den', 'dny', 'dní')}`, now: true };
    if (a === 0) return { n: 0, txt: 'dnes', now: true };
    if (a === 1) return { n: 1, txt: 'zítra' };
    return { n: a, txt: `za ${a} ${plural(a, 'den', 'dny', 'dní')}` };
  }
  const dateTxt = e => { const a = dOf(e.d); let s = `${DNY[a.getDay()]} ${a.getDate()}. ${a.getMonth() + 1}.`; if (e.d2) { const b = dOf(e.d2); s += ` – ${DNY[b.getDay()]} ${b.getDate()}. ${b.getMonth() + 1}.`; } return s + (e.tm ? ` · ${e.tm}${e.e && e.e !== e.tm ? '–' + e.e : ''}` : ''); };
  const whoTxt = e => { const w = e.who; if (!w || w === 'all' || !Array.isArray(w) || !w.length) return ''; return w.map(id => (S.profiles[id] || {}).name).filter(Boolean).join(', '); };
  /* na Domů a v odpočtu jen to důležité: bez běžných státních svátků uprostřed týdne by to bylo moc */
  const important = e => e.k !== 'st' || [0, 6].indexOf(dOf(e.d).getDay()) < 0;

  /* ---------- Google: přes server (adresu zná jen server) ---------- */
  let gBusy = null, gAt = 0;
  async function gRefresh(force) {
    const m = Acct.mine(); if (!m || !m.t || !Sync.linked || navigator.onLine === false) return null;
    if (gBusy) { if (!force) return gBusy; try { await gBusy; } catch (e) { /* nic */ } }   /* vynucené po uložení adresy: počkat na běžící a stáhnout znovu */
    if (!force && Date.now() - gAt < 9 * 60e3) return google();
    gAt = Date.now();
    gBusy = (async () => {
      try {
        const r = await fetch(Sync.cfg().url + '/functions/v1/expres-cal', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: Sync.cfg().key }, body: JSON.stringify({ login: m.l, tok: m.t, code: Sync.code, force: !!force }), credentials: 'omit' });
        const j = r.ok ? await r.json() : null;
        if (!j || !j.ok) { if (j && j.err === 'perm') lsSet(GK, JSON.stringify({ code: Sync.code, set: false, err: 'perm' })); return google(); }
        const o = { code: Sync.code, set: !!j.set, priv: !!j.priv, err: j.err || '', data: j.data || null, got: Date.now() };
        const before = lsGet(GK) || ''; lsSet(GK, JSON.stringify(o));
        if (before !== JSON.stringify(o) && CUR() && V.lang === 'hub' && (V.tab === 'kal' || V.tab === 'home') && !$('#dlg').firstChild && !$('#layer').firstChild) renderTab();
        return o;
      } catch (e) { return google(); }
      finally { gBusy = null; }
    })();
    return gBusy;
  }
  const gErr = c => c === 'private' ? 'Kalendář je neveřejný, takže veřejná adresa nefunguje. Vložte jeho tajnou adresu ve formátu iCal (Kalendář Google na počítači → Nastavení → váš rodinný kalendář → Integrace kalendáře → Tajná adresa ve formátu iCal).'
    : c === 'url' ? 'Tohle není adresa kalendáře Google ve formátu iCal.' : c === 'big' ? 'Kalendář je moc velký.' : c ? 'Kalendář Google se teď nepodařilo stáhnout. Zkusím to znovu.' : '';
  function gLink(e) {
    const t = encodeURIComponent(e.title || e.t || ''), det = encodeURIComponent((e.note || '') + (e.note ? '\n\n' : '') + 'Z aplikace Rodinný expres');
    const d1 = (e.d || '').replace(/-/g, '');
    let dates;
    if (e.tm) { const st = d1 + 'T' + e.tm.replace(':', '') + '00', [h, mi] = e.tm.split(':').map(Number), en = new Date(2000, 0, 1, h + 1, mi); dates = st + '/' + (e.d2 || e.d).replace(/-/g, '') + 'T' + p2(en.getHours()) + p2(en.getMinutes()) + '00'; }
    else dates = d1 + '/' + addDays(e.d2 || e.d, 1).replace(/-/g, '');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${t}&dates=${dates}&ctz=Europe%2FPrague&details=${det}${e.yearly ? '&recur=RRULE:FREQ%3DYEARLY' : ''}`;
  }

  /* ---------- obrazovky ---------- */
  const ICO = { nar: 'gift', sv: 'star', pr: 'spark', sk: 'book', st: 'flag2', big: 'star', fun: 'people', ev: 'cal', g: 'globe', dk: 'gift' };
  const icoOf = k => ic(ICO[k] === 'flag2' ? 'shield' : ICO[k] || 'cal');
  function rowHTML(e) {
    const w = when(e), a = dOf(e.d), sub = [dateTxt(e), whoTxt(e), e.loc, e.k === 'g' ? 'Google' : e.k === 'dk' ? 'z Dárků' : ''].filter(Boolean).join(' · ');
    return `<button class="krow k-${e.k}${w.now ? ' now' : ''}" data-act="kalOpen" data-id="${esc(e.id)}"><span class="kday"><b>${a.getDate()}</b><small>${DNY[a.getDay()]}</small></span><span class="grow"><b>${esc(e.t)}</b><span class="ksub">${esc(sub)}</span></span><span class="kin">${esc(w.txt)}</span></button>`;
  }
  /* Domů: odpočet – nejbližší důležité události jako lístky */
  function homeHTML(p) {
    if (!Acct.can('kalendar', p)) return '';
    gRefresh(false);
    const L = events({ days: 120 }).filter(important).slice(0, 6);
    if (!L.length) return '';
    return `<section class="kalhome" aria-label="Odpočet"><div class="row" style="justify-content:space-between;align-items:baseline"><h2 class="hubh" style="margin:0">Odpočet</h2><button class="link" data-act="tab" data-tab="kal">Kalendář ${ic('next')}</button></div>
      <div class="kcds">${L.map(e => { const w = when(e); return `<button class="kcd k-${e.k}${w.now ? ' now' : ''}" data-act="kalOpen" data-id="${esc(e.id)}"><span class="kn">${w.now && !e.d2 ? '🎉' : w.n}</span><span class="ku">${w.now ? (e.d2 ? (w.n === 0 ? 'končí dnes' : 'ještě ' + plural(w.n, 'den', 'dny', 'dní')) : 'dnes') : w.n === 1 ? 'zítra' : plural(w.n, 'den', 'dny', 'dní')}</span><span class="kt">${esc(e.t)}</span><span class="kd">${esc(dateTxt(Object.assign({}, e, { tm: '' })))}</span></button>`; }).join('')}</div></section>`;
  }
  const FL = [['vse', 'Vše'], ['rod', 'Rodina'], ['sk', 'Škola a prázdniny'], ['sv', 'Svátky']];
  const inFl = (e, f) => f === 'vse' || (f === 'rod' && ['nar', 'sv', 'ev', 'g', 'fun', 'dk'].includes(e.k)) || (f === 'sk' && ['pr', 'sk'].includes(e.k)) || (f === 'sv' && ['st', 'big', 'sv', 'fun'].includes(e.k));
  function view(p) {
    if (!Acct.can('kalendar', p)) return `<h1>Kalendář</h1><p class="mut" style="margin-top:8px">Kalendář vám správce rodiny zatím nezpřístupnil.</p>`;
    gRefresh(false);
    const f = V.kalF || 'vse', g = google(), admin = Acct.isAdmin();
    const L = events().filter(e => inFl(e, f));
    let h = `<section class="kalhead"><h1 class="grow">Kalendář</h1><button class="btn sm" data-act="kalAdd">${ic('plus')} Přidat událost</button></section>`;
    if (g && g.set && g.err) h += `<div class="notice">${ic('globe')}<div class="grow"><b>Kalendář Google</b><p class="small mut">${esc(gErr(g.err))}</p></div>${admin ? '<button class="btn sm ghost" data-act="kalGoogle">Nastavit</button>' : ''}</div>`;
    else if (g && g.set && g.data) h += `<p class="small mut kalg">${ic('globe')} Kalendář Google${g.data.name ? ` „${esc(g.data.name)}“` : ''} je napojený · ${g.data.ev ? g.data.ev.length : 0} ${plural((g.data.ev || []).length, 'událost', 'události', 'událostí')}${admin ? ' · <button class="link" data-act="kalGoogle">Nastavit</button>' : ''}</p>`;
    else if (admin && Acct.mine()) h += `<div class="notice">${ic('globe')}<div class="grow"><b>Napojit rodinný kalendář Google</b><p class="small mut">Události z Googlu se ukážou tady i v odpočtu na Domů.</p></div><button class="btn sm" data-act="kalGoogle">Napojit</button></div>`;
    h += `<div class="seg kalfl" role="group" aria-label="Co ukázat">${FL.map(([k, l]) => `<button data-act="kalF" data-v="${k}" aria-pressed="${k === f}">${l}</button>`).join('')}</div>`;
    if (!L.length) return h + '<p class="mut" style="margin-top:14px">Nic tu není.</p>';
    let cur = '';
    for (const e of L) {
      const a = dOf(e.d < isoOf(today0()) ? isoOf(today0()) : e.d), key = a.getFullYear() * 12 + a.getMonth();
      if (key !== cur) { if (cur !== '') h += '</div>'; cur = key; h += `<h2 class="kmon">${MES1[a.getMonth()]} ${a.getFullYear()}</h2><div class="klist">`; }
      h += rowHTML(e);
    }
    return h + '</div>';
  }

  /* ---------- dialogy ---------- */
  const busy = (b, on, txt) => { b.disabled = on; if (txt) b.textContent = txt; };
  function put(o) { o.updatedAt = Date.now(); S.custom[o.id] = o; save(); }
  function dlgEvent(c) {
    const ed = !!c, x = c || { title: '', d: isoOf(today0()), d2: '', tm: '', who: 'all', yearly: false, note: '' };
    const ps = profilesList(), sel = new Set(Array.isArray(x.who) ? x.who : []);
    openDlg(`<h2>${ed ? 'Upravit událost' : 'Nová událost'}</h2>
      <label class="field"><span>Co</span><input class="inp" id="keT" maxlength="120" value="${esc(x.title)}" placeholder="Třeba Zubař – Max, výlet, návštěva babičky" required></label>
      <div class="row wrap" style="gap:10px">
        <label class="field grow"><span>Kdy</span><input class="inp" id="keD" type="date" value="${esc(x.d)}" required></label>
        <label class="field grow"><span>Čas (nepovinné)</span><input class="inp" id="keM" type="time" value="${esc(x.tm || '')}"></label>
      </div>
      <label class="field"><span>Do (u vícedenních, nepovinné)</span><input class="inp" id="keD2" type="date" value="${esc(x.d2 || '')}"></label>
      <div class="field"><span>Pro koho</span><div class="seg" id="keW"><button type="button" data-v="all" aria-pressed="${!sel.size}">Celá rodina</button>${ps.map(p => `<button type="button" data-v="${esc(p.id)}" aria-pressed="${sel.has(p.id)}">${esc(p.name)}</button>`).join('')}</div></div>
      <label class="pzchk" style="margin-top:12px"><input type="checkbox" id="keY"${x.yearly ? ' checked' : ''}> Opakovat každý rok <span class="small mut">– výročí, narozeniny kamarádů…</span></label>
      <label class="field"><span>Poznámka</span><textarea class="inp" id="keN" maxlength="1000" rows="2">${esc(x.note || '')}</textarea></label>
      ${google() && google().set ? `<label class="pzchk" style="margin-top:12px"><input type="checkbox" id="keG"${ed ? '' : ' checked'}> Přidat i do kalendáře Google <span class="small mut">– otevře se Google, tam jen potvrdíte Uložit</span></label>` : ''}
      <p class="small" id="keE" role="alert" style="color:var(--bad);margin-top:8px"></p>
      <div class="acts">${ed ? '<button class="btn ghost" id="keDel" style="margin-right:auto">Smazat</button>' : ''}<button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="keS">${ed ? 'Uložit' : 'Přidat'}</button></div>`, d => {
      const W = $('#keW', d);
      W.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.v === 'all') { $$('button', W).forEach(z => z.setAttribute('aria-pressed', String(z === b))); return; } b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); const any = $$('button[data-v]:not([data-v=all])', W).some(z => z.getAttribute('aria-pressed') === 'true'); $('button[data-v=all]', W).setAttribute('aria-pressed', String(!any)); });
      $('#keS', d).onclick = () => {
        const t = $('#keT', d).value.trim(), dd = $('#keD', d).value, d2 = $('#keD2', d).value, tm = $('#keM', d).value, er = $('#keE', d);
        if (!t) { er.textContent = 'Napište, o co jde.'; return; }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dd)) { er.textContent = 'Vyberte den.'; return; }
        if (d2 && d2 < dd) { er.textContent = 'Konec je dřív než začátek.'; return; }
        const who = $$('button[data-v]:not([data-v=all])', W).filter(z => z.getAttribute('aria-pressed') === 'true').map(z => z.dataset.v);
        const o = Object.assign({}, c || {}, { id: (c && c.id) || 'kal-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: 'kal', title: t.slice(0, 120), d: dd, d2: d2 && d2 > dd ? d2 : '', tm: /^\d{2}:\d{2}$/.test(tm) ? tm : '', who: who.length ? who : 'all', yearly: $('#keY', d).checked, note: $('#keN', d).value.trim().slice(0, 1000), by: (c && c.by) || CURPID, createdAt: (c && c.createdAt) || Date.now() });
        put(o);
        const toG = $('#keG', d) && $('#keG', d).checked;
        closeDlg(); renderTab(); toast(ed ? 'Uloženo.' : 'Událost je v kalendáři celé rodiny.');
        if (toG) window.open(gLink(o), '_blank', 'noopener');
      };
      const del = $('#keDel', d);
      if (del) del.onclick = () => { closeDlg(); confirmDlg(`Smazat „${c.title}“?`, 'Zmizí z kalendáře celé rodiny.', 'Smazat', () => { put(Object.assign({}, c, { deleted: true })); renderTab(); toast('Smazáno.'); }, 'Nechat', true); };
    }, ed ? 'Upravit událost' : 'Nová událost');
  }
  function dlgInfo(e) {
    const w = when(e);
    openDlg(`<h2>${esc(e.t)}</h2>
      <p style="margin-top:6px"><b>${esc(dateTxt(e))}</b> · ${esc(w.txt)}</p>
      ${e.loc ? `<p class="small mut" style="margin-top:4px">${ic('globe')} ${esc(e.loc)}</p>` : ''}
      <p class="small mut" style="margin-top:6px">${esc(KIND[e.k] || '')}${e.k === 'nar' || e.k === 'sv' ? ' · narozeniny si každý mění sám: Já → Upravit' : e.k === 'g' ? ' · z kalendáře Google' : e.k === 'pr' || e.k === 'sk' ? ' · podle MŠMT pro ZŠ Dobříš (okres Příbram)' : ''}</p>
      <div class="acts">${e.k === 'g' ? `<a class="btn ghost" href="https://calendar.google.com/calendar/r/day/${e.d.replace(/-/g, '/')}" target="_blank" rel="noopener">Otevřít v Googlu</a>` : (e.k === 'nar' || e.k === 'sv') && Acct.canEdit(S.profiles[(e.who || [])[0]]) ? `<button class="btn ghost" data-act="kalProf" data-id="${esc((e.who || [])[0] || '')}">Upravit narozeniny</button>` : `<a class="btn ghost" href="${esc(gLink({ title: e.t, d: e.d, d2: e.d2, tm: e.tm }))}" target="_blank" rel="noopener">Přidat do Googlu</a>`}<button class="btn" data-act="dlgClose">Zavřít</button></div>`, null, 'Událost');
  }
  function dlgGoogle() {
    const g = google(), m = Acct.mine();
    if (!m || !m.t || !Acct.isAdmin()) { toast('Napojení nastavuje správce rodiny.'); return; }
    openDlg(`<h2>Kalendář Google</h2>
      <p class="small mut" style="margin-top:4px">Vložte adresu kalendáře ve formátu iCal. Najdete ji v Kalendáři Google na počítači: ozubené kolečko → <b>Nastavení</b> → vlevo váš rodinný kalendář → <b>Integrace kalendáře</b>.</p>
      <ul class="small mut" style="margin:8px 0 0 18px;line-height:1.6"><li><b>Tajná adresa ve formátu iCal</b> – pro neveřejný kalendář (doporučuji, vidí ho jen rodina).</li><li><b>Veřejná adresa ve formátu iCal</b> – funguje, jen když je kalendář veřejný.</li></ul>
      <label class="field"><span>Adresa iCal</span><input class="inp" id="kgU" placeholder="https://calendar.google.com/calendar/ical/…/basic.ics" autocapitalize="none" spellcheck="false" value="${g && g.set ? '' : esc(V.kalGPre || '')}"></label>
      ${g && g.set ? '<p class="small mut" style="margin-top:6px">Kalendář je napojený. Novou adresu vložte, jen když ji chcete změnit.</p>' : ''}
      <p class="small" id="kgE" role="alert" style="color:var(--bad);margin-top:8px"></p>
      <div class="acts">${g && g.set ? '<button class="btn ghost" id="kgDel" style="margin-right:auto">Odpojit</button>' : ''}<button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="kgS">Uložit a načíst</button></div>`, d => {
      const save1 = async url => {
        const b = $('#kgS', d), er = $('#kgE', d); er.textContent = ''; busy(b, true, 'Načítám…');
        try {
          const r = await Sync.rpc('expres_cal_set', { p_login: m.l, p_tok: m.t, p_code: Sync.code, p_url: url });
          if (!r || !r.ok) throw new Error(r && r.err === 'url' ? gErr('url') : r && r.err === 'admin' ? 'Tohle smí jen správce rodiny.' : r && r.err === 'auth' ? 'Přihlášení vypršelo – přihlaste se znovu.' : 'Nepovedlo se uložit.');
          if (!url) { lsSet(GK, JSON.stringify({ code: Sync.code, set: false })); closeDlg(); renderTab(); toast('Kalendář Google je odpojený.'); return; }
          const o = await gRefresh(true);
          if (o && o.err) { er.textContent = gErr(o.err); busy(b, false, 'Uložit a načíst'); return; }
          closeDlg(); renderTab(); toast(o && o.data ? `Napojeno – ${o.data.ev.length} ${plural(o.data.ev.length, 'událost', 'události', 'událostí')} z Googlu.` : 'Napojeno.');
        } catch (e) { er.textContent = e.message || 'Nepovedlo se.'; busy(b, false, 'Uložit a načíst'); }
      };
      $('#kgS', d).onclick = () => { const u = $('#kgU', d).value.trim(); if (!u) { $('#kgE', d).textContent = 'Vložte adresu.'; return; } save1(u); };
      const del = $('#kgDel', d); if (del) del.onclick = () => save1('');
    }, 'Kalendář Google');
  }

  const acts = {
    kalAdd: () => dlgEvent(null),
    kalF: el => { V.kalF = el.dataset.v; renderTab(); },
    kalGoogle: () => dlgGoogle(),
    kalProf: el => { closeDlg(); const p = S.profiles[el.dataset.id]; if (p) dlgProfile(p); },
    kalOpen: el => {
      const id = el.dataset.id, e = events({ days: 800 }).find(x => x.id === id);
      if (!e) return;
      if (e.own) dlgEvent(e.own); else dlgInfo(e);
    }
  };
  /* dlaždice na Domů */
  function homeInfo() {
    const L = events({ days: 60 }).filter(important);
    return { lines: L.slice(0, 2).map((e, i) => ({ t: `${e.t} – ${when(e).txt}`, hot: i === 0 && when(e).n <= 3 })) };
  }
  return { view, homeHTML, homeInfo, acts, events, parseDay, showDay, gRefresh, _: { easter, when, SCHOOL, gLink } };
})();
