/* Rodinný expres – soukromé úložiště účtu: skryté recepty a soukromé léky.
   Data vydá server jen relaci přihlášeného účtu (expres_priv_get/put), ostatní z rodiny je nevidí – ani správce.
   Jeden balík na druh: { items: { id: { …, u: čas změny } } }. Slučuje se po položkách: novější vyhrává,
   pro druh se dá nastavit vlastní slučování (léky: odškrtnuté dávky se nikdy neztratí). Smazané mají x a po 90 dnech zmizí. */
'use strict';
const Priv = (() => {
  const KINDS = ['leky', 'recepty'];
  const B = {}, MERGE = {};
  const me = () => { const m = typeof Acct !== 'undefined' ? Acct.mine() : null; return m && m.t ? m : null; };
  /* server bez soukromého úložiště (ještě nenasazené): skryté položky se nenabízejí, za 6 hodin se zkusí znovu */
  const SK = 'jx1:pvsrv';
  const srvOff = () => { const v = +(lsGet(SK) || 0); return v > 0 && Date.now() - v < 6 * 36e5; };
  const ready = () => !!me() && Sync.ready && !srvOff();
  const owner = () => { const m = me(); return m ? m.p || '' : ''; };
  function box(kind) {
    const m = me(), key = m ? 'jx1:pv:' + kind + ':' + m.l : '';
    let b = B[kind];
    if (!b || b.key !== key) {
      b = B[kind] = { key, ver: 0, items: {}, at: 0, err: '', busy: false, again: false, timer: 0 };
      if (key) { try { const o = JSON.parse(lsGet(key) || 'null'); if (o && o.items) Object.assign(b, { ver: o.ver || 0, items: o.items, at: o.at || 0 }); } catch (e) { /* poškozené – načte se ze serveru */ } }
    }
    return b;
  }
  const persist = b => { if (b.key) lsSet(b.key, JSON.stringify({ ver: b.ver, items: b.items, at: b.at })); };
  const list = kind => (ready() ? Object.entries(box(kind).items).filter(([, v]) => v && !v.x).map(([id, v]) => Object.assign({}, v, { id })) : []);
  const get = (kind, id) => { if (!ready()) return null; const v = box(kind).items[id]; return v && !v.x ? Object.assign({}, v, { id }) : null; };
  function put(kind, id, v) { if (!ready()) return false; const b = box(kind), o = Object.assign({}, v, { u: Date.now() }); delete o.id; delete o.priv; b.items[id] = o; persist(b); soon(kind); return true; }
  function del(kind, id) { if (!ready()) return; const b = box(kind); if (b.items[id]) { b.items[id] = { x: 1, u: Date.now() }; persist(b); soon(kind); } }
  function prune(b) { const old = Date.now() - 90 * 864e5; for (const [id, v] of Object.entries(b.items)) if (v && v.x && (v.u || 0) < old) delete b.items[id]; }
  function mergeIn(b, remote, mf) {
    let ch = 0;
    for (const [id, v] of Object.entries((remote && remote.items) || {})) {
      if (!v || typeof v !== 'object') continue;
      const cur = b.items[id];
      let m;
      if (!cur) m = v;
      else if (mf && !v.x && !cur.x) m = mf(JSON.parse(JSON.stringify(cur)), v);
      else m = (v.u || 0) > (cur.u || 0) ? v : cur;
      if (canon(m) !== canon(cur)) { b.items[id] = m; ch++; }
    }
    return ch;
  }
  const needPush = (b, remote) => { const r = (remote && remote.items) || {}; return Object.entries(b.items).some(([id, v]) => canon(v) !== canon(r[id])) || Object.keys(r).some(id => !b.items[id]); };
  async function sync(kind) {
    const m = me(); if (!m || !Sync.ready || navigator.onLine === false) return false;
    const b = box(kind);
    if (b.busy) { b.again = true; return false; }
    b.busy = true; let ch = 0;
    try {
      prune(b);
      for (let n = 0; n < 4; n++) {
        const r = await Sync.rpc('expres_priv_get', { p_login: m.l, p_tok: m.t, p_kind: kind });
        if (!r || !r.ok) { b.err = (r && r.err) || 'chyba'; break; }
        ch += mergeIn(b, r.data, MERGE[kind]);
        if (!needPush(b, r.data)) { b.ver = r.version; b.err = ''; break; }
        const w = await Sync.rpc('expres_priv_put', { p_login: m.l, p_tok: m.t, p_kind: kind, p_data: { items: b.items }, p_version: r.version || 0 });
        if (w && w.ok) { b.ver = w.version; b.err = ''; break; }
        if (w && w.err) { b.err = w.err; break; }
      }
      b.at = Date.now(); persist(b);
    } catch (e) { b.err = 'sit'; if (/nastaven|404/.test(String(e && e.message))) { lsSet(SK, String(Date.now())); emit('priv'); } }
    finally { b.busy = false; if (b.again) { b.again = false; soon(kind, 400); } }
    if (ch) emit('priv');
    return ch > 0;
  }
  function soon(kind, ms = 1200) { const b = box(kind); clearTimeout(b.timer); b.timer = setTimeout(() => sync(kind), ms); }
  /* po otevření Léků nebo Receptáře a s běžnou synchronizací – nejvýš jednou za minutu */
  function fresh(kind) { if (!ready()) return; const b = box(kind); if (Date.now() - (b.at || 0) > 60000 && !b.busy) sync(kind); }
  /* po přihlášení hned ověřit, jestli server soukromé úložiště má (jinak se skryté položky nenabízejí) */
  setTimeout(() => { if (me() && Sync.ready && !srvOff() && lsGet(SK) !== 'ok') sync('recepty').then(() => { if (!srvOff() && !box('recepty').err) lsSet(SK, 'ok'); }); }, 2500);
  BUS.addEventListener('sync', () => { for (const k of KINDS) fresh(k); });
  return { ready, owner, list, get, put, del, sync, soon, fresh, setMerge: (k, f) => { MERGE[k] = f; }, err: kind => box(kind).err, _: { box, mergeIn } };
})();
