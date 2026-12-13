/* Rodinný expres – sváteční vzhled podle data. Přepíná se v Já → Nastavení (Automaticky / Vypnuto / vybraný svátek).
   Vánoce od 1. 12. do 9. 1. (10. 1. se vypnou). Ostatní svátky 5 dní předem až do dne svátku, den po se vypnou
   (Velikonoce končí Velikonočním pondělím). V den narozenin má člen vlastní slavnostní vzhled v barvě svého profilu.
   Vzhled: barva pásu nahoře se vzorem, pozdrav s odpočtem na Domů, o Vánocích jemně sněží (ne v režimu soustředění
   a ne při omezení pohybu v systému). */
'use strict';
const Tema = (() => {
  const p2 = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const day0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const diff = (a, b) => Math.round((day0(a) - day0(b)) / 864e5);
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
  const secondSunday = (y, m) => { const x = new Date(y, m - 1, 1); x.setDate(1 + (7 - x.getDay()) % 7 + 7); return x; };
  /* svátky: hlavní den (a) v daném roce, od kolika dní před (od), do kolika dní po (do) */
  const T = {
    vanoce: { t: 'Vánoce', emo: '🎄', band: '#a8192b', win: y => ({ a: new Date(y, 11, 24), s: new Date(y, 11, 1), e: new Date(y + 1, 0, 9) }) },
    valentyn: { t: 'Valentýn', emo: '❤️', band: '#c2185b', win: y => ({ a: new Date(y, 1, 14) }) },
    masopust: { t: 'Masopust', emo: '🎭', band: '#7b2d8b', win: y => ({ a: addD(easter(y), -47) }) },
    velikonoce: { t: 'Velikonoce', emo: '🐣', band: '#4f8a2b', win: y => { const e = easter(y); return { a: addD(e, 1), s: addD(e, -5), e: addD(e, 1) }; } },
    carodejnice: { t: 'Čarodějnice', emo: '🧹', band: '#3d2c63', win: y => ({ a: new Date(y, 3, 30) }) },
    matky: { t: 'Den matek', emo: '🌷', band: '#b0457a', win: y => ({ a: secondSunday(y, 5) }) },
    dendeti: { t: 'Den dětí', emo: '🎈', band: '#1f73b7', win: y => ({ a: new Date(y, 5, 1) }) },
    halloween: { t: 'Halloween', emo: '🎃', band: '#3b2459', win: y => ({ a: new Date(y, 9, 31) }) },
    martin: { t: 'Svatý Martin', emo: '🐴', band: '#476584', win: y => ({ a: new Date(y, 10, 11) }) },
    narozeniny: { t: 'Narozeniny', emo: '🎂', band: '', own: true }
  };
  const ORDER = ['vanoce', 'valentyn', 'masopust', 'velikonoce', 'carodejnice', 'matky', 'dendeti', 'halloween', 'martin'];
  function windowOf(k, y) { const w = T[k].win(y); return { k, a: day0(w.a), s: day0(w.s || addD(w.a, -5)), e: day0(w.e || w.a) }; }
  const isBday = (p, d) => !!(p && p.bday && String(p.bday).slice(-5) === iso(d).slice(5));
  /* svátek, který má dnes vzhled (bez ohledu na nastavení) */
  function auto(p, d = new Date()) {
    if (isBday(p, d)) return 'narozeniny';
    const t = day0(d), y = t.getFullYear(), L = [];
    for (const k of ORDER) for (const yy of [y - 1, y]) { const w = windowOf(k, yy); if (t >= w.s && t <= w.e) L.push(w); }
    L.sort((a, b) => Math.abs(diff(a.a, t)) - Math.abs(diff(b.a, t)));
    return L.length ? L[0].k : '';
  }
  const mode = p => (p && p.set && p.set.tema) || 'auto';
  function key(p, d) { const m = mode(p); if (m === 'off') return ''; if (T[m]) return m; return auto(p, d); }
  /* nejbližší další svátek (pro nastavení: „další: Valentýn od 9. 2.“) */
  function next(d = new Date()) {
    const t = day0(d), y = t.getFullYear(); let best = null;
    for (const k of ORDER) for (const yy of [y, y + 1]) { const w = windowOf(k, yy); if (w.s > t && (!best || w.s < best.s)) best = w; }
    return best;
  }
  const dm = d => `${d.getDate()}. ${d.getMonth() + 1}.`;
  function status(p) {
    const k = key(p), m = mode(p);
    if (m === 'off') return 'Vypnuto';
    if (k === 'narozeniny') return 'Dnes máš narozeniny 🎂';
    if (k) { const w = T[k].win ? [windowOf(k, new Date().getFullYear() - 1), windowOf(k, new Date().getFullYear())].find(x => day0(new Date()) >= x.s && day0(new Date()) <= x.e) : null; return `${T[k].emo} ${T[k].t}${m === k ? ' (vybráno ručně)' : w ? ` do ${dm(w.e)}` : ''}`; }
    const n = next(); return n ? `Teď žádný svátek – další ${T[n.k].emo} ${T[n.k].t} od ${dm(n.s)}` : '';
  }
  const DNY = n => (n === 1 ? 'den' : n >= 2 && n <= 4 ? 'dny' : 'dní');
  /* pozdrav a odpočet na Domů */
  function line(k, p) {
    const t = day0(new Date()), y = t.getFullYear();
    if (k === 'narozeniny') return { h: `Všechno nejlepší, ${sklon(p.name, 5)}!`, s: 'Dnes je tvůj den. Ať se splní, co si přeješ 🎂' };
    if (k === 'vanoce') {
      const sd = new Date(t.getMonth() === 0 ? y - 1 : y, 11, 24), n = diff(sd, t);
      if (n > 0) return { h: n > 20 ? 'Krásný advent' : 'Vánoce se blíží', s: `Do Štědrého dne ${n === 1 ? 'zbývá 1 den' : `zbývá ${n} ${DNY(n)}`}.` };
      if (n === 0) return { h: 'Krásný Štědrý den', s: 'Ať k vám Ježíšek najde cestu 🎁' };
      if (t.getMonth() === 11 && t.getDate() <= 30) return { h: 'Veselé Vánoce', s: 'Hezké svátky v klidu a pohodě.' };
      if (t.getMonth() === 11 && t.getDate() === 31) return { h: 'Hezkého Silvestra', s: 'Do Nového roku zbývá už jen pár hodin 🎆' };
      return { h: 'Šťastný nový rok', s: 'Ať se v novém roce daří celé rodině.' };
    }
    const w = [windowOf(k, y - 1), windowOf(k, y), windowOf(k, y + 1)].find(x => t >= x.s && t <= x.e) || windowOf(k, y), n = diff(w.a, t);
    const H = {
      valentyn: ['Šťastného Valentýna', 'Valentýn'], masopust: ['Veselý masopust', 'Masopustní úterý'], velikonoce: ['Veselé Velikonoce', 'Velikonoční pondělí'],
      carodejnice: ['Pálení čarodějnic', 'Čarodějnice'], matky: ['Den matek', 'Den matek'], dendeti: ['Den dětí', 'Den dětí'], halloween: ['Strašidelný Halloween', 'Halloween'], martin: ['Svatý Martin', 'Svatý Martin']
    }[k] || [T[k].t, T[k].t];
    if (n > 0) return { h: H[0], s: `${H[1]} je ${n === 1 ? 'zítra' : `za ${n} ${DNY(n)}`}.${k === 'matky' ? ' Nezapomeňte na kytičku 🌷' : k === 'halloween' ? ' Vydlabeme dýni?' : k === 'martin' ? ' Přijede na bílém koni?' : ''}` };
    const today = { velikonoce: 'Dnes je Velikonoční pondělí 🐣', matky: 'Dnes je Den matek – obejmout a poděkovat 🌷', carodejnice: 'Dnes se pálí čarodějnice 🔥', martin: 'Dnes má svátek Martin – přijel na bílém koni?', masopust: 'Dnes je masopustní úterý 🎭' }[k];
    return { h: H[0], s: today || `Dnes je ${H[1]}! ${T[k].emo}` };
  }
  function homeHTML(p) {
    const k = key(p); if (!k || (typeof focusOn === 'function' && focusOn(p))) return '';
    const l = line(k, p), rc = typeof Rec !== 'undefined' && Acct.can('recepty', p) && Rec.SB.some(r => r.tema === k);
    return `<section class="tcard t-${k}"><span class="temo" aria-hidden="true">${T[k].emo}</span><div class="grow"><p class="thand">${esc(l.h)}</p><p class="small">${esc(l.s)}</p>${rc ? `<button class="link" data-act="rcF" data-v="tema:${k}" data-go="1">Recepty na ${esc(T[k].t)} ${ic('next')}</button>` : ''}</div></section>`;
  }
  /* sníh v pásu nahoře (jen o Vánocích) */
  const snowHTML = () => `<span class="tsnow" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 7.3 + (i % 3) * 2.1) % 100}%;animation-delay:${(i * 0.73) % 6}s;animation-duration:${6 + (i % 4)}s"></i>`).join('')}</span>`;
  function apply(p) {
    const k = key(p), b = document.body;
    b.dataset.tema = k || '';
    if (k === 'narozeniny') b.style.setProperty('--tband', (p && p.color) || '#7b3fe4'); else if (k) b.style.setProperty('--tband', T[k].band); else b.style.removeProperty('--tband');
  }
  const decoHTML = p => { const k = key(p); return k === 'vanoce' && !(typeof focusOn === 'function' && focusOn(p)) ? snowHTML() : ''; };
  const LIST = () => ORDER.map(k => [k, T[k].t, T[k].emo]).concat([['narozeniny', 'Narozeniny', '🎂']]);
  return { key, auto, apply, homeHTML, decoHTML, status, next, LIST, T, _: { windowOf, easter, line } };
})();
