'use strict';
/* ---------- Rodinný expres – Práce (soukromé: správce rodiny a kdo má právo „Práce“) ----------
   Firmy: Myčka (Wash Technology 1 s.r.o.) a Fashion Avenue. Ke každé měsíční uzávěrka podle toho, jak se opravdu dělá:
   faktury za měsíc se ve Fakturoidu vystavují až po jeho konci (DUZP = poslední den měsíce, vystavení zhruba do 10.),
   kolem 15. jdou účetní „<Měsíc> doklady“ (naskenované doklady), účetní pošle přiznání DPH a kontrolní hlášení,
   to se podá datovkou a zaplatí do 23. (lhůta 25.), potom protokol JMHZ z datovky a nespárované platby.
   Databáze měsíců: u každého měsíce kroky, souhrn z Fakturoidu (server expres-prace, jen čtení), doklady (skeny → PDF),
   přehled vkladů hotovosti, DPH, poznámka a co se kdy odeslalo účetní. Balíček pro účetní jde odeslat jedním tlačítkem.
   SOUKROMÍ: nic z toho není v rodinných datech (S.custom) – data jsou jen v tomto zařízení (localStorage, skeny v IndexedDB).
   Připomínky jdou přes rodinný server (expres_fam_note) jen lidem s právem Práce a bez částek. */
