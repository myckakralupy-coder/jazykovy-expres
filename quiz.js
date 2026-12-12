/* Jazykový expres – společný motor pro předměty s otázkami (čeština, dějepis, přírodopis).
   Témata, nápověda, vysvětlení „proč“, tahák, testy se známkou, „Kde jste?“, fotka, animace.
   Každý předmět si jen dodá témata, otázky a texty. Vše funguje offline. */
'use strict';
const QUIZ = (() => {
  const P = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  /* řádek: otázka | možnosti oddělené / | správně | proč | (nápověda)   (___ = místo k doplnění, [slovo] = zvýraznit) */
  function bank(topic, task, text, opt) {
    return text.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [q, opts, a, w, h] = l.split('|').map(x => x.trim());
      const it = { t: topic, task, q, o: opts.split('/').map(x => x.trim()), a, w };
      if (h) it.h = h;
      if (opt && opt.sh) it.sh = true;
      return it;
    });
  }
  /* řádek s pevnými možnostmi: otázka | správně | proč */
  function fixed(topic, task, opts, text) {
    return text.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [q, a, w] = l.split('|').map(x => x.trim());
      return { t: topic, task, q, o: opts, a, w };
    });
  }
  const strip = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  /* klíč začínající „=“ musí být celé slovo (krátká slova jako mě, vz) */
  const hasWord = (t, w) => new RegExp('(^|[^a-z0-9áčďéěíňóřšťúůýž])' + w.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '($|[^a-z0-9áčďéěíňóřšťúůýž])').test(t);

  function build(C) {
    const TOP = C.TOP, CHS = C.CHS, KEYS = C.KEYS, A = C.A, X = C.txt;
    const whyNot = C.whyNot || (() => '');
    const L = Object.assign({ how: 'Jak na to', hintH: 'Jak na to', testH: 'Test', sheetH: 'Tahák', sheetP: 'Pravidla na jednom místě. U každého tématu najdeš příklady a procvičování.', subj: 'Téma' }, X);
    function findTopics(text) {
      const t = text.toLowerCase(), ts = strip(text), sc = {};
      for (const [id, ks] of Object.entries(KEYS)) for (const k of ks) if (k[0] === '=' ? hasWord(t, k.slice(1)) : t.includes(k) || ts.includes(strip(k))) sc[id] = (sc[id] || 0) + k.length;
      for (const [id, T] of Object.entries(TOP)) if (ts.includes(strip(T.t).slice(0, 8))) sc[id] = (sc[id] || 0) + 10;
      return Object.entries(sc).filter(([id]) => TOP[id]).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 4);
    }
    /* skóre témat pro fotku: kolik klíčových slov z tématu text obsahuje */
    function scoreTopics(text) {
      const t = text.toLowerCase(), ts = strip(text), sc = {};
      for (const [id, ks] of Object.entries(KEYS)) for (const k of ks) { const hit = k[0] === '=' ? hasWord(t, k.slice(1)) : t.includes(k) || ts.includes(strip(k)); if (hit) sc[id] = (sc[id] || 0) + Math.min(8, 2 + k.length / 3); }
      return sc;
    }
    const mk = it => (it.sh ? Object.assign({}, it, { o: shuffle(it.o) }) : it);
    function itemsFor(id, n) {
      const T = TOP[id], out = [], seen = new Set();
      if (T.items) { for (const it of shuffle(T.items)) { if (out.length >= n) break; out.push(mk(it)); } while (out.length < n) out.push(mk(P(T.items))); return out; }
      for (let i = 0; out.length < n && i < n * 20; i++) { const it = T.gen(); if (!seen.has(it.k)) { seen.add(it.k); out.push(it); } }
      while (out.length < n) out.push(T.gen());
      return out;
    }

    /* ===================== postup ===================== */
    function cp(pid) { const k = pid + '_' + C.id; if (!S.progress[k]) S.progress[k] = { pid, lang: C.id, topics: {}, tests: [], now: null, updatedAt: 0 }; const g = S.progress[k]; g.topics = g.topics || {}; g.tests = g.tests || []; return g; }
    function tst(g, id) { return g.topics[id] || (g.topics[id] = { n: 0, ok: 0, stars: 0, rec: [], last: 0 }); }
    const pct = t => (t && t.rec && t.rec.length ? Math.round(100 * t.rec.reduce((a, b) => a + b, 0) / t.rec.length) : 0);
    const count = p => roundN(p);

    /* ===================== přehrávač ===================== */
    let SE = null;
    const dot = t => (/[.?!]$/.test(t) ? t : t + '.');
    const qHTML = (it, fill, cls) => { const inw = /[a-záčďéěíňóřšťúůýž]___/i.test(it.q); return it.q.replace(/\[([^\]]+)\]/g, '<b class="hlw">$1</b>').replace('___', `<span class="gap${inw ? ' in' : ''}${cls ? ' ' + cls : ''}">${fill ? esc(fill) : inw ? '?' : '&nbsp;?&nbsp;'}</span>`); };
    function foot(cls, html) { const f = $('#czFoot'); if (!f) return; f.className = 'lx-foot' + (cls ? ' ' + cls : ''); $('#czFb').innerHTML = html; }
    function row(main, ghost, onGhost, mainDisabled) {
      $('#czRow').innerHTML = `${ghost ? `<button class="btn ghost" id="czGhost">${ghost}</button>` : ''}${main ? `<button class="btn" id="czBtn"${mainDisabled ? ' disabled' : ''}>${main}</button>` : ''}`;
      const b = $('#czBtn'); if (b) b.onclick = onMain; if (ghost) $('#czGhost').onclick = onGhost;
    }
    function keys(e) {
      if (!SE || $('#dlg').firstChild) return;
      if (e.key === 'Escape') { e.preventDefault(); quit(); return; }
      if (e.key === 'Enter') { const b = $('#czBtn'); if (b && !b.disabled) { e.preventDefault(); b.click(); } return; }
      if (/^[1-9]$/.test(e.key) && SE.phase === 'q') { const b = $$('#czBody .czo')[+e.key - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
    }
    function openSE(o) {
      if (!o.items.length) return;
      SE = Object.assign({ i: 0, res: [], xp: 0, req: 0, t0: Date.now() }, o);
      overlayShell(o.title, 'cz');
      $('#czClose').onclick = quit;
      document.addEventListener('keydown', keys);
      show();
    }
    function quit() {
      if (!SE) return;
      if (SE.kind === 'test' && !SE.done && SE.i > 0) { confirmDlg('Ukončit test?', 'Rozpracovaný test se neuloží.', 'Ukončit', closeSE, 'Pokračovat v testu'); return; }
      closeSE();
    }
    function closeSE() { document.removeEventListener('keydown', keys); SE = null; closeOverlay(); afterSession(); }
    function show() {
      const it = SE.items[SE.i], T = TOP[it.t], test = SE.kind === 'test';
      SE.phase = 'q'; SE.helped = false;
      $('#czBar').style.width = (100 * SE.i / SE.items.length) + '%';
      const many = it.o.length > 4 && it.o.every(o => o.length < 16), long = it.q.replace(/\[|\]/g, '').length > 70;
      $('#czBody').innerHTML = `<div class="mwrap"><p class="mtask">${esc(T.t)} · ${SE.i + 1}/${SE.items.length}</p><p class="mtask2">${esc(it.task)}</p>
        ${it.img ? `<figure class="qimg">${it.img}</figure>` : ''}<div class="czq${long ? ' long' : ''}" id="czQ">${qHTML(it)}</div>
        <div class="opts czopts${many ? ' many' : ''}">${it.o.map((o, k) => `<button type="button" class="opt czo" data-k="${k}" aria-pressed="false">${k < 9 ? `<kbd>${k + 1}</kbd>` : ''}<span>${esc(o)}</span></button>`).join('')}</div>
        ${test ? '' : `<div class="mtools"><button class="pill" id="czHint">${ic('spark')} Nápověda</button></div>`}</div>`;
      $$('#czBody .czo').forEach(b => { b.onclick = () => pick(+b.dataset.k); });
      if (!test) $('#czHint').onclick = hint;
      foot('', '');
      if (test) row('', SE.i > 0 ? '← Předchozí' : '', SE.i > 0 ? () => { SE.i--; show(); } : null); else row('', 'Nevím', () => pick(-1));
      if (test && SE.res[SE.i]) { const prev = it.o.indexOf(SE.res[SE.i].v); const b = $$('#czBody .czo')[prev]; if (b) b.setAttribute('aria-pressed', 'true'); }
    }
    function hint() {
      const it = SE.items[SE.i], T = TOP[it.t]; SE.helped = true;
      let elim = '';
      /* u vědomostních předmětů nápověda škrtne polovinu špatných možností */
      if (C.elim && it.o.length >= 3) {
        const wrong = shuffle(it.o.map((o, k) => k).filter(k => it.o[k] !== it.a)), cut = wrong.slice(0, Math.max(1, it.o.length - 2));
        $$('#czBody .czo').forEach((b, k) => { if (cut.includes(k)) { b.disabled = true; b.classList.add('elim'); } });
        elim = `<p class="small mut">Škrtl jsem ${cut.length === 1 ? 'jednu špatnou možnost' : cut.length + ' špatné možnosti'}.</p>`;
      }
      foot('hint', `<h3>${ic('spark')} ${L.hintH}</h3><p class="note">${it.h || T.h}</p>${elim}`);
      const hb = $('#czHint'); if (hb) hb.disabled = true;
    }
    function record(it, first) {
      const p = CUR(), g = cp(p.id), t = tst(g, it.t);
      t.n++; if (first) t.ok++; t.rec.push(first ? 1 : 0); if (t.rec.length > 15) t.rec.shift(); t.last = Date.now();
      g.updatedAt = Date.now(); save();
    }
    function pick(k) {
      if (!SE || SE.phase !== 'q') return;
      const it = SE.items[SE.i], val = k >= 0 ? it.o[k] : null, ok = val === it.a;
      if (SE.kind === 'test') {
        SE.res[SE.i] = { v: val, ok };
        $$('#czBody .czo').forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
        setTimeout(() => { if (!SE) return; SE.i++; if (SE.i >= SE.items.length) finishTest(); else show(); }, 220);
        return;
      }
      SE.phase = 'fb';
      const first = ok && !SE.helped;
      record(it, first);
      SE.res.push({ ok, first, t: it.t });
      $$('#czBody .czo').forEach((b, j) => { b.disabled = true; if (it.o[j] === it.a) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
      $('#czQ').innerHTML = qHTML(it, it.a, ok ? 'ok' : 'fix');
      const tools = $('#czBody .mtools'); if (tools) tools.remove();
      if (ok) { SFX.play('ok'); if (typeof Fun !== 'undefined') Fun.ok(); SE.xp += SE.helped ? 1 : 2; foot('ok', `<h3>${mascot('happy', 40)} ${P(['Správně!', 'Výborně!', 'Přesně tak!', 'Paráda!'])}</h3><p class="note"><b>Proč:</b> ${it.w}</p>`); }
      else {
        SFX.play('bad'); if (typeof Fun !== 'undefined') Fun.bad();
        const wn = k >= 0 ? whyNot(it, val) : '';
        let again = '';
        if (SE.req < 4) {
          const T = TOP[it.t];
          /* vědomosti: stejná otázka se vrátí na konci kola, ať si ji zapamatuje */
          const nx = C.retrySame && T.items ? mk(it) : T.gen ? T.gen() : P(T.items.filter(x => x !== it)) || it;
          SE.items.push(nx); SE.req++;
          if (C.retrySame && T.items) again = '<p class="small mut">Tahle otázka se ti ještě vrátí na konci kola.</p>';
        }
        foot('bad', `<h3>${mascot('oops', 40)} ${k >= 0 ? 'Tohle není ono' : 'Takhle to je'}</h3><p class="ans">Správně: <b>${esc(it.a)}</b></p>${wn ? `<p class="note"><b>Proč ne „${esc(val)}“:</b> ${dot(wn)}</p>` : ''}<p class="note"><b>Proč „${esc(it.a)}“:</b> ${it.w}</p>${again}`);
      }
      row(SE.i + 1 < SE.items.length ? 'Pokračovat' : 'Dokončit');
    }
    function onMain() {
      if (!SE) return;
      if (SE.phase === 'fb') { SE.i++; return SE.i >= SE.items.length ? finish() : show(); }
      if (SE.phase === 'end') return closeSE();
    }
    function finish() {
      const p = CUR(), g = cp(p.id), tot = SE.res.length, ok1 = SE.res.filter(r => r.first).length, acc = tot ? ok1 / tot : 0;
      const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.4 ? 1 : 0;
      if (SE.topic) { const t = tst(g, SE.topic); t.stars = Math.max(t.stars || 0, stars); }
      const xp = SE.xp + (stars === 3 ? 3 : 0);
      addXP(p, xp); p.stats = p.stats || {}; p.stats[C.id] = (p.stats[C.id] || 0) + 1; touch(p); g.updatedAt = Date.now(); save();
      SE.phase = 'end'; $('#czBar').style.width = '100%';
      const msg = acc >= 0.9 ? 'Skvělá práce, tohle už umíš.' : acc >= 0.7 ? 'Dobře! Ještě jedno kolo a bude to sedět.' : acc >= 0.4 ? (C.retrySame ? 'Už to začíná sedět – projdi si učivo a zkus další kolo.' : 'Pravidla už znáš – procvič si to ještě jednou.') : (C.retrySame ? 'Nevadí. Přečti si učivo k tématu a zkus to znovu.' : 'Nevadí. Projdi si tahák a zkus to znovu.');
      $('#czBody').innerHTML = `<div class="mwrap"><div class="done-hero">${mascot(acc >= 0.7 ? 'cheer' : acc >= 0.4 ? 'happy' : 'wink', 132, 'hop')}</div><h2 style="text-align:center">${esc(SE.title)} – hotovo!</h2>${starsHTML(stars)}<p class="mut" style="text-align:center">${msg}</p><div class="kpis" style="margin-top:14px">${kpi(`${ok1} z ${tot}`, 'správně napoprvé')}${kpi('+' + xp, 'XP')}</div>${SE.topic && acc < 0.7 ? `<div style="text-align:center;margin-top:14px"><button class="pill" id="czLearn">${ic('book')} ${esc(L.how)}: ${esc(TOP[SE.topic].t)}</button></div>` : ''}</div>`;
      const lb = $('#czLearn'); if (lb) lb.onclick = () => { const t = SE.topic; closeSE(); howTo(t); };
      foot('', ''); row('Hotovo', SE.topic ? 'Další kolo' : null, () => { const t = SE.topic; closeSE(); practice(t); });
      if (stars >= 2) confetti();
      if (typeof Fun !== 'undefined') setTimeout(() => Fun.big('round', stars), 300);
    }
    function finishTest() {
      SE.done = true;
      const p = CUR(), g = cp(p.id), max = SE.items.length, pts = SE.res.filter(r => r && r.ok).length, pc = Math.round(100 * pts / max);
      const grade = pc >= 90 ? 1 : pc >= 75 ? 2 : pc >= 50 ? 3 : pc >= 30 ? 4 : 5, sec = Math.round((Date.now() - SE.t0) / 1000);
      g.tests.push({ at: Date.now(), pts, max, grade, sec, topic: SE.topic || null, ch: SE.ch != null ? SE.ch : undefined }); if (g.tests.length > 30) g.tests.shift();
      SE.items.forEach((it, i) => { const r = SE.res[i], t = tst(g, it.t); t.n++; if (r && r.ok) t.ok++; t.rec.push(r && r.ok ? 1 : 0); if (t.rec.length > 15) t.rec.shift(); });
      addXP(p, pts * 2 + (grade === 1 ? 5 : 0)); touch(p); g.updatedAt = Date.now(); save();
      SE.phase = 'end'; $('#czBar').style.width = '100%';
      $('#czBody').innerHTML = `<div class="mwrap"><div class="tgrade"><div class="grade g${grade}">${grade}</div><div>${mascot(grade <= 2 ? 'cheer' : grade === 3 ? 'happy' : 'oops', 84, grade <= 2 ? 'hop' : '')}</div></div>
        <div class="kpis" style="margin:14px 0">${kpi(`${pts} z ${max}`, 'bodů')}${kpi(pc + ' %', 'úspěšnost')}${kpi(`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 'čas')}</div>
        <ol class="tres">${SE.items.map((it, i) => { const r = SE.res[i] || {}, wn = !r.ok && r.v ? whyNot(it, r.v) : ''; return `<li class="${r.ok ? 'ok' : 'bad'}">${it.img ? `<figure class="qimg sm">${it.img}</figure>` : ''}<div class="czq sm">${qHTML(it, it.a, r.ok ? 'ok' : 'fix')}</div><p class="small">${r.ok ? `✓ správně: <b>${esc(it.a)}</b>` : `Tvoje odpověď: <b>${r.v ? esc(r.v) : '—'}</b> · správně: <b>${esc(it.a)}</b>`}</p>${wn ? `<p class="small"><b>Proč ne „${esc(r.v)}“:</b> ${dot(wn)}</p>` : ''}<p class="small mut"><b>Proč „${esc(it.a)}“:</b> ${it.w}</p></li>`; }).join('')}</ol></div>`;
      const weak = [...new Set(SE.items.filter((it, i) => !(SE.res[i] || {}).ok).map(it => it.t))].filter(id => TOP[id]);
      if (weak.length) {
        $('#czBody .mwrap').insertAdjacentHTML('beforeend', `<div class="card" style="margin-top:14px"><h3>Co si procvičit</h3><p class="small mut">Tady byly chyby – každé téma má ${esc(L.how.toLowerCase())} i procvičování.</p><div class="chips" style="margin-top:8px">${weak.map(id => `<button class="btn sm" data-wk="${id}">${esc(TOP[id].t)}</button>`).join('')}</div></div>`);
        $$('#czBody [data-wk]').forEach(b => { b.onclick = () => { const id = b.dataset.wk; closeSE(); practice(id); }; });
      }
      foot('', ''); row('Hotovo');
      if (grade <= 2) confetti();
      if (typeof Fun !== 'undefined') setTimeout(() => Fun.big('grade', grade), 300);
    }

    /* ===================== spouštění ===================== */
    function practice(id) { openSE({ kind: 'practice', topic: id, title: TOP[id].t, items: itemsFor(id, count(CUR())) }); }
    function spread(ids, n) { const items = [], list = shuffle(ids); for (let i = 0; i < n; i++) items.push(itemsFor(list[i % list.length], 1)[0]); /* ať se v jednom kole neopakuje stejná otázka */ const seen = new Set(); return items.map(it => { if (!seen.has(it.q)) { seen.add(it.q); return it; } for (let k = 0; k < 6; k++) { const x = itemsFor(it.t, 1)[0]; if (!seen.has(x.q)) { seen.add(x.q); return x; } } return it; }); }
    function mix(ids) {
      const n = count(CUR()), list = ids && ids.length ? ids : Object.keys(TOP);
      openSE({ kind: 'mix', title: 'Míchané procvičování', items: shuffle(spread(list, n)) });
    }
    function test(id) {
      const n = Math.max(10, count(CUR()));
      const items = id ? itemsFor(id, n) : spread(Object.keys(TOP).filter(k => !TOP[k].noTest), n);
      openSE({ kind: 'test', topic: id || null, title: id ? 'Test: ' + TOP[id].t : X.testAll, items });
    }
    function testCh(ci) {
      const c = CHS[ci]; if (!c) return;
      const n = Math.max(10, count(CUR()));
      openSE({ kind: 'test', topic: null, ch: ci, title: 'Test: ' + c.t, items: shuffle(spread(c.topics.filter(id => TOP[id]), n)) });
    }
    function howTo(id) {
      const T = TOP[id], ex = itemsFor(id, 3);
      const imgs = T.img ? [].concat(T.img) : [];
      openDlg(`<h2>${esc(T.t)}</h2>${T.intro ? `<p class="note-box tip" style="margin-top:8px">${T.intro}</p>` : ''}${imgs.length ? `<div class="qimgs${imgs.length > 3 ? ' many' : ''}">${imgs.map(x => `<figure class="qimg">${x}</figure>`).join('')}</div>` : ''}<ul class="mrules">${T.rules.map(r => `<li>${r}</li>`).join('')}</ul><h3 style="margin-top:12px">${C.retrySame ? 'Příklady otázek' : 'Příklady'}</h3><ul class="mrules">${ex.map(it => `<li>${it.img ? `<figure class="qimg sm">${it.img}</figure>` : ''}${qHTML(it, it.a, 'ok')}${/___/.test(it.q) ? '' : ` → <b>${esc(it.a)}</b>`} <span class="mut small">– ${it.w}</span></li>`).join('')}</ul><div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="czHowGo">Procvičit</button></div>`, d => { $('#czHowGo', d).onclick = () => { closeDlg(); practice(id); }; }, T.t);
    }

    /* ===================== obrazovky ===================== */
    const T3 = C.tabs, tabs = [[T3[0], 'book', 'Témata'], [T3[1], 'check', 'Test'], [T3[2], 'chat', L.sheetTab || 'Tahák'], ['family', 'people', 'Rodina'], ['me', 'user', 'Já']];
    const badge = C.badge;
    const nSeg = p => roundSeg(p);
    const heroArt = () => (C.hero ? C.hero() : '');
    const topicCard = (g, id) => {
      const T = TOP[id], t = g.topics[id], pc = pct(t);
      return `<div class="mtopic"><div class="grow"><b>${esc(T.t)}</b><span class="mut small">${esc(T.d)}</span><div class="mbar" role="img" aria-label="Zvládnuto ${pc} %"><i style="width:${pc}%"></i></div><span class="mut small">${t && t.n ? `Zvládnuto ${pc} % · ${starsHTML(t.stars || 0)}` : 'Zatím nezkoušeno'}</span></div><div class="row wrap mt-acts"><button class="pill" data-act="${A}How" data-id="${id}">${ic('book')} ${esc(L.how)}</button><button class="btn sm" data-act="${A}Go" data-id="${id}">Procvičit</button></div></div>`;
    };
    function nowCard(p, g) {
      const now = g.now && TOP[g.now.id] ? g.now : null;
      if (now) return `<div class="card czwhere"><h3>${X.now}${esc(TOP[now.id].t)}</h3>${now.note ? `<p class="small mut">${esc(now.note)}</p>` : ''}<div class="row wrap" style="margin-top:10px"><button class="btn" data-act="${A}Go" data-id="${now.id}">${ic('next')} Procvičit</button><button class="pill" data-act="${A}How" data-id="${now.id}">${ic('book')} ${esc(L.how)}</button><button class="pill" data-act="${A}Test" data-id="${now.id}">${ic('check')} Test</button><button class="pill" data-act="${A}NowOff">Změnit</button>${typeof Foto !== 'undefined' && !C.noFoto ? Foto.btn(C.id, 'Vyfotit úlohu') : ''}</div></div>`;
      return `<div class="card czwhere"><h3>${X.whereH}</h3><p class="small mut">${X.whereP}</p>
        <div class="row" style="margin-top:10px;gap:8px"><input class="inp" id="czWhere" placeholder="${X.ph}" autocomplete="off"><button class="btn" data-act="${A}Find">Najít</button></div><div id="czFound"></div>
        ${typeof Foto !== 'undefined' && !C.noFoto ? `<div style="margin-top:10px">${Foto.btn(C.id, X.fotoBtn || 'Vyfotit úlohu ze sešitu – poznám téma')}</div>` : ''}
        <p class="small mut" style="margin-top:10px">Nebo vyber rovnou:</p><div class="chips cztops">${Object.keys(TOP).map(id => `<button class="pill" data-act="${A}Now" data-id="${id}">${esc(TOP[id].t)}</button>`).join('')}</div></div>`;
    }
    function vHome(p) {
      const g = cp(p.id), tx = todayXP(p), goal = p.goal || 20;
      let h = `<section class="today mhero czhero"><div class="today-art">${heroArt()}<span class="sign">${X.sign}</span></div><div class="today-body"><div class="today-top"><div><h2>${X.heroH} – ${esc(p.name)}</h2><p>${X.heroP}</p></div>${ring(Math.min(1, tx / goal), tx, goal)}</div>
        <div class="acts"><button class="btn" data-act="${A}Mix">${ic('spark')} Míchané procvičování</button><button class="btn tr" data-act="tab" data-tab="${T3[1]}">${ic('check')} Test</button></div></div></section>`;
      if (C.homeTop) h += C.homeTop(p);
      h += nowCard(p, g);
      h += `<div style="margin-top:12px">${nSeg(p)}</div>`;
      CHS.forEach(c => { h += `<div class="mch"><h2>${esc(c.t)}</h2><p class="mut small">${esc(c.d)}</p></div><div class="mtopics">${c.topics.filter(id => TOP[id]).map(id => topicCard(g, id)).join('')}${C.chapExtra ? C.chapExtra(c, p) : ''}</div>`; });
      return h;
    }
    function vTest(p) {
      const g = cp(p.id), ts = g.tests.slice().reverse(), now = g.now && TOP[g.now.id] ? g.now.id : null;
      return `<h1 class="ph1">${esc(L.testH)}</h1><div class="card"><p>Otázky bez nápovědy, výsledek se ukáže až na konci – se známkou a vysvětlením u každé odpovědi. Během testu se můžeš vracet zpět.</p>${nSeg(p)}
        <div class="row wrap" style="margin-top:12px">${now ? `<button class="btn" data-act="${A}Test" data-id="${now}">${ic('check')} Test: ${esc(TOP[now].t)}</button>` : ''}<button class="btn${now ? ' ghost' : ''}" data-act="${A}Test">${ic('check')} Test ze všeho</button></div>
        <h3 style="margin-top:16px">Test z celé kapitoly</h3><div class="chips tchs" style="margin-top:8px">${CHS.map((c, i) => `<button class="pill" data-act="${A}TestCh" data-ch="${i}">${ic('check')} ${esc(c.t)}</button>`).join('')}</div>
        <p class="small mut" style="margin-top:10px">Test z jednoho tématu spustíš i u tématu na stránce Témata.</p></div>
        <h2 style="margin-top:20px">Moje testy</h2>${ts.length ? `<div class="thist">${ts.map(t => `<div class="trow"><span class="grade sm g${t.grade}">${t.grade}</span><span class="grow"><b>${t.pts} z ${t.max} bodů${t.topic && TOP[t.topic] ? ' · ' + esc(TOP[t.topic].t) : t.ch != null && CHS[t.ch] ? ' · ' + esc(CHS[t.ch].t) : ''}</b><span class="mut small">${esc(ago(t.at))}</span></span></div>`).join('')}</div>` : '<p class="mut">Zatím žádný test.</p>'}`;
    }
    function vSheet() {
      return `<h1 class="ph1">${esc(L.sheetH)}</h1><p class="mut">${L.sheetP}</p>${C.sheetTop ? C.sheetTop() : ''}<div class="sheet">${CHS.map(c => c.topics.filter(id => TOP[id]).map(id => `<section class="card"><h3>${esc(TOP[id].t)}</h3>${TOP[id].img ? `<div class="qimgs sm">${[].concat(TOP[id].img).map(x => `<figure class="qimg">${x}</figure>`).join('')}</div>` : ''}<ul class="mrules">${TOP[id].rules.map(r => `<li>${r}</li>`).join('')}</ul><button class="pill" data-act="${A}Go" data-id="${id}">${ic('next')} Procvičit</button></section>`).join('')).join('')}</div>`;
    }
    function setNow(id, note) { const p = CUR(), g = cp(p.id); g.now = id ? { id, note: note || '', at: Date.now() } : null; g.updatedAt = Date.now(); save(); renderTab(); }
    const acts = {
      [A + 'Go']: el => practice(el.dataset.id),
      [A + 'How']: el => howTo(el.dataset.id),
      [A + 'Mix']: () => mix(),
      [A + 'Test']: el => test(el.dataset.id || null),
      [A + 'TestCh']: el => testCh(+el.dataset.ch),
      [A + 'Now']: el => setNow(el.dataset.id, ($('#czWhere') || {}).value || ''),
      [A + 'NowOff']: () => setNow(null),
      [A + 'Find']: () => {
        const v = ($('#czWhere') || {}).value || '', ids = findTopics(v), box = $('#czFound'); if (!box) return;
        box.innerHTML = !v.trim() ? `<p class="small mut">${X.empty}</p>` : ids.length ? `<p class="small" style="margin-top:8px">${X.found}</p><div class="chips">${ids.map(id => `<button class="btn sm" data-act="${A}Now" data-id="${id}">${esc(TOP[id].t)}</button>`).join('')}</div>` : `<p class="small mut" style="margin-top:8px">Tohle jsem nepoznal${/\d/.test(v) ? ' – čísla stránek neznám' : ''}. Vyber téma ze seznamu níže.</p>`;
      }
    };
    function summary(p) {
      const g = S.progress[p.id + '_' + C.id], ids = Object.keys(TOP);
      if (!g || !g.topics) return { started: false, pct: 0, done: 0, total: ids.length, now: null, test: null };
      const done = ids.filter(id => (g.topics[id] || {}).stars >= 2).length, lt = (g.tests || [])[(g.tests || []).length - 1];
      return { started: Object.keys(g.topics).length > 0, pct: Math.round(100 * done / ids.length), done, total: ids.length, now: g.now && TOP[g.now.id] ? TOP[g.now.id].t : null, test: lt ? lt.grade : null };
    }
    return {
      tabs, badge, acts, summary, views: { [T3[0]]: vHome, [T3[1]]: vTest, [T3[2]]: vSheet }, isTab: t => T3.includes(t), id: C.id,
      findTopics, scoreTopics, TOP, CHS, practice, howTo, isOpen: () => !!SE, chapterOf: id => (CHS.find(c => c.topics.includes(id)) || {}).t || '', txt: L, info: C.info || {},
      _: { TOP, itemsFor, findTopics, scoreTopics, whyNot, se: () => SE, all: C.all, gen: C.gen || {} }
    };
  }
  return { P, shuffle, bank, fixed, strip, hasWord, build };
})();
