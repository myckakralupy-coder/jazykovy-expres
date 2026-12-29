/* Rodinný expres – Fitness: hlas a zvuky, přehrávač tréninku, vlastní videa.
   Přehrávač jede po krocích: příprava → cvičení → pauza. U tréninku v posilovně končí série tlačítkem Hotovo a váhu s opakováním
   jde hned v pauze opravit; jóga, Tibeťani a kruhové tréninky jedou samy podle času nebo počtu opakování figurky.
   Stejný stav se posílá i na spárovanou televizi (fittv.js). */
'use strict';
const FitSay = (() => {
  let on = lsGet('jx1:ftvoice') !== '0', ctx = null, warned = false, tok = 0;
  const ok = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  function voice() { try { const L = speechSynthesis.getVoices().filter(v => /^cs/i.test(v.lang)); const sc = v => (/natural|neural|premium|enhanced|online/i.test(v.name) ? 4 : 0) + (/google|zuzana|vlasta|antonin/i.test(v.name) ? 2 : 0); return L.sort((a, b) => sc(b) - sc(a))[0] || null; } catch (e) { return null; } }
  function ac() { try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = ctx || new AC(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch (e) { return null; } }
  function utter(t, o) { const u = new SpeechSynthesisUtterance(String(t).replace(/[„“”"]/g, '').replace(/–/g, ', ')), v = voice(); if (v) u.voice = v; u.lang = 'cs-CZ'; u.rate = (o && o.rate) || 1; u.volume = o && o.vol != null ? o.vol : 1; return u; }
  function say(t, o) { if (!on || !ok || !t) return; try { const V0 = speechSynthesis.getVoices(); if (V0.length && !voice()) { if (!warned) { warned = true; toast('V tomhle zařízení chybí český hlas. Přidáš ho v nastavení Převodu textu na řeč.'); } return; } if (!(o && o.q)) speechSynthesis.cancel(); speechSynthesis.speak(utter(t, o)); } catch (e) { /* bez hlasu */ } }
  /* postupně přečíst seznam; i = co se právě čte */
  function seq(L, cb, end) { const my = ++tok; if (!ok) { end && end(); return; } try { speechSynthesis.cancel(); } catch (e) { /* nic */ } let i = -1; const next = () => { if (my !== tok) return; i++; if (i >= L.length) { end && end(); return; } cb && cb(i); const u = utter(L[i], { rate: .97 }); let dn = false; const fin = () => { if (dn) return; dn = true; clearTimeout(t); setTimeout(next, 260); }, t = setTimeout(fin, 1800 + L[i].length * 95); u.onend = fin; u.onerror = fin; try { speechSynthesis.speak(u); } catch (e) { fin(); } }; next(); }
  function stop() { tok++; try { if (ok) speechSynthesis.cancel(); } catch (e) { /* nic */ } }
  /* pípnutí a gong */
  function tone(f, d, v, type, at) { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (at || 0); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v || .16, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .05); }
  const beep = k => { if (k === 'tik') tone(880, .09, .1); else if (k === 'go') { tone(660, .12, .16); tone(990, .3, .18, 'sine', .12); } else if (k === 'rep') tone(520, .06, .07, 'triangle'); else if (k === 'end') { [523, 659, 784].forEach((f, i) => tone(f, .5, .13, 'sine', i * .11)); } else if (k === 'gong') { [[196, 3.4, .2], [294, 2.8, .1], [392.5, 2.2, .07], [523, 1.6, .035]].forEach(([f, d, v]) => tone(f, d, v)); } };
  return { say, seq, stop, beep, ac, unlock: () => { ac(); }, get on() { return on; }, set on(v) { on = v; lsSet('jx1:ftvoice', v ? '1' : '0'); if (!v) stop(); }, ok };
})();

/* vlastní videa cviků a fotka posilovny: jen v tomhle zařízení (IndexedDB) */
const FitVid = (() => {
  let db = null; const urls = {};
  const open = () => db ? Promise.resolve(db) : new Promise((ok, no) => { try { const r = indexedDB.open('jx-fit', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => { db = r.result; ok(db); }; r.onerror = () => no(r.error); } catch (e) { no(e); } });
  const tx = (m, f) => open().then(d => new Promise((ok, no) => { const t = d.transaction('f', m), q = f(t.objectStore('f')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }));
  const get = k => tx('readonly', s => s.get(k)).catch(() => null);
  async function put(k, file) { if (k === 'gym') file = await shrink(file); try { await tx('readwrite', s => s.put(file, k)); if (urls[k]) { URL.revokeObjectURL(urls[k]); delete urls[k]; } } catch (e) { toast('Soubor se nevešel do úložiště telefonu. Zkus kratší video.'); throw e; } }
  const del = k => tx('readwrite', s => s.delete(k)).catch(() => {});
  async function shrink(f) { try { const b = await createImageBitmap(f), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(r, 'image/jpeg', .84)); } catch (e) { return f; } }
  function pick(accept, cb) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.style.display = 'none'; document.body.appendChild(i); i.onchange = () => { const f = i.files && i.files[0]; i.remove(); if (f) cb(f); }; i.click(); setTimeout(() => { if (i.isConnected) i.remove(); }, 12e4); }
  const url = (k, b) => urls[k] || (urls[k] = URL.createObjectURL(b));
  async function show(x) { const el = $('#ftOwn'); if (!el) return; const b = await get('v:' + x); if (!el.isConnected) return; el.innerHTML = b ? `<video src="${url('v:' + x, b)}" controls playsinline loop preload="metadata"></video><button class="link">Smazat video</button>` : ''; const d = $('button', el); if (d) d.onclick = () => confirmDlg('Smazat vlastní video?', 'Zmizí jen z tohohle zařízení.', 'Smazat', () => del('v:' + x).then(() => show(x)), 'Nechat', true); }
  async function gym(el) { const b = await get('gym'); if (!el || !el.isConnected) return; el.innerHTML = b ? `<img src="${url('gym', b)}" alt="Naše posilovna">` : ''; }
  return { get, put, del, pick, show, gym, url };
})();

const FitPlay = (() => {
  const { X } = FitData, A = FitAnim.A; let R = null;
  const NAMES = ['', 'jedna', 'dva', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset', 'jedenáct', 'dvanáct', 'třináct', 'čtrnáct', 'patnáct', 'šestnáct', 'sedmnáct', 'osmnáct', 'devatenáct', 'dvacet', 'dvacet jedna'];
  /* box: kombinace, které hlas volá (1 levá přímá, 2 pravá přímá, 3 levý hák, 4 pravý hák) */
  const CB = { a: [[1], [1, 2], [1, 1], [1, 2]], b: [[1, 1, 2], [1, 2], [1, 2, 1], [1, 2, 1, 2]], c: [[1, 2, 3], [3, 4], [2, 3], [1, 2, 3, 4]], d: [[1, 2], [1, 2, 3], ['kryt', 2], [1, 1, 2], ['kolena'], [1, 2, 3, 4], ['krok zpátky', 1, 2]] }, CBL = '1 levá přímá · 2 pravá přímá · 3 levý hák · 4 pravý hák';
  const low = s => s.charAt(0).toLowerCase() + s.slice(1);
  const spoken = (e, it) => (it && it.nm ? it.nm.replace(/^(\d)\. kolo: /, (m, n) => ['', 'První', 'Druhé', 'Třetí', 'Čtvrté', 'Páté', 'Šesté'][n] + ' kolo, ') : e.n).replace(/^(\d)\. Tibeťan – /, (m, n) => ['', 'První', 'Druhý', 'Třetí', 'Čtvrtý', 'Pátý'][n] + ' Tibeťan. ').replace(/\(.*?\)/g, '');

  /* trénink → kroky */
  function plan(w) {
    const S0 = [], n = w.items.length;
    w.items.forEach((it, ii) => {
      const e = X[it.x], flow = w.auto || it.warm || it.cool, last = ii === n - 1;
      if (ii === 0) S0.push({ t: 'prep', sec: flow ? 8 : 6, it, e, ii, set: 1 });
      for (let s = 1; s <= it.se; s++) {
        (it.side ? [0, 1] : [0]).forEach(sd => { if (sd) S0.push({ t: 'prep', sec: 4, it, e, ii, set: s, sd, sw: 1 }); S0.push({ t: 'work', it, e, ii, set: s, sd, auto: flow || !!it.sec }); });
        if (s < it.se) S0.push({ t: 'rest', sec: it.pa || 45, it, e, ii, set: s + 1, of: s });
      }
      if (!last) { const nx = w.items[ii + 1], gym = !w.auto && !it.warm && !it.cool; S0.push({ t: gym ? 'rest' : 'prep', sec: gym ? it.pa || 60 : it.pa && w.auto ? it.pa : /^(run|chuze)$/.test(nx.x) && ii ? 1 : 7, it: nx, e: X[nx.x], ii: ii + 1, set: 1, of: it.se, ch: 1, pi: it }); }
    });
    return S0;
  }
  const goalN = (it, e) => it.sec ? 0 : it.d || it.p || (it.re ? it.re[1] : 0);
  function goalTxt(s) { const it = s.it; return it.sec ? Fit.mss(it.sec) : it.d ? `${it.d} ${plural(it.d, 'dech', 'dechy', 'dechů')}` : it.p ? `${it.p} pulzů` : it.re[0] === it.re[1] ? `${it.re[0]}×` : `${it.re[0]}–${it.re[1]}×`; }

  function start(pid, w, o) {
    o = o || {}; FitSay.unlock(); if (R) stopAll();
    R = { pid, w, st: plan(w), i: -1, ex: {}, t0: Date.now(), act: 0, kc: 0, hr: [], pause: false, kg: {}, tv: !!o.tv, kgBody: Fit.P(pid).kg, spoke: {} };
    w.items.forEach(it => { if (it.kg) R.kg[it.x] = it.kg; });
    $('#layer').innerHTML = `<div class="lx ftlx ftp${R.tv ? ' tv' : ''}" role="dialog" aria-modal="true" aria-label="${esc(w.n)}"><div class="lx-top"><button class="icon-btn" id="fpX" aria-label="Ukončit trénink">${ic('x')}</button><div class="ftpb" id="fpBar"></div><span class="fthr" id="fpHr" hidden></span><button class="icon-btn" id="fpV" aria-label="Hlas" aria-pressed="${FitSay.on}">${ic(FitSay.on ? 'speaker' : 'mute')}</button><button class="icon-btn" id="fpTv" aria-label="Velké zobrazení pro televizi">${ic('tv')}</button></div>
      <div class="ftpm"><div class="ftps"><div class="ft3" id="fpS"></div><div class="ftcap" id="ftCap"></div><div class="ftlab" id="ftLab" hidden></div><div class="ftcb" id="fpCb" hidden></div></div><div class="ftpi" id="fpI"></div></div></div>`;
    document.body.style.overflow = 'hidden'; const top = $('#layer .ftp');
    $('#fpX').onclick = ask; $('#fpV').onclick = e => { FitSay.on = !FitSay.on; const b = e.currentTarget; b.innerHTML = ic(FitSay.on ? 'speaker' : 'mute'); b.setAttribute('aria-pressed', String(FitSay.on)); if (FitSay.on) FitSay.say('Hlas zapnutý.'); };
    $('#fpTv').onclick = () => { R.tv = !R.tv; top.classList.toggle('tv', R.tv); if (R.tv) full(); else unfull(); };
    top.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) ctl(b.dataset.p, b); });
    Fit.mount('#fpS', 'ov', st => { R.stg = st; st.pad = 1.08; st.auto = true; st.speed = 1; st.setLook(Fit.lookFor(pid)); go(0); });
    if (!window.THREE) setTimeout(() => { if (R && R.i < 0) go(0); }, 2500);
    if (R.tv) full(); lock(); R.tick = setInterval(tick, 100); addEventListener('keydown', key, true);
    if (typeof FitTv !== 'undefined') FitTv.follow(true);
  }
  async function lock() { try { if (navigator.wakeLock) { R.wl = await navigator.wakeLock.request('screen'); } } catch (e) { /* nic */ } }
  function full() { const el = document.documentElement; try { const p = el.requestFullscreen && el.requestFullscreen(); if (p) p.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* nic */ } }).catch(() => {}); } catch (e) { /* nic */ } }
  function unfull() { try { if (document.fullscreenElement) document.exitFullscreen(); screen.orientation.unlock(); } catch (e) { /* nic */ } }
  const cur = () => R && R.st[R.i];

  /* přejít na krok */
  function go(i) {
    if (!R) return; if (i >= R.st.length) { done(); return; } leave(); R.i = Math.max(0, i); const s = cur(), st = R.stg, e = s.e; s.beg = Date.now(); s.left = s.t === 'work' ? (s.it.sec || 0) : s.sec; s.cnt = 0; R.last = Date.now(); R.pause = false; s.b3 = {};
    if (st) { st.speed = s.t === 'work' ? 1 : .9; st.play(A[s.it.x], { hot: Fit.hotOf(e), mir: s.sd === 1, reset: s.t === 'work' || s.ch || R.i === 0, keepCam: s.t === 'work' && !s.ch }); st.playing = true; cams(st, s); }
    s.cbN = null; s.cbT = ''; cbShow(s); draw(); talk(s); send();
  }
  /* box na pytli: každých pár vteřin nová kombinace, rychleji podle toho, jak na tom člověk je */
  function combo(s) {
    const el = s.it.sec - s.left; if (s.cbN == null) { s.cbN = 1.8; s.cbI = -1; } if (el < s.cbN) return;
    if (s.left < 3.4) { if (s.cbT) { s.cbT = ''; cbShow(s); send(); } return; }
    const L = CB[s.it.cb], k = [1.3, 1.3, 1, .85][Fit.P(R.pid).lv] || 1; let i; do i = Math.floor(Math.random() * L.length); while (i === s.cbI); s.cbI = i; const c = L[i];
    s.cbT = c.join(' – '); s.cbN = el + (1.7 + c.length * .8) * k; cbShow(s); if (FitSay.on && FitSay.ok) FitSay.say(c.map(z => NAMES[z] || z).join(', '), { rate: 1.12 }); else FitSay.beep('rep'); send();
  }
  function cbShow(s) { const e = $('#fpCb'); if (!e) return; const t = (s && s.t === 'work' && s.cbT) || ''; e.hidden = !t; if (e.textContent !== t) { e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } }
  function leave() { /* započítat čas a energii předchozího kroku */ const s = cur(); if (!s || s.closed) return; s.closed = true; const d = Math.min(1800, (Date.now() - s.beg) / 1000); if (s.t === 'work') { R.act += d; R.kc += Fit.kcalOf(s.e, R.kgBody, d); } else R.kc += 1.7 * R.kgBody * Math.min(d, 240) / 3600; }
  function cams(st, s) {
    const cap = $('#ftCap'), lab = $('#ftLab'), base = (A[s.it.x].cam || [30, 8]).slice(), alt = Math.abs(base[0]) > 55 && Math.abs(base[0]) < 125 ? 34 : 88, sg = s.sd === 1 ? -1 : 1, T = s.e.t || []; let li = -1, lt = Date.now();
    if (lab) lab.hidden = true; if (cap) cap.textContent = '';
    st.on('phase', m => { if (cap && R && cur() === s) { cap.textContent = s.t === 'work' ? m.l : ''; cap.dataset.br = m.br || ''; } });
    st.on('rep', n => { if (!R || cur() !== s || s.t !== 'work' || R.pause) return; onRep(s, n); if (!st.user && n % (4 * Fit3D.clip(A[s.it.x]).reps) === 0) { const k = Math.floor(n / (4 * Fit3D.clip(A[s.it.x]).reps)) % 2; st.yaw = sg * (k ? (Math.abs(base[0]) > 90 ? Math.sign(base[0] || 1) * (180 - alt) : alt) : base[0]); } });
    s.lab = () => { if (!lab || !T.length || s.t !== 'work') { if (lab) lab.hidden = true; return; } const q = Date.now() - lt; if (lab.hidden ? q > 4200 : q > 3600) { if (lab.hidden) { li = (li + 1) % T.length; lab.textContent = T[li][1]; lab.hidden = false; if (li === 0 && s.set === 1 && !s.sd && s.it.se > 1 && s.cnt < 5 && !R.spoke[s.it.x]) { R.spoke[s.it.x] = 1; } } else lab.hidden = true; lt = Date.now(); } if (!lab.hidden) { const p = st.screen(T[li][0]); if (p) { lab.style.left = Math.max(4, Math.min(96, p.x * 100)) + '%'; lab.style.top = Math.max(8, Math.min(86, p.y * 100)) + '%'; lab.classList.toggle('l', p.x > .5); } } };
  }
  function onRep(s, n) {
    s.cnt = n; const g = goalN(s.it, s.e), nEl = $('#fpN'); if (nEl) nEl.textContent = s.it.p ? n : n; if (s.it.sec) return;
    if (s.it.p) { if (n % 10 === 0) FitSay.say(String(n)); } else if (!s.it.d) { if (n <= 21 && (n < g || !s.auto)) { if (FitSay.on && FitSay.ok) FitSay.say(NAMES[n] || String(n)); else FitSay.beep('rep'); } }
    if (s.auto && n >= g) { FitSay.beep('go'); next(true); return; }
    if (!s.auto && n === g - 2 && g >= 6) FitSay.say('Ještě dvě', { q: 1 });
    ring(); send();
  }
  /* co hlas řekne na začátku kroku */
  function talk(s) {
    const e = s.e, it = s.it; if (s.t === 'work') { FitSay.beep('go'); if (s.set === 1 && !s.sd && !R.spoke['w' + it.x]) { R.spoke['w' + it.x] = 1; const c = (e.t || []).slice(0, 2).map(t => t[1]).join('. '); if (!it.cb && (!s.auto || it.sec > 15)) setTimeout(() => { if (R && cur() === s && !s.cnt) FitSay.say(c); }, 900); } return; }
    const g = goalTxt(s).replace('–', ' až ').replace('×', ' opakování').replace(/^(\d+):(\d\d)$/, (m, a, b) => (+a ? `${+a} ${plural(+a, 'minuta', 'minuty', 'minut')} ` : '') + (+b ? `${+b} sekund` : ''));
    if (s.sw) FitSay.say('Druhá strana.'); else if (s.t === 'prep') FitSay.say(`${R.i === 0 ? 'Začínáme. ' : 'Další: '}${spoken(e, it)}. ${g}.`); else if (s.ch) FitSay.say(`Hotovo. Pauza. Potom ${low(spoken(e, it))}.`); else FitSay.say(`Pauza. Zbývá ${it.se - s.of} ${plural(it.se - s.of, 'série', 'série', 'sérií')}.`);
  }
  function tick() {
    if (!R) return; const s = cur(); if (!s) return; const t = Date.now(), dt = (t - R.last) / 1000; R.last = t; if (s.lab) s.lab(); if (R.pause) return;
    const hr = typeof FitHod !== 'undefined' ? FitHod.bpm() : 0; if (hr) { R.hr.push(hr); if (R.hr.length > 40000) R.hr.shift(); const h = $('#fpHr'); if (h) { h.hidden = false; const z = FitHod.zone(R.pid, hr); h.innerHTML = `${ic('heart')}<b>${hr}</b><small>${z.t}</small>`; h.dataset.z = z.k; } }
    if (s.t === 'work' && !s.it.sec) { if (!(R.n = ((R.n || 0) + 1) % 10)) send(); return; }
    s.left -= dt; const el = $('#fpT'), v = Math.ceil(s.left - .05); if (el && el.textContent !== show(s, v)) el.textContent = show(s, v); ring();
    for (const k of [3, 2, 1]) if (v === k && !s.b3[k]) { s.b3[k] = 1; FitSay.beep('tik'); }
    if (s.t === 'work' && s.it.cb) combo(s);
    if (s.t === 'work' && s.it.sec >= 40 && !s.it.cb && !s.half && s.left <= s.it.sec / 2) { s.half = 1; FitSay.say('Půlka za tebou.'); }
    if (s.t === 'rest' && s.sec >= 40 && !s.ten && s.left <= 10) { s.ten = 1; FitSay.say('Připrav se.'); }
    if (s.left <= 0) { next(true); return; } if (!(R.n = ((R.n || 0) + 1) % 10)) send();
  }
  const show = (s, v) => (s.t === 'work' || s.sec >= 20 ? Fit.mss(Math.max(0, v)) : String(Math.max(0, v)));
  function ring() { const s = cur(), c = $('#fpR'); if (!s || !c) return; const g = goalN(s.it, s.e), f = s.t === 'work' ? (s.it.sec ? 1 - s.left / s.it.sec : Math.min(1, s.cnt / g)) : 1 - s.left / s.sec; c.style.strokeDashoffset = String(289 * (1 - Math.max(0, Math.min(1, f)))); }

  /* konec kroku: u série zapsat, co se udělalo */
  function next(auto) {
    const s = cur(); if (!s) return;
    if (s.t === 'work') {
      const it = s.it; if (!it.warm && !it.cool) { const L = R.ex[it.x] = R.ex[it.x] || []; if (!(it.side && s.sd === 0)) { const g = goalN(it, s.e), n = it.sec ? Math.round(auto ? it.sec : it.sec - s.left) : auto || !it.re ? g : s.cnt >= it.re[0] ? Math.min(s.cnt, it.re[1]) : it.re[0]; /* figurka jen udává tempo: bez opravy se píše spodní hranice, ať se váha nezvedá sama */ L.push([n, R.kg[it.x] || 0]); R.lastSet = { x: it.x, i: L.length - 1 }; } }
    }
    go(R.i + 1);
  }
  function prev() { const s = cur(); if (!s) return; let i = R.i - 1; if (s.t === 'work' && (Date.now() - s.beg) > 4000) { s.closed = true; go(R.i); return; } while (i > 0 && R.st[i].t !== 'work') i--; const z = R.st[Math.max(0, i)]; if (z.t === 'work' && R.ex[z.it.x]) R.ex[z.it.x].pop(); R.st.slice(Math.max(0, i)).forEach(q => { q.closed = false; }); go(Math.max(0, i)); }
  function pause(v) { const s = cur(); if (!s) return; R.pause = v == null ? !R.pause : v; if (R.stg) R.stg.playing = !R.pause; if (R.pause) FitSay.stop(); R.last = Date.now(); draw(); send(); }
  function ctl(k, b) {
    const s = cur(); if (k === 'fin') { save(); return; } if (k === 'rate') { R.rate = +b.dataset.v; $$('[data-p=rate]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); return; } if (!s) return;
    if (k === 'main') { if (s.t === 'work') { if (s.auto) pause(); else { FitSay.beep('end'); next(false); } } else go(R.i + 1); }
    else if (k === 'next') next(false); else if (k === 'prev') prev(); else if (k === 'pause') pause(); else if (k === 'plus') { s.left += 15; s.sec += 15; ring(); }
    else if (k === 'info') { pause(true); FitSay.seq(s.e.j); }
    else if (/^(kg|re)[+-]$/.test(k)) { const Z = R.lastSet, L = Z && R.ex[Z.x], d = k[2] === '+' ? 1 : -1; if (!L) return; const e = X[Z.x], q = L[Z.i]; if (k[0] === 'k') { /* po skutečných číslech na čince */ q[1] = Fit.kgStep(e, q[1], d, (R.w.items.find(z => z.x === Z.x) || {}).g); R.kg[Z.x] = q[1]; } else q[0] = Math.max(0, q[0] + d * (e.u === 't' || e.u === 'ts' ? 5 : 1)); draw(); }
  }
  function key(e) {
    if (!R || $('#dlg').firstChild) return; const k = e.key;
    if (k === 'Enter' && document.activeElement && document.activeElement.tagName === 'BUTTON') return;
    const m = { ArrowRight: 'next', MediaTrackNext: 'next', ArrowLeft: 'prev', MediaTrackPrevious: 'prev', ' ': 'main', Enter: 'main', MediaPlayPause: 'pause' }[k]; if (m) { e.preventDefault(); e.stopPropagation(); ctl(m); } else if (k === 'Escape') { e.preventDefault(); ask(); }
  }

  /* ---------- vykreslení pravého (dolního) panelu ---------- */
  function draw() {
    const s = cur(), I = $('#fpI'); if (!s || !I) return; const it = s.it, e = s.e, w = R.w, ds = R.st.filter(z => z.t === 'work'), dn = ds.filter(z => R.st.indexOf(z) < R.i).length;
    const bar = $('#fpBar'); if (bar) bar.innerHTML = w.items.length > 1 ? w.items.map((z, i) => `<i class="${i < s.ii ? 'ok' : i === s.ii ? 'on' : ''}">${i === s.ii ? `<b style="width:${Math.round(100 * (s.set - 1 + (s.t === 'work' ? .5 : 0)) / it.se)}%"></b>` : ''}</i>`).join('') : `<i class="on"><b style="width:${Math.round(100 * dn / ds.length)}%"></b></i>`;
    const R0 = (txt, sub, cls) => `<div class="ftring ${cls || ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="46" id="fpR" stroke-dasharray="289" stroke-dashoffset="289"/></svg><div>${txt}${sub ? `<small>${sub}</small>` : ''}</div></div>`;
    const kg = R.kg[it.x], setl = it.se > 1 ? `Série <b>${s.set}</b> z ${it.se}` : w.items.length > 1 ? `<b>${s.ii + 1}.</b> z ${w.items.length}` : '';
    if (s.t === 'work') {
      I.innerHTML = `<div class="ftpt"><p class="ftk">${setl}${it.side ? ` · ${s.sd ? 'druhá' : 'první'} strana` : ''}</p><h1>${esc(it.nm || e.n)}</h1><p class="ftpg0">${esc(goalTxt(s))}${kg ? ` · <b>${esc(Fit.kgTxt(e, kg, it.g))}</b>` : ''}</p></div>
        ${it.sec ? R0(`<b id="fpT">${show(s, Math.ceil(s.left))}</b>`, R.pause ? 'pozastaveno' : '') : R0(`<b id="fpN">${s.cnt}</b>`, it.d ? 'dechů' : it.p ? 'pulzů' : R.pause ? 'pozastaveno' : 'opakování')}
        <div class="ftpc"><button class="icon-btn big" data-p="prev" aria-label="Zpět">${ic('skipb')}</button>${s.auto ? `<button class="btn ftbig2" data-p="main">${ic(R.pause ? 'play' : 'pause')} ${R.pause ? 'Pokračovat' : 'Pauza'}</button>` : `<button class="btn ftbig2" data-p="main">${ic('check')} Hotovo</button>`}<button class="icon-btn big" data-p="next" aria-label="Další">${ic('skip')}</button></div>`;
    } else {
      const Z = R.lastSet, L = Z && R.ex[Z.x], q = L && L[Z.i], gym = s.t === 'rest' && q && !w.auto, ze = Z && X[Z.x];
      I.innerHTML = `<div class="ftpt"><p class="ftk">${s.t === 'rest' ? 'Pauza' : s.sw ? 'Vyměň strany' : R.i === 0 ? 'Připrav se' : 'Další'}</p><h1>${esc(it.nm || e.n)}</h1><p class="ftpg0">${it.se > 1 ? `Série ${s.set} z ${it.se} · ` : ''}${esc(goalTxt(s))}${kg ? ` · <b>${esc(Fit.kgTxt(e, kg, it.g))}</b>` : ''}</p></div>
        ${R0(`<b id="fpT">${show(s, Math.ceil(s.left))}</b>`, '', 'rest')}
        ${gym ? `<div class="ftlogs"><p class="small mut">Kolik to bylo? <b>${esc(ze.n)}</b></p><div class="row"><span class="ftst"><button data-p="re-" aria-label="Míň opakování">−</button><b>${q[0]}${ze.u === 't' || ze.u === 'ts' ? ' s' : '×'}</b><button data-p="re+" aria-label="Víc opakování">+</button></span>${ze.kg ? `<span class="ftst"><button data-p="kg-" aria-label="Míň kil">−</button><b>${Fit.cz(q[1], 1)} kg</b><button data-p="kg+" aria-label="Víc kil">+</button></span>` : ''}</div></div>` : `<p class="fttipx">${esc(it.cb ? CBL : (e.t && e.t[0] && e.t[0][1]) || '')}</p>`}
        <div class="ftpc"><button class="icon-btn big" data-p="prev" aria-label="Zpět">${ic('skipb')}</button><button class="btn ftbig2" data-p="main">${ic('play')} ${s.t === 'rest' ? 'Další série' : 'Jdeme na to'}</button>${s.t === 'rest' ? `<button class="pill" data-p="plus">+15 s</button>` : `<button class="icon-btn big" data-p="info" aria-label="Vysvětlit cvik">${ic('speaker')}</button>`}</div>`;
      if (s.t === 'rest' && s.ch) { const b = $('[data-p=main]', I); if (b) b.innerHTML = ic('play') + ' Další cvik'; }
    }
    ring();
  }

  /* ---------- konec ---------- */
  function done() {
    leave(); R.i = R.st.length; clearInterval(R.tick); const sec = (Date.now() - R.t0) / 1000, sets = Object.values(R.ex).reduce((a, l) => a + l.length, 0), kgs = Object.entries(R.ex).reduce((a, [x, l]) => a + (/^t/.test(X[x].u) ? 0 : l.reduce((b, z) => b + z[0] * z[1] * (X[x].u === 'rs' ? 2 : 1) * (X[x].h === 2 && /cinky|kettlebell/.test(X[x].eq.join()) ? 2 : 1), 0)), 0), v = Fit._.volOf(R.ex), hr = R.hr.length ? Math.round(R.hr.reduce((a, b) => a + b, 0) / R.hr.length) : 0; R.sec = sec; R.hrA = hr;
    FitSay.beep('end'); FitSay.say('Hotovo. Skvělá práce.'); const I = $('#fpI'), st = R.stg; $('#ftCap').textContent = ''; $('#ftLab').hidden = true;
    if (st) { const mx = Math.max(1, ...Object.values(v)); st.play(A.jackLow, { hot: Object.fromEntries(Object.entries(v).map(([m, n]) => [m, Math.min(1, .35 + .65 * n / mx)])), reset: true }); st.playing = true; st.cbs = {}; st.yaw = 14; }
    const bar = $('#fpBar'); if (bar) bar.innerHTML = '<i class="ok"></i>';
    if (I) I.innerHTML = `<div class="ftpt"><p class="ftk">${esc(R.w.n)}</p><h1>Hotovo, paráda!</h1></div><div class="ftkpi in"><div><b>${Math.max(1, Math.round(sec / 60))}</b><span>minut</span></div><div><b>${Fit.cz(Math.round(R.kc / 5) * 5)}</b><span>kcal zhruba</span></div>${hr ? `<div><b>${hr}</b><span>průměrný tep</span></div>` : kgs ? `<div><b>${Fit.cz(kgs)}</b><span>kg zvednuto</span></div>` : `<div><b>${sets}</b><span>${plural(sets, 'série', 'série', 'sérií')}</span></div>`}</div>
      <p class="small mut" style="margin-top:14px">Jaké to bylo?</p><div class="seg ftrate">${[['1', 'Lehké'], ['2', 'Tak akorát'], ['3', 'Těžké']].map(([k, l]) => `<button data-p="rate" data-v="${k}" aria-pressed="${k === '2'}">${l}</button>`).join('')}</div><div class="ftpc"><button class="btn ftbig2" data-p="fin">${ic('check')} Uložit</button></div>`; R.rate = 2;
    send();
  }
  function save() {
    const r = R; if (!r) return; /* lehké / těžké: příště o kousek jinak – upraví se zapsaná opakování poslední série */
    const ex = {}; for (const [x, l] of Object.entries(r.ex)) if (l.length) ex[x] = l.map(z => z.slice());
    if (r.rate === 3) for (const l of Object.values(ex)) if (l.length > 1 && l[l.length - 1][1]) l[l.length - 1][0] = Math.max(1, l[l.length - 1][0] - 1);
    Fit.finish(r.pid, r.w, { sec: r.sec, kc: r.kc, ex, hr: r.hrA, rate: r.rate }); stopAll(); Fit.closeLayer(); toast('Uloženo do deníku. Teď voda, jídlo a odpočinek.');
  }
  function ask() {
    if (!R) return; if (R.i >= R.st.length) { save(); return; } const did = Object.values(R.ex).some(l => l.length), was = R.pause; pause(true);
    openDlg(`<h2>Ukončit trénink?</h2><p>${did ? 'Hotové série se uloží do deníku.' : 'Zatím není co uložit.'}</p><div class="acts"><button class="btn ghost" id="qzN">Cvičit dál</button><button class="btn" id="qzY">${did ? 'Uložit a skončit' : 'Skončit'}</button></div>`, d => { $('#qzN', d).onclick = () => { closeDlg(); if (!was) pause(false); }; $('#qzY', d).onclick = () => { closeDlg(); if (did) done(); else { stopAll(); Fit.closeLayer(); } }; }, 'Ukončit trénink');
  }
  function stopAll() { if (!R) return; clearInterval(R.tick); removeEventListener('keydown', key, true); FitSay.stop(); if (R.stg) { R.stg.cbs = {}; R.stg.speed = 1; } try { if (R.wl) R.wl.release(); } catch (e) { /* nic */ } unfull(); if (typeof FitTv !== 'undefined') { FitTv.send({ m: 'idle' }); FitTv.follow(false); } R = null; }

  /* stav pro televizi */
  function send() {
    if (typeof FitTv === 'undefined' || !FitTv.paired || !R) return; const s = cur(), L = Fit.lookFor(R.pid), who = (Fit.prof(R.pid) || {}).name || '';
    if (!s) { FitTv.send({ m: 'done', who, wn: R.w.n, min: Math.max(1, Math.round((R.sec || 0) / 60)), kc: Math.round(R.kc / 5) * 5, look: L }); return; }
    FitTv.send({ m: s.t, x: s.it.x, mir: s.sd === 1, look: L, who, wn: R.w.n, n: s.it.nm || s.e.n, set: s.set, se: s.it.se, goal: goalTxt(s), kg: Fit.kgTxt(s.e, R.kg[s.it.x], s.it.g), cb: s.it.cb ? (s.t === 'work' ? s.cbT || '' : CBL) : undefined, cnt: s.cnt, sec: s.it.sec || 0, left: Math.round(s.left * 10) / 10, dur: s.t === 'work' ? s.it.sec || 0 : s.sec, g: goalN(s.it, s.e), ii: s.ii, nn: R.w.items.length, ps: R.pause ? 1 : 0, sw: s.sw ? 1 : 0, side: s.it.side ? s.sd + 1 : 0, hr: typeof FitHod !== 'undefined' ? FitHod.bpm() : 0, u: s.it.d ? 'dechů' : s.it.p ? 'pulzů' : 'opakování' });
  }
  document.addEventListener('visibilitychange', () => { if (R && document.visibilityState === 'visible') lock(); });
  return { start, ctl: k => R && ctl(k), get on() { return !!R; }, close: ask, CBL, _: { plan, goalTxt, get R() { return R; }, go, next, CB } };
})();
