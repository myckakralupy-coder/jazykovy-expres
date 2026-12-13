'use strict';
/* ---------- Rodinný expres – test z vlastních poznámek (bez AI, i offline) ----------
   Z poznámek ze sešitu se podle pravidel sestaví otázky s výběrem ze 4 možností:
   - „pojem – vysvětlení“ (pomlčka, dvojtečka, rovná se): co znamená pojem / ke kterému pojmu patří vysvětlení,
   - „1453 – dobytí Konstantinopole“ nebo věta s letopočtem: Kdy…? / doplň rok,
   - věta se jménem nebo názvem (velké písmeno uvnitř věty): doplň, kdo nebo co chybí.
   Špatné možnosti se berou z ostatních poznámek (roky i blízké vymyšlené). U každé otázky je jako vysvětlení původní řádek.
   Čas strávený testem se počítá jako učení (Tm). */
const Pis = (() => {
  const LK = 'jx1:pisnotes';
  const UC = 'A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ', LC = 'a-záčďéěíňóřšťúůýž';
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);
  const YR = /(?<![\d.,])(\d{3,4})(?![\d.,]*\d)/;
  /* řádky a věty: „Mehmed II. dobyl…“ ani „tzv. daň z krve“ se nerozdělí */
  function facts(text) {
    const out = [];
    for (let l of String(text || '').split(/\r?\n+/)) {
      l = clean(l.replace(/^\s*(?:[-•*·–—]|\d{1,2}[.)])\s+/, ''));
      if (l.length < 6) continue;
      const parts = l.split(/(?<=[.!?])\s+(?=[\d„"]|[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ])/);
      const merged = [];
      for (const p of parts) { if (merged.length && /(?:\b[IVX]{1,4}|\b[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]|\btzv|\bnapř|\bstr|\bsv|\bst|\br|\bkr|\bpř|\bstol|\bn\. ?l)\.$/.test(merged[merged.length - 1])) merged[merged.length - 1] += ' ' + p; else merged.push(p); }
      for (const m of merged) if (clean(m).length >= 6) out.push(clean(m));
    }
    return out;
  }
  function pairOf(l) {
    const m = l.match(/^(.{2,60}?)\s+[–—=-]\s+(.{3,})$/) || l.match(/^([^:]{2,60}):\s+(.{3,})$/);
    return m ? [clean(m[1]), clean(m[2]).replace(/[.;]\s*$/, '')] : null;
  }
  const isYear = t => /^\d{3,4}(?:\s*[–-]\s*\d{3,4})?$/.test(t);
  function nearYears(y, pool, n) {
    const Y = +y, out = new Set(pool.filter(x => x !== y));
    const steps = [1, 2, 3, 5, 10, 12, 20, 25, 30, 50, 75, 100];
    for (const s of shuffle(steps)) { if (out.size >= n + 4) break; const a = Y + (Math.random() < .5 ? -s : s); if (a > 0 && a < 2100) out.add(String(a)); }
    return shuffle([...out]).sort((a, b) => Math.abs(+a - Y) - Math.abs(+b - Y)).slice(0, Math.max(n * 2, 6));
  }
  const names = s => {
    const re = new RegExp(`[${UC}][${LC}]+(?:\\s+(?:[IVX]{1,4}\\.|[${UC}][${LC}]+))*`, 'g'), out = []; let m;
    while ((m = re.exec(s))) out.push({ t: m[0].trim(), i: m.index });
    return out;
  };
  const STOP = new Set(['Roku', 'Kdy', 'Proč', 'Jak', 'Kdo', 'Co', 'Ve', 'V', 'Na', 'Po', 'Za', 'Od', 'Do', 'Při', 'Tento', 'Tato', 'Toto', 'Ten', 'Ta', 'To', 'Je', 'Byl', 'Byla', 'Bylo', 'Byli', 'Jeho', 'Její', 'Když', 'Turci']);
  /* sestavení otázek */
  function gen(text, max = 15) {
    const F = facts(text), pairs = [], sents = [];
    for (const l of F) { const p = pairOf(l); if (p) pairs.push({ t: p[0], d: p[1], l }); else sents.push(l); }
    const years = [...new Set(F.map(l => (l.match(YR) || [])[1]).filter(Boolean))];
    const allNames = [...new Set(F.flatMap(l => names(l).filter(n => n.i > 0 && !STOP.has(n.t)).map(n => n.t)))];
    const defs = pairs.filter(p => !isYear(p.t)).map(p => p.d), terms = pairs.filter(p => !isYear(p.t)).map(p => p.t);
    const Q = [], used = new Set();
    const add = (q, a, opts, why, kind) => {
      const o = [...new Set(opts.filter(x => x && fold(x) !== fold(a)))].slice(0, 3);
      if (o.length < 3 || used.has(fold(q))) return; used.add(fold(q));
      Q.push({ q, a, opts: shuffle([a, ...o]), why, kind });
    };
    pairs.forEach((p, n) => {
      if (isYear(p.t)) { add(`Kdy: ${cut(p.d, 140)}?`, p.t, nearYears(p.t, years, 3), p.l, 'rok'); return; }
      const others = pairs.filter(x => x !== p && !isYear(x.t));
      if (n % 2 === 0 && defs.length >= 4) add(`Co platí o: ${p.t}?`, cut(p.d, 120), shuffle(others.map(x => cut(x.d, 120))), p.l, 'pojem');
      else if (terms.length >= 4) add(`Ke kterému pojmu patří: ${cut(p.d, 140)}`, p.t, shuffle(others.map(x => x.t)), p.l, 'pojem');
    });
    for (const l of sents) {
      const y = (l.match(YR) || [])[1];
      if (y) { add(`Doplň rok: ${l.replace(YR, '____')}`, y, nearYears(y, years, 3), l, 'rok'); continue; }
      const ns = names(l).filter(x => x.i > 0 && !STOP.has(x.t)).sort((a, b) => b.t.length - a.t.length);
      if (!ns.length || allNames.length < 4) continue;
      const nm = ns[0].t, end = fold(nm).slice(-1);
      const pool = shuffle(allNames.filter(x => x !== nm && !l.includes(x)));
      const same = pool.filter(x => fold(x).slice(-1) === end), rest = pool.filter(x => fold(x).slice(-1) !== end);
      add(`Doplň: ${l.replace(nm, '____')}`, nm, [...same, ...rest], l, 'jméno');
    }
    const kinds = ['rok', 'pojem', 'jméno'], by = Object.fromEntries(kinds.map(k => [k, shuffle(Q.filter(x => x.kind === k))])), out = [];
    while (out.length < max && kinds.some(k => by[k].length)) for (const k of kinds) if (by[k].length && out.length < max) out.push(by[k].shift());
    return shuffle(out);
  }
  const grade = p => (p >= 0.9 ? 1 : p >= 0.75 ? 2 : p >= 0.5 ? 3 : p >= 0.3 ? 4 : 5);

  /* ---------- test ---------- */
  function run(qs, title, again) {
    if (!qs.length) { toast('Z poznámek se nedají udělat otázky.'); return; }
    let i = 0, ok = 0; const wrong = [];
    if (typeof Tm !== 'undefined') Tm.enter('pis');
    const done = () => { if (typeof Tm !== 'undefined') Tm.leave(); };
    const show = () => {
      const x = qs[i];
      openDlg(`<div class="row" style="align-items:center"><h2 class="grow">📝 ${esc(title)}</h2><span class="small mut">${i + 1} / ${qs.length}</span></div>
        <div class="pisbar"><i style="width:${Math.round(100 * i / qs.length)}%"></i></div>
        <p class="pisq">${esc(x.q)}</p><div class="pisopts">${x.opts.map((o, n) => `<button type="button" class="pisopt" data-n="${n}">${esc(o)}</button>`).join('')}</div>
        <div id="pisFb"></div><div class="acts"><button class="btn ghost" id="pisEnd">Ukončit</button><button class="btn" id="pisNext" hidden>${i + 1 < qs.length ? 'Další' : 'Výsledek'}</button></div>`, d => {
        d.addEventListener('click', e => {
          const b = e.target.closest('.pisopt'); if (!b || d.dataset.ans) return; d.dataset.ans = '1';
          const pick = x.opts[+b.dataset.n], good = pick === x.a; if (good) ok++; else wrong.push(x);
          $$('.pisopt', d).forEach(z => { const v = x.opts[+z.dataset.n]; z.disabled = true; if (v === x.a) z.classList.add('ok'); else if (z === b) z.classList.add('bad'); });
          $('#pisFb', d).innerHTML = `<p class="pisfb ${good ? 'ok' : 'bad'}">${good ? '✓ Správně!' : `✗ Správně je: <b>${esc(x.a)}</b>`}</p><p class="small mut">Z poznámek: ${esc(x.why)}</p>`;
          $('#pisNext', d).hidden = false; $('#pisNext', d).focus();
        });
        $('#pisNext', d).onclick = () => { i++; if (i < qs.length) show(); else end(); };
        $('#pisEnd', d).onclick = () => { done(); closeDlg(); };
      }, 'Test z poznámek');
    };
    const end = () => {
      done();
      const p = ok / qs.length, g = grade(p);
      openDlg(`<h2>📝 ${esc(title)} – výsledek</h2><p class="pisres">${ok} z ${qs.length} <span class="mut">(${Math.round(p * 100)} %)</span></p><p>${g <= 2 ? '🎉' : g === 3 ? '👍' : '💪'} Známka by byla asi <b>${g}</b>.${wrong.length ? ' Zopakuj si chyby – pak to půjde líp.' : ' Všechno správně!'}</p>
        ${wrong.length ? `<ul class="pisw">${wrong.map(x => `<li>${esc(x.why)}</li>`).join('')}</ul>` : ''}
        <div class="acts">${wrong.length ? '<button class="btn ghost" id="pisAg">Zopakovat chyby</button>' : ''}<button class="btn ghost" id="pisNew">Nový test</button><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
        const ag = $('#pisAg', d); if (ag) ag.onclick = () => run(shuffle(wrong).map(x => Object.assign({}, x, { opts: shuffle(x.opts) })), title, true);
        $('#pisNew', d).onclick = () => (again && again.text ? open(again.text, title) : run(shuffle(qs).map(x => Object.assign({}, x, { opts: shuffle(x.opts) })), title));
      }, 'Výsledek testu');
    };
    show();
  }
  function open(text, title) { const qs = gen(text); if (qs.length < 3) { help(text); return; } run(qs, title || 'Test z poznámek', { text }); }
  const EX = '1453 – Turci dobyli Konstantinopol\nsultán – panovník Osmanské říše\njaničáři – elitní pěchota sultána\nRoku 1526 zahynul Ludvík Jagellonský v bitvě u Moháče.';
  function help(text) {
    openDlg(`<h2>📝 Z poznámek se test nedá udělat</h2><p class="small mut" style="margin-top:6px">Aplikace potřebuje aspoň pár faktů, každé na řádku. Funguje nejlíp:</p>
      <ul class="pisw"><li><b>rok – co se stalo</b> (1453 – Turci dobyli Konstantinopol)</li><li><b>pojem – vysvětlení</b> (janičáři – elitní pěchota sultána)</li><li><b>věty se jménem nebo rokem</b> (Roku 1526 zahynul Ludvík Jagellonský u Moháče.)</li></ul>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="pisFix">Upravit poznámky</button></div>`, d => { $('#pisFix', d).onclick = () => dlgPaste(text); }, 'Test z poznámek');
  }
  /* vložit poznámky a hned procvičit (pamatuje si poslední poznámky na tomhle telefonu) */
  function dlgPaste(pre) {
    const last = pre != null ? pre : lsGet(LK) || '';
    openDlg(`<h2>📝 Test z poznámek</h2><p class="small mut" style="margin-top:4px">Vlož zápis ze sešitu (nebo přepiš z učebnice) – každé fakto na řádek. Aplikace z něj udělá test s výběrem odpovědí, bez AI a i bez internetu.</p>
      <textarea class="inp" id="pisT" rows="9" maxlength="6000" placeholder="${esc(EX)}">${esc(last)}</textarea>
      <p class="small mut" id="pisC"></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="pisGo">Udělat test</button></div>`, d => {
      const T = $('#pisT', d), C = $('#pisC', d), cnt = () => { const n = gen(T.value, 40).length; C.textContent = T.value.trim() ? `Z poznámek jde udělat ${n} ${plural(n, 'otázka', 'otázky', 'otázek')}.` : ''; };
      T.addEventListener('input', cnt); cnt();
      $('#pisGo', d).onclick = () => { lsSet(LK, T.value.slice(0, 6000)); open(T.value); };
    }, 'Test z poznámek');
  }
  const acts = { pisOpen: () => dlgPaste() };
  return { gen, open, dlgPaste, acts, _: { facts, pairOf, names, grade } };
})();
