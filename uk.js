'use strict';
/* ---------- Úkolovník: rodiče zadají dětem, co je potřeba udělat (domácnost i škola) ----------
   Dítě úkol potvrdí („Beru to“) a pak odškrtne; rodič vidí kdy, pochválí (body) nebo vrátí.
   Úkoly jsou v rodinných datech (na všech zařízeních stejné), upozornění jdou přes rodinná upozornění serveru.
   Úkol „Nakoupit“ je spojený s nákupním seznamem: ukáže, co na něm je, a po „Nakoupeno“ se sám odškrtne. */
const Uk = (() => {
  const now = () => Date.now();
  const pad = n => String(n).padStart(2, '0');
  const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const today = () => dk(now());
  const addD = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dk(d); };
  const wd = k => (new Date(k + 'T12:00:00').getDay() + 6) % 7 + 1;   /* 1 = pondělí … 7 = neděle */
  const WD = ['', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
  const WDV = ['', 'v pondělí', 'v úterý', 've středu', 've čtvrtek', 'v pátek', 'v sobotu', 'v neděli'];
  const hm = t => { const d = new Date(t); return `${d.getHours()}:${pad(d.getMinutes())}`; };
  const PTS = [0, 1, 2, 3, 5];
  /* nejčastější pomoc v domácnosti – jedním klepnutím */
  const TPL = [['🗑️', 'Vynést koš'], ['🍽️', 'Vyndat myčku'], ['🧼', 'Umýt nádobí'], ['🍴', 'Prostřít a sklidit stůl'], ['🛏️', 'Ustlat postel'], ['🧹', 'Uklidit pokoj'],
    ['🧽', 'Vysát'], ['🫧', 'Vyprat prádlo'], ['🧺', 'Pověsit prádlo'], ['👕', 'Složit a uklidit prádlo'], ['🪴', 'Zalít květiny'], ['🐕', 'Vyvenčit psa'], ['🛒', 'Nakoupit podle seznamu'],
    ['📚', 'Udělat úkoly do školy'], ['🎒', 'Připravit tašku na zítra'], ['👟', 'Uklidit boty a bundu'], ['🥪', 'Připravit si svačinu']];
  const SHOP_T = 'Nakoupit podle seznamu';

  const prof = pid => { const x = S.profiles[pid]; return x && !x.deleted ? x : null; };
  const nm = pid => (prof(pid) ? prof(pid).name : 'Někdo');
  const all = () => Object.values(S.custom).filter(c => c && c.t === 'uk' && !c.deleted && prof(c.for));
  const acked = t => !!(t.ack && t.ack.for === t.for);
  const stOf = (t, k) => (t.st && t.st[k]) || {};
  /* stav jednoho výskytu: todo | done | ok (pochváleno) | back (vráceno) */
  function stat(e) {
    const d = e.d || 0, back = e.back || 0, undo = e.u || 0;
    if (d && d > back && d > undo) return e.ok && e.ok >= d ? 'ok' : 'done';
    if (back && back > undo && back >= d) return 'back';
    return 'todo';
  }
  const occurs = (t, day) => {
    if (!t.rep) return true;
    if (day < (t.from || dk(t.createdAt || now()))) return false;
    return t.rep === 'd' || t.rep.slice(1).split(',').includes(String(wd(day)));
  };
  const repTxt = t => (t.rep === 'd' ? 'každý den' : t.rep ? t.rep.slice(1).split(',').map(n => WD[+n]).join(', ') : '');
  function dayTxt(day) {
    const t = today();
    if (!day) return '';
    if (day === t) return 'dnes';
    if (day === addD(t, 1)) return 'zítra';
    if (day === addD(t, -1)) return 'včera';
    if (day > t && day <= addD(t, 6)) return WDV[wd(day)];
    const d = new Date(day + 'T12:00:00'); return `${d.getDate()}. ${d.getMonth() + 1}.`;
  }
  function whenTxt(t) {
    if (t.rep) return repTxt(t) + (t.time ? ` do ${t.time}` : '');
    if (!t.due) return t.time ? `do ${t.time}` : 'bez termínu';
    return dayTxt(t.due) + (t.time ? ` do ${t.time}` : '');
  }
  const overdue = (t, k) => !t.rep && t.due && (t.due < today() || (t.due === today() && t.time && t.time < hm(now()).padStart(5, '0'))) && ['todo', 'back'].includes(stat(stOf(t, k)));
  const canAssign = p => !!p && Acct.can('ukolyZadat', p);
  const RZ = () => typeof Rz !== 'undefined';
  const shopN = () => (typeof Shop !== 'undefined' && Shop.joined ? (Shop.homeInfo() || {}).n || 0 : 0);
  const shopOpen = () => { try { return typeof Shop !== 'undefined' && Shop.joined ? Object.values(Shop._.st().lists.s.data.items).filter(i => i && !i.x && !i.d).length : 0; } catch (e) { return 0; } };

  /* co je pro člověka na řadě: jednorázové (pochválené zmizí po 3 dnech) a dnešní výskyt opakovaných */
  function itemsFor(pid, plan) {
    const d = today(), out = [];
    for (const t of all()) {
      if (t.for !== pid) continue;
      if (t.rep) { if (occurs(t, d)) out.push({ t, k: d }); else if (plan) out.push({ t, k: '' }); continue; }
      const e = stOf(t, 'x'), s = stat(e);
      if (s === 'ok' && now() - (e.ok || 0) > 3 * 864e5) continue;
      out.push({ t, k: 'x' });
    }
    const rank = x => (!x.k ? 5 : !acked(x.t) ? 0 : { back: 1, todo: 2, done: 3, ok: 4 }[stat(stOf(x.t, x.k))]);
    return out.sort((a, b) => rank(a) - rank(b) || String(a.t.due || '9').localeCompare(String(b.t.due || '9')) || String(a.t.time || '99').localeCompare(String(b.t.time || '99')) || (a.t.createdAt || 0) - (b.t.createdAt || 0));
  }
  function ptsWeek(pid) {
    const ws = dayDate(weekStart()).getTime(); let n = 0;
    for (const t of Object.values(S.custom)) if (t && t.t === 'uk' && t.for === pid && t.pts) for (const e of Object.values(t.st || {})) if (stat(e) === 'ok' && (e.ok || 0) >= ws) n += t.pts;
    return n;
  }
  const toCheck = () => { const out = []; for (const t of all()) for (const [k, e] of Object.entries(t.st || {})) if (stat(e) === 'done' && (!t.rep || k >= addD(today(), -7))) out.push({ t, k }); return out; };

  /* ---------- upozornění přes rodinný server ---------- */
  const nid = s => String(s).toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 80);
  async function note(id, to, title, body, at) {
    if (!Sync.linked || !to || navigator.onLine === false) return false;
    const t = Math.max(at || now(), now());
    if (t > now() + 39 * 864e5) return false;
    try { return await Sync.rpc('expres_fam_note', { p_code: Sync.code, p_id: nid(id), p_to: to, p_kind: 'task', p_title: String(title).slice(0, 90), p_body: String(body || '').slice(0, 240), p_url: './?ukoly', p_at: new Date(t).toISOString() }); }
    catch (e) { return false; }
  }
  async function unnote(id) { if (!Sync.linked || navigator.onLine === false) return; try { await Sync.rpc('expres_fam_note_del', { p_code: Sync.code, p_id: nid(id) }); } catch (e) { /* nic */ } }
  const at = (day, time) => new Date(`${day}T${time || '16:00'}:00`).getTime() - (time ? 36e5 : 0);
  /* připomínky: nepotvrzený úkol za 2 hodiny, termín hodinu předem (bez času v 16:00), opakované na pár dní dopředu */
  function plan(t, fresh, days = 7) {
    if (t.for === t.by) return;
    if (fresh) note(`uk:${t.id}:new`, t.for, `${t.emo || '📋'} Nový úkol: ${t.title}`, `Od: ${nm(t.by)} · ${whenTxt(t)}. Klepni a potvrď, že o něm víš.`);
    if (!acked(t)) note(`uk:${t.id}:ack`, t.for, `Potvrď úkol: ${t.title}`, 'Úkol čeká, až ho potvrdíš.', now() + 2 * 36e5);
    if (!t.rep) { if (t.due && stat(stOf(t, 'x')) === 'todo') { const w = at(t.due, t.time); if (w > now()) note(`uk:${t.id}:due`, t.for, `Nezapomeň: ${t.title}`, t.time ? `Do ${t.time}.` : 'Dnes je na řadě.', w); } return; }
    for (let i = 0; i < days; i++) {
      const d = addD(today(), i); if (!occurs(t, d) || ['done', 'ok'].includes(stat(stOf(t, d)))) continue;
      const w = at(d, t.time); if (w > now()) note(`uk:${t.id}:${d}`, t.for, `${t.emo || '📋'} ${t.title}`, t.time ? `Dnes do ${t.time}.` : 'Dnes je na řadě.', w);
    }
  }
  function unplan(t) { unnote(`uk:${t.id}:new`); unnote(`uk:${t.id}:ack`); unnote(`uk:${t.id}:due`); if (t.rep) for (let i = 0; i < 7; i++) unnote(`uk:${t.id}:${addD(today(), i)}`); }
  /* jednou denně na zařízení doplnit připomínky (jen své úkoly a úkoly, které jsem zadal) */
  function topUp() {
    const p = CUR(); if (!p || !Sync.linked || navigator.onLine === false || lsGet('jx1:ukplan') === today() + p.id) return;
    lsSet('jx1:ukplan', today() + p.id);
    for (const t of all()) if (t.for === p.id || t.by === p.id) plan(t, false, 3);
  }

  /* ---------- změny ---------- */
  function save(t) { t.updatedAt = now(); touch(t); try { Sync.soon(400); } catch (e) { /* nic */ } }
  function create(o) {
    const p = CUR(), t0 = now();
    const t = { id: 'uk-' + uid(), lang: 'task', t: 'uk', title: o.title, emo: o.emo || '', note: o.note || '', for: o.for, by: p ? p.id : o.for,
      due: o.due || '', time: o.time || '', rep: o.rep || '', from: o.rep ? (o.due || today()) : '', pts: o.pts || 0, shop: !!o.shop,
      defAt: t0, ack: null, st: {}, stAt: 0, createdAt: t0, updatedAt: t0 };
    if (t.for === t.by) t.ack = { at: t0, for: t.for };
    S.custom[t.id] = t; save(t);
    plan(t, true);
    return t;
  }
  function edit(t, o) {
    const was = t.for;
    Object.assign(t, o, { defAt: now() });
    if (o.rep !== undefined) t.from = o.rep ? (o.due || t.from || today()) : '';
    if (was !== t.for && !(t.for === t.by)) t.ack = null;
    save(t); plan(t, was !== t.for);
  }
  function ack(t) {
    if (acked(t)) return;
    t.ack = { at: now(), for: t.for }; t.stAt = now(); save(t);
    unnote(`uk:${t.id}:ack`);
    if (t.by !== t.for) note(`uk:${t.id}:ackd`, t.by, `${nm(t.for)}: úkol potvrzen 👍`, t.title);
  }
  function done(t, k) {
    const e = Object.assign({}, stOf(t, k), { d: now() });
    t.st = Object.assign({}, t.st, { [k]: e }); if (!acked(t)) t.ack = { at: now(), for: t.for };
    t.stAt = now(); save(t);
    unnote(k === 'x' ? `uk:${t.id}:due` : `uk:${t.id}:${k}`); unnote(`uk:${t.id}:ack`);
    if (t.by !== t.for) note(`uk:${t.id}:${k}:hotovo`, t.by, `${nm(t.for)}: hotovo ✅`, `${t.title} – klepněte a pochvalte.`);
  }
  function undo(t, k) { t.st = Object.assign({}, t.st, { [k]: Object.assign({}, stOf(t, k), { u: now() }) }); t.stAt = now(); save(t); plan(t, false, 1); }
  function praise(t, k) {
    t.st = Object.assign({}, t.st, { [k]: Object.assign({}, stOf(t, k), { ok: now() }) }); t.stAt = now(); save(t);
    if (t.by !== t.for || CUR().id !== t.for) note(`uk:${t.id}:${k}:pochvala`, t.for, `Pochvala ⭐${t.pts ? ' +' + t.pts : ''}`, `${t.title} – díky!`);
  }
  function giveBack(t, k, why) {
    t.st = Object.assign({}, t.st, { [k]: Object.assign({}, stOf(t, k), { back: now(), note: String(why || '').slice(0, 140) }) }); t.stAt = now(); save(t);
    note(`uk:${t.id}:${k}:vraceno`, t.for, `Vráceno: ${t.title}`, why || 'Ještě to prosím dodělej.');
  }
  function drop(t) { t.deleted = true; t.defAt = now(); save(t); unplan(t); }

  /* nákup: kdo jde nakupovat, má úkol potvrzený; po „Nakoupeno“ se úkol sám odškrtne */
  function shopGo() { const p = CUR(); if (!p) return; for (const t of all()) if (t.shop && t.for === p.id && !acked(t)) ack(t); }
  function shopDone() {
    const p = CUR(); if (!p) return 0; let n = 0;
    for (const x of itemsFor(p.id)) if (x.t.shop && ['todo', 'back'].includes(stat(stOf(x.t, x.k)))) { done(x.t, x.k); n++; }
    if (n) toast(n === 1 ? 'Úkol „Nakoupit“ je odškrtnutý ✓' : 'Úkoly s nákupem jsou odškrtnuté ✓');
    return n;
  }

  /* ---------- obrazovky ---------- */
  function chip(t, k) {
    const e = stOf(t, k), s = stat(e);
    if (!acked(t)) return `<span class="ukchip uk-wait">⏳ Čeká na potvrzení · zadáno ${esc(ago(t.createdAt))}</span>`;
    if (s === 'ok') return `<span class="ukchip uk-ok">⭐ Pochváleno${t.pts ? ' +' + t.pts : ''}</span>`;
    if (s === 'done') return `<span class="ukchip uk-done">✅ Hotovo ${esc(dayTxt(dk(e.d)) === 'dnes' ? hm(e.d) : dayTxt(dk(e.d)))}</span>`;
    if (s === 'back') return `<span class="ukchip uk-back">↩ Vráceno${e.note ? ': ' + esc(e.note) : ''}</span>`;
    return `<span class="ukchip uk-seen">👍 Potvrzeno ${esc(dayTxt(dk(t.ack.at)) === 'dnes' ? hm(t.ack.at) : dayTxt(dk(t.ack.at)))}</span>${overdue(t, k) ? '<span class="ukchip uk-late">Po termínu</span>' : ''}`;
  }
  function shopLine(t) {
    if (!t.shop) return '';
    const n = shopOpen();
    return `<span class="ukshop">${typeof Shop !== 'undefined' && Shop.joined ? `🛒 Na seznamu ${n ? (n === 1 ? 'je 1 věc' : n < 5 ? `jsou ${n} věci` : `je ${n} věcí`) : 'nic není'} <button class="link" data-act="tab" data-tab="shop">Otevřít seznam</button>` : '🛒 Nákupní seznam na tomhle zařízení není připojený.'}</span>`;
  }
  /* u praní a sušení rovnou odkaz na návod */
  /* Jak na to u úkolu: praní a sušení z části Prádlo, myčka z části Kuchyň (otevře se rovnou přes úkoly) */
  const navodL = t => { if (typeof DOMACI === 'undefined') return ''; const n = t.title || '', a = /prádl|vyprat|praní|pračk|sušičk/i.test(n) ? ['dpNavod', /vypr|praní|pračk|prát/i.test(n) ? 'prat' : /sušičk|usuš/i.test(n) ? 'susit' : ''] : /myčk/i.test(n) ? [/vykl[ií]|vynd|vyskl|uklid|prázdn/i.test(n) ? 'kuVyk' : 'kuPus', ''] : /robot|monsieur/i.test(n) ? ['kuStr', 'r'] : null; return a ? `<span class="ukshop"><button class="link" data-act="${a[0]}" data-id="${a[1]}">Jak na to</button></span>` : ''; };
  /* karta pro toho, kdo úkol dělá */
  function myCard(x) {
    const { t, k } = x, e = stOf(t, k), s = stat(e), a = acked(t);
    const btn = !a ? `<button class="btn ukgo" data-act="ukAck" data-id="${t.id}">Beru to 👍</button>`
      : s === 'todo' || s === 'back' ? `<button class="btn ukgo" data-act="ukDone" data-id="${t.id}" data-k="${k}">${ic('check')} Hotovo</button>`
      : s === 'done' ? `<button class="link small" data-act="ukUndo" data-id="${t.id}" data-k="${k}">Ještě ne</button>` : '';
    return `<div class="ukc uk-${!a ? 'new' : s}${overdue(t, k) ? ' uk-late' : ''}"><span class="ukemo" aria-hidden="true">${t.emo || '📋'}</span><div class="grow"><b>${esc(t.title)}</b><span class="small mut">${esc(whenTxt(t))}${t.by !== t.for ? ' · od: ' + esc(nm(t.by)) : ''}${t.pts ? ' · ⭐ ' + t.pts : ''}</span>${t.note ? `<span class="small uknote">${esc(t.note)}</span>` : ''}${s === 'back' && e.note ? `<span class="small ukback">↩ ${esc(e.note)}</span>` : ''}${shopLine(t)}${navodL(t)}${a && s !== 'todo' ? chip(t, k) : ''}</div><div class="ukact">${btn}</div></div>`;
  }
  /* karta pro rodiče: stav a co s tím */
  function boardCard(x) {
    const { t, k } = x, s = stat(stOf(t, k));
    if (!k) return `<div class="ukc uk-plan"><span class="ukemo" aria-hidden="true">${t.emo || '📋'}</span><div class="grow"><button class="ukttl" data-act="ukEdit" data-id="${t.id}"><b>${esc(t.title)}</b></button><span class="small mut">${esc(whenTxt(t))}${t.pts ? ' · ⭐ ' + t.pts : ''}</span><span class="ukchip">🔁 Dnes ne</span></div></div>`;
    const act = s === 'done' ? `<button class="btn sm" data-act="ukOk" data-id="${t.id}" data-k="${k}">⭐ Pochválit</button><button class="btn sm ghost" data-act="ukBack" data-id="${t.id}" data-k="${k}">Vrátit</button>` : '';
    return `<div class="ukc uk-${!acked(t) ? 'wait' : s}"><span class="ukemo" aria-hidden="true">${t.emo || '📋'}</span><div class="grow"><button class="ukttl" data-act="ukEdit" data-id="${t.id}"><b>${esc(t.title)}</b></button><span class="small mut">${esc(whenTxt(t))}${t.pts ? ' · ⭐ ' + t.pts : ''}${t.by !== CURPID ? ' · od: ' + esc(nm(t.by)) : ''}</span>${chip(t, k)}${shopLine(t)}</div>${act ? `<div class="ukact">${act}</div>` : ''}</div>`;
  }
  function pushHTML(p, parent) {
    if (!Sync.linked || typeof Skola === 'undefined' || Skola.wantsPush() || !Skola.srvOk() || lsGet('jx1:ukpushno') === '1' || !('Notification' in window)) return '';
    return `<div class="notice">${ic('bolt')}<div class="grow"><b>Upozornění na tomhle telefonu</b><p class="small mut">${parent ? 'Dozvíte se hned, když dítě úkol potvrdí nebo splní.' : 'Nový úkol ti přijde hned jako upozornění.'}</p></div><button class="btn sm" data-act="ukPush">Zapnout</button><button class="icon-btn" data-act="ukPushNo" aria-label="Skrýt">${ic('x')}</button></div>`;
  }
  function view(p) {
    setTimeout(topUp, 300);
    const mine = itemsFor(p.id), pts = ptsWeek(p.id);
    if (!canAssign(p)) {
      const news = mine.filter(x => !acked(x.t)), rest = mine.filter(x => acked(x.t)), reg = itemsFor(p.id, true).filter(x => !x.k);
      const open = rest.filter(x => ['todo', 'back'].includes(stat(stOf(x.t, x.k)))), fin = rest.filter(x => !['todo', 'back'].includes(stat(stOf(x.t, x.k))));
      return `<div class="row"><h1 class="grow">Úkoly</h1>${RZ() ? `<button class="rzpts" data-act="rzRewards" data-pid="${esc(p.id)}">⭐ ${Rz.balance(p.id)}</button>` : pts ? `<span class="ukpts">⭐ ${pts} tento týden</span>` : ''}</div>
        ${pushHTML(p, false)}
        ${RZ() ? Rz.dayHTML(p) : ''}
        ${news.length ? `<section class="sec"><h2>Nové – potvrď, že víš</h2><div class="uklist">${news.map(myCard).join('')}</div></section>` : ''}
        <section class="sec"><h2>Na řadě</h2>${open.length ? `<div class="uklist">${open.map(myCard).join('')}</div>` : `<p class="mut" style="margin-top:6px">${news.length ? 'Nejdřív potvrď nové úkoly nahoře.' : 'Teď nic. 🎉'}</p>`}</section>
        ${fin.length ? `<section class="sec"><h2>Hotovo</h2><div class="uklist">${fin.map(myCard).join('')}</div></section>` : ''}
        ${reg.length ? `<p class="small mut" style="margin-top:14px">🔁 Pravidelně: ${reg.map(x => `${esc(x.t.title)} (${esc(repTxt(x.t))})`).join(', ')}</p>` : ''}`;
    }
    const chk = toCheck(), who = profilesList().filter(x => x.id !== p.id).sort((a, b) => (a.age === 'adult') - (b.age === 'adult'));
    const sec = x => {
      const any = itemsFor(x.id, true), its = any.filter(y => !y.k || stat(stOf(y.t, y.k)) !== 'done'), w = ptsWeek(x.id), waiting = its.filter(y => !acked(y.t)).length;
      const inRz = RZ() && Rz.has(x.id);
      if (!any.length && x.age === 'adult' && !inRz) return '';
      return `<section class="sec ukkid"><div class="row" style="gap:10px">${avatar(x)}<h2 class="grow">${esc(x.name)}</h2>${RZ() && (inRz || x.age !== 'adult') ? `<button class="rzpts" data-act="rzRewards" data-pid="${esc(x.id)}">⭐ ${Rz.balance(x.id)}</button>` : w ? `<span class="ukpts">⭐ ${w}</span>` : ''}<button class="pill" data-act="ukNew" data-for="${x.id}">${ic('plus')} Úkol</button></div>
        ${inRz ? Rz.kidLine(x) : ''}
        ${its.length ? `<div class="uklist">${its.map(boardCard).join('')}</div>${waiting ? `<p class="small mut" style="margin-top:6px">${waiting === 1 ? '1 úkol čeká na potvrzení' : waiting + ' ' + plural(waiting, 'úkol čeká', 'úkoly čekají', 'úkolů čeká') + ' na potvrzení'} – připomínka přijde sama za 2 hodiny.</p>` : ''}` : `<p class="small mut" style="margin-top:6px">${any.length ? 'Ostatní je hotové – čeká na kontrolu nahoře.' : 'Žádné úkoly.'}</p>`}</section>`;
    };
    return `<div class="row"><h1 class="grow">Úkoly</h1></div>
      <button class="btn ukadd" data-act="ukNew">${ic('plus')} Zadat úkol</button>
      ${RZ() ? Rz.toolsHTML(p) : ''}
      ${pushHTML(p, true)}
      ${RZ() ? Rz.dayHTML(p) : ''}
      ${chk.length ? `<section class="sec"><h2>Ke kontrole</h2><div class="uklist">${chk.map(boardCard).join('')}</div></section>` : ''}
      ${who.map(sec).join('')}
      ${mine.length ? `<section class="sec"><h2>Moje úkoly</h2><div class="uklist">${mine.map(myCard).join('')}</div></section>` : ''}
      ${!who.some(x => x.age !== 'adult') ? '<p class="small mut" style="margin-top:14px">Děti přidáte v Rodině → Přidat člena rodiny.</p>' : ''}`;
  }
  /* Domů: nové úkoly rovnou s tlačítkem „Beru to“ */
  function homeHTML(p) {
    const news = itemsFor(p.id).filter(x => !acked(x.t)).slice(0, 3);
    return news.map(x => `<div class="notice uknew"><span class="ukemo" aria-hidden="true">${x.t.emo || '📋'}</span><div class="grow"><b>Nový úkol: ${esc(x.t.title)}</b><p class="small mut">${x.t.by !== p.id ? 'Od: ' + esc(nm(x.t.by)) + ' · ' : ''}${esc(whenTxt(x.t))}</p></div><button class="btn sm" data-act="ukAck" data-id="${x.t.id}">Beru to 👍</button></div>`).join('');
  }
  function homeInfo(p) {
    const mine = itemsFor(p.id), news = mine.filter(x => !acked(x.t)).length, open = mine.filter(x => acked(x.t) && ['todo', 'back'].includes(stat(stOf(x.t, x.k)))).length, lines = [];
    const rzl = RZ() ? Rz.homeLine(p) : null, rzp = RZ() ? Rz.pendingFor(p) : 0;
    if (rzl) lines.push(rzl);
    if (rzp) lines.push({ t: `🎁 ${rzp === 1 ? 'Žádost o odměnu' : rzp + ' ' + plural(rzp, 'žádost', 'žádosti', 'žádostí') + ' o odměnu'}`, hot: true });
    if (open) lines.push({ t: `Na řadě: ${open} ${plural(open, 'úkol', 'úkoly', 'úkolů')}` });
    let n = news + open + rzp;
    if (canAssign(p)) {
      const chk = toCheck().length, wait = all().filter(t => t.for !== p.id && !acked(t)).length;
      if (chk) lines.push({ t: `Ke kontrole: ${chk}`, hot: true });
      if (wait) lines.push({ t: `Nepotvrzené: ${wait}` });
      n += chk;
    }
    if (!lines.length) lines.push({ t: canAssign(p) ? 'Zadejte dětem, s čím pomoct' : 'Teď nic' });
    return { lines: lines.slice(0, 2), n };
  }
  const attention = p => (p ? homeInfo(p).n : 0);

  /* ---------- zadání úkolu ---------- */
  function dlgNew(pre, editId) {
    const p = CUR(), t0 = editId ? S.custom[editId] : null;
    if (!p) return;
    const ppl = profilesList().filter(x => x.id !== p.id || !!t0).sort((a, b) => (a.age === 'adult') - (b.age === 'adult'));
    if (!ppl.length) { toast('Nejdřív v Rodině přidejte dítě.'); return; }
    let sel = new Set(t0 ? [t0.for] : pre && pre.for ? [pre.for] : ppl.filter(x => x.age !== 'adult').slice(0, 1).map(x => x.id));
    if (!sel.size) sel.add(ppl[0].id);
    let when = t0 ? (t0.rep ? 'rep' : t0.due === today() ? 'dnes' : t0.due === addD(today(), 1) ? 'zitra' : t0.due ? 'datum' : 'kdykoli') : (pre && pre.when) || 'dnes';
    let rep = t0 && t0.rep ? (t0.rep === 'd' ? 'd' : 'w') : 'd', days = new Set(t0 && t0.rep && t0.rep !== 'd' ? t0.rep.slice(1).split(',') : [String(wd(today()))]);
    let pts = t0 ? t0.pts || 0 : 1, emo = t0 ? t0.emo || '' : (pre && pre.emo) || '', shop = t0 ? !!t0.shop : !!(pre && pre.shop);
    const seg = (id, opts, cur) => `<div class="shopwhere ukseg" id="${id}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${l}</button>`).join('')}</div>`;
    openDlg(`<h2>${t0 ? 'Upravit úkol' : 'Nový úkol'}</h2>
      <form id="ukF" autocomplete="off">
        <div class="field"><span>Pro koho${t0 ? '' : ' (můžete vybrat víc)'}</span><div class="shopwhere ukseg" id="ukFor">${ppl.map(x => `<button type="button" data-v="${x.id}" aria-pressed="${sel.has(x.id)}">${esc(x.name)}</button>`).join('')}</div></div>
        <label class="field"><span>Co je potřeba</span><input class="inp" id="ukT" maxlength="60" placeholder="Třeba Vynést koš" value="${esc(t0 ? t0.title : (pre && pre.title) || '')}" required></label>
        ${t0 ? '' : `<div class="uktpl">${TPL.map(([e, l]) => `<button type="button" data-e="${e}" data-l="${esc(l)}">${e} ${esc(l)}</button>`).join('')}</div>`}
        <div class="field"><span>Kdy</span>${seg('ukW', [['dnes', 'Dnes'], ['zitra', 'Zítra'], ['datum', 'Jiný den'], ['kdykoli', 'Kdykoli'], ['rep', 'Opakovat']], when)}
          <input class="inp" type="date" id="ukD" value="${esc(t0 && t0.due ? t0.due : addD(today(), 2))}" min="${today()}"${when === 'datum' ? '' : ' hidden'} style="margin-top:8px">
          <div id="ukRepBox"${when === 'rep' ? '' : ' hidden'} style="margin-top:8px">${seg('ukRep', [['d', 'Každý den'], ['w', 'Vybrané dny']], rep)}<div class="shopwhere ukseg ukwd" id="ukWd"${rep === 'w' ? '' : ' hidden'} style="margin-top:8px">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button type="button" data-v="${n}" aria-pressed="${days.has(String(n))}">${WD[n]}</button>`).join('')}</div></div></div>
        <label class="field"><span>Do kolika hodin (nepovinné)</span><input class="inp" type="time" id="ukTm" value="${esc(t0 ? t0.time || '' : '')}" style="max-width:160px"></label>
        <div class="field"><span>Body za pochvalu</span>${seg('ukP', PTS.map(n => [n, n ? '⭐ ' + n : 'Bez bodů']), pts)}</div>
        <label class="field"><span>Poznámka (nepovinné)</span><input class="inp" id="ukN" maxlength="140" placeholder="Třeba: tříděný odpad taky" value="${esc(t0 ? t0.note || '' : '')}"></label>
        <label class="pzchk small" style="margin-top:12px"><input type="checkbox" id="ukS"${shop ? ' checked' : ''}> 🛒 Spojit s nákupním seznamem</label>
        <p class="small" id="ukE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts">${t0 ? '<button type="button" class="btn ghost" id="ukDel">Smazat</button>' : '<button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button>'}<button type="submit" class="btn" id="ukGo">${t0 ? 'Uložit' : 'Zadat úkol'}</button></div>
      </form>`, d => {
      const pick = (id, multi, fn) => $$(`#${id} [data-v]`, d).forEach(b => { b.onclick = () => { if (multi) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); } else { $$(`#${id} [data-v]`, d).forEach(y => y.setAttribute('aria-pressed', String(y === b))); } fn(b.dataset.v); }; });
      pick('ukFor', !t0, v => { if (t0) sel = new Set([v]); else { if (sel.has(v)) sel.delete(v); else sel.add(v); } });
      pick('ukW', false, v => { when = v; $('#ukD', d).hidden = v !== 'datum'; $('#ukRepBox', d).hidden = v !== 'rep'; });
      pick('ukRep', false, v => { rep = v; $('#ukWd', d).hidden = v !== 'w'; });
      pick('ukWd', true, v => { if (days.has(v)) days.delete(v); else days.add(v); });
      pick('ukP', false, v => { pts = +v; });
      $$('.uktpl [data-e]', d).forEach(b => { b.onclick = () => { $('#ukT', d).value = b.dataset.l; emo = b.dataset.e; if (b.dataset.l === SHOP_T) $('#ukS', d).checked = true; $('#ukT', d).focus(); }; });
      $('#ukT', d).addEventListener('input', () => { const tp = TPL.find(([, l]) => l === $('#ukT', d).value.trim()); emo = tp ? tp[0] : (t0 && t0.title === $('#ukT', d).value.trim() ? t0.emo : ''); });
      const del = $('#ukDel', d);
      if (del) del.onclick = () => confirmDlg('Smazat úkol?', `„${t0.title}“ se smaže pro všechny.`, 'Smazat', () => { drop(t0); toast('Úkol je smazaný.'); renderTab(); }, 'Nechat', true);
      $('#ukF', d).onsubmit = ev => {
        ev.preventDefault();
        const title = $('#ukT', d).value.trim().slice(0, 60), er = $('#ukE', d);
        if (!title) { er.textContent = 'Napište, co je potřeba udělat.'; return; }
        if (!sel.size) { er.textContent = 'Vyberte, pro koho úkol je.'; return; }
        if (when === 'rep' && rep === 'w' && !days.size) { er.textContent = 'Vyberte aspoň jeden den.'; return; }
        const due = when === 'dnes' ? today() : when === 'zitra' ? addD(today(), 1) : when === 'datum' ? ($('#ukD', d).value || '') : '';
        const o = { title, emo: emo || (TPL.find(([, l]) => l === title) || [])[0] || '', note: $('#ukN', d).value.trim().slice(0, 140), due: when === 'rep' ? '' : due, time: $('#ukTm', d).value || '',
          rep: when === 'rep' ? (rep === 'd' ? 'd' : 'w' + [...days].sort().join(',')) : '', pts, shop: $('#ukS', d).checked };
        if (t0) { edit(t0, Object.assign(o, { for: [...sel][0] })); closeDlg(); toast('Úkol je upravený.'); renderTab(); return; }
        const made = [...sel].map(id => create(Object.assign({ for: id }, o)));
        closeDlg();
        toast(made.length === 1 ? `Úkol je zadaný. ${made[0].for === p.id ? '' : nm(made[0].for) + ' ho uvidí a potvrdí.'}` : `Úkoly jsou zadané (${made.length}).`);
        if (V.tab === 'ukoly') renderTab(); else { V.lang = 'hub'; V.tab = 'ukoly'; render(); }
      };
    }, t0 ? 'Upravit úkol' : 'Nový úkol');
  }
  function dlgBack(t, k) {
    openDlg(`<h2>Vrátit úkol</h2><p>${esc(nm(t.for))} uvidí, co ještě dodělat, a úkol se mu vrátí mezi nesplněné.</p>
      <label class="field"><span>Co ještě chybí (nepovinné)</span><input class="inp" id="ukWhy" maxlength="140" placeholder="Třeba: ještě koš v koupelně"></label>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="ukBk">Vrátit</button></div>`, d => {
      $('#ukBk', d).onclick = () => { giveBack(t, k, $('#ukWhy', d).value.trim()); closeDlg(); toast('Úkol je vrácený.'); renderTab(); };
    }, 'Vrátit úkol');
  }

  const get = el => { const t = S.custom[el.dataset.id]; return t && t.t === 'uk' && !t.deleted ? t : null; };
  const rerender = () => { if (CUR()) { if (['ukoly', 'home'].includes(V.tab)) render(); else renderTab(); } };
  const acts = {
    ukNew: el => dlgNew(el && el.dataset && el.dataset.for ? { for: el.dataset.for } : null),
    ukShop: () => dlgNew({ title: SHOP_T, emo: '🛒', shop: true }),
    ukEdit: el => { const t = get(el); if (t) dlgNew(null, t.id); },
    ukAck: el => { const t = get(el); if (!t) return; ack(t); toast(t.by !== t.for ? `Super! ${nm(t.by)} uvidí, že o úkolu víš.` : 'Potvrzeno.'); rerender(); },
    ukDone: el => { const t = get(el); if (!t) return; done(t, el.dataset.k || 'x'); toast(t.pts ? `Hotovo! Po kontrole dostaneš ⭐ ${t.pts}.` : 'Hotovo! Díky.'); rerender(); },
    ukUndo: el => { const t = get(el); if (!t) return; undo(t, el.dataset.k || 'x'); rerender(); },
    ukOk: el => { const t = get(el); if (!t) return; praise(t, el.dataset.k || 'x'); toast(`Pochváleno${t.pts ? ` – ${nm(t.for)} dostává ⭐ ${t.pts}` : ''}.`); rerender(); },
    ukBack: el => { const t = get(el); if (t) dlgBack(t, el.dataset.k || 'x'); },
    async ukPush(el) { el.disabled = true; try { await Skola.pushOn(); toast('Upozornění jsou zapnutá.'); } catch (e) { toast(e.message || 'Upozornění se nepodařilo zapnout.'); } renderTab(); },
    ukPushNo() { lsSet('jx1:ukpushno', '1'); renderTab(); }
  };
  function init() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}; if (d.jx === 'open' && /ukoly/.test(d.url || '') && CUR()) { V.lang = 'hub'; V.tab = 'ukoly'; closeDlg(); render(); } });
  }
  return { init, view, acts, homeHTML, homeInfo, attention, shopGo, shopDone, dlgNew, _: { create, edit, ack, done, undo, praise, giveBack, drop, stat, stOf, acked, itemsFor, ptsWeek, toCheck, occurs, plan, today, addD } };
})();
