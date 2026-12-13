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
  /* zkoušení – otázka bez možností: otázka | vzorová odpověď | body odpovědi oddělené ; (bod ~ kousky slov, podle kterých se pozná v napsané odpovědi, oddělené /) */
  const STOPW = new Set(['ktery', 'ktera', 'ktere', 'kteri', 'jeho', 'jejich', 'nebo', 'jako', 'proti', 'kolem', 'roku', 'jsou', 'byla', 'bylo', 'byli', 'mezi', 'jeste', 'tento', 'tato', 'take', 'jenom', 'pouze', 'velmi']);
  const stemsOf = s => strip(String(s)).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => /^\d+$/.test(w) || (w.length >= 4 && !STOPW.has(w))).map(w => (/^\d+$/.test(w) ? w : w.slice(0, Math.max(3, w.length - 2))));
  function askBank(topic, text) {
    return text.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [q, a, ks] = l.split('|').map(x => x.trim());
      const k = String(ks || '').split(';').map(x => x.trim()).filter(Boolean).map(x => { const [lab, st] = x.split('~').map(y => y.trim()); return st ? { l: lab, s: st.split('/').map(y => strip(y.trim())).filter(Boolean) } : { l: lab, s: stemsOf(lab), all: true }; });
      return { t: topic, q, a, k, big: true };
    });
  }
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
    /* smart: kolo bere nejdřív otázky, které ještě nebyly, pak ty, co naposledy nevyšly – po pár kolech projde celé téma */
    function itemsFor(id, n, smart) {
      const T = TOP[id], out = [], seen = new Set();
      if (T.items) { for (const it of smart ? byNeed(id, shuffle(T.items)) : shuffle(T.items)) { if (out.length >= n) break; out.push(mk(it)); } while (out.length < n) out.push(mk(P(T.items))); return out; }
      if (smart && T.pool) { const L = byNeed(id, shuffle(poolOf(id))); if (L.length >= n) return L.slice(0, n).map(mk); }
      for (let i = 0; out.length < n && i < n * 20; i++) { const it = T.gen(); if (!seen.has(it.k)) { seen.add(it.k); out.push(it); } }
      while (out.length < n) out.push(T.gen());
      return out;
    }

    /* ===================== postup ===================== */
    function cp(pid) { const k = pid + '_' + C.id; if (!S.progress[k]) S.progress[k] = { pid, lang: C.id, topics: {}, tests: [], now: null, updatedAt: 0 }; const g = S.progress[k]; g.topics = g.topics || {}; g.tests = g.tests || []; return g; }
    function tst(g, id) { return g.topics[id] || (g.topics[id] = { n: 0, ok: 0, stars: 0, rec: [], last: 0 }); }
    const pct = t => (t && t.rec && t.rec.length ? Math.round(100 * t.rec.reduce((a, b) => a + b, 0) / t.rec.length) : 0);
    const count = p => roundN(p);

    /* ===================== celé téma: paměť u každé otázky ===================== */
    /* klíč otázky: u vygenerovaných jejich k, jinak z otázky a odpovědi (zamíchané možnosti klíč nemění) */
    const qk = it => { if (it.k != null) return 'g' + it.k; const s = it.q + '|' + it.a; let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
    const dayNo = () => Math.floor(Date.now() / 864e5);
    const BIG = 30, POOL = {};
    /* všechny otázky tématu: banka otázek, nebo u generovaného tématu s konečným seznamem (pool: true) všechny různé otázky */
    function poolOf(id) {
      const T = TOP[id]; if (!T) return null; if (T.items) return T.items;
      if (!T.pool || !T.gen) return null;
      if (!POOL[id]) { const m = new Map(); for (let i = 0, dry = 0; i < 6000 && dry < 600; i++) { const it = T.gen(); if (m.has(it.k)) dry++; else { m.set(it.k, it); dry = 0; } } POOL[id] = [...m.values()]; }
      return POOL[id];
    }
    /* [kolikrát odpovídal, kolikrát za sebou správně bez nápovědy, den] */
    function mem(t, it, ok) { if (!poolOf(it.t)) return; const q = t.q || (t.q = {}), k = qk(it), s = q[k] || [0, 0, 0]; s[0]++; s[1] = ok ? Math.min(9, s[1] + 1) : 0; s[2] = dayNo(); q[k] = s; }
    const qOf = id => { const p = CUR(); return p ? ((cp(p.id).topics[id] || {}).q || {}) : {}; };
    function byNeed(id, L) {
      const q = qOf(id), pr = s => (!s ? 0 : s[1] === 0 ? 1 : 1 + s[1]);
      return L.map((it, i) => { const s = q[qk(it)]; return [it, pr(s), s ? s[2] : 0, i]; }).sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3]).map(x => x[0]);
    }
    /* kolik otázek z tématu umí (naposledy správně a bez nápovědy) */
    function known(id, t) { const L = poolOf(id); if (!L || !t || !t.q) return 0; return L.filter(it => (t.q[qk(it)] || [])[1] > 0).length; }
    const passLeft = (id, t) => { const L = poolOf(id); if (!L || !t || !t.pass || !Array.isArray(t.pass.d)) return 0; const ks = new Set(L.map(qk)), d = t.pass.d.filter(k => ks.has(k)).length; return d && d < L.length ? L.length - d : 0; };
    const otazek = n => plural(n, 'otázka', 'otázky', 'otázek');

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
      if (e.key === 'Enter') { if (e.target && e.target.tagName === 'TEXTAREA' && !(e.ctrlKey || e.metaKey)) return; const b = $('#czBtn'); if (b && !b.disabled) { e.preventDefault(); b.click(); } return; }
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
      if (SE.kind === 'all' && SE.phase !== 'end' && SE.got.size > SE.base) { const left = SE.total - SE.got.size; closeSE(); toast(`Uloženo – v celém tématu ti zbývá ${left} ${otazek(left)}. Příště pokračuješ, kde jsi skončil.`); return; }
      if (SE.kind === 'test' && !SE.done && SE.i > 0) { confirmDlg('Ukončit test?', 'Rozpracovaný test se neuloží.', 'Ukončit', closeSE, 'Pokračovat v testu'); return; }
      closeSE();
    }
    function closeSE() { document.removeEventListener('keydown', keys); SE = null; closeOverlay(); afterSession(); }
    function show() {
      if (SE.kind === 'ask') return showAsk();
      const it = SE.items[SE.i], T = TOP[it.t], test = SE.kind === 'test';
      SE.phase = 'q'; SE.helped = false;
      const all = SE.kind === 'all';
      $('#czBar').style.width = (all ? 100 * SE.got.size / SE.total : 100 * SE.i / SE.items.length) + '%';
      const many = it.o.length > 4 && it.o.every(o => o.length < 16), long = it.q.replace(/\[|\]/g, '').length > 70;
      $('#czBody').innerHTML = `<div class="mwrap"><p class="mtask">${esc(T.t)} · ${all ? `celé téma · umíš ${SE.got.size} z ${SE.total}` : `${SE.i + 1}/${SE.items.length}`}</p><p class="mtask2">${esc(it.task)}</p>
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
      mem(t, it, first);
      /* celé téma: co už v tomhle průchodu umí a co napoprvé nevyšlo */
      if (SE && SE.kind === 'all') {
        const k = qk(it), ps = t.pass || (t.pass = { d: [], m: [], at: Date.now() });
        ps.m = ps.m || []; ps.at = Date.now();
        if (!SE.seen.has(k)) { SE.seen.add(k); if (!first && !ps.m.includes(k)) ps.m.push(k); }
        if (SE.lastOk && !ps.d.includes(k)) ps.d.push(k);
      }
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
      SE.lastOk = ok; if (ok && SE.kind === 'all') SE.got.add(qk(it));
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
        if (SE.kind === 'all') {
          SE.items.splice(Math.min(SE.items.length, SE.i + 4 + Math.floor(Math.random() * 3)), 0, mk(it));
          again = '<p class="small mut">Tahle otázka se ti za chvíli vrátí – celé téma je hotové, až budou správně všechny.</p>';
        } else if (SE.req < 4) {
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
      if (SE.phase === 'ask') return revealAsk(false);
      if (SE.phase === 'fb') { SE.i++; return SE.i >= SE.items.length ? finish() : show(); }
      if (SE.phase === 'end') return closeSE();
    }
    function finish() {
      if (SE.kind === 'all') return finishAll();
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
    /* konec celého tématu: hvězdy podle odpovědí napoprvé, seznam otázek, které napoprvé nevyšly, a kolo jen z nich */
    function finishAll() {
      const p = CUR(), g = cp(p.id), id = SE.topic, t = tst(g, id), L = poolOf(id) || [], ps = t.pass || { d: [], m: [] };
      const mset = new Set(ps.m || []), miss = L.filter(it => mset.has(qk(it))), n = L.length, ok1 = Math.max(0, n - miss.length), acc = n ? ok1 / n : 0;
      const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.4 ? 1 : 0;
      t.stars = Math.max(t.stars || 0, stars); t.all = { at: Date.now(), n, ok: ok1 }; t.pass = null;
      const xp = SE.xp + (stars === 3 ? 5 : 2);
      addXP(p, xp); p.stats = p.stats || {}; p.stats[C.id] = (p.stats[C.id] || 0) + 1; touch(p); g.updatedAt = Date.now(); save();
      SE.phase = 'end'; $('#czBar').style.width = '100%';
      const msg = !miss.length ? 'Všechno napoprvé správně – celé téma umíš!' : acc >= 0.7 ? 'Celé téma máš prošlé. Otázky, které napoprvé nevyšly, si projdi ještě jednou.' : 'Celé téma máš prošlé – a teď už víš, jak je to správně. Projdi si chyby a zkus to za pár dní znovu.';
      $('#czBody').innerHTML = `<div class="mwrap"><div class="done-hero">${mascot(acc >= 0.7 ? 'cheer' : 'happy', 132, 'hop')}</div><h2 style="text-align:center">${esc(TOP[id].t)} – celé téma hotové!</h2>${starsHTML(stars)}<p class="mut" style="text-align:center">${msg}</p>
        <div class="kpis" style="margin-top:14px">${kpi(String(n), otazek(n))}${kpi(`${ok1} z ${n}`, 'napoprvé správně')}${kpi('+' + xp, 'XP')}</div>
        ${miss.length ? `<div class="card" style="margin-top:14px"><h3>Na tohle si dej pozor (${miss.length})</h3><ol class="tres">${miss.map(it => `<li class="bad">${it.img ? `<figure class="qimg sm">${it.img}</figure>` : ''}<div class="czq sm">${qHTML(it, it.a, 'fix')}</div><p class="small">Správně: <b>${esc(it.a)}</b></p><p class="small mut">${it.w}</p></li>`).join('')}</ol></div>` : ''}</div>`;
      foot('', '');
      row('Hotovo', miss.length ? `Procvičit chyby (${miss.length})` : null, () => { closeSE(); openSE({ kind: 'practice', topic: id, title: TOP[id].t + ' – chyby', items: shuffle(miss).map(mk) }); });
      if (stars >= 2) confetti();
      if (typeof Fun !== 'undefined') setTimeout(() => Fun.big('round', stars), 300);
    }
    function finishTest() {
      SE.done = true;
      const p = CUR(), g = cp(p.id), max = SE.items.length, pts = SE.res.filter(r => r && r.ok).length, pc = Math.round(100 * pts / max);
      const grade = pc >= 90 ? 1 : pc >= 75 ? 2 : pc >= 50 ? 3 : pc >= 30 ? 4 : 5, sec = Math.round((Date.now() - SE.t0) / 1000);
      g.tests.push({ at: Date.now(), pts, max, grade, sec, topic: SE.topic || null, ch: SE.ch != null ? SE.ch : undefined }); if (g.tests.length > 30) g.tests.shift();
      SE.items.forEach((it, i) => { const r = SE.res[i], t = tst(g, it.t); t.n++; if (r && r.ok) t.ok++; t.rec.push(r && r.ok ? 1 : 0); if (t.rec.length > 15) t.rec.shift(); mem(t, it, !!(r && r.ok)); });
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

    /* ===================== zkoušení: otázky bez možností, odpověď vlastními slovy ===================== */
    /* otázky, které bez nabídky možností nedávají smysl, se nezkouší */
    const NOASK = /z těchto|z uvedených|kter[ýáéí] z |co z toho|které tvrzení|na obrázku|___/i;
    const capF = x => String(x).charAt(0).toUpperCase() + String(x).slice(1);
    const zkKey = it => 'z' + qk({ q: it.q, a: it.a });
    /* bod učiva → bod odpovědi: poznává se podle jmen a letopočtů (stačí třetina), u pravidel bez nich podle slov */
    function rulePoint(r) {
      const L = String(r).replace(/<[^>]+>/g, '');
      const nm = [...new Set((L.match(/\b\d{3,4}\b|[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ][a-záčďéěíňóřšťúůýž]{3,}/g) || []).map(w => (/^\d/.test(w) ? w : strip(w).slice(0, Math.max(4, w.length - 2)))).filter(w => /^\d/.test(w) || (!STOPW.has(w) && !/^(rok|kol|pod|jeh|byl|kdy|pro|dal|jak|pak|tak|pri|nej|ved|maj|jso|nek|ten|tat|tot|kdo|tez|jen|vsi|sam$)/.test(w.slice(0, 3)))))];
      return { l: L, s: nm.length >= 2 ? nm : [...new Set(stemsOf(L))], nm: nm.length >= 2 };
    }
    /* slova, která jsou skoro v každém bodu (třeba „Slované“ u Slovanů), bod nepoznají – vynechají se */
    function rulePoints(rules) {
      const P0 = rules.map(rulePoint), fq = {};
      P0.forEach(p => p.s.forEach(x => { fq[x] = (fq[x] || 0) + 1; }));
      return P0.map(p => { const keep = p.s.filter(x => /^\d/.test(x) || fq[x] <= Math.max(1, P0.length / 2)); const st = keep.length ? keep : p.s; return { l: p.l, s: st, min: Math.max(1, Math.ceil(st.length * (p.nm ? 0.34 : 0.3))) }; });
    }
    function asksOf(id) {
      const T = TOP[id]; if (!T) return { big: [], small: [] };
      const big = (T.ask || []).map(x => Object.assign({}, x, { t: id, big: true }));
      if (T.items && Array.isArray(T.rules) && T.rules.length >= 2) big.push({ t: id, big: true, gen: true, q: `Řekni, co víš o tématu „${T.t}“.`, a: '', w: '', k: rulePoints(T.rules) });
      const small = (T.items || []).filter(it => !NOASK.test(it.q) && it.a.length <= 90 && stemsOf(it.a).length).map(it => ({ t: id, q: it.q.replace(/\[|\]/g, ''), a: capF(it.a), w: it.w, k: [{ l: capF(it.a), s: stemsOf(it.a), all: true }] }));
      return { big, small };
    }
    const canAsk = id => { const a = asksOf(id); return a.big.length + a.small.length > 0; };
    function zkByNeed(id, L) {
      const p = CUR(), zq = p ? ((cp(p.id).topics[id] || {}).zq || {}) : {}, pr = s => (!s ? 0 : s[1] === 0 ? 1 : 1 + s[1]);
      return L.map((it, i) => { const s = zq[zkKey(it)]; return [it, pr(s), s ? s[2] : 0, i]; }).sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3]).map(x => x[0]);
    }
    /* body odpovědi, které jsou v napsaném textu (podle kousků slov; čísla musí sedět celá) */
    function hitsOf(text, k) {
      const f = ' ' + strip(String(text || '')).replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
      const has = st => (/^\d+$/.test(st) ? f.includes(' ' + st + ' ') : f.includes(st));
      return k.map(p => (p.min ? p.s.filter(has).length >= p.min : p.all ? p.s.length > 0 && p.s.filter(has).length / p.s.length >= 0.6 : p.s.some(has)));
    }
    /* velké otázky tématu všechny (jako u tabule), k nim pár menších – nejdřív ty, které ještě neumí */
    function ask(id, only) {
      const T = TOP[id], p = CUR(); if (!T || !p) return;
      const a = asksOf(id), n = count(p);
      const own = a.big.filter(x => !x.gen), fin = a.big.filter(x => x.gen);
      const items = only ? only.slice() : zkByNeed(id, shuffle(own)).concat(zkByNeed(id, shuffle(a.small)).slice(0, own.length ? 5 : Math.max(3, n - fin.length)), fin);
      if (!items.length) { toast('K tomuhle tématu zatím nejsou otázky na zkoušení.'); return; }
      openSE({ kind: 'ask', topic: id, title: T.t + ' – zkoušení', items });
    }
    function showAsk() {
      const it = SE.items[SE.i], T = TOP[it.t];
      SE.phase = 'ask';
      $('#czBar').style.width = (100 * SE.i / SE.items.length) + '%';
      $('#czBody').innerHTML = `<div class="mwrap"><p class="mtask">${esc(T.t)} · zkoušení · ${SE.i + 1}/${SE.items.length}${it.again ? ' · opakování' : ''}</p><p class="mtask2">${it.big ? 'Odpověz celými větami, jako když tě zkouší u tabule.' : 'Odpověz vlastními slovy.'}</p>
        <div class="czq${it.q.length > 70 ? ' long' : ''}" id="czQ">${esc(it.q)}</div>
        ${it.gen ? '<p class="small mut" style="margin-top:6px">Řekni všechno, co si pamatuješ – kdo, kdy, kde, proč a jak to dopadlo.</p>' : ''}
        <label class="small mut" for="zkIn" style="display:block;margin-top:14px">Tvoje odpověď – napiš ji, nadiktuj (mikrofon na klávesnici), nebo ji řekni nahlas</label>
        <textarea class="inp zkin" id="zkIn" rows="4" spellcheck="true" autocomplete="off"></textarea><div id="zkAns"></div></div>`;
      foot('', '');
      row('Ukázat odpověď', 'Nevím', () => revealAsk(true));
      const ta = $('#zkIn'); if (ta && !matchMedia('(pointer:coarse)').matches) ta.focus();
    }
    function revealAsk(nope) {
      if (!SE || SE.phase !== 'ask') return;
      const it = SE.items[SE.i], ta = $('#zkIn'), txt = nope ? '' : (ta ? ta.value : ''), typed = txt.trim().length >= 3;
      const h = typed ? hitsOf(txt, it.k) : it.k.map(() => false), got = h.filter(Boolean).length, tot = it.k.length;
      const sug = nope ? 0 : typed && tot ? (got / tot >= 0.75 ? 2 : got / tot >= 0.4 ? 1 : 0) : -1;
      SE.phase = 'rate'; if (ta) ta.readOnly = true;
      $('#zkAns').innerHTML = `<div class="card zkans"><h3>${it.gen ? 'Co všechno patří k tématu' : nope ? 'Takhle to je' : 'Vzorová odpověď'}</h3>${it.a ? `<p>${esc(it.a)}</p>` : ''}${it.w ? `<p class="small mut" style="margin-top:6px">${it.w}</p>` : ''}
        ${tot > 1 || it.big ? `<p class="small" style="margin-top:10px"><b>${it.gen ? 'Body učiva – kolik jich zvládneš říct:' : 'V odpovědi by mělo být:'}</b></p><ul class="zkk">${it.k.map((x, j) => `<li class="${typed ? (h[j] ? 'ok' : 'no') : ''}"><span aria-hidden="true">${typed ? (h[j] ? '✓' : '✗') : '•'}</span><span>${esc(x.l)}${typed ? `<span class="sr-only">${h[j] ? ' – máš' : ' – chybí'}</span>` : ''}</span></li>`).join('')}</ul>` : ''}
        <p class="small mut" style="margin-top:8px">${typed ? (tot > 1 ? `Ve tvé odpovědi ${got === 1 ? 'je' : 'jsou'} ${got} z ${tot} bodů. ` : got ? 'Odpověď sedí. ' : 'Tohle ve tvé odpovědi nevidím. ') + 'Jestli jsi to řekl jinými slovy, ohodnoť se sám.' : nope ? 'Přečti si odpověď a zkus ji říct nahlas. Otázka se ti ještě vrátí.' : 'Porovnej, co jsi řekl, se vzorem, a ohodnoť se poctivě.'}</p></div>`;
      foot('', '');
      $('#czRow').innerHTML = `<button class="btn ghost zkr${sug === 0 ? ' sug' : ''}" data-r="0">✗ Neuměl</button><button class="btn ghost zkr${sug === 1 ? ' sug' : ''}" data-r="1">~ Napůl</button><button class="btn zkr${sug === 2 ? ' sug' : ''}" data-r="2">✓ Uměl</button>`;
      $$('#czRow .zkr').forEach(b => { b.onclick = () => rateAsk(+b.dataset.r); });
      if (nope) { const b = $('#czRow .zkr[data-r="0"]'); if (b) b.focus(); }
      const z = $('#zkAns'); if (z && z.scrollIntoView) z.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function rateAsk(r) {
      if (!SE || SE.phase !== 'rate') return;
      const it = SE.items[SE.i], p = CUR(), g = cp(p.id), t = tst(g, it.t), k = zkKey(it), zq = t.zq || (t.zq = {}), s0 = zq[k] || [0, 0, 0];
      zq[k] = [s0[0] + 1, r === 2 ? Math.min(9, s0[1] + 1) : 0, dayNo()]; t.last = Date.now(); g.updatedAt = Date.now(); save();
      if (!it.again) SE.res.push({ r, it });
      SE.xp += r === 2 ? (it.big ? 3 : 2) : r === 1 ? 1 : 0;
      if (r === 2) { SFX.play('ok'); if (typeof Fun !== 'undefined') Fun.ok(); }
      if (r < 2 && !it.again) SE.items.push(Object.assign({}, it, { again: true })); /* co nešlo, přijde ještě jednou na konci */
      SE.i++;
      if (SE.i >= SE.items.length) finishAsk(); else showAsk();
    }
    function finishAsk() {
      const p = CUR(), g = cp(p.id), id = SE.topic, t = tst(g, id), n = SE.res.length, ok = SE.res.filter(x => x.r === 2).length, half = SE.res.filter(x => x.r === 1).length;
      const miss = SE.res.filter(x => x.r < 2).map(x => x.it), acc = n ? (ok + half / 2) / n : 0;
      t.zk = { at: Date.now(), n, ok, half };
      addXP(p, SE.xp + (acc >= 0.9 ? 3 : 0)); p.stats = p.stats || {}; p.stats[C.id] = (p.stats[C.id] || 0) + 1; touch(p); g.updatedAt = Date.now(); save();
      SE.phase = 'end'; $('#czBar').style.width = '100%';
      const grade = acc >= 0.9 ? 1 : acc >= 0.75 ? 2 : acc >= 0.5 ? 3 : acc >= 0.3 ? 4 : 5;
      const msg = acc >= 0.9 ? 'Tohle bys u tabule zvládl.' : acc >= 0.6 ? 'Už to skoro umíš. Projdi si, co chybělo, a zkus zkoušení znovu.' : 'Přečti si učivo a vzorové odpovědi a zkus to znovu – napoprvé to nikdo neumí.';
      $('#czBody').innerHTML = `<div class="mwrap"><div class="tgrade"><div class="grade g${grade}">${grade}</div><div>${mascot(acc >= 0.75 ? 'cheer' : acc >= 0.5 ? 'happy' : 'oops', 84, acc >= 0.75 ? 'hop' : '')}</div></div>
        <h2 style="text-align:center">${esc(TOP[id].t)} – zkoušení</h2><p class="mut" style="text-align:center">${msg}</p>
        <div class="kpis" style="margin-top:14px">${kpi(`${ok} z ${n}`, 'uměl')}${kpi(String(half), 'napůl')}${kpi(String(n - ok - half), 'neuměl')}</div>
        <p class="small mut" style="text-align:center;margin-top:6px">Známka je jen orientační – podle toho, jak ses ohodnotil.</p>
        ${miss.length ? `<div class="card" style="margin-top:14px"><h3>Tohle si zopakuj (${miss.length})</h3><ol class="tres">${miss.map(x => `<li class="bad"><p><b>${esc(x.q)}</b></p><p class="small">${esc(x.a)}</p></li>`).join('')}</ol></div>` : ''}</div>`;
      foot('', '');
      row('Hotovo', miss.length ? `Znovu jen tyhle (${miss.length})` : null, () => { closeSE(); ask(id, miss.map(x => Object.assign({}, x, { again: false }))); });
      if (acc >= 0.75) confetti();
    }

    /* ===================== spouštění ===================== */
    function practice(id) { openSE({ kind: 'practice', topic: id, title: TOP[id].t, items: itemsFor(id, count(CUR()), true) }); }
    /* celé téma: všechny otázky, špatně zodpovězené se vrací, dokud nejsou správně všechny; průchod se ukládá po každé otázce */
    function practiceAll(id, fresh) {
      const T = TOP[id], L = poolOf(id), p = CUR(); if (!T || !p) return;
      if (!L) { openSE({ kind: 'practice', topic: id, title: T.t + ' – velké kolo', items: itemsFor(id, BIG, true) }); return; }
      const t = tst(cp(p.id), id), ks = new Set(L.map(qk));
      let d = !fresh && t.pass && Array.isArray(t.pass.d) ? t.pass.d.filter(k => ks.has(k)) : [];
      if (fresh || !d.length || d.length >= L.length) { t.pass = { d: [], m: [], at: Date.now() }; d = []; }
      const done = new Set(d), rest = L.filter(it => !done.has(qk(it)));
      openSE({ kind: 'all', topic: id, title: T.t + ' – celé téma', items: shuffle(rest).map(mk), total: L.length, base: done.size, got: new Set(done), seen: new Set(t.pass.m || []) });
    }
    function allGo(id) {
      const p = CUR(); if (!p || !TOP[id]) return;
      const left = passLeft(id, (cp(p.id).topics || {})[id]), L = poolOf(id);
      if (!left) { practiceAll(id, true); return; }
      openDlg(`<h2>${esc(TOP[id].t)} – celé téma</h2><p>Rozpracovaný průchod: zbývá ${left} ${otazek(left)} z ${L.length}.</p><div class="acts" style="flex-direction:column;align-items:stretch;gap:8px;margin-top:12px"><button class="btn" id="czAllGo">${ic('next')} Pokračovat – zbývá ${left}</button><button class="btn ghost" id="czAllNew">Začít celé téma znovu</button></div>`, d => { $('#czAllGo', d).onclick = () => { closeDlg(); practiceAll(id); }; $('#czAllNew', d).onclick = () => { closeDlg(); practiceAll(id, true); }; }, TOP[id].t);
    }
    /* tlačítko na celé téma: počet otázek, nebo kolik zbývá */
    function allBtn(id, g, cls) {
      const L = poolOf(id), t = g && g.topics[id], left = passLeft(id, t);
      const c = cls != null ? 'btn' + (cls ? ' ' + cls : '') : 'btn sm';
      return L ? `<button class="${c}" data-act="${A}All" data-id="${id}" title="Všechny otázky tématu – chyby se vrací, dokud nejsou správně všechny">${left ? `Celé téma · zbývá ${left}` : `Celé téma · ${L.length}`}</button>`
        : `<button class="${c}" data-act="${A}All" data-id="${id}">Velké kolo · ${BIG}</button>`;
    }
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
      openDlg(`<h2>${esc(T.t)}</h2>${T.intro ? `<p class="note-box tip" style="margin-top:8px">${T.intro}</p>` : ''}${imgs.length ? `<div class="qimgs${imgs.length > 3 ? ' many' : ''}">${imgs.map(x => `<figure class="qimg">${x}</figure>`).join('')}</div>` : ''}<ul class="mrules">${T.rules.map(r => `<li>${r}</li>`).join('')}</ul><h3 style="margin-top:12px">${C.retrySame ? 'Příklady otázek' : 'Příklady'}</h3><ul class="mrules">${ex.map(it => `<li>${it.img ? `<figure class="qimg sm">${it.img}</figure>` : ''}${qHTML(it, it.a, 'ok')}${/___/.test(it.q) ? '' : ` → <b>${esc(it.a)}</b>`} <span class="mut small">– ${it.w}</span></li>`).join('')}</ul><div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn ghost" id="czHowAll">${poolOf(id) ? `Celé téma · ${poolOf(id).length}` : `Velké kolo · ${BIG}`}</button><button class="btn" id="czHowGo">Procvičit</button></div>`, d => { $('#czHowGo', d).onclick = () => { closeDlg(); practice(id); }; $('#czHowAll', d).onclick = () => { closeDlg(); allGo(id); }; }, T.t);
    }

    /* ===================== obrazovky ===================== */
    const T3 = C.tabs, tabs = [[T3[0], 'book', 'Témata'], [T3[1], 'check', 'Test'], [T3[2], 'chat', L.sheetTab || 'Tahák'], ['family', 'people', 'Rodina'], ['me', 'user', 'Já']];
    const badge = C.badge;
    const nSeg = p => roundSeg(p);
    const heroArt = () => (C.hero ? C.hero() : '');
    const topicCard = (g, id) => {
      const T = TOP[id], t = g.topics[id], Lp = poolOf(id), N = Lp ? Lp.length : 0, kn = Lp ? known(id, t) : 0, pc = Lp ? Math.round(100 * kn / N) : pct(t);
      /* u témat s otázkami: kolik z nich umí (naposledy správně) a kdy prošel celé téma */
      const st = t && t.n ? `${Lp ? `Umíš ${kn} z ${N} ${otazek(N)}` : `Zvládnuto ${pc} %`} · ${starsHTML(t.stars || 0)}` : Lp ? `${N} ${otazek(N)} · zatím nezkoušeno` : 'Zatím nezkoušeno';
      const zk = t && t.zk ? ` · <span title="Zkoušení ${new Date(t.zk.at).toLocaleDateString('cs-CZ')}: uměl ${t.zk.ok} z ${t.zk.n}">🗣️ ${t.zk.ok}/${t.zk.n}</span>` : '';
      const al = t && t.all ? ` · <span title="Celé téma prošel ${new Date(t.all.at).toLocaleDateString('cs-CZ')}, napoprvé správně ${t.all.ok} z ${t.all.n}">✓ celé téma ${new Date(t.all.at).getDate()}. ${new Date(t.all.at).getMonth() + 1}.</span>` : '';
      return `<div class="mtopic"><div class="grow"><b>${esc(T.t)}</b><span class="mut small">${esc(T.d)}</span><div class="mbar" role="img" aria-label="${Lp ? `Umíš ${kn} z ${N} ${otazek(N)}` : `Zvládnuto ${pc} %`}"><i style="width:${pc}%"></i></div><span class="mut small">${st}${al}${zk}</span></div><div class="row wrap mt-acts"><button class="pill" data-act="${A}How" data-id="${id}">${ic('book')} ${esc(L.how)}</button><button class="btn sm ghost" data-act="${A}Go" data-id="${id}">Procvičit</button>${allBtn(id, g)}${canAsk(id) ? `<button class="btn sm ghost" data-act="${A}Ask" data-id="${id}" title="Otázky bez možností – odpovídáš vlastními slovy">🗣️ Zkoušení</button>` : ''}</div></div>`;
    };
    function nowCard(p, g) {
      const now = g.now && TOP[g.now.id] ? g.now : null;
      if (now) return `<div class="card czwhere"><h3>${X.now}${esc(TOP[now.id].t)}</h3>${now.note ? `<p class="small mut">${esc(now.note)}</p>` : ''}<div class="row wrap" style="margin-top:10px"><button class="btn" data-act="${A}Go" data-id="${now.id}">${ic('next')} Procvičit</button>${allBtn(now.id, g, '')}${canAsk(now.id) ? `<button class="btn ghost" data-act="${A}Ask" data-id="${now.id}">🗣️ Zkoušení</button>` : ''}<button class="pill" data-act="${A}How" data-id="${now.id}">${ic('book')} ${esc(L.how)}</button><button class="pill" data-act="${A}Test" data-id="${now.id}">${ic('check')} Test</button><button class="pill" data-act="${A}NowOff">Změnit</button>${typeof Foto !== 'undefined' && !C.noFoto ? Foto.btn(C.id, 'Vyfotit úlohu') : ''}</div></div>`;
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
      [A + 'All']: el => allGo(el.dataset.id),
      [A + 'Ask']: el => ask(el.dataset.id),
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
      findTopics, scoreTopics, TOP, CHS, practice, practiceAll, ask, canAsk, howTo, isOpen: () => !!SE, chapterOf: id => (CHS.find(c => c.topics.includes(id)) || {}).t || '', txt: L, info: C.info || {},
      _: { TOP, itemsFor, findTopics, scoreTopics, whyNot, se: () => SE, all: C.all, gen: C.gen || {}, qk, poolOf, known, passLeft, allGo, asksOf, hitsOf, stemsOf }
    };
  }
  return { P, shuffle, bank, fixed, askBank, strip, hasWord, build };
})();
