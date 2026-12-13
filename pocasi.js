'use strict';
/* ---------- Rodinný expres – počasí na 3 dny u pozdravu podle ČHMÚ ----------
   Místo: výchozí Dobříš, jde vybrat jiné místo nebo „podle polohy telefonu“.
   - Pro místo: model ALADIN Českého hydrometeorologického ústavu (předpověď na 3 dny po hodinách, přes Open-Meteo.com –
     stahuje se přímo z telefonu, jen se zaokrouhlenými souřadnicemi): ikona, nejnižší a nejvyšší teplota, srážky, teď.
   - Pro kraj: textová předpověď meteorologů ČHMÚ (otevřená data; čte ji serverová funkce expres-pocasi, protože ČHMÚ
     stahování přímo z prohlížeče nepovoluje) – v podrobnostech.
   Poslední předpověď si telefon pamatuje (funguje i bez internetu). Poloha zůstává v telefonu. */
const Pocasi = (() => {
  const LK = 'jx1:pocasi', PK = 'jx1:wxpt', LOC = 'jx1:wxloc', TTL = 45 * 60e3;
  const DEF = { mode: 'place', name: 'Dobříš', lat: 49.7811, lon: 14.1672, kraj: 'RPSC' };
  const KRAJE = [['RPSC', 'Středočeský kraj', 49.95, 14.55], ['RPCB', 'Jihočeský kraj', 49.05, 14.45], ['RPHK', 'Královéhradecký kraj', 50.35, 15.8], ['RPJM', 'Jihomoravský kraj', 49.0, 16.6],
    ['RPKV', 'Karlovarský kraj', 50.2, 12.75], ['RPLB', 'Liberecký kraj', 50.7, 15.05], ['RPMS', 'Moravskoslezský kraj', 49.8, 18.1], ['RPOL', 'Olomoucký kraj', 49.75, 17.15],
    ['RPPL', 'Plzeňský kraj', 49.6, 13.3], ['RPPU', 'Pardubický kraj', 49.9, 16.15], ['RPUL', 'Ústecký kraj', 50.55, 13.85], ['RPVY', 'Kraj Vysočina', 49.4, 15.6], ['RPZL', 'Zlínský kraj', 49.15, 17.75]];
  const pad = n => String(n).padStart(2, '0');
  const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const addD = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dk(d); };
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const WDN = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];
  const jget = k => { try { return JSON.parse(lsGet(k) || 'null'); } catch (e) { return null; } };
  const loc = () => Object.assign({}, DEF, jget(LOC) || {});
  const setLoc = o => { lsSet(LOC, JSON.stringify(o)); };
  const krajName = k => (KRAJE.find(x => x[0] === k) || KRAJE[0])[1];
  /* kraj podle názvu z vyhledávání míst, nebo podle nejbližšího středu kraje (poloha telefonu) */
  function krajOf(admin1) { const a = fold(admin1); if (/praha/.test(a)) return 'RPSC'; const k = KRAJE.find(x => fold(x[1]).replace(/^kraj /, '') === a.replace(/^kraj /, '') || a.includes(fold(x[1]).replace(/ kraj$/, '').replace(/^kraj /, ''))); return k ? k[0] : ''; }
  function krajNear(lat, lon) { let best = KRAJE[0], bd = 1e9; for (const k of KRAJE) { const d = (k[2] - lat) ** 2 + ((k[3] - lon) * Math.cos(lat * Math.PI / 180)) ** 2; if (d < bd) { bd = d; best = k; } } return best[0]; }
  const r2 = v => Math.round(v * 100) / 100;

  /* ---------- stahování ---------- */
  let busyT = null, busyP = null;
  function cachedText() { const o = jget(LK); return o && o.ok && o.kraj === loc().kraj ? o : null; }
  function cachedPoint() { const o = jget(PK), L = loc(); return o && o.daily && Math.abs(o.lat - L.lat) < 0.02 && Math.abs(o.lon - L.lon) < 0.02 ? o : null; }
  async function loadText(force) {
    const c = cachedText();
    if (!force && c && Date.now() - (c.got || 0) < TTL) return c;
    if (navigator.onLine === false || typeof Sync === 'undefined' || !Sync.cfg().url) return c;
    if (busyT) return busyT;
    busyT = (async () => {
      try { const r = await fetch(`${Sync.cfg().url}/functions/v1/expres-pocasi?kraj=${encodeURIComponent(loc().kraj)}`, { credentials: 'omit' }); const j = await r.json(); if (j && j.ok) { j.got = Date.now(); lsSet(LK, JSON.stringify(j)); return j; } } catch (e) { /* bez internetu */ }
      return c;
    })();
    try { return await busyT; } finally { busyT = null; }
  }
  async function loadPoint(force) {
    const c = cachedPoint();
    if (!force && c && Date.now() - (c.got || 0) < TTL) return c;
    if (navigator.onLine === false) return c;
    if (busyP) return busyP;
    busyP = (async () => {
      const L = loc();
      try {
        const u = `https://api.open-meteo.com/v1/forecast?latitude=${r2(L.lat)}&longitude=${r2(L.lon)}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&current=temperature_2m,weather_code&models=chmi_aladin_seamless&timezone=Europe%2FPrague&forecast_days=3`;
        const r = await fetch(u, { credentials: 'omit' }), j = await r.json();
        if (j && j.daily && Array.isArray(j.daily.time)) { const o = { lat: L.lat, lon: L.lon, got: Date.now(), daily: j.daily, cur: j.current || null }; lsSet(PK, JSON.stringify(o)); return o; }
      } catch (e) { /* bez internetu */ }
      return c;
    })();
    try { return await busyP; } finally { busyP = null; }
  }
  /* poloha telefonu: jen když ji člen zapnul; když je povolená, obnoví se sama (nejvýš jednou za 30 minut) */
  function gps(ask) {
    return new Promise(res => {
      if (!('geolocation' in navigator)) { res(null); return; }
      navigator.geolocation.getCurrentPosition(p => res({ lat: r2(p.coords.latitude), lon: r2(p.coords.longitude) }), () => res(null), { enableHighAccuracy: false, timeout: ask ? 15000 : 8000, maximumAge: 30 * 60e3 });
    });
  }
  async function gpsRefresh() {
    const L = loc(); if (L.mode !== 'gps') return false;
    try { if (navigator.permissions) { const s = await navigator.permissions.query({ name: 'geolocation' }); if (s.state !== 'granted') return false; } } catch (e) { return false; }
    const g = await gps(false); if (!g) return false;
    if (Math.abs(g.lat - L.lat) < 0.02 && Math.abs(g.lon - L.lon) < 0.02) return false;
    setLoc(Object.assign(L, g, { kraj: krajNear(g.lat, g.lon) })); return true;
  }
  async function load(force) { const moved = await gpsRefresh(); const [p, t] = await Promise.all([loadPoint(force || moved), loadText(force || moved)]); return { p, t }; }

  /* ---------- texty ČHMÚ ---------- */
  const blk = (p, n) => { const b = (p.b || []).find(x => x.n === n); return b ? b.t : ''; };
  /* „Nejvyšší teploty 1 až 4 °C“, „Nejnižší noční teploty 3 až 0 °C“, „kolem 3 °C“ → [min, max] */
  function range(t) {
    t = String(t || '').replace(/−/g, '-');
    const m = t.match(/(-?\d+)\s*(?:až|–)\s*(-?\d+)\s*°\s*C/);
    if (m) { const a = +m[1], b = +m[2]; return [Math.min(a, b), Math.max(a, b)]; }
    const k = t.match(/kolem\s*(-?\d+)\s*°\s*C/);
    return k ? [+k[1], +k[1]] : null;
  }
  /* ikona z textu: co je v předpovědi dřív (déšť, nebo sníh), to vyhraje */
  function icon(t, night) {
    t = fold(t);
    if (/bour/.test(t)) return '⛈️';
    const ri = t.search(/dest|prehank|mrholen|srazk/), si = t.search(/snez|snehov|snih/);
    if (si >= 0 && (ri < 0 || si < ri)) return '🌨️';
    if (ri >= 0) return '🌧️';
    if (/mlh/.test(t) && !/jasno/.test(t)) return '🌫️';
    if (/(polojasno|skoro jasno|protrhav)/.test(t) && !/^\s*(zatazeno|prevazne zatazeno)/.test(t)) return night ? '☁️' : '⛅';
    if (/jasno/.test(t)) return night ? '🌙' : '☀️';
    if (/oblacno/.test(t) && !/zatazeno/.test(t)) return '🌥️';
    return '☁️';
  }
  /* kód počasí z modelu (WMO) → ikona a slovo */
  function wmo(c) {
    c = +c;
    if (c === 0) return ['☀️', 'jasno']; if (c === 1) return ['🌤️', 'skoro jasno']; if (c === 2) return ['⛅', 'polojasno']; if (c === 3) return ['☁️', 'zataženo'];
    if (c === 45 || c === 48) return ['🌫️', 'mlha']; if (c >= 51 && c <= 55) return ['🌦️', 'mrholení']; if (c === 56 || c === 57) return ['🌧️', 'mrznoucí mrholení'];
    if (c >= 61 && c <= 65) return ['🌧️', 'déšť']; if (c === 66 || c === 67) return ['🌧️', 'mrznoucí déšť']; if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['🌨️', 'sněžení'];
    if (c >= 80 && c <= 82) return ['🌦️', 'přeháňky']; if (c >= 95) return ['⛈️', 'bouřky']; return ['🌤️', ''];
  }
  const isNight = p => /\.noc$/.test(p.tok || '');
  const lbl = (i, k) => (i === 0 ? 'Dnes' : i === 1 ? 'Zítra' : WDN[new Date(k + 'T12:00:00').getDay()]);
  /* 3 dny: pro místo z modelu ALADIN; když chybí, z textu ČHMÚ pro kraj (dnes nebo noc, zítra, pozítří) */
  function days(j, pt) {
    const now = Date.now(), t0 = dk(now), out = [];
    if (pt && pt.daily) {
      const D = pt.daily;
      for (let i = 0; i < 3; i++) {
        const k = addD(t0, i), n = D.time.indexOf(k); if (n < 0) continue;
        const w = wmo(D.weather_code[n]), mn = D.temperature_2m_min[n], mx = D.temperature_2m_max[n];
        out.push({ k, lbl: lbl(i, k), ico: w[0], word: w[1], t: mn == null || mx == null ? null : [Math.round(mn), Math.round(mx)], mm: D.precipitation_sum ? D.precipitation_sum[n] : null, src: 'pt' });
      }
      if (out.length) return out;
    }
    const P = (j && j.parts ? j.parts : []).filter(p => p.to && Date.parse(p.to) > now);
    for (let i = 0; i < 4 && out.length < 3; i++) {
      const k = addD(t0, i), day = P.find(p => !isNight(p) && dk(Date.parse(p.from)) === k), night = P.find(p => isNight(p) && dk(Date.parse(p.from)) === k);
      const use = day || (i === 0 ? night : null); if (!use) continue;
      out.push({ k, lbl: i === 0 && !day ? 'Noc' : lbl(i, k), ico: icon(`${blk(use, 'textIntro')}. ${blk(use, 'textWeather')}`, !day), t: range(blk(use, day ? 'textMaximumTemperature' : 'textMinimumTemperature')), night: !day, src: 'tx' });
    }
    return out;
  }
  const fm = v => String(v).replace('-', '−');
  const tTxt = t => (!t ? '' : t[0] === t[1] ? `${fm(t[0])} °C` : `${fm(t[1])}° / ${fm(t[0])}°`); /* nejvyšší / nejnižší */
  const nowTxt = pt => { if (!pt || !pt.cur || pt.cur.temperature_2m == null || Date.now() - (pt.got || 0) > 3 * 36e5) return ''; const w = wmo(pt.cur.weather_code); return `${w[0]} ${Math.round(pt.cur.temperature_2m)} °C`; };

  /* ---------- Domů ---------- */
  function stripHTML(j, pt) {
    const ds = days(j, pt), L = loc();
    if (!ds.length) return navigator.onLine === false ? '<span id="wxStrip"></span>' : `<button class="wx wx0" id="wxStrip" data-act="wxOpen">🌤️ Počasí – ${esc(L.name)}…</button>`;
    const nw = nowTxt(pt);
    return `<button class="wx" id="wxStrip" data-act="wxOpen" aria-label="Počasí ${esc(L.name)}: ${esc(ds.map(d => `${d.lbl} ${d.word || ''} ${tTxt(d.t)}`).join(', '))}. Klepněte pro podrobnosti.">
      <span class="wxpl">${L.mode === 'gps' ? '📍 ' : ''}${esc(L.name)}${nw ? ` · ${esc(nw)}` : ''}</span>${ds.map(d => `<span class="wxd"><b>${esc(d.lbl)}</b><span class="wxi" aria-hidden="true">${d.ico}</span><span class="wxt">${esc(tTxt(d.t))}</span></span>`).join('')}<span class="wxsrc">ČHMÚ</span></button>`;
  }
  function refresh() { const el = document.getElementById('wxStrip'); if (el) el.outerHTML = stripHTML(cachedText(), cachedPoint()); }
  function headHTML() {
    const a = cachedText(), b = cachedPoint();
    setTimeout(() => { load().then(n => { if ((n.p && (!b || n.p.got !== b.got)) || (n.t && (!a || n.t.got !== a.got))) refresh(); }); }, 300);
    return stripHTML(a, b);
  }

  /* ---------- podrobnosti a volba místa ---------- */
  const when = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${d.getDate()}. ${d.getMonth() + 1}. v ${d.getHours()}:${pad(d.getMinutes())}`; };
  const SKIP = new Set(['textDispersionConditions']);
  function dlg() {
    const L = loc(), j = cachedText(), pt = cachedPoint(), ds = days(null, pt), P = j ? j.parts.filter(p => Date.parse(p.to) > Date.now()) : [], nw = nowTxt(pt);
    openDlg(`<h2>🌤️ Počasí – ${esc(L.name)}</h2>
      ${nw ? `<p class="wxnow">Teď ${esc(nw)}</p>` : ''}
      ${ds.length ? `<div class="wxtbl">${ds.map(d => `<div class="wxrow"><b>${esc(d.lbl)}</b><span class="wxi" aria-hidden="true">${d.ico}</span><span class="grow">${esc(d.word || '')}</span><span class="wxt">${esc(tTxt(d.t))}</span><span class="small mut">${d.mm != null ? `${String(Math.round(d.mm * 10) / 10).replace('.', ',')} mm` : ''}</span></div>`).join('')}</div>` : `<p class="mut" style="margin-top:8px">${navigator.onLine === false ? 'Bez internetu – předpověď se načte, až bude připojení.' : 'Předpověď se načítá…'}</p>`}
      <div class="field" style="margin-top:12px"><span>Místo</span>
        <div class="row" style="gap:8px"><input class="inp grow" id="wxQ" placeholder="Město nebo obec" autocomplete="off" maxlength="60"><button class="btn sm ghost" id="wxS">Hledat</button></div>
        <div id="wxR" class="rzlist" style="margin-top:6px"></div>
        <div class="row wrap" style="gap:8px;margin-top:8px"><button class="pill" id="wxG"${L.mode === 'gps' ? ' aria-pressed="true"' : ''}>📍 Podle polohy telefonu</button><button class="pill" id="wxD"${L.mode !== 'gps' && L.name === DEF.name ? ' aria-pressed="true"' : ''}>Dobříš</button></div>
        <p class="small mut" id="wxE" role="status"></p></div>
      ${P.length ? `<h3 style="margin-top:14px">Předpověď ČHMÚ – ${esc(krajName(L.kraj))}</h3>${P.map(p => `<section class="wxp"><h3>${esc(p.title)}</h3>${(p.b || []).filter(b => !SKIP.has(b.n) && b.t).map(b => b.n === 'textIntro' ? `<p class="wxin">${esc(b.t)}</p>` : `<p>${b.h ? `<span class="small mut">${esc(b.h)}</span> ` : ''}${esc(b.t)}</p>`).join('')}${(p.warn || []).length ? `<p class="wxwarn">⚠️ ${esc(p.warn.join(' '))}</p>` : ''}</section>`).join('')}` : ''}
      <p class="small mut" style="margin-top:10px">Zdroj: Český hydrometeorologický ústav (ČHMÚ) – pro místo model ALADIN (data přes Open-Meteo.com), pro kraj textová předpověď meteorologů z otevřených dat${P[0] && P[0].sent ? `, vydaná ${esc(when(P[0].sent))}` : ''}. Poloha telefonu zůstává v telefonu; ven jdou jen zaokrouhlené souřadnice.</p>
      <div class="acts"><a class="btn ghost" href="https://www.chmi.cz/" target="_blank" rel="noopener">chmi.cz</a><button class="btn" data-act="dlgClose">Zavřít</button></div>`, d => {
      const er = $('#wxE', d), use = async o => { setLoc(o); er.textContent = 'Načítám předpověď…'; await load(true); refresh(); dlg(); };
      const search = async () => {
        const q = $('#wxQ', d).value.trim(); if (q.length < 2) return;
        er.textContent = 'Hledám…'; $('#wxR', d).innerHTML = '';
        try {
          const j2 = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=cs&format=json&countryCode=CZ`, { credentials: 'omit' })).json();
          const R = (j2.results || []).filter(x => x.country_code === 'CZ');
          er.textContent = R.length ? '' : 'Nic jsem nenašel – zkuste jiný název.';
          $('#wxR', d).innerHTML = R.map((x, n) => `<button type="button" class="rzi rzed" data-n="${n}"><span class="rzemo">📍</span><span class="grow"><b>${esc(x.name)}</b><span class="small mut">${esc([x.admin2, x.admin1].filter(Boolean).join(', '))}</span></span></button>`).join('');
          $('#wxR', d).onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const x = R[+b.dataset.n]; use({ mode: 'place', name: x.name, lat: r2(x.latitude), lon: r2(x.longitude), kraj: krajOf(x.admin1) || krajNear(x.latitude, x.longitude) }); };
        } catch (e) { er.textContent = 'Hledání teď nejde – zkuste to za chvíli.'; }
      };
      $('#wxS', d).onclick = search;
      $('#wxQ', d).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); search(); } });
      $('#wxD', d).onclick = () => use(Object.assign({}, DEF));
      $('#wxG', d).onclick = async () => {
        er.textContent = 'Zjišťuji polohu – povolte ji, když se telefon zeptá…';
        const g = await gps(true);
        if (!g) { er.textContent = 'Polohu se nepodařilo zjistit (je povolená pro tuhle stránku?).'; return; }
        use({ mode: 'gps', name: 'Moje poloha', lat: g.lat, lon: g.lon, kraj: krajNear(g.lat, g.lon) });
      };
      if (!pt && !j) load(true).then(() => { if ($('#dlg .dlg[aria-label="Počasí"]')) { refresh(); dlg(); } });
    }, 'Počasí');
  }
  const acts = { wxOpen: () => dlg() };
  return { headHTML, load, acts, _: { days, range, icon, wmo, krajOf, krajNear, loc, setLoc, cachedText, cachedPoint, stripHTML, DEF } };
})();
