/* Rodinný expres – Fitness: dechová cvičení s hlasem.
   Dech se kreslí jako trať: do kopce nádech, nahoře zadržení, z kopce výdech, v údolí zadržení po výdechu. Vlak jede podle času,
   takže je vidět, co přijde. Zvuk dechu, moře, déšť, mísy i vlak se skládají přímo v prohlížeči, žádné nahrávky.
   Wim Hof: kola, počet nádechů, tempo i zadržení si každý nastaví; před startem je bezpečnostní kontrola (nikdy ve vodě ani za
   volantem, ne v těhotenství, s epilepsií a nemocným srdcem; do 16 let jen s rodičem). Originál Wima Hofa hraje jen z jeho YouTube. */
'use strict';
const FitDech = (() => {
  const T = {
    wim: { n: 'Wim Hof', u: 'Energie', c: '30 hlubokých nádechů, zadržení po výdechu a 15 vteřin po nádechu', p: 'Třicet plných nádechů, potom výdech a zadržení, dokud ti je příjemně. Pak jeden plný nádech na patnáct vteřin. Tělo se probudí a hlava pročistí.', cv: [['in', 1.4], ['out', 1.2], ['in', 1.4], ['out', 1.2], ['in', 1.4], ['out', 1.6], ['bot', 7], ['in', 1.6], ['top', 3], ['out', 1.6]] },
    dlouhy: { n: 'Dlouhý výdech', u: 'Zklidnění', p: 'Nejjednodušší cesta, jak zpomalit. Výdech je delší než nádech, srdce se samo uklidní.', seg: [['in', 4], ['out', 6]], min: [2, 5, 10], d: 1 },
    box: { n: 'Krabicové dýchání', u: 'Soustředění', p: 'Čtyři stejné strany jako u krabice: nádech, zadržení, výdech, zadržení. Pomáhá před důležitou schůzkou i zápasem.', seg: [['in', 4], ['top', 4], ['out', 4], ['bot', 4]], min: [2, 4, 8], d: 1 },
    d478: { n: '4-7-8 na usnutí', u: 'Spánek', p: 'Nádech na čtyři, zadržení na sedm, výdech na osm. Dělej ho vleže v posteli, stačí pár kol.', seg: [['in', 4], ['top', 7], ['out', 8]], cyk: [4, 6, 8], d: 0, x: 'dechvleze' },
    koh: { n: 'Klidný rytmus', u: 'Srdce', p: 'Pět a půl vteřiny dovnitř, pět a půl ven. Dech a tep se sladí. Nejvíc pomáhá, když ho děláš každý den.', seg: [['in', 5.5], ['out', 5.5]], min: [5, 10, 15], d: 0 },
    povzdech: { n: 'Dvojitý nádech', u: 'Rychlá úleva', p: 'Nádech nosem, ještě kousek navrch a dlouhý výdech pusou. Uleví během minuty, třeba po hádce nebo před zkouškou.', seg: [['in', 2.2, 0, .78, 'Nádech'], ['in', 1.1, .78, 1, 'Ještě kousek'], ['out', 6.2]], min: [1, 3, 5], d: 0 },
    nosni: { n: 'Střídání nosních dírek', u: 'Rovnováha', p: 'Dech z jógy. Palcem a prsteníkem střídavě zavíráš nosní dírky: levou dovnitř, pravou ven, a naopak.', seg: [['in', 4, 0, 1, 'Nádech levou'], ['out', 6, 1, 0, 'Výdech pravou'], ['in', 4, 0, 1, 'Nádech pravou'], ['out', 6, 1, 0, 'Výdech levou']], min: [3, 5, 10], d: 0 },
    vcelka: { n: 'Včelka', u: 'Zklidnění', p: 'Při výdechu bzuč se zavřenou pusou. Vibrace uvolní čelist i krk a zabaví i děti.', seg: [['in', 4], ['hum', 8]], min: [1, 3, 5], d: 1 },
    bricho: { n: 'Dýchání do břicha', u: 'Základ', p: 'Ruka na břiše, s nádechem stoupá, s výdechem klesá. Od tohohle se začíná.', seg: [['in', 4], ['out', 5]], min: [2, 5, 10], d: 1, x: 'dechvleze' },
    test: { n: 'Před testem', u: 'Soustředění', p: 'Dvě minuty v lavici nebo na chodbě. Nikdo nic nepozná a hlava přestane závodit.', seg: [['in', 4], ['top', 2], ['out', 6], ['bot', 2]], min: [1, 2, 3], d: 1, do: 20 }
  };
  const LBL = { in: 'Nádech', out: 'Výdech', top: 'Zadrž', bot: 'Zadrž', hum: 'Bzuč', hold: 'Zadrž', rest: 'Dýchej volně', prep: 'Připrav se' };
  const ORDER = ['dlouhy', 'box', 'd478', 'koh', 'povzdech', 'nosni', 'vcelka', 'bricho', 'test'];
  const YT = [['tybOi4hjZFQ', 'Dech s Wimem Hofem', '3 kola, 11 minut, anglicky'], ['0BNejY1e9ik', 'Pomalé tempo pro začátečníky', '3 kola, 11 minut, anglicky']];
  const BG = [['', 'Ticho'], ['more', 'Moře'], ['dest', 'Déšť'], ['misy', 'Mísy'], ['vlak', 'Vlak']];
  const TEMPO = { p: [2.3, 2.0, 'Pomalé'], s: [1.7, 1.5, 'Střední'], r: [1.3, 1.15, 'Rychlé'] };
  let R = null;

  /* ---------- zvuk ---------- */
  const Snd = (() => {
    let nb = null, bg = null;
    const noise = c => { if (!nb) { nb = c.createBuffer(1, c.sampleRate * 5, c.sampleRate); const d = nb.getChannelData(0); let a = 0, b = 0, e = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = .99765 * a + w * .099046; b = .963 * b + w * .2965164; e = .57 * e + w * 1.0526913; d[i] = (a + b + e + w * .1848) * .11; } } const s = c.createBufferSource(); s.buffer = nb; s.loop = true; return s; };
    function breath(k, sec) {
      const c = FitSay.ac(); if (!c || !(sec > .3)) return; const t = c.currentTime, s = noise(c), f = c.createBiquadFilter(), g = c.createGain(), pk = k === 'in' ? .3 : .26; f.type = 'bandpass'; f.Q.value = .9;
      if (k === 'in') { f.frequency.setValueAtTime(480, t); f.frequency.linearRampToValueAtTime(1500, t + sec); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(pk, t + sec * .7); g.gain.linearRampToValueAtTime(.0001, t + sec); }
      else { f.frequency.setValueAtTime(1050, t); f.frequency.linearRampToValueAtTime(330, t + sec); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(pk, t + Math.min(.5, sec * .2)); g.gain.linearRampToValueAtTime(.0001, t + sec); }
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + sec + .05);
      if (k === 'hum') [138, 276.6, 415].forEach((q, i) => { const o = c.createOscillator(), h = c.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = q; h.gain.setValueAtTime(.0001, t); h.gain.linearRampToValueAtTime([.1, .045, .02][i], t + .5); h.gain.setValueAtTime([.1, .045, .02][i], t + sec - .6); h.gain.linearRampToValueAtTime(.0001, t + sec); o.connect(h); h.connect(c.destination); o.start(t); o.stop(t + sec + .05); });
    }
    function off() { if (!bg) return; const b = bg; bg = null; clearInterval(b.iv); try { const c = FitSay.ac(); b.g.gain.cancelScheduledValues(c.currentTime); b.g.gain.setTargetAtTime(.0001, c.currentTime, .4); setTimeout(() => { b.n.forEach(x => { try { x.stop(); } catch (e) { /* už stojí */ } }); b.g.disconnect(); }, 1800); } catch (e) { /* nic */ } }
    function on(k) {
      off(); const c = k && FitSay.ac(); if (!c) return; const g = c.createGain(), n = []; g.gain.value = .0001; g.connect(c.destination); g.gain.setTargetAtTime(1, c.currentTime, 1.2); let iv = 0;
      const nz = (type, fr, q, v) => { const s = noise(c), f = c.createBiquadFilter(), a = c.createGain(); f.type = type; f.frequency.value = fr; f.Q.value = q; a.gain.value = v; s.connect(f); f.connect(a); a.connect(g); s.start(); n.push(s); return { f, a }; }, lfo = (hz, dep, to) => { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = hz; a.gain.value = dep; o.connect(a); a.connect(to); o.start(); n.push(o); };
      if (k === 'more') { const a = nz('lowpass', 620, .3, .3); lfo(.085, .2, a.a.gain); lfo(.085, 260, a.f.frequency); const b = nz('highpass', 1800, .3, .035); lfo(.085, .03, b.a.gain); }
      else if (k === 'dest') { nz('highpass', 1400, .4, .11); const b = nz('bandpass', 420, .6, .1); lfo(.21, .03, b.a.gain); }
      else if (k === 'misy') { const L = [[174.6, .1], [261.9, .075], [349.2, .06], [220, .085]]; let i = 0; const hit = () => { const t = c.currentTime, [f0, v] = L[i++ % L.length]; [[1, 1], [2.72, .32], [5.1, .1]].forEach(([m, w]) => { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = f0 * m; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v * w, t + .06); a.gain.exponentialRampToValueAtTime(.0001, t + 9 / Math.sqrt(m)); o.connect(a); a.connect(g); o.start(t); o.stop(t + 9.2); }); }; hit(); iv = setInterval(hit, 7600); }
      else if (k === 'vlak') { nz('lowpass', 210, .4, .34); nz('bandpass', 900, .3, .02); const dum = (at, v) => { const o = c.createOscillator(), a = c.createGain(), t = c.currentTime + at; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(44, t + .12); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + .17); o.connect(a); a.connect(g); o.start(t); o.stop(t + .2); }, k2 = () => { dum(.02, .2); dum(.2, .15); dum(.78, .19); dum(.96, .14); }; k2(); iv = setInterval(k2, 1900); }
      bg = { g, n, iv };
    }
    return { breath, on, off };
  })();

  /* ---------- nastavení podle člověka ---------- */
  const noHold = q => q.lim.some(l => ['tehu', 'srdce', 'tlak'].includes(l));
  function opts(pid, id) {
    const q = Fit.P(pid), s = (((Fit.rec(pid) || {}).dech) || {})[id] || {}, kid = q.age < 16, old = q.age >= 65, gen = ((Fit.rec(pid) || {}).dech || {})._ || {};
    if (id === 'wim') return Object.assign({ kola: kid || old ? 2 : 3, n: kid || old ? 20 : 30, tempo: kid || old ? 'p' : 's', cil: kid ? 20 : old ? 20 : 0, bg: gen.bg || '' }, pick(s, ['kola', 'n', 'tempo', 'cil']), kid ? { cil: Math.min(30, s.cil || 20) } : {});
    const t = T[id]; return Object.assign({ m: (t.min || t.cyk)[t.d || 0], k: q.age < 13 || old ? .8 : 1, bg: gen.bg || '' }, pick(s, ['m', 'k']));
  }
  const pick = (o, L) => Object.fromEntries(L.filter(k => o[k] != null).map(k => [k, o[k]]));
  function keepO(pid, id, o) { const r = Fit.ens(pid), t = Date.now(); r.dech[id] = Object.assign({}, o, { u: t }); r.dech._ = { bg: o.bg || '', u: t }; Fit.keep(r); }
  const segsOf = (id, q, o) => T[id].seg.filter(s => !(noHold(q) && (s[0] === 'top' || s[0] === 'bot'))).map(s => { const a = s.slice(); a[1] = Math.round(s[1] * (o ? o.k : 1) * 2) / 2 || 1; return a; });

  /* trať z úseků: k malému obrázku v seznamu i k jízdě */
  const V01 = { in: [0, 1], out: [1, 0], hum: [1, 0], top: [1, 1], bot: [0, 0], hold: [0, 0], rest: [.35, .35], prep: [0, 0] };
  const vols = s => (s[2] != null ? [s[2], s[3]] : V01[s[0]]);
  function curve(L, w, h) { const tot = L.reduce((a, s) => a + s[1], 0); let x = 0, d = ''; L.forEach((s, i) => { const [a, b] = vols(s), dx = s[1] / tot * w, y0 = h - 3 - a * (h - 6), y1 = h - 3 - b * (h - 6); if (!i) d = `M0 ${y0.toFixed(1)}`; d += a === b ? `H${(x + dx).toFixed(1)}` : `C${(x + dx * .45).toFixed(1)} ${y0.toFixed(1)} ${(x + dx * .55).toFixed(1)} ${y1.toFixed(1)} ${(x + dx).toFixed(1)} ${y1.toFixed(1)}`; x += dx; }); return d; }
  const mini = id => { const L = T[id].cv || [...T[id].seg, ...T[id].seg]; return `<svg class="ftcrv" viewBox="0 0 84 40" aria-hidden="true"><path d="${curve(L, 84, 40)}L84 40L0 40Z" class="f"/><path d="${curve(L, 84, 40)}"/></svg>`; };

  /* ---------- přehled ---------- */
  const sess = pid => Fit.logsOf(pid).filter(l => l.k === 'dech');
  function view(pid) {
    const q = Fit.P(pid), L = sess(pid), W = L.filter(l => l.id2 === 'wim' && l.r && l.r.length), best = W.length ? Math.max(...W.flatMap(l => l.r)) : 0, no = wimNo(q);
    const W0 = `<button class="ftwim" data-act="ftDech" data-id="wim"><span class="ftwt"><small>${q.age < 16 ? 'S rodičem' : 'Energie a otužování'}</small><b>Wim Hof</b><span>${no ? esc(no) : 'Vyber kola, počet nádechů a tempo. Hlas tě provede.'}</span></span><svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true"><path d="${curve([...Array(7)].flatMap(() => [['in', 1.3], ['out', 1.2]]).concat([['bot', 9], ['in', 1.7], ['top', 4], ['out', 2]]), 300, 90)}"/></svg></button>`, lead = !q.old && q.age >= 16 && !no; /* seniorům a dětem nejdřív klidné dýchání, Wim Hof až pod ním */
    let h = lead ? W0 : '';
    if (best) h += `<div class="ftkpi"${lead ? '' : ' style="margin-bottom:4px"'}><div><b>${Fit.mss(best)}</b><span>nejdelší zadržení</span></div><div><b>${Fit.mss(W[0].r.reduce((a, b) => a + b, 0) / W[0].r.length)}</b><span>průměr naposledy</span></div><div><b>${W.length}×</b><span>Wim Hof celkem</span></div></div>`;
    h += (lead ? Fit.h2('Co teď potřebuješ?') : Fit.h2('Klidné dýchání')) + `<div class="ftls">${ORDER.filter(id => !T[id].do || q.age <= T[id].do).sort((a, b) => (q.kid ? (b === 'test') - (a === 'test') : 0)).map(id => `<button class="ftrow" data-act="ftDech" data-id="${id}">${mini(id)}<span class="grow"><b>${esc(T[id].n)}</b><span class="small mut">${T[id].cyk ? `${T[id].cyk[0]} kola` : `od ${T[id].min[0]} min`}</span><span class="ftmus"><i>${esc(T[id].u)}</i></span></span>${ic('next')}</button>`).join('')}</div>`;
    if (!lead) h += Fit.h2(q.age < 16 ? 'Jen s rodičem' : 'Pro zkušené') + W0;
    h += Fit.h2('Originál od Wima Hofa') + `<div class="ftduo two">${YT.map(([id, n, s]) => `<button class="ftcard yt" data-act="ftYt" data-id="${id}"><b>${esc(n)}</b><span class="small mut">${esc(s)}</span></button>`).join('')}</div><p class="small mut" style="margin-top:8px">Hraje přímo z jeho kanálu na YouTube a má pevná tři kola. Když chceš vlastní počet kol a nádechů, použij našeho průvodce nahoře.</p>`;
    return h;
  }
  const wimNo = q => (q.lim.includes('tehu') ? 'V těhotenství ne. Zkus Dlouhý výdech.' : q.lim.includes('epi') ? 'S epilepsií ne. Zkus Dlouhý výdech.' : q.lim.includes('srdce') ? 'S nemocným srdcem ne. Zkus Dlouhý výdech.' : '');

  /* ---------- stránka techniky ---------- */
  function open(id) {
    const pid = Fit.who(), q = Fit.P(pid), t = T[id], o = opts(pid, id), wim = id === 'wim', no = wim ? wimNo(q) : '', kid = q.age < 16;
    if (!$('#layer').firstChild) V.ftY = window.scrollY;
    const sg = (k, L, cur) => `<div class="seg" data-o="${k}">${L.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${l}</button>`).join('')}</div>`;
    const st = (k, v, lo, hi, step, u) => `<div class="ftadj" data-st="${k}" data-lo="${lo}" data-hi="${hi}" data-step="${step}"><button class="icon-btn" data-d="-1" aria-label="Míň">−</button><b><span>${v}</span> ${u}</b><button class="icon-btn" data-d="1" aria-label="Víc">+</button></div>`;
    const set = wim ? `<div class="ftf2"><div class="field"><span>Kola</span>${st('kola', o.kola, 1, kid ? 3 : 6, 1, '')}</div><div class="field"><span>Nádechy v kole</span>${st('n', o.n, 10, kid ? 30 : 50, 5, '')}</div></div>
        <div class="field"><span>Tempo</span>${sg('tempo', Object.entries(TEMPO).map(([k, v]) => [k, v[2]]), o.tempo)}</div>
        <div class="field"><span>Zadržení po výdechu</span>${sg('cil', kid ? [[10, '10 s'], [20, '20 s'], [30, '30 s']] : [[0, 'Podle pocitu'], [20, '20 s'], [30, '30 s'], [60, '1 min'], [90, '1:30'], [120, '2 min']], o.cil)}<p class="small mut">${kid ? 'Do šestnácti let jen krátce a s rodičem.' : 'Podle pocitu: klepneš, až se budeš chtít nadechnout. U pevného času se v každém dalším kole přidá 15 vteřin.'}</p></div>`
      : `<div class="field"><span>${t.cyk ? 'Počet kol' : 'Jak dlouho'}</span>${sg('m', (t.min || t.cyk).map(m => [m, t.cyk ? `${m}×` : `${m} min`]), o.m)}</div><div class="field"><span>Délka dechu</span>${sg('k', [[.8, 'Kratší'], [1, 'Normální'], [1.25, 'Delší']], o.k)}</div>`;
    const safe = wim ? `<section class="ftsafe"><h3>${ic('shield')} Než začneš</h3><ul><li>Lež nebo seď na pevném místě. Můžeš omdlít.</li><li><b>Nikdy ve vodě, ve vaně, před potápěním ani za volantem.</b></li><li>Ne v těhotenství, s epilepsií, nemocným srdcem nebo po mrtvici. S vysokým tlakem a Raynaudovou nemocí jen po poradě s lékařem.</li><li>Brnění v prstech je běžné. Při závrati začni normálně dýchat.</li></ul>
        <label class="pzchk"><input type="checkbox" class="ftck"> Ležím nebo sedím v bezpečí a nic z toho se mě netýká</label>${kid ? '<label class="pzchk"><input type="checkbox" class="ftck"> Rodič je u toho se mnou</label>' : ''}${!kid && (q.age >= 65 || q.lim.includes('tlak')) ? '<label class="pzchk"><input type="checkbox" class="ftck"> Mluvil/a jsem o tom s lékařem</label>'.replace('Mluvil/a jsem o tom s lékařem', 'Lékař o tom ví a souhlasí') : ''}</section>` : '';
    Fit.layer(t.n, `<div class="ftpg"><div class="ft3 ftpg3" id="ftOv"></div><h1>${esc(t.n)}</h1><p class="ftlead">${esc(t.p)}</p>${no ? `<p class="note-box ftwarn">${ic('shield')} ${esc(no)}</p>` : `${!wim ? `<div class="ftpat">${segsOf(id, q, o).map(s => `<span class="k-${s[0]}"><b>${Fit.cz(s[1], 1)}</b><small>${esc(s[4] || LBL[s[0]])}</small></span>`).join('')}</div>` : ''}${!wim && noHold(q) && t.seg.some(s => s[0] === 'top') ? '<p class="note-box ftwarn">Kvůli tvým omezením jedeme bez zadržování dechu.</p>' : ''}${set}
        <div class="field"><span>Zvuk na pozadí</span>${sg('bg', BG, o.bg)}</div>${safe}`}</div>`,
      no ? '<button class="btn" data-act="ftDech" data-id="dlouhy">Dlouhý výdech</button>' : `<button class="btn" id="dgo"${wim ? ' disabled' : ''}>${ic('play')} Začít</button>`);
    Fit.mount('#ftOv', 'ov', s => { s.pad = 1.05; s.auto = true; s.setLook(Fit.lookFor(pid)); s.play(FitAnim.A[t.x || (wim ? 'dechvleze' : 'dechsed')], { hot: {} }); s.playing = true; });
    const B = $('#layer .ftpg'), go = $('#dgo'); if (!go) return;
    B.addEventListener('click', e => {
      const s = e.target.closest('[data-o] [data-v]'); if (s) { const k = s.parentNode.dataset.o, v = s.dataset.v; o[k] = /^(tempo|bg)$/.test(k) ? v : +v; $$('[data-v]', s.parentNode).forEach(x => x.setAttribute('aria-pressed', String(x === s))); if (k === 'bg') { Snd.on(v); clearTimeout(open.bt); open.bt = setTimeout(() => { if (!R) Snd.off(); }, 5000); } if (k === 'k') { const p = $('.ftpat', B); if (p) $$('b', p).forEach((b, i) => { b.textContent = Fit.cz(segsOf(id, q, o)[i][1], 1); }); } return; }
      const d = e.target.closest('[data-d]'), z = d && d.closest('[data-st]'); if (z) { const k = z.dataset.st; o[k] = Math.max(+z.dataset.lo, Math.min(+z.dataset.hi, o[k] + +d.dataset.d * +z.dataset.step)); $('b span', z).textContent = o[k]; }
    });
    B.addEventListener('change', () => { if (wim) go.disabled = !$$('.ftck', B).every(c => c.checked); });
    go.onclick = () => { FitSay.unlock(); keepO(pid, id, o); start(pid, id, o); };
  }

  /* ---------- úseky celé jízdy ---------- */
  function build(id, q, o) {
    const L = [], add = (k, s, x) => L.push(Object.assign({ k, s, v: (x && x.v) || V01[k], l: LBL[k] }, x));
    if (id === 'wim') {
      const [a, b] = TEMPO[o.tempo]; add('prep', 7, { l: 'Pohodlně si lehni', say: 'Pohodlně si lehni nebo sedni. Dýchej plně do břicha i hrudníku. Výdech jen pusť, netlač.' });
      for (let r = 1; r <= o.kola; r++) {
        for (let i = 1; i <= o.n; i++) { const last = i === o.n; add('in', last ? a * 1.35 : a, { v: [i === 1 ? 0 : .16, 1], r, i, n: o.n, l: last ? 'Poslední nádech' : 'Nádech', say: last ? 'Poslední nádech, naplno.' : i <= 2 ? 'Nádech' : i === o.n - 5 && o.n > 15 ? 'Ještě pět' : i % 10 === 0 ? String(i) : '' }); if (!last) add('out', b, { v: [1, .16], r, i, n: o.n, l: 'Pusť', say: i <= 2 ? 'a pusť' : '' }); }
        add('out', 3, { r, l: 'Vydechni a zadrž', say: 'Vydechni. A zadrž.' }); add('hold', o.cil ? o.cil + (r - 1) * (q.age < 16 || q.age >= 65 ? 0 : 15) : Infinity, { r, free: 1 });
        add('in', 2.6, { r, l: 'Nádech naplno', say: 'Nádech, naplno. A drž.' }); add('top', 15, { r, l: 'Drž 15 vteřin' }); add('out', 3, { r, l: 'A pusť', say: r < o.kola ? `Pusť. ${r + 1}. kolo.`.replace('2. kolo', 'Druhé kolo').replace('3. kolo', 'Třetí kolo').replace('4. kolo', 'Čtvrté kolo').replace('5. kolo', 'Páté kolo').replace('6. kolo', 'Šesté kolo') : 'A pusť.' });
      }
      add('rest', 25, { v: [0, 0], l: 'Dýchej volně', say: 'Hotovo. Dýchej volně a zůstaň ještě chvíli v klidu.' }); return L;
    }
    const S0 = segsOf(id, q, o), T1 = S0.reduce((a, s) => a + s[1], 0), n = T[id].cyk ? o.m : Math.max(2, Math.round(o.m * 60 / T1)); add('prep', 5, { l: 'Připrav se', say: id === 'nosni' ? 'Palcem zavři pravou nosní dírku.' : id === 'vcelka' ? 'Nádech nosem a při výdechu bzuč.' : 'Povol ramena. Dýchej nosem.' });
    for (let i = 1; i <= n; i++) S0.forEach(s => add(s[0], s[1], { v: vols(s), i, n, l: s[4] || LBL[s[0]], cyc: 1, say: i <= 3 || id === 'nosni' ? s[4] || LBL[s[0]] : '' })); add('rest', 6, { v: [0, 0], l: 'Hotovo', say: 'Hotovo.' }); return L;
  }

  /* ---------- jízda ---------- */
  function start(pid, id, o) {
    const q = Fit.P(pid), p = Fit.prof(pid) || {}; if (R) stopAll(); R = { pid, id, o, L: build(id, q, o), i: -1, el: 0, t: 0, last: performance.now(), pause: false, holds: [], col: p.color || '#2a9d8f', st: [], sum: 0 };
    Fit.layer(T[id].n, `<div class="ftd"><canvas id="dcv" aria-hidden="true"></canvas><div class="ftdt"><p id="dk" class="ftk"></p><h1 id="dl" aria-live="polite"></h1><p id="dn"></p></div><div class="ftdc" id="dc"></div></div>`, '', 'ftdl'); $('#layer .lx-top [data-act]').removeAttribute('data-act'); $('#layer .lx-top .icon-btn').onclick = ask;
    const vb = document.createElement('button'); vb.className = 'icon-btn'; const vs = () => { vb.innerHTML = ic(FitSay.on ? 'speaker' : 'mute'); vb.setAttribute('aria-label', FitSay.on ? 'Vypnout hlas' : 'Zapnout hlas'); }; vs(); vb.onclick = () => { FitSay.on = !FitSay.on; vs(); }; const tb = document.createElement('button'); tb.className = 'icon-btn'; tb.innerHTML = ic('tv'); tb.setAttribute('aria-label', 'Velké zobrazení'); tb.onclick = () => { const l = $('#layer .lx'); l.classList.toggle('tv'); try { if (l.classList.contains('tv')) document.documentElement.requestFullscreen().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* nic */ } }; $('#layer .lx-top').append(vb, tb);
    ctl(); Snd.on(o.bg); lock(); FitSay.beep('gong'); go(0); R.iv = setInterval(tick, 80); addEventListener('keydown', key, true); frame(); $('#dcv').onclick = () => tap(); if (typeof FitTv !== 'undefined') FitTv.follow(true);
  }
  async function lock() { try { if (navigator.wakeLock) R.wl = await navigator.wakeLock.request('screen'); } catch (e) { /* nic */ } }
  const cur = () => R && R.L[R.i];
  function ctl() { const c = $('#dc'), s = cur(); if (!c) return; c.innerHTML = s && s.k === 'hold' ? `<button class="btn ftbig2" id="dh">Nadechnout se</button>` : `<button class="btn ghost" id="dp">${ic(R.pause ? 'play' : 'pause')} ${R.pause ? 'Pokračovat' : 'Pauza'}</button>`; const h = $('#dh'), p = $('#dp'); if (h) h.onclick = tap; if (p) p.onclick = () => { R.pause = !R.pause; R.last = performance.now(); if (R.pause) FitSay.stop(); ctl(); tv(); }; }
  function tap() { const s = cur(); if (s && s.k === 'hold' && R.el > 1.5) endHold(); }
  function endHold() { const s = cur(); s.s = R.el; R.holds.push(Math.round(R.el)); go(R.i + 1); }
  function go(i) {
    if (!R) return; const P0 = R.L[R.i]; if (P0) R.sum += P0.s; R.i = i; R.el = 0; if (i >= R.L.length) { done(); return; } const s = cur(); s.t0 = R.t; s.said = {};
    const k = $('#dk'), l = $('#dl'); if (l) l.textContent = s.l; if (k) k.textContent = R.id === 'wim' ? (s.r ? `${s.r}. kolo z ${R.o.kola}${s.i ? ` · ${s.n} nádechů` : ''}` : '') : s.cyc ? `${s.i}. kolo z ${s.n}` : '';
    if (s.say) FitSay.say(s.say, { rate: .95 }); if (s.k === 'in' || s.k === 'out' || s.k === 'hum') Snd.breath(s.k, s.s); if (s.k === 'top' || s.k === 'bot' || s.k === 'hold') { if (R.id === 'wim') FitSay.beep('gong'); }
    try { if (navigator.vibrate) { if (s.k === 'in') navigator.vibrate(35); else if (s.k === 'out' || s.k === 'hum') navigator.vibrate([18, 60, 18]); else if (s.k === 'hold' || s.k === 'top') navigator.vibrate(12); } } catch (e) { /* nic */ } ctl(); num(); tv();
  }
  function tick() {
    if (!R) return; const n = performance.now(), dt = Math.min(1.2, (n - R.last) / 1000); R.last = n; if (R.pause) return; const s = cur(); if (!s) return; R.el += dt; R.t += dt;
    if (s.k === 'hold') { const e = R.el, L = [[12, 'Uvolni ramena i čelist.'], [30, 'Třicet vteřin.'], [60, 'Minuta.'], [90, 'Minuta a půl.'], [120, 'Dvě minuty.'], [150, 'Dvě a půl minuty.'], [180, 'Tři minuty.']]; for (const [t, w] of L) if (e >= t && !s.said[t] && (s.s === Infinity || s.s - e > 3)) { s.said[t] = 1; FitSay.say(w, { rate: .92, vol: .9 }); } if (s.s !== Infinity && s.s - e <= 5 && !s.said.k && s.s > 12) { s.said.k = 1; FitSay.say('Ještě pět.', { rate: .95 }); } if (e >= 300) { endHold(); return; } }
    if (s.k === 'top' && R.id === 'wim') for (const w of [3, 2, 1]) if (R.el >= s.s - w && !s.said[w]) { s.said[w] = 1; FitSay.say(['', 'jedna', 'dvě', 'tři'][w]); }
    if (R.el >= s.s) { if (s.k === 'hold') endHold(); else { const o = R.el - s.s; R.el = 0; go(R.i + 1); if (R) R.el = o; } return; } num();
  }
  function num() { const s = cur(), e = $('#dn'); if (!s || !e) return; const t = s.k === 'hold' ? Fit.mss(R.el) + (s.s !== Infinity ? ` / ${Fit.mss(s.s)}` : '') : R.id === 'wim' && s.i ? String(s.i) : s.k === 'rest' ? '' : String(Math.max(1, Math.ceil(s.s - R.el - .02))); if (e.textContent !== t) e.textContent = t; }
  function key(e) { if (!R || $('#dlg').firstChild) return; if (e.key === 'Escape') { e.preventDefault(); ask(); } else if (e.key === ' ' || e.key === 'Enter') { const s = cur(); if (s && s.k === 'hold') { e.preventDefault(); tap(); } } }

  /* kreslení trati: všechno v čase, vlak stojí na místě a krajina jede */
  function vol(t) { const L = R.L; let i = R.i, s = L[Math.min(i, L.length - 1)]; if (!s) return 0; let a = s.t0; if (t >= a) { while (i < L.length && t >= a + L[i].s) { a += L[i].s; i++; } if (i >= L.length) return L[L.length - 1].v[1]; s = L[i]; } else { while (i > 0 && t < a) { i--; a -= L[i].s; } s = L[i]; if (t < a) return s.v[0]; } const f = s.s === Infinity ? 0 : Math.max(0, Math.min(1, (t - a) / s.s)), e = (1 - Math.cos(Math.PI * f)) / 2; return s.v[0] + (s.v[1] - s.v[0]) * e; }
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  function frame() {
    if (!R) return; R.raf = requestAnimationFrame(frame); const cv = $('#dcv'); if (!cv || !cv.isConnected) return; const dp = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); R.cs = null; } if (cv.height !== Math.round(H * dp)) cv.height = Math.round(H * dp);
    const C = R.cs || (R.cs = { k: css('--kraft'), k2: css('--srf2'), ink: css('--kraftInk'), bg: css('--bg'), srf: css('--srf'), mut: css('--mut'), f: css('--hd') }), c = cv.getContext('2d'); c.setTransform(dp, 0, 0, dp, 0, 0); c.clearRect(0, 0, W, H);
    const now = R.pause || !cur() ? R.t : R.t + Math.min(.2, (performance.now() - R.last) / 1000), X0 = W * (W > 700 ? .3 : .36), wim = R.id === 'wim', fast = R.fast || (R.fast = Math.min(...R.L.filter(z => /^(in|out|hum)$/.test(z.k)).map(z => z.s / Math.max(.2, Math.abs(z.v[1] - z.v[0]))))), pps = wim ? Math.max(52, W / 7.5) : Math.max(30, W / 13), amp = Math.min(H * .46, fast * pps * .95), bot = Math.min(H * .7, H * .4 + amp * .5 + 20), Y = v => bot - amp * v, y = x => Y(vol(now + (x - X0) / pps)); /* kopec jen tak strmý, aby po něm vlak mohl jet */
    /* země */
    c.beginPath(); c.moveTo(0, H); for (let x = 0; x < W + 5; x += 5) c.lineTo(x, y(x) + 13); c.lineTo(W + 5, H); c.closePath(); c.fillStyle = C.k; c.fill();
    /* pražce a kolej */
    c.strokeStyle = C.ink; c.globalAlpha = .42; c.lineWidth = 4; const gap = 22, of = (now * pps) % gap; c.beginPath(); for (let x = -of; x < W + gap; x += gap) { const s = Math.atan2(y(x + 4) - y(x - 4), 8), yy = y(x) + 6; c.moveTo(x - Math.sin(s) * -1, yy); c.lineTo(x - Math.sin(s) * 9, yy + Math.cos(s) * 9); } c.stroke(); c.globalAlpha = 1;
    c.beginPath(); for (let x = 0; x < W + 4; x += 4) { if (x) c.lineTo(x, y(x) + 5); else c.moveTo(0, y(0) + 5); } c.lineWidth = 4; c.strokeStyle = C.ink; c.lineJoin = 'round'; c.stroke();
    /* popisky úseků, které teprve přijdou */
    if (R.id !== 'wim' || (cur() && !cur().i)) { c.font = `700 ${W > 700 ? 20 : 15}px ${C.f}`; c.fillStyle = C.ink; c.textAlign = 'center'; let a = cur() ? cur().t0 : 0; for (let i = R.i; i < R.L.length && a < now + (W - X0) / pps; i++) { const s = R.L[i], m = s.s === Infinity ? 0 : a + s.s / 2, x = X0 + (m - now) * pps; if (i > R.i && s.s !== Infinity && x < W + 60 && !(R.id === 'wim' && s.i)) { c.globalAlpha = Math.min(1, (x - X0) / 90) * .78; const t = `${s.l.replace(/ (levou|pravou)/, '')} ${s.k !== 'rest' && s.k !== 'prep' ? Fit.cz(s.s, 1) : ''}`.trim(), w = c.measureText(t).width / 2 + 8; c.fillText(t, x, Math.min(H - 12, Math.max(y(x - w), y(x), y(x + w)) + 42)); } a += s.s; if (a === Infinity) break; } c.globalAlpha = 1; }
    /* při zadržení milníky po deseti vteřinách */
    const s = cur(), cw = W > 700 ? 1.7 : 1.3; if (s && (s.k === 'hold' || (R.L[R.i + 1] || {}).k === 'hold')) { const h = s.k === 'hold' ? s : R.L[R.i + 1], a = s.k === 'hold' ? s.t0 : s.t0 + s.s; c.textAlign = 'center'; c.font = `800 ${W > 700 ? 19 : 15}px ${C.f}`; for (let k = 10; k <= Math.min(300, h.s); k += 10) { const x = X0 + (a + k - now) * pps; if (x < -40) continue; if (x > W + 40) break; const yy = bot + 4, t = Fit.mss(k), w = c.measureText(t).width + 16; c.fillStyle = C.ink; c.fillRect(x - 1.6, yy - 62 * cw, 3.2, 62 * cw); c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, yy - 62 * cw - 26, w, 27, 7) : c.rect(x - w / 2, yy - 62 * cw - 26, w, 27); c.fill(); c.fillStyle = C.bg; c.fillText(t, x, yy - 62 * cw - 7); } }
    /* pára při výdechu */ if (s && !R.pause && (s.k === 'out' || s.k === 'hum') && now - (R.lp || 0) > .14) { R.lp = now; R.st.push({ t: now, x: X0 + 22 * cw, y: y(X0 + 22 * cw) - 52 * cw, r: 5 + Math.random() * 4, d: Math.random() - .5 }); } R.st = R.st.filter(p => now - p.t < 2.6); for (const p of R.st) { const g = now - p.t; c.globalAlpha = Math.max(0, .95 * (1 - g / 2.6)); c.fillStyle = C.k2; c.beginPath(); c.arc(p.x - g * pps * .75 + p.d * 8 * g, p.y - g * 22, p.r * cw + g * 9, 0, 7); c.fill(); } c.globalAlpha = 1;
    /* vagón a lokomotiva */
    const car = (x, f) => { const a = Math.atan2(y(x + 14 * cw) - y(x - 14 * cw), 28 * cw); c.save(); c.translate(x, y(x) + 3); c.rotate(a); c.scale(cw, cw); f(); c.restore(); }, wheel = (x, r) => { c.save(); c.translate(x, -r); c.rotate(now * pps / r / cw); c.fillStyle = C.ink; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = C.bg; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-r * .55, 0); c.lineTo(r * .55, 0); c.moveTo(0, -r * .55); c.lineTo(0, r * .55); c.stroke(); c.restore(); }, rr = (x, yy, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, yy, w, h, r) : c.rect(x, yy, w, h); c.fill(); };
    for (const k of [2, 1]) car(X0 - 62 * k * cw, () => { c.fillStyle = R.col; c.globalAlpha = k === 1 ? .86 : .72; rr(-26, -33, 52, 25, 5); c.globalAlpha = 1; c.fillStyle = C.bg; [-19, -5, 9].forEach(x => rr(x, -28, 10, 9, 2)); c.fillStyle = C.ink; rr(-29, -9, 58, 3.5, 1); wheel(-16, 6); wheel(16, 6); });
    car(X0, () => { c.fillStyle = R.col; rr(-27, -42, 22, 34, 4); rr(-9, -30, 38, 22, 7); c.fillStyle = C.ink; rr(-31, -45, 30, 5, 2); rr(17, -45, 9, 16, 2); rr(14, -48, 15, 5, 2); c.beginPath(); c.moveTo(27, -9); c.lineTo(37, 0); c.lineTo(24, 0); c.closePath(); c.fill(); c.fillStyle = C.bg; rr(-22, -36, 12, 11, 2); c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(29, -21, 3.6, 0, 7); c.fill(); c.fillStyle = C.ink; rr(-31, -9, 62, 3.5, 1); wheel(-18, 8); wheel(3, 6); wheel(19, 6); });
  }

  /* ---------- konec ---------- */
  function done() {
    clearInterval(R.iv); Snd.off(); FitSay.beep('gong'); const h = R.holds, mx = Math.max(1, ...h), c = $('#layer .ftd'), s = Math.round(R.t); R.fin = s; if (!c) return; cancelAnimationFrame(R.raf); tv();
    c.innerHTML = `<div class="ftdone"><p class="ftk">${esc(T[R.id].n)}</p><h1>Hotovo</h1>${h.length ? `<p class="mut">Jak dlouho jsi vydržel/a po výdechu:</p>`.replace('Jak dlouho jsi vydržel/a po výdechu:', 'Zadržení po výdechu v jednotlivých kolech:') + `<ul class="fthb">${h.map((x, i) => `<li><span>${i + 1}. kolo</span><i><b style="width:${Math.round(x / mx * 100)}%"></b></i><em>${Fit.mss(x)}</em></li>`).join('')}</ul>` : `<p>${Fit.mins(s)} klidného dechu.</p>`}<p class="small mut">Zůstaň ještě chvíli sedět. Vstávej pomalu.</p><button class="btn ftbig2" id="dfin">${ic('check')} Uložit</button></div>`; $('#dfin').onclick = save;
  }
  function save() { const r = R; if (!r) return; Fit.addLog(r.pid, { n: T[r.id].n, k: 'dech', id2: r.id, s: r.fin || Math.round(r.t), kc: 0, r: r.holds.length ? r.holds : undefined }); stopAll(); Fit.closeLayer(); toast('Uloženo do deníku.'); }
  function ask() { if (!R) { Fit.closeLayer(); return; } if (R.fin) { save(); return; } const was = R.pause; R.pause = true; FitSay.stop(); if (R.t < 45) { stopAll(); Fit.closeLayer(); return; } openDlg(`<h2>Skončit dřív?</h2><p>Co máš hotové, se uloží do deníku.</p><div class="acts"><button class="btn ghost" id="dqN">Dýchat dál</button><button class="btn" id="dqY">Skončit</button></div>`, d => { $('#dqN', d).onclick = () => { closeDlg(); R.pause = was; R.last = performance.now(); }; $('#dqY', d).onclick = () => { closeDlg(); save(); }; }, 'Skončit dřív'); }
  function stopAll() { if (!R) return; clearInterval(R.iv); cancelAnimationFrame(R.raf); removeEventListener('keydown', key, true); Snd.off(); FitSay.stop(); try { if (R.wl) R.wl.release(); if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* nic */ } if (typeof FitTv !== 'undefined') { FitTv.send({ m: 'idle' }); FitTv.follow(false); } R = null; }
  function tv() { if (typeof FitTv === 'undefined' || !FitTv.paired || !R) return; const s = cur(), who = (Fit.prof(R.pid) || {}).name || ''; if (!s) { FitTv.send({ m: 'done', who, wn: T[R.id].n, min: Math.max(1, Math.round(R.t / 60)), kc: 0, look: Fit.lookFor(R.pid) }); return; } const inf = s.s === Infinity; FitTv.send({ m: 'work', x: T[R.id].x || (R.id === 'wim' ? 'dechvleze' : 'dechsed'), look: Fit.lookFor(R.pid), who: '', wn: T[R.id].n, n: s.l, set: 1, se: 1, goal: T[R.id].n, kg: '', cnt: R.id === 'wim' && s.i ? s.i : 0, up: inf ? 1 : 0, sec: inf ? 1 : s.s, left: inf ? 0 : Math.round((s.s - R.el) * 10) / 10, dur: inf ? 1 : s.s, g: 1, ii: (s.i || 1) - 1, nn: s.n || 1, ps: R.pause ? 1 : 0, hr: typeof FitHod !== 'undefined' ? FitHod.bpm() : 0, u: '', dech: 1, kk: R.id === 'wim' && s.r ? `${s.r}. kolo z ${R.o.kola}${s.i ? ` · ${s.n} nádechů` : ''}` : s.cyc ? `${s.i}. kolo z ${s.n}` : T[R.id].n }); }

  /* originál na YouTube: v aplikaci přehrávač z youtube-nocookie.com, v náhledu jen odkaz */
  function yt(id) { const y = YT.find(z => z[0] === id); if (!y) return; const q = Fit.P(Fit.who()), kid = q.age < 16, no = wimNo(q), url = `https://www.youtube.com/watch?v=${id}`; openDlg(`<h2>${esc(y[1])}</h2>${no ? `<p class="note-box ftwarn">${ic('shield')} ${esc(no)}</p>` : `<p class="small mut">Lež nebo seď v bezpečí. Nikdy ve vodě ani za volantem.${kid ? ' Do šestnácti let jen s rodičem.' : ''}</p>${PWA.embedded ? '<p>V téhle ukázce se video nedá přehrát přímo. V aplikaci poběží tady, teď se otevře YouTube.</p>' : `<div class="ftyt"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1" title="${esc(y[1])}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`}`}<div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button>${no ? '' : `<a class="btn" href="${url}" target="_blank" rel="noopener">Otevřít YouTube</a>`}</div>`, null, y[1]); }
  document.addEventListener('visibilitychange', () => { if (R && document.visibilityState === 'visible') lock(); });
  const acts = { ftDech: el => open(el.dataset.id), ftYt: el => yt(el.dataset.id) };
  return { view, open, start, acts, close: ask, T, get on() { return !!R; }, _: { build, get R() { return R; }, vol, tick, go, tap, Snd } };
})();
