/* Rodinný expres – Fitness na televizi.
   Televize otevře tv.html (stačí její prohlížeč), ukáže kód a čeká. Telefon se podle kódu připojí a posílá, co se právě cvičí;
   televize si figurku kreslí sama, takže obraz je plynulý a telefon slouží jako ovladač. Zprávy jdou přes Supabase Realtime
   (broadcast) do kanálu odvozeného z kódu, nic se neukládá. Okno ve stejném prohlížeči (počítač přes HDMI) se spojí i bez internetu. */
'use strict';
const FitChan = (() => {
  const hex = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
  return function open(cfg, code, onMsg, onState) {
    let ws = null, ref = 1, hb = 0, dead = false, retry = 0, joined = false, topic = '', rt = 0;
    const raw = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }, st = v => { joined = v; try { onState && onState(v); } catch (e) { /* nic */ } };
    async function go() {
      if (dead || !cfg.url || !window.WebSocket || !(window.crypto && crypto.subtle)) return;
      try { topic = 'realtime:jxtv-' + hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('jx-tv:' + code))).slice(0, 32); ws = new WebSocket(cfg.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(cfg.key) + '&vsn=1.0.0'); } catch (e) { again(); return; }
      ws.onopen = () => { raw({ topic, event: 'phx_join', payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false }, access_token: cfg.key }, ref: String(ref++), join_ref: '1' }); clearInterval(hb); hb = setInterval(() => raw({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(ref++) }), 25000); };
      ws.onmessage = m => { let d; try { d = JSON.parse(m.data); } catch (e) { return; } if (!d || d.topic !== topic) return; if (d.event === 'phx_reply' && !joined) { if (d.payload && d.payload.status === 'ok') { retry = 0; st(true); } else again(); } else if (d.event === 'broadcast' && d.payload && d.payload.event === 'f') onMsg(d.payload.payload || {}); else if (d.event === 'phx_error' || d.event === 'phx_close') again(); };
      ws.onclose = again; ws.onerror = () => {};
    }
    function again() { clearInterval(hb); if (ws) { ws.onclose = ws.onmessage = ws.onerror = null; try { ws.close(); } catch (e) { /* nic */ } } ws = null; if (joined) st(false); clearTimeout(rt); if (!dead) rt = setTimeout(go, Math.min(20000, 1200 * 2 ** retry++)); }
    go();
    return { send: p => { if (joined) raw({ topic, event: 'broadcast', payload: { type: 'broadcast', event: 'f', payload: p }, ref: String(ref++), join_ref: '1' }); return joined; }, close: () => { dead = true; clearTimeout(rt); clearInterval(hb); if (ws) { ws.onclose = null; try { ws.close(); } catch (e) { /* nic */ } } ws = null; joined = false; }, get joined() { return joined; } };
  };
})();

