'use strict';
/* ---------- Rodinný expres – Práce (soukromé: správce rodiny a kdo má právo „Práce“) ----------
   Firmy: Myčka (Wash Technology 1 s.r.o.) a Fashion Avenue. Ke každé měsíční uzávěrka podle toho, jak se opravdu dělá:
   faktury za měsíc se ve Fakturoidu vystavují až po jeho konci (DUZP = poslední den měsíce, vystavení zhruba do 10.),
   kolem 15. jdou účetní „<Měsíc> doklady“ (naskenované doklady), účetní pošle přiznání DPH a kontrolní hlášení,
   to se podá datovkou a zaplatí do 23. (lhůta 25.), potom protokol JMHZ z datovky a nespárované platby.
   Databáze měsíců: u každého měsíce kroky, souhrn z Fakturoidu (server expres-prace, jen čtení), doklady (skeny → PDF),
   přehled vkladů hotovosti, DPH, poznámka a co se kdy odeslalo účetní. Balíček pro účetní jde odeslat jedním tlačítkem.
   SOUKROMÍ: nic z toho není v rodinných datech (S.custom) – data jsou jen v tomto zařízení (localStorage, skeny v IndexedDB).
   Připomínky jdou přes rodinný server (expres_fam_note) jen lidem s právem Práce a bez částek. */
