'use strict';
/* ---------- Rodinný expres – počasí na 3 dny u pozdravu podle ČHMÚ ----------
   Textová předpověď Českého hydrometeorologického ústavu pro kraj (otevřená data opendata.chmi.cz): dnes, noc, zítra a další dny.
   ČHMÚ nepovoluje stahování přímo z prohlížeče, proto data čte serverová funkce expres-pocasi. Poslední předpověď si telefon pamatuje
   (funguje i bez internetu). Ikona a teploty se berou z textu předpovědi; podrobnosti po klepnutí. Kraj jde změnit (výchozí Středočeský). */
const Pocasi = (() => {
  const LK = 'jx1:pocasi', KK = 'jx1:pocasikraj', TTL = 45 * 60e3;
  const KRAJE = [['RPSC', 'Středočeský kraj'], ['RPCB', 'Jihočeský kraj'], ['RPHK', 'Královéhradecký kraj'], ['RPJM', 'Jihomoravský kraj'], ['RPKV', 'Karlovarský kraj'],
    ['RPLB', 'Liberecký kraj'], ['RPMS', 'Moravskoslezský kraj'], ['RPOL', 'Olomoucký kraj'], ['RPPL', 'Plzeňský kraj'], ['RPPU', 'Pardubický kraj'], ['RPUL', 'Ústecký kraj'],
    ['RPVY', 'Kraj Vysočina'], ['RPZL', 'Zlínský kraj']];
  const pad = n => String(n).padStart(2, '0');
  const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const addD = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dk(d); };
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const WDN = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];
  const kraj = () => lsGet(KK) || 'RPSC';
  const krajName = () => (KRAJE.find(k => k[0] === kraj()) || KRAJE[0])[1];
  let busy = null;
  function cached() { try { const o = JSON.parse(lsGet(LK) || 'null'); return o && o.ok && o.kraj === kraj() ? o : null; } catch (e) { return null; } }
  async function load(force) {
    const c = cached();
    if (!force && c && Date.now() - (c.got || 0) < TTL) return c;
    if (navigator.onLine === false || typeof Sync === 'undefined' || !Sync.cfg().url) return c;
    if (busy) return busy;
    busy = (async () => {
      try {
        const r = await fetch(`${Sync.cfg().url}/functions/v1/expres-pocasi?kraj=${encodeURIComponent(kraj())}`, { credentials: 'omit' });
        const j = await r.json();
        if (j && j.ok) { j.got = Date.now(); lsSet(LK, JSON.stringify(j)); return j; }
      } catch (e) { /* bez internetu nebo ČHMÚ nedostupné – zůstane poslední předpověď */ }
      return c;
    })();
    try { return await busy; } finally { busy = null; }
  }
  const blk = (p, n) => { const b = (p.b || []).find(x => x.n === n); return b ? b.t : ''; };
  /* „Nejvyšší teploty 1 až 4 °C“, „Nejnižší noční teploty 3 až 0 °C“, „kolem 3 °C“ → [min, max] */
  function range(t) {
    t = String(t || '').replace(/−/g, '-');
    const m = t.match(/(-?\d+)\s*(?:až|–)\s*(-?\d+)\s*°\s*C/);
    if (m) { const a = +m[1], b = +m[2]; return [Math.min(a, b), Math.max(a, b)]; }
    const k = t.match(/kolem\s*(-?\d+)\s*°\s*C/);
    return k ? [+k[1], +k[1]] : null;
  }
  /* ikona podle textu: co je v předpovědi dřív (déšť, nebo sníh), to vyhraje */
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
  const isNight = p => /\.noc$/.test(p.tok || '');
  /* dnes (nebo noc, když denní už skončila), zítra a pozítří */
  function days(j) {
    const now = Date.now(), t0 = dk(now), P = (j && j.parts ? j.parts : []).filter(p => p.to && Date.parse(p.to) > now), out = [];
    for (let i = 0; i < 4 && out.length < 3; i++) {
      const k = addD(t0, i), day = P.find(p => !isNight(p) && dk(Date.parse(p.from)) === k), night = P.find(p => isNight(p) && dk(Date.parse(p.from)) === k);
      const use = day || (i === 0 ? night : null); if (!use) continue;
      const tx = `${blk(use, 'textIntro')}. ${blk(use, 'textWeather')}`;
      out.push({ k, lbl: i === 0 ? (day ? 'Dnes' : 'Noc') : i === 1 ? 'Zítra' : WDN[new Date(k + 'T12:00:00').getDay()], ico: icon(tx, !day),
        t: range(blk(use, day ? 'textMaximumTemperature' : 'textMinimumTemperature')), night: !day, intro: blk(use, 'textIntro') });
    }
    return out;
  }
  const tTxt = t => (!t ? '' : t[0] === t[1] ? `${t[0]} °C` : `${t[0]}–${t[1]} °C`);
  function stripHTML(j) {
    const ds = days(j);
    if (!ds.length) return navigator.onLine === false ? '<span id="wxStrip"></span>' : '<button class="wx wx0" id="wxStrip" data-act="wxOpen">🌤️ Počasí ČHMÚ…</button>';
    return `<button class="wx" id="wxStrip" data-act="wxOpen" aria-label="Počasí podle ČHMÚ: ${esc(ds.map(d => `${d.lbl} ${tTxt(d.t)}`).join(', '))}. Klepněte pro podrobnosti.">${ds.map(d => `<span class="wxd"><b>${esc(d.lbl)}</b><span class="wxi" aria-hidden="true">${d.ico}</span><span class="wxt">${esc(tTxt(d.t))}</span></span>`).join('')}<span class="wxsrc">ČHMÚ</span></button>`;
  }
  function refresh(j) { const el = document.getElementById('wxStrip'); if (el) el.outerHTML = stripHTML(j); }
  /* Domů: proužek pod pozdravem; data se v pozadí obnoví, když jsou starší než 45 minut */
  function headHTML() {
    const j = cached();
    setTimeout(() => { load().then(n => { if (n && (!j || n.got !== j.got)) refresh(n); }); }, 300);
    return stripHTML(j);
  }
  const when = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${d.getDate()}. ${d.getMonth() + 1}. v ${d.getHours()}:${pad(d.getMinutes())}`; };
  const SKIP = new Set(['textDispersionConditions']);
  function dlg() {
    const j = cached(), P = j ? j.parts.filter(p => Date.parse(p.to) > Date.now()) : [];
    openDlg(`<h2>🌤️ Počasí – ${esc(j ? j.name : krajName())}</h2>
      ${P.length ? P.map(p => `<section class="wxp"><h3>${esc(p.title)}</h3>${(p.b || []).filter(b => !SKIP.has(b.n) && b.t).map(b => b.n === 'textIntro' ? `<p class="wxin">${esc(b.t)}</p>` : `<p>${b.h ? `<span class="small mut">${esc(b.h)}</span> ` : ''}${esc(b.t)}</p>`).join('')}${(p.warn || []).length ? `<p class="wxwarn">⚠️ ${esc(p.warn.join(' '))}</p>` : ''}</section>`).join('')
      : `<p class="mut" style="margin-top:8px">${navigator.onLine === false ? 'Bez internetu – předpověď se načte, až bude připojení.' : 'Předpověď se načítá…'}</p>`}
      <label class="field" style="margin-top:12px"><span>Kraj</span><select class="inp" id="wxK">${KRAJE.map(([k, n]) => `<option value="${k}"${k === kraj() ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <p class="small mut" style="margin-top:8px">Zdroj: Český hydrometeorologický ústav (ČHMÚ) – textová předpověď pro kraj z otevřených dat${P[0] && P[0].sent ? `, vydáno ${esc(when(P[0].sent))}` : ''}.</p>
      <div class="acts"><a class="btn ghost" href="https://www.chmi.cz/" target="_blank" rel="noopener">chmi.cz</a><button class="btn" data-act="dlgClose">Zavřít</button></div>`, d => {
      $('#wxK', d).onchange = async e => { lsSet(KK, e.target.value); toast('Načítám předpověď…'); const n = await load(true); refresh(n); dlg(); };
      if (!j) load(true).then(n => { if (n && $('#dlg .dlg[aria-label="Počasí"]')) { refresh(n); dlg(); } });
    }, 'Počasí');
  }
  const acts = { wxOpen: () => dlg() };
  return { headHTML, load, acts, _: { days, range, icon, cached, stripHTML } };
})();