const Prace = (() => {
  const FN = 'expres-prace';
  const START = '2026-11'; /* první uzávěrka v aplikaci – starší měsíce se neukazují jako zmeškané */
  const pad = n => String(n).padStart(2, '0');
  const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const today = () => dk(Date.now());
  const mOf = day => String(day).slice(0, 7);
  const mAdd = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  const closing = () => mAdd(mOf(today()), -1); /* uzávěrka = minulý měsíc */
  const MN = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
  const MLOC = ['lednu', 'únoru', 'březnu', 'dubnu', 'květnu', 'červnu', 'červenci', 'srpnu', 'září', 'říjnu', 'listopadu', 'prosinci'];
  const MGEN = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
  const mWord = m => MN[+m.slice(5) - 1];
  const mLoc = m => MLOC[+m.slice(5) - 1];
  const mGen = m => MGEN[+m.slice(5) - 1];
  const mName = m => `${mWord(m)} ${m.slice(0, 4)}`;
  const mCap = m => { const s = mWord(m); return s[0].toUpperCase() + s.slice(1); };
  const fD = s => { if (!s) return ''; const [, mo, d] = String(s).split('-').map(Number); return `${d}. ${mo}.`; };
  const fDY = s => { if (!s) return ''; const [y, mo, d] = String(s).split('-').map(Number); return `${d}. ${mo}. ${y}`; };
  const daysTo = day => Math.round((new Date(day + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5);
  const kc = n => (Math.round((+n || 0) * 100) / 100).toLocaleString('cs-CZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Kč';
  const kc0 = n => Math.round(+n || 0).toLocaleString('cs-CZ') + ' Kč';
  const cz = n => (Math.round((+n || 0) * 100) / 100).toFixed(2).replace('.', ',');
  const size = b => (b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' kB');
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const fileSafe = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ._-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'doklad';

  /* ---------- výchozí firmy a kroky ---------- */
  const FIRMS0 = [
    { id: 'myc', name: 'Myčka', full: 'Wash Technology 1 s.r.o.', emo: '🚗', col: '#1c7ed6', acc: '', accName: '',fak: '', eshop: '' },
    { id: 'fa', name: 'Fashion Avenue', full: 'Fashion Avenue', emo: '👗', col: '#c2255c', acc: '', accName: '',fak: '', eshop: '' },
  ];
  const st = (id, emo, t, day, k, note) => ({ id, emo, t, day, k, note: note || '' });
  const STEPS0 = {
    myc: [
      st('fakt', '🧾', 'Faktury za měsíc vystavené ve Fakturoidu', 10, 'bill', 'Fakturuje se po skončení měsíce, DUZP je poslední den měsíce.'),
      st('kontrola', '🔎', 'Kontrola Fakturoidu a souhrn pro účetní', 10, 'fak', 'Nezaplacené, chybějící čísla, nespárované platby.'),
      st('doklady', '📷', 'Doklady naskenované', 12, 'docs', 'Účtenky, přijaté faktury, pokladní doklady.'),
      st('hotovost', '💵', 'Soupis hotovosti k odvozu do banky', 12, 'cash', 'Účetní z něj má přehled vkladů.'),
      st('ucetni', '📨', 'Doklady a souhrn odeslané účetní', 15, 'send', '„<Měsíc> doklady“ – jako dosud.'),
      st('dph', '🏛️', 'DPH a kontrolní hlášení podané datovkou a zaplacené', 23, 'dph', 'Účetní pošle přiznání a příkaz k úhradě kolem 18. Zákonná lhůta je 25.'),
      st('jmhz', '👷', 'Protokol JMHZ z datovky přeposlaný účetní', 25, 'jmhz', 'JMHZ se podává ČSSZ do 20. dne, protokol o kompletnosti přijde do datovky.'),
      st('parovani', '🔗', 'Nespárované platby vyřešené s účetní', 0, 'pair', ''),
    ],
    fa: [
      st('import', '🛍️', 'Import faktur z e-shopu', 8, 'eshop', ''),
      st('faktury', '📨', 'Všechny prodejní faktury odeslané účetní', 10, 'send', ''),
    ],
  };
  const TPL0 = ['Dobrý den, rezervováno ✅ Ozvu se vám do zprávy.', 'Dobrý den, napište mi prosím do zprávy adresu a telefon 🙂', 'Dobrý den, poslala jsem vám informace do zprávy 🙂', 'Dobrý den, bohužel už je prodáno 😔'];
  const KINDS = { bill: 'Faktury ve Fakturoidu', fak: 'Kontrola Fakturoidu', docs: 'Doklady', cash: 'Hotovost', send: 'Odeslání účetní', dph: 'DPH', jmhz: 'JMHZ', pair: 'Nespárované platby', eshop: 'E-shop', '': 'Jiné' };

  /* ---------- soukromé úložiště (jen toto zařízení) ---------- */
  const KEY = () => 'jx1:prace:' + (typeof Sync !== 'undefined' && Sync.code ? Sync.code : 'x');
  let D = null, DK = '';
  /* odesílání Fashion Avenue (odesilani.js): objednávky, adresář, sklad, nastavení, přístup k Zásilkovně */
  function normShip(s) {
    s = s && typeof s === 'object' ? s : {};
    const obj = k => (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) ? s[k] : {});
    return { orders: obj('orders'), cust: obj('cust'), items: obj('items'), cfg: obj('cfg'), cfgAt: s.cfgAt || 0, imp: s.imp && typeof s.imp === 'object' ? s.imp : null, zas: s.zas && s.zas.blob ? s.zas : null, zasOff: s.zasOff || 0 };
  }
  /* klíče, které tahle verze zná; ostatní (z novější verze aplikace) se nechají beze změny, aby se při sdílení neztratily */
  const KNOWN = new Set(['v', 'firms', 'steps', 'stepsAt', 'fakOff', 'done', 'cash', 'docs', 'months', 'sent', 'me', 'fak', 'fakLast', 'fb', 'ship', 'updatedAt']);
  const extraOf = o => { const x = {}; for (const k of Object.keys(o || {})) if (!KNOWN.has(k)) x[k] = o[k]; return x; };
  const fbX = (o, k, f) => (o.fb && o.fb[k] && typeof o.fb[k] === 'object' && o.fb[k][f] ? o.fb[k] : null);
  function norm(o) {
    o = o && typeof o === 'object' ? o : {};
    const firms = Array.isArray(o.firms) && o.firms.length ? o.firms : FIRMS0.map(f => Object.assign({ def: true }, f));
    const steps = o.steps && typeof o.steps === 'object' ? o.steps : {};
    for (const f of firms) if (!Array.isArray(steps[f.id])) steps[f.id] = (STEPS0[f.id] || []).map(s => Object.assign({}, s));
    const obj = k => (o[k] && typeof o[k] === 'object' ? o[k] : {});
    return { v: 1, firms, steps, stepsAt: obj('stepsAt'), fakOff: o.fakOff || 0, done: obj('done'), cash: obj('cash'), docs: obj('docs'), months: obj('months'), sent: obj('sent'), me: obj('me'), fak: o.fak && o.fak.blob ? o.fak : null, fakLast: obj('fakLast'), fb: { posts: o.fb && o.fb.posts && typeof o.fb.posts === 'object' ? o.fb.posts : {}, tpl: o.fb && Array.isArray(o.fb.tpl) && o.fb.tpl.length ? o.fb.tpl : TPL0.slice(), tplAt: (o.fb && o.fb.tplAt) || 0, bot: fbX(o, 'bot', 'key'), hook: fbX(o, 'hook', 'at'), last: fbX(o, 'last', 'at'), run: fbX(o, 'run', 'at'), grp: o.fb && typeof o.fb.grp === 'string' ? o.fb.grp : '', grpAt: (o.fb && o.fb.grpAt) || 0 }, ship: normShip(o.ship), updatedAt: o.updatedAt || 0, ...extraOf(o) };
  }
  function data() { const k = KEY(); if (!D || DK !== k) { let o = null; try { o = JSON.parse(lsGet(k) || 'null'); } catch (e) { o = null; } D = norm(o); DK = k; } return D; }
  function persist() { if (!lsSet(KEY(), JSON.stringify(data()))) toast('Práci se nepovedlo uložit – v zařízení je málo místa.'); }
  function save() { const d = data(); d.updatedAt = Date.now(); persist(); svDirty(); planSoon(); }
  const firms = () => data().firms.filter(f => !f.off);
  const firmOf = id => data().firms.find(f => f.id === id) || null;
  const steps = f => data().steps[f.id] || [];

  /* ---------- kdo smí ---------- */
  const can = p => typeof Acct !== 'undefined' && !!Acct.can('prace', p || CUR());
  const team = () => profilesList().filter(p => p.age === 'adult' && can(p));
  const meName = () => (CUR() ? CUR().name : '');
  const login = () => { const m = typeof Acct !== 'undefined' ? Acct.mine() : null; return m && m.t ? m : null; };
  const sign = () => { const m = login(), k = m ? m.l : 'x'; return (data().me[k] || {}).sign || meName(); };

  /* ---------- sdílení přes server (úložiště Práce: expres_area_get / expres_area_put) ----------
     Každé zařízení má svou kopii; při změně a při otevření se sloučí se serverem: novější vyhrává po položkách
     (odškrtnutí, soupisy, doklady, komentáře z Facebooku), seznam odeslání se sčítá. Verze na serveru brání přepsání. */
  const VK = () => 'jx1:prace:sv:' + (typeof Sync !== 'undefined' && Sync.code ? Sync.code : 'x');
  const sv = { ver: null, dirty: false, state: '', at: 0, busy: null, t: 0, err: '', k: '' };
  function svLoad() {
    if (sv.k === VK()) return; sv.k = VK(); sv.ver = null; sv.dirty = false; sv.at = 0;
    try { const o = JSON.parse(lsGet(VK()) || 'null'); if (o) { sv.ver = o.v; sv.dirty = !!o.d; sv.at = o.at || 0; } } catch (e) { /* nic */ }
    if (sv.ver == null && data().updatedAt) sv.dirty = true; /* data vzniklá před sdílením poslat na server */
  }
  const svSave = () => lsSet(VK(), JSON.stringify({ v: sv.ver, d: sv.dirty, at: sv.at }));
  function svDirty() { svLoad(); sv.dirty = true; svSave(); clearTimeout(sv.t); sv.t = setTimeout(syncNow, 1500); }
  const tsOf = x => (x && (x.upd || x.at || x.seen || 0)) || 0;
  function mergeMap(a, b, pick) { const out = Object.assign({}, a || {}); for (const [k, v] of Object.entries(b || {})) { if (!v) continue; const c = out[k]; out[k] = !c ? v : pick ? pick(c, v) : (tsOf(v) > tsOf(c) ? v : c); } return out; }
  function merge(L, R0) {
    if (!R0 || typeof R0 !== 'object') return L;
    const R = norm(JSON.parse(JSON.stringify(R0))), o = norm(JSON.parse(JSON.stringify(L)));
    const fm = new Map(); for (const f of o.firms) fm.set(f.id, f);
    const fill = f => ['acc', 'accName', 'fak', 'eshop'].filter(k => f[k]).length;
    for (const f of R.firms) {
      const c = fm.get(f.id);
      const take = !c || (f.upd || 0) > (c.upd || 0) || ((f.upd || 0) === (c.upd || 0) && ((c.def && !f.def) || fill(f) > fill(c)));
      if (take) { const n = Object.assign({}, f); if (c && c.def && !f.def) delete n.def; fm.set(f.id, n); }
    }
    o.firms = [...fm.values()];
    for (const id of Object.keys(R.steps)) if ((R.stepsAt[id] || 0) > (o.stepsAt[id] || 0)) { o.steps[id] = R.steps[id]; o.stepsAt[id] = R.stepsAt[id]; }
    o.done = mergeMap(o.done, R.done, (a, b) => ((b.at || 0) > (a.at || 0) ? b : a));
    for (const k of ['cash', 'docs', 'months', 'me', 'fakLast']) o[k] = mergeMap(o[k], R[k]);
    o.sent = mergeMap(o.sent, R.sent, (a, b) => { const seen = new Set(); return [...(a || []), ...(b || [])].filter(x => { const k = x.at + '|' + x.by; if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => x.at - y.at); });
    o.fakOff = Math.max(o.fakOff || 0, R.fakOff || 0);
    const fk = [o.fak, R.fak].filter(Boolean).sort((a, b) => (b.at || 0) - (a.at || 0))[0] || null;
    o.fak = fk && (fk.at || 0) > o.fakOff ? fk : null;
    o.fb.posts = mergeMap(o.fb.posts, R.fb.posts, (a, b) => {
      const nw = tsOf(b) > tsOf(a), n = nw ? Object.assign({}, a, b) : Object.assign({}, b, a);
      n.c = mergeMap(a.c || {}, b.c || {}, (x, y) => ((y.at || y.seen || 0) > (x.at || x.seen || 0) ? y : x));
      n.done = nw ? !!b.done : !!a.done; n.del = !!(a.del || b.del);
      return n;
    });
    if ((R.fb.tplAt || 0) > (o.fb.tplAt || 0)) { o.fb.tpl = R.fb.tpl; o.fb.tplAt = R.fb.tplAt; }
    for (const k of ['bot', 'hook', 'last', 'run']) if (R.fb[k] && (!o.fb[k] || (R.fb[k].at || 0) > (o.fb[k].at || 0))) o.fb[k] = R.fb[k];
    if ((R.fb.grpAt || 0) > (o.fb.grpAt || 0)) { o.fb.grp = R.fb.grp; o.fb.grpAt = R.fb.grpAt; }
    for (const k of ['orders', 'cust', 'items']) o.ship[k] = mergeMap(o.ship[k], R.ship[k]);
    if ((R.ship.cfgAt || 0) > (o.ship.cfgAt || 0)) { o.ship.cfg = R.ship.cfg; o.ship.cfgAt = R.ship.cfgAt; }
    if (R.ship.imp && (!o.ship.imp || (R.ship.imp.at || 0) > (o.ship.imp.at || 0))) o.ship.imp = R.ship.imp;
    o.ship.zasOff = Math.max(o.ship.zasOff || 0, R.ship.zasOff || 0);
    const zs = [o.ship.zas, R.ship.zas].filter(Boolean).sort((a, b) => (b.at || 0) - (a.at || 0))[0] || null;
    o.ship.zas = zs && (zs.at || 0) > o.ship.zasOff ? zs : null;
    for (const [k, v] of Object.entries(extraOf(R))) if (!(k in o) || (R.updatedAt || 0) > (o.updatedAt || 0)) o[k] = v; /* data novější verze aplikace */
    o.updatedAt = Math.max(o.updatedAt || 0, R.updatedAt || 0);
    return o;
  }
  function svRefresh() { if (typeof V === 'undefined' || $('#dlg').firstChild) return; if (V.tab === 'prace') renderTab(); else if (V.tab === 'home' && $('#home-prace')) { const t = $('#home-prace'), h = typeof homeTileHTML === 'function' ? homeTileHTML('prace') : ''; if (h) t.outerHTML = h; } }
  async function syncNow() {
    svLoad();
    const m = login(); if (!m || !Sync.linked || navigator.onLine === false || !can()) return null;
    if (sv.busy) { sv.again = true; return sv.busy; }
    sv.busy = (async () => {
      try {
        for (let i = 0; i < 3; i++) {
          const r = await Sync.rpc('expres_area_get', { p_login: m.l, p_tok: m.t, p_area: 'prace' });
          if (!r || !r.ok) { sv.state = r && r.err === 'perm' ? 'perm' : 'err'; sv.err = (r && r.err) || ''; return; }
          const before = JSON.stringify(data());
          if (r.data) { D = merge(data(), r.data); DK = KEY(); persist(); }
          const changed = JSON.stringify(data()) !== before;
          sv.ver = r.version;
          if (!sv.dirty && r.version) { sv.state = 'ok'; sv.at = Date.now(); svSave(); if (changed) { svRefresh(); planSoon(); } return; }
          const p = await Sync.rpc('expres_area_put', { p_login: m.l, p_tok: m.t, p_area: 'prace', p_data: data(), p_version: sv.ver || 0 });
          if (p && p.ok) { sv.ver = p.version; sv.dirty = false; sv.state = 'ok'; sv.at = Date.now(); svSave(); if (changed) { svRefresh(); planSoon(); } return; }
          if (p && p.err) { sv.state = 'err'; sv.err = p.err; return; }
          /* někdo uložil mezitím – načíst znovu, sloučit a zkusit znovu */
        }
      } catch (e) { sv.state = /nastaven|404/.test(String(e && e.message)) ? 'off' : 'err'; sv.err = String(e && e.message || ''); }
      finally { svSave(); sv.busy = null; upDocs(); if (sv.again) { sv.again = false; setTimeout(syncNow, 300); } }
    })();
    return sv.busy;
  }
  /* skeny: nahrát na server ty, které tam ještě nejsou; stáhnout, co tu chybí */
  let upBusy = false;
  async function upDocs() {
    if (upBusy || !login() || !Sync.linked || navigator.onLine === false) return;
    upBusy = true;
    try {
      let n = 0;
      for (const x of Object.values(data().docs)) {
        if (!x || x.del || x.srv) continue;
        const b = await blobGet(x.id).catch(() => null); if (!b) continue;
        try { const j = await fn('docput', { id: x.id }, [{ name: x.id + '.pdf', blob: b }]); if (j && j.ok) { x.srv = Date.now(); x.upd = Date.now(); n++; } } catch (e) { break; }
      }
      if (n) save();
      for (const x of Object.values(data().docs)) if (x && x.del && x.srv && !x.srvDel) { try { const j = await fn('docdel', { id: x.id }); if (j && j.ok) { x.srvDel = Date.now(); x.upd = Date.now(); n = -1; } } catch (e) { break; } }
      if (n === -1) save();
    } finally { upBusy = false; }
  }
  async function docBlob(x) {
    let b = await blobGet(x.id).catch(() => null);
    if (b || !x.srv) return b || null;
    const m = login(); if (!m) return null;
    const r = await fetch(Sync.cfg().url + '/functions/v1/' + FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: Sync.cfg().key }, body: JSON.stringify({ op: 'docget', id: x.id, login: m.l, tok: m.t, code: Sync.code }), credentials: 'omit' }).catch(() => null);
    if (!r || !r.ok) return null;
    b = new Blob([await r.arrayBuffer()], { type: 'application/pdf' });
    await blobPut(x.id, b).catch(() => {});
    return b;
  }
  const svNote = () => { svLoad(); return sv.state === 'ok' ? `Sdílí se přes server${team().length > 1 ? ' – ' + team().map(p => p.name).join(' a ') + ' vidí totéž' : ''}. Naposledy ${new Date(sv.at).toLocaleTimeString('cs-CZ').slice(0, 5)}.` : sv.state === 'perm' ? 'Server Práci tomuto účtu nepustil.' : sv.state === 'off' ? 'Úložiště Práce na serveru není – data jsou jen v tomto zařízení.' : sv.state === 'err' ? 'Server teď neodpověděl – data jsou uložená tady a pošlou se, až bude spojení.' : 'Sdílení přes server se připravuje…'; };

  /* ---------- měsíc a kroky ---------- */
  const mk = (f, m) => `${f}|${m}`;
  const dueOf = (m, s) => { if (!s.day) return ''; const nm = mAdd(m, 1), last = new Date(+nm.slice(0, 4), +nm.slice(5), 0).getDate(); return `${nm}-${pad(Math.min(+s.day, last))}`; };
  const doneRec = (f, m, s) => data().done[`${f}|${m}|${s}`];
  const sentOf = (f, m) => data().sent[mk(f, m)] || [];
  const docsOf = (f, m) => Object.values(data().docs).filter(x => x && !x.del && x.f === f && x.m === m).sort((a, b) => (a.at || 0) - (b.at || 0));
  const cashOf = (f, m) => Object.values(data().cash).filter(x => x && !x.del && x.f === f && (x.m || mOf(x.d)) === m).sort((a, b) => String(a.d).localeCompare(String(b.d)));
  const fakLast = (f, m) => data().fakLast[mk(f, m)] || null;
  const monthRec = (f, m) => data().months[mk(f, m)] || {};
  const DEN = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
  const cashSum = c => DEN.reduce((s, d) => s + d * (+(c.den || {})[d] || 0), 0);
  function isDone(f, m, s) {
    const r = doneRec(f, m, s.id); if (r) return !!r.on;
    if (s.k === 'send') return sentOf(f, m).length > 0; /* odesláno z aplikace = hotovo */
    return false;
  }
  function setDone(f, m, sid, on) { data().done[`${f}|${m}|${sid}`] = { on: !!on, at: Date.now(), by: meName() }; save(); }
  function info(f, m, s) {
    const due = dueOf(m, s), done = isDone(f.id, m, s), late = !done && !!due && today() > due, soon = !done && !!due && !late && daysTo(due) <= 3;
    return { s, due, done, late, soon };
  }
  const unpairedOf = fl => (fl && fl.s && fl.s.todos ? fl.s.todos.filter(t => /unpaired|nesp/i.test(t.name + ' ' + t.t)).reduce((a, t) => a + t.n, 0) : 0);
  function subOf(f, m, s) {
    const fl = fakLast(f.id, m), bits = [];
    if (s.k === 'bill') { if (fl) bits.push(fl.s.inv.n ? `${fl.s.inv.n} faktur · ${kc(fl.s.inv.total)}${fl.s.inv.issued.length ? ' · vystavené ' + fl.s.inv.issued.map(fD).join(', ') : ''}` : `Ve Fakturoidu zatím žádné faktury za ${mWord(m)}`); else if (data().fak && f.fak) bits.push('Otevřete kontrolu – načte se z Fakturoidu.'); }
    if (s.k === 'fak' && fl) { const x = fl.s; bits.push(`nezaplaceno ${x.inv.unpaid.n}`); if (x.inv.gaps.length) bits.push(`⚠️ chybí čísla: ${x.inv.gaps.slice(0, 3).join(', ')}${x.inv.gaps.length > 3 ? '…' : ''}`); if (x.overdue.n) bits.push(`po splatnosti celkem ${x.overdue.n}`); }
    if (s.k === 'docs') { const n = docsOf(f.id, m).length; bits.push(n ? `${n} ${n === 1 ? 'doklad' : n < 5 ? 'doklady' : 'dokladů'}` : 'zatím nic'); }
    if (s.k === 'cash') { const c = cashOf(f.id, m); if (c.length) bits.push(`${c.length} ${c.length === 1 ? 'soupis' : c.length < 5 ? 'soupisy' : 'soupisů'} · ${kc0(c.reduce((a, x) => a + cashSum(x), 0))}`); }
    if (s.k === 'send') { const sl = sentOf(f.id, m); if (sl.length) { const l = sl[sl.length - 1]; bits.push(`odesláno ${fD(dk(l.at))} (${l.n} příloh, ${l.by || ''})`); } }
    if (s.k === 'dph') { const r = monthRec(f.id, m); if (r.dph) bits.push(`k platbě ${kc0(r.dph)}`); }
    if (s.k === 'pair') { const u = unpairedOf(fl); if (u) bits.push(`ve Fakturoidu ${u} nespárovaných plateb`); }
    const r = doneRec(f.id, m, s.id); if (r && r.on) bits.push(`✓ ${r.by || ''} ${fD(dk(r.at))}`);
    return bits.filter(Boolean).join(' · ');
  }
  function progress(f, m) { const L = steps(f).map(s => info(f, m, s)); return { n: L.length, done: L.filter(x => x.done).length, late: L.filter(x => x.late).length, soon: L.filter(x => x.soon).length, list: L }; }

  /* ---------- server (Fakturoid, e-mail) ---------- */
  async function fn(op, body, files) {
    const m = login(); if (!m || !Sync.linked) throw new Error('Na Práci je potřeba být přihlášený v rodině.');
    if (navigator.onLine === false) throw new Error('Na tohle je potřeba internet.');
    const base = Object.assign({ op, login: m.l, tok: m.t, code: Sync.code }, body || {});
    let opt;
    if (files) { const fd = new FormData(); fd.append('json', JSON.stringify(base)); files.forEach((x, i) => fd.append('f' + i, x.blob, x.name)); opt = { method: 'POST', headers: { apikey: Sync.cfg().key }, body: fd }; }
    else opt = { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: Sync.cfg().key }, body: JSON.stringify(base) };
    let r;
    try { r = await fetch(Sync.cfg().url + '/functions/v1/' + FN, Object.assign(opt, { credentials: 'omit' })); } catch (e) { throw new Error('Server neodpovídá. Zkuste to za chvíli.'); }
    let j = null; try { j = await r.json(); } catch (e) { j = null; }
    if (r.status === 403) throw new Error(j && j.err === 'perm' ? 'K Práci nemáte přístup.' : 'Přihlášení vypršelo – přihlaste se znovu.');
    if (!j) throw new Error('Server neodpovídá. Zkuste to za chvíli.');
    return j;
  }
  async function loadMonth(f, m) {
    const d = data(); if (!d.fak || !f.fak) return null;
    const j = await fn('month', { blob: d.fak.blob, slug: f.fak, month: m });
    if (!j.ok) { if (j.relink) { d.fak = null; d.fakOff = Date.now(); save(); } throw new Error(j.err || 'Fakturoid se nepodařilo načíst.'); }
    d.fakLast[mk(f.id, m)] = { s: j.s, at: j.at || Date.now() }; save();
    return d.fakLast[mk(f.id, m)];
  }
  let mailI = null;
  async function mailInfo() { if (mailI && Date.now() - mailI.at < (mailI.ok ? 10 * 60e3 : 60e3)) return mailI; /* nezapnuté se ověří znovu po minutě */ try { const j = await fn('mailinfo'); mailI = { ok: !!(j && j.ok && j.mail), from: (j && j.from) || '', at: Date.now() }; } catch (e) { mailI = { ok: false, from: '', at: Date.now() }; } return mailI; }

  /* ---------- skeny: soubory v IndexedDB (jen toto zařízení) ---------- */
  let dbP = null;
  function idb() {
    if (!dbP) dbP = new Promise((res, rej) => { const r = indexedDB.open('jx-prace', 1); r.onupgradeneeded = () => r.result.createObjectStore('docs'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    return dbP;
  }
  const tx = async (mode, fnc) => { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('docs', mode), s = t.objectStore('docs'); let out; const q = fnc(s); if (q) q.onsuccess = () => { out = q.result; }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }); };
  const blobPut = (id, b) => tx('readwrite', s => s.put(b, id));
  const blobGet = id => tx('readonly', s => s.get(id));
  const blobDel = id => tx('readwrite', s => s.delete(id));

  /* fotka → vyčištěná stránka (JPEG); černobíle: odstíny šedi a bílý papír */
  async function page(file, bw) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const sc = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * sc)), h = Math.max(1, Math.round(img.naturalHeight * sc));
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
      if (bw) {
        const id = x.getImageData(0, 0, w, h), p = id.data, hist = new Uint32Array(256);
        for (let i = 0; i < p.length; i += 4) { const g = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000 | 0; p[i] = g; hist[g]++; }
        const tot = w * h; let lo = 0, hi = 255, a = 0;
        for (let v = 0; v < 256; v++) { a += hist[v]; if (a > tot * 0.01) { lo = v; break; } }
        a = 0; for (let v = 255; v >= 0; v--) { a += hist[v]; if (a > tot * 0.3) { hi = v; break; } }
        if (hi - lo < 40) { lo = Math.max(0, hi - 120); }
        const lut = new Uint8ClampedArray(256);
        for (let v = 0; v < 256; v++) { const t = (v - lo) / Math.max(1, hi - lo); lut[v] = t <= 0 ? 0 : t >= 1 ? 255 : Math.round(255 * Math.pow(t, 1.4)); }
        for (let i = 0; i < p.length; i += 4) { const g = lut[p[i]]; p[i] = p[i + 1] = p[i + 2] = g; }
        x.putImageData(id, 0, 0);
      }
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', bw ? 0.62 : 0.74));
      const tc = document.createElement('canvas'), ts = Math.min(1, 160 / Math.max(w, h)); tc.width = Math.max(1, Math.round(w * ts)); tc.height = Math.max(1, Math.round(h * ts)); tc.getContext('2d').drawImage(c, 0, 0, tc.width, tc.height);
      return { blob, w, h, thumb: tc.toDataURL('image/jpeg', 0.5) };
    } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
  }
  /* stránky (JPEG) → PDF A4, každá fotka na celou stránku */
  async function pdf(pages) {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = v => { const u = typeof v === 'string' ? enc.encode(v) : v; parts.push(u); len += u.length; };
    push('%PDF-1.4\n%âãÏÓ\n');
    const n = pages.length, kids = [];
    for (let i = 0; i < n; i++) kids.push(`${3 + i * 3} 0 R`);
    offs[1] = len; push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    offs[2] = len; push(`2 0 obj\n<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${n} >>\nendobj\n`);
    for (let i = 0; i < n; i++) {
      const pg = pages[i], land = pg.w > pg.h, W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89, s = Math.min(W / pg.w, H / pg.h), dw = pg.w * s, dh = pg.h * s;
      const P = 3 + i * 3, C = P + 1, I = P + 2, cs = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${((W - dw) / 2).toFixed(2)} ${((H - dh) / 2).toFixed(2)} cm /Im0 Do Q\n`;
      const jpg = new Uint8Array(await pg.blob.arrayBuffer());
      offs[P] = len; push(`${P} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${I} 0 R >> >> /Contents ${C} 0 R >>\nendobj\n`);
      offs[C] = len; push(`${C} 0 obj\n<< /Length ${enc.encode(cs).length} >>\nstream\n${cs}endstream\nendobj\n`);
      offs[I] = len; push(`${I} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); push(jpg); push('\nendstream\nendobj\n');
    }
    const total = 3 + n * 3, xref = len;
    let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) x += `${String(offs[i]).padStart(10, '0')} 00000 n \n`;
    push(x + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  /* ZIP bez komprese (PDF a fotky už zkomprimované jsou); názvy v UTF-8 */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  async function zip(files) {
    const enc = new TextEncoder(), chunks = [], central = []; let off = 0;
    const t = new Date(), tm = ((t.getHours() << 11) | (t.getMinutes() << 5) | (t.getSeconds() >> 1)) & 0xFFFF, dt = (((t.getFullYear() - 1980) << 9) | ((t.getMonth() + 1) << 5) | t.getDate()) & 0xFFFF;
    for (const f of files) {
      const data = new Uint8Array(await f.blob.arrayBuffer()), name = enc.encode(f.name), crc = crc32(data);
      const L = new DataView(new ArrayBuffer(30));
      L.setUint32(0, 0x04034b50, true); L.setUint16(4, 20, true); L.setUint16(6, 0x0800, true); L.setUint16(10, tm, true); L.setUint16(12, dt, true);
      L.setUint32(14, crc, true); L.setUint32(18, data.length, true); L.setUint32(22, data.length, true); L.setUint16(26, name.length, true);
      chunks.push(new Uint8Array(L.buffer), name, data);
      const C = new DataView(new ArrayBuffer(46));
      C.setUint32(0, 0x02014b50, true); C.setUint16(4, 20, true); C.setUint16(6, 20, true); C.setUint16(8, 0x0800, true); C.setUint16(12, tm, true); C.setUint16(14, dt, true);
      C.setUint32(16, crc, true); C.setUint32(20, data.length, true); C.setUint32(24, data.length, true); C.setUint16(28, name.length, true); C.setUint32(42, off, true);
      central.push(new Uint8Array(C.buffer), name);
      off += 30 + name.length + data.length;
    }
    const cd = central.reduce((s, u) => s + u.length, 0), E = new DataView(new ArrayBuffer(22));
    E.setUint32(0, 0x06054b50, true); E.setUint16(8, files.length, true); E.setUint16(10, files.length, true); E.setUint32(12, cd, true); E.setUint32(16, off, true);
    return new Blob([...chunks, ...central, new Uint8Array(E.buffer)], { type: 'application/zip' });
  }
  function download(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }

  /* ---------- texty pro účetní ---------- */
  const STN = { open: 'vystavená', sent: 'odeslaná', overdue: 'po splatnosti', paid: 'zaplacená', cancelled: 'stornovaná', uncollectible: 'nedobytná' };
  const PMN = { bank: 'převodem', cash: 'hotově', card: 'kartou', cod: 'dobírka', paypal: 'PayPal', custom: 'jinak' };
  function fakText(s) {
    const x = s.inv, L = [`Faktury za ${mName(s.month)} (DUZP v ${mLoc(s.month)}${x.issued.length ? ', vystavené ' + x.issued.map(fDY).join(', ') : ''}): ${x.n}`];
    if (x.n) L.push(`Základ ${kc(x.base)}, DPH ${kc(x.total - x.base)}, celkem ${kc(x.total)}.`);
    for (const v of x.vat) L.push(`DPH ${v.rate} %: základ ${kc(v.base)}, daň ${kc(v.vat)}`);
    if (x.cash.n) L.push(`Placené hotově: ${x.cash.n} (${kc(x.cash.sum)}).`);
    if (x.unpaid.n) L.push(`Zatím nezaplacené: ${x.unpaid.n} (${kc(x.unpaid.sum)}).`);
    if (x.cancelled) L.push(`Stornované: ${x.cancelled}.`);
    return L.join('\n');
  }
  function fakCsv(s) {
    const q = c => { c = String(c == null ? '' : c); return /[;"\r\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c; };
    const rows = [['Číslo', 'Odběratel', 'Vystaveno', 'DUZP', 'Základ', 'DPH', 'Celkem', 'Stav', 'Úhrada']];
    for (const x of s.inv.all) rows.push([x.n, x.c, fDY(x.iss), fDY(x.d), cz(x.b), cz(x.v), cz(x.t), STN[x.st] || x.st, PMN[x.pm] || x.pm]);
    rows.push([], ['Celkem', `${s.inv.n} faktur`, '', '', cz(s.inv.base), cz(s.inv.total - s.inv.base), cz(s.inv.total)]);
    for (const v of s.inv.vat) rows.push([`DPH ${v.rate} %`, '', '', '', cz(v.base), cz(v.vat), cz(v.base + v.vat)]);
    return '﻿' + rows.map(r => r.map(q).join(';')).join('\r\n') + '\r\n';
  }
  function cashText(list) {
    if (!list.length) return '';
    const L = ['Přehled vkladů hotovosti:'];
    for (const c of list) L.push(`${fDY(c.d)}: ${kc0(cashSum(c))}${c.note ? ' – ' + c.note : ''}`);
    if (list.length > 1) L.push(`Celkem: ${kc0(list.reduce((a, c) => a + cashSum(c), 0))}`);
    return L.join('\n');
  }
  function cashOne(c, f) {
    const L = [`Soupis hotovosti – ${f.full || f.name}`, `Datum: ${fDY(c.d)}${c.note ? ' · ' + c.note : ''}`, ''];
    for (const d of DEN) { const n = +(c.den || {})[d] || 0; if (n) L.push(`${d >= 100 ? 'bankovky' : 'mince'} ${d.toLocaleString('cs-CZ')} Kč × ${n} = ${(d * n).toLocaleString('cs-CZ')} Kč`); }
    L.push('', `Celkem: ${kc0(cashSum(c))}`, `Sepsal(a): ${c.by || ''}`);
    return L.join('\n');
  }
  const hello = () => { const h = new Date().getHours(); return h < 12 ? 'Příjemný den' : h < 18 ? 'Příjemné odpoledne' : 'Příjemný večer'; };
  function mailBody(f, m) {
    const fl = fakLast(f.id, m), c = cashOf(f.id, m), parts = [`Dobrý den${f.accName ? ' ' + f.accName : ''},`, '', `posílám doklady za ${mWord(m)}.`];
    if (fl && fl.s.inv.n) parts.push('', fakText(fl.s));
    if (c.length) parts.push('', cashText(c));
    const note = (monthRec(f.id, m).note || '').trim(); if (note) parts.push('', note);
    parts.push('', hello(), sign());
    return parts.join('\n');
  }

  /* ---------- připomínky (rodinný server, jen lidem s Prací) ---------- */
  const nid = s => String(s).toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 80);
  async function note(id, to, title, body, at) {
    if (!Sync.linked || navigator.onLine === false) return;
    try { await Sync.rpc('expres_fam_note', { p_code: Sync.code, p_id: nid(id), p_to: to, p_kind: 'task', p_title: String(title).slice(0, 90), p_body: String(body || '').slice(0, 240), p_url: './?prace', p_at: new Date(Math.max(at, Date.now() + 60e3)).toISOString() }); } catch (e) { /* nic */ }
  }
  async function unnote(id) { if (!Sync.linked || navigator.onLine === false) return; try { await Sync.rpc('expres_fam_note_del', { p_code: Sync.code, p_id: nid(id) }); } catch (e) { /* nic */ } }
  function plan() {
    if (!Sync.linked || navigator.onLine === false || !can()) return;
    const m = closing(), who = team().map(p => p.id);
    const sig = today() + '|' + who.join(',') + '|' + firms().map(f => steps(f).map(s => s.id + s.day + (isDone(f.id, m, s) ? 1 : 0)).join(',')).join(';');
    if (lsGet('jx1:prplan') === sig) return;
    lsSet('jx1:prplan', sig);
    for (const f of firms()) for (const s of steps(f)) {
      const due = dueOf(m, s); if (!due) continue;
      const done = isDone(f.id, m, s);
      for (const pid of who) for (const [w, at, txt] of [['a', new Date(`${due}T08:00:00`).getTime() - 3 * 864e5, `Za ${mWord(m)} – do ${fD(due)} (za 3 dny).`], ['b', new Date(`${due}T08:00:00`).getTime(), `Za ${mWord(m)} – dnes je termín.`]]) {
        const id = `pr:${f.id}:${s.id}:${m.replace('-', '')}:${w}:${pid}`;
        if (!done && at > Date.now()) note(id, pid, `💼 ${f.name}: ${s.t}`, txt, at); else unnote(id);
      }
    }
  }
  let planT = 0;
  const planSoon = () => { clearTimeout(planT); planT = setTimeout(plan, 1500); };

  /* ---------- zobrazení ---------- */
  const chip = (i) => (i.done ? '' : !i.due ? '' : `<span class="prdue${i.late ? ' late' : i.soon ? ' soon' : ''}">${i.late ? 'po termínu · ' : ''}do ${fD(i.due)}</span>`);
  const uplOf = f => (f && /^https:\/\/[^\s"'<>]+$/.test(f.upl || '') ? f.upl : '');
  const uplName = f => { try { const h = new URL(uplOf(f)).hostname; return /(^|\.)uol\.cz$/.test(h) ? 'UOL' : h.replace(/^www\./, ''); } catch (e) { return 'účetnictví'; } };
  const impName = f => (/uol\.cz$/i.test(String(f.impTo || '').split('@')[1] || '') ? 'UOL' : 'účetnictví');
  function toolBtn(f, m, s) {
    const a = `data-f="${esc(f.id)}" data-m="${m}"`;
    if (s.k === 'bill' || s.k === 'fak' || s.k === 'pair') return `<button class="btn sm ghost" data-act="prFak" ${a}>🔎 Fakturoid</button>`;
    if (s.k === 'docs') return `<button class="btn sm ghost" data-act="prScan" ${a}>📷 Skenovat</button>`;
    if (s.k === 'cash') return `<button class="btn sm ghost" data-act="prCash" ${a}>💵 Soupis</button>`;
    if (s.k === 'send') return uplOf(f) ? `<button class="btn sm ghost" data-act="prPack" ${a}>📤 Do ${esc(uplName(f))}</button>` : `<button class="btn sm ghost" data-act="prPack" ${a}>📨 Balíček</button>`;
    if (s.k === 'dph') return `<button class="btn sm ghost" data-act="prDph" ${a}>Částka</button>`;
    if (s.k === 'eshop') return f.impTo ? `<button class="btn sm ghost" data-act="prExp" ${a}>📤 Exporty do ${esc(impName(f))}</button>` : f.eshop ? `<a class="btn sm ghost" href="${esc(f.eshop)}" target="_blank" rel="noopener">Otevřít e-shop</a>` : `<button class="btn sm ghost" data-act="prFirm" data-f="${esc(f.id)}">Odkaz na e-shop</button>`;
    return '';
  }
  function stepRow(f, m, i) {
    const s = i.s, sub = subOf(f, m, s);
    return `<div class="prrow${i.done ? ' done' : ''}${i.late ? ' late' : ''}"><button class="rzck" data-act="prTick" data-f="${esc(f.id)}" data-m="${m}" data-s="${esc(s.id)}" aria-pressed="${i.done}" aria-label="${i.done ? 'Zrušit hotovo' : 'Hotovo'}: ${esc(s.t)}">${ic('check')}</button>
      <div class="grow"><b><span aria-hidden="true">${esc(s.emo || '•')}</span> ${esc(s.t)}</b> ${chip(i)}${sub ? `<span class="small mut prsub">${esc(sub)}</span>` : ''}</div><div class="prtool">${toolBtn(f, m, s)}</div></div>`;
  }
  function firmCard(f, m) {
    const p = progress(f, m), pct = p.n ? Math.round(100 * p.done / p.n) : 0;
    return `<section class="prfirm" style="--fc:${esc(f.col || '#1c7ed6')}"><div class="row prhead"><span class="premo" aria-hidden="true">${esc(f.emo || '🏢')}</span><div class="grow"><h3>${esc(f.name)}</h3><span class="small mut">${esc(f.full || '')}</span></div>
      <button class="btn sm ghost" data-act="prFirm" data-f="${esc(f.id)}" aria-label="Nastavení – ${esc(f.name)}">${ic('cog')}</button></div>
      <div class="row prmon"><b class="grow">Uzávěrka za ${esc(mName(m))}</b><span class="small mut">${p.done} z ${p.n}</span></div><div class="mbar"><i style="width:${pct}%"></i></div>
      <div class="prsteps">${p.list.map(i => stepRow(f, m, i)).join('')}</div>
      <div class="acts prfa"><button class="btn sm" data-act="prMonth" data-f="${esc(f.id)}" data-m="${m}">Celý měsíc</button><button class="btn sm ghost" data-act="prScan" data-f="${esc(f.id)}" data-m="${m}">📷 Skenovat doklad</button>${f.id === 'fa' ? `<button class="btn sm ghost" data-act="prFb">📣 Objednávky z FB${fbAsk() ? ` (${fbAsk()})` : ''}</button>${fbHook() ? '<button class="btn sm ghost" data-act="prFbRun">🔄 Načíst z FB</button>' : ''}${typeof Ship !== 'undefined' ? Ship.firmBtn() : ''}` : ''}</div></section>`;
  }
  function monthsTable() {
    const ms = [], cur = mOf(today()); for (let i = 0; i < 12; i++) ms.push(mAdd(cur, -i));
    const F = firms();
    const cell = (f, m) => {
      const p = progress(f, m), sl = sentOf(f.id, m), any = p.done || docsOf(f.id, m).length || cashOf(f.id, m).length || fakLast(f.id, m) || sl.length;
      const late = p.late && m >= START, t = !any ? (m < START ? '—' : late ? 'čeká' : '—') : p.done === p.n ? '✓ hotovo' : `${p.done}/${p.n}${late ? ' ⚠️' : ''}`;
      return `<td><button class="prcell${p.done === p.n && any ? ' ok' : late ? ' late' : ''}" data-act="prMonth" data-f="${esc(f.id)}" data-m="${m}" aria-label="${esc(f.name)}, ${esc(mName(m))}: ${esc(t)}">${esc(t)}${sl.length ? '<span class="small"> 📨</span>' : ''}</button></td>`;
    };
    return `<section class="sec"><h2>Měsíce</h2><p class="small mut">U každého měsíce je vidět, co je hotové a co se odeslalo účetní. Klepnutím otevřete náhled.</p><div class="prtw"><table class="prtbl"><thead><tr><th>Měsíc</th>${F.map(f => `<th>${esc(f.emo || '')} ${esc(f.name)}</th>`).join('')}</tr></thead><tbody>${ms.map(m => `<tr><th>${esc(mName(m))}</th>${F.map(f => cell(f, m)).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  }
  function settingsHTML() {
    const d = data(), t = team();
    const fak = d.fak ? `<p>Připojeno${d.fak.user ? ' (' + esc(d.fak.user) + ')' : ''}: ${d.fak.accounts.map(a => esc(a.name)).join(', ') || 'bez účtů'}.</p><div class="acts"><button class="btn sm ghost" data-act="prFakOff">Odpojit Fakturoid</button></div>` : `<p class="small mut">Souhrn za měsíc, nezaplacené faktury, chybějící čísla a nespárované platby rovnou v aplikaci. Jen čtení – ve Fakturoidu se nic nemění.</p><div class="acts"><button class="btn sm" data-act="prFakOn">Připojit Fakturoid</button></div>`;
    return `<section class="sec"><h2>Nastavení Práce</h2>
      <div class="prset"><h3>🧾 Fakturoid</h3>${fak}</div>
      <div class="prset"><h3>🔒 Kdo Práci vidí</h3><p>${t.length ? esc(t.map(p => p.name).join(' a ')) : 'jen správce'}. Ostatní ji v aplikaci nevidí a její data nejsou v rodinných datech.${Acct.isAdmin() ? ' Měnit to jde v Rodině → Přístupy (Kdo co smí).' : ''}</p>
      <p class="small mut" id="prSv">${esc(svNote())}</p></div>
      <div class="prset"><h3>✍️ Podpis v e-mailech</h3><div class="row" style="gap:8px"><input class="inp grow" id="prSign" value="${esc(sign())}" maxlength="60" aria-label="Podpis v e-mailech"><button class="btn sm" data-act="prSignSave">Uložit</button></div></div></section>`;
  }
  function overview() {
    const m = closing(), t = team();
    return `<div class="row" style="align-items:center"><h1 class="grow">Práce</h1><span class="prlock small">🔒 ${t.length ? esc(t.map(p => p.name).join(' a ')) : 'soukromé'}</span></div>
      ${firms().map(f => firmCard(f, m)).join('')}${monthsTable()}${settingsHTML()}`;
  }
  function monthView(f, m) {
    const p = progress(f, m), fl = fakLast(f.id, m), docs = docsOf(f.id, m), cash = cashOf(f.id, m), sl = sentOf(f.id, m), r = monthRec(f.id, m);
    const a = `data-f="${esc(f.id)}" data-m="${m}"`;
    const fakBox = !data().fak ? `<p class="small mut">Fakturoid není připojený.</p><button class="btn sm" data-act="prFakOn">Připojit Fakturoid</button>`
      : !f.fak ? `<p class="small mut">Vyberte, který účet ve Fakturoidu patří k firmě ${esc(f.name)}.</p><button class="btn sm" data-act="prFirm" data-f="${esc(f.id)}">Vybrat účet</button>`
      : fl ? `<div class="prkpis">${kpiH(fl.s.inv.n, 'faktur')}${kpiH(kc0(fl.s.inv.total), 'celkem s DPH')}${kpiH(kc0(fl.s.inv.total - fl.s.inv.base), 'DPH')}</div><p class="small mut">Načteno ${fD(dk(fl.at))} ${new Date(fl.at).toTimeString().slice(0, 5)}. DUZP v ${esc(mLoc(m))}${fl.s.inv.issued.length ? ', vystavené ' + fl.s.inv.issued.map(fD).join(', ') : ''}.</p><button class="btn sm" data-act="prFak" ${a}>Otevřít kontrolu</button>`
      : `<button class="btn sm" data-act="prFak" ${a}>Načíst z Fakturoidu</button>`;
    return `<div class="row" style="align-items:center;gap:8px"><button class="btn sm ghost" data-act="prBack" aria-label="Zpět na Práci">${ic('back')}</button><h1 class="grow">${esc(f.emo || '')} ${esc(f.name)} · ${esc(mName(m))}</h1></div>
      <div class="row prmnav"><button class="btn sm ghost" data-act="prMonth" data-f="${esc(f.id)}" data-m="${mAdd(m, -1)}">‹ ${esc(mName(mAdd(m, -1)))}</button><span class="grow"></span>${mAdd(m, 1) <= mOf(today()) ? `<button class="btn sm ghost" data-act="prMonth" data-f="${esc(f.id)}" data-m="${mAdd(m, 1)}">${esc(mName(mAdd(m, 1)))} ›</button>` : ''}</div>
      <section class="sec"><h2>Kroky <span class="small mut">${p.done} z ${p.n}</span></h2><div class="prsteps">${p.list.map(i => stepRow(f, m, i)).join('')}</div></section>
      <section class="sec"><h2>🧾 Faktury za ${esc(mWord(m))}</h2>${fakBox}</section>
      <section class="sec"><h2>📷 Doklady <span class="small mut">${docs.length}</span></h2>${docs.length ? `<div class="prdocs">${docs.map(x => `<div class="prdoc">${x.thumb ? `<img src="${esc(x.thumb)}" alt="">` : '<span class="prdi">📄</span>'}<div class="grow"><b>${esc(x.name)}</b><span class="small mut">${x.pages ? x.pages + ' str. · ' : ''}${size(x.size || 0)} · ${esc(x.by || '')} ${fD(dk(x.at))}</span></div><button class="btn sm ghost" data-act="prDocOpen" data-id="${esc(x.id)}">Zobrazit</button><button class="btn sm ghost" data-act="prDocDel" data-id="${esc(x.id)}" aria-label="Smazat ${esc(x.name)}">${ic('trash')}</button></div>`).join('')}</div>` : '<p class="small mut">Zatím žádné. Doklad vyfotíte tlačítkem Skenovat – uloží se jako PDF.</p>'}<div class="acts"><button class="btn sm" data-act="prScan" ${a}>📷 Skenovat doklad</button></div></section>
      <section class="sec"><h2>💵 Hotovost (přehled vkladů)</h2>${cash.length ? `<div class="prdocs">${cash.map(c => `<div class="prdoc"><span class="prdi">💵</span><div class="grow"><b>${fDY(c.d)} · ${kc0(cashSum(c))}</b><span class="small mut">${esc(c.note || '')} ${esc(c.by || '')}</span></div><button class="btn sm ghost" data-act="prCash" ${a} data-id="${esc(c.id)}">Otevřít</button></div>`).join('')}</div><p><b>Celkem ${kc0(cash.reduce((s, c) => s + cashSum(c), 0))}</b></p>` : '<p class="small mut">Zatím žádný soupis.</p>'}<div class="acts"><button class="btn sm ghost" data-act="prCash" ${a}>Nový soupis hotovosti</button></div></section>
      ${f.id === 'myc' ? `<section class="sec"><h2>🏦 Banka (Fio)</h2><p class="small mut">Pohyby za ${esc(mWord(m))} z Fio účtu Myčky (přes Servis, jen čtení): vklady hotovosti proti soupisům, platby daní, příjmy bez VS.</p><button class="btn sm" data-act="prBank" ${a}>Otevřít banku</button></section>` : ''}
      <section class="sec"><h2>🏛️ DPH</h2><p>${r.dph ? `K platbě <b>${kc0(r.dph)}</b>.` : 'Částku k platbě pošle účetní s přiznáním (kolem 18.).'} <button class="btn sm ghost" data-act="prDph" ${a}>${r.dph ? 'Změnit' : 'Zapsat částku'}</button></p></section>
      <section class="sec"><h2>📝 Poznámka pro účetní</h2><textarea class="inp" id="prNote" rows="3" maxlength="1500" placeholder="Co má účetní vědět (připojí se k e-mailu)">${esc(r.note || '')}</textarea><div class="acts"><button class="btn sm ghost" data-act="prNoteSave" ${a}>Uložit poznámku</button></div></section>
      ${uplOf(f) ? `<section class="sec"><h2>📤 Doklady do ${esc(uplName(f))}</h2>${sl.length ? `<p class="small">Nahráno: ${sl.map(l => `${fDY(dk(l.at))} ${esc(l.by || '')} (${l.n} souborů${l.via === 'upl' ? '' : ', ' + esc(l.via || '')})`).join('; ')}</p>` : ''}<p class="small mut">Doklady se nahrávají do účetnictví ${esc(uplName(f))}${f.accName ? ` (${esc(f.accName)})` : ''}. Aplikace je připraví ke stažení a otevře ${esc(uplName(f))}.</p><button class="btn" data-act="prPack" ${a}>Připravit a nahrát</button></section>`
        : `<section class="sec"><h2>📨 Balíček pro účetní</h2>${sl.length ? `<p class="small">Odesláno: ${sl.map(l => `${fDY(dk(l.at))} ${esc(l.by || '')} (${l.n} příloh, ${size(l.size || 0)}${l.via === 'srv' ? '' : ', ' + esc(l.via || '')})`).join('; ')}</p>` : ''}<p class="small mut">Náhled e-mailu „${esc(mCap(m))} doklady“ s doklady, souhrnem faktur a přehledem vkladů. Komu: ${esc(f.acc || '–')}.</p><button class="btn" data-act="prPack" ${a}>Náhled a odeslání</button></section>`}`;
  }
  const kpiH = (v, l) => `<div class="kpi"><b>${esc(String(v))}</b><span>${esc(l)}</span></div>`;

  /* ---------- Facebook: prodejní příspěvky ze skupin (data od Groka nebo ručně) ----------
     Skupiny Meta pro aplikace zavřela (Groups API od 2024), proto se příspěvky s komentáři vkládají jako JSON od Groka
     (prompt je v aplikaci) nebo ručně. Odpovídá se na Facebooku: aplikace text zkopíruje a otevře originál.
     Stav komentáře: new = nevyřešeno, replied = odpovězeno (čeká), done = vyřešeno. Nové vložení nové komentáře doplní,
     stavy nechá. Naše odpověď pod komentářem (typ „nase“) ho označí jako odpovězený. */
  /* pravidla a formát JSONu – společné pro chat s Grokem (odpověď se vloží ručně) i pro rutinu Grok bota (pošle ji sám) */
  const GROK_R = [
    'Nic si nevymýšlej. Co v podkladech není, nech prázdné ("") nebo null.',
    'Každý příspěvek je jedna položka v "prispevky". "url" je odkaz na příspěvek (… → Kopírovat odkaz, nebo adresa příspěvku v prohlížeči). Když ho nemáš, dej "" a do "poznamka" napiš "chybí odkaz".',
    'Přepiš všechny komentáře i odpovědi, od nejstaršího. Odpovědi prodávající (autorky příspěvku nebo stránky e-shopu) označ "typ": "nase".',
    'U ostatních komentářů urči "typ": "objednavka" (chce koupit nebo rezervovat – „beru“, „chci“, „rezervuji“, „mám zájem“, velikost, počet), "dotaz" (ptá se na cenu, velikost, rozměry, poštovné, dostupnost) nebo "jine".',
    'U objednávky vyplň "objednavka": zbozi, velikost, pocet, cena – jen to, co z komentáře nebo příspěvku jasně plyne.',
    '"kdy" piš jako RRRR-MM-DDTHH:MM, když je čas vidět přesně; jinak tak, jak ho ukazuje Facebook („2 h“, „včera“).',
    'Jména piš přesně jako na Facebooku. "url" u komentáře vyplň, jen když ho máš.',
    'Stejný příspěvek klidně pošli znovu celý i s novými komentáři – aplikace si nové komentáře doplní a vyřešené nechá vyřešené.'
  ];
  const GROK_F = `{
  "zdroj": "grok",
  "verze": 1,
  "prispevky": [
    {
      "url": "https://www.facebook.com/groups/…/posts/…",
      "skupina": "Název skupiny",
      "autor": "Kdo příspěvek vložil",
      "datum": "2026-12-12",
      "nazev": "Krátký název zboží",
      "cena": "450 Kč",
      "text": "Text příspěvku, nejvýš 300 znaků",
      "poznamka": "",
      "komentare": [
        { "kdo": "Jméno Příjmení", "kdy": "2026-12-12T18:40", "text": "Beru M", "typ": "objednavka",
          "objednavka": { "zbozi": "šaty", "velikost": "M", "pocet": 1, "cena": "450 Kč" }, "url": "" }
      ]
    }
  ]
}`;
  const GROK = `Jsi asistent e-shopu s oblečením. Dostaneš snímky obrazovky, zkopírovaný text nebo odkazy na prodejní příspěvky z Facebooku (příspěvky ve skupinách) i s komentáři. Převeď je do přesného JSONu pro aplikaci Rodinný expres. Tvoji odpověď do aplikace vložím sám.

Pravidla:
0. Když nemáš snímky, text ani odkazy na příspěvky, které si můžeš otevřít (třeba jen tento prompt nebo „udělej import“), žádný JSON nevytvářej a odpověz jen: „Pošli mi snímky obrazovky prodejních příspěvků i s komentáři a ke každému odkaz na příspěvek.“
1. Odpověz jen jedním blokem \`\`\`json … \`\`\` – žádný další text.
${GROK_R.map((r, i) => `${i + 2}. ${r}`).join('\n')}

Formát:
${GROK_F}`;
  const hsh = x => { let h = 5381; x = String(x); for (let i = 0; i < x.length; i++) h = ((h << 5) + h + x.charCodeAt(i)) >>> 0; return h.toString(36); };
  const fbUrl = u => { u = String(u || '').trim(); return u.length <= 500 && /^https:\/\/(www\.|m\.|web\.|mbasic\.)?(facebook\.com|fb\.com|fb\.watch)\/[^\s"'<>]*$/i.test(u) ? u : ''; };
  function fbKey(url, x) {
    const u = fbUrl(url);
    if (u) {
      const g = /groups\/([^/?#]+)\/(?:posts|permalink)\/([^/?#]+)/.exec(u); if (g) return 'g' + hsh(g[1]) + hsh(g[2]);
      const st2 = /story_fbid=([^&#]+)/.exec(u) || /\/posts\/([^/?#]+)/.exec(u) || /fbid=([^&#]+)/.exec(u); if (st2) return 'p' + hsh(st2[1]);
      return 'u' + hsh(u.replace(/[?#].*$/, ''));
    }
    return 'x' + hsh(`${x.skupina || ''}|${x.nazev || ''}|${String(x.text || '').slice(0, 60)}`);
  }
  const ckeyOf = c => 'c' + hsh(`${String(c.kdo || '').trim().toLowerCase()}|${String(c.text || '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 120)}`);
  const fbD = () => data().fb;
  const fbPosts = () => Object.values(fbD().posts).filter(x => x && !x.del);
  const isAsk = c => c.typ === 'objednavka' || c.typ === 'dotaz';
  const fbOpenC = x => Object.values(x.c || {}).filter(c => isAsk(c) && c.st !== 'done');
  const fbIsOpen = x => !x.done && fbOpenC(x).length > 0;
  const fbLast = x => Math.max(x.at || 0, ...Object.values(x.c || {}).map(c => c.seen || 0));
  const fbAsk = () => fbPosts().reduce((a, x) => a + (x.done ? 0 : fbOpenC(x).length), 0);
  const s0 = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
  function fbParse(text) {
    let t = String(text || '').trim();
    if (!t) throw new Error('Pole je prázdné – vložte odpověď Groka.');
    if (/pošli mi snímky/i.test(t) && t.indexOf('{') < 0) throw new Error('Grok zatím nedostal žádné příspěvky. Pošlete mu snímky obrazovky příspěvků s komentáři a odkazy na ně – pak vložte jeho odpověď.');
    const m = /```(?:json)?\s*([\s\S]*?)```/i.exec(t); if (m) t = m[1];
    const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('V textu není JSON od Groka. Zkopírujte celou jeho odpověď – blok, který začíná { a obsahuje „prispevky“.');
    let j; try { j = JSON.parse(t.slice(a, b + 1)); } catch (e) { throw new Error('JSON se nedá přečíst – vložte celou odpověď Groka.'); }
    const L = Array.isArray(j) ? j : Array.isArray(j.prispevky) ? j.prispevky : null;
    if (!L) throw new Error('V odpovědi chybí seznam „prispevky“.');
    /* Grok někdy vrátí jen vzor z promptu – ten se nenačítá */
    const real = L.filter(x => !(x && typeof x === 'object' && (x.nazev === 'Krátký název zboží' || /…/.test(String(x.url || '')))));
    if (!real.length) throw new Error(L.length ? 'Grok poslal jen vzor formátu, ne skutečné příspěvky. Pošlete mu snímky příspěvků s komentáři.' : 'Grok nevrátil žádné příspěvky – poslal jste mu snímky obrazovky s komentáři?');
    return real.slice(0, 300);
  }
  function fbImport(text) {
    const L = fbParse(text), d = fbD(), now = Date.now(); let np = 0, nc = 0, nn = 0;
    for (const x of L) {
      if (!x || typeof x !== 'object') continue;
      const k = fbKey(x.url, x), q = d.posts[k] || (np++, { k, at: now, c: {} });
      const set = (f, v) => { if (v) q[f] = v; };
      set('url', fbUrl(x.url)); set('g', s0(x.skupina, 80)); set('a', s0(x.autor, 60)); set('d', s0(x.datum, 20)); set('t', s0(x.nazev, 100)); set('pr', s0(x.cena, 30)); set('tx', s0(x.text, 400)); q.pn = s0(x.poznamka, 120);
      let lastOur = -1; const added = [];
      (Array.isArray(x.komentare) ? x.komentare : []).slice(0, 500).forEach((c, i) => {
        if (!c || typeof c !== 'object' || !s0(c.text, 1)) return;
        const ck = ckeyOf(c), old = q.c[ck], typ = ['objednavka', 'dotaz', 'nase', 'jine'].includes(c.typ) ? c.typ : 'jine';
        const ob = c.objednavka && typeof c.objednavka === 'object' ? { z: s0(c.objednavka.zbozi, 60), v: s0(c.objednavka.velikost, 20), n: s0(c.objednavka.pocet, 6), c: s0(c.objednavka.cena, 20) } : null;
        if (!old) { nc++; if (isAsk({ typ })) nn++; if (q.done && isAsk({ typ })) q.done = false; }
        q.c[ck] = Object.assign({ k: ck, st: 'new', seen: now + i }, old || {}, { kdo: s0(c.kdo, 60), text: s0(c.text, 600), kdy: s0(c.kdy, 20), typ, o: ob, url: fbUrl(c.url) || (old && old.url) || '' });
        added.push([ck, i]); if (typ === 'nase') lastOur = i;
      });
      for (const [ck, i] of added) { const c = q.c[ck]; if (isAsk(c) && c.st === 'new' && lastOur > i) c.st = 'replied'; }
      q.upd = now; d.posts[k] = q;
    }
    save();
    return { posts: L.length, newPosts: np, newC: nc, newAsk: nn };
  }
  const FST = { new: ['Nevyřešeno', 'n'], replied: ['Odpovězeno', 'r'], done: ['Vyřešeno', 'd'] };
  function fbRow(x, c) {
    const stt = isAsk(c) ? c.st || 'new' : '', o = c.o && (c.o.z || c.o.v || c.o.n) ? [c.o.z, c.o.v && 'vel. ' + c.o.v, c.o.n && c.o.n + ' ks', c.o.c].filter(Boolean).join(', ') : '';
    const a = `data-k="${esc(x.k)}" data-c="${esc(c.k)}"`;
    return `<div class="prfbr t-${esc(c.typ)}${stt ? ' s-' + stt : ''}"><div class="grow"><b>${esc(c.kdo || '?')}</b> <span class="small mut">${esc(c.kdy || '')}${c.typ === 'nase' ? ' · naše odpověď' : c.typ === 'dotaz' ? ' · dotaz' : ''}</span>
      <span class="prfbt">${esc(c.text)}</span>${o ? `<span class="small prfbo">🛍️ ${esc(o)}</span>` : ''}</div>
      ${stt ? `<div class="prfba"><span class="prfbst ${FST[stt][1]}">${FST[stt][0]}</span>${c.typ === 'objednavka' && typeof Ship !== 'undefined' ? Ship.fbBtn(x, c) : ''}<button class="btn sm ghost" data-act="prFbReply" ${a}>Odpovědět</button><button class="rzck" data-act="prFbDone" ${a} aria-pressed="${stt === 'done'}" aria-label="${stt === 'done' ? 'Vrátit mezi nevyřešené' : 'Vyřešeno'}: ${esc(c.kdo || '')}">${ic('check')}</button></div>` : ''}</div>`;
  }
  function fbCard(x) {
    const cs = Object.values(x.c || {}).sort((a, b) => (a.seen || 0) - (b.seen || 0)), open = fbIsOpen(x), oc = fbOpenC(x).length;
    const orders = cs.filter(c => c.typ === 'objednavka').length, q = fold([x.t, x.g, x.a, x.tx, ...cs.map(c => `${c.kdo} ${c.text}`)].join(' '));
    const hide = V.prFbQ && !q.includes(fold(V.prFbQ));
    return `<article class="prfb ${open ? 'open' : 'done'}" id="fb-${esc(x.k)}" data-q="${esc(q)}"${hide ? ' hidden' : ''}>
      <div class="row prfbh"><div class="grow"><b>${esc(x.t || 'Příspěvek')}</b>${x.pr ? ` <span class="prdue">${esc(x.pr)}</span>` : ''}<span class="small mut prsub">${esc([x.g, x.a, x.d].filter(Boolean).join(' · '))}</span></div>
        <span class="prfbst ${open ? 'n' : 'd'}">${open ? `${oc} nevyřešeno` : '✓ vyřešeno'}</span></div>
      ${x.tx ? `<p class="small prfbtx">${esc(x.tx)}</p>` : ''}${x.pn ? `<p class="small prerr">${esc(x.pn)}</p>` : ''}
      <div class="acts prwrap">${x.url ? `<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">Otevřít na FB</a>` : `<button class="btn sm ghost" data-act="prFbEdit" data-k="${esc(x.k)}">Doplnit odkaz</button>`}
        <button class="btn sm ghost" data-act="prFbPost" data-k="${esc(x.k)}">${open ? 'Vše vyřešeno' : 'Znovu otevřít'}</button><button class="btn sm ghost" data-act="prFbEdit" data-k="${esc(x.k)}" aria-label="Upravit příspěvek">${ic('edit')}</button></div>
      ${cs.length ? `<div class="prfbc">${cs.map(c => fbRow(x, c)).join('')}</div>` : '<p class="small mut">Zatím bez komentářů.</p>'}${typeof Ship !== 'undefined' ? Ship.fbList(x) : ''}
      <p class="small mut">${orders} ${orders === 1 ? 'objednávka' : orders > 1 && orders < 5 ? 'objednávky' : 'objednávek'} · ${cs.length} ${cs.length === 1 ? 'komentář' : cs.length > 1 && cs.length < 5 ? 'komentáře' : 'komentářů'}</p></article>`;
  }
  /* jak dostat příspěvky z Facebooku do aplikace – Grok sám na Facebook nevidí, snímky mu dává uživatel */
  const FBHOW = `<ol class="small prhow"><li><b>Prompt pro Groka</b> – zkopírujte ho a vložte do Groka (stačí jednou na začátku konverzace).</li><li>Na Facebooku otevřete prodejní příspěvek, rozbalte komentáře a udělejte <b>snímek obrazovky</b>. Pošlete ho Grokovi a připište <b>odkaz na příspěvek</b> (… → Kopírovat odkaz). Víc příspěvků můžete poslat najednou.</li><li>Grok odpoví blokem JSON – zkopírujte ho (tlačítko Kopírovat u bloku).</li><li>Tady klepněte na <b>Vložit od Groka</b> → <b>Vložit ze schránky</b>.</li></ol><p class="small mut">Grok sám na Facebook nevidí a do aplikace nic nepošle – snímky mu dáváte vy a jeho odpověď vložíte sem.</p>`;
  /* ---------- Grok bot: na svém počítači projde Facebook a pošle příspěvky do schránky aplikace ----------
     Povel dá tlačítko Načíst nové (přes webhook rutiny v Grok Botu, volá ho server) a rutina se v Grok Botu spouští i sama
     každé 3 dny. Když se Facebook 3 dny nekontroloval, aplikace při otevření Práce pošle povel sama. Schránku si aplikace
     vyzvedává při otevření Práce a po povelu každých 45 s (nejdéle 30 minut). */
  const fbHook = () => { const h = fbD().hook; return h && h.blob && !h.off ? h : null; };
  const fbLink = () => { const b = fbD().bot; return b ? `${new URL('grok.html', location.href).href.replace(/[?#].*$/, '')}#k=${b.key}` : ''; };
  const grpList = () => String(fbD().grp || '').split(/\n+/).map(x => x.trim()).filter(Boolean).slice(0, 20);
  async function fbBotKey() { const d = fbD(); if (d.bot && d.bot.key) return d.bot.key; const r = await fn('fbkey', {}); if (!r || !r.ok || !r.key) throw new Error((r && r.err) || 'Klíč pro import se nepodařilo vytvořit.'); d.bot = { key: r.key, at: r.at || Date.now() }; save(); return r.key; }
  function botText() {
    const c = Sync.cfg(), d = fbD(), g = grpList();
    return `Rutina „Facebook → Rodinný expres“ (e-shop Fashion Avenue)

Úkol: na Facebooku najdi objednávky a dotazy pod našimi prodejními příspěvky a pošli je do aplikace Rodinný expres. Na Facebooku nic nepiš, nelajkuj, neodpovídej a nic neměň – jen čti.

1. Na svém počítači otevři v prohlížeči Facebook (jsi přihlášený) a projdi:
${g.length ? g.map(x => '   – ' + x).join('\n') : '   – skupiny a stránky, kde Fashion Avenue prodává (když je neznáš, zeptej se mě a zapamatuj si je)'}
2. Vezmi naše prodejní příspěvky z posledních 14 dní. U každého rozbal všechny komentáře i odpovědi („Zobrazit další komentáře“, „Zobrazit odpovědi“).
3. Sestav JSON podle pravidel a formátu níže.
4. Pošli ho do aplikace z terminálu: ulož do souboru fb.json objekt {"op": "fbin", "key": "${d.bot ? d.bot.key : ''}", "prispevky": [ … ]} a spusť:
   curl -sS -X POST "${c.url}/functions/v1/expres-prace" -H "apikey: ${c.key}" -H "Content-Type: application/json" --data-binary @fb.json
   Odpověď {"ok":true,…} znamená hotovo. Když terminál nejde, otevři v prohlížeči ${fbLink()} , vlož celý JSON do pole a klikni na „Odeslat do aplikace“.
5. Pošli všechny příspěvky z posledních 14 dní, i když se zdá, že nic nového nepřibylo – aplikace si sama pozná, co už má.
6. Nakonec napiš jednou větou, kolik příspěvků a komentářů jsi poslal, nebo co nešlo.
Klíč a odkaz pro import nikomu jinému neposílej.

Pravidla pro JSON:
${GROK_R.map((r, i) => `${i + 1}. ${r}`).join('\n')}

Formát JSONu:
${GROK_F}`;
  }
  let fbPullAt = 0, fbPullBusy = false, fbPoll = null, fbAutoDone = false;
  const stopPoll = () => { if (fbPoll) { clearInterval(fbPoll); fbPoll = null; } };
  /* vyzvednout schránku: příspěvky od Grok bota se načtou stejně jako vložené ručně */
  async function fbPull(o) {
    o = o || {};
    if (fbPullBusy || !can() || !login() || typeof Sync === 'undefined' || !Sync.linked) return 0;
    if (!o.force && Date.now() - fbPullAt < 60e3) return 0;
    fbPullBusy = true; fbPullAt = Date.now();
    try {
      const r = await fn('fbpull', {});
      if (!r || !r.ok || !Array.isArray(r.items) || !r.items.length) { if (o.manual) toast('Od Grok bota zatím nic nepřišlo.'); return 0; }
      let posts = 0, nc = 0, na = 0; const names = [];
      for (const it of r.items) { names.push(it.name); try { const x = fbImport(JSON.stringify({ prispevky: it.prispevky || [] })); posts += x.posts; nc += x.newC; na += x.newAsk; } catch (e) { /* prázdná nebo vadná zásilka se zahodí */ } }
      fbD().last = { at: Date.now(), n: posts, c: nc, a: na }; save();
      try { await fn('fbdone', { names }); } catch (e) { /* smaže se příště */ }
      if (posts) { stopPoll(); toast(`Grok bot poslal ${posts} ${posts === 1 ? 'příspěvek' : posts < 5 ? 'příspěvky' : 'příspěvků'} – nových komentářů ${nc} (objednávek a dotazů ${na}).`); if (V.tab === 'prace') renderTab(); }
      return posts;
    } catch (e) { if (o.manual) toast(e.message); return 0; }
    finally { fbPullBusy = false; }
  }
  function startPoll() { stopPoll(); const t0 = Date.now(); fbPoll = setInterval(() => { if (Date.now() - t0 > 30 * 60e3) { stopPoll(); return; } if (!document.hidden) fbPull({ force: true }); }, 45e3); }
  /* povel Grok botovi: projdi Facebook a pošli nové */
  async function grokRun(auto) {
    const d = fbD(), h = fbHook(); if (!h) { if (!auto) dlgBot(); return; }
    try {
      const r = await fn('grokrun', { blob: h.blob, info: { posledni: d.last ? new Date(d.last.at).toISOString().slice(0, 10) : '', skupiny: grpList() } });
      if (!r || !r.ok) { toast(((r && r.err) || 'Povel se nepodařilo poslat.') + (r && r.relink ? ' Nastavení: Facebook → ⚙ Grok bot.' : '')); return; }
      d.run = { at: Date.now(), by: meName(), auto: !!auto }; save(); /* čas tohohle zařízení – kvůli porovnání s posledním načtením */
      if (V.tab === 'prace') renderTab();
      toast(auto ? 'Facebook se 3 dny nekontroloval – Grok bot dostal povel načíst nové.' : 'Grok bot dostal povel. Nové objednávky se tu objeví, až Facebook projde (obvykle do pár minut).');
      startPoll();
    } catch (e) { toast(e.message); }
  }
  /* při otevření Práce: vyzvednout schránku a po 3 dnech bez kontroly poslat povel */
  function fbAuto() {
    if (!can()) return;
    setTimeout(() => fbPull({}), 600);
    const d = fbD(); if (!fbHook() || fbAutoDone) return;
    const last = Math.max(d.last ? d.last.at : 0, d.run ? d.run.at : 0, d.hook ? d.hook.at : 0);
    if (Date.now() - last > 3 * 864e5) { fbAutoDone = true; setTimeout(() => grokRun(true), 2500); }
  }
  const tm = t => new Date(t).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
  const dayAgo = t => { const n = Math.floor((Date.now() - t) / 864e5); return n <= 0 ? `dnes v ${tm(t)}` : n === 1 ? `včera v ${tm(t)}` : `před ${n} dny`; };
  function fbBotLine() {
    const d = fbD(), h = fbHook(), last = d.last && d.last.at, run = d.run && d.run.at;
    if (!h) return `<p class="small mut">🤖 Grok bot zatím není propojený. Po nastavení (⚙ Grok bot) stačí klepnout na <b>Načíst nové</b> a Grok projde Facebook sám – a každé 3 dny i bez klepnutí.</p>`;
    const wait = run && (!last || run > last) && Date.now() - run < 45 * 60e3, age = last ? Math.floor((Date.now() - last) / 864e5) : null;
    return `<p class="small ${!wait && (age == null || age >= 3) ? 'prwarn1' : 'mut'}">🤖 ${wait ? `Grok bot prochází Facebook (povel ${tm(run)}${d.run.by ? ', ' + esc(d.run.by) : ''}) – nové objednávky se tu objeví samy.` : last ? `Naposledy načteno ${dayAgo(last)} (${d.last.n || 0} ${(d.last.n || 0) === 1 ? 'příspěvek' : (d.last.n || 0) > 1 && (d.last.n || 0) < 5 ? 'příspěvky' : 'příspěvků'}, nových komentářů ${d.last.c || 0}).` : 'Od Grok bota zatím nic nepřišlo.'} Kontrola každé 3 dny.</p>`;
  }
  function dlgBot() {
    const d = fbD(), h = fbHook();
    openDlg(`<h2>🤖 Grok bot – Facebook</h2>
      <p class="small mut">Grok bot na svém počítači projde Facebook a nové objednávky a dotazy pošle rovnou sem. Spustí ho tlačítko <b>Načíst nové</b> (Zuzana i vy) a sám se spouští každé 3 dny.</p>
      <h3 style="margin-top:14px">1. Kde prodáváte</h3>
      <label class="small mut">Skupiny a stránky na Facebooku – každou na řádek (odkaz nebo název)<textarea class="inp" id="pbG" rows="3" maxlength="1500" placeholder="https://www.facebook.com/groups/…">${esc(d.grp || '')}</textarea></label>
      <h3 style="margin-top:14px">2. Rutina v Grok Botu</h3>
      <p class="small">Zkopírujte pokyny a v Grok Botu napište: <i>„Vytvoř rutinu s těmito pokyny. Spouštěj ji každé 3 dny v 9:00 a přidej k ní webhook trigger.“</i> Pak pokyny vložte. Grok Bot musí být na svém počítači přihlášený na Facebooku.</p>
      <div class="acts" style="justify-content:flex-start"><button class="btn" id="pbCopy">📋 Zkopírovat pokyny</button><button class="btn ghost" id="pbShow">Ukázat pokyny</button></div>
      <textarea class="inp" id="pbT" rows="10" readonly hidden spellcheck="false" aria-label="Pokyny pro Grok bota"></textarea>
      <h3 style="margin-top:14px">3. Webhook z rutiny</h3>
      ${h ? `<p class="small">✓ Propojeno (${esc(h.host || '')}) – uložil(a) ${esc(h.by || '')} ${new Date(h.at).toLocaleDateString('cs-CZ')}. Nový webhook zadáte níže.</p>` : '<p class="small">V aplikaci Grok Bot na počítači otevřete rutinu → <b>Webhook</b> a zkopírujte <b>POST to</b> (adresu) a <b>key</b> (klíč). Klíč se uloží zašifrovaný.</p>'}
      <label class="small mut">Adresa (POST to)<input class="inp" id="pbU" type="url" inputmode="url" autocomplete="off" placeholder="https://api2.cursor.sh/automations/webhook/…"></label>
      <label class="small mut">Klíč (key)<input class="inp" id="pbK" type="password" autocomplete="new-password" placeholder="crsr_…"></label>
      <p class="prerr" id="pbE" hidden></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button>${h ? '<button class="btn ghost" id="pbOff">Odpojit</button><button class="btn ghost" id="pbTry">Vyzkoušet povel</button>' : ''}<button class="btn" id="pbSave">Uložit webhook</button></div>`, dd => {
      const er = m => { const e = $('#pbE', dd); e.textContent = m || ''; e.hidden = !m; };
      const g = $('#pbG', dd); g.onchange = () => { const v = g.value.slice(0, 1500); if (v !== (fbD().grp || '')) { fbD().grp = v; fbD().grpAt = Date.now(); save(); } };
      const text = async () => { g.onchange(); await fbBotKey(); return botText(); };
      $('#pbCopy', dd).onclick = async () => { try { const t = await text(); toast((await copyText(t)) ? 'Pokyny pro Grok bota jsou zkopírované.' : 'Kopírování se nepovedlo – klepněte na Ukázat pokyny a zkopírujte je ručně.'); } catch (e) { er(e.message); } };
      $('#pbShow', dd).onclick = async () => { try { const ta = $('#pbT', dd); ta.value = await text(); ta.hidden = false; ta.focus(); ta.select(); } catch (e) { er(e.message); } };
      $('#pbSave', dd).onclick = async () => {
        const url = $('#pbU', dd).value.trim(), key = $('#pbK', dd).value.trim();
        if (!url || !key) { er('Vyplňte adresu i klíč webhooku z rutiny v Grok Botu.'); return; }
        const b = $('#pbSave', dd); b.disabled = true; er('');
        try {
          const r = await fn('grokset', { url, key });
          if (!r || !r.ok) { er((r && r.err) || 'Uložit se nepovedlo.'); return; }
          fbD().hook = { blob: r.blob, host: r.host || '', at: Date.now(), by: meName() }; save();
          closeDlg(); renderTab(); toast('Grok bot je propojený. Tlačítkem Načíst nové mu pošlete povel.');
        } catch (e) { er(e.message); } finally { b.disabled = false; }
      };
      const off = $('#pbOff', dd); if (off) off.onclick = () => confirmDlg('Odpojit Grok bota?', 'Tlačítko Načíst nové přestane fungovat. Rutina v Grok Botu zůstane – můžete ji tam smazat.', 'Odpojit', () => { fbD().hook = { off: true, at: Date.now() }; save(); renderTab(); toast('Grok bot je odpojený.'); });
      const tr = $('#pbTry', dd); if (tr) tr.onclick = () => { closeDlg(); grokRun(false); };
    }, 'Grok bot');
  }
  function fbView() {
    const flt = V.prFbF || 'open';
    const all = fbPosts().sort((a, b) => (fbIsOpen(b) - fbIsOpen(a)) || fbLast(b) - fbLast(a));
    const L = all.filter(x => flt === 'all' || (flt === 'open' ? fbIsOpen(x) : !fbIsOpen(x)));
    const nOpen = all.filter(fbIsOpen).length, nAsk = fbAsk();
    const sb = (v, l) => `<button data-act="prFbF" data-v="${v}" aria-pressed="${flt === v}">${l}</button>`;
    return `<div class="row" style="align-items:center;gap:8px"><button class="btn sm ghost" data-act="prBack" aria-label="Zpět na Práci">${ic('back')}</button><h1 class="grow">📣 Objednávky z Facebooku</h1></div>
      <p class="small mut">Prodejní příspěvky ze skupin a komentáře pod nimi. Data pošle Grok bot (Načíst nové), nebo vložíte odpověď Groka z chatu, případně je zapíšete ručně. Odpovídá se na Facebooku – aplikace text zkopíruje a otevře originál.</p>
      <div class="acts prwrap"><button class="btn sm" data-act="prFbRun">🔄 Načíst nové z Facebooku</button><button class="btn sm ghost" data-act="prFbBot">⚙ Grok bot</button><button class="btn sm ghost" data-act="prFbImp">Vložit od Groka</button><button class="btn sm ghost" data-act="prFbPrompt">Prompt pro Groka</button><button class="btn sm ghost" data-act="prFbAdd">+ Příspěvek ručně</button>${typeof Ship !== 'undefined' ? Ship.fbTop() : ''}</div>
      ${fbBotLine()}
      <div class="seg prfbseg">${sb('open', `Nevyřešené (${nOpen})`)}${sb('done', 'Vyřešené')}${sb('all', 'Vše')}</div>
      <input class="inp" id="prFbQ" type="search" placeholder="Hledat jméno, zboží, skupinu…" value="${esc(V.prFbQ || '')}" aria-label="Hledat v příspěvcích" style="margin-top:10px">
      ${nAsk ? `<p class="prwarn1">Čeká ${nAsk} ${nAsk === 1 ? 'objednávka nebo dotaz' : nAsk < 5 ? 'objednávky a dotazy' : 'objednávek a dotazů'} v ${nOpen} ${nOpen === 1 ? 'příspěvku' : 'příspěvcích'}.</p>` : ''}
      <div class="prfbl">${L.length ? L.map(fbCard).join('') : (all.length ? '<p class="small mut">Tady nic není.</p>' : `<div class="card"><h3>Jak na to</h3><p class="small"><b>S Grok botem (samo):</b> jednou nastavte ⚙ Grok bot – pak stačí klepnout na <b>Načíst nové z Facebooku</b> a Grok projde Facebook sám, každé 3 dny i bez klepnutí.</p><p class="small" style="margin-top:8px"><b>Ručně přes chat s Grokem:</b></p>${FBHOW}</div>`)}</div>`;
  }
  function fbFilterQ(v) { const q = fold(v || ''); $$('.prfb').forEach(a => { a.hidden = !!q && !(a.dataset.q || '').includes(q); }); }
  function view() {
    if (!can()) return '<p>Práce je soukromá.</p>';
    svLoad(); if (!sv.busy && Date.now() - sv.at > 30000) setTimeout(syncNow, 50);
    fbAuto();
    if (V.prShip && typeof Ship !== 'undefined') return Ship.view();
    if (V.prFb) return fbView();
    const f = V.prF ? firmOf(V.prF) : null;
    if (f && /^\d{4}-\d{2}$/.test(V.prM || '')) return monthView(f, V.prM);
    return overview();
  }
  function homeInfo() {
    if (!can()) return { lines: [], n: 0 };
    const m = closing(), lines = []; let n = 0;
    for (const f of firms()) {
      const p = progress(f, m), open = p.list.filter(x => !x.done);
      n += p.late + p.soon;
      if (f.id === 'fa' && typeof Ship !== 'undefined') { const h = Ship.homeLine(); if (h) { n += h.n; lines.push({ t: `${f.name}: ${h.t}`, hot: h.hot }); } }
      if (f.id === 'fa' && fbHook()) { const d = fbD(), lt = Math.max(d.last ? d.last.at : 0, d.run ? d.run.at : 0, d.hook.at || 0), k = Math.floor((Date.now() - lt) / 864e5); if (k >= 3) lines.push({ t: `${f.name}: Facebook se nekontroloval ${k} ${k < 5 ? 'dny' : 'dní'}`, hot: true }); }
      if (f.id === 'fa' && fbAsk()) { n += fbAsk(); lines.push({ t: `${f.name}: ${fbAsk()} z Facebooku čeká`, hot: true }); continue; }
      if (!open.length) { lines.push({ t: `${f.name}: ${mWord(m)} hotový ✓` }); continue; }
      const nx = open.filter(x => x.due).sort((a, b) => a.due.localeCompare(b.due))[0] || open[0];
      lines.push({ t: `${f.name}: ${nx.s.t}${nx.due ? ` do ${fD(nx.due)}` : ''}${nx.late ? ' ⚠️' : ''}`, hot: nx.late || nx.soon });
    }
    return { lines, n };
  }

  /* ---------- dialogy ---------- */
  async function dlgFak(f, m) {
    const d = data();
    if (!d.fak) return dlgConnect();
    if (!f.fak) return dlgFirm(f);
    const show = (fl, busy, err) => {
      const s = fl ? fl.s : null, x = s ? s.inv : null;
      const warn = [];
      if (x && x.gaps.length) warn.push(`⚠️ V číselné řadě chybí: ${x.gaps.join(', ')}`);
      if (x && x.cancelled) warn.push(`Stornované faktury: ${x.cancelled}`);
      if (s && unpairedOf(fl)) warn.push(`🔗 Nespárované platby ve Fakturoidu: ${unpairedOf(fl)}`);
      if (s) for (const t of s.todos) if (!/unpaired|nesp/i.test(t.name + ' ' + t.t)) warn.push(`${t.t || t.name}${t.n > 1 ? ` (${t.n}×)` : ''}`);
      const list = (L, id, title) => (L.length ? `<details class="prdet"><summary>${esc(title)}</summary><div class="prfl">${L.map(r => `<a class="prfi" href="${esc(r.u || '#')}" target="_blank" rel="noopener"><b>${esc(r.n)}</b><span class="grow">${esc(r.c)}</span><span>${kc(r.s != null ? r.s : r.t)}</span>${r.due ? `<span class="small mut">spl. ${fD(r.due)}</span>` : ''}</a>`).join('')}</div></details>` : '');
      openDlg(`<h2>🔎 Fakturoid – ${esc(f.name)}, ${esc(mName(m))}</h2>
        ${err ? `<p class="prerr">${esc(err)}</p>` : ''}${busy ? '<p class="mut">Načítám z Fakturoidu…</p>' : ''}
        ${s ? `${x.n ? `<div class="prkpis">${kpiH(x.n, 'faktur')}${kpiH(kc0(x.base), 'základ')}${kpiH(kc0(x.total - x.base), 'DPH')}${kpiH(kc0(x.total), 'celkem')}</div>
          <p class="small mut">Faktury s DUZP v ${esc(mLoc(m))}${x.issued.length ? ', vystavené ' + x.issued.map(fD).join(', ') : ''}. Načteno ${new Date(fl.at).toLocaleString('cs-CZ')}.</p>
          ${x.vat.length ? `<table class="prvat"><tr><th>DPH</th><th>Základ</th><th>Daň</th></tr>${x.vat.map(v => `<tr><td>${v.rate} %</td><td>${kc(v.base)}</td><td>${kc(v.vat)}</td></tr>`).join('')}</table>` : ''}
          <p>Nezaplacené z měsíce: <b>${x.unpaid.n}</b> (${kc(x.unpaid.sum)})${x.cash.n ? ` · hotově: ${x.cash.n} (${kc(x.cash.sum)})` : ''}</p>`
          : `<p>Ve Fakturoidu zatím nejsou žádné faktury za ${esc(mWord(m))} (DUZP v ${esc(mLoc(m))}). Fakturuje se po konci měsíce, obvykle do 10.</p>`}
          ${warn.length ? `<ul class="prwarn">${warn.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="prok">✓ Bez upozornění.</p>'}
          <p>Po splatnosti celkem (všechny měsíce): <b>${s.overdue.n}</b>${s.overdue.n ? ` (${kc(s.overdue.sum)})` : ''}</p>
          ${list(x.unpaid.list, 'u', `Nezaplacené z ${mGen(m)} (${x.unpaid.n})`)}${list(s.overdue.list, 'o', `Po splatnosti (${s.overdue.n})`)}${list(x.all.map(r => ({ n: r.n, c: r.c, t: r.t, u: r.u })), 'a', `Všechny faktury za ${mWord(m)} (${x.n})`)}
          ${s.exp.n ? `<p class="small mut">Náklady s DUZP v ${esc(mLoc(m))}: ${s.exp.n} (${kc(s.exp.total)}), nezaplacené ${s.exp.unpaid}.</p>` : ''}` : ''}
        <div class="acts prwrap">${s && x.n ? `<button class="btn ghost" id="prCsv">Stáhnout CSV</button><button class="btn ghost" id="prCopy">Zkopírovat souhrn</button>` : ''}<button class="btn ghost" id="prReload"${busy ? ' disabled' : ''}>Načíst znovu</button><a class="btn ghost" href="https://app.fakturoid.cz/${esc(f.fak)}/invoices" target="_blank" rel="noopener">Otevřít Fakturoid</a>
          ${s ? `<button class="btn" id="prChecked">Zkontrolováno ✓</button>` : ''}<button class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, dd => {
        const go = async () => { show(fakLast(f.id, m), true); try { const r = await loadMonth(f, m); show(r, false); renderTab(); } catch (e) { show(fakLast(f.id, m), false, e.message); } };
        const rl = $('#prReload', dd); if (rl) rl.onclick = go;
        const cs = $('#prCsv', dd); if (cs) cs.onclick = () => download(new Blob([fakCsv(s)], { type: 'text/csv;charset=utf-8' }), `Faktury ${fileSafe(f.name)} ${m}.csv`);
        const cp = $('#prCopy', dd); if (cp) cp.onclick = async () => toast((await copyText(fakText(s))) ? 'Souhrn je zkopírovaný.' : 'Kopírování se nepovedlo.');
        const ck = $('#prChecked', dd); if (ck) ck.onclick = () => { for (const st2 of steps(f)) if (st2.k === 'fak' || (st2.k === 'bill' && x && x.n)) setDone(f.id, m, st2.id, true); closeDlg(); renderTab(); toast('Kontrola zapsaná.'); };
        if (!fl && !busy && !err) go();
      }, 'Fakturoid');
    };
    show(fakLast(f.id, m), false);
  }
  function dlgConnect() {
    openDlg(`<h2>🧾 Připojit Fakturoid</h2>
      <ol class="prol"><li>Ve Fakturoidu otevřete <b>Nastavení → Uživatelský účet</b>.</li><li>Dole u <b>API</b> vytvořte nový přístup – dostanete <b>Client ID</b> a <b>Client Secret</b>.</li><li>Obojí sem zkopírujte.</li></ol>
      <label class="small mut" for="prCid">Client ID</label><input class="inp" id="prCid" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200">
      <label class="small mut" for="prCs" style="display:block;margin-top:10px">Client Secret</label><input class="inp" id="prCs" type="password" autocomplete="new-password" autocapitalize="off" spellcheck="false" maxlength="200">
      <p class="small mut">Server přístup jen vyzkouší a vrátí ho sem zašifrovaný – v aplikaci ani na serveru nezůstane čitelně. Fakturoid se jen čte: faktury, náklady a upozornění. Nic se v něm nevystaví ani nezmění.</p>
      <p class="prerr" id="prCe" hidden></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="prCgo">Připojit</button></div>`, d => {
      $('#prCgo', d).onclick = async () => {
        const b = $('#prCgo', d), e = $('#prCe', d); b.disabled = true; b.textContent = 'Zkouším…'; e.hidden = true;
        try {
          const j = await fn('connect', { cid: $('#prCid', d).value.trim(), csec: $('#prCs', d).value.trim() });
          if (!j.ok) throw new Error(j.err || 'Nepovedlo se.');
          const dd = data(); dd.fak = { blob: j.blob, accounts: j.accounts || [], user: j.user || '', at: j.at || Date.now() };
          /* jediný účet ve Fakturoidu → patří Myčce (Wash Technology) */
          for (const a of dd.fak.accounts) { const f = dd.firms.find(x => !x.fak && (fold(a.name).includes(fold(x.full).split(' ')[0]) || fold(a.name).includes(fold(x.name)))); if (f) { f.fak = a.slug; f.upd = Date.now(); delete f.def; } }
          if (dd.fak.accounts.length === 1 && !dd.firms.some(x => x.fak)) { const f = dd.firms.find(x => x.id === 'myc') || dd.firms[0]; if (f) { f.fak = dd.fak.accounts[0].slug; f.upd = Date.now(); delete f.def; } }
          save(); closeDlg(); renderTab();
          toast(`Fakturoid připojený: ${dd.fak.accounts.map(a => a.name).join(', ')}`);
        } catch (er) { e.textContent = er.message; e.hidden = false; b.disabled = false; b.textContent = 'Připojit'; }
      };
    }, 'Připojit Fakturoid');
  }
  function dlgFirm(f) {
    const d = data(), acc = d.fak ? d.fak.accounts : [];
    const ks = Object.keys(KINDS);
    const stepsEd = () => steps(f).map((s, i) => `<div class="prsed" data-i="${i}"><input class="inp" data-k="emo" value="${esc(s.emo || '')}" maxlength="4" aria-label="Ikona" style="width:56px"><input class="inp grow" data-k="t" value="${esc(s.t)}" maxlength="80" aria-label="Krok"><input class="inp" data-k="day" type="number" min="0" max="31" value="${s.day || ''}" placeholder="den" aria-label="Termín – den v dalším měsíci" style="width:72px"><select class="inp" data-k="k" aria-label="Druh" style="width:auto">${ks.map(k => `<option value="${k}"${s.k === k ? ' selected' : ''}>${esc(KINDS[k])}</option>`).join('')}</select><button class="btn sm ghost" data-del="${i}" aria-label="Smazat krok">${ic('trash')}</button></div>`).join('');
    openDlg(`<h2>${esc(f.emo || '')} ${esc(f.name)} – nastavení</h2>
      <div class="prgrid"><label class="small mut">Název<input class="inp" id="pfN" value="${esc(f.name)}" maxlength="40"></label><label class="small mut">Firma (do e-mailů)<input class="inp" id="pfF" value="${esc(f.full || '')}" maxlength="80"></label>
      <label class="small mut">E-mail účetní<input class="inp" id="pfA" type="email" value="${esc(f.acc || '')}" maxlength="120"></label><label class="small mut">Oslovení<input class="inp" id="pfAn" value="${esc(f.accName || '')}" maxlength="40" placeholder="paní Kykalová"></label>
      <label class="small mut">Účet ve Fakturoidu<select class="inp" id="pfK"><option value="">– žádný –</option>${acc.map(a => `<option value="${esc(a.slug)}"${f.fak === a.slug ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
      <label class="small mut">Odkaz na e-shop (administrace)<input class="inp" id="pfE" type="url" value="${esc(f.eshop || '')}" maxlength="300" placeholder="https://"></label>
      <label class="small mut">Doklady se nahrávají do (odkaz na účetnictví online)<input class="inp" id="pfU" type="url" value="${esc(f.upl || '')}" maxlength="300" placeholder="prázdné = posílají se e-mailem"></label>
      <label class="small mut">Exporty z e-shopu posílat na (e-mail importu)<input class="inp" id="pfIt" type="email" value="${esc(f.impTo || '')}" maxlength="120" placeholder="např. adresa pro import v účetnictví"></label>
      <label class="small mut">Předmět e-mailu s exporty<input class="inp" id="pfIs" value="${esc(f.impSubj || '')}" maxlength="80" placeholder="${esc(f.name)}"></label>
      <label class="small mut">Psát z účtu Gmail (nepovinné)<input class="inp" id="pfIf" type="email" value="${esc(f.impFrom || '')}" maxlength="120" placeholder="kvůli tlačítku Napsat v Gmailu"></label></div>
      ${!d.fak ? '<p class="small mut">Účet ve Fakturoidu půjde vybrat po připojení Fakturoidu.</p>' : ''}
      <h3 style="margin-top:16px">Kroky uzávěrky</h3><p class="small mut">Den = termín v následujícím měsíci (DPH 23 = do 23. dalšího měsíce). Prázdný den = bez termínu.</p>
      <div id="pfS">${stepsEd()}</div><div class="acts"><button class="btn sm ghost" id="pfAdd">+ Přidat krok</button><button class="btn sm ghost" id="pfRst">Výchozí kroky</button></div>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="pfOk">Uložit</button></div>`, dd => {
      let L = steps(f).map(s => Object.assign({}, s));
      const read = () => { $$('.prsed', dd).forEach(r => { const s = L[+r.dataset.i]; if (!s) return; s.emo = $('[data-k=emo]', r).value.trim().slice(0, 4); s.t = $('[data-k=t]', r).value.trim().slice(0, 80) || s.t; s.day = Math.max(0, Math.min(31, parseInt($('[data-k=day]', r).value, 10) || 0)); s.k = $('[data-k=k]', r).value; }); };
      const redraw = () => { const save0 = data().steps[f.id]; data().steps[f.id] = L; $('#pfS', dd).innerHTML = stepsEd(); data().steps[f.id] = save0; };
      $('#pfS', dd).addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; read(); L.splice(+b.dataset.del, 1); redraw(); });
      $('#pfAdd', dd).onclick = () => { read(); L.push(st('k' + rid().slice(-5), '•', 'Nový krok', 0, '', '')); redraw(); };
      $('#pfRst', dd).onclick = () => { L = (STEPS0[f.id] || []).map(s => Object.assign({}, s)); redraw(); };
      $('#pfOk', dd).onclick = () => {
        read();
        f.name = $('#pfN', dd).value.trim() || f.name; f.full = $('#pfF', dd).value.trim(); f.acc = $('#pfA', dd).value.trim(); f.accName = $('#pfAn', dd).value.trim();
        f.fak = $('#pfK', dd).value; const e = $('#pfE', dd).value.trim(); f.eshop = /^https:\/\//.test(e) ? e : '';
        const u = $('#pfU', dd).value.trim(); f.upl = /^https:\/\/[^\s"'<>]+$/.test(u) ? u : '';
        const em = v => (/^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(v) ? v : '');
        f.impTo = em($('#pfIt', dd).value.trim()); f.impSubj = $('#pfIs', dd).value.trim().slice(0, 80); f.impFrom = em($('#pfIf', dd).value.trim());
        f.upd = Date.now(); delete f.def; data().steps[f.id] = L.filter(s => s.t); data().stepsAt[f.id] = Date.now(); save(); closeDlg(); renderTab(); toast('Uloženo.');
      };
    }, 'Nastavení firmy');
  }
  function dlgScan(f, m) {
    const pages = []; let bw = true;
    const name0 = `${today()} doklad ${docsOf(f.id, m).length + 1}`;
    openDlg(`<h2>📷 Doklad – ${esc(f.name)}, ${esc(mName(m))}</h2>
      <div class="prsrc"><label class="btn" for="prCam">📷 Vyfotit telefonem</label><input type="file" id="prCam" accept="image/*" capture="environment" hidden>
        <label class="btn ghost" for="prFile">🖨️ Ze skeneru nebo souboru</label><input type="file" id="prFile" accept="image/*,application/pdf" multiple hidden></div>
      <div class="prdrop" id="prDrop"><span>Sem jde soubory ze skeneru i přetáhnout myší.</span></div>
      <details class="prhow"><summary>Jak skenovat domácím skenerem</summary><p class="small">Naskenujte doklad v aplikaci skeneru (HP Smart, Epson, Canon, Brother… nebo Windows Skener) do PDF nebo JPG a uložte ho. Tady pak klepněte na Ze skeneru nebo souboru a vyberte ho – jde vybrat i víc souborů najednou. Stránky jako JPG se spojí do jednoho PDF, hotové PDF se uloží tak, jak je.</p></details>
      <div class="prpages" id="prPg"></div>
      <div class="prswrow"><button type="button" class="upsw" role="switch" id="prBw" aria-checked="true" aria-labelledby="prBwL"><span></span></button><label id="prBwL" for="prBw">Černobíle – menší a čitelnější <span class="small mut">(fotky; u skeneru můžete vypnout)</span></label></div>
      <label class="small mut" for="prDn" style="display:block;margin-top:10px">Název</label><input class="inp" id="prDn" value="${esc(name0)}" maxlength="80">
      <div class="chips" id="prKind">${['Účtenka', 'Přijatá faktura', 'Pokladní doklad', 'Bankovní výpis', 'Jiné'].map(k => `<button type="button" class="chip" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>
      <p class="small mut" id="prSt"></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="prSave" disabled>Uložit doklad</button></div>`, d => {
      const draw = () => { $('#prPg', d).innerHTML = pages.map((p, i) => `<div class="prpg">${p.thumb ? `<img src="${p.thumb}" alt="Strana ${i + 1}">` : `<span>📄 ${esc(p.name || 'PDF')}</span>`}<button type="button" class="btn sm ghost" data-rm="${i}" aria-label="Odebrat stranu ${i + 1}">${ic('x')}</button></div>`).join(''); $('#prSave', d).disabled = !pages.length; $('#prSt', d).textContent = pages.length ? `${pages.length} ${pages.length === 1 ? 'strana' : pages.length < 5 ? 'strany' : 'stran'} · ${size(pages.reduce((a, p) => a + p.blob.size, 0))}` : ''; };
      const add = async files => {
        $('#prSt', d).textContent = 'Zpracovávám…';
        for (const file of files) {
          try {
            if (file.type === 'application/pdf') pages.push({ pdf: true, blob: file, name: file.name, w: 0, h: 0, thumb: '' });
            else pages.push(await page(file, bw));
          } catch (e) { toast('Tuhle fotku se nepovedlo načíst.'); }
        }
        draw();
      };
      $('#prCam', d).addEventListener('change', e => { add([...e.target.files]); e.target.value = ''; });
      $('#prFile', d).addEventListener('change', e => { add([...e.target.files]); e.target.value = ''; });
      $('#prPg', d).addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { pages.splice(+b.dataset.rm, 1); draw(); } });
      $('#prBw', d).addEventListener('click', () => { bw = !bw; $('#prBw', d).setAttribute('aria-checked', String(bw)); });
      const dz = $('#prDrop', d);
      d.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('on'); });
      d.addEventListener('dragleave', e => { if (!d.contains(e.relatedTarget)) dz.classList.remove('on'); });
      d.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('on'); const fs = [...(e.dataTransfer && e.dataTransfer.files || [])].filter(f => /^image\/|^application\/pdf$/.test(f.type)); if (fs.length) add(fs); else toast('Přetáhněte PDF nebo obrázek.'); });
      $('#prKind', d).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const n = $('#prDn', d); n.value = `${today()} ${b.dataset.k.toLowerCase()} ${docsOf(f.id, m).length + 1}`; $$('#prKind .chip', d).forEach(x => x.classList.toggle('on', x === b)); });
      $('#prSave', d).onclick = async () => {
        const b = $('#prSave', d); b.disabled = true; b.textContent = 'Ukládám…';
        try {
          const nm = ($('#prDn', d).value.trim() || name0).slice(0, 80);
          const imgs = pages.filter(p => !p.pdf), pdfs = pages.filter(p => p.pdf);
          const out = [];
          if (imgs.length) out.push({ blob: await pdf(imgs), name: nm, pages: imgs.length, thumb: imgs[0].thumb });
          pdfs.forEach((p, i) => { const base = String(p.name || '').replace(/\.pdf$/i, '').trim().slice(0, 60); out.push({ blob: p.blob, name: pdfs.length === 1 && !imgs.length ? nm : base ? `${today()} ${base}` : `${nm} ${i + 1}`, pages: 0, thumb: '' }); });
          for (const o of out) {
            const id = 'doc-' + rid();
            await blobPut(id, o.blob);
            data().docs[id] = { id, f: f.id, m, name: o.name, type: 'application/pdf', size: o.blob.size, pages: o.pages, thumb: o.thumb && o.thumb.length < 40000 ? o.thumb : '', at: Date.now(), by: meName() };
          }
          save(); closeDlg(); renderTab(); toast(out.length > 1 ? `Uloženo ${out.length} dokladů.` : 'Doklad je uložený.'); upDocs();
        } catch (e) { toast('Uložit se nepovedlo: ' + (e.message || e)); b.disabled = false; b.textContent = 'Uložit doklad'; }
      };
      draw();
    }, 'Skenovat doklad');
  }
  function dlgCash(f, m, id) {
    const d = data(), c0 = id && d.cash[id] ? d.cash[id] : null;
    const c = c0 ? JSON.parse(JSON.stringify(c0)) : { id: 'cash-' + rid(), f: f.id, m, d: today(), den: {}, note: '', by: meName(), at: Date.now() }; /* m = uzávěrka, ke které patří (hotovost za listopad se odváží v prosinci) */
    const rowH = dn => `<div class="prden"><span>${dn.toLocaleString('cs-CZ')} Kč</span><button type="button" class="btn sm ghost" data-dn="${dn}" data-d="-1" aria-label="Ubrat ${dn} Kč">−</button><input class="inp" type="number" min="0" max="9999" inputmode="numeric" data-dn="${dn}" value="${(c.den || {})[dn] || ''}" placeholder="0" aria-label="Počet – ${dn} Kč"><button type="button" class="btn sm ghost" data-dn="${dn}" data-d="1" aria-label="Přidat ${dn} Kč">+</button><b data-sum="${dn}"></b></div>`;
    openDlg(`<h2>💵 Soupis hotovosti – ${esc(f.name)}</h2>
      <div class="prgrid"><label class="small mut">Datum<input class="inp" type="date" id="pcD" value="${esc(c.d)}"></label><label class="small mut">Poznámka<input class="inp" id="pcN" value="${esc(c.note || '')}" maxlength="80" placeholder="např. tržby 1.–12. 12."></label></div>
      <h3>Bankovky</h3>${DEN.filter(x => x >= 100).map(rowH).join('')}<h3>Mince</h3>${DEN.filter(x => x < 100).map(rowH).join('')}
      <p class="prtot">Celkem: <b id="pcT"></b></p>
      <div class="acts prwrap">${c0 ? '<button class="btn ghost badb" id="pcDel">Smazat</button>' : ''}<button class="btn ghost" id="pcCopy">Zkopírovat pro banku</button><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="pcOk">Uložit</button></div>`, dd => {
      const read = () => { c.d = $('#pcD', dd).value || today(); c.note = $('#pcN', dd).value.trim().slice(0, 80); c.den = {}; $$('input[data-dn]', dd).forEach(i => { const n = Math.max(0, Math.min(9999, parseInt(i.value, 10) || 0)); if (n) c.den[i.dataset.dn] = n; }); };
      const upd = () => { read(); $$('[data-sum]', dd).forEach(b => { const dn = +b.dataset.sum, n = c.den[dn] || 0; b.textContent = n ? (dn * n).toLocaleString('cs-CZ') + ' Kč' : ''; }); $('#pcT', dd).textContent = kc0(cashSum(c)); };
      dd.addEventListener('input', e => { if (e.target.matches('input[data-dn]')) upd(); });
      dd.addEventListener('click', e => { const b = e.target.closest('button[data-dn]'); if (!b) return; const i = $(`input[data-dn="${b.dataset.dn}"]`, dd); i.value = Math.max(0, (parseInt(i.value, 10) || 0) + +b.dataset.d) || ''; upd(); });
      $('#pcOk', dd).onclick = () => { read(); if (!cashSum(c)) { toast('Zadejte počty bankovek nebo mincí.'); return; } c.by = c.by || meName(); c.at = c.at || Date.now(); c.upd = Date.now(); data().cash[c.id] = c; save(); closeDlg(); renderTab(); toast(`Soupis uložený: ${kc0(cashSum(c))}`); };
      $('#pcCopy', dd).onclick = async () => { read(); toast((await copyText(cashOne(c, f))) ? 'Soupis je zkopírovaný.' : 'Kopírování se nepovedlo.'); };
      const del = $('#pcDel', dd); if (del) del.onclick = () => confirmDlg('Smazat soupis?', `${fDY(c.d)} · ${kc0(cashSum(c0))}`, 'Smazat', () => { data().cash[c.id] = Object.assign({}, c0, { del: true, upd: Date.now() }); save(); renderTab(); }, 'Nechat', true);
      upd();
    }, 'Soupis hotovosti');
  }
  function dlgDph(f, m) {
    const r = monthRec(f.id, m);
    openDlg(`<h2>🏛️ DPH za ${esc(mName(m))}</h2><p class="small mut">Částku k platbě píše účetní do e-mailu s přiznáním („K platbě vychází …“).</p>
      <label class="small mut" for="pdA">K platbě (Kč)</label><input class="inp" id="pdA" type="number" min="0" step="1" inputmode="numeric" value="${r.dph || ''}">
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="pdOk">Uložit</button></div>`, d => {
      $('#pdOk', d).onclick = () => { const v = Math.max(0, Math.round(+$('#pdA', d).value || 0)); data().months[mk(f.id, m)] = Object.assign({}, monthRec(f.id, m), { dph: v, upd: Date.now() }); save(); closeDlg(); renderTab(); };
    }, 'DPH');
  }
  /* rozbor exportu dokladů (XML pro Pohodu): faktury nebo dobropisy, měna, počet dokladů, rozsah dat */
  async function expInfo(x, m) {
    let t = ''; try { t = await x.blob.text(); } catch (e) { return null; }
    if (!/dataPack|<(?:\w+:)?invoice[\s>]/.test(t.slice(0, 20000)) && !/\.xml$/i.test(x.name)) return null;
    const n = (t.match(/<(?:\w+:)?invoice(?=[\s>])/g) || []).length;
    const credit = /creditnot/i.test(x.name) || /issuedCreditNotice/.test(t);
    const fc = /<(?:\w+:)?foreignCurrency[\s>][\s\S]*?<(?:\w+:)?ids>\s*([A-Z]{3})\s*</.exec(t);
    let ds = [...t.matchAll(/<(?:\w+:)?dateTax>(\d{4}-\d{2}-\d{2})/g)].map(r => r[1]);
    if (!ds.length) ds = [...t.matchAll(/<(?:\w+:)?date>(\d{4}-\d{2}-\d{2})/g)].map(r => r[1]);
    ds.sort();
    return { kind: credit ? 'dobropisy' : 'faktury', cur: fc ? fc[1] : n ? 'CZK' : '', n, from: ds[0] || '', to: ds[ds.length - 1] || '', out: ds.filter(d => d.slice(0, 7) !== m).length };
  }
  /* exporty dokladů z e-shopu: e-mail na adresu importu účetnictví s daným předmětem a bez textu – naimportuje je stroj */
  function dlgExp(f, m) {
    const to = f.impTo, subj = f.impSubj || f.name, un = impName(f), files = [], st0 = steps(f).find(s => s.k === 'eshop'), lk = mk(f.id, m) + '|imp';
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subj)}${f.impFrom ? '&authuser=' + encodeURIComponent(f.impFrom) : ''}`;
    const log = (via, n, sz) => { const sl = data().sent[lk] = (data().sent[lk] || []).slice(); sl.push({ at: Date.now(), by: meName(), to, n, size: sz, via }); if (st0) setDone(f.id, m, st0.id, true); else save(); };
    const prev = data().sent[lk] || [];
    openDlg(`<h2>📤 Exporty z e-shopu do ${esc(un)} – ${esc(mName(m))}</h2>
      <ol class="small"><li>V e-shopu stáhněte exporty dokladů za ${esc(mName(m))} pro Pohodu: faktury v CZK a v EUR (stormware_invoices) a dobropisy v CZK a v EUR (stormware_creditNotes).${f.eshop ? ` <a href="${esc(f.eshop)}" target="_blank" rel="noopener">Otevřít e-shop</a>` : ''}</li><li>Soubory sem přetáhněte nebo vyberte.</li><li>Odešlou se na <b>${esc(to)}</b> s předmětem „${esc(subj)}“ a bez textu – ${esc(un)} je naimportuje sám.</li></ol>
      ${prev.length ? `<p class="small prok">Už odesláno: ${prev.map(l => `${fDY(dk(l.at))} ${esc(l.by || '')} (${l.n} souborů)`).join('; ')}</p>` : ''}
      <input class="inp" type="file" id="peF" multiple accept=".xml,.zip,.csv,.isdoc,.pdf,application/xml,text/xml" aria-label="Exporty z e-shopu">
      <div class="prdrop" id="peDrop"><span>Sem jde soubory i přetáhnout myší.</span></div>
      <div id="peL" class="prfiles" style="margin-top:8px"></div><div class="small" id="peC"></div><p class="small" id="peW"></p>
      <p class="small mut" id="peI">Zjišťuji, jestli jde posílat přímo z aplikace…</p>
      <div class="acts prwrap"><button class="btn ghost" data-act="dlgClose">Zavřít</button><a class="btn ghost" id="peG" href="${esc(gmail)}" target="_blank" rel="noopener">Napsat v Gmailu</a><button class="btn ghost" id="peM">Odesláno ručně</button><button class="btn" id="peS" disabled>Odeslat do ${esc(un)}</button></div>`, d => {
      let mi = null;
      const fd = s => (s ? fD(s) : '');
      const draw = () => {
        const tot = files.reduce((a, x) => a + x.blob.size, 0), nm = files.map(x => fold(x.name)), w = [];
        $('#peL', d).innerHTML = files.map((x, i) => { const a = x.info; return `<div class="prbr"><span class="grow">${esc(x.name)}${a ? `<span class="small mut"> · ${a.kind === 'dobropisy' ? 'dobropisy' : 'faktury'}${a.cur ? ' ' + esc(a.cur) : ''} · ${a.n} ${a.n === 1 ? 'doklad' : a.n > 1 && a.n < 5 ? 'doklady' : 'dokladů'}${a.from ? ` · ${fd(a.from)}${a.to !== a.from ? '–' + fd(a.to) : ''}` : ''}</span>` : ''}</span><span class="small mut">${size(x.blob.size)}</span><button type="button" class="btn sm ghost" data-rm="${i}" aria-label="Odebrat ${esc(x.name)}">×</button></div>`; }).join('');
        /* kontrola: faktury a dobropisy v CZK i v EUR (prázdný export měnu nemá – započte se jako ten chybějící) */
        const inf = files.map(x => x.info).filter(Boolean), used = new Set();
        const pick = (k, c) => { let i = inf.findIndex((a, j) => !used.has(j) && a.kind === k && a.cur === c); if (i < 0) i = inf.findIndex((a, j) => !used.has(j) && a.kind === k && !a.n); if (i >= 0) used.add(i); return i < 0 ? null : inf[i]; };
        const C = files.length ? [['faktury', 'CZK'], ['faktury', 'EUR'], ['dobropisy', 'CZK'], ['dobropisy', 'EUR']].map(([k, c]) => { const a = pick(k, c); return `<span class="prbr" style="display:inline-flex;margin:3px 4px 0 0">${a ? (a.n ? '✓' : '○') : '⚠️'} ${k === 'faktury' ? 'Faktury' : 'Dobropisy'} ${c}${a ? (a.n ? ` (${a.n})` : ' – prázdný') : ' – chybí'}</span>`; }).join('') : '';
        $('#peC', d).innerHTML = C;
        for (const x of files) if (x.info && x.info.out) w.push(`⚠️ ${x.name}: ${x.info.out} ${x.info.out === 1 ? 'doklad je' : 'dokladů je'} mimo ${mName(m)} – je export za správný měsíc?`);
        if (files.length && !nm.some(n => /invoice|faktur/.test(n)) && !inf.some(a => a.kind === 'faktury')) w.push('⚠️ Mezi soubory nejsou faktury (stormware_invoices).');
        if (tot > 24 * 1048576) w.push('⚠️ Soubory mají přes 24 MB.');
        $('#peW', d).textContent = w.join(' ');
        $('#peS', d).disabled = !files.length || !mi || !mi.ok || tot > 24 * 1048576;
      };
      const add = list => { for (const fl of Array.from(list || [])) { if (files.length >= 20) break; if (!files.some(x => x.name === fl.name && x.blob.size === fl.size)) { const x = { name: String(fl.name || 'export.xml').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').trim().slice(0, 120) || 'export.xml', blob: fl, info: null }; files.push(x); expInfo(x, m).then(a => { x.info = a; if ($('#peL', d)) draw(); }); } } draw(); }; /* původní názvy – podle nich může účetnictví poznat druh dokladů */
      $('#peF', d).onchange = e => { add(e.target.files); e.target.value = ''; };
      const dz = $('#peDrop', d);
      dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('on'); }); dz.addEventListener('dragleave', () => dz.classList.remove('on'));
      dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('on'); add(e.dataTransfer && e.dataTransfer.files); });
      $('#peL', d).addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(+b.dataset.rm, 1); draw(); } });
      $('#peM', d).onclick = () => confirmDlg(`Odesláno do ${un}?`, `${f.name} · ${mName(m)} – krok se odškrtne.`, 'Ano, odesláno', () => { log('ručně', files.length, files.reduce((a, x) => a + x.blob.size, 0)); renderTab(); toast('Zapsáno.'); }, 'Zpět');
      $('#peS', d).onclick = () => confirmDlg(`Odeslat do ${un}?`, `${to} · „${subj}“ · ${files.length} souborů`, 'Odeslat', async () => {
        toast('Odesílám…');
        try { const j = await fn('send', { to, subject: subj, text: '' }, files.map(x => ({ name: x.name, blob: x.blob }))); if (!j.ok) throw new Error(j.err || 'Nepovedlo se.'); log('srv', files.length, files.reduce((a, x) => a + x.blob.size, 0)); renderTab(); toast(`Odesláno na ${to}.`); }
        catch (e) { toast('Neodesláno: ' + e.message); }
      }, 'Zpět');
      mailInfo().then(x => { mi = x; const i = $('#peI', d); if (!i) return; i.textContent = x.ok ? `Odešle se z ${x.from}.` : 'Odesílání přímo z aplikace se ještě zapíná (na serveru chybí heslo pro aplikace Gmailu). Zatím: Napsat v Gmailu – adresa a předmět se vyplní, soubory jen přiložíte. Pak Odesláno ručně.'; draw(); });
      draw();
    }, 'Exporty z e-shopu');
  }
  async function packFiles(f, m, opts) {
    const out = [];
    for (const x of docsOf(f.id, m)) { if (opts.skip && opts.skip.has(x.id)) continue; const b = await docBlob(x); if (b) out.push({ id: x.id, name: fileSafe(x.name) + '.pdf', blob: b }); }
    const fl = fakLast(f.id, m); if (fl && fl.s.inv.n && !(opts.skip && opts.skip.has('fak'))) out.push({ id: 'fak', name: `Faktury ${mCap(m)} ${m.slice(0, 4)}.csv`.normalize('NFC'), blob: new Blob([fakCsv(fl.s)], { type: 'text/csv;charset=utf-8' }) });
    const c = cashOf(f.id, m); if (c.length && !(opts.skip && opts.skip.has('cash'))) out.push({ id: 'cash', name: `Prehled vkladu ${m}.txt`, blob: new Blob(['﻿' + c.map(x => cashOne(x, f)).join('\n\n---\n\n')], { type: 'text/plain;charset=utf-8' }) });
    /* stejné názvy příloh odlišit */
    const seen = {}; for (const x of out) { const k = x.name.toLowerCase(); if (seen[k]) x.name = x.name.replace(/(\.[a-z]+)$/i, ` (${++seen[k]})$1`); else seen[k] = 1; }
    return out;
  }
  async function dlgPack(f, m) {
    const skip = new Set();
    const subj0 = `${mCap(m)} doklady`;
    const cur = { to: f.acc || '', subject: subj0, text: mailBody(f, m) };
    let mi = { ok: false, from: '' };
    const render0 = async () => {
      const dl = $('#dlg .dlg'); if (dl && $('#ppTo', dl)) { cur.to = $('#ppTo', dl).value; cur.subject = $('#ppS', dl).value; cur.text = $('#ppB', dl).value; }
      const files = await packFiles(f, m, {}), tot = files.filter(x => !skip.has(x.id)).reduce((a, x) => a + x.blob.size, 0);
      const docsN = docsOf(f.id, m).length, fl = fakLast(f.id, m), c = cashOf(f.id, m);
      const miss = [];
      if (!docsN) miss.push('zatím žádné doklady');
      if (data().fak && f.fak && !fl) miss.push('souhrn z Fakturoidu není načtený');
      if (f.id === 'myc' && !c.length) miss.push('žádný soupis hotovosti');
      if (uplOf(f)) { uplDlg(f, m, files, tot, miss); return; }
      openDlg(`<h2>📨 ${esc(f.name)} – ${esc(mName(m))} pro účetní</h2>
        ${miss.length ? `<p class="prwarn1">Zkontrolujte: ${esc(miss.join(', '))}.</p>` : '<p class="prok">✓ Doklady, souhrn faktur i hotovost jsou připravené.</p>'}
        <label class="small mut" for="ppTo">Komu</label><input class="inp" id="ppTo" type="email" value="${esc(cur.to)}" maxlength="120">
        <label class="small mut" for="ppS" style="display:block;margin-top:8px">Předmět</label><input class="inp" id="ppS" value="${esc(cur.subject)}" maxlength="120">
        <label class="small mut" for="ppB" style="display:block;margin-top:8px">Text</label><textarea class="inp" id="ppB" rows="9" maxlength="4000">${esc(cur.text)}</textarea>
        <h3>Přílohy <span class="small mut">${files.length - skip.size} · ${size(tot)}</span></h3>
        ${files.length ? `<div class="prfiles">${files.map(x => `<button type="button" class="prfile" role="switch" aria-checked="${!skip.has(x.id)}" data-id="${esc(x.id)}"><span class="grow">${esc(x.name)}</span><span class="small mut">${size(x.blob.size)}</span></button>`).join('')}</div>` : '<p class="small mut">Žádné přílohy.</p>'}
        ${tot > 24 * 1048576 ? '<p class="prerr">Přílohy mají přes 24 MB – e-mail by neodešel. Rozdělte je (vypněte část a pošlete dvakrát).</p>' : ''}
        <p class="small mut" id="ppInfo">${mi.ok ? `Odešle se z ${esc(mi.from)} – jako dosud, s přílohami.` : 'Odeslání přímo z aplikace se ještě zapíná na serveru. Zatím: Sdílet (telefon) nebo Stáhnout ZIP a Otevřít e-mail.'}</p>
        <div class="acts prwrap"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn ghost" id="ppZip">Stáhnout ZIP</button><button class="btn ghost" id="ppMail">Otevřít e-mail</button>${navigator.canShare ? '<button class="btn ghost" id="ppShare">Sdílet</button>' : ''}<button class="btn" id="ppSend"${mi.ok && tot <= 24 * 1048576 ? '' : ' disabled'}>Odeslat účetní</button></div>`, d => {
        const vals = () => ({ to: $('#ppTo', d).value.trim(), subject: $('#ppS', d).value.trim() || subj0, text: $('#ppB', d).value });
        const chosen = async () => (await packFiles(f, m, { skip }));
        const log = (via, files) => { const sl = data().sent[mk(f.id, m)] = sentOf(f.id, m).slice(); sl.push({ at: Date.now(), by: meName(), to: vals().to, n: files.length, size: files.reduce((a, x) => a + x.blob.size, 0), via }); save(); };
        $$('.prfile', d).forEach(b => b.addEventListener('click', () => { const id = b.dataset.id; if (skip.has(id)) skip.delete(id); else skip.add(id); render0(); }));
        $('#ppZip', d).onclick = async () => { const fs = await chosen(); if (!fs.length) { toast('Žádné přílohy.'); return; } download(await zip(fs), `${fileSafe(f.name)} ${m} doklady.zip`); };
        $('#ppMail', d).onclick = () => { const v = vals(); location.href = `mailto:${encodeURIComponent(v.to)}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(v.text.slice(0, 1800))}`; };
        const sh = $('#ppShare', d); if (sh) sh.onclick = async () => {
          const v = vals(), fs = await chosen(), arr = fs.map(x => new File([x.blob], x.name, { type: x.blob.type || 'application/octet-stream' }));
          const o = { title: v.subject, text: v.text, files: arr };
          try { if (arr.length && navigator.canShare(o)) { await navigator.share(o); log('sdíleno', fs); closeDlg(); renderTab(); } else { await navigator.share({ title: v.subject, text: v.text }); } } catch (e) { /* zrušeno */ }
        };
        $('#ppSend', d).onclick = async () => {
          const v = vals();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.to)) { toast('Zkontrolujte e-mail účetní.'); return; }
          const fs = await chosen();
          confirmDlg('Odeslat účetní?', `${v.to} · „${v.subject}“ · ${fs.length} příloh (${size(fs.reduce((a, x) => a + x.blob.size, 0))})`, 'Odeslat', async () => {
            toast('Odesílám…');
            try { const j = await fn('send', { to: v.to, subject: v.subject, text: v.text }, fs); if (!j.ok) throw new Error(j.err || 'Nepovedlo se.'); log('srv', fs); renderTab(); toast(`Odesláno: ${v.to}`); }
            catch (e) { toast('Neodesláno: ' + e.message); }
          }, 'Zpět');
        };
      }, 'Balíček pro účetní');
    };
    /* doklady se nenosí e-mailem, ale nahrávají do účetnictví online (např. UOL) */
    const uplDlg = (f, m, files, tot, miss) => {
      const un = uplName(f);
      openDlg(`<h2>📤 ${esc(f.name)} – ${esc(mName(m))} do ${esc(un)}</h2>
        ${miss.length ? `<p class="prwarn1">Zkontrolujte: ${esc(miss.join(', '))}.</p>` : '<p class="prok">✓ Doklady jsou připravené.</p>'}
        <p class="small">Doklady se nahrávají do účetnictví ${esc(un)}${f.accName ? ` – ${esc(f.accName)} je tam uvidí` : ''}. Stáhněte soubory, otevřete ${esc(un)}, nahrajte je a pak klepněte na Nahráno.</p>
        <h3>Soubory <span class="small mut">${files.length - skip.size} · ${size(tot)}</span></h3>
        ${files.length ? `<div class="prfiles">${files.map(x => `<button type="button" class="prfile" role="switch" aria-checked="${!skip.has(x.id)}" data-id="${esc(x.id)}"><span class="grow">${esc(x.name)}</span><span class="small mut">${size(x.blob.size)}</span></button>`).join('')}</div>` : '<p class="small mut">Žádné soubory.</p>'}
        <div class="acts prwrap"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn ghost" id="puZip">Stáhnout ZIP</button><button class="btn ghost" id="puOne">Stáhnout po jednom</button><a class="btn ghost" id="puGo" href="${esc(uplOf(f))}" target="_blank" rel="noopener">Otevřít ${esc(un)}</a><button class="btn" id="puOk">✓ Nahráno do ${esc(un)}</button></div>`, d => {
        const chosen = async () => (await packFiles(f, m, { skip }));
        $$('.prfile', d).forEach(b => b.addEventListener('click', () => { const id = b.dataset.id; if (skip.has(id)) skip.delete(id); else skip.add(id); render0(); }));
        $('#puZip', d).onclick = async () => { const fs = await chosen(); if (!fs.length) { toast('Žádné soubory.'); return; } download(await zip(fs), `${fileSafe(f.name)} ${m} doklady.zip`); };
        $('#puOne', d).onclick = async () => { const fs = await chosen(); if (!fs.length) { toast('Žádné soubory.'); return; } for (const x of fs) { download(x.blob, x.name); await new Promise(r => setTimeout(r, 400)); } };
        $('#puOk', d).onclick = async () => {
          const fs = await chosen();
          confirmDlg(`Nahráno do ${un}?`, `${f.name} · ${mName(m)} · ${fs.length} souborů. Krok se odškrtne.`, 'Ano, nahráno', () => { const sl = data().sent[mk(f.id, m)] = sentOf(f.id, m).slice(); sl.push({ at: Date.now(), by: meName(), to: un, n: fs.length, size: fs.reduce((a, x) => a + x.blob.size, 0), via: 'upl' }); save(); renderTab(); toast(`Zapsáno: nahráno do ${un}.`); }, 'Zpět');
        };
      }, `Doklady do ${un}`);
    };
    await render0();
    if (!uplOf(f)) mailInfo().then(x => { mi = x; if ($('#ppInfo')) render0(); });
  }

  function dlgFbImp() {
    openDlg(`<h2>📣 Vložit od Groka</h2><p class="small mut">Zkopírujte v Grokovi jeho odpověď (blok JSON) a klepněte na <b>Vložit ze schránky</b>. Nové příspěvky a komentáře se přidají, vyřešené zůstanou vyřešené.</p>
      <button class="btn" id="pfbClip" style="margin:10px 0">📋 Vložit ze schránky</button>
      <details class="small"><summary>Nejde to? Vložte text ručně</summary><textarea class="inp" id="pfbT" rows="8" placeholder='{"zdroj":"grok","prispevky":[…]}' spellcheck="false" style="margin-top:6px"></textarea></details><p class="prerr" id="pfbE" hidden></p>
      <details class="small" style="margin-top:8px"><summary>Jak získat odpověď od Groka</summary>${FBHOW}</details>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn ghost" id="pfbGo">Načíst text z pole</button></div>`, d => {
      const er = m => { const e = $('#pfbE', d); e.textContent = m; e.hidden = !m; };
      const go = t => {
        try { const r = fbImport(t); closeDlg(); V.prFb = true; renderTab(); toast(`Načteno: ${r.posts} ${r.posts === 1 ? 'příspěvek' : r.posts > 1 && r.posts < 5 ? 'příspěvky' : 'příspěvků'}, nových komentářů ${r.newC} (objednávek a dotazů ${r.newAsk}).`); }
        catch (e) { er(e.message); }
      };
      $('#pfbGo', d).onclick = () => go($('#pfbT', d).value);
      $('#pfbClip', d).onclick = async () => {
        let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) { t = ''; }
        if (!t) { const dt = $('details', d); if (dt) dt.open = true; er('Schránku se nepodařilo přečíst. Vložte odpověď Groka do pole (podržte prst → Vložit, nebo Ctrl+V) a klepněte na Načíst text z pole.'); const ta = $('#pfbT', d); if (ta) ta.focus(); return; }
        $('#pfbT', d).value = t; go(t);
      };
    }, 'Vložit od Groka');
  }
  function dlgFbPrompt() {
    openDlg(`<h2>🤖 Prompt pro Groka</h2>${FBHOW}
      <textarea class="inp" id="pfbP" rows="12" readonly spellcheck="false">${esc(GROK)}</textarea>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="pfbC">Zkopírovat prompt</button></div>`, d => {
      $('#pfbC', d).onclick = async () => toast((await copyText(GROK)) ? 'Prompt je zkopírovaný.' : 'Kopírování se nepovedlo – označte text a zkopírujte ho ručně.');
    }, 'Prompt pro Groka');
  }
  function dlgFbReply(x, c) {
    const tpl = fbD().tpl;
    openDlg(`<h2>💬 Odpověď – ${esc(c.kdo || '')}</h2><p class="prfbq">„${esc(c.text)}“</p><p class="small mut">${esc(x.t || '')}${x.g ? ' · ' + esc(x.g) : ''}</p>
      <div class="chips" id="pfrT">${tpl.map((t, i) => `<button type="button" class="chip" data-i="${i}">${esc(t.length > 38 ? t.slice(0, 36) + '…' : t)}</button>`).join('')}</div>
      <textarea class="inp" id="pfrX" rows="4" maxlength="800" style="margin-top:8px">${esc(tpl[0] || '')}</textarea>
      <p class="small mut">Facebook odpověď z aplikace neumožňuje: text se zkopíruje, otevře se příspěvek a vy ho vložíte pod komentář.</p>
      <div class="acts prwrap"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn ghost" id="pfrC">Jen zkopírovat</button><button class="btn" id="pfrGo"${x.url || c.url ? '' : ' disabled'}>Zkopírovat a otevřít na FB</button></div>`, d => {
      $('#pfrT', d).addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) $('#pfrX', d).value = tpl[+b.dataset.i]; });
      const mark = () => { if (c.st !== 'done') c.st = 'replied'; c.at = Date.now(); save(); };
      $('#pfrC', d).onclick = async () => { toast((await copyText($('#pfrX', d).value)) ? 'Zkopírováno.' : 'Kopírování se nepovedlo.'); mark(); closeDlg(); renderTab(); };
      $('#pfrGo', d).onclick = async () => { await copyText($('#pfrX', d).value); window.open(c.url || x.url, '_blank', 'noopener'); mark(); closeDlg(); renderTab(); };
    }, 'Odpověď');
  }
  function dlgFbEdit(x0) {
    const x = x0 || { k: '', c: {} };
    openDlg(`<h2>${x0 ? 'Upravit příspěvek' : 'Nový příspěvek'}</h2>
      <div class="prgrid"><label class="small mut">Odkaz na příspěvek<input class="inp" id="pfeU" type="url" value="${esc(x.url || '')}" placeholder="https://www.facebook.com/groups/…" maxlength="500"></label>
      <label class="small mut">Skupina<input class="inp" id="pfeG" value="${esc(x.g || '')}" maxlength="80"></label><label class="small mut">Zboží<input class="inp" id="pfeT" value="${esc(x.t || '')}" maxlength="100"></label><label class="small mut">Cena<input class="inp" id="pfeP" value="${esc(x.pr || '')}" maxlength="30"></label></div>
      <h3 style="margin-top:14px">Přidat komentář</h3><div class="prgrid"><label class="small mut">Kdo<input class="inp" id="pfeK" maxlength="60"></label><label class="small mut">Druh<select class="inp" id="pfeY"><option value="objednavka">Objednávka</option><option value="dotaz">Dotaz</option><option value="jine">Jiné</option></select></label></div>
      <label class="small mut" for="pfeX">Text komentáře</label><input class="inp" id="pfeX" maxlength="600">
      <p class="prerr" id="pfeE" hidden></p>
      <div class="acts prwrap">${x0 ? '<button class="btn ghost badb" id="pfeDel">Smazat příspěvek</button>' : ''}<button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="pfeOk">Uložit</button></div>`, d => {
      $('#pfeOk', d).onclick = () => {
        const u = $('#pfeU', d).value.trim(), e = $('#pfeE', d);
        if (u && !fbUrl(u)) { e.textContent = 'Odkaz musí vést na facebook.com.'; e.hidden = false; return; }
        const fbx = fbD(), k = x0 ? x0.k : fbKey(u, { skupina: $('#pfeG', d).value, nazev: $('#pfeT', d).value, text: '' }), q = fbx.posts[k] || x0 || { k, at: Date.now(), c: {} };
        if (x0 && u && fbUrl(u) !== x0.url) { q.url = fbUrl(u); } else if (!x0) q.url = fbUrl(u);
        q.g = s0($('#pfeG', d).value, 80); q.t = s0($('#pfeT', d).value, 100); q.pr = s0($('#pfeP', d).value, 30); q.pn = q.url ? '' : q.pn;
        const kdo = s0($('#pfeK', d).value, 60), tx = s0($('#pfeX', d).value, 600);
        if (tx) { const c = { kdo: kdo || '?', text: tx, typ: $('#pfeY', d).value }; const ck = ckeyOf(c); q.c[ck] = Object.assign({ k: ck, st: 'new', seen: Date.now(), kdy: fD(today()), o: null, url: '' }, q.c[ck] || {}, c); q.done = false; }
        q.k = k; q.upd = Date.now(); fbx.posts[k] = q; save(); closeDlg(); renderTab();
      };
      const del = $('#pfeDel', d); if (del) del.onclick = () => confirmDlg('Smazat příspěvek?', x0.t || x0.url || 'Příspěvek', 'Smazat', () => { fbD().posts[x0.k] = Object.assign({}, x0, { del: true, c: {}, upd: Date.now() }); save(); renderTab(); }, 'Nechat', true);
    }, 'Příspěvek');
  }

  /* ---------- banka: pohyby z Fio účtu Myčky přes Servis (jen čtení) ---------- */
  const BANK = 'https://mylyuujwzcvfsenkhmal.supabase.co/functions/v1/prace-banka';
  const bankC = {};
  const lastDay = m => `${m}-${pad(new Date(+m.slice(0, 4), +m.slice(5), 0).getDate())}`;
  async function bankLoad(m, force) {
    if (!force && bankC[m] && Date.now() - bankC[m].at < 10 * 60e3) return bankC[m].r;
    const lg = login(); if (!lg || !Sync.linked) throw new Error('Na banku je potřeba být přihlášený v rodině.');
    if (navigator.onLine === false) throw new Error('Na banku je potřeba internet.');
    let r; try { r = await fetch(BANK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'pohyby', od: `${m}-01`, do: lastDay(m), login: lg.l, tok: lg.t, code: Sync.code }), credentials: 'omit' }); } catch (e) { throw new Error('Servis neodpovídá. Zkuste to za chvíli.'); }
    const j = await r.json().catch(() => null);
    if (r.status === 403) throw new Error('Servis tomuto účtu banku nepustil.');
    if (!j || !j.ok) throw new Error((j && j.err) || 'Banku se nepodařilo načíst.');
    bankC[m] = { at: Date.now(), r: j }; return j;
  }
  /* vklady hotovosti proti soupisům: stejná částka v okně ±7 dní */
  function bankCheck(r, fid) {
    const P = Array.isArray(r.pohyby) ? r.pohyby : [], amt = x => +x.castka || 0;
    const vk = P.filter(x => /vklad/i.test(x.typ || '') && amt(x) > 0);
    const near = (a, b) => Math.abs(new Date(a + 'T12:00:00') - new Date(b + 'T12:00:00')) <= 7 * 864e5;
    const sou = Object.values(data().cash).filter(c => c && !c.del && c.f === fid && c.d >= r.od && c.d <= r.do);
    const used = new Set(), pairs = [];
    for (const c of sou) { const v = vk.find(x => !used.has(x.id) && Math.round(amt(x)) === Math.round(cashSum(c)) && near(x.datum, c.d)); if (v) used.add(v.id); pairs.push({ c, v: v || null }); }
    return {
      inn: P.filter(x => amt(x) > 0).reduce((a, x) => a + amt(x), 0), out: -P.filter(x => amt(x) < 0).reduce((a, x) => a + amt(x), 0), n: P.length,
      vk, vkSum: vk.reduce((a, x) => a + amt(x), 0), pairs, vkFree: vk.filter(x => !used.has(x.id)),
      cnb: P.filter(x => /\/0710$/.test(String(x.protiucet || ''))), bezVs: P.filter(x => amt(x) > 0 && !x.vs && !/vklad/i.test(x.typ || '')),
    };
  }
  function dlgBank(f, m) {
    const row = x => `<div class="prbr"><span class="small mut">${fD(x.datum)}</span><span class="grow">${esc(x.nazev_protiuctu || x.typ || '')}${x.zprava ? ` <span class="small mut">· ${esc(String(x.zprava).slice(0, 60))}</span>` : ''}${x.vs ? ` <span class="small mut">· VS ${esc(x.vs)}</span>` : ''}</span><b class="${(+x.castka || 0) < 0 ? 'prneg' : 'prpos'}">${kc(x.castka)}</b></div>`;
    const show = (r, busy, err) => {
      const k = r ? bankCheck(r, f.id) : null;
      openDlg(`<h2>🏦 Banka – ${esc(f.name)}, ${esc(mName(m))}</h2>${err ? `<p class="prerr">${esc(err)}</p>` : ''}${busy ? '<p class="mut">Načítám pohyby z Fio (přes Servis)…</p>' : ''}
        ${k ? `<div class="prkpis">${kpiH(kc0(k.inn), 'příjmy')}${kpiH(kc0(k.out), 'výdaje')}${kpiH(k.n, 'pohybů')}</div>
          <p class="small mut">Fio účet ze Servisu${r.stav && r.stav.stazeno_do ? `, staženo do ${fDY(r.stav.stazeno_do)}` : ''}${r.zust && r.zust.konec ? ` · zůstatek ${fD(r.zust.konec.datum)} ${kc0(r.zust.konec.zustatek)}` : ''}.${r.stav && r.stav.chyba ? ' ⚠️ ' + esc(r.stav.chyba) : ''}</p>
          <h3>💵 Vklady hotovosti a soupisy</h3>
          ${k.pairs.length ? k.pairs.map(p => `<p>${p.v ? '✓' : '⚠️'} Soupis ${fD(p.c.d)} · ${kc0(cashSum(p.c))} ${p.v ? `= vklad ${fD(p.v.datum)}` : '– vklad v bance zatím není'}</p>`).join('') : '<p class="small mut">V tomhle měsíci žádný soupis hotovosti.</p>'}
          ${k.vkFree.length ? `<p class="prwarn1">Vklady bez soupisu: ${k.vkFree.map(x => `${fD(x.datum)} ${kc0(x.castka)}`).join(', ')}</p>` : ''}
          <p class="small">Vklady celkem: <b>${kc0(k.vkSum)}</b> (${k.vk.length}×)</p>
          ${k.cnb.length ? `<h3>🏛️ Platby ČNB (daně, pojistné)</h3>${k.cnb.map(row).join('')}` : ''}
          ${k.bezVs.length ? `<details class="prdet"><summary>Příjmy bez variabilního symbolu (${k.bezVs.length})</summary><div class="prfl">${k.bezVs.map(row).join('')}</div></details>` : ''}
          <details class="prdet"><summary>Všechny pohyby (${k.n})</summary><div class="prfl">${(r.pohyby || []).map(row).join('')}</div></details>` : ''}
        <div class="acts prwrap"><button class="btn ghost" id="pbR"${busy ? ' disabled' : ''}>Načíst znovu</button><button class="btn" data-act="dlgClose">Zavřít</button></div>`, d => {
        const go = async force => { show(r, true); try { const x = await bankLoad(m, force); show(x, false); } catch (e) { show(r, false, e.message); } };
        $('#pbR', d).onclick = () => go(true);
        if (!r && !busy && !err) go(false);
      }, 'Banka');
    };
    show(bankC[m] ? bankC[m].r : null, false);
  }

  /* ---------- akce ---------- */
  const F = el => firmOf(el.dataset.f);
  const M = el => (/^\d{4}-\d{2}$/.test(el.dataset.m || '') ? el.dataset.m : closing());
  const acts = {
    prTick: el => { const f = F(el); if (!f) return; const m = M(el), s = steps(f).find(x => x.id === el.dataset.s); if (!s) return; setDone(f.id, m, s.id, !isDone(f.id, m, s)); renderTab(); },
    prMonth: el => { const f = F(el); if (!f) return; closeDlg(); V.prF = f.id; V.prM = M(el); renderTab(); window.scrollTo(0, 0); },
    prBack: () => { V.prF = ''; V.prM = ''; V.prFb = false; V.prShip = false; renderTab(); window.scrollTo(0, 0); },
    prFb: () => { closeDlg(); V.prFb = true; V.prShip = false; V.prF = ''; V.prM = ''; renderTab(); window.scrollTo(0, 0); fbPull({ force: Date.now() - fbPullAt > 15e3 }); },
    prFbRun: () => grokRun(false),
    prFbBot: () => dlgBot(),
    prFbF: el => { V.prFbF = el.dataset.v; renderTab(); },
    prFbImp: () => dlgFbImp(),
    prFbPrompt: () => dlgFbPrompt(),
    prFbAdd: () => dlgFbEdit(null),
    prFbEdit: el => dlgFbEdit(fbD().posts[el.dataset.k] || null),
    prFbPost: el => { const x = fbD().posts[el.dataset.k]; if (!x) return; if (fbIsOpen(x)) { x.done = true; for (const c of Object.values(x.c || {})) if (isAsk(c)) c.st = 'done'; } else x.done = false; x.upd = Date.now(); save(); renderTab(); },
    prFbDone: el => { const x = fbD().posts[el.dataset.k], c = x && x.c[el.dataset.c]; if (!c) return; c.st = c.st === 'done' ? 'new' : 'done'; if (c.st !== 'done') x.done = false; c.at = Date.now(); save(); renderTab(); },
    prFbReply: el => { const x = fbD().posts[el.dataset.k], c = x && x.c[el.dataset.c]; if (c) dlgFbReply(x, c); },
    prFak: el => { const f = F(el); if (f) dlgFak(f, M(el)); },
    prFakOn: () => dlgConnect(),
    prFakOff: () => confirmDlg('Odpojit Fakturoid?', 'Aplikace zapomene přístup. Ve Fakturoidu ho pak smažte i v Nastavení → Uživatelský účet.', 'Odpojit', () => { data().fak = null; data().fakOff = Date.now(); save(); renderTab(); }, 'Nechat', true),
    prFirm: el => { const f = F(el); if (f) dlgFirm(f); },
    prScan: el => { const f = F(el); if (f) dlgScan(f, M(el)); },
    prCash: el => { const f = F(el); if (f) dlgCash(f, M(el), el.dataset.id || ''); },
    prDph: el => { const f = F(el); if (f) dlgDph(f, M(el)); },
    prBank: el => { const f = F(el); if (f) dlgBank(f, M(el)); },
    prPack: el => { const f = F(el); if (f) dlgPack(f, M(el)); },
    prExp: el => { const f = F(el); if (f && f.impTo) dlgExp(f, M(el)); },
    prNoteSave: el => { const f = F(el); if (!f) return; const m = M(el), t = $('#prNote'); data().months[mk(f.id, m)] = Object.assign({}, monthRec(f.id, m), { note: t ? t.value.slice(0, 1500) : '', upd: Date.now() }); save(); toast('Poznámka uložená.'); },
    prSignSave: () => { const i = $('#prSign'), m = login(); if (!i) return; data().me[m ? m.l : 'x'] = { sign: i.value.trim().slice(0, 60), upd: Date.now() }; save(); toast('Podpis uložený.'); },
    prDocOpen: async el => { const x = data().docs[el.dataset.id]; if (!x) return; const b = await docBlob(x); if (!b) { toast(x.srv ? 'Doklad se nepodařilo stáhnout ze serveru.' : 'Soubor je jen v zařízení, kde se skenoval.'); return; } const u = URL.createObjectURL(b); window.open(u, '_blank', 'noopener'); setTimeout(() => URL.revokeObjectURL(u), 120000); },
    prDocDel: el => { const x = data().docs[el.dataset.id]; if (!x) return; confirmDlg('Smazat doklad?', x.name, 'Smazat', async () => { data().docs[x.id] = Object.assign({}, x, { del: true, thumb: '', upd: Date.now() }); await blobDel(x.id).catch(() => {}); save(); renderTab(); upDocs(); }, 'Nechat', true); },
  };
  function init() {
    if (can()) { setTimeout(plan, 4000); setTimeout(syncNow, 1200); }
    setInterval(() => { if (can() && document.visibilityState === 'visible') syncNow(); }, 120000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && can()) syncNow(); });
    addEventListener('online', () => { if (can()) syncNow(); });
    document.addEventListener('input', e => { if (e.target && e.target.id === 'prFbQ') { V.prFbQ = e.target.value; fbFilterQ(e.target.value); } });
  }
  return { view, acts, init, can, homeInfo, closing, _: { s0, fold, kc, kc0, fD, fDY, rid, today, download, fn, fbD, fbUrl, meName, fileSafe, isAsk, bankCheck, bankLoad, merge, syncNow, sv, docBlob, upDocs, fbImport, fbParse, fbKey, fbPosts, fbIsOpen, fbAsk, fbPull, grokRun, botText, fbLink, fbHook, GROK, data, save, norm, steps, firms, info, isDone, setDone, dueOf, progress, mailBody, fakText, fakCsv, cashText, cashOne, cashSum, pdf, zip, crc32, page, blobGet, blobPut, packFiles, plan, team, mName, mAdd, STEPS0, FIRMS0, KEY } };
})();