const Prace = (() => {
  const FN = 'expres-prace';
  const START = '2026-11'; /* první uzávěrka v aplikaci – starší měsíce se neukazují jako zmeškané */
  const pad = n => String(n).padStart(2, '0');
  const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const today = () => dk(Date.now());
  const mOf = day => String(day).slice(0, 7);
  const mAdd = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  const closing = () => mAdd(mOf(today()), -1); /* uzávěrka = minulý měsíc */
  const MN = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
  const MLOC = ['lednu', 'únoru', 'březnu', 'dubnu', 'květnu', 'červnu', 'červenci', 'srpnu', 'září', 'říjnu', 'listopadu', 'prosinci'];
  const MGEN = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
  const mWord = m => MN[+m.slice(5) - 1];
  const mLoc = m => MLOC[+m.slice(5) - 1];
  const mGen = m => MGEN[+m.slice(5) - 1];
  const mName = m => `${mWord(m)} ${m.slice(0, 4)}`;
  const mCap = m => { const s = mWord(m); return s[0].toUpperCase() + s.slice(1); };
  const fD = s => { if (!s) return ''; const [, mo, d] = String(s).split('-').map(Number); return `${d}. ${mo}.`; };
  const fDY = s => { if (!s) return ''; const [y, mo, d] = String(s).split('-').map(Number); return `${d}. ${mo}. ${y}`; };
  const daysTo = day => Math.round((new Date(day + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5);
  const kc = n => (Math.round((+n || 0) * 100) / 100).toLocaleString('cs-CZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Kč';
  const kc0 = n => Math.round(+n || 0).toLocaleString('cs-CZ') + ' Kč';
  const cz = n => (Math.round((+n || 0) * 100) / 100).toFixed(2).replace('.', ',');
  const size = b => (b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' kB');
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const fileSafe = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ._-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'doklad';

  /* ---------- výchozí firmy a kroky ---------- */
  const FIRMS0 = [
    { id: 'myc', name: 'Myčka', full: 'Wash Technology 1 s.r.o.', emo: '🚗', col: '#1c7ed6', acc: '', accName: '',fak: '', eshop: '' },
    { id: 'fa', name: 'Fashion Avenue', full: 'Fashion Avenue', emo: '👗', col: '#c2255c', acc: '', accName: '',fak: '', eshop: '' },
  ];
  const st = (id, emo, t, day, k, note) => ({ id, emo, t, day, k, note: note || '' });
  const STEPS0 = {
    myc: [
      st('fakt', '🧾', 'Faktury za měsíc vystavené ve Fakturoidu', 10, 'bill', 'Fakturuje se po skončení měsíce, DUZP je poslední den měsíce.'),
      st('kontrola', '🔎', 'Kontrola Fakturoidu a souhrn pro účetní', 10, 'fak', 'Nezaplacené, chybějící čísla, nespárované platby.'),
      st('doklady', '📷', 'Doklady naskenované', 12, 'docs', 'Účtenky, přijaté faktury, pokladní doklady.'),
      st('hotovost', '💵', 'Soupis hotovosti k odvozu do banky', 12, 'cash', 'Účetní z něj má přehled vkladů.'),
      st('ucetni', '📨', 'Doklady a souhrn odeslané účetní', 15, 'send', '„<Měsíc> doklady“ – jako dosud.'),
      st('dph', '🏛️', 'DPH a kontrolní hlášení podané datovkou a zaplacené', 23, 'dph', 'Účetní pošle přiznání a příkaz k úhradě kolem 18. Zákonná lhůta je 25.'),
      st('jmhz', '👷', 'Protokol JMHZ z datovky přeposlaný účetní', 25, 'jmhz', 'JMHZ se podává ČSSZ do 20. dne, protokol o kompletnosti přijde do datovky.'),
      st('parovani', '🔗', 'Nespárované platby vyřešené s účetní', 0, 'pair', ''),
    ],
    fa: [
      st('import', '🛍️', 'Import faktur z e-shopu', 8, 'eshop', ''),
      st('faktury', '📨', 'Všechny prodejní faktury odeslané účetní', 10, 'send', ''),
    ],
  };
  const KINDS = { bill: 'Faktury ve Fakturoidu', fak: 'Kontrola Fakturoidu', docs: 'Doklady', cash: 'Hotovost', send: 'Odeslání účetní', dph: 'DPH', jmhz: 'JMHZ', pair: 'Nespárované platby', eshop: 'E-shop', '': 'Jiné' };

  /* ---------- soukromé úložiště (jen toto zařízení) ---------- */
  const KEY = () => 'jx1:prace:' + (typeof Sync !== 'undefined' && Sync.code ? Sync.code : 'x');
  let D = null, DK = '';
  function norm(o) {
    o = o && typeof o === 'object' ? o : {};
    const firms = Array.isArray(o.firms) && o.firms.length ? o.firms : FIRMS0.map(f => Object.assign({}, f));
    const steps = o.steps && typeof o.steps === 'object' ? o.steps : {};
    for (const f of firms) if (!Array.isArray(steps[f.id])) steps[f.id] = (STEPS0[f.id] || []).map(s => Object.assign({}, s));
    const obj = k => (o[k] && typeof o[k] === 'object' ? o[k] : {});
    return { v: 1, firms, steps, done: obj('done'), cash: obj('cash'), docs: obj('docs'), months: obj('months'), sent: obj('sent'), me: obj('me'), fak: o.fak && o.fak.blob ? o.fak : null, fakLast: obj('fakLast'), updatedAt: o.updatedAt || 0 };
  }
  function data() { const k = KEY(); if (!D || DK !== k) { let o = null; try { o = JSON.parse(lsGet(k) || 'null'); } catch (e) { o = null; } D = norm(o); DK = k; } return D; }
  function save() { const d = data(); d.updatedAt = Date.now(); if (!lsSet(KEY(), JSON.stringify(d))) toast('Práci se nepovedlo uložit – v zařízení je málo místa.'); planSoon(); }
  const firms = () => data().firms.filter(f => !f.off);
  const firmOf = id => data().firms.find(f => f.id === id) || null;
  const steps = f => data().steps[f.id] || [];

  /* ---------- kdo smí ---------- */
  const can = p => typeof Acct !== 'undefined' && !!Acct.can('prace', p || CUR());
  const team = () => profilesList().filter(p => p.age === 'adult' && can(p));
  const meName = () => (CUR() ? CUR().name : '');
  const login = () => { const m = typeof Acct !== 'undefined' ? Acct.mine() : null; return m && m.t ? m : null; };
  const sign = () => { const m = login(), k = m ? m.l : 'x'; return (data().me[k] || {}).sign || meName(); };

  /* ---------- měsíc a kroky ---------- */
  const mk = (f, m) => `${f}|${m}`;
  const dueOf = (m, s) => { if (!s.day) return ''; const nm = mAdd(m, 1), last = new Date(+nm.slice(0, 4), +nm.slice(5), 0).getDate(); return `${nm}-${pad(Math.min(+s.day, last))}`; };
  const doneRec = (f, m, s) => data().done[`${f}|${m}|${s}`];
  const sentOf = (f, m) => data().sent[mk(f, m)] || [];
  const docsOf = (f, m) => Object.values(data().docs).filter(x => x && !x.del && x.f === f && x.m === m).sort((a, b) => (a.at || 0) - (b.at || 0));
  const cashOf = (f, m) => Object.values(data().cash).filter(x => x && !x.del && x.f === f && (x.m || mOf(x.d)) === m).sort((a, b) => String(a.d).localeCompare(String(b.d)));
  const fakLast = (f, m) => data().fakLast[mk(f, m)] || null;
  const monthRec = (f, m) => data().months[mk(f, m)] || {};
  const DEN = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
  const cashSum = c => DEN.reduce((s, d) => s + d * (+(c.den || {})[d] || 0), 0);
  function isDone(f, m, s) {
    const r = doneRec(f, m, s.id); if (r) return !!r.on;
    if (s.k === 'send') return sentOf(f, m).length > 0; /* odesláno z aplikace = hotovo */
    return false;
  }
  function setDone(f, m, sid, on) { data().done[`${f}|${m}|${sid}`] = { on: !!on, at: Date.now(), by: meName() }; save(); }
  function info(f, m, s) {
    const due = dueOf(m, s), done = isDone(f.id, m, s), late = !done && !!due && today() > due, soon = !done && !!due && !late && daysTo(due) <= 3;
    return { s, due, done, late, soon };
  }
  const unpairedOf = fl => (fl && fl.s && fl.s.todos ? fl.s.todos.filter(t => /unpaired|nesp/i.test(t.name + ' ' + t.t)).reduce((a, t) => a + t.n, 0) : 0);
  function subOf(f, m, s) {
    const fl = fakLast(f.id, m), bits = [];
    if (s.k === 'bill') { if (fl) bits.push(fl.s.inv.n ? `${fl.s.inv.n} faktur · ${kc(fl.s.inv.total)}${fl.s.inv.issued.length ? ' · vystavené ' + fl.s.inv.issued.map(fD).join(', ') : ''}` : `Ve Fakturoidu zatím žádné faktury za ${mWord(m)}`); else if (data().fak && f.fak) bits.push('Otevřete kontrolu – načte se z Fakturoidu.'); }
    if (s.k === 'fak' && fl) { const x = fl.s; bits.push(`nezaplaceno ${x.inv.unpaid.n}`); if (x.inv.gaps.length) bits.push(`⚠️ chybí čísla: ${x.inv.gaps.slice(0, 3).join(', ')}${x.inv.gaps.length > 3 ? '…' : ''}`); if (x.overdue.n) bits.push(`po splatnosti celkem ${x.overdue.n}`); }
    if (s.k === 'docs') { const n = docsOf(f.id, m).length; bits.push(n ? `${n} ${n === 1 ? 'doklad' : n < 5 ? 'doklady' : 'dokladů'}` : 'zatím nic'); }
    if (s.k === 'cash') { const c = cashOf(f.id, m); if (c.length) bits.push(`${c.length} ${c.length === 1 ? 'soupis' : c.length < 5 ? 'soupisy' : 'soupisů'} · ${kc0(c.reduce((a, x) => a + cashSum(x), 0))}`); }
    if (s.k === 'send') { const sl = sentOf(f.id, m); if (sl.length) { const l = sl[sl.length - 1]; bits.push(`odesláno ${fD(dk(l.at))} (${l.n} příloh, ${l.by || ''})`); } }
    if (s.k === 'dph') { const r = monthRec(f.id, m); if (r.dph) bits.push(`k platbě ${kc0(r.dph)}`); }
    if (s.k === 'pair') { const u = unpairedOf(fl); if (u) bits.push(`ve Fakturoidu ${u} nespárovaných plateb`); }
    const r = doneRec(f.id, m, s.id); if (r && r.on) bits.push(`✓ ${r.by || ''} ${fD(dk(r.at))}`);
    return bits.filter(Boolean).join(' · ');
  }
  function progress(f, m) { const L = steps(f).map(s => info(f, m, s)); return { n: L.length, done: L.filter(x => x.done).length, late: L.filter(x => x.late).length, soon: L.filter(x => x.soon).length, list: L }; }

  /* ---------- server (Fakturoid, e-mail) ---------- */
  async function fn(op, body, files) {
    const m = login(); if (!m || !Sync.linked) throw new Error('Na Práci je potřeba být přihlášený v rodině.');
    if (navigator.onLine === false) throw new Error('Na tohle je potřeba internet.');
    const base = Object.assign({ op, login: m.l, tok: m.t, code: Sync.code }, body || {});
    let opt;
    if (files) { const fd = new FormData(); fd.append('json', JSON.stringify(base)); files.forEach((x, i) => fd.append('f' + i, x.blob, x.name)); opt = { method: 'POST', headers: { apikey: Sync.cfg().key }, body: fd }; }
    else opt = { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: Sync.cfg().key }, body: JSON.stringify(base) };
    let r;
    try { r = await fetch(Sync.cfg().url + '/functions/v1/' + FN, Object.assign(opt, { credentials: 'omit' })); } catch (e) { throw new Error('Server neodpovídá. Zkuste to za chvíli.'); }
    let j = null; try { j = await r.json(); } catch (e) { j = null; }
    if (r.status === 403) throw new Error(j && j.err === 'perm' ? 'K Práci nemáte přístup.' : 'Přihlášení vypršelo – přihlaste se znovu.');
    if (!j) throw new Error('Server neodpovídá. Zkuste to za chvíli.');
    return j;
  }
  async function loadMonth(f, m) {
    const d = data(); if (!d.fak || !f.fak) return null;
    const j = await fn('month', { blob: d.fak.blob, slug: f.fak, month: m });
    if (!j.ok) { if (j.relink) { d.fak = null; save(); } throw new Error(j.err || 'Fakturoid se nepodařilo načíst.'); }
    d.fakLast[mk(f.id, m)] = { s: j.s, at: j.at || Date.now() }; save();
    return d.fakLast[mk(f.id, m)];
  }
  let mailI = null;
  async function mailInfo() { if (mailI && Date.now() - mailI.at < 10 * 60e3) return mailI; try { const j = await fn('mailinfo'); mailI = { ok: !!(j && j.ok && j.mail), from: (j && j.from) || '', at: Date.now() }; } catch (e) { mailI = { ok: false, from: '', at: Date.now() }; } return mailI; }

  /* ---------- skeny: soubory v IndexedDB (jen toto zařízení) ---------- */
  let dbP = null;
  function idb() {
    if (!dbP) dbP = new Promise((res, rej) => { const r = indexedDB.open('jx-prace', 1); r.onupgradeneeded = () => r.result.createObjectStore('docs'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    return dbP;
  }
  const tx = async (mode, fnc) => { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('docs', mode), s = t.objectStore('docs'); let out; const q = fnc(s); if (q) q.onsuccess = () => { out = q.result; }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }); };
  const blobPut = (id, b) => tx('readwrite', s => s.put(b, id));
  const blobGet = id => tx('readonly', s => s.get(id));
  const blobDel = id => tx('readwrite', s => s.delete(id));

  /* fotka → vyčištěná stránka (JPEG); černobíle: odstíny šedi a bílý papír */
  async function page(file, bw) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const sc = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * sc)), h = Math.max(1, Math.round(img.naturalHeight * sc));
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
      if (bw) {
        const id = x.getImageData(0, 0, w, h), p = id.data, hist = new Uint32Array(256);
        for (let i = 0; i < p.length; i += 4) { const g = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000 | 0; p[i] = g; hist[g]++; }
        const tot = w * h; let lo = 0, hi = 255, a = 0;
        for (let v = 0; v < 256; v++) { a += hist[v]; if (a > tot * 0.01) { lo = v; break; } }
        a = 0; for (let v = 255; v >= 0; v--) { a += hist[v]; if (a > tot * 0.3) { hi = v; break; } }
        if (hi - lo < 40) { lo = Math.max(0, hi - 120); }
        const lut = new Uint8ClampedArray(256);
        for (let v = 0; v < 256; v++) { const t = (v - lo) / Math.max(1, hi - lo); lut[v] = t <= 0 ? 0 : t >= 1 ? 255 : Math.round(255 * Math.pow(t, 1.4)); }
        for (let i = 0; i < p.length; i += 4) { const g = lut[p[i]]; p[i] = p[i + 1] = p[i + 2] = g; }
        x.putImageData(id, 0, 0);
      }
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', bw ? 0.62 : 0.74));
      return { blob, w, h, thumb: c.toDataURL('image/jpeg', 0.3).length < 60000 ? c.toDataURL('image/jpeg', 0.3) : '' };
    } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
  }
  /* stránky (JPEG) → PDF A4, každá fotka na celou stránku */
  async function pdf(pages) {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = v => { const u = typeof v === 'string' ? enc.encode(v) : v; parts.push(u); len += u.length; };
    push('%PDF-1.4\n%âãÏÓ\n');
    const n = pages.length, kids = [];
    for (let i = 0; i < n; i++) kids.push(`${3 + i * 3} 0 R`);
    offs[1] = len; push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    offs[2] = len; push(`2 0 obj\n<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${n} >>\nendobj\n`);
    for (let i = 0; i < n; i++) {
      const pg = pages[i], land = pg.w > pg.h, W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89, s = Math.min(W / pg.w, H / pg.h), dw = pg.w * s, dh = pg.h * s;
      const P = 3 + i * 3, C = P + 1, I = P + 2, cs = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${((W - dw) / 2).toFixed(2)} ${((H - dh) / 2).toFixed(2)} cm /Im0 Do Q\n`;
      const jpg = new Uint8Array(await pg.blob.arrayBuffer());
      offs[P] = len; push(`${P} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${I} 0 R >> >> /Contents ${C} 0 R >>\nendobj\n`);
      offs[C] = len; push(`${C} 0 obj\n<< /Length ${enc.encode(cs).length} >>\nstream\n${cs}endstream\nendobj\n`);
      offs[I] = len; push(`${I} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); push(jpg); push('\nendstream\nendobj\n');
    }
    const total = 3 + n * 3, xref = len;
    let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) x += `${String(offs[i]).padStart(10, '0')} 00000 n \n`;
    push(x + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  /* ZIP bez komprese (PDF a fotky už zkomprimované jsou); názvy v UTF-8 */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  async function zip(files) {
    const enc = new TextEncoder(), chunks = [], central = []; let off = 0;
    const t = new Date(), tm = ((t.getHours() << 11) | (t.getMinutes() << 5) | (t.getSeconds() >> 1)) & 0xFFFF, dt = (((t.getFullYear() - 1980) << 9) | ((t.getMonth() + 1) << 5) | t.getDate()) & 0xFFFF;
    for (const f of files) {
      const data = new Uint8Array(await f.blob.arrayBuffer()), name = enc.encode(f.name), crc = crc32(data);
      const L = new DataView(new ArrayBuffer(30));
      L.setUint32(0, 0x04034b50, true); L.setUint16(4, 20, true); L.setUint16(6, 0x0800, true); L.setUint16(10, tm, true); L.setUint16(12, dt, true);
      L.setUint32(14, crc, true); L.setUint32(18, data.length, true); L.setUint32(22, data.length, true); L.setUint16(26, name.length, true);
      chunks.push(new Uint8Array(L.buffer), name, data);
      const C = new DataView(new ArrayBuffer(46));
      C.setUint32(0, 0x02014b50, true); C.setUint16(4, 20, true); C.setUint16(6, 20, true); C.setUint16(8, 0x0800, true); C.setUint16(12, tm, true); C.setUint16(14, dt, true);
      C.setUint32(16, crc, true); C.setUint32(20, data.length, true); C.setUint32(24, data.length, true); C.setUint16(28, name.length, true); C.setUint32(42, off, true);
      central.push(new Uint8Array(C.buffer), name);
      off += 30 + name.length + data.length;
    }
    const cd = central.reduce((s, u) => s + u.length, 0), E = new DataView(new ArrayBuffer(22));
    E.setUint32(0, 0x06054b50, true); E.setUint16(8, files.length, true); E.setUint16(10, files.length, true); E.setUint32(12, cd, true); E.setUint32(16, off, true);
    return new Blob([...chunks, ...central, new Uint8Array(E.buffer)], { type: 'application/zip' });
  }
  function download(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }

  /* ---------- texty pro účetní ---------- */
  const STN = { open: 'vystavená', sent: 'odeslaná', overdue: 'po splatnosti', paid: 'zaplacená', cancelled: 'stornovaná', uncollectible: 'nedobytná' };
  const PMN = { bank: 'převodem', cash: 'hotově', card: 'kartou', cod: 'dobírka', paypal: 'PayPal', custom: 'jinak' };
  function fakText(s) {
    const x = s.inv, L = [`Faktury za ${mName(s.month)} (DUZP v ${mLoc(s.month)}${x.issued.length ? ', vystavené ' + x.issued.map(fDY).join(', ') : ''}): ${x.n}`];
    if (x.n) L.push(`Základ ${kc(x.base)}, DPH ${kc(x.total - x.base)}, celkem ${kc(x.total)}.`);
    for (const v of x.vat) L.push(`DPH ${v.rate} %: základ ${kc(v.base)}, daň ${kc(v.vat)}`);
    if (x.cash.n) L.push(`Placené hotově: ${x.cash.n} (${kc(x.cash.sum)}).`);
    if (x.unpaid.n) L.push(`Zatím nezaplacené: ${x.unpaid.n} (${kc(x.unpaid.sum)}).`);
    if (x.cancelled) L.push(`Stornované: ${x.cancelled}.`);
    return L.join('\n');
  }
  function fakCsv(s) {
    const q = c => { c = String(c == null ? '' : c); return /[;"\r\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c; };
    const rows = [['Číslo', 'Odběratel', 'Vystaveno', 'DUZP', 'Základ', 'DPH', 'Celkem', 'Stav', 'Úhrada']];
    for (const x of s.inv.all) rows.push([x.n, x.c, fDY(x.iss), fDY(x.d), cz(x.b), cz(x.v), cz(x.t), STN[x.st] || x.st, PMN[x.pm] || x.pm]);
    rows.push([], ['Celkem', `${s.inv.n} faktur`, '', '', cz(s.inv.base), cz(s.inv.total - s.inv.base), cz(s.inv.total)]);
    for (const v of s.inv.vat) rows.push([`DPH ${v.rate} %`, '', '', '', cz(v.base), cz(v.vat), cz(v.base + v.vat)]);
    return '﻿' + rows.map(r => r.map(q).join(';')).join('\r\n') + '\r\n';
  }
  function cashText(list) {
    if (!list.length) return '';
    const L = ['Přehled vkladů hotovosti:'];
    for (const c of list) L.push(`${fDY(c.d)}: ${kc0(cashSum(c))}${c.note ? ' – ' + c.note : ''}`);
    if (list.length > 1) L.push(`Celkem: ${kc0(list.reduce((a, c) => a + cashSum(c), 0))}`);
    return L.join('\n');
  }
  function cashOne(c, f) {
    const L = [`Soupis hotovosti – ${f.full || f.name}`, `Datum: ${fDY(c.d)}${c.note ? ' · ' + c.note : ''}`, ''];
    for (const d of DEN) { const n = +(c.den || {})[d] || 0; if (n) L.push(`${d >= 100 ? 'bankovky' : 'mince'} ${d.toLocaleString('cs-CZ')} Kč × ${n} = ${(d * n).toLocaleString('cs-CZ')} Kč`); }
    L.push('', `Celkem: ${kc0(cashSum(c))}`, `Sepsal(a): ${c.by || ''}`);
    return L.join('\n');
  }
  const hello = () => { const h = new Date().getHours(); return h < 12 ? 'Příjemný den' : h < 18 ? 'Příjemné odpoledne' : 'Příjemný večer'; };
  function mailBody(f, m) {
    const fl = fakLast(f.id, m), c = cashOf(f.id, m), parts = [`Dobrý den${f.accName ? ' ' + f.accName : ''},`, '', `posílám doklady za ${mWord(m)}.`];
    if (fl && fl.s.inv.n) parts.push('', fakText(fl.s));
    if (c.length) parts.push('', cashText(c));
    const note = (monthRec(f.id, m).note || '').trim(); if (note) parts.push('', note);
    parts.push('', hello(), sign());
    return parts.join('\n');
  }

  /* ---------- připomínky (rodinný server, jen lidem s Prací) ---------- */
  const nid = s => String(s).toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 80);
  async function note(id, to, title, body, at) {
    if (!Sync.linked || navigator.onLine === false) return;
    try { await Sync.rpc('expres_fam_note', { p_code: Sync.code, p_id: nid(id), p_to: to, p_kind: 'task', p_title: String(title).slice(0, 90), p_body: String(body || '').slice(0, 240), p_url: './?prace', p_at: new Date(Math.max(at, Date.now() + 60e3)).toISOString() }); } catch (e) { /* nic */ }
  }
  async function unnote(id) { if (!Sync.linked || navigator.onLine === false) return; try { await Sync.rpc('expres_fam_note_del', { p_code: Sync.code, p_id: nid(id) }); } catch (e) { /* nic */ } }
  function plan() {
    if (!Sync.linked || navigator.onLine === false || !can()) return;
    const m = closing(), who = team().map(p => p.id);
    const sig = today() + '|' + who.join(',') + '|' + firms().map(f => steps(f).map(s => s.id + s.day + (isDone(f.id, m, s) ? 1 : 0)).join(',')).join(';');
    if (lsGet('jx1:prplan') === sig) return;
    lsSet('jx1:prplan', sig);
    for (const f of firms()) for (const s of steps(f)) {
      const due = dueOf(m, s); if (!due) continue;
      const done = isDone(f.id, m, s);
      for (const pid of who) for (const [w, at, txt] of [['a', new Date(`${due}T08:00:00`).getTime() - 3 * 864e5, `Za ${mWord(m)} – do ${fD(due)} (za 3 dny).`], ['b', new Date(`${due}T08:00:00`).getTime(), `Za ${mWord(m)} – dnes je termín.`]]) {
        const id = `pr:${f.id}:${s.id}:${m.replace('-', '')}:${w}:${pid}`;
        if (!done && at > Date.now()) note(id, pid, `💼 ${f.name}: ${s.t}`, txt, at); else unnote(id);
      }
    }
  }
  let planT = 0;
  const planSoon = () => { clearTimeout(planT); planT = setTimeout(plan, 1500); };

  /* ---------- zobrazení ---------- */
  const chip = (i) => (i.done ? '' : !i.due ? '' : `<span class="prdue${i.late ? ' late' : i.soon ? ' soon' : ''}">${i.late ? 'po termínu · ' : ''}do ${fD(i.due)}</span>`);
  function toolBtn(f, m, s) {
    const a = `data-f="${esc(f.id)}" data-m="${m}"`;
    if (s.k === 'bill' || s.k === 'fak' || s.k === 'pair') return `<button class="btn sm ghost" data-act="prFak" ${a}>🔎 Fakturoid</button>`;
    if (s.k === 'docs') return `<button class="btn sm ghost" data-act="prScan" ${a}>📷 Skenovat</button>`;
    if (s.k === 'cash') return `<button class="btn sm ghost" data-act="prCash" ${a}>💵 Soupis</button>`;
    if (s.k === 'send') return `<button class="btn sm ghost" data-act="prPack" ${a}>📨 Balíček</button>`;
    if (s.k === 'dph') return `<button class="btn sm ghost" data-act="prDph" ${a}>Částka</button>`;
    if (s.k === 'eshop') return f.eshop ? `<a class="btn sm ghost" href="${esc(f.eshop)}" target="_blank" rel="noopener">Otevřít e-shop</a>` : `<button class="btn sm ghost" data-act="prFirm" data-f="${esc(f.id)}">Odkaz na e-shop</button>`;
    return '';
  }
  function stepRow(f, m, i) {
    const s = i.s, sub = subOf(f, m, s);
    return `<div class="prrow${i.done ? ' done' : ''}${i.late ? ' late' : ''}"><button class="rzck" data-act="prTick" data-f="${esc(f.id)}" data-m="${m}" data-s="${esc(s.id)}" aria-pressed="${i.done}" aria-label="${i.done ? 'Zrušit hotovo' : 'Hotovo'}: ${esc(s.t)}">${ic('check')}</button>
      <div class="grow"><b><span aria-hidden="true">${esc(s.emo || '•')}</span> ${esc(s.t)}</b> ${chip(i)}${sub ? `<span class="small mut prsub">${esc(sub)}</span>` : ''}</div><div class="prtool">${toolBtn(f, m, s)}</div></div>`;
  }
  function firmCard(f, m) {
    const p = progress(f, m), pct = p.n ? Math.round(100 * p.done / p.n) : 0;
    return `<section class="prfirm" style="--fc:${esc(f.col || '#1c7ed6')}"><div class="row prhead"><span class="premo" aria-hidden="true">${esc(f.emo || '🏢')}</span><div class="grow"><h3>${esc(f.name)}</h3><span class="small mut">${esc(f.full || '')}</span></div>
      <button class="btn sm ghost" data-act="prFirm" data-f="${esc(f.id)}" aria-label="Nastavení – ${esc(f.name)}">${ic('cog')}</button></div>
      <div class="row prmon"><b class="grow">Uzávěrka za ${esc(mName(m))}</b><span class="small mut">${p.done} z ${p.n}</span></div><div class="mbar"><i style="width:${pct}%"></i></div>
      <div class="prsteps">${p.list.map(i => stepRow(f, m, i)).join('')}</div>
      <div class="acts prfa"><button class="btn sm" data-act="prMonth" data-f="${esc(f.id)}" data-m="${m}">Celý měsíc</button><button class="btn sm ghost" data-act="prScan" data-f="${esc(f.id)}" data-m="${m}">📷 Skenovat doklad</button></div></section>`;
  }
  function monthsTable() {
    const ms = [], cur = mOf(today()); for (let i = 0; i < 12; i++) ms.push(mAdd(cur, -i));
    const F = firms();
    const cell = (f, m) => {
      const p = progress(f, m), sl = sentOf(f.id, m), any = p.done || docsOf(f.id, m).length || cashOf(f.id, m).length || fakLast(f.id, m) || sl.length;
      const late = p.late && m >= START, t = !any ? (m < START ? '—' : late ? 'čeká' : '—') : p.done === p.n ? '✓ hotovo' : `${p.done}/${p.n}${late ? ' ⚠️' : ''}`;
      return `<td><button class="prcell${p.done === p.n && any ? ' ok' : late ? ' late' : ''}" data-act="prMonth" data-f="${esc(f.id)}" data-m="${m}" aria-label="${esc(f.name)}, ${esc(mName(m))}: ${esc(t)}">${esc(t)}${sl.length ? '<span class="small"> 📨</span>' : ''}</button></td>`;
    };
    return `<section class="sec"><h2>Měsíce</h2><p class="small mut">U každého měsíce je vidět, co je hotové a co se odeslalo účetní. Klepnutím otevřete náhled.</p><div class="prtw"><table class="prtbl"><thead><tr><th>Měsíc</th>${F.map(f => `<th>${esc(f.emo || '')} ${esc(f.name)}</th>`).join('')}</tr></thead><tbody>${ms.map(m => `<tr><th>${esc(mName(m))}</th>${F.map(f => cell(f, m)).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  }
  function settingsHTML() {
    const d = data(), t = team();
    const fak = d.fak ? `<p>Připojeno${d.fak.user ? ' (' + esc(d.fak.user) + ')' : ''}: ${d.fak.accounts.map(a => esc(a.name)).join(', ') || 'bez účtů'}.</p><div class="acts"><button class="btn sm ghost" data-act="prFakOff">Odpojit Fakturoid</button></div>` : `<p class="small mut">Souhrn za měsíc, nezaplacené faktury, chybějící čísla a nespárované platby rovnou v aplikaci. Jen čtení – ve Fakturoidu se nic nemění.</p><div class="acts"><button class="btn sm" data-act="prFakOn">Připojit Fakturoid</button></div>`;
    return `<section class="sec"><h2>Nastavení Práce</h2>
      <div class="prset"><h3>🧾 Fakturoid</h3>${fak}</div>
      <div class="prset"><h3>🔒 Kdo Práci vidí</h3><p>${t.length ? esc(t.map(p => p.name).join(' a ')) : 'jen správce'}. Ostatní ji v aplikaci nevidí a její data nejsou v rodinných datech.${Acct.isAdmin() ? ' Měnit to jde v Rodině → Přístupy (Kdo co smí).' : ''}</p>
      <p class="small mut">Data Práce (kroky, skeny, soupisy) jsou zatím uložená jen v tomto zařízení. Sdílení mezi vámi a Zuzanou zapne úložiště Práce na serveru.</p></div>
      <div class="prset"><h3>✍️ Podpis v e-mailech</h3><div class="row" style="gap:8px"><input class="inp grow" id="prSign" value="${esc(sign())}" maxlength="60" aria-label="Podpis v e-mailech"><button class="btn sm" data-act="prSignSave">Uložit</button></div></div></section>`;
  }
  function overview() {
    const m = closing(), t = team();
    return `<div class="row" style="align-items:center"><h1 class="grow">Práce</h1><span class="prlock small">🔒 ${t.length ? esc(t.map(p => p.name).join(' a ')) : 'soukromé'}</span></div>
      ${firms().map(f => firmCard(f, m)).join('')}${monthsTable()}${settingsHTML()}`;
  }
  function monthView(f, m) {
    const p = progress(f, m), fl = fakLast(f.id, m), docs = docsOf(f.id, m), cash = cashOf(f.id, m), sl = sentOf(f.id, m), r = monthRec(f.id, m);
    const a = `data-f="${esc(f.id)}" data-m="${m}"`;
    const fakBox = !data().fak ? `<p class="small mut">Fakturoid není připojený.</p><button class="btn sm" data-act="prFakOn">Připojit Fakturoid</button>`
      : !f.fak ? `<p class="small mut">Vyberte, který účet ve Fakturoidu patří k firmě ${esc(f.name)}.</p><button class="btn sm" data-act="prFirm" data-f="${esc(f.id)}">Vybrat účet</button>`
      : fl ? `<div class="prkpis">${kpiH(fl.s.inv.n, 'faktur')}${kpiH(kc0(fl.s.inv.total), 'celkem s DPH')}${kpiH(kc0(fl.s.inv.total - fl.s.inv.base), 'DPH')}</div><p class="small mut">Načteno ${fD(dk(fl.at))} ${new Date(fl.at).toTimeString().slice(0, 5)}. DUZP v ${esc(mLoc(m))}${fl.s.inv.issued.length ? ', vystavené ' + fl.s.inv.issued.map(fD).join(', ') : ''}.</p><button class="btn sm" data-act="prFak" ${a}>Otevřít kontrolu</button>`
      : `<button class="btn sm" data-act="prFak" ${a}>Načíst z Fakturoidu</button>`;
    return `<div class="row" style="align-items:center;gap:8px"><button class="btn sm ghost" data-act="prBack" aria-label="Zpět na Práci">${ic('back')}</button><h1 class="grow">${esc(f.emo || '')} ${esc(f.name)} · ${esc(mName(m))}</h1></div>
      <div class="row prmnav"><button class="btn sm ghost" data-act="prMonth" data-f="${esc(f.id)}" data-m="${mAdd(m, -1)}">‹ ${esc(mName(mAdd(m, -1)))}</button><span class="grow"></span>${mAdd(m, 1) <= mOf(today()) ? `<button class="btn sm ghost" data-act="prMonth" data-f="${esc(f.id)}" data-m="${mAdd(m, 1)}">${esc(mName(mAdd(m, 1)))} ›</button>` : ''}</div>
      <section class="sec"><h2>Kroky <span class="small mut">${p.done} z ${p.n}</span></h2><div class="prsteps">${p.list.map(i => stepRow(f, m, i)).join('')}</div></section>
      <section class="sec"><h2>🧾 Faktury za ${esc(mWord(m))}</h2>${fakBox}</section>
      <section class="sec"><h2>📷 Doklady <span class="small mut">${docs.length}</span></h2>${docs.length ? `<div class="prdocs">${docs.map(x => `<div class="prdoc">${x.thumb ? `<img src="${esc(x.thumb)}" alt="">` : '<span class="prdi">📄</span>'}<div class="grow"><b>${esc(x.name)}</b><span class="small mut">${x.pages ? x.pages + ' str. · ' : ''}${size(x.size || 0)} · ${esc(x.by || '')} ${fD(dk(x.at))}</span></div><button class="btn sm ghost" data-act="prDocOpen" data-id="${esc(x.id)}">Zobrazit</button><button class="btn sm ghost" data-act="prDocDel" data-id="${esc(x.id)}" aria-label="Smazat ${esc(x.name)}">${ic('trash')}</button></div>`).join('')}</div>` : '<p class="small mut">Zatím žádné. Doklad vyfotíte tlačítkem Skenovat – uloží se jako PDF.</p>'}<div class="acts"><button class="btn sm" data-act="prScan" ${a}>📷 Skenovat doklad</button></div></section>
      <section class="sec"><h2>💵 Hotovost (přehled vkladů)</h2>${cash.length ? `<div class="prdocs">${cash.map(c => `<div class="prdoc"><span class="prdi">💵</span><div class="grow"><b>${fDY(c.d)} · ${kc0(cashSum(c))}</b><span class="small mut">${esc(c.note || '')} ${esc(c.by || '')}</span></div><button class="btn sm ghost" data-act="prCash" ${a} data-id="${esc(c.id)}">Otevřít</button></div>`).join('')}</div><p><b>Celkem ${kc0(cash.reduce((s, c) => s + cashSum(c), 0))}</b></p>` : '<p class="small mut">Zatím žádný soupis.</p>'}<div class="acts"><button class="btn sm ghost" data-act="prCash" ${a}>Nový soupis hotovosti</button></div></section>
      <section class="sec"><h2>🏛️ DPH</h2><p>${r.dph ? `K platbě <b>${kc0(r.dph)}</b>.` : 'Částku k platbě pošle účetní s přiznáním (kolem 18.).'} <button class="btn sm ghost" data-act="prDph" ${a}>${r.dph ? 'Změnit' : 'Zapsat částku'}</button></p></section>
      <section class="sec"><h2>📝 Poznámka pro účetní</h2><textarea class="inp" id="prNote" rows="3" maxlength="1500" placeholder="Co má účetní vědět (připojí se k e-mailu)">${esc(r.note || '')}</textarea><div class="acts"><button class="btn sm ghost" data-act="prNoteSave" ${a}>Uložit poznámku</button></div></section>
      <section class="sec"><h2>📨 Balíček pro účetní</h2>${sl.length ? `<p class="small">Odesláno: ${sl.map(l => `${fDY(dk(l.at))} ${esc(l.by || '')} (${l.n} příloh, ${size(l.size || 0)}${l.via === 'srv' ? '' : ', ' + esc(l.via || '')})`).join('; ')}</p>` : ''}<p class="small mut">Náhled e-mailu „${esc(mCap(m))} doklady“ s doklady, souhrnem faktur a přehledem vkladů. Komu: ${esc(f.acc || '–')}.</p><button class="btn" data-act="prPack" ${a}>Náhled a odeslání</button></section>`;
  }
  const kpiH = (v, l) => `<div class="kpi"><b>${esc(String(v))}</b><span>${esc(l)}</span></div>`;
  function view() {
    if (!can()) return '<p>Práce je soukromá.</p>';
    const f = V.prF ? firmOf(V.prF) : null;
    if (f && /^\d{4}-\d{2}$/.test(V.prM || '')) return monthView(f, V.prM);
    return overview();
  }
  function homeInfo() {
    if (!can()) return { lines: [], n: 0 };
    const m = closing(), lines = []; let n = 0;
    for (const f of firms()) {
      const p = progress(f, m), open = p.list.filter(x => !x.done);
      n += p.late + p.soon;
      if (!open.length) { lines.push({ t: `${f.name}: ${mWord(m)} hotový ✓` }); continue; }
      const nx = open.filter(x => x.due).sort((a, b) => a.due.localeCompare(b.due))[0] || open[0];
      lines.push({ t: `${f.name}: ${nx.s.t}${nx.due ? ` do ${fD(nx.due)}` : ''}${nx.late ? ' ⚠️' : ''}`, hot: nx.late || nx.soon });
    }
    return { lines, n };
  }

  /* ---------- dialogy ---------- */
  async function dlgFak(f, m) {
    const d = data();
    if (!d.fak) return dlgConnect();
    if (!f.fak) return dlgFirm(f);
    const show = (fl, busy, err) => {
      const s = fl ? fl.s : null, x = s ? s.inv : null;
      const warn = [];
      if (x && x.gaps.length) warn.push(`⚠️ V číselné řadě chybí: ${x.gaps.join(', ')}`);
      if (x && x.cancelled) warn.push(`Stornované faktury: ${x.cancelled}`);
      if (s && unpairedOf(fl)) warn.push(`🔗 Nespárované platby ve Fakturoidu: ${unpairedOf(fl)}`);
      if (s) for (const t of s.todos) if (!/unpaired|nesp/i.test(t.name + ' ' + t.t)) warn.push(`${t.t || t.name}${t.n > 1 ? ` (${t.n}×)` : ''}`);
      const list = (L, id, title) => (L.length ? `<details class="prdet"><summary>${esc(title)}</summary><div class="prfl">${L.map(r => `<a class="prfi" href="${esc(r.u || '#')}" target="_blank" rel="noopener"><b>${esc(r.n)}</b><span class="grow">${esc(r.c)}</span><span>${kc(r.s != null ? r.s : r.t)}</span>${r.due ? `<span class="small mut">spl. ${fD(r.due)}</span>` : ''}</a>`).join('')}</div></details>` : '');
      openDlg(`<h2>🔎 Fakturoid – ${esc(f.name)}, ${esc(mName(m))}</h2>
        ${err ? `<p class="prerr">${esc(err)}</p>` : ''}${busy ? '<p class="mut">Načítám z Fakturoidu…</p>' : ''}
        ${s ? `${x.n ? `<div class="prkpis">${kpiH(x.n, 'faktur')}${kpiH(kc0(x.base), 'základ')}${kpiH(kc0(x.total - x.base), 'DPH')}${kpiH(kc0(x.total), 'celkem')}</div>
          <p class="small mut">Faktury s DUZP v ${esc(mLoc(m))}${x.issued.length ? ', vystavené ' + x.issued.map(fD).join(', ') : ''}. Načteno ${new Date(fl.at).toLocaleString('cs-CZ')}.</p>
          ${x.vat.length ? `<table class="prvat"><tr><th>DPH</th><th>Základ</th><th>Daň</th></tr>${x.vat.map(v => `<tr><td>${v.rate} %</td><td>${kc(v.base)}</td><td>${kc(v.vat)}</td></tr>`).join('')}</table>` : ''}
          <p>Nezaplacené z měsíce: <b>${x.unpaid.n}</b> (${kc(x.unpaid.sum)})${x.cash.n ? ` · hotově: ${x.cash.n} (${kc(x.cash.sum)})` : ''}</p>`
          : `<p>Ve Fakturoidu zatím nejsou žádné faktury za ${esc(mWord(m))} (DUZP v ${esc(mLoc(m))}). Fakturuje se po konci měsíce, obvykle do 10.</p>`}
          ${warn.length ? `<ul class="prwarn">${warn.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="prok">✓ Bez upozornění.</p>'}
          <p>Po splatnosti celkem (všechny měsíce): <b>${s.overdue.n}</b>${s.overdue.n ? ` (${kc(s.overdue.sum)})` : ''}</p>
          ${list(x.unpaid.list, 'u', `Nezaplacené z ${mGen(m)} (${x.unpaid.n})`)}${list(s.overdue.list, 'o', `Po splatnosti (${s.overdue.n})`)}${list(x.all.map(r => ({ n: r.n, c: r.c, t: r.t, u: r.u })), 'a', `Všechny faktury za ${mWord(m)} (${x.n})`)}
          ${s.exp.n ? `<p class="small mut">Náklady s DUZP v ${esc(mLoc(m))}: ${s.exp.n} (${kc(s.exp.total)}), nezaplacené ${s.exp.unpaid}.</p>` : ''}` : ''}
        <div class="acts prwrap">${s && x.n ? `<button class="btn ghost" id="prCsv">Stáhnout CSV</button><button class="btn ghost" id="prCopy">Zkopírovat souhrn</button>` : ''}<button class="btn ghost" id="prReload"${busy ? ' disabled' : ''}>Načíst znovu</button><a class="btn ghost" href="https://app.fakturoid.cz/${esc(f.fak)}/invoices" target="_blank" rel="noopener">Otevřít Fakturoid</a>
          ${s ? `<button class="btn" id="prChecked">Zkontrolováno ✓</button>` : ''}<button class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, dd => {
        const go = async () => { show(fakLast(f.id, m), true); try { const r = await loadMonth(f, m); show(r, false); renderTab(); } catch (e) { show(fakLast(f.id, m), false, e.message); } };
        const rl = $('#prReload', dd); if (rl) rl.onclick = go;
        const cs = $('#prCsv', dd); if (cs) cs.onclick = () => download(new Blob([fakCsv(s)], { type: 'text/csv;charset=utf-8' }), `Faktury ${fileSafe(f.name)} ${m}.csv`);
        const cp = $('#prCopy', dd); if (cp) cp.onclick = async () => toast((await copyText(fakText(s))) ? 'Souhrn je zkopírovaný.' : 'Kopírování se nepovedlo.');
        const ck = $('#prChecked', dd); if (ck) ck.onclick = () => { for (const st2 of steps(f)) if (st2.k === 'fak' || (st2.k === 'bill' && x && x.n)) setDone(f.id, m, st2.id, true); closeDlg(); renderTab(); toast('Kontrola zapsaná.'); };
        if (!fl && !busy && !err) go();
      }, 'Fakturoid');
    };
    show(fakLast(f.id, m), false);
  }
  function dlgConnect() {
    openDlg(`<h2>🧾 Připojit Fakturoid</h2>
      <ol class="prol"><li>Ve Fakturoidu otevřete <b>Nastavení → Uživatelský účet</b>.</li><li>Dole u <b>API</b> vytvořte nový přístup – dostanete <b>Client ID</b> a <b>Client Secret</b>.</li><li>Obojí sem zkopírujte.</li></ol>
      <label class="small mut" for="prCid">Client ID</label><input class="inp" id="prCid" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200">
      <label class="small mut" for="prCs" style="display:block;margin-top:10px">Client Secret</label><input class="inp" id="prCs" type="password" autocomplete="new-password" autocapitalize="off" spellcheck="false" maxlength="200">
      <p class="small mut">Server přístup jen vyzkouší a vrátí ho sem zašifrovaný – v aplikaci ani na serveru nezůstane čitelně. Fakturoid se jen čte: faktury, náklady a upozornění. Nic se v něm nevystaví ani nezmění.</p>
      <p class="prerr" id="prCe" hidden></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="prCgo">Připojit</button></div>`, d => {
      $('#prCgo', d).onclick = async () => {
        const b = $('#prCgo', d), e = $('#prCe', d); b.disabled = true; b.textContent = 'Zkouším…'; e.hidden = true;
        try {
          const j = await fn('connect', { cid: $('#prCid', d).value.trim(), csec: $('#prCs', d).value.trim() });
          if (!j.ok) throw new Error(j.err || 'Nepovedlo se.');
          const dd = data(); dd.fak = { blob: j.blob, accounts: j.accounts || [], user: j.user || '', at: j.at || Date.now() };
          /* jediný účet ve Fakturoidu → patří Myčce (Wash Technology) */
          for (const a of dd.fak.accounts) { const f = dd.firms.find(x => !x.fak && (fold(a.name).includes(fold(x.full).split(' ')[0]) || fold(a.name).includes(fold(x.name)))); if (f) f.fak = a.slug; }
          if (dd.fak.accounts.length === 1 && !dd.firms.some(x => x.fak)) { const f = dd.firms.find(x => x.id === 'myc') || dd.firms[0]; if (f) f.fak = dd.fak.accounts[0].slug; }
          save(); closeDlg(); renderTab();
          toast(`Fakturoid připojený: ${dd.fak.accounts.map(a => a.name).join(', ')}`);
        } catch (er) { e.textContent = er.message; e.hidden = false; b.disabled = false; b.textContent = 'Připojit'; }
      };
    }, 'Připojit Fakturoid');
  }
  function dlgFirm(f) {
    const d = data(), acc = d.fak ? d.fak.accounts : [];
    const ks = Object.keys(KINDS);
    const stepsEd = () => steps(f).map((s, i) => `<div class="prsed" data-i="${i}"><input class="inp" data-k="emo" value="${esc(s.emo || '')}" maxlength="4" aria-label="Ikona" style="width:56px"><input class="inp grow" data-k="t" value="${esc(s.t)}" maxlength="80" aria-label="Krok"><input class="inp" data-k="day" type="number" min="0" max="31" value="${s.day || ''}" placeholder="den" aria-label="Termín – den v dalším měsíci" style="width:72px"><select class="inp" data-k="k" aria-label="Druh" style="width:auto">${ks.map(k => `<option value="${k}"${s.k === k ? ' selected' : ''}>${esc(KINDS[k])}</option>`).join('')}</select><button class="btn sm ghost" data-del="${i}" aria-label="Smazat krok">${ic('trash')}</button></div>`).join('');
    openDlg(`<h2>${esc(f.emo || '')} ${esc(f.name)} – nastavení</h2>
      <div class="prgrid"><label class="small mut">Název<input class="inp" id="pfN" value="${esc(f.name)}" maxlength="40"></label><label class="small mut">Firma (do e-mailů)<input class="inp" id="pfF" value="${esc(f.full || '')}" maxlength="80"></label>
      <label class="small mut">E-mail účetní<input class="inp" id="pfA" type="email" value="${esc(f.acc || '')}" maxlength="120"></label><label class="small mut">Oslovení<input class="inp" id="pfAn" value="${esc(f.accName || '')}" maxlength="40" placeholder="paní Kykalová"></label>
      <label class="small mut">Účet ve Fakturoidu<select class="inp" id="pfK"><option value="">– žádný –</option>${acc.map(a => `<option value="${esc(a.slug)}"${f.fak === a.slug ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
      <label class="small mut">Odkaz na e-shop (administrace)<input class="inp" id="pfE" type="url" value="${esc(f.eshop || '')}" maxlength="300" placeholder="https://"></label></div>
      ${!d.fak ? '<p class="small mut">Účet ve Fakturoidu půjde vybrat po připojení Fakturoidu.</p>' : ''}
      <h3 style="margin-top:16px">Kroky uzávěrky</h3><p class="small mut">Den = termín v následujícím měsíci (DPH 23 = do 23. dalšího měsíce). Prázdný den = bez termínu.</p>
      <div id="pfS">${stepsEd()}</div><div class="acts"><button class="btn sm ghost" id="pfAdd">+ Přidat krok</button><button class="btn sm ghost" id="pfRst">Výchozí kroky</button></div>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="pfOk">Uložit</button></div>`, dd => {
      let L = steps(f).map(s => Object.assign({}, s));
      const read = () => { $$('.prsed', dd).forEach(r => { const s = L[+r.dataset.i]; if (!s) return; s.emo = $('[data-k=emo]', r).value.trim().slice(0, 4); s.t = $('[data-k=t]', r).value.trim().slice(0, 80) || s.t; s.day = Math.max(0, Math.min(31, parseInt($('[data-k=day]', r).value, 10) || 0)); s.k = $('[data-k=k]', r).value; }); };
      const redraw = () => { const save0 = data().steps[f.id]; data().steps[f.id] = L; $('#pfS', dd).innerHTML = stepsEd(); data().steps[f.id] = save0; };
      $('#pfS', dd).addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; read(); L.splice(+b.dataset.del, 1); redraw(); });
      $('#pfAdd', dd).onclick = () => { read(); L.push(st('k' + rid().slice(-5), '•', 'Nový krok', 0, '', '')); redraw(); };
      $('#pfRst', dd).onclick = () => { L = (STEPS0[f.id] || []).map(s => Object.assign({}, s)); redraw(); };
      $('#pfOk', dd).onclick = () => {
        read();
        f.name = $('#pfN', dd).value.trim() || f.name; f.full = $('#pfF', dd).value.trim(); f.acc = $('#pfA', dd).value.trim(); f.accName = $('#pfAn', dd).value.trim();
        f.fak = $('#pfK', dd).value; const e = $('#pfE', dd).value.trim(); f.eshop = /^https:\/\//.test(e) ? e : '';
        data().steps[f.id] = L.filter(s => s.t); save(); closeDlg(); renderTab(); toast('Uloženo.');
      };
    }, 'Nastavení firmy');
  }
  function dlgScan(f, m) {
    const pages = []; let bw = true;
    const name0 = `${today()} doklad ${docsOf(f.id, m).length + 1}`;
    openDlg(`<h2>📷 Doklad – ${esc(f.name)}, ${esc(mName(m))}</h2>
      <p class="small mut">Vyfoťte doklad na celou obrazovku, na tmavším podkladu. Víc stran = víc fotek. Aplikace ho vyčistí a uloží jako PDF.</p>
      <div class="prpages" id="prPg"></div>
      <div class="acts prwrap"><label class="btn" for="prCam">📷 Vyfotit stranu</label><input type="file" id="prCam" accept="image/*" capture="environment" hidden>
        <label class="btn ghost" for="prFile">📎 Ze souboru (foto nebo PDF)</label><input type="file" id="prFile" accept="image/*,application/pdf" multiple hidden></div>
      <button type="button" class="upsw" role="switch" id="prBw" aria-checked="true">Černobíle – menší a čitelnější</button>
      <label class="small mut" for="prDn" style="display:block;margin-top:10px">Název</label><input class="inp" id="prDn" value="${esc(name0)}" maxlength="80">
      <div class="chips" id="prKind">${['Účtenka', 'Přijatá faktura', 'Pokladní doklad', 'Bankovní výpis', 'Jiné'].map(k => `<button type="button" class="chip" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>
      <p class="small mut" id="prSt"></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="prSave" disabled>Uložit doklad</button></div>`, d => {
      const draw = () => { $('#prPg', d).innerHTML = pages.map((p, i) => `<div class="prpg">${p.thumb ? `<img src="${p.thumb}" alt="Strana ${i + 1}">` : `<span>📄 ${esc(p.name || 'PDF')}</span>`}<button type="button" class="btn sm ghost" data-rm="${i}" aria-label="Odebrat stranu ${i + 1}">${ic('x')}</button></div>`).join(''); $('#prSave', d).disabled = !pages.length; $('#prSt', d).textContent = pages.length ? `${pages.length} ${pages.length === 1 ? 'strana' : pages.length < 5 ? 'strany' : 'stran'} · ${size(pages.reduce((a, p) => a + p.blob.size, 0))}` : ''; };
      const add = async files => {
        $('#prSt', d).textContent = 'Zpracovávám…';
        for (const file of files) {
          try {
            if (file.type === 'application/pdf') pages.push({ pdf: true, blob: file, name: file.name, w: 0, h: 0, thumb: '' });
            else pages.push(await page(file, bw));
          } catch (e) { toast('Tuhle fotku se nepovedlo načíst.'); }
        }
        draw();
      };
      $('#prCam', d).addEventListener('change', e => { add([...e.target.files]); e.target.value = ''; });
      $('#prFile', d).addEventListener('change', e => { add([...e.target.files]); e.target.value = ''; });
      $('#prPg', d).addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { pages.splice(+b.dataset.rm, 1); draw(); } });
      $('#prBw', d).addEventListener('click', () => { bw = !bw; $('#prBw', d).setAttribute('aria-checked', String(bw)); });
      $('#prKind', d).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const n = $('#prDn', d); n.value = `${today()} ${b.dataset.k.toLowerCase()} ${docsOf(f.id, m).length + 1}`; $$('#prKind .chip', d).forEach(x => x.classList.toggle('on', x === b)); });
      $('#prSave', d).onclick = async () => {
        const b = $('#prSave', d); b.disabled = true; b.textContent = 'Ukládám…';
        try {
          const nm = ($('#prDn', d).value.trim() || name0).slice(0, 80);
          const imgs = pages.filter(p => !p.pdf), pdfs = pages.filter(p => p.pdf);
          const out = [];
          if (imgs.length) out.push({ blob: await pdf(imgs), name: nm, pages: imgs.length, thumb: imgs[0].thumb });
          pdfs.forEach((p, i) => out.push({ blob: p.blob, name: pdfs.length === 1 && !imgs.length ? nm : `${nm} ${i + 1}`, pages: 0, thumb: '' }));
          for (const o of out) {
            const id = 'doc-' + rid();
            await blobPut(id, o.blob);
            data().docs[id] = { id, f: f.id, m, name: o.name, type: 'application/pdf', size: o.blob.size, pages: o.pages, thumb: o.thumb && o.thumb.length < 40000 ? o.thumb : '', at: Date.now(), by: meName() };
          }
          save(); closeDlg(); renderTab(); toast(out.length > 1 ? `Uloženo ${out.length} dokladů.` : 'Doklad je uložený.');
        } catch (e) { toast('Uložit se nepovedlo: ' + (e.message || e)); b.disabled = false; b.textContent = 'Uložit doklad'; }
      };
      draw();
    }, 'Skenovat doklad');
  }
  function dlgCash(f, m, id) {
    const d = data(), c0 = id && d.cash[id] ? d.cash[id] : null;
    const c = c0 ? JSON.parse(JSON.stringify(c0)) : { id: 'cash-' + rid(), f: f.id, m, d: today(), den: {}, note: '', by: meName(), at: Date.now() }; /* m = uzávěrka, ke které patří (hotovost za listopad se odváží v prosinci) */
    const rowH = dn => `<div class="prden"><span>${dn.toLocaleString('cs-CZ')} Kč</span><button type="button" class="btn sm ghost" data-dn="${dn}" data-d="-1" aria-label="Ubrat ${dn} Kč">−</button><input class="inp" type="number" min="0" max="9999" inputmode="numeric" data-dn="${dn}" value="${(c.den || {})[dn] || ''}" placeholder="0" aria-label="Počet – ${dn} Kč"><button type="button" class="btn sm ghost" data-dn="${dn}" data-d="1" aria-label="Přidat ${dn} Kč">+</button><b data-sum="${dn}"></b></div>`;
    openDlg(`<h2>💵 Soupis hotovosti – ${esc(f.name)}</h2>
      <div class="prgrid"><label class="small mut">Datum<input class="inp" type="date" id="pcD" value="${esc(c.d)}"></label><label class="small mut">Poznámka<input class="inp" id="pcN" value="${esc(c.note || '')}" maxlength="80" placeholder="např. tržby 1.–12. 12."></label></div>
      <h3>Bankovky</h3>${DEN.filter(x => x >= 100).map(rowH).join('')}<h3>Mince</h3>${DEN.filter(x => x < 100).map(rowH).join('')}
      <p class="prtot">Celkem: <b id="pcT"></b></p>
      <div class="acts prwrap">${c0 ? '<button class="btn ghost badb" id="pcDel">Smazat</button>' : ''}<button class="btn ghost" id="pcCopy">Zkopírovat pro banku</button><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="pcOk">Uložit</button></div>`, dd => {
      const read = () => { c.d = $('#pcD', dd).value || today(); c.note = $('#pcN', dd).value.trim().slice(0, 80); c.den = {}; $$('input[data-dn]', dd).forEach(i => { const n = Math.max(0, Math.min(9999, parseInt(i.value, 10) || 0)); if (n) c.den[i.dataset.dn] = n; }); };
      const upd = () => { read(); $$('[data-sum]', dd).forEach(b => { const dn = +b.dataset.sum, n = c.den[dn] || 0; b.textContent = n ? (dn * n).toLocaleString('cs-CZ') + ' Kč' : ''; }); $('#pcT', dd).textContent = kc0(cashSum(c)); };
      dd.addEventListener('input', e => { if (e.target.matches('input[data-dn]')) upd(); });
      dd.addEventListener('click', e => { const b = e.target.closest('button[data-dn]'); if (!b) return; const i = $(`input[data-dn="${b.dataset.dn}"]`, dd); i.value = Math.max(0, (parseInt(i.value, 10) || 0) + +b.dataset.d) || ''; upd(); });
      $('#pcOk', dd).onclick = () => { read(); if (!cashSum(c)) { toast('Zadejte počty bankovek nebo mincí.'); return; } c.by = c.by || meName(); c.at = c.at || Date.now(); c.upd = Date.now(); data().cash[c.id] = c; save(); closeDlg(); renderTab(); toast(`Soupis uložený: ${kc0(cashSum(c))}`); };
      $('#pcCopy', dd).onclick = async () => { read(); toast((await copyText(cashOne(c, f))) ? 'Soupis je zkopírovaný.' : 'Kopírování se nepovedlo.'); };
      const del = $('#pcDel', dd); if (del) del.onclick = () => confirmDlg('Smazat soupis?', `${fDY(c.d)} · ${kc0(cashSum(c0))}`, 'Smazat', () => { data().cash[c.id] = Object.assign({}, c0, { del: true, upd: Date.now() }); save(); renderTab(); }, 'Nechat', true);
      upd();
    }, 'Soupis hotovosti');
  }
  function dlgDph(f, m) {
    const r = monthRec(f.id, m);
    openDlg(`<h2>🏛️ DPH za ${esc(mName(m))}</h2><p class="small mut">Částku k platbě píše účetní do e-mailu s přiznáním („K platbě vychází …“).</p>
      <label class="small mut" for="pdA">K platbě (Kč)</label><input class="inp" id="pdA" type="number" min="0" step="1" inputmode="numeric" value="${r.dph || ''}">
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="pdOk">Uložit</button></div>`, d => {
      $('#pdOk', d).onclick = () => { const v = Math.max(0, Math.round(+$('#pdA', d).value || 0)); data().months[mk(f.id, m)] = Object.assign({}, monthRec(f.id, m), { dph: v, upd: Date.now() }); save(); closeDlg(); renderTab(); };
    }, 'DPH');
  }
  async function packFiles(f, m, opts) {
    const out = [];
    for (const x of docsOf(f.id, m)) { if (opts.skip && opts.skip.has(x.id)) continue; const b = await blobGet(x.id); if (b) out.push({ id: x.id, name: fileSafe(x.name) + '.pdf', blob: b }); }
    const fl = fakLast(f.id, m); if (fl && fl.s.inv.n && !(opts.skip && opts.skip.has('fak'))) out.push({ id: 'fak', name: `Faktury ${mCap(m)} ${m.slice(0, 4)}.csv`.normalize('NFC'), blob: new Blob([fakCsv(fl.s)], { type: 'text/csv;charset=utf-8' }) });
    const c = cashOf(f.id, m); if (c.length && !(opts.skip && opts.skip.has('cash'))) out.push({ id: 'cash', name: `Prehled vkladu ${m}.txt`, blob: new Blob(['﻿' + c.map(x => cashOne(x, f)).join('\n\n---\n\n')], { type: 'text/plain;charset=utf-8' }) });
    /* stejné názvy příloh odlišit */
    const seen = {}; for (const x of out) { const k = x.name.toLowerCase(); if (seen[k]) x.name = x.name.replace(/(\.[a-z]+)$/i, ` (${++seen[k]})$1`); else seen[k] = 1; }
    return out;
  }
  async function dlgPack(f, m) {
    const skip = new Set();
    const subj0 = `${mCap(m)} doklady`;
    const cur = { to: f.acc || '', subject: subj0, text: mailBody(f, m) };
    let mi = { ok: false, from: '' };
    const render0 = async () => {
      const dl = $('#dlg .dlg'); if (dl && $('#ppTo', dl)) { cur.to = $('#ppTo', dl).value; cur.subject = $('#ppS', dl).value; cur.text = $('#ppB', dl).value; }
      const files = await packFiles(f, m, {}), tot = files.filter(x => !skip.has(x.id)).reduce((a, x) => a + x.blob.size, 0);
      const docsN = docsOf(f.id, m).length, fl = fakLast(f.id, m), c = cashOf(f.id, m);
      const miss = [];
      if (!docsN) miss.push('zatím žádné doklady');
      if (data().fak && f.fak && !fl) miss.push('souhrn z Fakturoidu není načtený');
      if (f.id === 'myc' && !c.length) miss.push('žádný soupis hotovosti');
      openDlg(`<h2>📨 ${esc(f.name)} – ${esc(mName(m))} pro účetní</h2>
        ${miss.length ? `<p class="prwarn1">Zkontrolujte: ${esc(miss.join(', '))}.</p>` : '<p class="prok">✓ Doklady, souhrn faktur i hotovost jsou připravené.</p>'}
        <label class="small mut" for="ppTo">Komu</label><input class="inp" id="ppTo" type="email" value="${esc(cur.to)}" maxlength="120">
        <label class="small mut" for="ppS" style="display:block;margin-top:8px">Předmět</label><input class="inp" id="ppS" value="${esc(cur.subject)}" maxlength="120">
        <label class="small mut" for="ppB" style="display:block;margin-top:8px">Text</label><textarea class="inp" id="ppB" rows="9" maxlength="4000">${esc(cur.text)}</textarea>
        <h3>Přílohy <span class="small mut">${files.length - skip.size} · ${size(tot)}</span></h3>
        ${files.length ? `<div class="prfiles">${files.map(x => `<button type="button" class="prfile" role="switch" aria-checked="${!skip.has(x.id)}" data-id="${esc(x.id)}"><span class="grow">${esc(x.name)}</span><span class="small mut">${size(x.blob.size)}</span></button>`).join('')}</div>` : '<p class="small mut">Žádné přílohy.</p>'}
        ${tot > 24 * 1048576 ? '<p class="prerr">Přílohy mají přes 24 MB – e-mail by neodešel. Rozdělte je (vypněte část a pošlete dvakrát).</p>' : ''}
        <p class="small mut" id="ppInfo">${mi.ok ? `Odešle se z ${esc(mi.from)} – jako dosud, s přílohami.` : 'Odeslání přímo z aplikace se ještě zapíná na serveru. Zatím: Sdílet (telefon) nebo Stáhnout ZIP a Otevřít e-mail.'}</p>
        <div class="acts prwrap"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn ghost" id="ppZip">Stáhnout ZIP</button><button class="btn ghost" id="ppMail">Otevřít e-mail</button>${navigator.canShare ? '<button class="btn ghost" id="ppShare">Sdílet</button>' : ''}<button class="btn" id="ppSend"${mi.ok && tot <= 24 * 1048576 ? '' : ' disabled'}>Odeslat účetní</button></div>`, d => {
        const vals = () => ({ to: $('#ppTo', d).value.trim(), subject: $('#ppS', d).value.trim() || subj0, text: $('#ppB', d).value });
        const chosen = async () => (await packFiles(f, m, { skip }));
        const log = (via, files) => { const sl = data().sent[mk(f.id, m)] = sentOf(f.id, m).slice(); sl.push({ at: Date.now(), by: meName(), to: vals().to, n: files.length, size: files.reduce((a, x) => a + x.blob.size, 0), via }); save(); };
        $$('.prfile', d).forEach(b => b.addEventListener('click', () => { const id = b.dataset.id; if (skip.has(id)) skip.delete(id); else skip.add(id); render0(); }));
        $('#ppZip', d).onclick = async () => { const fs = await chosen(); if (!fs.length) { toast('Žádné přílohy.'); return; } download(await zip(fs), `${fileSafe(f.name)} ${m} doklady.zip`); };
        $('#ppMail', d).onclick = () => { const v = vals(); location.href = `mailto:${encodeURIComponent(v.to)}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(v.text.slice(0, 1800))}`; };
        const sh = $('#ppShare', d); if (sh) sh.onclick = async () => {
          const v = vals(), fs = await chosen(), arr = fs.map(x => new File([x.blob], x.name, { type: x.blob.type || 'application/octet-stream' }));
          const o = { title: v.subject, text: v.text, files: arr };
          try { if (arr.length && navigator.canShare(o)) { await navigator.share(o); log('sdíleno', fs); closeDlg(); renderTab(); } else { await navigator.share({ title: v.subject, text: v.text }); } } catch (e) { /* zrušeno */ }
        };
        $('#ppSend', d).onclick = async () => {
          const v = vals();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.to)) { toast('Zkontrolujte e-mail účetní.'); return; }
          const fs = await chosen();
          confirmDlg('Odeslat účetní?', `${v.to} · „${v.subject}“ · ${fs.length} příloh (${size(fs.reduce((a, x) => a + x.blob.size, 0))})`, 'Odeslat', async () => {
            toast('Odesílám…');
            try { const j = await fn('send', { to: v.to, subject: v.subject, text: v.text }, fs); if (!j.ok) throw new Error(j.err || 'Nepovedlo se.'); log('srv', fs); renderTab(); toast(`Odesláno: ${v.to}`); }
            catch (e) { toast('Neodesláno: ' + e.message); }
          }, 'Zpět');
        };
      }, 'Balíček pro účetní');
    };
    await render0();
    mailInfo().then(x => { mi = x; if ($('#ppInfo')) render0(); });
  }

  /* ---------- akce ---------- */
  const F = el => firmOf(el.dataset.f);
  const M = el => (/^\d{4}-\d{2}$/.test(el.dataset.m || '') ? el.dataset.m : closing());
  const acts = {
    prTick: el => { const f = F(el); if (!f) return; const m = M(el), s = steps(f).find(x => x.id === el.dataset.s); if (!s) return; setDone(f.id, m, s.id, !isDone(f.id, m, s)); renderTab(); },
    prMonth: el => { const f = F(el); if (!f) return; closeDlg(); V.prF = f.id; V.prM = M(el); renderTab(); window.scrollTo(0, 0); },
    prBack: () => { V.prF = ''; V.prM = ''; renderTab(); window.scrollTo(0, 0); },
    prFak: el => { const f = F(el); if (f) dlgFak(f, M(el)); },
    prFakOn: () => dlgConnect(),
    prFakOff: () => confirmDlg('Odpojit Fakturoid?', 'Aplikace zapomene přístup. Ve Fakturoidu ho pak smažte i v Nastavení → Uživatelský účet.', 'Odpojit', () => { data().fak = null; save(); renderTab(); }, 'Nechat', true),
    prFirm: el => { const f = F(el); if (f) dlgFirm(f); },
    prScan: el => { const f = F(el); if (f) dlgScan(f, M(el)); },
    prCash: el => { const f = F(el); if (f) dlgCash(f, M(el), el.dataset.id || ''); },
    prDph: el => { const f = F(el); if (f) dlgDph(f, M(el)); },
    prPack: el => { const f = F(el); if (f) dlgPack(f, M(el)); },
    prNoteSave: el => { const f = F(el); if (!f) return; const m = M(el), t = $('#prNote'); data().months[mk(f.id, m)] = Object.assign({}, monthRec(f.id, m), { note: t ? t.value.slice(0, 1500) : '', upd: Date.now() }); save(); toast('Poznámka uložená.'); },
    prSignSave: () => { const i = $('#prSign'), m = login(); if (!i) return; data().me[m ? m.l : 'x'] = { sign: i.value.trim().slice(0, 60) }; save(); toast('Podpis uložený.'); },
    prDocOpen: async el => { const x = data().docs[el.dataset.id]; if (!x) return; const b = await blobGet(x.id).catch(() => null); if (!b) { toast('Soubor v tomto zařízení není.'); return; } const u = URL.createObjectURL(b); window.open(u, '_blank', 'noopener'); setTimeout(() => URL.revokeObjectURL(u), 120000); },
    prDocDel: el => { const x = data().docs[el.dataset.id]; if (!x) return; confirmDlg('Smazat doklad?', x.name, 'Smazat', async () => { data().docs[x.id] = Object.assign({}, x, { del: true, thumb: '', upd: Date.now() }); await blobDel(x.id).catch(() => {}); save(); renderTab(); }, 'Nechat', true); },
  };
  function init() { if (can()) setTimeout(plan, 4000); }
  return { view, acts, init, can, homeInfo, closing, _: { data, save, norm, steps, firms, info, isDone, setDone, dueOf, progress, mailBody, fakText, fakCsv, cashText, cashOne, cashSum, pdf, zip, crc32, page, blobGet, blobPut, packFiles, plan, team, mName, mAdd, STEPS0, FIRMS0, KEY } };
})();
