/* Rodinný expres – Bakaláři v aplikaci.
   Přihlášení: jméno a heslo jdou jen jednou na server rodiny (funkce expres-baka), který se jimi přihlásí do Bakalářů.
   Heslo se nikde neukládá – ani v telefonu, ani na serveru. Server si nechá jen zašifrovaný přístup,
   každých 20 minut stáhne novinky (známky, plánované písemky, změny rozvrhu, zprávy, nástěnka třídy) a pošle upozornění rodičům a babičce.
   Data pak vidí všechny telefony rodiny. Odpojit jde kdykoli: přístup i data se smažou. */
'use strict';
const Baka = (() => {
  const HOST = 'zsdobris.bakalari.cz', CK = 'jx1:baka';
  let st = (() => { try { return JSON.parse(lsGet(CK) || 'null'); } catch (e) { return null; } })();
  let loading = null, lastLoad = 0, syncing = false;
  const fnUrl = () => Sync.cfg().url + '/functions/v1/expres-baka';
  const keep = () => { try { if (st) lsSet(CK, JSON.stringify(st)); else localStorage.removeItem(CK); } catch (e) { /* plno */ } };
  function changed() {
    try {
      if (!CUR() || V.lang !== 'hub' || $('#dlg').firstChild || $('#layer').firstChild) return;
      if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
      if (V.tab === 'skola') renderTab();
      else if (V.tab === 'home' && typeof homeTileHTML === 'function') { const t = $('#home-skola'); if (t) { const h = homeTileHTML('skola'); if (h && t.outerHTML !== h) t.outerHTML = h; } }
    } catch (e) { /* nic */ }
  }
  /* stav z rodinného serveru (nejvýš jednou za minutu, když se nevynutí) */
  function load(force) {
    if (!Sync.linked) return Promise.resolve(st);
    if (loading) return loading;
    if (!force && Date.now() - lastLoad < 60e3) return Promise.resolve(st);
    loading = (async () => {
      try {
        const r = await Sync.rpc('expres_baka_get', { p_code: Sync.code });
        const before = JSON.stringify(st);
        st = r && r.data ? r : null; keep();
        if (JSON.stringify(st) !== before) changed();
      } catch (e) { /* bez internetu – zůstane uložené */ }
      finally { lastLoad = Date.now(); loading = null; }
      return st;
    })();
    return loading;
  }
  async function post(body) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 60000);
    try {
      const r = await fetch(fnUrl(), { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: Sync.cfg().key }, body: JSON.stringify(body), signal: ctl.signal, credentials: 'omit' });
      if (r.status === 404) throw new Error('Bakaláři se na serveru rodiny ještě nastavují. Zkuste to za chvíli.');
      const j = await r.json().catch(() => null);
      if (!j) throw new Error('Server rodiny neodpověděl (' + r.status + ').');
      return j;
    } finally { clearTimeout(t); }
  }
  async function sync() {
    if (!Sync.linked || syncing) return;
    syncing = true;
    try {
      const j = await post({ op: 'sync', code: Sync.code });
      if (j.relogin) toast('Přihlášení do Bakalářů vypršelo – přihlaste se znovu.');
      if (j.ok && j.data && st) { st.data = j.data; st.at = new Date().toISOString(); st.status = 'ok'; st.err = ''; keep(); }
      await load(true);
      if (j.ok && j.fresh === false) toast('Data jsou čerstvá (staženo před chvílí).');
    } catch (e) { toast(e.message || 'Obnovení se nepovedlo.'); }
    finally { syncing = false; changed(); }
  }
  const adults = () => profilesList().filter(x => x.age === 'adult');
  function dlgConnect() {
    if (!Sync.linked) { toast('Nejdřív se přihlaste – Rodina → Přihlášení. Známky pak uvidí každý přihlášený.'); return; }
    const ks = Skola.kids(), kid = (st && S.profiles[st.kid]) || ks[0];
    if (!kid) { toast('Nejdřív v Rodině přidejte dítě.'); return; }
    const notify = st && Array.isArray(st.notify) ? st.notify : adults().map(x => x.id);
    openDlg(`<h2>Připojit Bakaláře</h2>
      <p class="small mut" style="margin-top:4px">Škola: <b>${HOST}</b>. Stačí účet rodiče nebo žáka.</p>
      <form id="bkF" autocomplete="on" style="margin-top:12px">
        <label class="small mut" for="bkU">Přihlašovací jméno</label><input class="inp" id="bkU" name="username" autocomplete="username" autocapitalize="off" spellcheck="false" required>
        <label class="small mut" for="bkP" style="display:block;margin-top:10px">Heslo</label><input class="inp" id="bkP" name="password" type="password" autocomplete="current-password" required>
        ${ks.length > 1 ? `<label class="small mut" for="bkK" style="display:block;margin-top:10px">Dítě</label><select class="inp" id="bkK">${ks.map(k => `<option value="${esc(k.id)}"${k.id === kid.id ? ' selected' : ''}>${esc(k.name)}</option>`).join('')}</select>` : ''}
        <p class="small" style="margin-top:12px"><b>Upozornění na novou známku, zprávu, nástěnku nebo změnu rozvrhu pro:</b></p>
        <div class="bkwho">${profilesList().map(x => `<label class="pzchk"><input type="checkbox" value="${esc(x.id)}"${notify.includes(x.id) ? ' checked' : ''}> ${esc(x.name)}</label>`).join('')}</div>
        <p class="small mut" style="margin-top:10px">🔒 Heslo se použije jen teď na přihlášení a nikde se neuloží – ani v telefonu, ani na serveru. Server rodiny si nechá jen zašifrovaný přístup, každých 20 minut stáhne novinky a pošle upozornění. Odpojit jde kdykoli.</p>
        <p class="small mut" id="bkE" style="color:var(--bad)"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="bkGo">${ic('check')} Připojit</button></div>
      </form>`, d => {
      $('#bkF', d).onsubmit = async e => {
        e.preventDefault();
        const user = $('#bkU', d).value.trim(), pass = $('#bkP', d).value, k = ($('#bkK', d) || {}).value || kid.id;
        const who = $$('.bkwho input', d).filter(c => c.checked).map(c => c.value);
        if (!user || !pass) { $('#bkE', d).textContent = 'Vyplňte jméno i heslo.'; return; }
        const b = $('#bkGo', d); b.disabled = true; b.textContent = 'Přihlašuji…'; $('#bkE', d).textContent = '';
        try {
          const j = await post({ op: 'login', code: Sync.code, host: HOST, kid: k, kidName: (S.profiles[k] || kid).name, user, pass, notify: who });
          $('#bkP', d).value = '';
          if (!j.ok) { $('#bkE', d).textContent = j.err || 'Připojení se nepovedlo.'; b.disabled = false; b.innerHTML = `${ic('check')} Připojit`; return; }
          st = { kid: k, host: HOST, who: j.who, status: 'ok', err: '', at: new Date().toISOString(), notify: who, data: j.data }; keep();
          closeDlg(); toast('Bakaláři jsou připojení.'); V.skTab = 'znamky'; renderTab(); load(true);
        } catch (er) { $('#bkE', d).textContent = er.name === 'AbortError' ? 'Bakaláři neodpověděli včas. Zkuste to znovu.' : (er.message || 'Připojení se nepovedlo.'); b.disabled = false; b.innerHTML = `${ic('check')} Připojit`; }
      };
      setTimeout(() => { const u = $('#bkU', d); if (u) u.focus(); }, 60);
    }, 'Připojit Bakaláře');
  }
  function dlgSettings() {
    if (!st) { dlgConnect(); return; }
    const notify = Array.isArray(st.notify) ? st.notify : [];
    openDlg(`<h2>Bakaláři</h2><p class="small mut" style="margin-top:4px">${esc(st.who || '')} · ${esc(st.host || HOST)}</p>
      <p class="small" style="margin-top:12px"><b>Upozornění na novinky pro:</b></p>
      <div class="bkwho">${profilesList().map(x => `<label class="pzchk"><input type="checkbox" value="${esc(x.id)}"${notify.includes(x.id) ? ' checked' : ''}> ${esc(x.name)}</label>`).join('')}</div>
      <p class="small mut" style="margin-top:6px">Upozornění přijde na telefony, kde jsou zapnutá.</p>
      ${typeof Skola !== 'undefined' && !Skola.wantsPush() ? `<div class="row wrap" style="margin-top:8px"><button class="btn" id="bkPush">${ic('bolt')} Zapnout upozornění na tomhle telefonu</button></div>` : '<p class="small" style="margin-top:6px">✓ Na tomhle telefonu jsou upozornění zapnutá.</p>'}
      <div class="row wrap" style="margin-top:14px;gap:8px"><button class="btn ghost" id="bkRe">${ic('cog')} Přihlásit znovu</button><button class="btn ghost" id="bkOff">${ic('x')} Odpojit Bakaláře</button></div>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="bkSave">${ic('check')} Uložit</button></div>`, d => {
      $('#bkSave', d).onclick = async () => {
        const who = $$('.bkwho input', d).filter(c => c.checked).map(c => c.value);
        try { await Sync.rpc('expres_baka_set', { p_code: Sync.code, p_kid: st.kid, p_notify: who }); st.notify = who; keep(); closeDlg(); toast('Uloženo.'); }
        catch (e) { toast(e.message || 'Uložení se nepovedlo.'); }
      };
      const pb = $('#bkPush', d); if (pb) pb.onclick = async () => { pb.disabled = true; try { await Skola.pushOn(); toast('Upozornění jsou zapnutá.'); pb.outerHTML = '<p class="small">✓ Na tomhle telefonu jsou upozornění zapnutá.</p>'; } catch (e) { toast(e.message || 'Nepovedlo se.'); pb.disabled = false; } };
      $('#bkRe', d).onclick = () => { closeDlg(); dlgConnect(); };
      $('#bkOff', d).onclick = () => confirmDlg('Odpojit Bakaláře?', 'Server smaže přístup do Bakalářů i stažená data. Připojit jde zase kdykoli.', 'Odpojit', async () => {
        try { await Sync.rpc('expres_baka_del', { p_code: Sync.code }); st = null; keep(); toast('Bakaláři jsou odpojení.'); renderTab(); }
        catch (e) { toast(e.message || 'Odpojení se nepovedlo.'); }
      }, 'Nechat');
    }, 'Bakaláři');
  }
  function init() {
    if (Sync.linked) setTimeout(() => load(), 2500);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Sync.linked) load(); });
    setInterval(() => { if (document.visibilityState === 'visible' && Sync.linked && (V.tab === 'skola' || V.tab === 'home')) load(); }, 5 * 60e3);
  }
  const acts = { bkConnect: () => dlgConnect(), bkSet: () => dlgSettings(), bkSync: () => sync() };
  return {
    init, load, sync, acts, dlgConnect,
    get st() { return st; }, get data() { return st && st.data ? st.data : null; }, get on() { return !!(st && st.data); },
    _: { set: v => { st = v; keep(); } },
  };
})();
