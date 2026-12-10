/* Jazykový expres – vyfoť úlohu: aplikace přečte text z fotky (Tesseract přímo v telefonu, nic se neodesílá),
   pozná, o jaké učivo jde, ukáže ho v učebnici a nabídne procvičení. Příklady z matiky z fotky rovnou spočítá s vysvětlením. */
'use strict';
const Foto = (() => {
  let worker = null, wLang = '', busy = false, cur = null;
  const base = () => new URL('ocr/', location.href).href;

  /* ---------- čtečka textu ---------- */
  function loadLib() {
    if (window.Tesseract) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = base() + 'tesseract.min.js';
      s.onload = () => res(); s.onerror = () => rej(new Error('Čtečku textu se nepodařilo načíst. Poprvé je potřeba internet.'));
      document.head.appendChild(s);
    });
  }
  async function getWorker(lang, prog) {
    await loadLib();
    if (worker && wLang === lang) return worker;
    if (worker) { try { await worker.terminate(); } catch (e) { /* nic */ } worker = null; }
    const b = base();
    worker = await Tesseract.createWorker(lang, 1, { workerPath: b + 'worker.min.js', corePath: b, langPath: b + 'lang', logger: m => prog && prog(m) });
    wLang = lang;
    return worker;
  }
  /* fotka -> canvas: správně otočená, zmenšená, v odstínech šedi */
  async function prep(file) {
    let src;
    try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) { src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Fotku se nepodařilo otevřít.')); i.src = URL.createObjectURL(file); }); }
    const W = src.width, H = src.height, k = Math.min(1, 2200 / Math.max(W, H));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
    const g = c.getContext('2d'); g.drawImage(src, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const y = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]; a[i] = a[i + 1] = a[i + 2] = y; }
    g.putImageData(d, 0, 0);
    return c;
  }

  /* ---------- o co jde: matematika ---------- */
  const MK = {
    krat: ['zkra', 'krácen', 'základní tvar'], roz: ['rozšiř'], scit: ['sečt', 'odečt', 'součet', 'rozdíl', 'sčítá', 'odčítá'], nas: ['vynásob', 'součin', 'násobe'],
    del: ['vyděl', 'podíl', 'dělen', 'převrácen'], zav: ['závork', 'pořadí'], rov: ['rovnic', 'neznám', 'urči x', 'vypočítej x', 'řeš'], por: ['porovn', 'větší', 'menší', 'seřaď'],
    smis: ['smíšen', 'desetinn'], cel1: ['celá čísla', 'celé číslo', 'číselná osa', 'číselné ose', 'absolutní hodnot', 'opačné číslo', 'opačná čísla'], rac1: ['racionální', 'záporné zlomk']
  };
  function mathLine(l) {
    let s = ' ' + l + ' ';
    s = s.replace(/[−–—]/g, '-').replace(/[×•∙·]/g, '*').replace(/÷/g, ':').replace(/\s\.\s/g, ' * ');
    s = s.replace(/^\s*(?:\d{1,2}[.)]|[a-hA-H][.)])\s+/, ' ');      /* číslování úloh: 1) a) */
    s = s.replace(/=\s*(?:\?|_+|\.{2,}|…)?\s*$/, '');                  /* „= ?“ na konci */
    s = s.replace(/[Xx](?=\s*[-+*:=)]|\s*$)/g, 'x').replace(/(^|[-+*:(=\s])[Xx]/g, '$1x');
    s = s.replace(/([\d)])\s*[«»°¢ˑ⋅\u00b7'`´]\s*(?=[\d(])/g, '$1*');       /* tečka pro násobení přečtená jako jiný znak */
    const t = s.trim();
    if (!t) return null;
    const ok = (t.match(/[\d/+\-*:()=x,\s]/g) || []).length;
    if (ok / t.length < 0.85) return null;
    const c = t.replace(/[^\d/+\-*:()=x,]/g, '');
    if (!/\d/.test(c) || !/[+\-*:=]/.test(c.replace(/^-/, ''))) return null;
    return c;
  }
  function mathAnalyze(text) {
    const items = [], seen = new Set();
    for (const raw of text.split(/\n+/)) for (const part of raw.split(/;|\s{3,}/)) {
      const c = mathLine(part); if (!c || seen.has(c)) continue;
      const it = MATH.customItem(c); if (it) { seen.add(c); items.push(it); }
      if (items.length >= 12) break;
    }
    const t = text.toLowerCase(), sc = {};
    for (const [id, ks] of Object.entries(MK)) for (const k of ks) if (t.includes(k)) sc[id] = (sc[id] || 0) + 2;
    for (const it of items) sc[it.topic] = (sc[it.topic] || 0) + 1;
    if (items.some(it => /-\d/.test(it.html.replace(/<[^>]+>/g, '')) || it.html.includes('−'))) { const fr = items.some(it => it.html.includes('class="fr"')); sc[fr ? 'rac2' : 'cel2'] = (sc[fr ? 'rac2' : 'cel2'] || 0) + 1; }
    const topics = Object.entries(sc).filter(([id]) => MATH.TOP[id]).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 3);
    return { items, topics };
  }

  /* ---------- o co jde: čeština ---------- */
  const CZP = [
    ['me', /(^|[^a-zá-ž])m[_.…]{1,}|(^|[^a-zá-ž])(mě|mně)([^a-zá-ž]|$)/gi, 1],
    ['shoda', /[a-zá-ž]{2,}l[_.…]{1,}(\s|[.,]|$)/gi, 1],
    ['sz', /(^|\s)[sz]?[_…]{1,}[a-zá-ž]{2,}|(^|\s)(s|z)\/(z|s)(\s|$)/gi, 1],
    ['telo', /nohama|nohami|rukama|rukami|očima|ušima|koleny|rameny|kolenou/gi, 2],
    ['adj', /[a-zá-ž]{3,}[_…]{1,}\s+[a-zá-ž]{3,}/gi, 1],
    ['caps', /velk[áé]\s+písmen|malé\s+písmen/gi, 3],
    ['pady', /\d\.\s*pád|pádov/gi, 3],
    ['vzory', /\b(pán|hrad|muž|stroj|předseda|soudce|žena|růže|píseň|kost|město|moře|kuře|stavení)\b/gi, 1],
    ['vyjm', /(^|[^a-zá-ž])[a-zá-ž]*[blmpsvz][_…]{1,}[a-zá-ž]+/gi, 1],
    ['carky', /čárk|interpunk/gi, 3],
    ['jsi', /(^|\s)(jsi|si)(\s|[.,!?]|$)/gi, 1],
    ['ji', /(^|\s)(ji|jí)(\s|[.,!?]|$)/gi, 1]
  ];
  function czAnalyze(text, CZ, withScore) {
    const sc = {};
    CZ.findTopics(text).forEach((id, i) => { sc[id] = (sc[id] || 0) + 6 - i; });
    for (const [id, re, w] of CZP) { const n = (text.match(re) || []).length; if (n) sc[id] = (sc[id] || 0) + Math.min(6, n * w); }
    if ((sc.vzory || 0) < 3) delete sc.vzory;
    const out = Object.entries(sc).filter(([id, v]) => CZ.TOP[id] && v >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return withScore ? out : out.map(x => x[0]);
  }
  /* ---------- o co jde: dějepis, přírodopis (podle klíčových slov z učebnice) ---------- */
  function knowAnalyze(text, M, min) {
    const sc = M.scoreTopics(text);
    return Object.entries(sc).filter(([id, v]) => M.TOP[id] && v >= min).sort((a, b) => b[1] - a[1]).slice(0, 3);
  }

  /* ---------- o co jde: slovíčka ---------- */
  const CZCH = /[ěščřžůťďň]/i, ART = /^(der|die|das|ein|eine|the|a|an|to)\s/i;
  function vocabAnalyze(text) {
    const out = [];
    for (const l of text.split(/\n+/)) {
      const m = l.trim().match(/^(.{1,40}?)\s*(?:[-–—=:]|\.{2,}|\s{3,})\s*(.{1,40})$/);
      if (!m) continue;
      let [a, b] = [m[1].trim(), m[2].trim()];
      if (!/[a-zá-žß]{2,}/i.test(a) || !/[a-zá-žß]{2,}/i.test(b) || /\d/.test(a + b)) continue;
      if (CZCH.test(b) && !CZCH.test(a) || ART.test(a)) [a, b] = [b, a];
      out.push([a, b]);
    }
    return out.length >= 3 ? out : [];
  }
  const guessLang = pairs => { const t = pairs.map(p => p[1]).join(' '); return /\b(der|die|das|ein|eine|und|ist|ich)\b|ß|ä|ö|ü/i.test(t) ? 'de' : /\b(the|and|is|to|a|an|you)\b/i.test(t) ? 'en' : (V.lang === 'en' ? 'en' : 'de'); };

  /* ---------- obrazovka ---------- */
  function pick(subj) {
    let inp = $('#fotoIn');
    if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.id = 'fotoIn'; inp.hidden = true; document.body.appendChild(inp); }
    inp.value = '';
    inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) run(f, subj); };
    inp.click();
  }
  function shell() {
    overlayShell('Úloha z fotky', 'ft');
    $('#ftClose').onclick = close;
  }
  function close() { cur = null; closeOverlay(); afterSession(); }
  function status(txt, pct) {
    const b = $('#ftBody .ftstat'); if (b) b.innerHTML = `<p>${txt}</p>${pct != null ? `<div class="mbar"><i style="width:${Math.round(pct)}%"></i></div>` : ''}`;
    const bar = $('#ftBar'); if (bar && pct != null) bar.style.width = Math.round(pct) + '%';
  }
  async function run(file, subj) {
    if (busy) return;
    busy = true; cur = { subj, text: '' };
    shell();
    const url = URL.createObjectURL(file);
    $('#ftBody').innerHTML = `<div class="mwrap"><img class="ftimg" src="${url}" alt="Vyfocená úloha"><div class="ftstat"></div><p class="small mut">Fotka zůstává jen v tomhle zařízení – text se čte přímo v telefonu.</p></div>`;
    $('#ftRow').innerHTML = '';
    const lang = subj === 'de' ? 'ces+deu' : subj === 'en' ? 'ces+eng' : 'ces';
    try {
      status('Připravuji fotku…', 2);
      const canvas = await prep(file);
      const first = !window.Tesseract;
      status(first ? 'Načítám čtečku textu – poprvé se stahuje asi 6 MB, pak funguje i bez internetu…' : 'Načítám čtečku textu…', 5);
      const w = await getWorker(lang, m => {
        if (m.status === 'recognizing text') status('Čtu text z fotky…', 30 + 70 * (m.progress || 0));
        else if (/loading/.test(m.status || '')) status(first ? 'Stahuji čtečku textu (jen poprvé)…' : 'Načítám čtečku textu…', 5 + 25 * (m.progress || 0));
      });
      const { data } = await w.recognize(canvas);
      cur.text = String(data.text || '').replace(/\n{3,}/g, '\n\n').trim();
      cur.conf = Math.round(data.confidence || 0);
      showResult();
    } catch (e) {
      status(`${esc((e && e.message) || 'Text se nepodařilo přečíst.')}`, null);
      $('#ftRow').innerHTML = `<button class="btn ghost" id="ftAgain">Zkusit jinou fotku</button><button class="btn" id="ftDone">Zavřít</button>`;
      $('#ftAgain').onclick = () => { close(); pick(subj); }; $('#ftDone').onclick = close;
    } finally { busy = false; }
  }
  function showResult() {
    const body = $('#ftBody .mwrap'); if (!body || !cur) return;
    $('#ftBar').style.width = '100%';
    body.querySelector('.ftstat').innerHTML = `<label class="field"><span>Co aplikace na fotce přečetla – zkontroluj hlavně znaménka (· a + se pletou) a oprav, co nesedí</span><textarea class="inp fttext" id="ftText" rows="6" spellcheck="false">${esc(cur.text)}</textarea></label><button class="pill" id="ftRe">${ic('review')} Najít znovu podle opraveného textu</button><div id="ftRes"></div>`;
    $('#ftRe').onclick = () => { cur.text = $('#ftText').value; analyze(); };
    $('#ftRow').innerHTML = `<button class="btn ghost" id="ftAgain">Jiná fotka</button><button class="btn" id="ftDone">Hotovo</button>`;
    $('#ftAgain').onclick = () => { const s = cur.subj; close(); pick(s); };
    $('#ftDone').onclick = close;
    analyze();
  }
  function analyze() {
    const box = $('#ftRes'); if (!box || !cur) return;
    const t = cur.text || '', subj = cur.subj;
    const m = subj === 'auto' || subj === 'ma' || subj === 'hub' ? mathAnalyze(t) : { items: [], topics: [] };
    const CZ = subj === 'cd' ? CESTINA_D : CESTINA, czid = CZ.id, auto = subj === 'auto' || subj === 'hub';
    const czs = auto || subj === 'cz' || subj === 'cd' ? czAnalyze(t, CZ, true) : [];
    const kn = ['dj', 'pr'].filter(id => auto || subj === id).map(id => ({ id, M: MODS[id], top: knowAnalyze(t, MODS[id], auto ? 8 : 3) })).filter(x => x.top.length).sort((a, b) => b.top[0][1] - a.top[0][1]);
    const kmax = kn.length ? kn[0].top[0][1] : 0;
    /* na fotce z dějepisu nebo přírodopisu se náhodou najdou i češtinářské jevy (si, ji…) – v tom případě češtinu nenabízet */
    const cz = (auto && kmax >= 10 && (!czs.length || czs[0][1] < kmax / 2) ? [] : czs).map(x => x[0]);
    const vo = subj === 'auto' || subj === 'de' || subj === 'en' || subj === 'hub' ? vocabAnalyze(t) : [];
    cur.found = { m, cz, vo, kn };
    let h = '';
    for (const { id, M, top } of kn) h += `<section class="ftsec"><h3>${M.badge()} ${esc(M.name)} – o co nejspíš jde</h3>${top.map(([tid]) => { const T = M.TOP[tid]; return `<div class="fttop"><div class="grow"><b>${esc(T.t)}</b><span class="small mut">${esc(M.chapterOf(tid))} · ${esc(T.d)}</span></div><div class="row wrap" style="gap:6px"><button class="pill" data-fh="${id}" data-id="${tid}">${ic('book')} Učivo</button><button class="btn sm" data-fg="${id}" data-id="${tid}">Procvičit</button></div></div>`; }).join('')}<button class="pill" data-fnow="${id}" data-id="${top[0][0]}" style="margin-top:8px">${ic('check')} Uložit jako „teď ve škole“: ${esc(M.TOP[top[0][0]].t)}</button></section>`;
    if (m.items.length) h += `<section class="ftsec"><h3>${MATH.badge()} Příklady z fotky (${m.items.length})</h3><ol class="ftlist">${m.items.map(it => `<li><span class="mq inl">${it.html}</span>${it.eq ? ' <span class="small mut">rovnice</span>' : ''}</li>`).join('')}</ol><button class="btn" id="ftCalc">${ic('next')} Spočítat je s vysvětlením</button><p class="small mut">Každý řádek postupu se hned kontroluje a chyba se vysvětlí.</p></section>`;
    if (m.topics.length) h += `<section class="ftsec"><h3>${MATH.badge()} Podle učebnice matematiky</h3>${m.topics.map(id => { const T = MATH.TOP[id]; return `<div class="fttop"><div class="grow"><b>${esc(T.t)}</b><span class="small mut">${T.s ? 'Učebnice, kapitola ' + esc(T.s) + ' · ' : ''}${esc(T.d)}</span></div><div class="row wrap" style="gap:6px"><button class="pill" data-fh="ma" data-id="${id}">${ic('book')} Jak na to</button><button class="btn sm" data-fg="ma" data-id="${id}">Procvičit</button></div></div>`; }).join('')}</section>`;
    if (cz.length) h += `<section class="ftsec"><h3>${CZ.badge()} Čeština – o co nejspíš jde</h3>${cz.map(id => { const T = CZ.TOP[id]; return `<div class="fttop"><div class="grow"><b>${esc(T.t)}</b><span class="small mut">${esc(CZ.chapterOf(id))} · ${esc(T.d)}</span></div><div class="row wrap" style="gap:6px"><button class="pill" data-fh="${czid}" data-id="${id}">${ic('book')} Jak na to</button><button class="btn sm" data-fg="${czid}" data-id="${id}">Procvičit</button></div></div>`; }).join('')}<button class="pill" id="ftNow" style="margin-top:8px">${ic('check')} Uložit jako „${czid === 'cd' ? 'teď opakuji' : 'teď ve škole'}“: ${esc(CZ.TOP[cz[0]].t)}</button></section>`;
    if (vo.length) { const lg = guessLang(vo); h += `<section class="ftsec"><h3>${flag(lg)} Slovíčka z fotky (${vo.length})</h3><ul class="ftlist small">${vo.slice(0, 8).map(([a, b]) => `<li>${esc(a)} = ${esc(b)}</li>`).join('')}${vo.length > 8 ? '<li>…</li>' : ''}</ul><button class="btn" id="ftVoc">${ic('plus')} Udělat z nich vlastní lekci</button></section>`; }
    if (!h) {
      const few = t.replace(/\s/g, '').length < 12;
      h = `<section class="ftsec"><h3>Nepoznal jsem, o co jde</h3><p class="small">${few ? 'Na fotce jsem skoro nic nepřečetl. Vyfoť úlohu zblízka, rovně a s dobrým světlem.' : 'Text jsem přečetl, ale nenašel jsem v něm známé učivo. Zkus text nahoře opravit, nebo vyber téma ručně.'} Ručně psané příklady čtu hůř než tištěné.</p><div class="row wrap" style="gap:8px;margin-top:8px"><button class="btn sm" data-fs="ma">${MATH.badge()} Matematika</button><button class="btn sm" data-fs="cz">${CESTINA.badge()} Čeština</button><button class="btn sm" data-fs="dj">${DEJEPIS.badge()} Dějepis</button><button class="btn sm" data-fs="pr">${PRIRODOPIS.badge()} Přírodopis</button></div></section>`;
    }
    box.innerHTML = h;
    const c = $('#ftCalc'); if (c) c.onclick = () => { const items = cur.found.m.items.slice(); closeOverlay(); if (V.lang !== 'ma') switchLang('ma'); MATH.openCustom(items, 'Příklady z fotky'); };
    $$('#ftRes [data-fg]').forEach(b => { b.onclick = () => { const s = b.dataset.fg, id = b.dataset.id; closeOverlay(); if (V.lang !== s) switchLang(s); MODS[s].practice(id); }; });
    $$('#ftRes [data-fh]').forEach(b => { b.onclick = () => { const s = b.dataset.fh, id = b.dataset.id; closeOverlay(); if (V.lang !== s) switchLang(s); MODS[s].howTo(id); }; });
    $$('#ftRes [data-fs]').forEach(b => { b.onclick = () => { close(); switchLang(b.dataset.fs); }; });
    $$('#ftRes [data-fnow]').forEach(b => { b.onclick = () => { const sid = b.dataset.fnow, M = MODS[sid], p = CUR(), k = p.id + '_' + sid; S.progress[k] = S.progress[k] || { pid: p.id, lang: sid, topics: {}, tests: [], now: null, updatedAt: 0 }; S.progress[k].now = { id: b.dataset.id, note: 'Podle fotky', at: Date.now() }; S.progress[k].updatedAt = Date.now(); save(); toast(`Uloženo – na stránce ${M.name} to najdeš nahoře.`); b.disabled = true; }; });
    const n = $('#ftNow'); if (n) n.onclick = () => { const p = CUR(), k = p.id + '_' + czid; S.progress[k] = S.progress[k] || { pid: p.id, lang: czid, topics: {}, tests: [], now: null, updatedAt: 0 }; S.progress[k].now = { id: cz[0], note: 'Podle fotky', at: Date.now() }; S.progress[k].updatedAt = Date.now(); save(); toast('Uloženo – na stránce Čeština to najdeš nahoře.'); n.disabled = true; };
    const v = $('#ftVoc'); if (v) v.onclick = () => {
      const pairs = cur.found.vo, lg = guessLang(pairs);
      closeOverlay(); if (V.lang !== lg) { const p = CUR(); if (!p.langs.includes(lg)) p.langs = p.langs.concat(lg); switchLang(lg); }
      dlgCustom();
      setTimeout(() => { const x = $('#cuX'), tt = $('#cuT'); if (tt && !tt.value) tt.value = 'Slovíčka z fotky'; if (x) { x.value = pairs.map(([a, b]) => `${a} = ${b}`).join('\n'); x.dispatchEvent(new Event('input')); } const lb = $(`#cuL [data-v="${lg}"]`); if (lb) lb.click(); }, 60);
    };
  }
  const btn = (subj, label) => `<button class="pill ftbtn" data-act="foto" data-subj="${subj}">${ic('device')} ${label || 'Vyfotit úlohu'}</button>`;
  const acts = { foto: el => pick(el.dataset.subj || 'auto') };
  return { pick, btn, acts, _: { mathAnalyze, czAnalyze, knowAnalyze, vocabAnalyze, mathLine, getWorker, prep } };
})();
Object.assign(ACT, Foto.acts);
