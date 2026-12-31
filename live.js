/* Jazykový expres – vedení v reálném čase.
   Propojená zařízení rodiny se vidí: kdo je zrovna v aplikaci a co řeší. Kdo vede (třeba babička),
   vidí obrazovku dítěte živě, posílá mu rady a vlastní příklady. Zprávy jdou přes Supabase Realtime
   (broadcast) do kanálu odvozeného z rodinného kódu – nic se neukládá. */
'use strict';
const Live = (() => {
  const DEV = (() => { let d = lsGet('jx1:dev'); if (!d) { d = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); lsSet('jx1:dev', d); } return d; })();
  let ws = null, topic = '', ref = 1, hb = 0, joined = false, retry = 0, rtimer = 0, want = false, helloT = 0;
  const peers = {};          // zařízení v rodině: dev -> { dev, pid, name, color, act, seen }
  const watchers = {};       // kdo sleduje mě: dev -> { name, until }
  let view = null;           // koho sleduji já: { dev, name, chat: [], scr, pings }
  let lastScr = '', scrT = 0, pending = [];

  /* ---------- spojení ---------- */
  const hex = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
  async function chanName() { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('jx-live:' + famNorm(Sync.code))); return 'realtime:jx-' + hex(h).slice(0, 32); }
  const raw = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  function send(event, payload) { if (!joined) return false; raw({ topic, event: 'broadcast', payload: { type: 'broadcast', event, payload }, ref: String(ref++), join_ref: '1' }); return true; }
  async function connect() {
    if (!want || ws || !Sync.linked || navigator.onLine === false || !window.WebSocket || !(window.crypto && crypto.subtle)) return;
    const c = Sync.cfg();
    let t; try { t = await chanName(); } catch (e) { return; }
    if (ws) return;
    topic = t;
    try { ws = new WebSocket(c.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.key) + '&vsn=1.0.0'); } catch (e) { ws = null; schedule(); return; }
    ws.onopen = () => {
      raw({ topic, event: 'phx_join', payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false }, access_token: c.key }, ref: String(ref++), join_ref: '1' });
      clearInterval(hb); hb = setInterval(() => raw({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(ref++) }), 25000);
    };
    ws.onmessage = m => {
      let d; try { d = JSON.parse(m.data); } catch (e) { return; }
      if (!d || d.topic !== topic) return;
      if (d.event === 'phx_reply' && !joined) { if (d.payload && d.payload.status === 'ok') { joined = true; retry = 0; hello(); send('who', { dev: DEV }); if (view) ping(); changed(); } else drop(); }
      else if (d.event === 'broadcast' && d.payload) onMsg(d.payload.event, d.payload.payload || {});
      else if (d.event === 'phx_error' || d.event === 'phx_close') drop();
    };
    ws.onclose = () => drop();
    ws.onerror = () => {};
  }
  function drop() {
    clearInterval(hb);
    if (ws) { ws.onclose = ws.onmessage = ws.onerror = null; try { ws.close(); } catch (e) { /* nic */ } }
    ws = null; joined = false; schedule(); changed();
  }
  function schedule() { clearTimeout(rtimer); if (want && Sync.linked) rtimer = setTimeout(connect, Math.min(30000, 1500 * 2 ** retry++)); }

  /* ---------- kdo jsem a co dělám ---------- */
  function me() { const p = CUR(); return p ? { pid: p.id, name: p.name, color: p.color } : { pid: '', name: 'Rodina', color: '#6b7280' }; }
  const SUBJ = { ma: 'Matematika', cz: 'Čeština', cd: 'Čeština pro dospělé', dj: 'Dějepis', pr: 'Přírodopis', de: 'Němčina', en: 'Angličtina', vo: 'Být v obraze', mo: 'Motory', ho: 'Hodinky', dp: 'Domácí práce', vy: 'Výživa', hub: 'Rozcestník' };
  function activity() {
    const lx = $('#layer .lx:not(.livev)'), b = lx && lx.querySelector('.bar i');
    return { subj: V.lang, where: SUBJ[V.lang] || '', title: lx ? lx.getAttribute('aria-label') || '' : '', live: !!lx, bar: b ? Math.round(parseFloat(b.style.width) || 0) : 0 };
  }
  let lastAct = '';
  function hello() { const a = activity(); lastAct = JSON.stringify([a.subj, a.title, a.live, me().pid]); send('hi', Object.assign({ dev: DEV, act: a, t: Date.now() }, me())); }
  /* ohlásit se znovu jen když se změnilo, co dělám (ne při každém stisku klávesy) */
  const helloSoon = () => { clearTimeout(helloT); helloT = setTimeout(() => { const a = activity(); if (JSON.stringify([a.subj, a.title, a.live, me().pid]) !== lastAct) hello(); }, 400); };

  /* ---------- příjem zpráv ---------- */
  function onMsg(ev, p) {
    if (!p || p.dev === DEV) return;
    if (ev === 'hi') { peers[p.dev] = Object.assign({}, p, { seen: Date.now() }); if (view && view.dev === p.dev) { view.peer = peers[p.dev]; drawView(); } changed(); }
    else if (ev === 'who') hello();
    else if (ev === 'sync') { try { Sync.soon(300); } catch (e) { /* nic */ } }
    else if (ev === 'bye') { delete peers[p.dev]; changed(); }
    else if (ev === 'watch' && p.to === DEV) { const was = watched(); watchers[p.dev] = { name: p.name, until: Date.now() + 25000 }; if (!was) { lastScr = ''; } snap(true); badge(); }
    else if (ev === 'unwatch' && p.to === DEV) { delete watchers[p.dev]; badge(); }
    else if (ev === 'scr' && view && view.dev === p.dev) { view.scr = p; view.at = Date.now(); drawView(); }
    else if (ev === 'msg' && p.to === DEV) gotMsg(p);
    else if (ev === 'task' && p.to === DEV) gotTask(p);
    else if (ev === 'ack' && p.to === DEV && view && view.dev === p.dev) { const m = view.chat.find(x => x.id === p.id); if (m) { m.ack = p.ok ? 'ok' : 'no'; m.note = p.note || ''; } drawChat(); }
  }
  const watched = () => Object.values(watchers).some(w => w.until > Date.now());

  /* ---------- žák: posílá svou obrazovku, když ho někdo sleduje ---------- */
  function snap(now) {
    if (!watched() || !joined) return;
    clearTimeout(scrT);
    scrT = setTimeout(() => {
      const lx = $('#layer .lx:not(.livev)'); let html = '', fb = '', bar = 0, title = '';
      if (lx) {
        const body = lx.querySelector('.lx-body'), c = body ? body.cloneNode(true) : null;
        if (c) { c.querySelectorAll('.pad,.padhelp,.mtools,script,svg,.edb,.cutb').forEach(x => x.remove()); html = c.innerHTML; }
        const f = lx.querySelector('.lx-foot'), fe = lx.querySelector('.fb');
        fb = fe && f && /\b(ok|bad|warn|hint)\b/.test(f.className) ? fe.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '') : '';
        const b = lx.querySelector('.bar i'); bar = b ? parseFloat(b.style.width) || 0 : 0; title = lx.getAttribute('aria-label') || '';
        if (f) fb = (/\bok\b/.test(f.className) ? 'ok' : /\bbad\b/.test(f.className) ? 'bad' : /\bwarn\b/.test(f.className) ? 'warn' : 'hint') + '|' + fb;
      }
      if (html.length > 90000) html = html.slice(0, 90000);
      const key = title + html + fb + bar;
      if (key === lastScr && !now) return;
      lastScr = key;
      send('scr', { dev: DEV, title, html, fb, bar, act: activity(), t: Date.now() });
    }, now ? 30 : 280);
  }
  function badge() {
    let el = $('#liveEye');
    const names = [...new Set(Object.values(watchers).filter(w => w.until > Date.now()).map(w => w.name))];
    if (!names.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'liveEye'; el.className = 'livewatch'; document.body.appendChild(el); }
    el.innerHTML = `${ic('eye')}<span>${esc(names.join(', '))} ${names.length > 1 ? 'se dívají' : 'se dívá'}</span>`;
  }

  /* ---------- žák: zprávy a příklady od rodiny ---------- */
  function bubble(html, btns, keep) {
    const el = document.createElement('div');
    el.className = 'livebub'; el.setAttribute('role', 'alert');
    el.innerHTML = html + `<div class="row">${(btns || []).map((b, i) => `<button type="button" class="${b.gh ? 'gh' : ''}" data-i="${i}">${b.t}</button>`).join('')}</div>`;
    $$('.livebub').forEach(x => x.remove());
    document.body.appendChild(el);
    el.querySelectorAll('button').forEach(b => { b.onclick = () => { el.remove(); const f = btns[+b.dataset.i].f; if (f) f(); }; });
    if (!keep) setTimeout(() => el.remove(), 25000);
    try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) { /* nic */ }
    return el;
  }
  function gotMsg(p) {
    send('ack', { dev: DEV, to: p.dev, id: p.id, ok: true });
    if (view && view.dev === p.dev) { view.chat.push({ me: false, text: p.text, id: p.id }); drawChat(); try { if (navigator.vibrate) navigator.vibrate(40); } catch (e) { /* nic */ } return; }
    const reply = t => () => send('msg', { dev: DEV, to: p.dev, name: me().name, text: t, id: Date.now().toString(36) });
    bubble(`<b>${ic('chat')} ${esc(p.name || 'Rodina')}</b><p>${esc(p.text)}</p>`, [{ t: 'Rozumím 👍', f: reply('Rozumím 👍') }, { t: 'Nevím 🤔', gh: true, f: reply('Nevím, poraď mi 🤔') }, { t: 'Zavřít', gh: true }]);
  }
  function gotTask(p) {
    const ack = (ok, note) => send('ack', { dev: DEV, to: p.dev, id: p.id, ok, note });
    if (p.subj === 'ma') {
      const it = MATH.customItem(p.text);
      if (!it) { ack(false, 'Příklad se nepodařilo přečíst.'); return; }
      it.from = p.name;
      if (MATH.isOpen() && MATH.addNext(it)) { bubble(`<b>${ic('plus')} ${esc(p.name)} ti poslal(a) příklad</b><p>Přijde hned po tomhle: <span class="mq inl">${it.html}</span></p>`, [{ t: 'OK' }]); ack(true, 'Zařazeno jako další příklad.'); return; }
      const go = () => MATH.openCustom([it], 'Příklad od: ' + p.name);
      if ($('#layer').firstChild) { pending.push(go); bubble(`<b>${ic('plus')} ${esc(p.name)} ti poslal(a) příklad</b><p>Otevře se, až dokončíš tohle cvičení.</p>`, [{ t: 'OK' }]); ack(true, 'Otevře se po dokončení cvičení.'); return; }
      bubble(`<b>${ic('plus')} ${esc(p.name)} ti poslal(a) příklad</b><p><span class="mq inl">${it.html}</span></p>`, [{ t: 'Spočítat', f: go }, { t: 'Později', gh: true }], true);
      ack(true, 'Doručeno.');
    } else if (QMODS.includes(p.subj) && MODS[p.subj].TOP[p.topic]) {
      const M = MODS[p.subj], go = () => { if (V.lang !== p.subj) switchLang(p.subj); M.practice(p.topic); };
      const T = `${M.name}: ${M.TOP[p.topic].t}`;
      if ($('#layer').firstChild) { pending.push(go); bubble(`<b>${ic('plus')} ${esc(p.name)} ti posílá procvičování</b><p>${esc(T)} – otevře se, až dokončíš tohle cvičení.</p>`, [{ t: 'OK' }]); ack(true, 'Otevře se po dokončení cvičení.'); return; }
      bubble(`<b>${ic('plus')} ${esc(p.name)} ti posílá procvičování</b><p>${esc(T)}</p>`, [{ t: 'Začít', f: go }, { t: 'Později', gh: true }], true);
      ack(true, 'Doručeno.');
    }
  }
  /* když se zavře cvičení: ohlásit změnu a otevřít příklad, který mezitím přišel */
  function layerChanged() {
    if ($('#layer .livev')) return;
    helloSoon(); snap();
    if (!$('#layer').firstChild && pending.length && !(view && view.open)) { const f = pending.shift(); setTimeout(() => { if (!$('#layer').firstChild) f(); }, 400); }
  }

  /* ---------- vedoucí: živý pohled na obrazovku dítěte ---------- */
  const OKTAG = new Set(['DIV', 'SPAN', 'P', 'B', 'I', 'S', 'EM', 'STRONG', 'SMALL', 'OL', 'UL', 'LI', 'H2', 'H3', 'H4', 'BR', 'KBD', 'SUB', 'SUP']);
  function clean(html) {
    const t = document.createElement('template'); t.innerHTML = String(html || '');
    const walk = n => {
      for (const c of [...n.childNodes]) {
        if (c.nodeType === 3) continue;
        if (c.nodeType !== 1) { c.remove(); continue; }
        let el = c;
        if (c.tagName === 'BUTTON' || c.tagName === 'DETAILS' || c.tagName === 'SUMMARY') { el = document.createElement(c.tagName === 'BUTTON' ? 'span' : 'div'); el.className = c.className || ''; while (c.firstChild) el.appendChild(c.firstChild); c.replaceWith(el); if (c.tagName === 'BUTTON') el.classList.add('lvbtn'); }
        else if (!OKTAG.has(c.tagName)) { c.remove(); continue; }
        for (const a of [...el.attributes]) if (a.name !== 'class' && !(a.name === 'style' && /^width:\s*[\d.]+%;?$/.test(a.value)) && a.name !== 'aria-pressed') el.removeAttribute(a.name);
        walk(el);
      }
    };
    walk(t.content);
    return t.innerHTML;
  }
  function ping() { if (view) send('watch', { dev: DEV, to: view.dev, name: me().name }); }
  function openView(dev) {
    const P0 = peers[dev]; if (!P0) { toast('Tohle zařízení už není připojené.'); return; }
    view = { dev, peer: P0, name: P0.name, chat: [], scr: null, open: true };
    $('#layer').innerHTML = `<div class="lx livev" role="dialog" aria-modal="true" aria-label="Živě: ${esc(P0.name)}"><div class="lx-top"><button class="icon-btn" id="lvClose" aria-label="Zavřít">${ic('x')}</button><div class="bar"><i id="lvBar"></i></div><span class="lvlive"><i></i>živě</span></div>
      <div class="lx-body" id="lvBody"></div>
      <div class="lvctl"><div class="lvchat" id="lvChat" aria-live="polite"></div>
        <div class="lvquick">${['Výborně! 👏', 'Zkus to znovu 🙂', 'Piš postup po řádcích', 'Klepni na Co dál?', 'Zkontroluj znaménka', 'Nezapomeň zkrátit'].map(t => `<button type="button" class="pill" data-q="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <div class="row lvsend"><input class="inp" id="lvMsg" maxlength="200" placeholder="Napiš radu pro ${esc(sklon(P0.name, 4))}…" autocomplete="off"><button class="btn" id="lvSend" aria-label="Poslat">${ic('send')}</button></div>
        <div class="row wrap lvtask"><button class="btn ghost sm" id="lvMa">${ic('plus')} Zadat příklad z matiky</button><button class="btn ghost sm" id="lvCz">${ic('plus')} Poslat téma k procvičení</button></div></div></div>`;
    document.body.style.overflow = 'hidden';
    $('#lvClose').onclick = closeView;
    $('#lvSend').onclick = () => { const i = $('#lvMsg'); sendMsg(i.value); i.value = ''; i.focus(); };
    $('#lvMsg').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#lvSend').click(); } });
    $$('.lvquick [data-q]').forEach(b => { b.onclick = () => sendMsg(b.dataset.q); });
    $('#lvMa').onclick = dlgMathTask; $('#lvCz').onclick = () => { const a = view ? ((view.scr && view.scr.act) || (view.peer && view.peer.act) || {}) : {}; dlgCzTask(QMODS.includes(a.subj) ? a.subj : 'cz'); };
    view.pings = setInterval(ping, 8000); ping();
    drawView(); drawChat();
  }
  function closeView() {
    if (!view) return;
    send('unwatch', { dev: DEV, to: view.dev });
    clearInterval(view.pings); view = null;
    closeOverlay(); renderTab();
  }
  function drawView() {
    const b = $('#lvBody'); if (!b || !view) return;
    const P0 = view.peer || {}, s = view.scr, a = (s && s.act) || P0.act || {};
    const bar = $('#lvBar'); if (bar) bar.style.width = (s ? s.bar : a.bar || 0) + '%';
    const head = `<div class="lvhead">${avatar({ name: P0.name || '?', color: P0.color || '#888' })}<div class="grow"><b>${esc(P0.name || '')}</b><span class="small mut">${esc([a.where, a.title].filter(Boolean).join(' · ') || 'v aplikaci')}</span></div></div>`;
    if (!joined) { b.innerHTML = head + `<p class="mut" style="margin-top:16px">Čekám na spojení…</p>`; return; }
    if (!s) { b.innerHTML = head + `<p class="mut" style="margin-top:16px">Načítám obrazovku…</p>`; return; }
    if (!s.html) { b.innerHTML = head + `<div class="lvidle">${mascot('sleep', 70)}<p>${esc(P0.name)} teď žádný příklad neřeší${a.where ? ` (je v části ${esc(a.where)})` : ''}. Můžeš mu poslat příklad nebo téma – otevře se mu hned.</p></div>`; return; }
    const [cls, fbh] = (s.fb || '').split(/\|([\s\S]*)/);
    b.innerHTML = head + `<div class="livescr">${clean(s.html)}</div>${fbh ? `<div class="livefb ${cls}">${clean(fbh)}</div>` : ''}`;
  }
  function drawChat() {
    const c = $('#lvChat'); if (!c || !view) return;
    c.innerHTML = view.chat.slice(-6).map(m => `<div class="lvm${m.me ? ' me' : ''}">${esc(m.text)}${m.me ? `<span class="lvack">${m.ack === 'ok' ? '✓ doručeno' : m.ack === 'no' ? '✗ ' + esc(m.note || 'nedoručeno') : '…'}</span>` : ''}${m.me && m.ack === 'ok' && m.note && m.note !== 'Doručeno.' ? `<span class="lvack">${esc(m.note)}</span>` : ''}</div>`).join('');
    c.scrollTop = c.scrollHeight;
  }
  function sendMsg(text) {
    text = String(text || '').trim(); if (!text || !view) return;
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    if (!send('msg', { dev: DEV, to: view.dev, name: me().name, text, id })) { toast('Spojení ještě není – zkus to za chvíli.'); return; }
    view.chat.push({ me: true, text, id }); drawChat();
  }
  function sendTask(payload, label) {
    if (!view) return;
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    if (!send('task', Object.assign({ dev: DEV, to: view.dev, name: me().name, id }, payload))) { toast('Spojení ještě není – zkus to za chvíli.'); return; }
    view.chat.push({ me: true, text: label, id }); drawChat();
  }
  function dlgMathTask() {
    openDlg(`<h2>Zadat příklad</h2><p class="small mut">Napiš příklad jako v sešitě. Zlomek se píše lomítkem, krát hvězdičkou nebo tečkou, děleno dvojtečkou.</p>
      <input class="inp" id="ltT" placeholder="např. 2/3 + 1/4   nebo   x - 1/2 = 3/4" autocomplete="off" autocapitalize="off" spellcheck="false" style="margin-top:12px">
      <div class="chips" style="margin-top:10px">${['2/3 + 1/4', '(1/2 + 1/5) * 2/7', '3/4 : 1/8', '-3 - (-5)', 'x - 1/2 = 3/4', 'x : 1/3 = 3'].map(t => `<button type="button" class="pill" data-ex="${t}">${t}</button>`).join('')}</div>
      <div class="mq lvprev" id="ltP"></div><p class="small" id="ltE"></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="ltGo" disabled>Poslat</button></div>`, d => {
      const inp = $('#ltT', d), upd = () => { const it = MATH.customItem(inp.value); $('#ltP', d).innerHTML = it ? it.html : ''; $('#ltE', d).textContent = inp.value.trim() && !it ? 'Tohle aplikace nepřečte. Zkus třeba 2/3 + 1/4 nebo x - 1/2 = 3/4.' : it ? `Výsledek: ${it.eq ? 'x = ' : ''}${it.ans.d === 1 ? it.ans.n : it.ans.n + '/' + it.ans.d} (${view ? esc(view.name) : ''} ho neuvidí)` : ''; $('#ltGo', d).disabled = !it; };
      inp.addEventListener('input', upd);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !$('#ltGo', d).disabled) $('#ltGo', d).click(); });
      d.querySelectorAll('[data-ex]').forEach(b => { b.onclick = () => { inp.value = b.dataset.ex; upd(); }; });
      $('#ltGo', d).onclick = () => { const t = inp.value.trim(); closeDlg(); sendTask({ subj: 'ma', text: t }, 'Příklad: ' + t); };
    }, 'Zadat příklad');
  }
  function dlgCzTask(subj) {
    const sj = QMODS.includes(subj) ? subj : 'cz', M = MODS[sj];
    openDlg(`<h2>Poslat téma k procvičení</h2><p class="small mut">Otevře se mu procvičování vybraného tématu s vysvětlením u každé otázky.</p><div class="chips" style="margin-top:10px">${QMODS.map(id => `<button type="button" class="pill${id === sj ? ' on' : ''}" data-sj="${id}" aria-pressed="${id === sj}">${MODS[id].badge()} ${esc(MODS[id].name)}</button>`).join('')}</div><div class="chips" style="margin-top:12px">${Object.entries(M.TOP).filter(([, T]) => !T.ad).map(([id, T]) => `<button type="button" class="pill" data-t="${id}">${esc(T.t)}</button>`).join('')}</div><div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, d => {
      d.querySelectorAll('[data-sj]').forEach(b => { b.onclick = () => { closeDlg(); dlgCzTask(b.dataset.sj); }; });
      d.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { closeDlg(); sendTask({ subj: sj, topic: b.dataset.t }, `${M.name}: ${M.TOP[b.dataset.t].t}`); }; });
    }, 'Poslat téma');
  }

  /* ---------- karta v Rodině ---------- */
  function list() { const t = Date.now(); return Object.values(peers).filter(x => t - x.seen < 70000).sort((a, b) => (b.act && b.act.live) - (a.act && a.act.live) || String(a.name).localeCompare(String(b.name), 'cs')); }
  function cardHTML() {
    if (!Sync.ready) return '';
    if (!Sync.linked) return `<section class="card sec livecard"><h2>${ic('eye')} Vedení na dálku</h2><p class="mut small" style="margin-top:4px">Když se přihlásíte na zařízeních rodiny, uvidíte tady, kdo se právě učí. Babička nebo rodiče pak můžou na svém telefonu sledovat, co dítě píše, radit mu a posílat příklady.</p></section>`;
    const ps = list();
    return `<section class="card sec livecard"><div class="row"><h2 class="grow">${ic('eye')} Kdo se teď učí</h2><span class="small ${joined ? 'okc' : 'mut'}">${joined ? '● připojeno' : 'připojuji…'}</span></div>
      ${ps.length ? `<div class="lvlist">${ps.map(x => { const a = x.act || {}; return `<div class="lvrow">${avatar({ name: x.name, color: x.color })}<div class="grow"><b>${esc(x.name)}</b><span class="small mut">${a.live ? `${esc(a.where)} · ${esc(a.title)}` : a.where ? `je v aplikaci (${esc(a.where)})` : 'je v aplikaci'}</span></div><button class="btn sm" data-act="liveWatch" data-dev="${esc(x.dev)}">${ic('eye')} Sledovat a vést</button></div>`; }).join('')}</div>` : `<p class="mut small" style="margin-top:6px">Teď tu nikdo jiný není. Až ${profilesList().length > 1 ? 'někdo z rodiny' : 'dítě'} otevře aplikaci na svém telefonu, objeví se tady – a můžete sledovat, co píše, a radit mu.</p>`}</section>`;
  }
  let chT = 0;
  function changed() { clearTimeout(chT); chT = setTimeout(() => { if (CUR() && (V.tab === 'family' || V.tab === 'home') && !(document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) && !$('#layer').firstChild && !$('#dlg').firstChild) renderTab(); }, 300); }

  /* ---------- start ---------- */
  function start() { want = true; retry = 0; connect(); }
  function stop() { send('bye', { dev: DEV }); want = false; clearTimeout(rtimer); drop(); for (const k of Object.keys(peers)) delete peers[k]; }
  /* upozornění na rozcestníku: někdo z rodiny se právě učí */
  function hubHTML() {
    if (!joined) return '';
    const ps = list().filter(x => x.act && x.act.live && x.pid !== (CUR() || {}).id);
    return ps.map(x => `<div class="notice livenote">${avatar({ name: x.name, color: x.color })}<div class="grow"><b>${esc(x.name)} se teď učí</b><p class="small mut">${esc([x.act.where, x.act.title].filter(Boolean).join(' · '))}</p></div><button class="btn sm" data-act="liveWatch" data-dev="${esc(x.dev)}">${ic('eye')} Sledovat</button></div>`).join('');
  }
  function init() {
    new MutationObserver(layerChanged).observe($('#layer'), { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class', 'aria-pressed'] });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { send('bye', { dev: DEV }); }
      else { if (ws && ws.readyState > 1) drop(); if (!ws) { retry = 0; connect(); } else hello(); }
    });
    addEventListener('online', () => { retry = 0; connect(); });
    addEventListener('pagehide', () => send('bye', { dev: DEV }));
    BUS.addEventListener('sync', () => { if (Sync.linked && !ws) start(); });
    setInterval(() => {
      if (joined) hello();
      const t = Date.now(); let ch = false;
      for (const [k, w] of Object.entries(watchers)) if (w.until < t) { delete watchers[k]; ch = true; }
      if (ch) badge();
      for (const [k, x] of Object.entries(peers)) if (t - x.seen > 70000) { delete peers[k]; ch = true; }
      if (ch) changed();
    }, 20000);
    if (Sync.linked) start();
  }
  const acts = { liveWatch: el => openView(el.dataset.dev) };
  return { init, start, stop, cardHTML, hubHTML, acts, clean, nudge: () => send('sync', { dev: DEV }), get joined() { return joined; }, get peers() { return peers; }, dev: DEV, _: { onMsg, snap, list } };
})();
Object.assign(ACT, Live.acts);
Live.init();