/* telefon: párování a posílání */
const FitTv = (() => {
  if (typeof lsGet === 'undefined') return null; /* na televizi se tahle část nepoužívá */
  const CK = 'jx1:fttv', bc = (() => { try { return new BroadcastChannel('jx-fit-tv'); } catch (e) { return null; } })(); let ch = null, code = '', seen = 0, win = 0, last = null, iv = 0;
  const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').slice(0, 5);
  const can = () => !PWA.embedded && !!Sync.cfg().url, alive = () => (ch && ch.joined && Date.now() - seen < 40000) || Date.now() - win < 40000;
  function got(p) { if (p.from !== 'tv') return; seen = Date.now(); if (p.k === 'key') FitPlay.ctl(p.v); else if (p.k === 'hi' && last) post(last); upd(); }
  if (bc) bc.onmessage = e => { const p = e.data || {}; if (p.from !== 'tv') return; win = Date.now(); if (p.k === 'key') FitPlay.ctl(p.v); else if (p.k === 'hi' && last) post(last); upd(); };
  const post = o => { const m = Object.assign({ from: 'ph' }, o); if (ch) ch.send(m); if (bc) bc.postMessage(m); };
  function connect(c) { if (ch) ch.close(); code = c; lsSet(CK, c); seen = 0; ch = FitChan(Sync.cfg(), c, got, () => { post({ m: 'ping' }); upd(); }); clearInterval(iv); iv = setInterval(() => post({ m: 'ping' }), 15000); }
  const send = o => { last = o; if (alive() || (ch && ch.joined)) post(o); };
  /* na začátku tréninku se samo připojí k televizi, která už byla spárovaná */
  function follow(on) { if (on) { const c = lsGet(CK); if (c && !ch && can()) connect(c); } }
  function off() { if (ch) { post({ m: 'bye' }); ch.close(); } ch = null; code = ''; seen = 0; clearInterval(iv); try { localStorage.removeItem(CK); } catch (e) { /* nic */ } upd(); }
  function upd() { const s = $('#tvSt'); if (!s) return; const c = lsGet(CK); s.innerHTML = alive() ? `${ic('check')} Televize je spojená${c ? ` (kód ${esc(c)})` : ''}. Spusť trénink a telefon bude ovladač.` : ch ? 'Hledám televizi s tímhle kódem…' : ''; s.className = 'small ' + (alive() ? 'okc' : 'mut'); }
  const addr = () => (location.hostname && !/^(localhost|127)/.test(location.hostname) ? location.host + location.pathname.replace(/index\.html$/, '') : 'myckakralupy-coder.github.io/jazykovy-expres/') + 'tv.html';
  function dlg() {
    const no = !can(), c = lsGet(CK) || '';
    openDlg(`<h2>Cvičení na televizi</h2>
      <section class="fttvw"><h3>Zrcadlit telefon</h3><p>Nejrychlejší cesta. Na telefonu Samsung stáhni horní lištu, klepni na <b>Smart View</b> a vyber televizi. U jiných telefonů se to jmenuje Odeslat nebo Zrcadlení obrazovky.</p><p>Trénink pak spusť tlačítkem <b>Na televizi</b>. Obraz se otočí na šířku a písmo bude čitelné z gauče.</p></section>
      <section class="fttvw"><h3>Televize jako obrazovka, telefon jako ovladač</h3><p>Na televizi otevři prohlížeč a napiš adresu <b class="ftadr">${esc(addr())}</b>. Ulož si ji do záložek. Televize ukáže kód, ten opiš sem:</p>
        <div class="row" style="gap:8px"><input class="inp ftcode" id="tvC" maxlength="6" value="${esc(c)}" placeholder="K7P4Q" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Kód z televize"${no ? ' disabled' : ''}><button class="btn" id="tvG"${no ? ' disabled' : ''}>Spojit</button>${c ? '<button class="link" id="tvO">Odpojit</button>' : ''}</div><p class="small mut" id="tvSt">${no ? 'V téhle ukázce spojení nefunguje, potřebuje nasazenou aplikaci s rodinným serverem.' : ''}</p></section>
      <section class="fttvw"><h3>Starší televize v posilovně</h3><p>Stačí jí zásuvka HDMI. Zapoj do ní malý přehrávač, třeba Chromecast nebo Fire TV Stick, a telefon na něj zrcadlí obraz přes Wi-Fi. Druhá možnost je kabel z USB-C na HDMI, ten ale umí jen některé telefony.</p></section>
      <section class="fttvw"><h3>Počítač připojený kabelem</h3><p>Otevři druhé okno, přetáhni ho na televizi a dej na celou obrazovku.</p><button class="btn ghost sm" id="tvW"${PWA.embedded ? ' disabled' : ''}>Otevřít okno pro televizi</button></section>
      <div class="acts"><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      const go = () => { const v = norm($('#tvC', d).value); if (v.length < 5) { $('#tvC', d).focus(); return; } $('#tvC', d).value = v; connect(v); upd(); }; $('#tvG', d).onclick = go; $('#tvC', d).addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); const o = $('#tvO', d); if (o) o.onclick = () => { off(); o.remove(); $('#tvC', d).value = ''; };
      $('#tvW', d).onclick = () => { window.open('tv.html', 'jxtv', 'width=1280,height=720'); }; if (c && can() && !ch) connect(c); if (!no) upd();
    }, 'Cvičení na televizi');
  }
  return { dlg, send, follow, connect, get paired() { return alive(); }, _: { got, norm } };
})();

/* televize: přijímá stav a kreslí */
const FitTvBox = (() => {
  const Q = s => document.querySelector(s); let st = null, S = null, t0 = 0, ch = null, bc = null, lookK = '', code = '', seen = 0, idleX = '', hbT = 0;
  const mss = s => { s = Math.max(0, Math.ceil(s - .05)); return s >= 60 || true ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : String(s); };
  const post = o => { const m = Object.assign({ from: 'tv' }, o); if (ch) ch.send(m); if (bc) bc.postMessage(m); };
  function start(cfg) {
    const AB = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; try { code = localStorage.getItem('jxtv') || ''; } catch (e) { code = ''; } if (!/^[2-9A-HJ-NP-Z]{5}$/.test(code)) { const u = new Uint8Array(5); crypto.getRandomValues(u); code = Array.from(u, x => AB[x % AB.length]).join(''); try { localStorage.setItem('jxtv', code); } catch (e) { /* nic */ } }
    Q('#code').textContent = code.split('').join(' ');
    Fit3D.load().then(() => { st = new Fit3D.Stage(Q('#cv'), { shadow: 1024, dpr: 1.5, drag: false }); st.setLook({ shirt: '#cc2235' }); idle(); }).catch(() => { document.body.dataset.m = 'old'; });
    try { bc = new BroadcastChannel('jx-fit-tv'); bc.onmessage = e => got(e.data || {}); } catch (e) { bc = null; }
    ch = FitChan(cfg, code, got, v => { document.body.dataset.net = v ? '1' : '0'; if (v) post({ k: 'hi' }); }); post({ k: 'hi' });
    addEventListener('keydown', e => { const k = { ArrowRight: 'next', ArrowLeft: 'prev', Enter: 'main', ' ': 'main', MediaPlayPause: 'pause', MediaPlay: 'pause', MediaPause: 'pause', MediaTrackNext: 'next', MediaTrackPrevious: 'prev' }[e.key]; if (k) { e.preventDefault(); post({ k: 'key', v: k }); if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); } });
    setInterval(tick, 100);
  }
  function idle() { const L = ['tcMraky', 'pozdrav', 'tib5', 'jack', 'valecnik2', 'squat']; const n = () => { if (S && S.m !== 'idle' && S.m !== 'ping') return; idleX = L[(L.indexOf(idleX) + 1) % L.length]; if (st) { st.pad = 1.1; st.play(FitAnim.A[idleX], { hot: {} }); st.playing = true; } }; n(); clearInterval(idle.iv); idle.iv = setInterval(n, 12000); }
  function got(p) {
    if (p.from !== 'ph') return; seen = Date.now(); document.body.dataset.on = '1'; if (p.m === 'ping') { post({ k: 'ok' }); return; } if (p.m === 'bye' || p.m === 'idle') { S = null; document.body.dataset.m = 'idle'; idle(); return; }
    const ch0 = !S || S.x !== p.x || S.m !== p.m || S.mir !== p.mir || S.set !== p.set; S = p; t0 = Date.now(); document.body.dataset.m = p.m; document.body.dataset.ps = p.ps ? '1' : '0';
    if (st && p.look) { const k = JSON.stringify(p.look); if (k !== lookK) { lookK = k; st.setLook(p.look); } }
    if (p.m === 'done') { if (st) { st.play(FitAnim.A.jackLow, { hot: {}, reset: true }); st.playing = true; } text('#n', 'Hotovo, paráda!'); text('#k', p.wn || ''); text('#g', `${p.min || 0} min · ${p.kc || 0} kcal`); text('#b', '👏'); text('#s', ''); return; }
    const e = FitData.X[p.x]; if (!e || !FitAnim.A[p.x]) return;
    if (st) { st.pad = 1.08; if (ch0) { st.play(FitAnim.A[p.x], { mir: !!p.mir, hot: Object.assign({}, ...e.m2.map(m => ({ [m]: .42 })), ...e.m.map(m => ({ [m]: 1 }))), reset: p.m === 'work' }); cam(e); } st.playing = !p.ps; }
    text('#n', p.n || e.n); text('#k', p.dech ? p.kk || '' : p.m === 'rest' ? 'Pauza, potom' : p.m === 'prep' ? (p.sw ? 'Vyměň strany' : 'Připrav se') : `${p.who ? p.who + ' · ' : ''}${p.se > 1 ? `série ${p.set} z ${p.se}` : `${(p.ii || 0) + 1}. z ${p.nn || 1}`}${p.side ? (p.side === 2 ? ' · druhá strana' : ' · první strana') : ''}`);
    text('#g', [p.goal, p.kg].filter(Boolean).join(' · ')); text('#s', p.m === 'work' ? (p.sec ? '' : p.u || '') : ''); const L = Q('#pr'); if (L) L.style.width = Math.round(100 * ((p.ii || 0) + (p.set || 1) / Math.max(1, p.se || 1) * .9) / Math.max(1, p.nn || 1)) + '%'; const h = Q('#hr'); if (h) { h.hidden = !p.hr; h.textContent = p.hr ? '♥ ' + p.hr : ''; }
    const T = p.dech ? [] : p.cb != null ? [] : e.t || []; clearInterval(got.iv); let i = 0; const c = Q('#tip'); if (c) c.classList.toggle('big', p.m === 'work' && !!p.cb); if (c && p.cb != null) c.textContent = p.cb; else if (c) { c.textContent = T[0] ? T[0][1] : ''; got.iv = setInterval(() => { i = (i + 1) % Math.max(1, T.length); c.textContent = T[i] ? T[i][1] : ''; }, 5000); } tick();
  }
  function cam(e) { const b = (FitAnim.A[e.id].cam || [30, 8]).slice(), alt = Math.abs(b[0]) > 55 && Math.abs(b[0]) < 125 ? 34 : 88; st.on('phase', m => text('#cap', S && S.m === 'work' && !S.dech ? m.l : '')); st.on('rep', n => { const k = Math.floor(n / 4) % 2, s = st.mir ? -1 : 1; st.yaw = s * (k ? (Math.abs(b[0]) > 90 ? Math.sign(b[0] || 1) * (180 - alt) : alt) : b[0]); }); }
  const text = (s, t) => { const e = Q(s); if (e && e.textContent !== t) e.textContent = t; };
  function tick() { if (Date.now() - hbT > 12000) { hbT = Date.now(); post({ k: 'ok' }); } if (seen && Date.now() - seen > 60000) { seen = 0; document.body.dataset.on = '0'; if (S) { S = null; document.body.dataset.m = 'idle'; idle(); } } if (!S || S.m === 'done') return; const timed = S.m !== 'work' || S.sec; if (S.up) { text('#b', mss((S.left || 0) + (S.ps ? 0 : (Date.now() - t0) / 1000))); return; } const lf = S.left - (S.ps ? 0 : (Date.now() - t0) / 1000); text('#b', S.dech ? String(S.cnt || Math.max(1, Math.ceil(lf - .05))) : timed ? mss(lf) : String(S.cnt || 0)); const r = Q('#ring'); if (r) { const f = timed ? 1 - (S.left - (S.ps ? 0 : (Date.now() - t0) / 1000)) / Math.max(1, S.dur) : (S.cnt || 0) / Math.max(1, S.g || 1); r.style.strokeDashoffset = String(289 * (1 - Math.max(0, Math.min(1, f)))); } }
  return { start, _: { got, get S() { return S; } } };
})();
