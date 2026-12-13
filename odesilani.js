/* Odesílání – Fashion Avenue: objednávky z Facebooku, kam co poslat, adresář, sklad (Shoptet) a štítky Zásilkovny.
   Data jsou v soukromé Práci (data().ship): vidí je jen lidé s Prací a sdílí se přes její úložiště na serveru.
   Shoptet bez tarifu Premium nemá API: sklad se nahrává z exportu produktů, úpravy jdou zpět souborem pro import
   ve stejném formátu (sloupce, oddělovač) jako export.
   Zásilkovna: bez API soubor CSV (verze 7) pro import v Klientské sekci; s API (heslo zadá uživatel, server ho
   zašifruje, aplikace má jen zašifrovaný přístup) se zásilky založí a štítky A6 na A4 přijdou rovnou v PDF. */
const Ship = (() => {
  const X = () => Prace._;
  const S = () => X().data().ship;
  const cfg = () => S().cfg;
  const save = () => X().save();
  const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(/[\s ]/g, '').replace(',', '.').replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; };
  const int = v => Math.max(0, parseInt(v, 10) || 0);
  const kc = n => X().kc0(n);
  const s0 = (v, n) => X().s0(v, n);
  const fold = s => X().fold(s);
  const rid = () => X().rid();
  const today = () => X().today();
  const ckey = s => fold(s).replace(/[^a-z0-9]+/g, ' ').trim();
  const pl = (n, a, b, c) => `${n} ${n === 1 ? a : n > 1 && n < 5 ? b : c}`;
  const fT = t => (t ? new Date(t).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' }) : '');
  const fTT = t => (t ? new Date(t).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
  const TRACK = bc => `https://tracking.packeta.com/cs/?id=${encodeURIComponent(bc)}`;
  const newLine = () => ({ id: rid(), it: '', name: '', v: '', q: 1, price: 0 });

  /* ---------- objednávky ---------- */
  function oN(o) {
    if (!o.t || typeof o.t !== 'object') o.t = {};
    if (!o.cust || typeof o.cust !== 'object') o.cust = {};
    if (!o.dl || typeof o.dl !== 'object') o.dl = { t: 'box', p: null };
    o.lines = Array.isArray(o.lines) ? o.lines.filter(l => l && typeof l === 'object') : [];
    return o;
  }
  const all = () => Object.values(S().orders).filter(o => o && typeof o === 'object').map(oN);
  const orders = () => all().filter(o => !o.del);
  const orderOf = id => { const o = id && S().orders[id]; return o && !o.del ? oN(o) : null; };
  const STN = { miss: ['Chybí údaje', 'w'], pay: ['Čeká na platbu', 'n'], paid: ['Zaplaceno – odeslat', 'r'], lab: ['Štítek hotový', 'r'], sent: ['Odesláno', 'd'], done: ['Doručeno', 'd'], storno: ['Storno', 'x'] };
  const goods = o => o.lines.reduce((s, l) => s + num(l.price) * int(l.q), 0);
  const total = o => goods(o) + num(o.post);
  const split = n => { const w = String(n || '').trim().split(/\s+/).filter(Boolean); return { first: w[0] || '', last: w.slice(1).join(' ') }; };
  function missing(o) {
    const c = o.cust, m = [];
    if (!split(c.name).last) m.push('jméno a příjmení');
    if (!c.phone && !c.email) m.push('telefon nebo e-mail');
    if (o.dl.t === 'addr') { if (!(c.street && c.city && c.zip)) m.push('adresa'); } else if (!(o.dl.p && o.dl.p.id)) m.push('výdejní místo');
    if (!o.lines.some(l => l.name)) m.push('zboží');
    return m;
  }
  function stOf(o) {
    const t = o.t;
    if (o.del || t.storno) return 'storno';
    if (t.done) return 'done';
    if (t.sent) return 'sent';
    if (t.paid) return o.zas && o.zas.id ? 'lab' : 'paid';
    return missing(o).length ? 'miss' : 'pay';
  }
  const chip = o => { const s = stOf(o); return `<span class="prfbst ${STN[s][1]}">${STN[s][0]}</span>`; };
  const linesT = o => o.lines.filter(l => l.name).map(l => `${int(l.q) > 1 ? int(l.q) + '× ' : ''}${l.name}${l.v ? ' (' + l.v + ')' : ''}`).join(', ');
  function where(o) {
    const c = o.cust;
    if (o.dl.t === 'addr') return [c.street, [c.zip, c.city].filter(Boolean).join(' ')].filter(Boolean).join(', ') || 'adresa chybí';
    const p = o.dl.p;
    return p && p.id ? `${p.name || 'výdejní místo'} (${p.id})` : p && p.name ? `${p.name} – chybí ID` : 'výdejní místo chybí';
  }
  const qOf = o => [o.no, o.cust.name, o.cust.fb, o.cust.city, o.cust.phone, where(o), linesT(o), o.fb && o.fb.g, o.fb && o.fb.t, o.zas && o.zas.bc].join(' ');
  function nextNo() {
    const v0 = int(cfg().vs0);
    if (v0) { let mx = v0 - 1; for (const o of all()) { const n = /^\d{1,7}$/.test(String(o.no || '')) ? +o.no : 0; if (n > mx) mx = n; } return String(mx + 1); } /* vlastní řada variabilních symbolů */
    const d = today(), p = d.slice(2, 4) + d.slice(5, 7) + d.slice(8, 10); let mx = 0;
    for (const o of all()) if (String(o.no || '').startsWith(p)) mx = Math.max(mx, parseInt(String(o.no).slice(6), 10) || 0);
    return p + String(mx + 1).padStart(2, '0');
  }
  function counts() {
    const c = { miss: 0, pay: 0, paid: 0, lab: 0, todo: 0, old: 0 };
    for (const o of orders()) { const s = stOf(o); if (c[s] != null) { c[s]++; c.todo++; } if (s === 'paid' && Date.now() - (o.t.paid || o.at || 0) > 2 * 864e5) c.old++; }
    return c;
  }

  /* ---------- adresář ---------- */
  const custs = () => Object.values(S().cust).filter(c => c && !c.del);
  function custFind(name, fb) {
    const a = ckey(fb), b = ckey(name); if (!a && !b) return null;
    return custs().find(c => (a && (ckey(c.fb) === a || ckey(c.name) === a)) || (b && (ckey(c.name) === b || ckey(c.fb) === b))) || null;
  }
  function custSave(o) {
    const c = o.cust; if (!s0(c.name, 1)) return;
    const was = c.id && S().cust[c.id] && !S().cust[c.id].del ? S().cust[c.id] : custFind(c.name, c.fb);
    const x = Object.assign({}, was || { id: 'cu-' + rid(), at: Date.now() });
    Object.assign(x, { name: c.name, fb: c.fb || x.fb || '', phone: c.phone || '', email: c.email || '', street: c.street || x.street || '', city: c.city || x.city || '', zip: c.zip || x.zip || '', dlt: o.dl.t, upd: Date.now() });
    if (o.dl.t !== 'addr' && o.dl.p && o.dl.p.id) x.p = Object.assign({}, o.dl.p);
    S().cust[x.id] = x; c.id = x.id;
  }
  function applyCust(o, k) {
    const c = o.cust;
    Object.assign(c, { id: k.id, name: c.name || k.name, fb: c.fb || k.fb || '', phone: k.phone || '', email: k.email || '', street: k.street || '', city: k.city || '', zip: k.zip || '' });
    if (k.dlt) o.dl.t = k.dlt;
    if (k.p && k.p.id) o.dl.p = Object.assign({}, k.p);
  }
  const ordersOfCust = id => orders().filter(o => o.cust.id === id);

  /* ---------- adresa ze zprávy (Messenger, komentář) ---------- */
  const KW = /^(tel(efon)?|mob(il)?|č\.?\s*tel\.?|e-?mail|adresa|doručovací adresa|jméno|jmeno|ulice|město|mesto|obec|psč|psc)\s*[:.\-–]?\s*/i;
  const PT = /z-?box|zásilkovn|zasilkovn|výdejn|vydejn|pobočk|pobock|packeta/i;
  function parseAddr(text) {
    const r = {}; let L = String(text || '').replace(/\r/g, '').slice(0, 1500).split('\n').map(s => s.trim()).filter(Boolean);
    L = L.map(s => { if (r.email) return s; const m = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.exec(s); if (!m) return s; r.email = m[0].toLowerCase(); return s.replace(m[0], ' ').trim(); });
    L = L.map(s => {
      if (r.phone) return s;
      const m = /(^|[^\d])((?:\+|00)\s?(42[01])[\s./-]*)?([1-9]\d{2})[\s./-]?(\d{3})[\s./-]?(\d{3})(?!\d)/.exec(s); if (!m) return s;
      r.phone = (m[3] === '421' ? '+421' : '+420') + m[4] + m[5] + m[6];
      return (s.slice(0, m.index) + m[1] + s.slice(m.index + m[0].length)).trim();
    });
    L = L.map(s => s.replace(KW, '').replace(/^[,;:\s]+|[,;:\s]+$/g, '').trim()).filter(Boolean);
    const pi = L.findIndex(s => PT.test(s));
    if (pi >= 0) {
      const t = L[pi], id = /(?:^|\D)(?:id|č\.|číslo)\s*[:.]?\s*(\d{2,7})(?!\d)/i.exec(t); if (id) r.pointId = id[1];
      let nm = t.replace(/^(na\s+)?(výdejní místo|vydejni misto|zásilkovn[auě]|zasilkovn[aue]|pobočk[auě]|pobock[aue]|packeta)\s*[:\-–]?\s*/i, '').replace(/\s*\(?\s*(?:\bid|č\.|číslo)\s*[:.]?\s*\d{2,7}\s*\)?/i, '').replace(/[\s,;:–-]+$/, '').trim();
      L.splice(pi, 1);
      if (!nm && L[pi] && !/\d{3}\s?\d{2}/.test(L[pi])) { nm = L[pi]; L.splice(pi, 1); }
      if (nm) r.pointText = nm.slice(0, 120); else if (/z-?box/i.test(t)) r.pointText = t.slice(0, 120);
    }
    L = L.flatMap(s => s.split(/\s*[,;]\s*/)).map(s => s.trim()).filter(Boolean);
    for (let i = 0; i < L.length && !r.zip; i++) {
      const m = /^(.*?)\b(\d{3})\s?(\d{2})\b(.*)$/.exec(L[i]); if (!m) continue;
      const before = m[1].replace(/psč|psc/i, '').trim(), after = m[4].replace(/^[\s,.-]+/, '').trim();
      if (before && /\d/.test(before)) { if (!after) continue; if (!r.street) r.street = before; r.city = after; } else r.city = after || before;
      r.zip = `${m[2]} ${m[3]}`; L.splice(i, 1);
      if (!r.city && L[i] && !/\d/.test(L[i])) { r.city = L[i]; L.splice(i, 1); }
    }
    for (let i = 0; i < L.length && !r.street; i++) if (/^\D{2,}?\s+(č\.?\s*p\.?\s*)?\d+[a-zA-Z]?(\/\d+[a-zA-Z]?)?$/.test(L[i])) { r.street = L[i]; L.splice(i, 1); }
    const nm = L.find(s => /^[^\d@]{3,60}$/.test(s) && s.split(/\s+/).length >= 2 && s.split(/\s+/).length <= 4 && !PT.test(s));
    if (nm) r.name = nm;
    return r;
  }

  /* ---------- sklad ----------
     Zboží ze Shoptetu (má kód): stav = volné v e-shopu při posledním exportu (at). Objednávka z Facebooku ho rezervuje,
     dokud se neodečte i ve Shoptetu (l.sh) a nový export to nezapočítá. Zboží jen v aplikaci (bez kódu): stav = volné
     při posledním zadání, odečítají se objednávky přidané potom. Zrušená objednávka zboží uvolní. */
  const items = () => Object.values(S().items).filter(i => i && !i.del);
  const itemOf = id => (id && S().items[id] && !S().items[id].del ? S().items[id] : null);
  const itLabel = it => `${it.name}${it.v ? ' · ' + it.v : ''}${it.code ? ' [' + it.code + ']' : ''}`;
  function pend(it, skip) {
    let n = 0;
    for (const o of all()) {
      if (o.del || o.t.storno || o.id === skip) continue;
      for (const l of o.lines) if (l.it === it.id && (it.code ? !(l.sh && l.sh <= (it.at || 0)) : (l.add || o.at || 0) > (it.at || 0))) n += int(l.q);
    }
    return n;
  }
  function rets(it, skip) {
    if (!it.code) return 0; let n = 0;
    for (const o of all()) {
      if (!(o.del || o.t.storno) || o.id === skip) continue;
      for (const l of o.lines) if (l.it === it.id && l.sh && l.sh <= (it.at || 0) && !(l.shb && l.shb <= (it.at || 0))) n += int(l.q);
    }
    return n;
  }
  const avail = (it, skip) => Math.round(num(it.stock)) - pend(it, skip) + rets(it, skip);
  function findItem(name, v) {
    const n = ckey(name); if (!n) return null;
    const L = items().filter(it => { const a = ckey(it.name); return a && (a === n || a.includes(n) || n.includes(a)); });
    const byV = v ? L.filter(it => ckey(it.v) === ckey(v)) : L;
    const pick = byV.length ? byV : v ? [] : L;
    return pick.find(it => avail(it) > 0) || pick[0] || null;
  }
  /* co je potřeba upravit ve Shoptetu: prodeje odečíst, zrušené vrátit */
  function shTodo() {
    const out = [];
    for (const o of all()) {
      const dead = o.del || o.t.storno;
      for (const l of o.lines) {
        const it = S().items[l.it]; if (!it || !it.code || it.del) continue;
        if (!dead && !l.sh) out.push({ o, l, it, d: -int(l.q) });
        else if (dead && l.sh && !l.shb) out.push({ o, l, it, d: int(l.q) });
      }
    }
    return out;
  }
  function shGroups(T) {
    const by = new Map();
    for (const x of T) { const g = by.get(x.it.id) || { it: x.it, d: 0, o: [] }; g.d += x.d; if (!g.o.includes('#' + x.o.no)) g.o.push('#' + x.o.no); by.set(x.it.id, g); }
    return [...by.values()].filter(g => g.d !== 0);
  }

  /* ---------- soubory Shoptetu ---------- */
  function decode(buf) {
    try { return { t: new TextDecoder('utf-8', { fatal: true }).decode(buf).replace(/^﻿/, ''), enc: 'utf-8' }; } catch (e) { return { t: new TextDecoder('windows-1250').decode(buf), enc: 'windows-1250' }; }
  }
  function csvRows(t) {
    const first = (t.split('\n')[0] || ''), dl = [';', '\t', ','].sort((a, b) => first.split(b).length - first.split(a).length)[0];
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; } else if (ch === '"') q = true;
      else if (ch === dl) { row.push(cell); cell = ''; } else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; } else cell += ch;
    }
    if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
    return { rows: rows.filter(r => r.some(c => String(c).trim())), dl };
  }
  function shoptetParse(t) {
    if (/^\s*</.test(t)) return xmlParse(t);
    const { rows, dl } = csvRows(t); if (rows.length < 2) throw new Error('V souboru nejsou žádné řádky se zbožím.');
    const H = rows[0].map(h => String(h).trim()), hf = H.map(h => fold(h).trim());
    const find = re => hf.findIndex(h => re.test(h));
    const iC = find(/^(code|kod|kod produktu|katalogove cislo|sku)$/), iN = find(/^(name|nazev|nazev produktu|produkt)$/), iS = find(/^(stock|sklad|mnozstvi|stav skladu|skladem|amount)$/), iP = find(/^(pricevat|price_vat|price|cena s dph|cena|prodejni cena)$/);
    const iV = hf.map((h, i) => (/^variant:|^varianta|^velikost|^barva/.test(h) ? i : -1)).filter(i => i >= 0);
    if (iC < 0 || iS < 0) throw new Error('V souboru chybí sloupec s kódem nebo se skladem (code, stock). Exportujte produkty ze Shoptetu i se skladem.');
    const list = rows.slice(1).map(r => ({ code: s0(r[iC], 40), name: s0(iN >= 0 ? r[iN] : '', 100), v: iV.map(i => s0(r[i], 30)).filter(Boolean).join(' / ').slice(0, 30), stock: num(r[iS]), price: iP >= 0 ? num(r[iP]) : 0 })).filter(x => x.code);
    return { list, fmt: { dl, cCode: H[iC], cStock: H[iS] } };
  }
  function xmlParse(t) {
    const doc = new DOMParser().parseFromString(t, 'application/xml'); if (doc.querySelector('parsererror')) throw new Error('XML se nedá přečíst.');
    const txt = (el, sel) => { const e = el && el.querySelector(sel); return e ? e.textContent.trim() : ''; };
    const list = [];
    for (const si of doc.querySelectorAll('SHOPITEM')) {
      const name = txt(si, ':scope > NAME'), price = num(txt(si, ':scope > PRICE_VAT') || txt(si, ':scope > PRICE')), vs = si.querySelectorAll(':scope > VARIANTS > VARIANT');
      if (vs.length) for (const v of vs) list.push({ code: s0(txt(v, ':scope > CODE'), 40), name: s0(name, 100), v: Array.from(v.querySelectorAll('PARAMETERS > PARAMETER')).map(p => txt(p, 'VALUE')).filter(Boolean).join(' / ').slice(0, 30), stock: num(txt(v, 'STOCK > AMOUNT')), price: num(txt(v, ':scope > PRICE_VAT')) || price });
      else list.push({ code: s0(txt(si, ':scope > CODE'), 40), name: s0(name, 100), v: '', stock: num(txt(si, ':scope > STOCK > AMOUNT')), price });
    }
    if (!list.length) throw new Error('V XML nejsou žádné produkty (SHOPITEM).');
    return { list: list.filter(x => x.code), fmt: { dl: ';', cCode: 'code', cStock: 'stock' } };
  }
  function shoptetApply(res, file, enc, mod) {
    const at = Math.min(Date.now(), mod || Date.now()), byCode = new Map(); let nNew = 0, nUpd = 0, skip = 0, n = Object.keys(S().items).length;
    for (const it of Object.values(S().items)) if (it && it.code) byCode.set(it.code.toLowerCase(), it);
    for (const x of res.list) {
      const old = byCode.get(x.code.toLowerCase());
      if (!old && (x.stock <= 0 || n >= 5000)) { skip++; continue; } /* vyprodané a nové nepotřebujeme */
      const it = Object.assign({}, old || { id: 'it-' + rid(), src: 'shoptet' }, { code: x.code, name: x.name || (old && old.name) || x.code, v: x.v, price: x.price || (old && old.price) || 0, stock: Math.round(x.stock), at, upd: Date.now(), del: false });
      S().items[it.id] = it; if (old) nUpd++; else { nNew++; n++; }
    }
    S().imp = { at, file: s0(file, 80), enc, dl: res.fmt.dl, cCode: res.fmt.cCode, cStock: res.fmt.cStock, n: res.list.length };
    save();
    return { nNew, nUpd, skip };
  }
  /* Shoptet bere import v kódování Windows-1250 */
  const CP = { 'Á': 0xC1, 'Č': 0xC8, 'Ď': 0xCF, 'É': 0xC9, 'Ě': 0xCC, 'Í': 0xCD, 'Ň': 0xD2, 'Ó': 0xD3, 'Ř': 0xD8, 'Š': 0x8A, 'Ť': 0x8D, 'Ú': 0xDA, 'Ů': 0xD9, 'Ý': 0xDD, 'Ž': 0x8E, 'á': 0xE1, 'č': 0xE8, 'ď': 0xEF, 'é': 0xE9, 'ě': 0xEC, 'í': 0xED, 'ň': 0xF2, 'ó': 0xF3, 'ř': 0xF8, 'š': 0x9A, 'ť': 0x9D, 'ú': 0xFA, 'ů': 0xF9, 'ý': 0xFD, 'ž': 0x9E, 'ä': 0xE4, 'Ä': 0xC4, 'ô': 0xF4, 'Ô': 0xD4, 'ľ': 0xBE, 'Ľ': 0xBC, 'ĺ': 0xE5, 'Ĺ': 0xC5, 'ŕ': 0xE0, 'Ŕ': 0xC0, 'ö': 0xF6, 'ü': 0xFC, 'ß': 0xDF, '€': 0x80, '„': 0x84, '“': 0x93, '”': 0x94, '–': 0x96, '—': 0x97, ' ': 0xA0, '§': 0xA7, '°': 0xB0 };
  const cp1250 = s => Uint8Array.from(Array.from(String(s)), ch => { const c = ch.charCodeAt(0); return c < 128 ? c : CP[ch] || 0x3F; });
  function shCsvText(G) {
    const imp = S().imp || {}, dl = imp.dl || ';', q = v => { v = String(v); return v.includes(dl) || /["\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return [[imp.cCode || 'code', imp.cStock || 'stock'], ...G.map(g => [g.it.code, Math.max(0, avail(g.it))])].map(r => r.map(q).join(dl)).join('\r\n') + '\r\n';
  }

  /* ---------- Zásilkovna ---------- */
  function pk(o) {
    const c = o.cust, n = split(c.name), C = cfg();
    const a = { id: o.id, number: String(o.no), name: n.first, surname: n.last, email: c.email || '', phone: c.phone || '', value: Math.max(1, Math.round(goods(o) || total(o))), weight: Math.round(Math.max(0.05, num(o.w) || num(C.w) || 0.5) * 100) / 100, eshop: C.eshop || '', note: s0(o.note, 128) };
    if (o.dl.t === 'addr') {
      const m = /^(.*?)\s+(\d+[a-zA-Z]?(?:\/\d+[a-zA-Z]?)?)$/.exec(String(c.street || '').trim());
      Object.assign(a, { addressId: String(C.hd || ''), street: m ? m[1] : c.street || '', houseNumber: m ? m[2] : '', city: c.city || '', zip: String(c.zip || '').replace(/\s/g, '') });
    } else { a.addressId = String(o.dl.p && o.dl.p.id || ''); if (o.dl.p && o.dl.p.cpp) a.carrierPickupPoint = o.dl.p.cpp; }
    return a;
  }
  /* import zásilek v Klientské sekci: 1. řádek „version 7“, 2. řádek se ignoruje, data od 3. řádku, UTF-8 bez BOM */
  function zCsvText(list) {
    const q = v => { v = String(v == null ? '' : v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const head = ['Vyhrazeno', 'Číslo objednávky', 'Jméno', 'Příjmení', 'Firma', 'E-mail', 'Mobil', 'Dobírka', 'Měna', 'Hodnota', 'Hmotnost', 'Výdejní místo nebo dopravce', 'Odesílatel', '18+', 'Odložené doručení', 'Ulice', 'Číslo domu', 'Obec', 'PSČ', 'Výdejní místo dopravce', 'Šířka', 'Výška', 'Hloubka', 'Poznámka', 'Veřejné sledování', 'Sledování pro', 'Služba dopravce'];
    const rows = list.map(o => { const a = pk(o); return ['', a.number, a.name, a.surname, '', a.email, a.phone, '', 'CZK', a.value, String(a.weight), a.addressId, a.eshop, '', '', a.street || '', a.houseNumber || '', a.city || '', a.zip || '', a.carrierPickupPoint || '', '', '', '', a.note || '', '', '', ''].map(q).join(';'); });
    return ['version 7', head.map(q).join(';'), ...rows].join('\r\n') + '\r\n';
  }
  const b64blob = (b, type) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], { type }); };
  function relink(r) { if (r && r.relink) { S().zas = null; S().zasOff = Date.now(); save(); } return new Error((r && r.err) || 'Zásilkovna neodpověděla.'); }
  /* mapa výdejních míst (widget Zásilkovny, potřebuje API klíč) */
  function zWidget(cb) {
    const key = String(cfg().zkey || (S().zas && S().zas.key) || '').trim();
    if (!/^[0-9a-z]{16}$/i.test(key)) { toast('Mapa výdejních míst potřebuje API klíč Zásilkovny – zadejte ho v nastavení odesílání (⚙).'); return; }
    const go = () => {
      try {
        window.Packeta.Widget.pick(key, p => {
          if (!p) return;
          const ext = p.pickupPointType === 'external';
          cb({ id: String(ext ? p.carrierId : p.id), cpp: ext ? String(p.carrierPickupPointId || '') : '', name: s0(p.name || p.place || p.formatedValue || '', 120), ext: ext ? 1 : 0 });
        }, { country: 'cz', language: 'cs' });
      } catch (e) { toast('Mapu Zásilkovny se nepodařilo otevřít.'); }
    };
    if (window.Packeta && window.Packeta.Widget) { go(); return; }
    if (navigator.onLine === false) { toast('Mapa výdejních míst potřebuje internet.'); return; }
    const s = document.createElement('script'); s.src = 'https://widget.packeta.com/v6/www/js/library.js'; s.async = true; s.onload = go; s.onerror = () => toast('Mapu Zásilkovny se nepodařilo načíst.'); document.head.appendChild(s);
  }
  let zChk = 0;
  async function zRefresh(force) {
    const z = S().zas; if (!z || (!force && Date.now() - zChk < 30 * 60e3)) return;
    const L = orders().filter(o => o.zas && o.zas.id && !o.t.done && !o.t.storno && Date.now() - (o.zas.at || 0) < 60 * 864e5).slice(0, 40);
    zChk = Date.now(); if (!L.length) { if (force) toast('Žádné zásilky na cestě.'); return; }
    let r; try { r = await X().fn('zstatus', { blob: z.blob, ids: L.map(o => o.zas.id) }); } catch (e) { if (force) toast(e.message); return; }
    if (!r.ok) { const e = relink(r); if (force) toast(e.message); return; }
    let ch = 0;
    for (const x of r.res || []) {
      const o = L.find(q => String(q.zas.id) === String(x.id)); if (!o || !x.ok) continue;
      const was = JSON.stringify([o.zas.code, o.zas.st, o.t.sent, o.t.done]);
      Object.assign(o.zas, { code: x.code, st: s0(x.text, 60), stAt: Date.now(), until: x.until || o.zas.until || '' });
      if (x.code >= 2 && x.code !== 11 && !o.t.sent) o.t.sent = Date.now();
      if (x.code === 7 && !o.t.done) o.t.done = Date.now();
      if (was !== JSON.stringify([o.zas.code, o.zas.st, o.t.sent, o.t.done])) { o.upd = Date.now(); ch++; }
    }
    if (ch) { save(); if (V.tab === 'prace' && V.prShip && !$('#dlg').firstChild) renderTab(); }
    if (force) toast(ch ? `Stav se změnil u ${pl(ch, 'zásilky', 'zásilek', 'zásilek')}.` : 'Beze změny.');
  }

  /* ---------- seznam k zabalení (PDF, A4) ---------- */
  async function packPdf(list) {
    const W = 1240, H = 1754, M = 90, pages = [], ff = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    let cv, g, y;
    const font = (s, w) => { g.font = `${w || 400} ${s}px ${ff}`; };
    const wrap = (t, x, maxW, lh) => { const words = String(t).split(/\s+/); let ln = ''; for (const w of words) { const tt = ln ? ln + ' ' + w : w; if (g.measureText(tt).width > maxW && ln) { g.fillText(ln, x, y); y += lh; ln = w; } else ln = tt; } if (ln) { g.fillText(ln, x, y); y += lh; } };
    const page = () => { cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#000'; y = M + 10; font(36, 700); g.fillText('Fashion Avenue – k zabalení', M, y); font(24); g.fillText(`${new Date().toLocaleDateString('cs-CZ')} · ${pl(list.length, 'zásilka', 'zásilky', 'zásilek')}`, M, y + 38); y += 90; };
    const flush = async () => { const blob = await new Promise(res => cv.toBlob(res, 'image/jpeg', 0.92)); pages.push({ blob, w: W, h: H }); };
    page();
    for (const o of list) {
      if (y + 130 + o.lines.length * 40 > H - M) { await flush(); page(); }
      g.lineWidth = 2; g.strokeStyle = '#000'; g.beginPath(); g.moveTo(M, y); g.lineTo(W - M, y); g.stroke(); y += 44;
      font(30, 700); g.fillText(`#${o.no}  ${o.cust.name || ''}`, M, y); y += 38;
      font(24); wrap(`Kam: ${where(o)}${o.cust.phone ? ' · ' + o.cust.phone : ''}`, M, W - 2 * M, 32);
      for (const l of o.lines.filter(q => q.name)) { g.strokeRect(M + 4, y - 22, 24, 24); font(26); g.fillText(`${int(l.q)}×  ${l.name}${l.v ? ' (' + l.v + ')' : ''}`, M + 46, y); y += 40; }
      if (o.note) { font(22, 600); wrap(`Poznámka: ${o.note}`, M, W - 2 * M, 30); }
      y += 14;
    }
    await flush();
    X().download(await X().pdf(pages), `k-zabaleni-${today()}.pdf`);
  }

  /* ---------- zpráva s platbou ---------- */
  const TPL = 'Dobrý den, prosím o {cena} Kč + {box} Kč zasláno na výdejní místo Zásilkovny – na jaké? Nebo + {adresa} Kč zasláno na adresu – na jakou?\nČíslo účtu {ucet}, variabilní symbol {vs}.\nJeště prosím o telefon a e-mail. Děkuji';
  const REZ = 'Dávám pro Vás do rezervace, podklady k platbě píšu do soukromé zprávy.';
  const n0 = n => Math.round(num(n)).toLocaleString('cs-CZ');
  function msgText(o) {
    const c = cfg(), V0 = {
      cislo: o.no, vs: o.no, jmeno: split(o.cust.name).first, cena: n0(goods(o)), box: n0(c.post), adresa: n0(c.postA),
      zbozi: o.lines.filter(l => l.name).map(l => `${int(l.q)}× ${l.name}${l.v ? ' (' + l.v + ')' : ''} – ${kc(num(l.price) * int(l.q))}`).join('\n'),
      postovne: kc(o.post), celkem: kc(total(o)), ucet: c.acc || '(doplňte číslo účtu v nastavení)',
      kam: o.dl.t === 'addr' ? 'adresu ' + where(o) : o.dl.p && o.dl.p.name ? 'výdejní místo ' + o.dl.p.name : 'vybrané výdejní místo',
    };
    return String(c.tpl || TPL).replace(/\{(\w+)\}/g, (m, k) => (V0[k] != null ? String(V0[k]) : m));
  }

  /* ---------- Facebook ---------- */
  const ofC = (k, c) => orders().find(o => o.fb && o.fb.k === k && o.fb.c === c) || null;
  function fbBtn(x, c) {
    const o = ofC(x.k, c.k);
    return o ? `<button class="btn sm ghost" data-act="odOpen" data-id="${esc(o.id)}">📦 č. ${esc(o.no)} · ${esc(STN[stOf(o)][0])}</button><button class="btn sm ghost" data-act="odRez" data-k="${esc(x.k)}" data-c="${esc(c.k)}" aria-label="Zprávy k rezervaci – ${esc(c.kdo || '')}">💬</button>` : `<button class="btn sm" data-act="odRez" data-k="${esc(x.k)}" data-c="${esc(c.k)}">📦 Rezervovat</button>`;
  }
  function fbList(x) {
    const L = orders().filter(o => o.fb && o.fb.k === x.k); if (!L.length) return '';
    return `<div class="odfbl"><b class="small">📦 Kam poslat (${L.length})</b>${L.map(o => `<button class="odfbo" data-act="odOpen" data-id="${esc(o.id)}"><span class="grow"><b>${esc(o.cust.name || '?')}</b> <span class="small mut">${esc(linesT(o))}</span><span class="small">📍 ${esc(where(o))}</span></span>${chip(o)}</button>`).join('')}</div>`;
  }
  const activeFb = () => orders().filter(o => o.fb && ['miss', 'pay', 'paid', 'lab'].includes(stOf(o)));
  function fbTop() { const n = activeFb().length; return `<button class="btn sm ghost" data-act="odGo">📦 Odesílání</button>${n ? `<button class="btn sm ghost" data-act="odWhere">📍 Kam poslat (${n})</button>` : ''}`; }
  /* jména s adresami podle skupin z Facebooku – co ještě čeká na odeslání */
  function dlgWhere() {
    const by = new Map();
    for (const o of orders().filter(x => ['miss', 'pay', 'paid', 'lab'].includes(stOf(x)))) { const g = (o.fb && o.fb.g) || 'Bez skupiny'; if (!by.has(g)) by.set(g, []); by.get(g).push(o); }
    const G = [...by.entries()].sort((a, b) => a[0].localeCompare(b[0], 'cs'));
    openDlg(`<h2>📦 Kam poslat – podle skupin</h2>${G.length ? G.map(([g, os]) => `<h3>${esc(g)} <span class="small mut">${os.length}</span></h3><div class="odfbl">${os.map(o => `<button class="odfbo" data-act="odOpen" data-id="${esc(o.id)}"><span class="grow"><b>${esc(o.cust.name || '?')}</b> <span class="small mut">${esc(linesT(o))}</span><span class="small">📍 ${esc(where(o))}${o.cust.phone ? ' · ' + esc(o.cust.phone) : ''}</span></span>${chip(o)}</button>`).join('')}</div>`).join('') : '<p class="small mut">Nic nečeká na odeslání.</p>'}
      <div class="acts prwrap"><button class="btn ghost" id="owCopy"${G.length ? '' : ' disabled'}>Zkopírovat seznam</button><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" data-act="odGo">Otevřít Odesílání</button></div>`, d => {
      $('#owCopy', d).onclick = async () => toast((await copyText(G.map(([g, os]) => `${g}:\n` + os.map(o => `- ${o.cust.name || '?'}: ${where(o)}${o.cust.phone ? ', ' + o.cust.phone : ''} (${linesT(o)}) – ${STN[stOf(o)][0]}`).join('\n')).join('\n\n'))) ? 'Seznam je zkopírovaný.' : 'Kopírování se nepovedlo.');
    }, 'Kam poslat');
  }
  function blank() { const c = cfg(); return { id: 'or-' + rid(), no: '', at: Date.now(), by: X().meName(), src: 'ruc', cust: {}, dl: { t: 'box', p: null }, lines: [], post: num(c.post), w: num(c.w) || 0.5, t: {}, note: '' }; }
  function fromFb(x, c) {
    const o = blank(); o.src = 'fb'; o.fb = { k: x.k, c: c.k, g: x.g || '', t: x.t || '', url: c.url || x.url || '' };
    o.cust.name = s0(c.kdo, 64); o.cust.fb = o.cust.name;
    const ob = c.o || {}, name = ob.z || x.t || '', it = findItem(name, ob.v);
    o.lines = [{ id: rid(), it: it ? it.id : '', name: it ? it.name : s0(name, 100), v: it ? it.v || '' : s0(ob.v, 30), q: Math.min(99, int(ob.n) || 1), price: num(ob.c) || num(x.pr) || (it ? num(it.price) : 0), add: Date.now() }];
    const k = custFind(o.cust.name, o.cust.fb); if (k) { applyCust(o, k); o.known = 1; }
    if (o.dl.t === 'addr' && num(cfg().postA)) o.post = num(cfg().postA);
    return o;
  }

  /* ---------- pohledy ---------- */
  function firmBtn() { const c = counts(), n = c.paid + c.lab; return `<button class="btn sm ghost" data-act="odGo">📦 Odesílání${n ? ` (${n})` : ''}</button>`; }
  function homeLine() {
    if (!orders().length) return null;
    const c = counts(), parts = [];
    if (c.paid + c.lab) parts.push(`${c.paid + c.lab} k odeslání`);
    if (c.pay) parts.push(`${c.pay} čeká na platbu`);
    if (c.miss) parts.push(`${c.miss} bez údajů`);
    return parts.length ? { t: '📦 ' + parts.join(' · '), n: c.paid + c.lab, hot: c.old > 0 } : null;
  }
  function actsFor(o, s) {
    const b = (act, label, main) => `<button class="btn sm${main ? '' : ' ghost'}" data-act="${act}" data-id="${esc(o.id)}">${label}</button>`, L = [];
    if (s === 'pay' || s === 'miss') { L.push(b('odMsg', '💬 Zpráva s platbou')); L.push(b('odPaid', '✓ Zaplaceno', s === 'pay')); }
    if (s === 'paid') L.push(b('odLabel', '🏷️ Štítek', true));
    if (s === 'lab') { L.push(b('odSent', '✓ Předáno', true)); L.push(b('odLabel', '🏷️ Štítek znovu')); }
    if (s === 'sent') L.push(b('odDone', '✓ Doručeno'));
    L.push(b('odOpen', 'Upravit'));
    return L.join('');
  }
  function row(o, sel) {
    const s = stOf(o), m = s === 'storno' ? [] : missing(o), z = o.zas || {};
    return `<article class="odrow st-${s}">${sel ? `<input type="checkbox" class="odck" data-id="${esc(o.id)}" data-g="${s}" aria-label="Vybrat objednávku č. ${esc(o.no)}">` : ''}
      <div class="grow odmain"><div class="odtop"><b>${esc(o.cust.name || 'Bez jména')}</b> <span class="small mut">č. ${esc(o.no)}${o.fb && o.fb.g ? ' · ' + esc(o.fb.g) : ''}</span> ${chip(o)}</div>
        <span class="small">${esc(linesT(o) || 'bez zboží')} · <b>${esc(kc(total(o)))}</b></span>
        <span class="small mut">📍 ${esc(where(o))}${o.cust.phone ? ' · ' + esc(o.cust.phone) : ''}</span>
        ${m.length ? `<span class="small prerr">Chybí: ${esc(m.join(', '))}</span>` : ''}
        ${z.bc ? `<span class="small">🏷️ ${esc(z.bc)}${z.st ? ' · ' + esc(z.st) : ''}${z.until && z.code === 5 ? ' do ' + esc(X().fDY(z.until)) : ''} · <a href="${TRACK(z.bc)}" target="_blank" rel="noopener">sledovat</a></span>` : ''}
      </div><div class="odacts">${actsFor(o, s)}</div></article>`;
  }
  function ordersHTML(q) {
    const t = V.odT || 'todo';
    let L = orders().filter(o => !q || fold(qOf(o)).includes(q));
    const groups = [...new Set(L.map(o => o.fb && o.fb.g).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'cs'));
    if (V.odG && !groups.includes(V.odG)) V.odG = '';
    const gch = groups.length > 1 ? `<div class="chips odgch"><button class="chip${!V.odG ? ' on' : ''}" data-act="odG" data-v="" aria-pressed="${!V.odG}">Všechny skupiny</button>${groups.map(g => `<button class="chip${V.odG === g ? ' on' : ''}" data-act="odG" data-v="${esc(g)}" aria-pressed="${V.odG === g}">${esc(g)}</button>`).join('')}</div>` : '';
    if (V.odG) L = L.filter(o => o.fb && o.fb.g === V.odG);
    if (t === 'sent') {
      const D = L.filter(o => ['sent', 'done', 'storno'].includes(stOf(o))).sort((a, b) => (b.t.sent || b.upd || 0) - (a.t.sent || a.upd || 0)).slice(0, 150);
      return gch + (S().zas ? '<div class="acts"><button class="btn sm ghost" data-act="odRefresh">↻ Aktualizovat stav zásilek</button></div>' : '') + (D.length ? D.map(o => row(o, false)).join('') : '<p class="small mut">Zatím nic odeslaného.</p>');
    }
    const G = [['paid', 'Zaplaceno – zabalit a odeslat', 'Bez zaškrtnutí se použijí všechny v této skupině.'], ['lab', 'Štítek hotový – předat Zásilkovně', ''], ['pay', 'Čeká na platbu', ''], ['miss', 'Chybí údaje', 'Doplňte adresu nebo výdejní místo – nejrychleji vložením zprávy od zákaznice (Upravit → Vložit adresu ze zprávy).']];
    let h = '';
    for (const [s, title, hint] of G) {
      const g = L.filter(o => stOf(o) === s).sort((a, b) => (a.t.paid || a.at || 0) - (b.t.paid || b.at || 0)); if (!g.length) continue;
      const bulk = s === 'paid' ? '<div class="acts prwrap"><button class="btn sm" data-act="odBulk" data-op="labels" data-g="paid">🏷️ Štítky Zásilkovny</button><button class="btn sm ghost" data-act="odBulk" data-op="pack" data-g="paid">📋 Seznam k zabalení</button></div>'
        : s === 'lab' ? '<div class="acts prwrap"><button class="btn sm" data-act="odBulk" data-op="sent" data-g="lab">✓ Předáno Zásilkovně</button><button class="btn sm ghost" data-act="odBulk" data-op="labels" data-g="lab">🏷️ Štítky znovu</button><button class="btn sm ghost" data-act="odBulk" data-op="pack" data-g="lab">📋 Seznam k zabalení</button></div>' : '';
      h += `<section class="odgrp"><h2>${esc(title)} <span class="small mut">${g.length}</span></h2>${hint && (s === 'miss' || g.length > 1) ? `<p class="small mut">${esc(hint)}</p>` : ''}${bulk}${g.map(o => row(o, s === 'paid' || s === 'lab')).join('')}</section>`;
    }
    return gch + (h || `<p class="small mut">${orders().length ? 'Vše vyřízeno ✓' : 'Zatím žádné objednávky. Vytvořte je tlačítkem 📦 Objednávka u komentáře na Facebooku, nebo + Objednávka.'}</p>`);
  }
  function stockHTML(q) {
    const imp = S().imp, T = shTodo(), all0 = items(), L = all0.filter(it => !q || fold(itLabel(it)).includes(q)).sort((a, b) => a.name.localeCompare(b.name, 'cs') || String(a.v || '').localeCompare(String(b.v || ''), 'cs', { numeric: true }));
    const head = `<div class="acts prwrap"><button class="btn sm" data-act="odImp">⬆️ Nahrát export ze Shoptetu</button><button class="btn sm ghost" data-act="odItem">+ Zboží ručně</button>${T.length ? `<button class="btn sm" data-act="odShop">🔄 Úpravy pro Shoptet (${shGroups(T).length})</button>` : ''}</div>
      <p class="small mut">${imp ? `Stav ze Shoptetu: ${esc(fTT(imp.at))} · ${esc(imp.file || '')} · ${pl(imp.n, 'položka', 'položky', 'položek')}.` : 'Sklad zatím není nahraný. Ve Shoptetu: Produkty → Export → CSV se sloupci kód a sklad, soubor nahrajte sem.'}</p>`;
    if (!all0.length) return head;
    const row1 = it => { const p = pend(it), a = avail(it); return `<div class="odit${a <= 0 ? ' out' : ''}"><div class="grow"><b>${esc(it.name)}</b>${it.v ? ` <span class="prdue">${esc(it.v)}</span>` : ''}<span class="small mut">${it.code ? 'kód ' + esc(it.code) : 'jen v aplikaci'}${num(it.price) ? ' · ' + esc(kc(it.price)) : ''}</span></div><div class="odnum"><b class="${a < 0 ? 'prneg' : ''}">${a}</b><span class="small mut">volné${p ? ` · ${p} rezerv.` : ''}</span></div><button class="btn sm ghost" data-act="odItem" data-id="${esc(it.id)}" aria-label="Upravit ${esc(it.name)}">${ic('edit')}</button></div>`; };
    return head + `<div class="odits">${L.slice(0, 300).map(row1).join('') || '<p class="small mut">Nic nenalezeno.</p>'}</div>${L.length > 300 ? `<p class="small mut">Zobrazeno 300 z ${L.length} – hledejte.</p>` : ''}`;
  }
  function custHTML(q) {
    const L = custs().filter(c => !q || fold([c.name, c.fb, c.city, c.phone, c.email].join(' ')).includes(q)).sort((a, b) => String(a.name).localeCompare(String(b.name), 'cs'));
    if (!custs().length) return '<p class="small mut">Adresář se plní sám z objednávek. Příště stačí jméno z Facebooku a adresa se doplní.</p>';
    return `<div class="odits">${L.slice(0, 300).map(c => { const n = ordersOfCust(c.id).length, adr = c.dlt === 'addr' ? [c.street, [c.zip, c.city].filter(Boolean).join(' ')].filter(Boolean).join(', ') : c.p && c.p.id ? `${c.p.name || 'výdejní místo'} (${c.p.id})` : [c.street, c.city].filter(Boolean).join(', ');
      return `<div class="odit"><div class="grow"><b>${esc(c.name)}</b>${c.fb && ckey(c.fb) !== ckey(c.name) ? ` <span class="small mut">FB: ${esc(c.fb)}</span>` : ''}<span class="small">📍 ${esc(adr || 'bez adresy')}</span><span class="small mut">${esc([c.phone, c.email].filter(Boolean).join(' · '))}${n ? ` · ${pl(n, 'objednávka', 'objednávky', 'objednávek')}` : ''}</span></div><button class="btn sm ghost" data-act="odNew" data-cu="${esc(c.id)}">+ Objednávka</button><button class="btn sm ghost" data-act="odCust" data-id="${esc(c.id)}" aria-label="Upravit ${esc(c.name)}">${ic('edit')}</button></div>`; }).join('') || '<p class="small mut">Nic nenalezeno.</p>'}</div>`;
  }
  function listHTML() {
    const t = V.odT || 'todo', q = fold(V.odQ || '').trim();
    return t === 'stock' ? stockHTML(q) : t === 'cust' ? custHTML(q) : ordersHTML(q);
  }
  function view() {
    const t = V.odT || 'todo', c = counts(), tb = (v, l) => `<button data-act="odT" data-v="${v}" aria-pressed="${t === v}">${l}</button>`;
    if (S().zas) setTimeout(() => zRefresh(false), 400);
    return `<div class="row" style="align-items:center;gap:8px"><button class="btn sm ghost" data-act="prBack" aria-label="Zpět na Práci">${ic('back')}</button><h1 class="grow">📦 Odesílání</h1><button class="btn sm ghost" data-act="odCfg" aria-label="Nastavení odesílání">${ic('cog')}</button></div>
      <p class="small mut">Fashion Avenue: objednávky z Facebooku, kam co poslat, sklad a štítky Zásilkovny.</p>
      <div class="acts prwrap"><button class="btn sm" data-act="odNew">+ Objednávka</button><button class="btn sm ghost" data-act="prFb">📣 Facebook${X().fbAsk() ? ` (${X().fbAsk()})` : ''}</button></div>
      <div class="seg odseg">${tb('todo', `K vyřízení (${c.todo})`)}${tb('sent', 'Odeslané')}${tb('cust', 'Adresář')}${tb('stock', 'Sklad')}</div>
      <input class="inp" id="odQ" type="search" placeholder="${t === 'stock' ? 'Hledat zboží, kód, velikost…' : t === 'cust' ? 'Hledat jméno, město, telefon…' : 'Hledat jméno, zboží, město…'}" value="${esc(V.odQ || '')}" aria-label="Hledat" style="margin-top:10px">
      <div id="odList">${listHTML()}</div>`;
  }

  /* ---------- dialogy ---------- */
  function dlgOrder(o0, isNew) {
    const o = oN(JSON.parse(JSON.stringify(o0))), its = items(), byLab = new Map(its.map(it => [itLabel(it), it])), C = cfg();
    const known = (isNew && o.cust.id && S().cust[o.cust.id]) || (o.known && !o.t.paid && !o.t.sent);
    let lines = (o.lines.length ? o.lines : [newLine()]).map(l => Object.assign({}, l));
    const ptH = p => (p && p.id ? `<b>${esc(p.name || 'Výdejní místo')}</b> <span class="small mut">ID ${esc(p.id)}</span>` : p && p.name ? `<span>${esc(p.name)}</span> <span class="small prerr">– vyberte na mapě (chybí ID)</span>` : '<span class="small mut">Výdejní místo zatím není vybrané.</span>');
    const lineH = (l, i) => `<div class="odline" data-i="${i}"><input class="inp odln" list="odItems" maxlength="100" value="${esc(l.name || '')}" placeholder="Zboží" aria-label="Zboží ${i + 1}"><input class="inp odlv" maxlength="30" value="${esc(l.v || '')}" placeholder="Vel." aria-label="Velikost ${i + 1}"><input class="inp odlq" type="number" min="1" max="99" inputmode="numeric" value="${int(l.q) || 1}" aria-label="Kusů ${i + 1}"><input class="inp odlp" type="number" min="0" step="1" inputmode="numeric" value="${num(l.price) || ''}" placeholder="Kč/ks" aria-label="Cena za kus ${i + 1}"><button type="button" class="btn sm ghost" data-rm="${i}" aria-label="Odebrat zboží ${i + 1}">×</button><span class="small odlst" data-st="${i}"></span></div>`;
    const T = o.t, tk = (id, k, l) => `<label class="odtk"><input type="checkbox" id="${id}"${T[k] ? ' checked' : ''}> ${l}${T[k] ? ` <span class="small mut">${esc(fT(T[k]))}</span>` : ''}</label>`;
    openDlg(`<h2>📦 ${isNew ? 'Nová objednávka' : 'Objednávka č. ' + esc(o.no)}</h2>
      ${o.fb ? `<p class="small mut">Z Facebooku: ${esc([o.fb.t, o.fb.g].filter(Boolean).join(' · ') || 'příspěvek')}${o.fb.url ? ` · <a href="${esc(o.fb.url)}" target="_blank" rel="noopener">otevřít</a>` : ''}</p>` : ''}
      ${known ? '<p class="prok small" id="odKnown">Známá zákaznice – údaje jsou z minulé objednávky. Zkontrolujte je.</p>' : '<p class="prok small" id="odKnown" hidden></p>'}
      <h3>Zákaznice</h3>
      <details class="odpaste"${(isNew && !known) || (!isNew && !o.t.paid && missing(o).some(m => /adresa|místo|telefon/.test(m))) ? ' open' : ''}><summary>📋 Vložit adresu ze zprávy</summary><textarea class="inp" id="odPaste" rows="4" maxlength="1500" placeholder="Sem vložte zprávu s adresou: jméno, ulice, PSČ a město, telefon, e-mail nebo výdejní místo"></textarea><button type="button" class="btn sm" id="odParse">Rozpoznat</button> <span class="small mut" id="odParsed"></span></details>
      <div class="prgrid"><label class="small mut">Jméno a příjmení<input class="inp" id="odN" maxlength="64" value="${esc(o.cust.name || '')}" autocomplete="off"></label>
        <label class="small mut">Telefon<input class="inp" id="odPh" type="tel" maxlength="20" value="${esc(o.cust.phone || '')}"></label>
        <label class="small mut">E-mail<input class="inp" id="odEm" type="email" maxlength="80" value="${esc(o.cust.email || '')}"></label></div>
      <h3>Doručení – Zásilkovna</h3>
      <div class="seg" id="odDl"><button type="button" data-v="box" aria-pressed="${o.dl.t !== 'addr'}">Výdejní místo / Z-BOX</button><button type="button" data-v="addr" aria-pressed="${o.dl.t === 'addr'}">Na adresu</button></div>
      <div id="odBox"${o.dl.t === 'addr' ? ' hidden' : ''}><div class="odpt" id="odPt">${ptH(o.dl.p)}</div><div class="acts prwrap"><button type="button" class="btn sm" id="odMap">🗺️ Vybrat na mapě</button></div>
        <details><summary class="small">Zadat ručně</summary><div class="prgrid"><label class="small mut">ID výdejního místa<input class="inp" id="odPid" inputmode="numeric" maxlength="10" value="${esc(o.dl.p && o.dl.p.id || '')}"></label><label class="small mut">Název<input class="inp" id="odPnm" maxlength="120" value="${esc(o.dl.p && o.dl.p.name || '')}"></label></div></details></div>
      <div id="odAddr" class="prgrid"${o.dl.t === 'addr' ? '' : ' hidden'}><label class="small mut">Ulice a číslo<input class="inp" id="odSt" maxlength="64" value="${esc(o.cust.street || '')}"></label><label class="small mut">PSČ<input class="inp" id="odZip" inputmode="numeric" maxlength="6" value="${esc(o.cust.zip || '')}"></label><label class="small mut">Město<input class="inp" id="odCity" maxlength="40" value="${esc(o.cust.city || '')}"></label></div>
      <h3>Zboží</h3><div id="odLines"></div><button type="button" class="btn sm ghost" id="odAdd">+ Další zboží</button>
      <datalist id="odItems">${its.slice(0, 800).map(it => `<option value="${esc(itLabel(it))}"></option>`).join('')}</datalist>
      <div class="prgrid" style="margin-top:10px"><label class="small mut">Poštovné (Kč)<input class="inp" id="odPost" type="number" min="0" step="1" inputmode="numeric" value="${num(o.post) || 0}"></label><label class="small mut">Hmotnost balíku (kg)<input class="inp" id="odW" type="number" min="0.05" step="0.05" inputmode="decimal" value="${num(o.w) || 0.5}"></label></div>
      <label class="small mut" for="odNote">Poznámka</label><input class="inp" id="odNote" maxlength="200" value="${esc(o.note || '')}">
      ${isNew ? '' : `<div class="odstate">${tk('odTp', 'paid', 'Zaplaceno')}${tk('odTs', 'sent', 'Odesláno')}${tk('odTd', 'done', 'Doručeno')}${tk('odTx', 'storno', 'Storno')}</div>`}
      <p class="prtot">Celkem: <b id="odTot"></b></p><p class="prerr" id="odE" hidden></p>
      <div class="acts prwrap">${isNew ? '' : '<button class="btn ghost badb" id="odDel">Smazat</button>'}<button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="odOk">Uložit</button></div>`, d => {
      const box = $('#odLines', d), err = t => { const e = $('#odE', d); e.textContent = t; e.hidden = !t; };
      const upd = () => { const tmp = Object.assign({}, o, { lines, post: num($('#odPost', d).value) }); $('#odTot', d).textContent = kc(total(tmp)); };
      const stockInfo = () => lines.forEach((l, i) => {
        const el = $(`[data-st="${i}"]`, box), it = itemOf(l.it); if (!el) return;
        if (!it) { el.textContent = l.name && its.length ? 'není ve skladu' : ''; el.className = 'small odlst mut'; return; }
        const a = avail(it, o.id) - lines.filter(x => x.it === it.id).reduce((s, x) => s + int(x.q), 0);
        el.textContent = a >= 0 ? `po objednávce zbude ${a}` : `⚠️ chybí ${-a} ks`; el.className = 'small odlst ' + (a >= 0 ? 'prok' : 'prerr');
      });
      const draw = () => { box.innerHTML = lines.map(lineH).join(''); stockInfo(); upd(); };
      box.addEventListener('input', e => {
        const r = e.target.closest('.odline'); if (!r) return; const l = lines[+r.dataset.i]; if (!l) return;
        if (e.target.classList.contains('odln')) {
          const it = byLab.get(e.target.value);
          if (it) { l.it = it.id; l.name = it.name; l.v = it.v || ''; if (num(it.price)) l.price = num(it.price); e.target.value = it.name; $('.odlv', r).value = l.v; $('.odlp', r).value = num(l.price) || ''; }
          else { l.name = s0(e.target.value, 100); const cur = itemOf(l.it); if (cur && cur.name !== l.name) l.it = ''; }
        } else if (e.target.classList.contains('odlv')) {
          l.v = s0(e.target.value, 30); const m = its.find(it => it.name === l.name && ckey(it.v) === ckey(l.v)); const cur = itemOf(l.it);
          l.it = m ? m.id : cur && ckey(cur.v) === ckey(l.v) ? cur.id : '';
        } else if (e.target.classList.contains('odlq')) l.q = Math.min(99, int(e.target.value) || 1);
        else if (e.target.classList.contains('odlp')) l.price = num(e.target.value);
        stockInfo(); upd();
      });
      box.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; lines.splice(+b.dataset.rm, 1); if (!lines.length) lines.push(newLine()); draw(); });
      $('#odAdd', d).onclick = () => { lines.push(newLine()); draw(); };
      $('#odPost', d).addEventListener('input', upd);
      const setDl = t => {
        const prev = o.dl.t; o.dl.t = t; $$('#odDl [data-v]', d).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === t)));
        $('#odBox', d).hidden = t === 'addr'; $('#odAddr', d).hidden = t !== 'addr';
        const pp = $('#odPost', d), dPrev = num(prev === 'addr' ? C.postA : C.post), dNew = num(t === 'addr' ? C.postA : C.post);
        if (prev !== t && dNew && (num(pp.value) === dPrev || !num(pp.value))) pp.value = dNew;
        upd();
      };
      $('#odDl', d).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setDl(b.dataset.v); });
      const setPt = p => { o.dl.p = p; $('#odPt', d).innerHTML = ptH(p); $('#odPid', d).value = p ? p.id || '' : ''; $('#odPnm', d).value = p ? p.name || '' : ''; };
      $('#odMap', d).onclick = () => zWidget(p => setPt(p));
      const man = () => { const id = String($('#odPid', d).value || '').replace(/\D/g, ''), nm = s0($('#odPnm', d).value, 120); o.dl.p = id || nm ? Object.assign({}, o.dl.p && String(o.dl.p.id) === id ? o.dl.p : {}, { id, name: nm }) : null; $('#odPt', d).innerHTML = ptH(o.dl.p); };
      $('#odPid', d).addEventListener('input', man); $('#odPnm', d).addEventListener('input', man);
      const fill = (k, cust) => {
        const set = (id, v) => { if (v) $(id, d).value = v; };
        set('#odN', cust.name); set('#odPh', cust.phone); set('#odEm', cust.email); set('#odSt', cust.street); set('#odZip', cust.zip); set('#odCity', cust.city);
        if (k && k.p && k.p.id && k.dlt !== 'addr') { setDl('box'); setPt(Object.assign({}, k.p)); } else if (k && k.dlt === 'addr') setDl('addr');
      };
      $('#odN', d).addEventListener('change', () => {
        if (!isNew || $('#odPh', d).value || $('#odSt', d).value || $('#odPid', d).value) return;
        const k = custFind($('#odN', d).value, o.cust.fb); if (!k) return;
        o.cust.id = k.id; fill(k, k); const kn = $('#odKnown', d); kn.textContent = 'Známá zákaznice – údaje jsou z minulé objednávky. Zkontrolujte je.'; kn.hidden = false;
      });
      $('#odParse', d).onclick = () => {
        const r = parseAddr($('#odPaste', d).value); fill(null, r);
        if (r.pointText || r.pointId) { setDl('box'); if (r.pointId) $('#odPid', d).value = r.pointId; if (r.pointText) $('#odPnm', d).value = r.pointText; man(); } else if (r.street && r.city) setDl('addr');
        const got = [r.name && 'jméno', r.phone && 'telefon', r.email && 'e-mail', r.street && 'ulice', r.zip && 'PSČ', r.city && 'město', (r.pointText || r.pointId) && 'výdejní místo'].filter(Boolean);
        $('#odParsed', d).textContent = got.length ? `Rozpoznáno: ${got.join(', ')}. Zkontrolujte to.${r.pointText && !r.pointId ? ' Výdejní místo pak vyberte na mapě.' : ''}` : 'Nic jsem nerozpoznal – vyplňte údaje ručně.';
      };
      $('#odOk', d).onclick = () => {
        const c = o.cust;
        Object.assign(c, { name: s0($('#odN', d).value, 64), phone: s0($('#odPh', d).value, 20), email: s0($('#odEm', d).value, 80).toLowerCase(), street: s0($('#odSt', d).value, 64), zip: s0($('#odZip', d).value, 6), city: s0($('#odCity', d).value, 40) });
        if (!c.name) { err('Napište aspoň jméno.'); return; }
        if (c.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(c.email)) { err('E-mail nevypadá správně.'); return; }
        if (o.dl.t !== 'addr') man();
        o.lines = lines.filter(l => s0(l.name, 1)).map(l => Object.assign(l, { id: l.id || rid(), q: Math.min(99, int(l.q) || 1), price: num(l.price), add: l.add || Date.now() }));
        o.post = num($('#odPost', d).value); o.w = Math.max(0.05, num($('#odW', d).value) || 0.5); o.note = s0($('#odNote', d).value, 200);
        if (!isNew) { const now = Date.now(); for (const [id, k] of [['#odTp', 'paid'], ['#odTs', 'sent'], ['#odTd', 'done'], ['#odTx', 'storno']]) o.t[k] = $(id, d).checked ? (o.t[k] || now) : 0; }
        if (isNew) { o.no = nextNo(); o.at = Date.now(); o.by = X().meName(); }
        o.upd = Date.now(); custSave(o); S().orders[o.id] = o;
        if (o.fb) { const x = X().fbD().posts[o.fb.k], cc = x && x.c && x.c[o.fb.c]; if (cc && cc.st !== 'done') { cc.st = 'done'; cc.at = Date.now(); x.upd = Date.now(); } }
        save(); closeDlg(); renderTab();
        const m = missing(o); toast(isNew ? `Objednávka č. ${o.no} je uložená${o.fb ? ' a komentář vyřízený' : ''}.${m.length ? ' Chybí: ' + m.join(', ') + '.' : ''}` : 'Uloženo.');
      };
      const del = $('#odDel', d);
      if (del) del.onclick = () => confirmDlg(`Smazat objednávku č. ${o.no}?`, 'Zboží se vrátí do volného skladu. Když už bylo odečtené ve Shoptetu, objeví se v Úpravách pro Shoptet jako vrácení.', 'Smazat', () => { const x = S().orders[o.id]; if (x) { oN(x); x.del = true; x.t.storno = x.t.storno || Date.now(); x.upd = Date.now(); save(); } renderTab(); }, 'Nechat', true);
      draw();
    }, 'Objednávka');
  }
  function dlgMsg(o) {
    const c = cfg();
    openDlg(`<h2>💬 Zpráva s platbou – č. ${esc(o.no)}</h2>${c.acc ? '' : '<p class="prwarn1">Chybí číslo účtu – doplňte ho v nastavení odesílání (⚙).</p>'}
      <textarea class="inp" id="odMx" rows="9" maxlength="1500">${esc(msgText(o))}</textarea>
      <p class="small mut">Zprávu pošlete zákaznici do Messengeru nebo pod komentář. Variabilní symbol je číslo objednávky.</p>
      <div class="acts prwrap"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn ghost" id="odMc">Zkopírovat</button>${o.fb && o.fb.url ? '<button class="btn" id="odMg">Zkopírovat a otevřít na FB</button>' : ''}</div>`, d => {
      const mark = () => { const x = orderOf(o.id); if (x && !x.t.msg) { x.t.msg = Date.now(); x.upd = Date.now(); save(); } };
      $('#odMc', d).onclick = async () => { toast((await copyText($('#odMx', d).value)) ? 'Zpráva je zkopírovaná.' : 'Kopírování se nepovedlo.'); mark(); };
      const g = $('#odMg', d); if (g) g.onclick = async () => { await copyText($('#odMx', d).value); window.open(o.fb.url, '_blank', 'noopener'); mark(); closeDlg(); renderTab(); };
    }, 'Zpráva s platbou');
  }
  /* rezervace z komentáře: odpověď pod komentář + soukromá zpráva s platbou (Facebook z aplikace psát neumí – kopíruje se) */
  function dlgRez(o, x, c) {
    const C = cfg(), url = (c && c.url) || (x && x.url) || (o.fb && o.fb.url) || '';
    openDlg(`<h2>📦 Rezervace – ${esc(o.cust.name || c && c.kdo || '')}</h2>
      <p class="small mut">Objednávka č. ${esc(o.no)} · ${esc(linesT(o) || 'zboží doplňte')} · ${esc(kc(goods(o)))}${c && c.text ? ` · „${esc(c.text)}“` : ''}</p>
      ${C.acc ? '' : '<p class="prwarn1">Chybí číslo účtu – doplňte ho v nastavení odesílání (⚙).</p>'}${o.known ? '<p class="prok small">Známá zákaznice – adresa a kontakt z minulé objednávky jsou v objednávce.</p>' : ''}
      <h3>1. Odpověď pod komentář</h3><textarea class="inp" id="orR" rows="2" maxlength="600">${esc(C.rez || REZ)}</textarea>
      <div class="acts prwrap"><button class="btn sm${url ? '' : ' ghost'}" id="orRc">Zkopírovat${url ? ' a otevřít komentář' : ''}</button></div>
      <h3>2. Soukromá zpráva</h3><textarea class="inp" id="orM" rows="7" maxlength="1500">${esc(msgText(o))}</textarea>
      <div class="acts prwrap"><button class="btn sm" id="orMc">Zkopírovat zprávu</button></div>
      <p class="small mut">Facebook z aplikace psát neumí: text se zkopíruje a vy ho vložíte. Až zákaznice pošle výdejní místo nebo adresu, otevřete objednávku a vložte její zprávu (Vložit adresu ze zprávy).</p>
      <div class="acts prwrap"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" data-act="odOpen" data-id="${esc(o.id)}">Otevřít objednávku</button></div>`, d => {
      $('#orRc', d).onclick = async () => { const ok = await copyText($('#orR', d).value); if (url) window.open(url, '_blank', 'noopener'); else toast(ok ? 'Zkopírováno.' : 'Kopírování se nepovedlo.'); };
      $('#orMc', d).onclick = async () => { toast((await copyText($('#orM', d).value)) ? 'Zpráva je zkopírovaná – vložte ji do soukromé zprávy.' : 'Kopírování se nepovedlo.'); const q = orderOf(o.id); if (q && !q.t.msg) { q.t.msg = Date.now(); q.upd = Date.now(); save(); } };
    }, 'Rezervace');
  }
  function dlgLabels(list) {
    const z = S().zas, C = cfg(), nw = list.filter(o => !(o.zas && o.zas.id)).length;
    const bad = list.filter(o => missing(o).length), hd = list.some(o => o.dl.t === 'addr') && !C.hd;
    openDlg(`<h2>🏷️ Štítky Zásilkovny</h2><p>${pl(list.length, 'zásilka', 'zásilky', 'zásilek')}${z && nw ? ` · ${nw} se teď založí v Zásilkovně` : ''}.</p>
      <ul class="small odul">${list.map(o => `<li>č. ${esc(o.no)} ${esc(o.cust.name || '')} – ${esc(where(o))}${missing(o).length ? ` <span class="prerr">(chybí ${esc(missing(o).join(', '))})</span>` : ''}</li>`).join('')}</ul>
      ${bad.length ? '<p class="prerr">Nejdřív doplňte chybějící údaje.</p>' : ''}${hd ? '<p class="prerr">Pro doručení na adresu vyberte v nastavení dopravce.</p>' : ''}
      ${z ? '<label class="small mut">Tisk na A4 (4 štítky na list) – začít na pozici<select class="inp" id="odOff"><option value="0">1 – vlevo nahoře</option><option value="1">2 – vpravo nahoře</option><option value="2">3 – vlevo dole</option><option value="3">4 – vpravo dole</option></select></label>'
        : '<p class="small mut">API Zásilkovny není připojené. Stáhněte soubor a v Klientské sekci ho nahrajte (Zásilky → Import zásilek ze souboru). Štítky A6 na A4 pak vytisknete tam.</p>'}
      <p class="prerr" id="odLE" hidden></p>
      <div class="acts prwrap"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn ghost" id="odCsv"${bad.length ? ' disabled' : ''}>Stáhnout soubor pro Zásilkovnu</button>${z ? `<button class="btn" id="odGo"${bad.length || hd ? ' disabled' : ''}>Vytvořit štítky (PDF)</button>` : '<button class="btn" id="odZ">Připojit API Zásilkovny</button>'}</div>`, d => {
      const er = t => { const e = $('#odLE', d); e.textContent = t; e.hidden = !t; };
      $('#odCsv', d).onclick = () => { X().download(new Blob([zCsvText(list)], { type: 'text/csv;charset=utf-8' }), `zasilkovna-${today()}.csv`); toast('Soubor je stažený – nahrajte ho v Klientské sekci Zásilkovny.'); };
      const zb = $('#odZ', d); if (zb) zb.onclick = () => dlgZas();
      const go = $('#odGo', d);
      if (go) go.onclick = async () => {
        go.disabled = true; const t0 = go.textContent; go.textContent = 'Pracuji…'; er(''); const errs = [];
        try {
          const todo = list.filter(o => !(o.zas && o.zas.id));
          if (todo.length) {
            const r = await X().fn('zcreate', { blob: z.blob, packets: todo.map(pk) }); if (!r.ok) throw relink(r);
            for (const x of r.res || []) { const o = orderOf(x.id); if (!o) continue; if (x.ok) { o.zas = { id: String(x.packetId), bc: String(x.barcode || ''), at: Date.now() }; o.upd = Date.now(); } else errs.push(`č. ${o.no}: ${x.err}`); }
            save();
          }
          const L = list.map(o => orderOf(o.id)).filter(o => o && o.zas && o.zas.id);
          if (!L.length) throw new Error(errs.join(' · ') || 'Žádná zásilka se nezaložila.');
          const r2 = await X().fn('zlabels', { blob: z.blob, ids: L.map(o => o.zas.id), offset: +$('#odOff', d).value || 0 }); if (!r2.ok) throw relink(r2);
          X().download(b64blob(r2.pdf, 'application/pdf'), `stitky-zasilkovna-${today()}.pdf`);
          for (const o of L) { o.zas.lab = Date.now(); o.upd = Date.now(); } save();
          if (errs.length) { er('Některé zásilky se nezaložily: ' + errs.join(' · ')); go.textContent = t0; go.disabled = false; renderTab(); return; }
          closeDlg(); renderTab(); toast(`Štítky jsou stažené (${L.length}). Po předání Zásilkovně klepněte na ✓ Předáno.`);
        } catch (e) { er(e.message); go.textContent = t0; go.disabled = false; }
      };
    }, 'Štítky Zásilkovny');
  }
  function dlgCfg() {
    const c = cfg(), z = S().zas, v = k => esc(c[k] == null ? '' : c[k]);
    openDlg(`<h2>⚙️ Nastavení odesílání</h2>
      <div class="prgrid"><label class="small mut">Číslo účtu pro platby<input class="inp" id="ocAcc" maxlength="40" value="${v('acc')}" placeholder="např. 123456789/0800"></label>
        <label class="small mut">Poštovné na výdejní místo (Kč)<input class="inp" id="ocPost" type="number" min="0" step="1" value="${v('post')}"></label>
        <label class="small mut">Poštovné na adresu (Kč)<input class="inp" id="ocPostA" type="number" min="0" step="1" value="${v('postA')}"></label>
        <label class="small mut">Obvyklá hmotnost balíku (kg)<input class="inp" id="ocW" type="number" min="0.05" step="0.05" value="${esc(c.w || 0.5)}"></label></div>
      <h3>Zásilkovna</h3>
      <div class="prgrid"><label class="small mut">Označení odesílatele (Klientská sekce → Odesílatelé)<input class="inp" id="ocEs" maxlength="64" value="${v('eshop')}"></label>
        <label class="small mut">API klíč – 16 znaků, pro mapu výdejních míst<input class="inp" id="ocKey" maxlength="16" value="${esc(c.zkey || (z && z.key) || '')}" autocomplete="off" spellcheck="false"></label>
        <label class="small mut">Doručení na adresu – ID dopravce<input class="inp" id="ocHd" inputmode="numeric" maxlength="8" value="${v('hd')}" list="ocHdL" placeholder="${z ? 'vyberte ze seznamu' : 'z Klientské sekce'}"><datalist id="ocHdL"></datalist></label></div>
      <p class="small">${z ? `✓ Štítky přes API jsou připojené (od ${esc(fT(z.at))}). <button type="button" class="btn sm ghost" id="ocZoff">Odpojit</button>` : 'Bez API se zásilky předávají souborem (import v Klientské sekci). <button type="button" class="btn sm" id="ocZon">Připojit API Zásilkovny</button>'}</p>
      <h3>Rezervace z Facebooku</h3>
      <label class="small mut" for="ocRez">Odpověď pod komentář</label><textarea class="inp" id="ocRez" rows="2" maxlength="600">${esc(c.rez || REZ)}</textarea>
      <label class="small mut" for="ocTpl" style="display:block;margin-top:8px">Soukromá zpráva s platbou</label><textarea class="inp" id="ocTpl" rows="6" maxlength="800">${esc(c.tpl || TPL)}</textarea>
      <p class="small mut">Značky: {cena} = zboží bez poštovného, {box} a {adresa} = poštovné na výdejní místo a na adresu, {ucet}, {vs}, {jmeno}, {zbozi}, {celkem}, {postovne}, {kam}. Čísla jsou bez „Kč“.</p>
      <label class="small mut">Číslo další objednávky = variabilní symbol (prázdné = datum a pořadí, např. 26121401)<input class="inp" id="ocVs" type="number" min="1" max="9999999" step="1" value="${v('vs0')}"></label>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="ocOk">Uložit</button></div>`, d => {
      if (z) X().fn('zcarriers', { blob: z.blob }).then(r => { const dl = $('#ocHdL', d); if (dl && r && r.ok) dl.innerHTML = (r.list || []).map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join(''); }).catch(() => {});
      $('#ocOk', d).onclick = () => {
        const key = s0($('#ocKey', d).value, 16);
        if (key && !/^[0-9a-z]{16}$/i.test(key)) { toast('API klíč má 16 znaků.'); return; }
        S().cfg = Object.assign({}, c, { acc: s0($('#ocAcc', d).value, 40), post: num($('#ocPost', d).value), postA: num($('#ocPostA', d).value), w: Math.max(0.05, num($('#ocW', d).value) || 0.5), eshop: s0($('#ocEs', d).value, 64), zkey: key, hd: String($('#ocHd', d).value || '').replace(/\D/g, '').slice(0, 8), tpl: String($('#ocTpl', d).value || '').slice(0, 800).trim() === TPL ? '' : String($('#ocTpl', d).value || '').slice(0, 800), rez: String($('#ocRez', d).value || '').trim() === REZ ? '' : String($('#ocRez', d).value || '').slice(0, 600).trim(), vs0: Math.min(9999999, int($('#ocVs', d).value)) || 0 });
        S().cfgAt = Date.now(); save(); closeDlg(); renderTab(); toast('Nastavení uložené.');
      };
      const on = $('#ocZon', d); if (on) on.onclick = () => dlgZas();
      const off = $('#ocZoff', d); if (off) off.onclick = () => confirmDlg('Odpojit API Zásilkovny?', 'Aplikace zapomene zašifrovaný přístup. Štítky půjdou zase přes soubor.', 'Odpojit', () => { S().zas = null; S().zasOff = Date.now(); save(); renderTab(); }, 'Nechat', true);
    }, 'Nastavení odesílání');
  }
  function dlgZas() {
    openDlg(`<h2>🔗 Připojit API Zásilkovny</h2>
      <ol class="small"><li>Přihlaste se do Klientské sekce Zásilkovny (client.packeta.com).</li><li>V části Můj účet najděte <b>API heslo</b> (32 znaků) a zkopírujte ho.</li><li>Vložte ho sem. Server ho zašifruje a aplikace má jen zašifrovaný přístup. Heslo nikomu jinému neposílejte.</li></ol>
      <label class="small mut" for="ozPw">API heslo</label><input class="inp" id="ozPw" type="password" autocomplete="off" maxlength="64" spellcheck="false">
      <p class="prerr" id="ozE" hidden></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="ozOk">Připojit</button></div>`, d => {
      $('#ozOk', d).onclick = async () => {
        const i = $('#ozPw', d), pw = i.value.trim(), e = $('#ozE', d), b = $('#ozOk', d); e.hidden = true;
        if (!/^[0-9a-f]{32}$/i.test(pw)) { e.textContent = 'API heslo má 32 znaků (číslice a písmena a–f).'; e.hidden = false; return; }
        b.disabled = true; b.textContent = 'Ověřuji…';
        try {
          const r = await X().fn('zconnect', { pw }); i.value = '';
          if (!r.ok) throw new Error(r.err || 'Připojení se nepovedlo.');
          S().zas = { blob: r.blob, key: r.key || '', at: r.at || Date.now() };
          if (!cfg().zkey && r.key) { S().cfg = Object.assign({}, cfg(), { zkey: r.key }); S().cfgAt = Date.now(); }
          save(); closeDlg(); renderTab(); toast('Zásilkovna je připojená – štítky půjdou rovnou z aplikace.');
        } catch (x) { e.textContent = x.message; e.hidden = false; b.disabled = false; b.textContent = 'Připojit'; }
      };
    }, 'Zásilkovna');
  }
  function dlgImp() {
    openDlg(`<h2>⬆️ Sklad ze Shoptetu</h2>
      <ol class="small"><li>Ve Shoptetu otevřete <b>Produkty → Export</b>.</li><li>Zvolte CSV (nebo XML) se sloupci <b>kód</b> a <b>sklad</b>. Název, varianta a cena se hodí taky.</li><li>Stažený soubor nahrajte sem. Vyprodané zboží se přeskočí.</li></ol>
      <input class="inp" type="file" id="odImpF" accept=".csv,.txt,.xml,text/csv,text/xml,application/xml">
      <p class="small mut" id="odImpI"></p><p class="prerr" id="odImpE" hidden></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="odImpOk" disabled>Nahrát</button></div>`, d => {
      let res = null, file = null, enc = '';
      $('#odImpF', d).onchange = async e => {
        const f = e.target.files[0], er = $('#odImpE', d); res = null; $('#odImpOk', d).disabled = true; er.hidden = true; $('#odImpI', d).textContent = ''; if (!f) return;
        if (f.size > 15 * 1048576) { er.textContent = 'Soubor je moc velký (nejvýš 15 MB).'; er.hidden = false; return; }
        try {
          const dc = decode(await f.arrayBuffer()); res = shoptetParse(dc.t); file = f; enc = dc.enc;
          $('#odImpI', d).textContent = `V souboru je ${pl(res.list.length, 'položka', 'položky', 'položek')}, skladem ${res.list.filter(x => x.stock > 0).length}. Sloupce: ${res.fmt.cCode} a ${res.fmt.cStock}.`;
          $('#odImpOk', d).disabled = false;
        } catch (x) { er.textContent = x.message; er.hidden = false; }
      };
      $('#odImpOk', d).onclick = () => { if (!res) return; const r = shoptetApply(res, file.name, enc, file.lastModified); closeDlg(); V.odT = 'stock'; renderTab(); toast(`Sklad nahraný: ${r.nUpd} aktualizováno, ${r.nNew} nových.`); };
    }, 'Sklad ze Shoptetu');
  }
  function dlgItem(id) {
    const it0 = itemOf(id), it = it0 ? Object.assign({}, it0) : { id: 'it-' + rid(), src: 'ruc', name: '', v: '', code: '', price: 0, stock: 0, at: 0 }, a = it0 ? avail(it0) : 0;
    openDlg(`<h2>${it0 ? 'Upravit zboží' : 'Nové zboží'}</h2>
      <div class="prgrid"><label class="small mut">Název<input class="inp" id="oiN" maxlength="100" value="${esc(it.name)}"></label><label class="small mut">Velikost / varianta<input class="inp" id="oiV" maxlength="30" value="${esc(it.v || '')}"></label>
        <label class="small mut">Kód ve Shoptetu<input class="inp" id="oiC" maxlength="40" value="${esc(it.code || '')}" placeholder="když je zboží i v e-shopu"></label><label class="small mut">Cena (Kč)<input class="inp" id="oiP" type="number" min="0" step="1" value="${num(it.price) || ''}"></label>
        <label class="small mut">Volných kusů teď<input class="inp" id="oiS" type="number" step="1" value="${it0 ? a : ''}"></label></div>
      <p class="small mut">${it0 ? `Teď volných ${a}${pend(it0) ? `, rezervováno ${pend(it0)}` : ''}. Když počet změníte, uloží se jako nový stav.` : 'Zboží bez kódu se odečítá jen tady v aplikaci.'}</p>
      <div class="acts prwrap">${it0 ? '<button class="btn ghost badb" id="oiDel">Smazat</button>' : ''}<button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="oiOk">Uložit</button></div>`, d => {
      $('#oiOk', d).onclick = () => {
        const n = s0($('#oiN', d).value, 100); if (!n) { toast('Napište název.'); return; }
        const sv = $('#oiS', d).value;
        Object.assign(it, { name: n, v: s0($('#oiV', d).value, 30), code: s0($('#oiC', d).value, 40), price: num($('#oiP', d).value), upd: Date.now(), del: false });
        if (!it0 || String(a) !== String(sv).trim() || (it0.code || '') !== it.code) { it.at = Date.now(); it.stock = 0; it.stock = Math.round(num(sv)) + pend(it) - rets(it); } /* „volné teď“ = stav po rezervacích */
        S().items[it.id] = it; save(); closeDlg(); renderTab();
      };
      const del = $('#oiDel', d); if (del) del.onclick = () => confirmDlg('Smazat zboží?', it0.name, 'Smazat', () => { S().items[it0.id] = Object.assign({}, it0, { del: true, upd: Date.now() }); save(); renderTab(); }, 'Nechat', true);
    }, 'Zboží');
  }
  function dlgShop() {
    const T = shTodo(), G = shGroups(T), imp = S().imp, old = !imp || Date.now() - imp.at > 30 * 60e3;
    openDlg(`<h2>🔄 Úpravy pro Shoptet</h2><p class="small">Prodeje z Facebooku je potřeba odečíst i v e-shopu, aby neprodal zboží, které už je pryč. Zrušené objednávky se vrací.</p>
      <div class="prtw"><table class="prtbl"><thead><tr><th>Kód</th><th>Zboží</th><th>Změna</th><th>Nový stav</th></tr></thead><tbody>${G.map(g => `<tr><td>${esc(g.it.code)}</td><td>${esc(g.it.name)}${g.it.v ? ' · ' + esc(g.it.v) : ''}<br><span class="small mut">${esc(g.o.join(', '))}</span></td><td><b class="${g.d < 0 ? 'prneg' : 'prpos'}">${g.d > 0 ? '+' : ''}${g.d}</b></td><td>${Math.max(0, avail(g.it))}</td></tr>`).join('')}</tbody></table></div>
      ${old ? `<p class="prwarn1">Stav ze Shoptetu je ${imp ? 'z ' + esc(fTT(imp.at)) : 'neznámý'}. Před stažením souboru nahrajte čerstvý export, ať soubor nepřepíše novější prodeje z e-shopu. Nebo upravte stav ve Shoptetu ručně podle sloupce Změna.</p>` : ''}
      <p class="small mut">Ve Shoptetu: Produkty → Import → nahrajte soubor (zboží se spáruje podle kódu). Potom klepněte na Hotovo.</p>
      <div class="acts prwrap"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn ghost" id="osCopy">Zkopírovat seznam</button><button class="btn ghost" id="osCsv">Stáhnout soubor pro Shoptet</button><button class="btn" id="osDone">Hotovo – ve Shoptetu upraveno</button></div>`, d => {
      $('#osCopy', d).onclick = async () => toast((await copyText(G.map(g => `${g.it.code} ${g.it.name}${g.it.v ? ' ' + g.it.v : ''}: ${g.d > 0 ? '+' : ''}${g.d} (nový stav ${Math.max(0, avail(g.it))})`).join('\n'))) ? 'Zkopírováno.' : 'Kopírování se nepovedlo.');
      $('#osCsv', d).onclick = () => X().download(new Blob([cp1250(shCsvText(G))], { type: 'text/csv;charset=windows-1250' }), `shoptet-sklad-${today()}.csv`);
      $('#osDone', d).onclick = () => confirmDlg('Upraveno ve Shoptetu?', `Aplikace si poznamená, že ${pl(T.length, 'změna je', 'změny jsou', 'změn je')} v e-shopu hotová.`, 'Ano, hotovo', () => {
        const now = Date.now();
        for (const x of T) { const o = S().orders[x.o.id], l = o && Array.isArray(o.lines) && o.lines.find(q => q.id === x.l.id); if (!l) continue; if (x.d < 0) l.sh = now; else l.shb = now; o.upd = now; }
        save(); renderTab(); toast('Poznamenáno.');
      });
    }, 'Úpravy pro Shoptet');
  }
  function dlgCust(id) {
    const c0 = S().cust[id]; if (!c0 || c0.del) return; const c = Object.assign({}, c0), n = ordersOfCust(id).length;
    openDlg(`<h2>👤 ${esc(c.name)}</h2>
      <div class="prgrid"><label class="small mut">Jméno a příjmení<input class="inp" id="ouN" maxlength="64" value="${esc(c.name || '')}"></label><label class="small mut">Jméno na Facebooku<input class="inp" id="ouF" maxlength="64" value="${esc(c.fb || '')}"></label>
        <label class="small mut">Telefon<input class="inp" id="ouPh" type="tel" maxlength="20" value="${esc(c.phone || '')}"></label><label class="small mut">E-mail<input class="inp" id="ouEm" type="email" maxlength="80" value="${esc(c.email || '')}"></label>
        <label class="small mut">Ulice a číslo<input class="inp" id="ouSt" maxlength="64" value="${esc(c.street || '')}"></label><label class="small mut">PSČ<input class="inp" id="ouZip" maxlength="6" value="${esc(c.zip || '')}"></label><label class="small mut">Město<input class="inp" id="ouCity" maxlength="40" value="${esc(c.city || '')}"></label>
        <label class="small mut">Výdejní místo – ID<input class="inp" id="ouPid" inputmode="numeric" maxlength="10" value="${esc(c.p && c.p.id || '')}"></label><label class="small mut">Výdejní místo – název<input class="inp" id="ouPnm" maxlength="120" value="${esc(c.p && c.p.name || '')}"></label></div>
      <p class="small mut">${pl(n, 'objednávka', 'objednávky', 'objednávek')}. Údaje se použijí u další objednávky.</p>
      <div class="acts prwrap"><button class="btn ghost badb" id="ouDel">Smazat ze seznamu</button><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="ouOk">Uložit</button></div>`, d => {
      $('#ouOk', d).onclick = () => {
        const nm = s0($('#ouN', d).value, 64); if (!nm) { toast('Napište jméno.'); return; }
        const pid = String($('#ouPid', d).value || '').replace(/\D/g, ''), pn = s0($('#ouPnm', d).value, 120);
        Object.assign(c, { name: nm, fb: s0($('#ouF', d).value, 64), phone: s0($('#ouPh', d).value, 20), email: s0($('#ouEm', d).value, 80), street: s0($('#ouSt', d).value, 64), zip: s0($('#ouZip', d).value, 6), city: s0($('#ouCity', d).value, 40), p: pid ? Object.assign({}, c.p && String(c.p.id) === pid ? c.p : {}, { id: pid, name: pn }) : null, upd: Date.now() });
        S().cust[id] = c; save(); closeDlg(); renderTab();
      };
      $('#ouDel', d).onclick = () => confirmDlg('Smazat ze seznamu?', `${c.name} – kontakt zmizí z adresáře. Objednávky si své údaje nechají.`, 'Smazat', () => { S().cust[id] = { id, del: true, upd: Date.now() }; save(); renderTab(); }, 'Nechat', true);
    }, 'Zákaznice');
  }

  /* ---------- akce ---------- */
  const OID = el => orderOf(el.dataset.id);
  const sel = g => { const ids = $$(`.odck[data-g="${g}"]:checked`).map(i => i.dataset.id); return (ids.length ? ids.map(orderOf) : orders().filter(o => stOf(o) === g)).filter(Boolean); };
  const setT = (o, k, msg) => { o.t[k] = o.t[k] ? 0 : Date.now(); o.upd = Date.now(); save(); renderTab(); if (o.t[k]) toast(msg); };
  const acts = {
    odGo: () => { closeDlg(); V.prShip = true; V.prFb = false; V.prF = ''; V.prM = ''; V.odT = 'todo'; V.odQ = ''; renderTab(); window.scrollTo(0, 0); },
    odT: el => { V.odT = el.dataset.v; V.odQ = ''; renderTab(); },
    odG: el => { V.odG = el.dataset.v || ''; const b = $('#odList'); if (b) b.innerHTML = listHTML(); },
    odNew: el => { const o = blank(), k = el.dataset.cu && S().cust[el.dataset.cu]; if (k && !k.del) { applyCust(o, k); if (o.dl.t === 'addr' && num(cfg().postA)) o.post = num(cfg().postA); } dlgOrder(o, true); },
    odOpen: el => { const o = OID(el); if (o) dlgOrder(o, false); },
    odFromFb: el => { const x = X().fbD().posts[el.dataset.k], c = x && x.c && x.c[el.dataset.c]; if (!c) return; const o = ofC(x.k, c.k); if (o) dlgOrder(o, false); else dlgOrder(fromFb(x, c), true); },
    odMsg: el => { const o = OID(el); if (o) dlgMsg(o); },
    odPaid: el => { const o = OID(el); if (o) setT(o, 'paid', `Č. ${o.no} zaplaceno – připraveno k odeslání.`); },
    odSent: el => { const o = OID(el); if (o) setT(o, 'sent', `Č. ${o.no} odesláno.`); },
    odDone: el => { const o = OID(el); if (o) setT(o, 'done', `Č. ${o.no} doručeno.`); },
    odLabel: el => { const o = OID(el); if (o) dlgLabels([o]); },
    odBulk: el => {
      const L = sel(el.dataset.g); if (!L.length) { toast('Žádné objednávky.'); return; }
      const op = el.dataset.op;
      if (op === 'labels') dlgLabels(L);
      else if (op === 'pack') packPdf(L).catch(() => toast('Seznam se nepodařilo vytvořit.'));
      else if (op === 'sent') confirmDlg('Předáno Zásilkovně?', `${pl(L.length, 'zásilka', 'zásilky', 'zásilek')}: ${L.map(o => 'č. ' + o.no).join(', ')}`, 'Ano, předáno', () => { const now = Date.now(); for (const o of L) { o.t.sent = o.t.sent || now; o.upd = now; } save(); renderTab(); });
    },
    odCfg: () => dlgCfg(),
    odImp: () => dlgImp(),
    odItem: el => dlgItem(el.dataset.id || ''),
    odShop: () => dlgShop(),
    odCust: el => dlgCust(el.dataset.id),
    odRefresh: () => zRefresh(true),
    odWhere: () => dlgWhere(),
    odRez: el => {
      const x = X().fbD().posts[el.dataset.k], c = x && x.c && x.c[el.dataset.c]; if (!c) return;
      let o = ofC(x.k, c.k);
      if (!o) { o = fromFb(x, c); o.no = nextNo(); o.at = Date.now(); o.upd = Date.now(); custSave(o); S().orders[o.id] = o; }
      if (c.st === 'new') { c.st = 'replied'; c.at = Date.now(); x.upd = Date.now(); }
      save(); renderTab(); dlgRez(o, x, c);
    },
  };
  let qT = 0;
  document.addEventListener('input', e => { if (e.target && e.target.id === 'odQ') { V.odQ = e.target.value; clearTimeout(qT); qT = setTimeout(() => { const b = $('#odList'); if (b) b.innerHTML = listHTML(); }, 150); } });
  return { view, acts, fbBtn, fbList, fbTop, firmBtn, homeLine, _: { TPL, REZ, parseAddr, nextNo, stOf, missing, total, goods, avail, pend, rets, shTodo, shGroups, shoptetParse, shoptetApply, csvRows, decode, cp1250, shCsvText, zCsvText, pk, custFind, fromFb, msgText, where, counts, findItem } };
})();
if (typeof Prace !== 'undefined') Object.assign(Prace.acts, Ship.acts);
