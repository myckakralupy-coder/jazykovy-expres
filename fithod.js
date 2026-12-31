/* Rodinný expres – Fitness: hodinky a Samsung Health.
   Webová aplikace nesmí číst Samsung Health přímo, proto tři cesty:
   1. Samo: Samsung Health → Health Connect (součást Androidu) → aplikace Life Dashboard → náš server (funkce expres-zdravi) → sem.
      Jednou se spáruje, pak chodí denní souhrny samy. Server je vydá jen přihlášení toho, komu patří.
   2. Živý tep přes Bluetooth: hodinky Galaxy s aplikací „Heart for Bluetooth“ se tváří jako hrudní pás (standardní služba heart_rate).
   3. Ručně z exportu Samsung Health (Stáhnout osobní data): soubory CSV se přečtou v telefonu.
   Ukládají se jen denní souhrny (kroky, spánek, klidový tep, energie), váha a cvičení. */
'use strict';
const FitHod = (() => {
  let dev = null, cur = 0, at = 0, bat = 0;
  const bpm = () => (Date.now() - at < 8000 ? cur : 0);
  /* pásma tepu: maximum podle věku 208 − 0,7 × věk (Tanaka 2001) */
  const maxHr = a => Math.round(208 - .7 * a);
  function zone(pid, h) { const f = h / maxHr(Fit.age(pid)); return f < .5 ? { k: 0, t: 'klid' } : f < .6 ? { k: 1, t: 'rozehřátí' } : f < .7 ? { k: 2, t: 'lehce' } : f < .8 ? { k: 3, t: 'kondice' } : f < .9 ? { k: 4, t: 'naplno' } : { k: 5, t: 'uber' }; }
  const canBt = () => !!(navigator.bluetooth && navigator.bluetooth.requestDevice) && !PWA.embedded;
  async function hrOn() {
    const d = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] }); dev = d; d.addEventListener('gattserverdisconnected', () => { cur = 0; at = 0; if (dev) setTimeout(() => link(d).catch(() => {}), 1500); }); await link(d);
  }
  async function link(d) { const g = await d.gatt.connect(), s = await g.getPrimaryService('heart_rate'), c = await s.getCharacteristic('heart_rate_measurement'); await c.startNotifications(); c.addEventListener('characteristicvaluechanged', e => { const v = e.target.value; cur = v.getUint8(0) & 1 ? v.getUint16(1, true) : v.getUint8(1); at = Date.now(); const el = $('#hoLive'); if (el) el.textContent = cur; }); }
  function hrOff() { const d = dev; dev = null; cur = 0; at = 0; try { if (d && d.gatt.connected) d.gatt.disconnect(); } catch (e) { /* nic */ } }

  /* ---------- import CSV ze Samsung Health ---------- */
  function csv(line) { const o = []; let c = '', q = false; for (let i = 0; i < line.length; i++) { const z = line[i]; if (q) { if (z === '"') { if (line[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += z; } else if (z === '"') q = true; else if (z === ',') { o.push(c); c = ''; } else c += z; } o.push(c); return o; }
  /* první řádek je popis souboru, druhý názvy sloupců (někdy s předponou com.samsung.health.….) */
  function table(text) { const L = String(text).replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim()); if (L.length < 2) return null; let h = 0; if (/^com\.samsung/i.test(L[0]) && csv(L[0]).filter(Boolean).length < 6 && !/time/i.test(L[0])) h = 1; const H = csv(L[h]).map(x => x.trim()), ix = n => { let i = H.indexOf(n); if (i < 0) i = H.findIndex(x => x.endsWith('.' + n)); return i; }; return { rows: L.slice(h + 1).map(csv), ix, name: L[0].split(',')[0] }; }
  const off = s => { const m = /UTC([+-])(\d{2}):?(\d{2})/.exec(s || ''); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0; };
  const ts = (v, o) => { if (!v) return 0; if (/^\d{12,14}$/.test(v)) return +v + off(o) * 6e4; const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(v); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) + off(o) * 6e4 : 0; };
  const ud = t => new Date(t).toISOString().slice(0, 10), nz = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
  const TYP = { 1001: 'Chůze', 1002: 'Běh', 11007: 'Kolo', 13001: 'Turistika', 14001: 'Plavání', 15003: 'Rotoped', 15004: 'Veslovací trenažér', 15005: 'Běžecký pás', 15006: 'Eliptický trenažér' };
  function parse(files) { /* [{ name, text }] → { w, hs, ex } */
    const R = { w: {}, hs: {}, ex: [], used: [] }, H = d => R.hs[d] || (R.hs[d] = {});
    for (const f of files) {
      const T = table(f.text); if (!T) continue; const n = (f.name + ' ' + T.name).toLowerCase(), g = (r, k) => { const i = T.ix(k); return i < 0 ? '' : r[i] || ''; };
      if (/health\.weight\b/.test(n)) { R.used.push('váha'); for (const r of T.rows) { const kg = nz(g(r, 'weight')), t = ts(g(r, 'start_time'), g(r, 'time_offset')); if (kg > 10 && t) { const d = ud(t), o = R.w[d]; if (!o || t > o.t) R.w[d] = { kg: Math.round(kg * 10) / 10, bf: nz(g(r, 'body_fat')) || undefined, t }; } } }
      else if (/step_daily_trend|pedometer_day_summary/.test(n)) { R.used.push('kroky'); const all = T.ix('source_type') >= 0 && T.rows.some(r => g(r, 'source_type') === '-2'); for (const r of T.rows) { if (all && g(r, 'source_type') !== '-2') continue; const c = nz(g(r, 'count')) || nz(g(r, 'step_count')), t = ts(g(r, 'day_time')); if (c && t) { const o = H(ud(t)); o.st = Math.max(o.st || 0, Math.round(c)); const k = nz(g(r, 'calorie')); if (k) o.kc = Math.max(o.kc || 0, Math.round(k)); } } }
      else if (/heart_rate/.test(n) && !/hrv|variab/.test(n)) { R.used.push('tep'); const by = {}; for (const r of T.rows) { const v = nz(g(r, 'heart_rate')), lo = nz(g(r, 'min')) || v, t = ts(g(r, 'start_time'), g(r, 'time_offset')); if (v > 25 && t) (by[ud(t)] = by[ud(t)] || []).push(lo > 25 ? lo : v); } for (const [d, L] of Object.entries(by)) { L.sort((a, b) => a - b); H(d).rh = Math.round(L[Math.floor(L.length * .05)]); } }
      else if (/shealth\.sleep\b(?!_)/.test(n)) { R.used.push('spánek'); for (const r of T.rows) { const a = ts(g(r, 'start_time'), g(r, 'time_offset')), b = ts(g(r, 'end_time'), g(r, 'time_offset')); if (a && b > a && b - a < 18 * 36e5) { const o = H(ud(b)); o.sl = Math.max(o.sl || 0, Math.round((b - a) / 6e4)); } } }
      else if (/shealth\.exercise\b(?!\.)/.test(n) || /shealth\.exercise\.\d/.test(n)) { R.used.push('cvičení'); for (const r of T.rows) { const t = ts(g(r, 'start_time'), g(r, 'time_offset')), s = nz(g(r, 'duration')) / 1000; if (t && s >= 300) R.ex.push({ t, d: ud(t), s: Math.round(s), kc: Math.round(nz(g(r, 'calorie'))), hr: Math.round(nz(g(r, 'mean_heart_rate'))), n: TYP[g(r, 'exercise_type')] || 'Cvičení s hodinkami' }); } }
    }
    return R;
  }
  /* trénink odcvičený v aplikaci a zároveň změřený hodinkami je jeden: časy se (s desetiminutovou rezervou) překrývají */
  const twin = (r, e) => Object.values(r.log).find(l => l && !l.x && l.k !== 'sh' && l.k !== 'dech' && l.at && l.at >= e.t - 6e5 && l.at - (l.s || 0) * 1000 <= e.t + e.s * 1000 + 6e5) || null;
  /* uloží jen to, co se opravdu změnilo (aby se rodina zbytečně nesynchronizovala). Vrací počet změn */
  function store(pid, R) {
    const r = Fit.ens(pid), t = Date.now(), lim = Fit.addD(Fit.today(), -400), same = (a, b) => Object.keys(b).every(k => b[k] === undefined || (a && a[k] === b[k])); let n = 0;
    for (const [d, v] of Object.entries(R.w)) if (d >= lim && !(r.w[d] && !r.w[d].src)) { const o = { kg: v.kg, bf: v.bf }; if (!same(r.w[d], o)) { r.w[d] = Object.assign(o, { src: 'sh', u: t }); n++; } }
    for (const [d, v] of Object.entries(R.hs)) if (d >= lim && !same(r.hs[d], v)) { r.hs[d] = Object.assign({}, r.hs[d], v, { u: t }); n++; }
    for (const e of R.ex) if (e.d >= lim) {
      const id = 'sh' + e.t, old = r.log[id], tw = twin(r, e);
      if (tw) { if (e.kc && tw.kc !== e.kc) { tw.kc = e.kc; tw.u = t; n++; } if (old && !old.x) { r.log[id] = { x: 1, u: t, at: 0 }; n++; } continue; }
      if (old && (old.x || same(old, { s: e.s, n: e.n }))) continue;
      r.log[id] = { d: e.d, at: e.t, u: t, n: e.n, k: 'sh', s: e.s, kc: e.kc, hr: e.hr || undefined }; n++;
    }
    if (n) Fit.keep(r); return n;
  }
  async function take(list) { const F = [...list].filter(f => /\.csv$/i.test(f.name)); if (!F.length) return null; const T = []; for (const f of F) if (/weight|step|pedometer|heart_rate|sleep|exercise/i.test(f.name) && f.size < 60e6) T.push({ name: f.name, text: await f.text() }); return parse(T); }

  /* ---------- samo: souhrny ze serveru, kam je posílá telefon ---------- */
  const APP = { play: 'https://play.google.com/store/apps/details?id=com.owen282000.lifedashboard', free: 'https://f-droid.org/packages/com.owen282000.lifedashboard/' };
  /* názvy cvičení z Health Connect */
  const HCN = { walking: 'Chůze', running: 'Běh', running_treadmill: 'Běžecký pás', biking: 'Kolo', biking_stationary: 'Rotoped', hiking: 'Turistika', swimming_pool: 'Plavání', swimming_open_water: 'Plavání venku', strength_training: 'Posilování', weightlifting: 'Posilování', calisthenics: 'Cvičení s vlastní vahou', high_intensity_interval_training: 'Intervalový trénink', yoga: 'Jóga', pilates: 'Pilates', stretching: 'Protahování', elliptical: 'Eliptický trenažér', rowing_machine: 'Veslovací trenažér', stair_climbing: 'Chůze do schodů', stair_climbing_machine: 'Schody na stroji', boxing: 'Box', martial_arts: 'Bojové sporty', dancing: 'Tanec', soccer: 'Fotbal', football_american: 'Americký fotbal', basketball: 'Basketbal', volleyball: 'Volejbal', tennis: 'Tenis', badminton: 'Badminton', table_tennis: 'Stolní tenis', squash: 'Squash', ice_hockey: 'Hokej', ice_skating: 'Bruslení', skating: 'Bruslení', skiing: 'Lyžování', snowboarding: 'Snowboard', snowshoeing: 'Sněžnice', rock_climbing: 'Lezení', golf: 'Golf', gymnastics: 'Gymnastika', exercise_class: 'Skupinová lekce' };
  const own = () => { const m = typeof Acct !== 'undefined' ? Acct.mine() : null; return m && m.t && m.p === CURPID && Sync.linked ? m : null; };
  const autoSt = () => { const m = own(); if (!m) return null; try { return JSON.parse(lsGet('jx1:hod:' + m.l) || 'null') || {}; } catch (e) { return {}; } };
  const autoPut = (m, o) => lsSet('jx1:hod:' + m.l, JSON.stringify(o));
  /* souhrn dne ze serveru → stejný tvar jako z CSV */
  function fromDays(days) {
    const R = { w: {}, hs: {}, ex: [], used: [] };
    for (const [d, v] of Object.entries(days || {})) {
      if (v.kg) R.w[d] = { kg: v.kg, bf: v.bf || undefined };
      const h = {}; for (const k of ['st', 'sl', 'rh', 'kc']) if (v[k]) h[k] = v[k]; if (Object.keys(h).length) R.hs[d] = h;
      for (const e of v.ex || []) R.ex.push({ t: e.t, d, s: e.s, kc: e.k || 0, n: HCN[e.n] || 'Cvičení s hodinkami' });
    }
    return R;
  }
  let job = null;
  /* stáhnout, co přibylo: nejvýš jednou za 4 minuty (force = hned). Vrací stav, nebo null, když to teď nejde */
  function pull(force) {
    const m = own(), st = autoSt(); if (!m || navigator.onLine === false) return Promise.resolve(null);
    if (job) return job;
    if (!force && (Date.now() - (st.at || 0) < 24e4 || (!st.on && st.chk && Date.now() - st.chk < 36e5))) return Promise.resolve(st);
    return (job = pullNow(m, st).finally(() => { job = null; }));
  }
  async function pullNow(m, st) {
    try {
      const r = await Sync.rpc('expres_health_get', { p_login: m.l, p_tok: m.t, p_since: st.since || null }); if (!r || !r.ok) return null;
      const o = { on: !!r.on, paired: r.paired || '', last: r.last || '', since: r.on ? r.now : '', at: Date.now(), chk: Date.now() }; autoPut(m, o);
      const n = r.on && r.days ? store(m.p, fromDays(r.days)) : 0;
      if (n && V.lang === 'hub' && V.tab === 'fitness' && !$('#layer').firstChild && !$('#dlg').firstChild) { const y = window.scrollY; renderTab(); window.scrollTo(0, y); }
      return o;
    } catch (e) { return /404|nastaven/.test(String(e && e.message)) ? { none: true } : null; }   /* server to ještě neumí */
  }
  const auto = () => { const st = autoSt(); return !!(st && st.on && st.last); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && typeof V !== 'undefined' && V.tab === 'fitness') { const st = autoSt(); if (st && st.on) pull(); } });
  /* odkaz, který v telefonu otevře Life Dashboard a sám v něm vyplní adresu i klíč (docs/pairing.md) */
  const pairLink = k => 'lifedashboard://pair#' + [['v', '1'], ['url', `${Sync.cfg().url}/functions/v1/expres-zdravi/${k.id}`], ['secret', k.secret], ['name', APP_NAME], ['sources', 'health_connect']].map(([a, v]) => a + '=' + encodeURIComponent(v)).join('&');
  const whenTxt = t => { const d = new Date(t), k = d.toLocaleDateString('sv-SE'), h = d.toLocaleTimeString('cs-CZ', { hour: 'numeric', minute: '2-digit' }); return k === Fit.today() ? `dnes v ${h}` : k === Fit.addD(Fit.today(), -1) ? `včera v ${h}` : Kal.showDay(k); };

  /* ---------- přehledy ---------- */
  const days = (pid, n) => { const h = ((Fit.rec(pid) || {}).hs) || {}, o = []; for (let i = 0; i < n; i++) { const d = Fit.addD(Fit.today(), -i); if (h[d]) o.push(Object.assign({ d }, h[d])); } return o; };
  const avg = (L, k) => { const v = L.map(z => z[k]).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const hm = m => `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`;
  function miniHTML(pid) {
    const st = autoSt(); if (st && (st.on || !st.chk)) setTimeout(() => pull(), 0);
    const L = days(pid, 14); if (!L.length) return `<button class="notice ftwatch" data-act="ftHod">${ic('watch')}<span class="grow"><b>Připoj hodinky</b><span class="small mut">Kroky, spánek, váha a tep ze Samsung Health</span></span>${ic('next')}</button>`;
    const z = L[0], full = L.filter(x => x.d !== Fit.today()), s = avg(full.length ? full : L, 'st'), last = z.d === Fit.today() ? 'dnes' : z.d === Fit.addD(Fit.today(), -1) ? 'včera' : Kal.showDay(z.d);
    return Fit.h2('Z hodinek', `<button class="link" data-act="ftHod">${auto() ? whenTxt(autoSt().last) : 'Aktualizovat'}</button>`) + `<div class="ftkpi">${z.st ? `<div><b>${Fit.cz(z.st)}</b><span>kroků ${last}${s ? `, průměr ${Fit.cz(Math.round(s / 100) * 100)}` : ''}</span></div>` : ''}${avg(L, 'sl') ? `<div><b>${(avg(L, 'sl') / 60).toLocaleString('cs-CZ', { maximumFractionDigits: 1 })} h</b><span>spánku v průměru</span></div>` : ''}${avg(L, 'rh') ? `<div><b>${Math.round(avg(L, 'rh'))}</b><span>klidový tep</span></div>` : ''}</div>`;
  }
  /* ---------- nastavení hodinek ---------- */
  /* první část dialogu: automatika. K = adresa a klíč ze serveru (jen po zapnutí) */
  function autoHTML(st, K) {
    if (!own()) return `<section class="fttvw"><h3>Samo, bez souborů</h3><p>Kroky, spánek, tep, váha a cvičení můžou chodit samy. Nejdřív se v aplikaci přihlas (Rodina → Přihlášení), ať je vidí jen ten, komu patří.</p></section>`;
    if (!st) return `<section class="fttvw"><h3>Samo, bez souborů</h3><p class="mut" role="status">Zjišťuji stav…</p></section>`;
    if (st.none || st.err) return st.none ? '' : `<section class="fttvw"><h3>Samo, bez souborů</h3><p class="mut">Server teď neodpovídá. Zkus to za chvíli.</p></section>`;
    if (st.on && st.last) {
      const pid = CURPID, L = days(pid, 3), old = Date.now() - Date.parse(st.last) > 30 * 36e5;
      return `<section class="fttvw"><h3><span class="ftok">${ic('check')}</span> Chodí samo</h3><p>Naposledy <b>${esc(whenTxt(st.last))}</b>. Dál se nemusíš o nic starat.</p>
        ${L.length ? `<ul class="fthd">${L.map(z => `<li><b>${z.d === Fit.today() ? 'Dnes' : z.d === Fit.addD(Fit.today(), -1) ? 'Včera' : Kal.showDay(z.d)}</b><span>${[z.st ? `${Fit.cz(z.st)} kroků` : '', z.sl ? `spánek ${hm(z.sl)}` : '', z.rh ? `klidový tep ${z.rh}` : ''].filter(Boolean).join(' · ')}</span></li>`).join('')}</ul>` : ''}
        ${old ? `<p class="note-box">Dlouho nic nepřišlo. Otevři v telefonu Samsung Health, tím se hodinky spojí, a v Life Dashboard klepni na <b>Sync Now</b>. Když se to opakuje, telefon aplikaci uspává: Nastavení → Aplikace → Life Dashboard → Baterie → <b>Bez omezení</b>.</p>` : ''}
        <p class="small" id="hoR2" role="status">${hint(pid).replace(/^<br>/, '')}</p>
        <div class="row wrap" style="gap:14px"><button class="link" id="hoNew">Spárovat jiný telefon</button><button class="link" id="hoOff">Vypnout</button></div></section>`;
    }
    if (!st.on || !K) return `<section class="fttvw"><h3>Samo, bez souborů</h3><p>Nastavíš to jednou, zabere to asi deset minut. Kroky, spánek, tep, váha a cvičení pak chodí samy, i když je aplikace zavřená.</p><button class="btn" id="hoOn">Nastavit</button><p class="small" id="hoA" role="alert" style="color:var(--bad)"></p></section>`;
    return pruvodce(st, K);
  }
  /* průvodce spárováním: jeden krok na obrazovku. Kde člověk je, si pamatuje telefon: mezi aplikacemi se přepíná a Android stránku někdy zavře.
     Názvy tlačítek podle Life Dashboard 1.36 (OnboardingFlowScreen, WhatToSendScreen). Samsung v Česku nedovolí vlastní účet do 15 let, potřeba je dětský. */
  const hwKey = () => { const m = own(); return m ? 'jx1:hodk:' + m.l : ''; }, hwGet = () => Math.max(0, Math.min(4, Math.round(+(hwKey() && lsGet(hwKey())) || 0))), hwPut = i => { if (hwKey()) lsSet(hwKey(), String(i)); };
  function pruvodce(st, K) {
    const vek = Fit.age(CURPID), dite = vek < 18, ol = L => `<ol class="hwc">${L.filter(Boolean).map(x => `<li><span>${x}</span></li>`).join('')}</ol>`; let i = hwGet(); if (st.paired && i < 4) hwPut(i = 4);
    const KR = [
      ['Povol data v&nbsp;Samsung Health', () => `<p>Dělej to na telefonu, se kterým jsou hodinky spojené.${dite ? ' Zavolej si k tomu mámu nebo tátu.' : ''}</p>${ol(['Otevři <b>Samsung Health</b>', '<b>Tři tečky</b> nahoře, potom <b>Nastavení</b>', '<b>Health Connect</b>, potom <b>Oprávnění aplikací</b>', 'Vyber <b>Samsung Health</b> a povol všechno'])}
        <p class="note-box">V Samsung Health musí být tvůj vlastní účet. Když ho máte s někým společný, data se smíchají.${vek < 15 ? ' Do 15 let to musí být dětský účet. Založí ho rodič u sebe: Nastavení → Samsung account → Rodina.' : ''}</p>
        <p class="small mut">Jiné hodinky než Samsung? Povol Health Connect v jejich aplikaci. Umí to třeba Garmin Connect, Google Health nebo Withings.</p>`],
      ['Nainstaluj malou aplikaci', () => `<p>Bere data z telefonu a posílá je jen sem.</p><div class="hwb"><a class="btn" href="${APP.play}" target="_blank" rel="noopener">Google Play, asi 150 Kč</a><a class="btn ghost" href="${APP.free}" target="_blank" rel="noopener">F-Droid, zdarma</a></div>
        <p>Na Google Play se jmenuje <b>Health Data for Home Assistant</b>. Stačí ji koupit jednou, ostatním v rodině ji nasdílí rodinná mediatéka Google Play.</p>`],
      ['Spusť ji poprvé', () => `<p>V telefonu se jmenuje <b>Life Dashboard</b> a je anglicky. Ťukej postupně na tohle:</p>${ol(['<b>Get started</b>', 'Vypni <b>Screen Time</b>, nech <b>Health Connect</b> a <b>Next</b>', '<b>I will set this up later</b>', '<b>The essentials</b> a <b>Next</b>', '<b>Grant</b> a povol všechno, i na pozadí', '<b>Open the app</b>'])}`],
      ['Spáruj ji s Fitness', () => `<p>Ťukni na Spárovat. Otevře se Life Dashboard, tam potvrď <b>Pair</b> a vrať se sem.</p><div class="hwb"><a class="btn" id="hoPair" href="${esc(pairLink(K))}">${ic('device')} Spárovat</a></div><p class="small mut" id="hoPh" role="status"></p>`],
      ['Pošli první data', () => `<p><b>Spárováno.</b> V Life Dashboard ještě ťukni na tohle. Když se zeptá na povolení, povol ho.</p>${ol(['<b>Fix</b> u Battery optimization a povol běh bez omezení', '<b>What to send</b>, <b>Activity</b> a zapni <b>Exercise Sessions</b>', dite ? '' : '<b>What to send</b>, <b>Body</b> a zapni <b>Body Fat</b>', 'Na první stránce <b>Sync Now</b>'])}<p class="note-box" role="status"><b>Čekám na první data.</b> Jakmile přijdou, uvidíš je tady.</p><p class="small mut">Data pak chodí sama, asi jednou za hodinu.</p>`]
    ];
    if (i === 4 && !st.paired) hwPut(i = 3);
    return `<section class="fttvw hw"><div class="hwp" role="img" aria-label="Krok ${i + 1} z 5">${KR.map((_, n) => `<i class="${n < i ? 'ok' : n === i ? 'ja' : ''}"></i>`).join('')}</div><h3 tabindex="-1">${KR[i][0]}</h3>${KR[i][1]()}
      <p class="small" id="hoA" role="status"></p><div class="hwn">${i && i < 4 ? '<button class="btn ghost" id="hwZ">Zpět</button>' : ''}${i < 3 ? `<button class="btn${i === 1 ? ' ghost' : ''}" id="hwD">Mám to, dál</button>` : i === 3 ? '<button class="btn ghost" id="hoChk">Zkontrolovat</button>' : '<button class="btn" id="hoChk">Zkontrolovat</button>'}</div><button class="link" id="hoOff">Zrušit nastavení</button></section>`;
  }
  let Kl = null;   /* adresa a klíč pro spárování, jen v paměti */
  function open() {
    const pid = Fit.who(), bt = canBt(), st0 = autoSt();
    openDlg(`<h2 tabindex="-1" autofocus style="outline:none">Hodinky a Samsung Health</h2>
      <div id="hoAuto">${autoHTML(st0 && st0.at && !(st0.on && !st0.last) ? st0 : own() ? null : st0, Kl)}</div>
      <section class="fttvw hojine"><h3>Živý tep při cvičení</h3><p>Do hodinek Galaxy Watch nainstaluj z Obchodu Play aplikaci <b>Heart for Bluetooth</b> (zdarma) a spusť ji. Hodinky se pak chovají jako hrudní pás a tep uvidíš v tréninku i na televizi.</p>${bt ? `<button class="btn${dev ? ' ghost' : ''}" id="hoB">${ic('heart')} ${dev ? 'Odpojit hodinky' : 'Připojit hodinky'}</button> <span class="fthrb"><b id="hoLive">${bpm() || ''}</b></span>` : `<p class="small mut">${PWA.embedded ? 'V téhle ukázce Bluetooth nejde. V aplikaci na telefonu s Androidem ano.' : 'Tenhle prohlížeč Bluetooth neumí. Na Androidu použij Chrome.'}</p>`}<p class="small" id="hoE" role="alert" style="color:var(--bad)"></p></section>
      <details class="lkmore fttvw hojine"><summary>Jednorázově ze souborů</summary><ol class="fthow" style="margin-top:10px"><li>V telefonu otevři <b>Samsung Health</b>, tři tečky, <b>Nastavení</b>.</li><li>Úplně dole klepni na <b>Stáhnout osobní data</b> a potvrď.</li><li>Tady klepni na <b>Vybrat soubory</b>, najdi složku Stažené → Samsung Health a označ všechny soubory CSV.</li></ol><button class="btn ghost" id="hoI">${ic('device')} Vybrat soubory</button><p class="small" id="hoR" role="status" style="margin-top:8px"></p><p class="small mut">Hodí se na načtení starších dat. Soubory se čtou jen v telefonu.</p></details>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, d => {
      bindAuto(d);
      const act = root => { const b = $('#hoP', root); if (b) b.onclick = () => { Fit._.saveP(pid, { act: +b.dataset.v }); b.replaceWith('Nastaveno.'); }; };
      $('#hoI', d).onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = '.csv,text/csv,text/comma-separated-values,application/csv'; i.style.display = 'none'; document.body.appendChild(i); i.onchange = async () => { const el = $('#hoR', d); el.textContent = 'Čtu soubory…'; el.style.color = ''; try { const R = await take(i.files); i.remove(); if (!R || !R.used.length) { el.style.color = 'var(--bad)'; el.textContent = 'V těchhle souborech jsem kroky, váhu ani spánek nenašel. Označ všechny soubory CSV ze složky Samsung Health.'; return; } const n = store(pid, R); el.innerHTML = `<b>Hotovo.</b> Načteno: ${esc([...new Set(R.used)].join(', '))} (${n} ${plural(n, 'změna', 'změny', 'změn')}).${hint(pid)}`; act(el); } catch (e) { el.style.color = 'var(--bad)'; el.textContent = 'Soubory se nepodařilo přečíst.'; } }; i.click(); };
      const b = $('#hoB', d); if (b) b.onclick = async () => { const er = $('#hoE', d); er.textContent = ''; if (dev) { hrOff(); closeDlg(); toast('Hodinky jsou odpojené.'); return; } b.disabled = true; try { await hrOn(); closeDlg(); toast('Tep z hodinek je připojený.'); open(); } catch (e) { b.disabled = false; if (e && e.name !== 'NotFoundError') er.textContent = 'Připojení se nepovedlo. Zkontroluj, že aplikace na hodinkách běží.'; } };
    }, 'Hodinky a Samsung Health');
  }
  /* oživí automatickou část dialogu a drží ji aktuální, dokud je otevřená */
  function bindAuto(d) {
    const box = $('#hoAuto', d); if (!box || !own()) return;
    const live = () => box.isConnected, say = (t, bad) => { const e = $('#hoA', box); if (e) { e.textContent = t; e.style.color = bad ? 'var(--bad)' : ''; } };
    const link = async fresh => { const m = own(), r = await Sync.rpc('expres_health_link', { p_login: m.l, p_tok: m.t, p_tz: Intl.DateTimeFormat().resolvedOptions().timeZone || null, p_new: !!fresh }); if (!r || !r.ok) throw new Error('x'); Kl = { id: r.id, secret: r.secret }; };
    const show = st => {
      if (!live()) return; box.innerHTML = autoHTML(st, Kl); d.classList.toggle('howiz', !!$('.hw', box));
      const jdi = i => { hwPut(i); show(st); d.scrollTop = 0; const bg = d.closest('.dlg-bg'); if (bg) bg.scrollTop = 0; const h = $('.hw h3', box); if (h) h.focus({ preventScroll: true }); }, hz = $('#hwZ', box), hd = $('#hwD', box); if (hz) hz.onclick = () => jdi(hwGet() - 1); if (hd) hd.onclick = () => jdi(hwGet() + 1);
      const on = $('#hoOn', box), off = $('#hoOff', box), pr = $('#hoPair', box), ck = $('#hoChk', box), nw = $('#hoNew', box), hp = $('#hoP', box);
      if (on) on.onclick = async () => { on.disabled = true; say(''); try { await link(false); await look(true); } catch (e) { on.disabled = false; say('Teď se to nepovedlo zapnout. Zkus to za chvíli.', true); } };
      if (nw) nw.onclick = async () => { nw.disabled = true; try { await link(true); hwPut(0); const s = Object.assign({}, autoSt(), { last: '', paired: '' }); autoPut(own(), s); was = ''; show(s); toast('Starý telefon už sem posílat nebude.'); } catch (e) { nw.disabled = false; toast('Nepovedlo se. Zkus to za chvíli.'); } };
      if (off) off.onclick = async () => { off.disabled = true; const m = own(); try { await Sync.rpc('expres_health_off', { p_login: m.l, p_tok: m.t }); autoPut(m, { chk: Date.now(), at: Date.now() }); Kl = null; hwPut(0); show(autoSt()); toast('Vypnuto. Co už je ve Fitness, tam zůstává.'); } catch (e) { off.disabled = false; toast('Nepovedlo se. Zkus to za chvíli.'); } };
      if (pr) pr.onclick = () => { setTimeout(() => { const h = $('#hoPh', box); if (h && live() && document.visibilityState === 'visible') h.textContent = 'Nic se neotevřelo? Vrať se zpátky a nejdřív aplikaci nainstaluj.'; }, 1800); };
      if (ck) ck.onclick = async () => { ck.disabled = true; say('Dívám se…'); const r = await look(true); const c = $('#hoChk', box); if (c) c.disabled = false; if (live() && r && !r.last) say(r.paired ? 'Data ještě nepřišla. Otevři Samsung Health, tím se hodinky spojí, a v Life Dashboard ťukni na Sync Now.' : 'Spárování ještě nepřišlo. Ťukni na Spárovat a potvrď Pair.'); };
      if (hp) hp.onclick = () => { Fit._.saveP(CURPID, { act: +hp.dataset.v }); hp.replaceWith('Nastaveno.'); };
    };
    let was = '';
    const look = async force => { const st = await pull(force) || { err: 1 }; if (st.on && !st.last && !Kl) { try { await link(false); } catch (e) { /* zkusí se příště */ } } const k = JSON.stringify([st.on, st.paired, st.last, st.none, st.err, !!Kl]); if (live() && k !== was) { was = k; show(st); } return st; };
    look(true);
    const iv = setInterval(() => { if (!live()) { clearInterval(iv); return; } const st = autoSt(); if (document.visibilityState === 'visible' && st && st.on && !st.last) look(true); }, 6000);
    const vis = () => { if (!live()) { document.removeEventListener('visibilitychange', vis); return; } if (document.visibilityState === 'visible') look(true); }; document.addEventListener('visibilitychange', vis);
  }
  /* podle kroků navrhne úroveň denního pohybu */
  function hint(pid) { const s = avg(days(pid, 28), 'st'); if (!s) return ''; const v = s < 5000 ? 1 : s < 9500 ? 2 : s < 14000 ? 3 : 4, q = Fit.P(pid); return `<br>Průměr ${Fit.cz(Math.round(s / 100) * 100)} kroků denně.${v !== q.act ? ` <button class="link" id="hoP" data-v="${v}">Upravit podle toho denní pohyb</button>` : ''}`; }
  return { bpm, zone, maxHr, open, miniHTML, days, avg, hm, pull, auto, get on() { return !!dev; }, _: { parse, table, store, ts, fromDays, pairLink, twin, autoSt } };
})();
