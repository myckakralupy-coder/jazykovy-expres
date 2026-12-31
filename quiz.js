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

  /* ---------- naučit se: rozbor učiva na zastávky a klíčové pojmy (letopočty, jména, vzácná slova) ---------- */
  const UPC = 'A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ', LOC = 'a-záčďéěíňóřšťúůýž';
  const reNameS = `[${UPC}][${LOC}]+(?:[ ](?:[${UPC}][${LOC}]+|[IVX]+\\.))*`, reLo = new RegExp(`^[${LOC}]`);
  const L_ADJ = /(ý|á|é|í|ých|ým|ými|ou|ího|ímu|ém|ím|ích|ého|ému)$/, L_ADJ1 = /(ý|á|é|ých|ým|ými|ího|ímu|ém|ého|ému)$/, L_VERB = /(li|ly|la|lo|ti|at|et|it|ají|ejí|ují|uje|íme|áme|ete|íte|oval|ovat)$/;
  const L_NOGAP = /^(buh|boha|bohu|bohem|bozi|boziho|pan|pana|panu)$/, L_PREP = new Set(['v', 've', 'na', 'u', 'do', 'z', 'ze', 'k', 'ke', 'po', 'při', 'pod', 'nad', 'před', 'za', 'od']);
  const startOfSent = before => !before || /[.!?:–(„]$/.test(before);
  /* učivo tématu po zastávkách: krátká pravidla se spojí, dlouhá zůstanou samostatně */
  function stations(rules) {
    const R = (rules || []).map(String).filter(Boolean), out = [], len = a => a.reduce((s, r) => s + r.length, 0);
    let cur = [];
    R.forEach(r => { if (cur.length && (len(cur) >= 110 || len(cur) + r.length > 240)) { out.push(cur); cur = []; } cur.push(r); });
    if (cur.length) { if (out.length && len(cur) < 60 && len(out[out.length - 1]) + len(cur) <= 300) out[out.length - 1].push(...cur); else out.push(cur); }
    return out.map(rs => ({ rs, txt: rs.join(' ') }));
  }
  /* víceslovné jméno jen jako přídavné jméno + jméno (Dolní Rakousko, Karel Veliký) nebo s římským číslem (Karel IV.) */
  function splitName(w) {
    const ps = w.split(' '), out = []; let cur = ps[0];
    for (let i = 1; i < ps.length; i++) { const x = ps[i]; if (!/[IVX]+\.$/.test(cur) && (/^[IVX]+\.$/.test(x) || L_ADJ.test(cur.split(' ').pop()) || L_ADJ.test(x))) cur += ' ' + x; else { out.push(cur); cur = x; } }
    out.push(cur); return out;
  }
  /* slova psaná velkým písmenem uprostřed věty (jména) a jak často se slova v učivu předmětu objevují */
  function capsOf(texts) { const s = new Set(), re = new RegExp(reNameS, 'g'); texts.forEach(t => { re.lastIndex = 0; let m; while ((m = re.exec(t))) if (!startOfSent(t.slice(0, m.index).replace(/\s+$/, ''))) s.add(strip(m[0].split(' ')[0]).slice(0, 5)); }); return s; }
  function freqOf(texts) { const f = {}; texts.forEach(t => (t.match(new RegExp(`[${UPC}${LOC}]{3,}`, 'g')) || []).forEach(w => { const k = strip(w); f[k] = (f[k] || 0) + 1; })); return f; }
  function termsOf(txt, caps, freq) {
    const out = [], seen = new Set();
    const paren = i => txt.lastIndexOf('(', i) > txt.lastIndexOf(')', i);
    const prepAt = i => { const m = /([a-záčďéěíňóřšťúůýž]+)\s+$/i.exec(txt.slice(Math.max(0, i - 12), i)); return m && L_PREP.has(m[1].toLowerCase()) ? m[1].toLowerCase() : ''; };
    const add = (w, kind, i) => { const k = w.toLowerCase(); if (seen.has(k) || i < 0) return; seen.add(k); out.push({ w, kind, i, par: paren(i), pre: kind === 'name' ? prepAt(i) : '' }); };
    let m;
    const reNum = new RegExp(`(^|[^\\d.,])(\\d{1,4})(\\.(?= ?[${LOC}]))?(?![\\d,])`, 'g');
    while ((m = reNum.exec(txt))) { const i = m.index + m[1].length; if (m[3]) add(m[2] + '.', 'ord', i); else add(m[2], +m[2] >= 100 ? 'year' : 'num', i); }
    const reN = new RegExp(reNameS, 'g');
    while ((m = reN.exec(txt))) {
      const start = startOfSent(txt.slice(0, m.index).replace(/\s+$/, ''));
      let off = 0;
      splitName(m[0]).forEach((w, j) => {
        const i = m.index + m[0].indexOf(w, off); off = i - m.index + w.length;
        if (j === 0 && start && !caps.has(strip(w.split(' ')[0]).slice(0, 5))) return; /* první slovo věty jen, když je jinde jménem */
        if (!w.includes(' ') && L_ADJ1.test(w)) return;
        if (w.length >= 3 && !L_NOGAP.test(strip(w))) add(w, 'name', i);
      });
    }
    const reW = new RegExp(`[${UPC}${LOC}]+`, 'g');
    while ((m = reW.exec(txt))) { const w = m[0], k = strip(w); if (w.length >= 5 && reLo.test(w) && !STOPW.has(k) && !L_VERB.test(w) && (freq[k] || 0) <= 2) add(w, 'word', m.index); }
    return out;
  }
  /* letopočet z odpovědi: přesný rok, nebo staletí (začátek, konec) */
  function yearOf(a) {
    const s = String(a);
    if (/př\. ?n\. ?l\.|před (naším|Kristem)/i.test(s)) return null;
    let m = /(?:^|[^\d])(\d{3,4})(?!\d)/.exec(s);
    if (m && !/stolet/.test(s.slice(0, m.index + 7))) { const y = +m[1]; return { y, lo: y, hi: y }; }
    m = /(\d{1,2})\.\s*stolet/.exec(s);
    if (m) { const c = +m[1], lo = (c - 1) * 100 + 1, hi = c * 100, pre = s.slice(0, m.index); if (/začát|počát/.test(pre)) return { y: lo + 15, lo, hi: lo + 33 }; if (/konc/.test(pre)) return { y: hi - 15, lo: hi - 33, hi }; return { y: lo + 50, lo, hi }; }
    return null;
  }
  const reKdy = /^(?:kdy(?: zhruba| přibližně| asi| přesně)?|ve? (?:kterém|jakém) (?:roce|století)|kterého roku|ve kterých letech)\s+(.+?)\?$/i;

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
      if (SE.kind === 'learn' && SE.phase !== 'end') {
        const p = CUR(), s = SE.cs; if (p && SE.xp) { addXP(p, SE.xp); touch(p); save(); }
        closeSE(); if (s > 0) toast(`Uloženo – příště pokračuješ od zastávky ${s + 1}.`); return;
      }
      closeSE();
    }
    function closeSE() { if (SE && SE.tmr) clearInterval(SE.tmr); document.removeEventListener('keydown', keys); SE = null; closeOverlay(); afterSession(); }
    function show() {
      if (SE.kind === 'learn') return showLearn();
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
      $('#czBody').innerHTML = `<div class="mwrap"><div class="done-hero">${mascot(acc >= 0.7 ? 'cheer' : acc >= 0.4 ? 'happy' : 'wink', 132, 'hop')}</div><h2 style="text-align:center">${esc(SE.title)} – hotovo!</h2>${starsHTML(stars)}<p class="mut" style="text-align:center">${msg}</p><div class="kpis" style="margin-top:14px">${kpi(`${ok1} z ${tot}`, 'správně napoprvé')}${kpi('+' + xp, 'XP')}</div>${SE.topic && acc < 0.7 ? `<div style="text-align:center;margin-top:14px"><button class="pill" id="czLearn">📖 Naučit se: ${esc(TOP[SE.topic].t)}</button></div>` : ''}</div>`;
      const lb = $('#czLearn'); if (lb) lb.onclick = () => { const t = SE.topic; closeSE(); if ((TOP[t].rules || []).length) learn(t); else howTo(t); };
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

    /* ===================== naučit se: výprava po tématu ===================== */
    /* Učivo po kouscích (zastávkách): přečíst → hned si vybavit (doplnit vynechaný pojem, otázka) → po třech zastávkách hra
       (spoj dvojice na čas), na konci časová osa, opakování toho, co nevyšlo, a plán do písemky. Vybavování učí víc než čtení. */
    let LEX = null;
    function lex() {
      if (LEX) return LEX;
      const texts = Object.values(TOP).flatMap(T => T.rules || []), caps = capsOf(texts), freq = freqOf(texts), pool = [];
      Object.values(TOP).forEach(T => stations(T.rules).forEach(s => termsOf(s.txt, caps, freq).forEach(t => pool.push(t))));
      return (LEX = { caps, freq, pool });
    }
    function lStations(id) { const X0 = lex(); return stations(TOP[id].rules).map(s => Object.assign(s, { terms: termsOf(s.txt, X0.caps, X0.freq) })); }
    const end2 = w => strip(w).slice(-2), stemW = w => strip(w).slice(0, Math.max(3, w.length - 2));
    /* stejný pojem v jiném tvaru (Karel IV. / Karla IV., Morava / Moravě) se jako záměna nenabízí */
    const st4 = w => { const r = /\s([IVX]+)\.$/.exec(w); return r ? strip(w).slice(0, 3) + r[1] : strip(w).slice(0, 4); };
    const KW = { year: 3, ord: 2.6, name: 2, num: 1.6, word: 0.8 };
    /* který pojem vynechat: druh pojmu, jak moc patří jen k téhle zastávce, a hlavně jestli k němu jsou dobré záměny
       (letopočty z tématu, jména po stejné předložce = stejný pád, slova se stejnou koncovkou) */
    function lGap(st, sts, title, used, avoid, ansTx) {
      const inSt = w => sts.filter(s => strip(s.txt).includes(stemW(w))).length, tt = strip(title), pool = lex().pool;
      const sc = t => KW[t.kind] + (inSt(t.w) <= 1 ? 2 : inSt(t.w) === 2 ? 1 : 0) - (t.par ? 3 : 0) - (tt.includes(stemW(t.w)) ? 3 : 0);
      const optsFor = pick => {
        const isN = /^(year|num|ord)$/.test(pick.kind), stx = strip(st.txt);
        const ok = t => t.kind === pick.kind && st4(t.w) !== st4(pick.w) && !stx.includes(stemW(t.w));
        const mine = sts.flatMap(s => s.terms).filter(ok), other = pool.filter(ok);
        const e3 = t => strip(t.w).slice(-3) === strip(pick.w).slice(-3);
        const near = t => (isN ? Math.abs(parseInt(t.w, 10) - parseInt(pick.w, 10)) <= (pick.kind === 'year' ? 300 : 10) : pick.kind === 'name' ? (pick.pre ? t.pre === pick.pre : !t.pre && e3(t)) : e3(t));
        const near2 = t => pick.kind === 'name' && !pick.pre && !t.pre && end2(t.w) === end2(pick.w);
        const half = t => pick.pre ? !!t.pre : !t.pre;
        const tiers = isN ? [[mine.filter(near), 2], [other.filter(near), 1], [mine, 0.5]] : pick.kind === 'word' ? [[mine.filter(near), 2], [other.filter(near), 1.2]] : [[mine.filter(near), 2], [other.filter(near), 1.5], [mine.filter(near2), 1], [other.filter(near2), 0.7], [mine.filter(half), 0.5], [other.filter(half), 0.2]];
        const o = [], q = [];
        for (const [L0, v] of tiers) for (const t of shuffle(L0)) if (o.length < 3 && !o.some(x => st4(x) === st4(t.w))) { o.push(t.w); q.push(v); }
        if (o.length < 3 && isN) { const n = parseInt(pick.w, 10), d = pick.kind === 'year' ? [8, -12, 25, -30, 50] : pick.kind === 'ord' ? [1, -1, 2, -2] : [1, -1, 2, 3, -2]; for (const x of shuffle(d)) { const v = String(n + x) + (pick.kind === 'ord' ? '.' : ''); if (n + x > 0 && o.length < 3 && !o.includes(v) && v !== pick.w) { o.push(v); q.push(1); } } }
        return { o, q: q.reduce((a, b) => a + b, 0) };
      };
      const run = av => {
        const sc2 = t => sc(t) - (av && av.includes(stemW(t.w)) ? 1.5 : 0);
        /* obyčejné slovo jen tehdy, když je to pojem, na který se ptají otázky tématu */
        const cands = st.terms.filter(t => !used.has(t.w.toLowerCase()) && (t.kind !== 'word' || (ansTx && ansTx.includes(stemW(t.w))))).map(t => [t, sc2(t)]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 6);
        return cands.map(([t, s0]) => { const r = optsFor(t); return { t, o: r.o, q: r.o.length < 2 || r.q < 1.6 ? -9 : s0 + 0.6 * r.q }; }).filter(x => x.q > 0).sort((a, b) => b.q - a.q);
      };
      /* nejdřív něco jiného než otázka zastávky; když zbude jen obyčejné slovo, radši stejný fakt jinak */
      let scored = run(avoid ? strip(avoid) : '');
      if (avoid && !scored.some(x => x.t.kind !== 'word')) { const s2 = run(''); if (s2.some(x => x.t.kind !== 'word')) scored = s2; }
      if (!scored.length) return null;
      /* obyčejné slovo jen tam, kde není letopočet ani jméno (přírodopis, čeština) */
      const best = scored.some(x => x.t.kind !== 'word') ? scored.filter(x => x.t.kind !== 'word') : scored;
      const pick = P(best.filter(x => x.q >= best[0].q - 0.6));
      return { term: pick.t, o: shuffle([pick.t.w, ...pick.o]) };
    }
    /* otázka k zastávce: z banky ta, která s textem zastávky sdílí nejvíc slov a letopočtů */
    function lScore(st, it) { const a = new Set(stemsOf(st.txt)); let s = 0; stemsOf(it.q + ' ' + it.a).forEach(x => { if (a.has(x)) s += /^\d/.test(x) ? 3 : 1; }); return s; }
    function lQuestion(id, st, used) {
      const T = TOP[id];
      if (T.items) { const c = shuffle(T.items.filter(it => !used.has(it))).map(it => [it, lScore(st, it)]).sort((a, b) => b[1] - a[1]); if (!c.length) return null; used.add(c[0][0]); return mk(c[0][0]); }
      if (T.gen) { for (let i = 0; i < 12; i++) { const it = T.gen(); if (!used.has(it.k)) { used.add(it.k); return it; } } return T.gen(); }
      return null;
    }
    /* dvojice do hry: krátká otázka ↔ krátká odpověď, nejdřív ty, které ještě nebyly, a k probraným zastávkám */
    const pairable = it => { const q = it.q.replace(/\[|\]/g, ''); return !NOASK.test(q) && !/___/.test(it.q) && !it.img && q.length <= 85 && String(it.a).length <= 42; };
    function lPairs(id, sts, used, n) {
      const T = TOP[id]; if (!T.items) return null;
      const L0 = T.items.filter(pairable); if (L0.length < 3) return null;
      const rel = it => sts.some(s => lScore(s, it) > 0);
      const out = [], A = new Set(), Q = new Set();
      for (const it of shuffle(L0).map(it => [it, (used.has(it) ? 0 : 2) + (rel(it) ? 1 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0])) {
        const a = strip(it.a), q = strip(it.q); if (A.has(a) || Q.has(q)) continue;
        A.add(a); Q.add(q); out.push({ q: it.q.replace(/\[|\]/g, ''), a: it.a, it }); if (out.length >= n) break;
      }
      if (out.length < 3) return null;
      out.forEach(x => used.add(x.it));
      return out;
    }
    /* události na časovou osu: z otázek „Kdy…? / Ve kterém roce…?“ a z letopočtů předmětu (dějepis);
       jeden rok jen jednou, staletí jen tehdy, když se nepřekrývá s ničím jiným */
    function lEvents(id) {
      const T = TOP[id], ev = [];
      (T.items || []).forEach(it => { const m = reKdy.exec(it.q.replace(/\[|\]/g, '').trim()), y = m && yearOf(it.a); if (y) ev.push(Object.assign({ t: capF(m[1]), lab: capF(it.a) }, y)); });
      if (C.events) (C.events(id) || []).forEach(e => ev.push({ t: capF(e.t), lab: e.lab || String(e.y), y: e.y, lo: e.y, hi: e.y, pri: 1 }));
      const out = [];
      ev.sort((a, b) => (a.hi - a.lo) - (b.hi - b.lo) || (b.pri || 0) - (a.pri || 0)).forEach(e => { if (!out.some(o => o.y === e.y || (e.lo <= o.hi && o.lo <= e.hi) || strip(o.t) === strip(e.t))) out.push(e); });
      return out.sort((a, b) => a.y - b.y);
    }
    function learn(id) {
      const p = CUR(), T = TOP[id]; if (!p || !T || !(T.rules || []).length) return;
      const t = (cp(p.id).topics || {})[id], n = stations(T.rules).length, lp = t && t.lp;
      if (lp && lp.s > 0 && lp.s < n) {
        openDlg(`<h2>${esc(T.t)} – naučit se</h2><p>Minule jsi skončil na zastávce ${lp.s + 1} z ${n}.</p><div class="acts" style="flex-direction:column;align-items:stretch;gap:8px;margin-top:12px"><button class="btn" id="lnGo">${ic('next')} Pokračovat od zastávky ${lp.s + 1}</button><button class="btn ghost" id="lnNew">Začít od začátku</button></div>`, d => { $('#lnGo', d).onclick = () => { closeDlg(); learnGo(id, lp.s); }; $('#lnNew', d).onclick = () => { closeDlg(); learnGo(id, 0); }; }, T.t);
        return;
      }
      learnGo(id, 0);
    }
    function learnGo(id, from) {
      const T = TOP[id], sts = lStations(id), used = new Set(), gUsed = new Set(), steps = [], ansTx = strip((T.items || []).map(it => it.a).join(' '));
      /* zvýraznit jména, letopočty a slova, na která se ptají otázky tématu */
      sts.forEach(s => s.terms.forEach(t => { t.key = t.kind !== 'word' || (!!ansTx && ansTx.includes(stemW(t.w))); }));
      if (!from) steps.push({ k: 'intro' });
      sts.forEach((s, j) => {
        if (j < from) return;
        steps.push({ k: 'read', s: j });
        const it = lQuestion(id, s, used), g = lGap(s, sts, T.t, gUsed, it ? it.q + ' ' + it.a : '', ansTx);
        if (g) { gUsed.add(g.term.w.toLowerCase()); steps.push({ k: 'gap', s: j, g }); }
        if (it) steps.push({ k: 'q', s: j, it });
        /* po každých třech zastávkách hra – pokud ještě aspoň dvě zastávky zbývají */
        if ((j + 1 - from) % 3 === 0 && j < sts.length - 2) { const set = lPairs(id, sts.slice(j - 2, j + 1), used, 4); if (set) steps.push({ k: 'pairs', set }); }
      });
      const ev = lEvents(id);
      if (ev.length >= 3) steps.push({ k: 'order', ev: ev.length > 5 ? shuffle(ev).slice(0, 5).sort((a, b) => a.y - b.y) : ev });
      const fin = lPairs(id, sts.slice(from), used, 5); if (fin) steps.push({ k: 'pairs', set: fin, fin: true });
      steps.push({ k: 'review' }, { k: 'end' });
      openSE({ kind: 'learn', topic: id, title: T.t + ' – naučit se', items: steps, sts, from, cs: from, miss: [], n1: 0, nt: 0 });
    }
    function showLearn() {
      const st = SE.items[SE.i]; if (!st) return finishLearn();
      if (SE.tmr) { clearInterval(SE.tmr); SE.tmr = 0; }
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* nic */ }
      SE.phase = 'l-' + st.k;
      $('#czBar').style.width = (100 * SE.i / SE.items.length) + '%';
      foot('', '');
      ({ intro: lIntro, read: lRead, gap: lGapShow, q: lQ, pairs: lPairsShow, order: lOrder, review: lReview, end: finishLearn })[st.k](st);
      const b = $('#czBody'); if (b) b.scrollTop = 0;
    }
    const lNext = () => { if (!SE) return; SE.i++; showLearn(); };
    function lBtns(main, fn, ghost, gfn) {
      $('#czRow').innerHTML = `${ghost ? `<button class="btn ghost" id="czGhost">${ghost}</button>` : ''}${main ? `<button class="btn" id="czBtn">${main}</button>` : ''}`;
      if (main) $('#czBtn').onclick = fn; if (ghost) $('#czGhost').onclick = gfn;
    }
    /* koleje se zastávkami: hotové zeleně, na aktuální stojí Expresík */
    function lTrack(cur, done) {
      const n = SE.sts.length; let h = '';
      for (let j = 0; j < n; j++) { if (j) h += `<b class="${j <= cur ? 'on' : ''}"></b>`; h += j === cur ? `<i class="cur${done ? ' on' : ''}">${mascot(done ? 'cheer' : 'happy', 30)}</i>` : `<i class="${j < cur ? 'on' : ''}"></i>`; }
      return `<div class="ltrack" role="img" aria-label="Zastávka ${cur + 1} z ${n}">${h}</div>`;
    }
    /* text zastávky po odstavcích: zvýrazněné pojmy, nebo mezera místo vynechaného pojmu */
    function lText(st, gap, fill, cls) {
      const txt = st.txt, cuts = [];
      let off = 0; st.rs.forEach((r, k) => { off += r.length; if (k < st.rs.length - 1) { cuts.push(off); off += 1; } });
      let marks = gap ? [{ i: gap.term.i, w: gap.term.w, gap: true }] : st.terms.filter(t => t.key).map(t => ({ i: t.i, w: t.w }));
      if (!gap && !marks.length) marks = st.terms.map(t => ({ i: t.i, w: t.w }));
      marks.sort((a, b) => a.i - b.i);
      let h = '<p>', pos = 0;
      const emit = to => { while (pos < to) { const c = cuts.find(x => x >= pos && x < to); if (c == null) { h += esc(txt.slice(pos, to)); pos = to; } else { h += esc(txt.slice(pos, c)) + '</p><p>'; pos = c + 1; } } };
      for (const m of marks) { if (m.i < pos) continue; emit(m.i); h += m.gap ? `<span class="gap${cls ? ' ' + cls : ''}">${fill ? esc(fill) : '&nbsp;?&nbsp;'}</span>` : `<mark class="lk">${esc(m.w)}</mark>`; pos = m.i + m.w.length; }
      emit(txt.length);
      return h + '</p>';
    }
    function lSay(text) {
      try {
        if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') { toast('Tohle zařízení neumí číst nahlas.'); return; }
        speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'cs-CZ'; u.rate = 0.95; speechSynthesis.speak(u);
      } catch (e) { toast('Čtení nahlas teď nejde.'); }
    }
    const zast = n => plural(n, 'zastávka', 'zastávky', 'zastávek');
    function lIntro() {
      const T = TOP[SE.topic], n = SE.sts.length, imgs = T.img ? [].concat(T.img) : [];
      const pairs = SE.items.some(s => s.k === 'pairs'), ord = SE.items.some(s => s.k === 'order');
      const min = Math.max(3, Math.round(n * 1.3 + (pairs ? 1.5 : 0) + (ord ? 1 : 0)));
      $('#czBody').innerHTML = `<div class="mwrap lrn"><div class="lhero">${mascot('cheer', 84, 'hop')}<div><p class="mtask">📖 Naučit se · ${n} ${zast(n)} · asi ${min} min</p><h2>${esc(T.t)}</h2><p class="mut small">${esc(T.d)}</p></div></div>
        <ol class="lhow"><li><b>Přečti si</b> kousek učiva. Důležitá slova jsou zvýrazněná a 🔊 ti ho přečte nahlas.</li><li><b>Hned si ho vybav:</b> doplníš vynechané slovo a odpovíš na otázku. Vybavování ukládá učivo do paměti mnohem líp než opakované čtení.</li>${pairs || ord ? `<li><b>Hry:</b> ${[pairs ? 'spojování dvojic na čas' : '', ord ? 'časová osa' : ''].filter(Boolean).join(' a ')}.</li>` : ''}<li>Co napoprvé nevyjde, se ti na konci vrátí.</li></ol>
        ${imgs.length ? `<div class="qimgs${imgs.length > 3 ? ' many' : ''}">${imgs.map(x => `<figure class="qimg">${x}</figure>`).join('')}</div>` : ''}${planHTML(SE.topic)}</div>`;
      lBtns('Vyrazit 🚂', () => { SFX.play('whistle'); lNext(); });
    }
    const TIPS = ['Čti pozorně – hned potom se tě zeptám.', 'Zvýrazněná slova si zkus říct nahlas.', 'Představ si to jako film: kdo, kde, kdy a proč.', 'Než klepneš dál, zkus to říct vlastními slovy.', 'Spoj si to s něčím, co už znáš.', 'Kdo s kým, proti komu a jak to dopadlo?'];
    function lRead(st) {
      const s = SE.sts[st.s], p = CUR(), g = cp(p.id), t = tst(g, SE.topic);
      SE.cs = st.s; t.lp = { s: st.s, at: Date.now() }; g.updatedAt = Date.now(); save(); /* příště může pokračovat tady */
      $('#czBody').innerHTML = `<div class="mwrap lrn">${lTrack(st.s)}<p class="mtask">${esc(TOP[SE.topic].t)} · zastávka ${st.s + 1} z ${SE.sts.length}</p><div class="lread">${lText(s)}</div>
        <div class="mtools"><button class="pill" id="lSay">🔊 Přečíst nahlas</button></div><p class="small mut ltip">${mascot('wink', 28)}<span>${TIPS[st.s % TIPS.length]}</span></p></div>`;
      $('#lSay').onclick = () => lSay(s.txt);
      lBtns('Přečteno – vyzkoušej mě', lNext);
    }
    function lGapShow(st) {
      const s = SE.sts[st.s], g = st.g;
      SE.phase = 'q';
      $('#czBody').innerHTML = `<div class="mwrap lrn">${lTrack(st.s)}<p class="mtask">Zastávka ${st.s + 1} · doplň z paměti</p><p class="mtask2">Co patří do mezery?</p><div class="lread lgap" id="lG">${lText(s, g)}</div>
        <div class="opts czopts${g.o.every(o => o.length < 16) ? ' many' : ''}">${g.o.map((o, k) => `<button type="button" class="opt czo" data-k="${k}"><kbd>${k + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div></div>`;
      $$('#czBody .czo').forEach(b => { b.onclick = () => lGapPick(st, +b.dataset.k); });
      lBtns('', null, 'Nevím', () => lGapPick(st, -1));
    }
    function lGapPick(st, k) {
      if (!SE || SE.phase !== 'q') return;
      SE.phase = 'fb';
      const g = st.g, ok = k >= 0 && g.o[k] === g.term.w;
      SE.nt++; if (ok) { SE.n1++; SE.xp += 1; }
      $$('#czBody .czo').forEach((b, j) => { b.disabled = true; if (g.o[j] === g.term.w) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
      $('#lG').innerHTML = lText(SE.sts[st.s], g, g.term.w, ok ? 'ok' : 'fix');
      if (ok) { SFX.play('ok'); if (typeof Fun !== 'undefined') Fun.ok(); foot('ok', `<h3>${mascot('happy', 40)} ${P(['Správně!', 'Přesně tak!', 'Pamatuješ si to!', 'Výborně!'])}</h3>`); }
      else { SFX.play('bad'); if (typeof Fun !== 'undefined') Fun.bad(); foot('bad', `<h3>${mascot('oops', 40)} ${k >= 0 ? 'Tohle tam nepatří' : 'Takhle to je'}</h3><p class="ans">Správně: <b>${esc(g.term.w)}</b></p><p class="note">Přečti si to ještě jednou – teď už je to doplněné.</p>`); }
      lBtns('Pokračovat', lNext);
    }
    function lQ(st) {
      const it = st.it;
      SE.phase = 'q'; SE.helped = false;
      const many = it.o.length > 4 && it.o.every(o => o.length < 16), long = it.q.replace(/\[|\]/g, '').length > 70;
      $('#czBody').innerHTML = `<div class="mwrap lrn">${st.again ? '' : lTrack(st.s)}<p class="mtask">${st.again ? 'Opakování – napoprvé to nevyšlo' : `Zastávka ${st.s + 1} · otázka`}</p><p class="mtask2">${esc(it.task)}</p>
        ${it.img ? `<figure class="qimg">${it.img}</figure>` : ''}<div class="czq${long ? ' long' : ''}" id="czQ">${qHTML(it)}</div>
        <div class="opts czopts${many ? ' many' : ''}">${it.o.map((o, k) => `<button type="button" class="opt czo" data-k="${k}">${k < 9 ? `<kbd>${k + 1}</kbd>` : ''}<span>${esc(o)}</span></button>`).join('')}</div>
        ${st.s != null ? '<div class="mtools"><button class="pill" id="lPeek">📖 Kouknout do učiva</button></div>' : ''}</div>`;
      $$('#czBody .czo').forEach(b => { b.onclick = () => lQPick(st, +b.dataset.k); });
      const pk = $('#lPeek'); if (pk) pk.onclick = () => { SE.helped = true; pk.disabled = true; foot('hint', `<h3>📖 Zastávka ${st.s + 1}</h3><div class="note lpeek">${lText(SE.sts[st.s])}</div>`); };
      lBtns('', null, 'Nevím', () => lQPick(st, -1));
    }
    function lQPick(st, k) {
      if (!SE || SE.phase !== 'q') return;
      SE.phase = 'fb';
      const it = st.it, val = k >= 0 ? it.o[k] : null, ok = val === it.a, first = ok && !SE.helped;
      record(it, first);
      SE.nt++; if (first) SE.n1++; SE.xp += first ? 2 : ok ? 1 : 0;
      if (!first && !st.again && !SE.miss.includes(it)) SE.miss.push(it);
      $$('#czBody .czo').forEach((b, j) => { b.disabled = true; if (it.o[j] === it.a) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
      $('#czQ').innerHTML = qHTML(it, it.a, ok ? 'ok' : 'fix');
      const tools = $('#czBody .mtools'); if (tools) tools.remove();
      if (ok) { SFX.play('ok'); if (typeof Fun !== 'undefined') Fun.ok(); foot('ok', `<h3>${mascot('happy', 40)} ${P(['Správně!', 'Výborně!', 'Přesně tak!', 'Paráda!'])}</h3><p class="note"><b>Proč:</b> ${it.w}</p>`); }
      else {
        SFX.play('bad'); if (typeof Fun !== 'undefined') Fun.bad();
        const wn = k >= 0 ? whyNot(it, val) : '';
        foot('bad', `<h3>${mascot('oops', 40)} ${k >= 0 ? 'Tohle není ono' : 'Takhle to je'}</h3><p class="ans">Správně: <b>${esc(it.a)}</b></p>${wn ? `<p class="note"><b>Proč ne „${esc(val)}“:</b> ${dot(wn)}</p>` : ''}<p class="note"><b>Proč „${esc(it.a)}“:</b> ${it.w}</p>${st.again ? '' : '<p class="small mut">Tahle otázka se ti na konci vrátí.</p>'}`);
      }
      lBtns('Pokračovat', lNext);
    }
    /* hra: spoj dvojice na čas (rekord se ukládá u tématu) */
    function lPairsShow(st) {
      const set = st.set, A2 = shuffle(set.map((x, j) => j)), B2 = shuffle(set.map((x, j) => j));
      SE.phase = 'game';
      $('#czBody').innerHTML = `<div class="mwrap lrn">${lTrack(SE.cs, true)}<p class="mtask">🎮 Hra${st.fin ? ' · celé téma' : ''} · spoj dvojice</p><p class="mtask2">Klepni na otázku a pak na její odpověď. <span class="ltime">⏱ <b id="lTime">0</b> s</span></p>
        <div class="match lmatch"><div class="col">${A2.map(j => `<button type="button" class="opt" data-j="${j}" data-s="q" aria-pressed="false">${esc(set[j].q)}</button>`).join('')}</div><div class="col">${B2.map(j => `<button type="button" class="opt" data-j="${j}" data-s="a" aria-pressed="false">${esc(set[j].a)}</button>`).join('')}</div></div></div>`;
      const t0 = Date.now(); let a = null, b = null, left = set.length, miss = 0;
      SE.tmr = setInterval(() => { const e = $('#lTime'); if (e) e.textContent = Math.round((Date.now() - t0) / 1000); }, 1000);
      const clear = () => { [a, b].forEach(x => x && x.setAttribute('aria-pressed', 'false')); a = b = null; };
      $('#czBody .lmatch').addEventListener('click', e => {
        const el = e.target.closest('.opt'); if (!el || el.disabled || !SE || SE.phase !== 'game') return;
        if (el.dataset.s === 'q') { if (a) a.setAttribute('aria-pressed', 'false'); a = el; } else { if (b) b.setAttribute('aria-pressed', 'false'); b = el; }
        el.setAttribute('aria-pressed', 'true');
        if (!a || !b) return;
        if (a.dataset.j === b.dataset.j) { a.classList.add('gone'); b.classList.add('gone'); a.disabled = b.disabled = true; SFX.play('tap'); clear(); if (--left === 0) lPairsDone(st, Date.now() - t0, miss); }
        else { miss++; SFX.play('bad'); const x = a, y = b; x.classList.add('shake'); y.classList.add('shake'); setTimeout(() => { x.classList.remove('shake'); y.classList.remove('shake'); }, 320); clear(); }
      });
      $('#czRow').innerHTML = '';
    }
    function lPairsDone(st, ms, miss) {
      if (SE.tmr) { clearInterval(SE.tmr); SE.tmr = 0; }
      SE.phase = 'fb';
      const s = Math.max(1, Math.round(ms / 1000)), p = CUR(), g = cp(p.id), t = tst(g, SE.topic), key = 'n' + st.set.length;
      const best = (t.lpb || {})[key], rec = !miss && (!best || s < best);
      if (rec) { t.lpb = Object.assign({}, t.lpb, { [key]: s }); g.updatedAt = Date.now(); save(); }
      SE.nt++; if (!miss) SE.n1++; SE.xp += 2 + (miss ? 0 : 1) + (rec && best ? 1 : 0);
      SFX.play('win'); if (typeof Fun !== 'undefined') Fun.ok();
      foot('ok', `<h3>${mascot('cheer', 40)} Hotovo za ${s} s${miss ? '' : ' a bez chyby'}!</h3><p class="note">${rec && best ? `🏆 Nový rekord – předtím ${best} s.` : best && !rec ? `Tvůj rekord je ${best} s.` : miss ? `${miss} ${plural(miss, 'přehmat', 'přehmaty', 'přehmatů')} – nevadí, dvojice už máš.` : '🏆 Tohle je tvůj první rekord – zkus ho příště překonat.'}</p>`);
      lBtns('Pokračovat', lNext);
    }
    /* hra: časová osa – klepáním seřadit události od nejstarší */
    function lOrder(st) {
      const ev = st.ev, pool = shuffle(ev.map((e, j) => j)), placed = [];
      SE.phase = 'game';
      $('#czBody').innerHTML = `<div class="mwrap lrn">${lTrack(SE.cs, true)}<p class="mtask">🎮 Hra · časová osa</p><p class="mtask2">Seřaď události od nejstarší po nejnovější – klepej na ně popořadě.</p><ol class="lord" id="lOrd"></ol><div class="lpool" id="lPool"></div></div>`;
      const draw = () => {
        $('#lOrd').innerHTML = ev.map((e, n) => (n < placed.length ? `<li class="set"><button type="button" class="lev" data-j="${placed[n]}" aria-label="${n + 1}. ${esc(ev[placed[n]].t)} – klepnutím vrátíš"><span class="lno">${n + 1}.</span><span>${esc(ev[placed[n]].t)}</span></button></li>` : `<li class="empty"><span class="lno">${n + 1}.</span></li>`)).join('');
        $('#lPool').innerHTML = pool.filter(j => !placed.includes(j)).map(j => `<button type="button" class="opt lev" data-j="${j}">${esc(ev[j].t)}</button>`).join('');
        const b = $('#czBtn'); if (b) b.disabled = placed.length < ev.length;
      };
      lBtns('Zkontrolovat', () => lOrderCheck(st, placed));
      $('#lOrd').onclick = e => { const el = e.target.closest('.lev'); if (!el || !SE || SE.phase !== 'game') return; const n = placed.indexOf(+el.dataset.j); if (n >= 0) placed.splice(n, 1); SFX.play('tap'); draw(); };
      $('#lPool').onclick = e => { const el = e.target.closest('.lev'); if (!el || !SE || SE.phase !== 'game') return; placed.push(+el.dataset.j); SFX.play('tap'); draw(); };
      draw();
    }
    function lOrderCheck(st, placed) {
      if (!SE || SE.phase !== 'game' || placed.length < st.ev.length) return;
      SE.phase = 'fb';
      const ev = st.ev, ok = placed.every((j, n) => j === n); /* události jsou seřazené, správně je tedy j === pořadí */
      SE.nt++; if (ok) { SE.n1++; SE.xp += 3; } else SE.xp += 1;
      $('#lOrd').innerHTML = placed.map((j, n) => `<li class="set ${j === n ? 'ok' : 'no'}"><span class="lev"><span class="lno">${n + 1}.</span><span>${esc(ev[j].t)}</span><b class="lyr">${esc(ev[j].lab)}</b></span></li>`).join('');
      $('#lPool').innerHTML = '';
      if (ok) { SFX.play('win'); if (typeof Fun !== 'undefined') Fun.ok(); foot('ok', `<h3>${mascot('cheer', 40)} Přesně tak – pořadí sedí!</h3>`); }
      else { SFX.play('bad'); if (typeof Fun !== 'undefined') Fun.bad(); foot('bad', `<h3>${mascot('oops', 40)} Pořadí ještě nesedí</h3><p class="note"><b>Správně je to takhle:</b></p><ol class="lordok">${ev.map(e => `<li><b>${esc(e.lab)}</b> – ${esc(e.t)}</li>`).join('')}</ol>`); }
      lBtns('Pokračovat', lNext);
    }
    /* co napoprvé nevyšlo, přijde ještě jednou */
    function lReview() {
      const L0 = SE.miss.splice(0);
      if (!L0.length) { lNext(); return; }
      SE.items.splice(SE.i + 1, 0, ...shuffle(L0).map(it => ({ k: 'q', it: mk(it), again: true })));
      $('#czBody').innerHTML = `<div class="mwrap lrn"><div class="done-hero">${mascot('wink', 110)}</div><h2 style="text-align:center">Ještě jednou to, co nevyšlo</h2><p class="mut" style="text-align:center">${L0.length} ${otazek(L0.length)} – teď už víš, jak je to správně. Zkus si to vybavit.</p></div>`;
      lBtns('Jdeme na to', lNext);
    }
    function finishLearn() {
      if (SE.tmr) { clearInterval(SE.tmr); SE.tmr = 0; }
      const p = CUR(), g = cp(p.id), id = SE.topic, t = tst(g, id), acc = SE.nt ? SE.n1 / SE.nt : 1;
      const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.4 ? 1 : 0, n = SE.sts.length - (SE.from || 0), xp = SE.xp + n + (stars === 3 ? 3 : 0);
      t.learn = { at: Date.now(), n: SE.nt, ok: SE.n1, stars }; t.lp = null; t.last = Date.now();
      addXP(p, xp); SE.xp = 0; p.stats = p.stats || {}; p.stats[C.id] = (p.stats[C.id] || 0) + 1; touch(p); g.updatedAt = Date.now(); save();
      SE.phase = 'end'; $('#czBar').style.width = '100%';
      $('#czBody').innerHTML = `<div class="mwrap lrn"><div class="done-hero">${mascot(acc >= 0.7 ? 'cheer' : 'happy', 132, 'hop')}</div><h2 style="text-align:center">${esc(TOP[id].t)} – učivo máš prošlé!</h2><div style="text-align:center">${starsHTML(stars)}</div>
        <p class="mut" style="text-align:center">${acc >= 0.9 ? 'Skvělé – skoro všechno sis vybavil napoprvé.' : acc >= 0.6 ? 'Dobrá práce! Většinu už si pamatuješ.' : 'Dobrý začátek. Zítra to projdi znovu – podruhé to půjde mnohem líp.'}</p>
        <div class="kpis" style="margin-top:14px">${kpi(`${SE.n1} z ${SE.nt}`, 'napoprvé správně')}${kpi('+' + xp, 'XP')}</div>${planHTML(id, true)}</div>`;
      foot('', '');
      lBtns('Hotovo', () => closeSE(), 'Procvičit hned', () => { closeSE(); practice(id); });
      if (stars >= 2) confetti();
      if (typeof Fun !== 'undefined') setTimeout(() => Fun.big('round', stars), 300);
    }
    /* plán do písemky: naučit se → vyspat se → celé téma → zkoušení → test */
    function planHTML(id, after) {
      const p = CUR(), g = cp(p.id), t = g.topics[id] || {}, ts = g.tests.filter(x => x.topic === id), lt = ts[ts.length - 1];
      const d = x => { const a = new Date(x); return `${a.getDate()}. ${a.getMonth() + 1}.`; };
      const S4 = [['📖', 'Naučit se', 'přečíst po kouscích a hned si vybavit', t.learn && t.learn.at], ['🔁', 'Celé téma', 'všechny otázky, chyby se vrací – nejlíp druhý den', t.all && t.all.at], ['🗣️', 'Zkoušení', 'vlastními slovy jako u tabule', t.zk && t.zk.at], ['✍️', 'Test', 'na známku – den před písemkou', lt && lt.at]];
      const next = S4.findIndex(s => !s[3]);
      return `<div class="card lplan"><h3>Jak se to naučit na jedničku</h3><ol>${S4.map((s, k) => `<li class="${s[3] ? 'ok' : k === next ? 'next' : ''}"><span class="lpi" aria-hidden="true">${s[3] ? '✓' : s[0]}</span><span class="grow"><b>${s[1]}</b><span class="small mut">${s[3] ? 'hotovo ' + d(s[3]) + (k === 3 && lt ? ' · známka ' + lt.grade : '') : s[2]}</span></span></li>`).join('')}</ol>
        <p class="small mut">${after ? 'Teď se na to vyspi. Co si zítra vybavíš, to už ti zůstane – proto Celé téma až zítra.' : 'Mezi kroky se vyspi: co si druhý den vybavíš, to už ti zůstane.'}</p></div>`;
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
      openDlg(`<h2>${esc(T.t)}</h2>${T.intro ? `<p class="note-box tip" style="margin-top:8px">${T.intro}</p>` : ''}${imgs.length ? `<div class="qimgs${imgs.length > 3 ? ' many' : ''}">${imgs.map(x => `<figure class="qimg">${x}</figure>`).join('')}</div>` : ''}<ul class="mrules">${T.rules.map(r => `<li>${r}</li>`).join('')}</ul><h3 style="margin-top:12px">${C.retrySame ? 'Příklady otázek' : 'Příklady'}</h3><ul class="mrules">${ex.map(it => `<li>${it.img ? `<figure class="qimg sm">${it.img}</figure>` : ''}${qHTML(it, it.a, 'ok')}${/___/.test(it.q) ? '' : ` → <b>${esc(it.a)}</b>`} <span class="mut small">– ${it.w}</span></li>`).join('')}</ul><div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn ghost" id="czHowAll">${poolOf(id) ? `Celé téma · ${poolOf(id).length}` : `Velké kolo · ${BIG}`}</button><button class="btn ghost" id="czHowGo">Procvičit</button><button class="btn" id="czHowLearn">📖 Naučit se</button></div>`, d => { $('#czHowGo', d).onclick = () => { closeDlg(); practice(id); }; $('#czHowAll', d).onclick = () => { closeDlg(); allGo(id); }; $('#czHowLearn', d).onclick = () => { closeDlg(); learn(id); }; }, T.t);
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
      const ln = t && t.learn ? ` · <span title="Učivo prošel ${new Date(t.learn.at).toLocaleDateString('cs-CZ')}">📖 ${new Date(t.learn.at).getDate()}. ${new Date(t.learn.at).getMonth() + 1}.</span>` : t && t.lp && t.lp.s > 0 ? ' · <span title="Rozpracované učení">📖 rozpracované</span>' : '';
      const lbtn = (T.rules || []).length ? `<button class="btn sm${t && t.learn ? ' ghost' : ''}" data-act="${A}Learn" data-id="${id}" title="Učivo po kouscích – přečíst, hned si vybavit, hry">📖 Naučit se</button>` : '';
      const al = t && t.all ? ` · <span title="Celé téma prošel ${new Date(t.all.at).toLocaleDateString('cs-CZ')}, napoprvé správně ${t.all.ok} z ${t.all.n}">✓ celé téma ${new Date(t.all.at).getDate()}. ${new Date(t.all.at).getMonth() + 1}.</span>` : '';
      return `<div class="mtopic"><div class="grow"><b>${esc(T.t)}</b><span class="mut small">${esc(T.d)}</span><div class="mbar" role="img" aria-label="${Lp ? `Umíš ${kn} z ${N} ${otazek(N)}` : `Zvládnuto ${pc} %`}"><i style="width:${pc}%"></i></div><span class="mut small">${st}${ln}${al}${zk}</span></div><div class="row wrap mt-acts"><button class="pill" data-act="${A}How" data-id="${id}">${ic('book')} ${esc(L.how)}</button>${lbtn}<button class="btn sm ghost" data-act="${A}Go" data-id="${id}">Procvičit</button>${allBtn(id, g)}${canAsk(id) ? `<button class="btn sm ghost" data-act="${A}Ask" data-id="${id}" title="Otázky bez možností – odpovídáš vlastními slovy">🗣️ Zkoušení</button>` : ''}</div></div>`;
    };
    function nowCard(p, g) {
      const now = g.now && TOP[g.now.id] ? g.now : null;
      const hr = now && (TOP[now.id].rules || []).length > 0, nl = hr && !((g.topics[now.id] || {}).learn);
      if (now) return `<div class="card czwhere"><h3>${X.now}${esc(TOP[now.id].t)}</h3>${now.note ? `<p class="small mut">${esc(now.note)}</p>` : ''}<div class="row wrap" style="margin-top:10px">${nl ? `<button class="btn" data-act="${A}Learn" data-id="${now.id}">📖 Naučit se</button>` : ''}<button class="btn${nl ? ' ghost' : ''}" data-act="${A}Go" data-id="${now.id}">${ic('next')} Procvičit</button>${hr && !nl ? `<button class="btn ghost" data-act="${A}Learn" data-id="${now.id}">📖 Naučit se</button>` : ''}${allBtn(now.id, g, '')}${canAsk(now.id) ? `<button class="btn ghost" data-act="${A}Ask" data-id="${now.id}">🗣️ Zkoušení</button>` : ''}<button class="pill" data-act="${A}How" data-id="${now.id}">${ic('book')} ${esc(L.how)}</button><button class="pill" data-act="${A}Test" data-id="${now.id}">${ic('check')} Test</button><button class="pill" data-act="${A}NowOff">Změnit</button>${typeof Foto !== 'undefined' && !C.noFoto ? Foto.btn(C.id, 'Vyfotit úlohu') : ''}</div></div>`;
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
        <p class="small mut" style="margin-top:10px">${L.testTip || 'Test z jednoho tématu spustíš i u tématu na stránce Témata.'}</p></div>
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
      [A + 'Learn']: el => learn(el.dataset.id),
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
      findTopics, scoreTopics, TOP, CHS, practice, practiceAll, mix, ask, canAsk, howTo, learn, isOpen: () => !!SE, chapterOf: id => (CHS.find(c => c.topics.includes(id)) || {}).t || '', txt: L, info: C.info || {},
      _: { TOP, itemsFor, findTopics, scoreTopics, whyNot, se: () => SE, all: C.all, gen: C.gen || {}, qk, poolOf, known, passLeft, allGo, asksOf, hitsOf, stemsOf, lStations, lGap, lEvents, lPairs, lQuestion, learnGo, planHTML }
    };
  }
  return { P, shuffle, bank, fixed, askBank, strip, hasWord, build, stems: stemsOf };
})();
