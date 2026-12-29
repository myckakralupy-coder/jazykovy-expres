/* Rodinný expres – Fitness: hodinky a Samsung Health.
   Webová aplikace nesmí číst Samsung Health přímo, proto dvě cesty, které fungují hned:
   1. Import z exportu Samsung Health (Nastavení → Stáhnout osobní data): soubory CSV se přečtou v telefonu, nic se nikam neposílá.
   2. Živý tep přes Bluetooth: hodinky Galaxy s aplikací „Heart for Bluetooth“ se tváří jako hrudní pás (standardní služba heart_rate).
   Ukládají se jen denní souhrny (kroky, spánek, klidový tep, energie) a váha. */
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
  function store(pid, R) {
    const r = Fit.ens(pid), t = Date.now(), lim = Fit.addD(Fit.today(), -400); let n = 0;
    for (const [d, v] of Object.entries(R.w)) if (d >= lim && !(r.w[d] && !r.w[d].src)) { r.w[d] = { kg: v.kg, bf: v.bf, src: 'sh', u: t }; n++; }
    for (const [d, v] of Object.entries(R.hs)) if (d >= lim) { r.hs[d] = Object.assign({}, r.hs[d], v, { u: t }); n++; }
    for (const e of R.ex) if (e.d >= lim) { const id = 'sh' + e.t; if (!r.log[id]) { r.log[id] = { d: e.d, at: e.t, u: t, n: e.n, k: 'sh', s: e.s, kc: e.kc, hr: e.hr || undefined }; n++; } }
    Fit.keep(r); return n;
  }
  async function take(list) { const F = [...list].filter(f => /\.csv$/i.test(f.name)); if (!F.length) return null; const T = []; for (const f of F) if (/weight|step|pedometer|heart_rate|sleep|exercise/i.test(f.name) && f.size < 60e6) T.push({ name: f.name, text: await f.text() }); return parse(T); }

  /* ---------- přehledy ---------- */
  const days = (pid, n) => { const h = ((Fit.rec(pid) || {}).hs) || {}, o = []; for (let i = 0; i < n; i++) { const d = Fit.addD(Fit.today(), -i); if (h[d]) o.push(Object.assign({ d }, h[d])); } return o; };
  const avg = (L, k) => { const v = L.map(z => z[k]).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const hm = m => `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`;
  function miniHTML(pid) {
    const L = days(pid, 14); if (!L.length) return pid === CURPID ? `<button class="notice ftwatch" data-act="ftHod">${ic('watch')}<span class="grow"><b>Připoj hodinky</b><span class="small mut">Kroky, spánek, váha a tep ze Samsung Health</span></span>${ic('next')}</button>` : '';
    const z = L[0], s = avg(L, 'st'), last = z.d === Fit.today() ? 'dnes' : z.d === Fit.addD(Fit.today(), -1) ? 'včera' : Kal.showDay(z.d);
    return Fit.h2('Z hodinek', `<button class="link" data-act="ftHod">Aktualizovat</button>`) + `<div class="ftkpi">${z.st ? `<div><b>${Fit.cz(z.st)}</b><span>kroků ${last}${s ? `, průměr ${Fit.cz(Math.round(s / 100) * 100)}` : ''}</span></div>` : ''}${avg(L, 'sl') ? `<div><b>${(avg(L, 'sl') / 60).toLocaleString('cs-CZ', { maximumFractionDigits: 1 })} h</b><span>spánku v průměru</span></div>` : ''}${avg(L, 'rh') ? `<div><b>${Math.round(avg(L, 'rh'))}</b><span>klidový tep</span></div>` : ''}</div>`;
  }
  function open() {
    const pid = Fit.who(), bt = canBt();
    openDlg(`<h2>Hodinky a Samsung Health</h2>
      <section class="fttvw"><h3>Kroky, spánek, váha a cvičení</h3><ol class="fthow"><li>V telefonu otevři <b>Samsung Health</b>, tři tečky, <b>Nastavení</b>.</li><li>Úplně dole klepni na <b>Stáhnout osobní data</b> a potvrď.</li><li>Tady klepni na <b>Vybrat soubory</b>, najdi složku Stažené → Samsung Health a označ všechny soubory CSV.</li></ol><button class="btn" id="hoI">${ic('device')} Vybrat soubory</button><p class="small" id="hoR" role="status" style="margin-top:8px"></p><p class="small mut">Soubory se čtou jen v telefonu. Uloží se denní souhrny pro: ${esc((Fit.prof(pid) || {}).name || '')}.</p></section>
      <section class="fttvw"><h3>Živý tep při cvičení</h3><p>Do hodinek Galaxy Watch nainstaluj z Obchodu Play aplikaci <b>Heart for Bluetooth</b> (zdarma) a spusť ji. Hodinky se pak chovají jako hrudní pás a tep uvidíš v tréninku i na televizi.</p>${bt ? `<button class="btn${dev ? ' ghost' : ''}" id="hoB">${ic('heart')} ${dev ? 'Odpojit hodinky' : 'Připojit hodinky'}</button> <span class="fthrb"><b id="hoLive">${bpm() || ''}</b></span>` : `<p class="small mut">${PWA.embedded ? 'V téhle ukázce Bluetooth nejde. V aplikaci na telefonu s Androidem ano.' : 'Tenhle prohlížeč Bluetooth neumí. Na Androidu použij Chrome.'}</p>`}<p class="small" id="hoE" role="alert" style="color:var(--bad)"></p></section>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Hotovo</button></div>`, d => {
      $('#hoI', d).onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = '.csv,text/csv,text/comma-separated-values,application/csv'; i.style.display = 'none'; document.body.appendChild(i); i.onchange = async () => { const el = $('#hoR', d); el.textContent = 'Čtu soubory…'; el.style.color = ''; try { const R = await take(i.files); i.remove(); if (!R || !R.used.length) { el.style.color = 'var(--bad)'; el.textContent = 'V těchhle souborech jsem kroky, váhu ani spánek nenašel. Označ všechny soubory CSV ze složky Samsung Health.'; return; } const n = store(pid, R); el.innerHTML = `<b>Hotovo.</b> Načteno: ${esc([...new Set(R.used)].join(', '))} (${n} ${plural(n, 'záznam', 'záznamy', 'záznamů')}).${hint(pid)}`; const b = $('#hoP', d); if (b) b.onclick = () => { Fit._.saveP(pid, { act: +b.dataset.v }); b.replaceWith('Nastaveno.'); }; } catch (e) { el.style.color = 'var(--bad)'; el.textContent = 'Soubory se nepodařilo přečíst.'; } }; i.click(); };
      const b = $('#hoB', d); if (b) b.onclick = async () => { const er = $('#hoE', d); er.textContent = ''; if (dev) { hrOff(); closeDlg(); toast('Hodinky jsou odpojené.'); return; } b.disabled = true; try { await hrOn(); closeDlg(); toast('Tep z hodinek je připojený.'); open(); } catch (e) { b.disabled = false; if (e && e.name !== 'NotFoundError') er.textContent = 'Připojení se nepovedlo. Zkontroluj, že aplikace na hodinkách běží.'; } };
    }, 'Hodinky a Samsung Health');
  }
  /* podle kroků navrhne úroveň denního pohybu */
  function hint(pid) { const s = avg(days(pid, 28), 'st'); if (!s) return ''; const v = s < 5000 ? 1 : s < 9500 ? 2 : s < 14000 ? 3 : 4, q = Fit.P(pid); return `<br>Průměr ${Fit.cz(Math.round(s / 100) * 100)} kroků denně.${v !== q.act ? ` <button class="link" id="hoP" data-v="${v}">Upravit podle toho denní pohyb</button>` : ''}`; }
  return { bpm, zone, maxHr, open, miniHTML, days, avg, hm, get on() { return !!dev; }, _: { parse, table, store, ts } };
})();
