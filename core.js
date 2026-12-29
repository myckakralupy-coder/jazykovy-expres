/* Jazykový expres – jádro: pomůcky, model kurzu, FSRS, úložiště, profily, odměny, kontrola odpovědí, zvuk, AI, PWA */
'use strict';

/* odhlášení: data zařízení se smažou až při dalším načtení – při zavírání stránky by je moduly zapsaly zpátky */
const WIPE_KEEP = /^jx1:(noinst|gcid)$/;
function wipeDevice() { try { for (const k of Object.keys(localStorage)) if (/^jx1(:|$)/.test(k) && !WIPE_KEEP.test(k)) localStorage.removeItem(k); } catch (e) { /* nic */ } }
try { if (sessionStorage.getItem('jx1:wipe')) { sessionStorage.removeItem('jx1:wipe'); wipeDevice(); } } catch (e) { /* nic */ }

/* ---------- drobné pomůcky ---------- */
const APP_NAME = 'Rodinný expres';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const flag = l => `<svg class="flag" aria-hidden="true" viewBox="0 0 ${l === 'de' ? '5 3' : '60 30'}" preserveAspectRatio="none"><use href="#f-${l}"/></svg>`;
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
const BUS = new EventTarget();
const emit = n => BUS.dispatchEvent(new Event(n));
function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
function dayNum(d = new Date()) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
function dayDate(n) { const d = new Date(n * 864e5); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
function weekStart(n = dayNum()) { return n - ((dayDate(n).getDay() + 6) % 7); }
function plural(n, one, few, many) { return n === 1 ? one : (n >= 2 && n <= 4) ? few : many; }
function ago(ts) {
  const m = Math.round((Date.now() - ts) / 6e4);
  if (m < 2) return 'právě teď';
  if (m < 60) return `před ${m} min`;
  const h = Math.round(m / 60); if (h < 24) return `před ${h} h`;
  const d = Math.round(h / 24); return d === 1 ? 'včera' : `před ${d} dny`;
}
const LANGS = {
  de: { name: 'Němčina', adv: 'německy', gen: 'němčiny', acc: 'němčinu', ins: 'v němčině' },
  en: { name: 'Angličtina', adv: 'anglicky', gen: 'angličtiny', acc: 'angličtinu', ins: 'v angličtině' }
};
const AGES = { kid: 'Dítě 6–11', teen: 'Teenager 12–17', adult: 'Dospělý' };

/* ---------- model kurzu ---------- */
function mkItem(k, cz, target, note, lang, idBase) {
  const ans = String(target).split('/').map(s => s.trim()).filter(Boolean);
  const it = { id: idBase, k, cz, ans, disp: ans[0] || '', note: note || '', lang };
  if (lang === 'de' && k === 'w') {
    const m = it.disp.match(/^(der|die|das) (.+)$/);
    if (m) { it.art = m[1]; it.bare = m[2]; }
  }
  return it;
}
const pad = n => String(n).padStart(2, '0');
const COURSE = (() => {
  const units = [], stories = [], dialogs = [], hand = [];
  let u = null, les = null, st = null, dl = null, hb = null;
  for (const raw of String(window.COURSE_SRC || '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const f = line.split('|'), k = f[0];
    if (k === '#') { u = { n: +f[1], title: f[2], st: { de: f[3], en: f[4] }, tip: {}, les: [] }; units.push(u); les = null; }
    else if (k === '?de' || k === '?en') u.tip[k.slice(1)] = f.slice(1).join('|');
    else if (k === 'L') { les = []; u.les.push(les); }
    else if ((k === 'w' || k === 's') && les) les.push({ k, cz: f[1], de: f[2] || '', en: f[3] || '', nde: f[4] || '', nen: f[5] || '' });
    else if (k === '@') { st = { id: f[1], title: f[2], after: +f[3], lines: [], qs: [] }; stories.push(st); dl = hb = null; }
    else if (k === 't' && st) st.lines.push({ cz: f[1], de: f[2] || '', en: f[3] || '' });
    else if (k === 'q' && st) st.qs.push({ q: f[1], opts: f.slice(2) });
    else if (k === '>') { dl = { id: f[1], title: f[2], after: +f[3], desc: f[4] || '', turns: [] }; dialogs.push(dl); st = hb = null; }
    else if (k === 'n' && dl) dl.turns.push({ who: 'npc', cz: f[1], de: f[2] || '', en: f[3] || '' });
    else if (k === 'r' && dl) dl.turns.push({ who: 'me', cz: f[1], de: f[2] || '', en: f[3] || '', x: [] });
    else if (k === 'x' && dl) { const last = dl.turns[dl.turns.length - 1]; if (last && last.who === 'me') last.x.push({ de: f[1] || '', en: f[2] || '' }); }
    else if (k === '%') { hb = { lang: f[1], title: f[2], blocks: [] }; hand.push(hb); st = dl = null; }
    else if (k === '-' && hb) { const last = hb.blocks[hb.blocks.length - 1], row = f.slice(1); if (last && last.t === 'table') last.rows.push(row); else hb.blocks.push({ t: 'table', rows: [row] }); }
    else if (k === '.' && hb) hb.blocks.push({ t: 'p', text: f.slice(1).join('|') });
  }
  const out = {};
  for (const lang of ['de', 'en']) {
    const items = {};
    const us = units.map((uu, ui) => {
      const lessons = [];
      for (const rows of uu.les) {
        const li = [];
        for (const r of rows) {
          if (!r[lang]) continue;
          let id = 'u' + hash(r.cz);
          while (items[id]) id += 'x';
          const it = mkItem(r.k, r.cz, r[lang], lang === 'de' ? r.nde : r.nen, lang, id);
          it.u = ui; it.l = lessons.length;
          items[id] = it; li.push(it);
        }
        if (li.length) lessons.push(li);
      }
      return { n: uu.n, idx: ui, key: 'u' + uu.n, title: uu.title, station: uu.st[lang], tip: uu.tip[lang] || '', lessons };
    });
    const sts = stories.map(s => ({ id: s.id, title: s.title, after: s.after, lines: s.lines.filter(l => l[lang]).map(l => ({ t: l[lang], cz: l.cz })), qs: s.qs }));
    const dls = dialogs.map(d => ({ id: d.id, title: d.title, after: d.after, desc: d.desc, turns: d.turns.filter(t => t[lang]).map(t => ({ who: t.who, t: t[lang], cz: t.cz, x: (t.x || []).map(o => o[lang]).filter(Boolean) })) }));
    out[lang] = { units: us, items, stories: sts, dialogs: dls, hand: hand.filter(h => h.lang === lang) };
  }
  return out;
})();

/* vlastní lekce (rodinné) */
let CUST = { de: {}, en: {} };
function mkCustomItem(r, lang, cid) {
  const it = mkItem(r.k, r.cz, r.t, r.n || '', lang, 'c' + hash(r.cz + '|' + r.t));
  it.cu = cid;
  return it;
}
function rebuildCustom() {
  CUST = { de: {}, en: {} };
  for (const c of Object.values(S.custom)) {
    if (c.deleted || !CUST[c.lang]) continue;
    for (const r of c.items || []) { const it = mkCustomItem(r, c.lang, c.id); CUST[c.lang][it.id] = it; }
  }
}
function customUnits(lang, pid) {
  return Object.values(S.custom)
    .filter(c => !c.deleted && c.lang === lang && (c.for === 'all' || c.for === pid))
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
    .map(c => {
      const all = (c.items || []).map(r => mkCustomItem(r, lang, c.id));
      const lessons = [];
      for (let i = 0; i < all.length; i += 6) lessons.push(all.slice(i, i + 6));
      lessons.forEach((l, li) => l.forEach(it => { it.l = li; }));
      return { custom: true, id: c.id, key: 'c' + c.id, title: c.title, station: c.title, tip: '', lessons, by: c.by, for: c.for };
    });
}
function itemById(lang, id) { return COURSE[lang].items[id] || CUST[lang][id] || null; }
function allItems(lang) { return Object.values(COURSE[lang].items).concat(Object.values(CUST[lang])); }
function unitItems(it) {
  if (it.cu) { const c = S.custom[it.cu]; return c ? (c.items || []).map(r => mkCustomItem(r, it.lang, c.id)) : []; }
  const u = COURSE[it.lang].units[it.u];
  return u ? u.lessons.flat() : [];
}

/* ---------- FSRS-4.5: plánování opakování ---------- */
const FSRS = (() => {
  const w = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
  const DECAY = -0.5, FACTOR = 19 / 81, RET = 0.9;
  const cl = d => Math.min(10, Math.max(1, d));
  const d0 = g => cl(w[4] - (g - 3) * w[5]);
  const R = (t, s) => Math.pow(1 + FACTOR * t / s, DECAY);
  const ivl = s => s / FACTOR * (Math.pow(RET, 1 / DECAY) - 1);
  /* karta: [stabilita (dny), obtížnost 1–10, den splatnosti, poslední opakování (min), počet opakování, zapomenutí] */
  function review(c, g, now = Date.now()) {
    let s, d, reps = 1, lapses = 0;
    if (!c) { s = w[g - 1]; d = d0(g); }
    else {
      const t = Math.max(0, (now - c[3] * 6e4) / 864e5), r = R(t, c[0]);
      d = cl(w[7] * d0(3) + (1 - w[7]) * (c[1] - w[6] * (g - 3)));
      if (g === 1) { s = Math.min(c[0], w[11] * Math.pow(c[1], -w[12]) * (Math.pow(c[0] + 1, w[13]) - 1) * Math.exp(w[14] * (1 - r))); lapses = c[5] + 1; }
      else { s = c[0] * (Math.exp(w[8]) * (11 - c[1]) * Math.pow(c[0], -w[9]) * (Math.exp(w[10] * (1 - r)) - 1) * (g === 2 ? w[15] : 1) * (g === 4 ? w[16] : 1) + 1); lapses = c[5]; }
      reps = c[4] + 1;
    }
    s = Math.max(0.1, Math.min(s, 36500));
    let days = Math.round(ivl(s));
    if (days > 2) days = Math.round(days * (0.95 + Math.random() * 0.1));
    days = Math.max(1, days);
    return [+s.toFixed(3), +d.toFixed(3), dayNum() + days, Math.round(now / 6e4), reps, lapses];
  }
  const retr = (c, now = Date.now()) => c ? R(Math.max(0, (now - c[3] * 6e4) / 864e5), c[0]) : 0;
  return { review, retr };
})();
const strength = c => !c ? 0 : c[0] < 1.5 ? 1 : c[0] < 5 ? 2 : c[0] < 14 ? 3 : c[0] < 40 ? 4 : 5;

/* ---------- stav a úložiště (vše v zařízení) ---------- */
const S = { profiles: {}, progress: {}, custom: {}, family: { goal: 600, won: [] }, remote: {} };
const LS_KEY = 'jx1';
let CURPID = null;
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
let STORAGE_OK = true;
function loadLocal() {
  const raw = lsGet(LS_KEY);
  if (raw) {
    try { const o = JSON.parse(raw); for (const k of ['profiles', 'progress', 'custom', 'family', 'remote']) if (o[k]) S[k] = o[k]; } catch (e) { console.warn('poškozená data', e); }
  }
  if (!S.family || typeof S.family !== 'object') S.family = { goal: 600, won: [] };
  if (!S.family.won) S.family.won = [];
  STORAGE_OK = lsSet('jx1:probe', '1');
}
let saveTimer = 0;
function flushLocal() { clearTimeout(saveTimer); saveTimer = 0; STORAGE_OK = lsSet(LS_KEY, JSON.stringify(S)); }
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(flushLocal, 120); try { Sync.soon(); } catch (e) { /* ještě nenačteno */ } }
function touch(o) { if (o) o.updatedAt = Date.now(); save(); }
addEventListener('pagehide', () => { if (saveTimer) flushLocal(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && saveTimer) flushLocal(); });

function CUR() { const p = S.profiles[CURPID]; return p && !p.deleted ? p : null; }
/* režim soustředění (ADHD): méně věcí naráz, krátká kola, větší písmo, nic poskakujícího */
const focusOn = p => !!(p && p.set && p.set.focus);
function setCur(pid) { CURPID = pid; lsSet('jx1:last', pid || ''); }
const COLORS = ['#e4572e', '#f0a202', '#2a9d8f', '#3a86ff', '#8338ec', '#ff006e', '#3d8a5f', '#6d597a'];
function inkOn(hex) { const n = parseInt(String(hex).slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 > 160 ? '#1b1b1f' : '#fff'; }
function initials(name) { const w = String(name || '?').trim().split(/\s+/); return ((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
/* ---------- skloňování jmen: Ahoj, babičko! · pro Emu · s Tomášem ---------- */
/* pad 4 = (pro) koho, 5 = oslovení, 7 = (s) kým. Skloňuje slovo po slově, za předložkou už ne („Babička z Kralup“ → „Babičko z Kralup“).
   Co nepozná (přezdívky na -i, -y, některá cizí jména), nechá, jak je. */
const SKL_ZEN = new Set('dagmar ester esther miriam ingrid astrid sigrid karin kristin nikol nicol nicole ruth rút edit judit ivet margit agnes doris iris beatrix carmen karmen ellen elen helen kim ann isabel izabel mabel rachel ráchel abigail elizabet marlen jasmin yasmin lilian gwen megan vivien erin evelin jennifer sharon lauren mercedes ines inés gertrud ingeborg liv nel zoe zoé chloe chloé'.split(' '));
const SKL_PRED = new Set('z ze od ode do u v ve na s se k ke ku pro za po o přes při před nad pod mezi bez kolem vedle'.split(' '));
const SKL_VYJ = { syn: ['syna', 'synu', 'synem'], pán: ['pána', 'pane', 'pánem'], otec: ['otce', 'otče', 'otcem'], strýc: ['strýce', 'strýče', 'strýcem'], jiří: ['jiřího', 'jiří', 'jiřím'], pavel: ['pavla', 'pavle', 'pavlem'], karel: ['karla', 'karle', 'karlem'], havel: ['havla', 'havle', 'havlem'] };
function sklonSlovo(w, pad) {
  const i = pad === 4 ? 0 : pad === 5 ? 1 : 2, z = w.slice(0, -1), e = w.slice(-1);
  if (SKL_VYJ[w]) return SKL_VYJ[w][i];
  if (SKL_ZEN.has(w)) return w;
  if (e === 'a') return z + (z.endsWith('i') ? ['i', 'o', 'í'] : ['u', 'o', 'ou'])[i];            // babičku, babičko, babičkou; Mii, Mio, Mií
  if (e === 'e') return pad === 5 || !/(i|[cčřšžj])e$/.test(w) ? w : z + (pad === 4 ? 'i' : 'í');  // Marii, Marií; Alici, Alicí
  if (e === 'o') return pad === 5 || w.endsWith('eo') ? w : z + (pad === 4 ? 'a' : 'em');         // Huga, Hugem
  if (e === 'ý') return pad === 5 ? w : z + (pad === 4 ? 'ého' : 'ým');                          // Velkého, Velkým
  if (e === 'á') return pad === 5 ? w : z + 'ou';                                                  // Novákovou
  if (!/[bcčdfghjklmnpqrřsštvwxzž]$/.test(w) || /[ďťň]$|us$/.test(w)) return w;                  // babi, mami, Markus: beze změny
  if (/ec$/.test(w) && w.length > 3) return w.slice(0, -2) + ['ce', 'če', 'cem'][i];               // chlapce, chlapče, chlapcem
  let s = w;                                                                                       // kmen bez pohyblivého e
  if (/[^aeiouyáéíóúůýě]ek$/.test(w) && w.length > 3) s = w.slice(0, -2) + 'k';                    // Marek → Mark-, dědeček → dědečk-
  else if (/[ndt]ěk$/.test(w)) s = w.slice(0, -3) + { n: 'ň', d: 'ď', t: 'ť' }[w.slice(-3, -2)] + 'k';  // Zdeněk → Zdeňk-
  if (/[khg]$/.test(s)) return s + ['a', 'u', 'em'][i];                                            // Marka, Marku, Markem; Vojtěchu
  if (/[cčřšžjxsz]$/.test(s)) return s + ['e', 'i', 'em'][i];                                      // Tomáše, Tomáši, Tomášem; Maxi
  if (s.endsWith('r')) return pad === 5 ? (/[aeiouyáéíóúůý]r$/.test(s) ? s + 'e' : s.slice(0, -1) + 'ře') : s + (pad === 4 ? 'a' : 'em');  // Viktore, Petře
  if (s.endsWith('el')) return s + [s.endsWith('tel') ? 'e' : 'a', 'i', 'em'][i];                 // Daniela, Danieli, Danielem
  return s + ['a', 'e', 'em'][i];                                                                  // Toma, Tome, Tomem
}
function sklon(name, pad) {
  let stop = false;
  return String(name == null ? '' : name).split(/(\s+|-)/).map(t => {
    const w = t.toLowerCase();
    if (SKL_PRED.has(w)) stop = true;
    if (stop || !/^\p{L}{2,}$/u.test(t) || !/[aeiouyáéíóúůýě]/.test(w)) return t;
    const r = sklonSlovo(w, pad);
    if (r === w) return t;
    let i = 0; while (i < w.length && w[i] === r[i]) i++;
    return t.slice(0, i) + (t === t.toUpperCase() ? r.slice(i).toUpperCase() : r.slice(i));
  }).join('');
}
const sSe = name => { const t = sklon(name, 7); return (/^[szšž]/i.test(t) ? 'se ' : 's ') + t; };  // s Emou, se Šimonem
function avatar(p, cls = '') { return `<span class="av ${cls}" style="background:${esc(p.color || '#888')};color:${inkOn(p.color || '#888')}" aria-hidden="true">${esc(initials(p.name))}</span>`; }
function newProfile(o) {
  const id = uid();
  const p = {
    id, name: o.name, color: o.color, age: o.age, langs: o.langs, cur: o.langs[0], goal: o.goal,
    xp: 0, days: {}, streak: 0, best: 0, lastDay: 0, freezes: 0, ach: {}, flags: {},
    set: { sfx: true, listen: true, speak: true, type: o.age === 'kid' ? 'less' : 'auto', rate: 1, accent: 'gb', ai: 'auto' },
    stats: { lessons: 0, reviews: 0, stories: 0, talks: 0, perfect: 0 },
    createdAt: Date.now(), updatedAt: Date.now()
  };
  S.profiles[id] = p; save();
  return p;
}
function prog(pid, lang) {
  const key = pid + '_' + lang;
  if (!S.progress[key]) S.progress[key] = { pid, lang, done: {}, cards: {}, alt: {}, stories: {}, ans: 0, ok: 0, updatedAt: 0 };
  return S.progress[key];
}
const profilesList = () => Object.values(S.profiles).filter(p => !p.deleted).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

/* záloha, obnova, sdílení výsledků */
const b64u = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; };
async function packCode(obj, prefix, gzip) {
  const json = JSON.stringify(obj);
  if (gzip && window.CompressionStream) {
    try { const buf = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); return prefix + 'z' + b64u(new Uint8Array(buf)); } catch (e) { /* níže bez komprese */ }
  }
  return prefix + 'j' + b64u(new TextEncoder().encode(json));
}
async function unpackCode(code) {
  const m = String(code).replace(/\s+/g, '').match(/^(JXB|JXR)([zj])([A-Za-z0-9_-]+)$/);
  if (!m) throw new Error(`Tohle nevypadá jako kód z aplikace ${APP_NAME}.`);
  const bytes = unb64u(m[3]);
  let json;
  if (m[2] === 'z') {
    if (!window.DecompressionStream) throw new Error('Tento prohlížeč neumí rozbalit zálohu – použijte soubor.');
    json = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  } else json = new TextDecoder().decode(bytes);
  return { kind: m[1], data: JSON.parse(json) };
}
function backupObject(pids) {
  const want = pids ? new Set(pids) : null;
  const o = { app: 'jazykovy-expres', v: 1, at: Date.now(), profiles: {}, progress: {}, custom: {}, family: want ? null : S.family };
  for (const [k, p] of Object.entries(S.profiles)) if (!want || want.has(k)) o.profiles[k] = p;
  for (const [k, g] of Object.entries(S.progress)) if (!want || want.has(g.pid)) o.progress[k] = g;
  for (const [k, c] of Object.entries(S.custom)) if (!want || c.for === 'all' || want.has(c.for)) o.custom[k] = c;
  return o;
}
/* sloučí dvě verze téhož záznamu: novější je základ, ale XP, dny, hotové lekce a karty se nikdy neztratí */
const maxMap = (a, b) => { const o = Object.assign({}, a || {}); for (const [k, v] of Object.entries(b || {})) o[k] = typeof v === 'number' && typeof o[k] === 'number' ? Math.max(o[k], v) : o[k] === undefined ? v : o[k]; return o; };
const UK_DEF = ['title', 'emo', 'note', 'for', 'by', 'due', 'time', 'rep', 'from', 'pts', 'shop', 'deleted'];
/* lék nebo vitamín: zadání podle času zadání (defAt), odškrtnutí dávek (tk) se slučují po klíčích */
const MED_DEF = ['for', 'name', 'cat', 'dose', 'amt', 'times', 'with', 'days', 'from', 'to', 'stock', 'stockAt', 'per', 'note', 'remind', 'by', 'deleted'];
function mergeMed(base, other) {
  if ((other.defAt || 0) > (base.defAt || 0)) for (const k of MED_DEF) { if (other[k] === undefined) delete base[k]; else base[k] = JSON.parse(JSON.stringify(other[k])); }
  base.defAt = Math.max(base.defAt || 0, other.defAt || 0);
  const tk = Object.assign({}, other.tk || {});
  for (const [k, v] of Object.entries(base.tk || {})) tk[k] = maxMap(tk[k] || {}, v);
  base.tk = tk;
  return base;
}
function mergeEntry(kind, cur, inc) {
  if (!cur) return inc;
  if (!inc) return cur;
  const newer = (inc.updatedAt || 0) > (cur.updatedAt || 0), base = JSON.parse(JSON.stringify(newer ? inc : cur)), other = newer ? cur : inc;
  if (kind === 'profiles') {
    base.days = maxMap(base.days, other.days);
    base.xp = Math.max(base.xp || 0, other.xp || 0);
    base.best = Math.max(base.best || 0, other.best || 0);
    if ((other.lastDay || 0) > (base.lastDay || 0)) { base.lastDay = other.lastDay; base.streak = other.streak; }
    base.stats = maxMap(base.stats, other.stats); base.ach = Object.assign({}, other.ach || {}, base.ach || {}); base.flags = maxMap(base.flags, other.flags);
  } else if (kind === 'progress' && (/^(ma|cz|cd|dj|pr|vo)$/.test(base.lang) || base.topics || other.topics)) {
    const tp = Object.assign({}, other.topics || {});
    for (const [k, t] of Object.entries(base.topics || {})) tp[k] = !tp[k] || (t.n || 0) >= (tp[k].n || 0) ? Object.assign({}, t, { stars: Math.max(t.stars || 0, (tp[k] || {}).stars || 0), lvl: Math.max(t.lvl || 1, (tp[k] || {}).lvl || 1) }) : Object.assign({}, tp[k], { stars: Math.max(t.stars || 0, tp[k].stars || 0) });
    base.topics = tp;
    const seen = new Set(); base.tests = (base.tests || []).concat(other.tests || []).filter(t => { const k = t.at + ':' + t.pts; if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => a.at - b.at).slice(-30);
    base.seen = maxMap(base.seen, other.seen);
  } else if (kind === 'progress') {
    base.done = maxMap(base.done, other.done);
    const cards = Object.assign({}, other.cards || {});
    for (const [k, c] of Object.entries(base.cards || {})) if (!cards[k] || ((c && c[3]) || 0) >= ((cards[k] && cards[k][3]) || 0)) cards[k] = c;
    base.cards = cards;
    base.stories = maxMap(base.stories, other.stories); base.alt = Object.assign({}, other.alt || {}, base.alt || {});
    base.ans = Math.max(base.ans || 0, other.ans || 0); base.ok = Math.max(base.ok || 0, other.ok || 0);
  } else if (kind === 'custom' && (base.t === 'uk' || other.t === 'uk')) {
    /* úkol: zadání podle času zadání, potvrzení a odškrtnutí se nikdy neztratí (dítě a rodič můžou měnit naráz) */
    if ((other.defAt || 0) > (base.defAt || 0)) for (const k of UK_DEF) { if (other[k] === undefined) delete base[k]; else base[k] = JSON.parse(JSON.stringify(other[k])); }
    base.defAt = Math.max(base.defAt || 0, other.defAt || 0);
    const a = base.ack, b = other.ack; base.ack = !a ? b || null : !b ? a : ((b.at || 0) > (a.at || 0) ? b : a);
    const st = Object.assign({}, other.st || {});
    for (const [k, v] of Object.entries(base.st || {})) { const o = st[k] || {}, m = maxMap(o, v); m.note = (v.back || 0) >= (o.back || 0) ? v.note : o.note; if (m.note === undefined) delete m.note; st[k] = m; }
    base.st = st; base.stAt = Math.max(base.stAt || 0, other.stAt || 0);
  } else if (kind === 'custom' && (base.t === 'med' || other.t === 'med')) mergeMed(base, other);
  else if (kind === 'custom' && (base.t === 'rc' || other.t === 'rc')) {
    /* recept: srdíčka členů (oblíbené / zrušeno) se nikdy neztratí */
    base.fav = maxMap(base.fav, other.fav); base.unfav = maxMap(base.unfav, other.unfav);
  } else if (kind === 'custom' && (base.t === 'rw' || other.t === 'rw')) {
    /* přání jídla: hlasy (palec / zrušeno) a splnění se nikdy neztratí */
    base.votes = maxMap(base.votes, other.votes); base.unv = maxMap(base.unv, other.unv); base.done = Math.max(base.done || 0, other.done || 0);
  } else if (kind === 'custom' && (base.t === 'dr' || other.t === 'dr')) {
    /* položka denního rozvrhu: odškrtnutí a zrušení každého člena v každém dni se nikdy neztratí */
    const mm = (a, b) => { const o = {}; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) o[k] = maxMap((a || {})[k], (b || {})[k]); return o; };
    base.st = mm(base.st, other.st); base.un = mm(base.un, other.un);
  } else if (kind === 'custom' && (base.t === 'bd' || other.t === 'bd')) {
    base.lp = maxMap(base.lp, other.lp);
  } else if (kind === 'custom' && (/^(pantry|watch)$/.test(base.t || '') || /^(pantry|watch)$/.test(other.t || ''))) {
    /* spíž „Doma máme“ a hlídané akce: každá věc (a připomínka každého člena) podle vlastního času */
    const byU = (a, b) => { const o = {}; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) { const x = (a || {})[k], y = (b || {})[k]; o[k] = !x ? y : !y ? x : ((y.u || 0) > (x.u || 0) ? y : x); } return o; };
    base.it = byU(base.it, other.it); if (base.rem || other.rem) base.rem = byU(base.rem, other.rem);
  } else if (kind === 'custom' && (/^fit(gym)?$/.test(base.t || '') || /^fit(gym)?$/.test(other.t || ''))) {
    /* fitness: nastavení člena podle pAt, váhy, tréninky, hodnoty z hodinek i vybavení posilovny po položkách podle vlastního času */
    if ((other.pAt || 0) > (base.pAt || 0)) { base.p = JSON.parse(JSON.stringify(other.p || {})); base.pAt = other.pAt; }
    for (const f of ['w', 'log', 'rm', 'hs', 'pr', 'dech', 'sw', 'jd', 'eq', 'menu', 'eat']) if (base[f] || other[f]) { const o = Object.assign({}, other[f]); for (const [k, v] of Object.entries(base[f] || {})) if (!o[k] || ((v && v.u) || 0) >= (o[k].u || 0)) o[k] = v; base[f] = o; }
  }
  base.updatedAt = Math.max(cur.updatedAt || 0, inc.updatedAt || 0);
  return base;
}
const canon = v => (v && typeof v === 'object' ? (Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}') : JSON.stringify(v));
function mergeInto(o) {
  let changed = 0, n = 0;
  for (const kind of ['profiles', 'progress', 'custom']) {
    for (const [k, v] of Object.entries(o[kind] || {})) {
      const cur = S[kind][k], m = mergeEntry(kind, cur, v);
      if (!cur || canon(m) !== canon(cur)) { S[kind][k] = m; changed++; if (kind === 'profiles' && !cur) n++; }
    }
  }
  if (o.family && (o.family.updatedAt || 0) > (S.family.updatedAt || 0)) { S.family = o.family; changed++; }
  return { changed, n };
}
function mergeBackup(o) {
  if (!o || o.app !== 'jazykovy-expres') throw new Error(`Soubor není záloha aplikace ${APP_NAME}.`);
  let n = 0;
  for (const kind of ['profiles', 'progress', 'custom']) {
    for (const [k, v] of Object.entries(o[kind] || {})) {
      const cur = S[kind][k];
      if (!cur || (v.updatedAt || 0) > (cur.updatedAt || 0)) n += kind === 'profiles' ? 1 : 0;
      S[kind][k] = mergeEntry(kind, cur, v);
    }
  }
  if (o.family && (o.family.updatedAt || 0) > (S.family.updatedAt || 0)) S.family = o.family;
  for (const id of Object.keys(o.profiles || {})) delete S.remote[id];
  rebuildCustom(); flushLocal();
  return n;
}
function resultsObject() {
  const t = dayNum();
  return {
    v: 1, at: Date.now(), m: profilesList().map(p => {
      const d = {}; for (let i = 0; i < 14; i++) if (p.days[t - i]) d[t - i] = p.days[t - i];
      return { id: p.id, n: p.name, c: p.color, x: p.xp || 0, s: liveStreak(p), d, l: p.langs, k: knownCount(p) };
    })
  };
}
function mergeResults(o) {
  if (!o || !Array.isArray(o.m)) throw new Error('Kód neobsahuje výsledky.');
  let n = 0;
  for (const m of o.m) {
    if (!m || !m.id || S.profiles[m.id]) continue;
    const prev = S.remote[m.id];
    if (!prev || (o.at || 0) >= (prev.at || 0)) { S.remote[m.id] = { id: m.id, n: String(m.n || '?').slice(0, 30), c: /^#[0-9a-f]{6}$/i.test(m.c) ? m.c : '#888888', x: +m.x || 0, s: +m.s || 0, d: m.d || {}, l: Array.isArray(m.l) ? m.l : [], k: +m.k || 0, at: o.at || Date.now() }; n++; }
  }
  flushLocal();
  return n;
}

/* ---------- XP, série, týden, odznaky ---------- */
function liveStreak(p) {
  if (!p.lastDay) return 0;
  const gap = dayNum() - p.lastDay;
  if (gap <= 1) return p.streak || 0;
  return gap - 1 <= (p.freezes || 0) ? (p.streak || 0) : 0;
}
function touchStreak(p) {
  const t = dayNum();
  if (p.lastDay === t) return false;
  const gap = p.lastDay ? t - p.lastDay : 99;
  if (gap === 1) p.streak = (p.streak || 0) + 1;
  else if (p.lastDay && gap - 1 <= (p.freezes || 0)) { p.freezes -= gap - 1; p.streak = (p.streak || 0) + 1; p.usedFreeze = t; }
  else p.streak = 1;
  p.lastDay = t;
  p.best = Math.max(p.best || 0, p.streak);
  if (p.streak % 7 === 0 && (p.freezes || 0) < 2) p.freezes = (p.freezes || 0) + 1;
  return true;
}
function addXP(p, n) {
  if (!(n > 0)) return false;
  const t = dayNum();
  p.days[t] = (p.days[t] || 0) + n;
  p.xp = (p.xp || 0) + n;
  const keys = Object.keys(p.days);
  if (keys.length > 420) keys.map(Number).sort((a, b) => a - b).slice(0, keys.length - 420).forEach(k => delete p.days[k]);
  const up = touchStreak(p);
  checkFamily();
  return up;
}
const todayXP = p => p.days[dayNum()] || 0;
function weekXP(days, ws = weekStart()) { let s = 0; for (let i = 0; i < 7; i++) s += (days || {})[ws + i] || 0; return s; }
function familyWeek() {
  const ws = weekStart();
  let total = 0;
  for (const p of profilesList()) total += weekXP(p.days, ws);
  for (const r of Object.values(S.remote)) if (Date.now() - r.at < 21 * 864e5) total += weekXP(r.d, ws);
  return total;
}
function checkFamily() {
  const ws = weekStart();
  if (S.family.won.includes(ws) || familyWeek() < (S.family.goal || 600)) return false;
  S.family.won.push(ws); S.family.won = S.family.won.slice(-12); touch(S.family);
  return true;
}
function knownCount(p, lang) {
  let n = 0;
  for (const l of (lang ? [lang] : p.langs)) { const g = S.progress[p.id + '_' + l]; if (g) n += Object.keys(g.cards).length; }
  return n;
}
function unitsDone(p, lang) {
  const g = S.progress[p.id + '_' + lang]; if (!g) return 0;
  return COURSE[lang].units.filter(u => u.lessons.every((_, li) => g.done[u.key + 'l' + li])).length;
}
const ACH = [
  { id: 'first', t: 'První jízdenka', d: 'Dokonči první lekci', c: p => p.stats.lessons >= 1 },
  { id: 'perfect', t: 'Bez chyby', d: 'Lekce bez jediné chyby', c: p => p.stats.perfect >= 1 },
  { id: 's3', t: '3 dny', d: 'Série tři dny v řadě', c: p => (p.best || 0) >= 3 },
  { id: 's7', t: 'Týden', d: 'Série sedm dní', c: p => (p.best || 0) >= 7 },
  { id: 's30', t: 'Měsíc', d: 'Série třicet dní', c: p => (p.best || 0) >= 30 },
  { id: 'w50', t: '50 slov', d: 'Nauč se 50 slov a frází', c: (p, x) => x.known >= 50 },
  { id: 'w150', t: '150 slov', d: '150 slov a frází', c: (p, x) => x.known >= 150 },
  { id: 'w300', t: '300 slov', d: '300 slov a frází', c: (p, x) => x.known >= 300 },
  { id: 'unit', t: 'Stanice', d: 'Dokonči celou stanici', c: (p, x) => x.units >= 1 },
  { id: 'half', t: 'Půl cesty', d: 'Dokonči 6 stanic', c: (p, x) => x.units >= 6 },
  { id: 'end', t: 'Cílová stanice', d: 'Dokonči celou trasu', c: (p, x) => x.full },
  { id: 'rev', t: 'Opakovač', d: '100 zopakovaných slov', c: p => p.stats.reviews >= 100 },
  { id: 'story', t: 'Čtenář', d: 'Přečti první příběh', c: p => p.stats.stories >= 1 },
  { id: 'talk', t: 'Povídálek', d: 'Popovídej si s AI', c: p => p.stats.talks >= 1 },
  { id: 'early', t: 'Ranní ptáče', d: 'Lekce před sedmou ráno', c: p => !!p.flags.early },
  { id: 'night', t: 'Noční sova', d: 'Lekce po deváté večer', c: p => !!p.flags.night },
  { id: 'poly', t: 'Polyglot', d: 'Uč se oba jazyky', c: (p, x) => x.both },
  { id: 'xp1k', t: '1000 XP', d: 'Nasbírej 1000 XP', c: p => (p.xp || 0) >= 1000 },
  { id: 'team', t: 'Rodinný tým', d: 'Splňte rodinnou výzvu', c: p => S.family.won.length > 0 && (p.stats.lessons > 0) },
  { id: 'own', t: 'Na míru', d: 'Vytvoř vlastní lekci', c: p => !!p.flags.own }
];
function checkAch(p) {
  p.flags = p.flags || {};
  const x = { known: knownCount(p), units: 0, both: false, full: false };
  let langsUsed = 0;
  for (const l of ['de', 'en']) {
    const ud = unitsDone(p, l); x.units += ud; if (ud === COURSE[l].units.length) x.full = true;
    const g = S.progress[p.id + '_' + l]; if (g && Object.keys(g.done).length) langsUsed++;
  }
  x.both = langsUsed >= 2;
  const fresh = [];
  for (const a of ACH) if (!p.ach[a.id] && a.c(p, x)) { p.ach[a.id] = Date.now(); fresh.push(a); }
  return fresh;
}

/* ---------- kontrola odpovědí ---------- */
const CONTR = [[/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'], [/\bthey're\b/g, 'they are'], [/\bhe's\b/g, 'he is'], [/\bshe's\b/g, 'she is'], [/\bit's\b/g, 'it is'], [/\bthat's\b/g, 'that is'], [/\bwhat's\b/g, 'what is'], [/\bwhere's\b/g, 'where is'], [/\bthere's\b/g, 'there is'], [/\bwho's\b/g, 'who is'], [/\bhow's\b/g, 'how is'], [/\blet's\b/g, 'let us'], [/\bdon't\b/g, 'do not'], [/\bdoesn't\b/g, 'does not'], [/\bdidn't\b/g, 'did not'], [/\bisn't\b/g, 'is not'], [/\baren't\b/g, 'are not'], [/\bwasn't\b/g, 'was not'], [/\bweren't\b/g, 'were not'], [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'], [/\bhaven't\b/g, 'have not'], [/\bhasn't\b/g, 'has not'], [/\bshouldn't\b/g, 'should not'], [/\bi've\b/g, 'i have'], [/\byou've\b/g, 'you have'], [/\bwe've\b/g, 'we have'], [/\bthey've\b/g, 'they have'], [/\bi'll\b/g, 'i will'], [/\byou'll\b/g, 'you will'], [/\bwe'll\b/g, 'we will'], [/\bit'll\b/g, 'it will'], [/\bi'd\b/g, 'i would'], [/\byou'd\b/g, 'you would'], [/\bwe'd\b/g, 'we would'], [/\bo'clock\b/g, 'oclock'], [/\bo clock\b/g, 'oclock'],
  [/\bim\b/g, 'i am'], [/\byoure\b/g, 'you are'], [/\btheyre\b/g, 'they are'], [/\bshes\b/g, 'she is'], [/\bits\b/g, 'it is'], [/\bthats\b/g, 'that is'], [/\bwhats\b/g, 'what is'], [/\bwheres\b/g, 'where is'], [/\btheres\b/g, 'there is'], [/\blets\b/g, 'let us'], [/\bdont\b/g, 'do not'], [/\bdoesnt\b/g, 'does not'], [/\bdidnt\b/g, 'did not'], [/\bisnt\b/g, 'is not'], [/\barent\b/g, 'are not'], [/\bcant\b/g, 'can not'], [/\bive\b/g, 'i have'], [/\bid like\b/g, 'i would like'], [/\bfavourite\b/g, 'favorite'], [/\bcolour\b/g, 'color'], [/\btravelled\b/g, 'traveled'], [/\bmum\b/g, 'mom'], [/\bt-shirt\b/g, 'tshirt'], [/\bemail\b/g, 'e-mail']];
function norm(s, lang) {
  s = String(s || '').toLowerCase().normalize('NFC').replace(/[’‘`´]/g, "'");
  if (lang === 'en') for (const [re, r] of CONTR) s = s.replace(re, r);
  s = s.replace(/[.,!?¿¡;:"„“”«»()[\]…–—]/g, ' ').replace(/-/g, '').replace(/'/g, '');
  return s.replace(/\s+/g, ' ').trim();
}
const foldDE = s => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
const foldCZ = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
function lev(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
const GRAM = new Set('der die das den dem des ein eine einen einem einer eines kein keine keinen mein meine meinen dein deine sein seine ihr ihre er sie es wir bin bist ist sind seid war hat habe hast haben im am zum zur um a an the is are was were be has have had he she it we they you i his her my your our their in on at to of by for this that these those do does did not no'.split(' '));
function tok(s) { return String(s).split(/\s+/).map(w => w.replace(/^[„“"‚'(«¿¡]+|[.,!?;:“”"»)…]+$/g, '')).filter(Boolean); }
/* vrací {ok, exact, warn, match} */
function checkAnswer(input, it, extra) {
  const lang = it.lang, a = norm(input, lang);
  if (!a) return { ok: false, empty: true, match: it.disp };
  const cands = it.ans.concat(extra || []);
  const N = cands.map(c => norm(c, lang));
  let i = N.indexOf(a);
  if (i >= 0) return { ok: true, exact: true, match: cands[i] };
  if (lang === 'en' && it.k === 'w') {
    const sa = a.replace(/^(a|an|the|to) /, '');
    for (i = 0; i < N.length; i++) if (N[i].replace(/^(a|an|the|to) /, '') === sa) return { ok: true, exact: true, match: cands[i] };
  }
  if (lang === 'de' && it.art) {
    for (i = 0; i < N.length; i++) { const m = N[i].match(/^(der|die|das) (.+)$/); if (m && (a === m[2] || foldDE(a) === foldDE(m[2]))) return { ok: true, warn: `Nezapomeň na člen: ${cands[i]}`, match: cands[i] }; }
    const am = a.match(/^(der|die|das) (.+)$/);
    if (am) for (i = 0; i < N.length; i++) { const m = N[i].match(/^(der|die|das) (.+)$/); if (m && m[1] !== am[1] && foldDE(m[2]) === foldDE(am[2])) return { ok: false, warn: `Špatný člen – správně je ${cands[i]}.`, match: cands[i] }; }
  }
  if (lang === 'de') { const fa = foldDE(a); for (i = 0; i < N.length; i++) if (foldDE(N[i]) === fa) return { ok: true, warn: `Pozor na přehlásky a ß: ${cands[i]}`, match: cands[i] }; }
  const at = a.split(' ');
  for (i = 0; i < N.length; i++) {
    const bt = N[i].split(' ');
    if (bt.length !== at.length) continue;
    let diffs = 0, bad = false;
    for (let j = 0; j < bt.length && !bad; j++) {
      if (at[j] === bt[j]) continue;
      const x = lang === 'de' ? foldDE(at[j]) : at[j], y = lang === 'de' ? foldDE(bt[j]) : bt[j];
      if (x === y) { diffs++; continue; }
      if (bt[j].length >= 4 && !GRAM.has(bt[j]) && !GRAM.has(at[j]) && lev(x, y) <= 1) diffs++;
      else bad = true;
    }
    if (!bad && diffs <= Math.max(1, Math.floor(bt.length / 4))) return { ok: true, warn: `Malý překlep – správně: ${cands[i]}`, match: cands[i] };
  }
  return { ok: false, match: it.disp };
}
/* shoda vyslovené věty (0–1) */
const NUMW = { de: ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'], en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'] };
function speechScore(said, target, lang) {
  const fix = w => /^\d+$/.test(w) && +w <= 12 ? NUMW[lang][+w] : w;
  const f = s => norm(s, lang).split(' ').filter(Boolean).map(fix).map(w => lang === 'de' ? foldDE(w) : w);
  const a = f(said), b = f(target);
  if (!b.length) return 0;
  const dp = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = (a[i - 1] === b[j - 1] || (b[j - 1].length > 3 && lev(a[i - 1], b[j - 1]) <= 1)) ? prev + 1 : Math.max(dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[b.length] / b.length;
}

/* ---------- zvuk: hlasy zařízení, efekty, rozpoznávání řeči ---------- */
const TTS = {
  ok: 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined',
  voices: [], cache: {},
  init() {
    if (!this.ok) return;
    const load = () => { try { this.voices = speechSynthesis.getVoices() || []; } catch (e) { this.voices = []; } this.cache = {}; emit('voices'); };
    load();
    try { speechSynthesis.addEventListener('voiceschanged', load); } catch (e) { speechSynthesis.onvoiceschanged = load; }
  },
  voice(lang, accent) {
    const key = lang + (accent || '');
    if (key in this.cache) return this.cache[key];
    const pref = lang === 'de' ? ['de-de', 'de-at', 'de-ch', 'de'] : accent === 'us' ? ['en-us', 'en-gb', 'en-ca', 'en-au', 'en'] : ['en-gb', 'en-ie', 'en-us', 'en-au', 'en'];
    let best = null, bestScore = -1e9;
    for (const v of this.voices) {
      const l = String(v.lang || '').toLowerCase().replace('_', '-');
      const pi = pref.findIndex(p => l === p || (p.length === 2 && l.split('-')[0] === p));
      if (pi < 0) continue;
      const n = String(v.name || '').toLowerCase();
      let sc = 100 - pi * 10;
      if (/natural|neural|premium|enhanced|online|siri/.test(n)) sc += 8;
      if (/google/.test(n)) sc += 6;
      if (/albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox|eloquence|novelty/.test(n)) sc -= 60;
      if (sc > bestScore) { bestScore = sc; best = v; }
    }
    this.cache[key] = best;
    return best;
  },
  can(lang) { return this.ok && !!this.voice(lang, 'gb'); },
  speak(text, lang, o = {}) {
    if (!this.ok) return false;
    const v = this.voice(lang, o.accent);
    if (!v) return false;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/[„“”"«»]/g, ''));
      u.voice = v; u.lang = v.lang;
      u.rate = Math.max(0.45, Math.min(1.5, (o.slow ? 0.62 : 0.92) * (o.rate || 1)));
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  },
  stop() { try { if (this.ok) speechSynthesis.cancel(); } catch (e) { /* nic */ } }
};
function say(text, lang, slow) { const p = CUR(); return TTS.speak(text, lang, { rate: p ? p.set.rate : 1, accent: p ? p.set.accent : 'gb', slow }); }
const SFX = {
  ctx: null,
  play(kind) {
    const p = CUR(); if (p && p.set.sfx === false) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = this.ctx || new AC();
      const c = this.ctx; if (c.state === 'suspended') c.resume();
      if (kind === 'boing' || kind === 'slip') {
        const o = c.createOscillator(), g = c.createGain(), at = c.currentTime;
        o.type = kind === 'boing' ? 'sine' : 'triangle';
        if (kind === 'boing') { o.frequency.setValueAtTime(140, at); o.frequency.exponentialRampToValueAtTime(560, at + 0.1); o.frequency.exponentialRampToValueAtTime(220, at + 0.38); }
        else { o.frequency.setValueAtTime(820, at); o.frequency.exponentialRampToValueAtTime(160, at + 0.5); }
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.11, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
        o.connect(g); g.connect(c.destination); o.start(at); o.stop(at + 0.55); return;
      }
      if (kind === 'whistle') {
        for (const t of [0, 0.32]) for (const f of [587, 740]) {
          const o = c.createOscillator(), g = c.createGain(), at = c.currentTime + t;
          o.type = 'sine'; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.07, at + 0.03); g.gain.setValueAtTime(0.07, at + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
          o.connect(g); g.connect(c.destination); o.start(at); o.stop(at + 0.3);
        }
        return;
      }
      const seq = kind === 'ok' ? [[660, 0], [990, .09]] : kind === 'bad' ? [[196, 0], [165, .13]] : kind === 'tap' ? [[520, 0]] : [[523, 0], [659, .1], [784, .2], [1047, .32]];
      for (const [f, t] of seq) {
        const o = c.createOscillator(), g = c.createGain(), at = c.currentTime + t;
        o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(kind === 'tap' ? 0.06 : 0.16, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + (kind === 'win' ? 0.4 : 0.22));
        o.connect(g); g.connect(c.destination); o.start(at); o.stop(at + 0.45);
      }
    } catch (e) { /* bez zvuku */ }
  }
};
const Recog = {
  dict: null,
  SR: window.SpeechRecognition || window.webkitSpeechRecognition || null,
  srOff: false, netOff: false,
  available() { return !!this.dict || (!!this.SR && !this.srOff && !this.netOff && navigator.onLine !== false); },
  /* musí se volat přímo z kliknutí; cb({partial}) průběžně, cb({end, text, error}) na konci */
  start(lang, cb) {
    let finished = false;
    const end = r => { if (finished) return; finished = true; cb(Object.assign({ end: true, text: '' }, r)); };
    if (this.dict) {
      const d = this.dict; let text = '';
      const offs = [];
      const off = () => offs.forEach(f => { try { f(); } catch (e) { /* nic */ } });
      try {
        offs.push(d.onPartial(e => cb({ partial: (text + ' ' + (e.text || '')).trim() })));
        offs.push(d.onFinal(e => { text += e.text || ''; cb({ partial: text.trim() }); }));
        offs.push(d.onState(e => { if (e.state === 'idle') { off(); end({ text: text.trim(), error: ['stopped', 'viewer_stopped', 'hidden'].includes(e.reason) ? null : e.reason }); } }));
      } catch (e) { off(); }
      d.start({ language: lang }).catch(e => { off(); if (e && (e.code === 'not_granted' || e.code === 'unavailable')) this.dict = null; end({ error: e && e.code }); });
      return { stop: () => { d.stop().catch(() => {}); } };
    }
    if (!this.SR) { end({ error: 'unsupported' }); return { stop() {} }; }
    let r;
    try { r = new this.SR(); } catch (e) { this.srOff = true; end({ error: 'unsupported' }); return { stop() {} }; }
    const p = CUR();
    r.lang = lang === 'de' ? 'de-DE' : (p && p.set.accent === 'us' ? 'en-US' : 'en-GB');
    r.interimResults = true; r.continuous = false; r.maxAlternatives = 3;
    let fin = '', err = null;
    r.onresult = e => { let interim = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += ' ' + x[0].transcript; else interim += ' ' + x[0].transcript; } cb({ partial: (fin + interim).trim() }); };
    r.onerror = e => { err = e.error; if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) this.srOff = true; if (e.error === 'network') this.netOff = true; };
    r.onend = () => end({ text: fin.trim(), error: err });
    try { r.start(); } catch (e) { end({ error: 'start' }); }
    return { stop: () => { try { r.stop(); } catch (e) { /* nic */ } } };
  }
};

/* ---------- AI (jen jako bonus, když aplikace běží v Claude) ---------- */
const AI = {
  fn: null, state: 'off',
  async init() {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    this.state = 'wait';
    try { this.fn = await window.claude.use('sample'); } catch (e) { this.fn = null; }
    this.state = this.fn ? 'ok' : 'off';
    try { Recog.dict = await window.claude.use('dictation'); } catch (e) { Recog.dict = null; }
    emit('ai');
  },
  get on() { return this.state === 'ok' && navigator.onLine !== false; },
  fail(e) { if (e && ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e.code)) { this.state = 'off'; this.fn = null; emit('ai'); } throw e; },
  json(input, opts) { if (!this.fn) return Promise.reject({ code: 'off' }); return this.fn.json(input, opts).catch(e => this.fail(e)); },
  text(input, opts) { if (!this.fn) return Promise.reject({ code: 'off' }); return this.fn(input, opts).catch(e => this.fail(e)); }
};
function aiErr(e) {
  const c = e && e.code;
  if (c === 'cancelled') return '';
  if (c === 'rate_limited') return e.reason === 'usage_limit' ? 'Došel limit zpráv v Claude. Zkus to později.' : 'Moc požadavků najednou – zkus to za chvilku.';
  if (c === 'off' || c === 'not_granted' || c === 'sampling_disabled') return 'AI je vypnutá. Povolit ji můžeš v oprávněních aplikace v Claude.';
  if (c === 'session_expired') return 'Přihlášení vypršelo – přihlas se znovu do Claude.';
  if (c === 'invalid_json' || c === 'empty_completion') return 'AI odpověděla nesrozumitelně, zkus to znovu.';
  if (c === 'refused') return 'Na tohle AI neodpoví, zkus to jinak.';
  return 'Spojení s AI se nepovedlo. Zkus to znovu.';
}
const LEVELS = {
  A1: 'začátečník – velmi krátké jednoduché věty, přítomný čas, základní slovíčka',
  A2: 'mírně pokročilý – jednoduché věty, přítomný a minulý čas, běžná slovíčka',
  B1: 'středně pokročilý – běžná konverzace, souvětí, různé časy',
  B2: 'pokročilý – přirozená plynulá konverzace'
};
function level(p, lang) {
  if (p.set.ai && p.set.ai !== 'auto') return p.set.ai;
  const k = knownCount(p, lang);
  return k < 90 ? 'A1' : k < 220 ? 'A2' : k < 500 ? 'B1' : 'B2';
}
const AGE_AI = { kid: 'dítě ve věku 6–11 let', teen: 'teenager (12–17 let)', adult: 'dospělý' };
function knownWords(p, lang, max = 80) {
  const g = prog(p.id, lang);
  return Object.keys(g.cards).map(id => itemById(lang, id)).filter(it => it && it.k === 'w').slice(-max).map(it => it.disp);
}
function promptLesson(p, lang, topic) {
  const L = LANGS[lang];
  return `Vytvoř lekci ${L.gen} pro česky mluvícího studenta. Student: ${AGE_AI[p.age]}, úroveň ${level(p, lang)} (${LEVELS[level(p, lang)]}). Téma: „${topic}“.
Napiš 12 užitečných slovíček nebo frází a 6 krátkých vět k tématu, přiměřeně úrovni.
Každou položku dej na samostatný řádek ve tvaru:
česky = ${L.adv}
Pravidla:
- ${lang === 'de' ? 'U německých podstatných jmen vždy uveď člen (der/die/das), např. „míč = der Ball“.' : 'Anglická podstatná jména piš bez členu, slovesa bez „to“.'}
- Když je víc správných překladů, odděl je lomítkem /, nejběžnější první.
- Čeština s diakritikou, věty přirozené a gramaticky správné.
- Nepiš nic jiného než ty řádky.`;
}
function promptChat(p, lang, scn) {
  const L = LANGS[lang], lv = level(p, lang);
  return `Jsi přátelský a trpělivý lektor ${L.gen} a zároveň hraješ roli v krátkém rozhovoru s česky mluvícím studentem.
Student: ${AGE_AI[p.age]}. Úroveň: ${lv} (${LEVELS[lv]}).
Scénář: ${scn.desc} Tvoje role: ${scn.role}.
Pravidla:
- Repliky piš jen ${L.adv}: nejvýš 2–3 krátké věty přiměřené úrovni a vždy polož otázku, ať rozhovor pokračuje.
- Když student napíše česky nebo neví, poraď mu česky, jak to říct ${L.adv}.
- Buď laskavý a povzbuzuj.${p.age === 'kid' ? ' Mluvíš s dítětem: velmi jednoduchý jazyk, žádná nevhodná témata.' : ''}`;
}

/* ---------- vlastní lekce: rozbor řádků „česky = cizí jazyk“ ---------- */
function parseLines(text) {
  const out = [];
  for (const raw of String(text || '').split('\n')) {
    let line = raw.replace(/^\s*[-•*\d.)]+\s+/, '').trim();
    if (!line || line.startsWith('#')) continue;
    let m = line.match(/^(.+?)\s*(?:=|\t|\s[–—-]\s)\s*(.+)$/);
    if (!m) continue;
    const cz = m[1].trim().slice(0, 140), t = m[2].trim().slice(0, 300);
    if (!cz || !t) continue;
    const words = t.split('/')[0].trim().split(/\s+/).length;
    out.push({ k: words >= 3 || /[.!?]$/.test(t) ? 's' : 'w', cz, t });
    if (out.length >= 80) break;
  }
  return out;
}

/* ---------- PWA: instalace, trvalé úložiště, online stav ---------- */
const PWA = {
  deferred: null, persisted: null,
  embedded: (() => { try { return window.self !== window.top; } catch (e) { return true; } })() || !!window.claude,
  standalone: !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true),
  ios: /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  android: /android/i.test(navigator.userAgent),
  init() {
    if (!this.embedded && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
    /* nová verze aplikace: po převzetí novým service workerem se stránka sama obnoví (ne uprostřed lekce) */
    if (!this.embedded && 'serviceWorker' in navigator) {
      const had = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!had || PWA.reloading) return;
        const go = () => { if (PWA.reloading) return; PWA.reloading = true; try { flushLocal(); } catch (e) { /* nic */ } location.reload(); };
        const busy = document.querySelector('#layer') && document.querySelector('#layer').firstChild || document.querySelector('#dlg') && document.querySelector('#dlg').firstChild;
        if (busy) PWA.pendingReload = go; else go();
      });
    }
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.deferred = e; emit('pwa'); });
    addEventListener('appinstalled', () => { this.deferred = null; this.standalone = true; emit('pwa'); });
    addEventListener('online', () => emit('net'));
    addEventListener('offline', () => emit('net'));
    try { if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(v => { this.persisted = v; emit('pwa'); }).catch(() => {}); } catch (e) { /* nic */ }
  },
  async persist() {
    try { if (navigator.storage && navigator.storage.persist) this.persisted = await navigator.storage.persist(); } catch (e) { /* nic */ }
    emit('pwa'); return this.persisted;
  },
  async install() {
    const d = this.deferred; if (!d) return false;
    this.deferred = null;
    try { d.prompt(); const r = await d.userChoice; emit('pwa'); return r && r.outcome === 'accepted'; } catch (e) { return false; }
  }
};

/* ---------- zálohy: soubor, sdílení (Disk Google, Soubory), kód ---------- */
const Backup = {
  fileName() { const d = new Date(); return `jazykovy-expres-zaloha-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`; },
  blob() { return new Blob([JSON.stringify(backupObject())], { type: 'application/json' }); },
  mark(kind) { S.family.lastBackup = Date.now(); S.family.lastBackupKind = kind; touch(S.family); emit('backup'); },
  canShareFile() { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['{}'], 'a.json', { type: 'application/json' })] })); } catch (e) { return false; } },
  async share() {
    const file = new File([this.blob()], this.fileName(), { type: 'application/json' });
    if (this.canShareFile()) {
      try { await navigator.share({ files: [file], title: 'Záloha – ' + APP_NAME }); this.mark('share'); return 'shared'; }
      catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
    }
    return this.download() ? 'downloaded' : 'fail';
  },
  download() {
    try {
      const url = URL.createObjectURL(this.blob()), a = document.createElement('a');
      a.href = url; a.download = this.fileName(); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000); this.mark('file'); return true;
    } catch (e) { return false; }
  },
  async restoreFile(file) { return mergeBackup(JSON.parse(await file.text())); },
  due() { return profilesList().some(p => (p.xp || 0) > 0) && (!S.family.lastBackup || Date.now() - S.family.lastBackup > 7 * 864e5); }
};

/* ---------- automatická záloha na Google Disk (skrytá složka aplikace) ---------- */
const Drive = {
  token: null, exp: 0, loading: null, fileId: null, busy: false, lastTry: 0,
  clientId() { return String((window.JX_CONFIG && window.JX_CONFIG.googleClientId) || lsGet('jx1:gcid') || '').trim(); },
  get available() { return !PWA.embedded && /^https:$|^http:$/.test(location.protocol); },
  get ready() { return this.available && !!this.clientId(); },
  get linked() { return !!(S.family.drive && S.family.drive.on); },
  load() {
    if (window.google && window.google.accounts && window.google.accounts.oauth2) return Promise.resolve();
    if (this.loading) return this.loading;
    this.loading = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = () => res();
      s.onerror = () => { this.loading = null; rej(new Error('Přihlášení Google se nenačetlo. Jste online?')); };
      document.head.appendChild(s);
    });
    return this.loading;
  },
  auth(interactive) {
    if (this.token && Date.now() < this.exp - 60000) return Promise.resolve(this.token);
    return this.load().then(() => new Promise((res, rej) => {
      try {
        const c = window.google.accounts.oauth2.initTokenClient({
          client_id: this.clientId(), scope: 'https://www.googleapis.com/auth/drive.appdata',
          callback: r => { if (!r || r.error) { rej(new Error((r && r.error) || 'auth')); return; } this.token = r.access_token; this.exp = Date.now() + (r.expires_in || 3600) * 1000; res(this.token); },
          error_callback: e => rej(new Error((e && e.type) || 'popup'))
        });
        c.requestAccessToken({ prompt: interactive ? 'consent' : '' });
      } catch (e) { rej(e); }
    }));
  },
  async api(url, opt) {
    opt = opt || {};
    const r = await fetch(url, Object.assign({}, opt, { headers: Object.assign({ Authorization: 'Bearer ' + this.token }, opt.headers || {}) }));
    if (r.status === 401) { this.token = null; throw new Error('Přihlášení vypršelo.'); }
    if (!r.ok) throw new Error('Google Disk odpověděl chybou ' + r.status + '.');
    return r;
  },
  async findFile() {
    const q = encodeURIComponent("name='jazykovy-expres.json'");
    const j = await (await this.api(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime)&pageSize=5`)).json();
    return (j.files && j.files[0]) || null;
  },
  async upload() {
    const body = JSON.stringify(backupObject());
    if (!this.fileId) { const f = await this.findFile(); this.fileId = f ? f.id : null; }
    if (this.fileId) await this.api(`https://www.googleapis.com/upload/drive/v3/files/${this.fileId}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body });
    else {
      const fd = new FormData();
      fd.append('metadata', new Blob([JSON.stringify({ name: 'jazykovy-expres.json', parents: ['appDataFolder'], mimeType: 'application/json' })], { type: 'application/json' }));
      fd.append('file', new Blob([body], { type: 'application/json' }));
      this.fileId = (await (await this.api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', body: fd })).json()).id;
    }
    S.family.drive = Object.assign({}, S.family.drive, { on: true, last: Date.now(), err: 0 });
    Backup.mark('drive');
  },
  async fetchBackup() {
    const f = await this.findFile(); if (!f) return null;
    this.fileId = f.id;
    return (await this.api(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`)).json();
  },
  async link() { await this.auth(true); await this.upload(); },
  async restore() { await this.auth(true); const o = await this.fetchBackup(); if (!o) throw new Error('Na Google Disku zatím žádná záloha není.'); return mergeBackup(o); },
  unlink() { S.family.drive = { on: false }; this.token = null; touch(S.family); emit('backup'); },
  /* po lekci (z kliknutí): s platným přihlášením tiše, jinak nejvýš jednou denně krátce ověří přihlášení */
  async auto() {
    if (!this.ready || !this.linked || this.busy || navigator.onLine === false) return;
    const fresh = this.token && Date.now() < this.exp - 60000;
    const last = (S.family.drive && S.family.drive.last) || 0;
    if (!fresh && Date.now() - last < 20 * 3600e3) return;
    if (fresh && Date.now() - this.lastTry < 90e3) return;
    this.busy = true; this.lastTry = Date.now();
    try { await this.auth(false); await this.upload(); }
    catch (e) { S.family.drive = Object.assign({}, S.family.drive, { err: Date.now() }); save(); emit('backup'); }
    finally { this.busy = false; }
  }
};


/* ---------- Propojení zařízení: rodina sdílí profily a postup přes vlastní úložiště (Supabase, zdarma) ---------- */
const FAM_ALPHA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const famFmt = c => (c || '').replace(/(.{4})(?=.)/g, '$1-');
function famNorm(s) { return String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^2-9A-HJKMNP-Z]/g, ''); }
function famNew() { const a = new Uint8Array(20); crypto.getRandomValues(a); return Array.from(a, x => FAM_ALPHA[x % FAM_ALPHA.length]).join(''); }
const Sync = {
  cfg() { const c = (window.JX_CONFIG && window.JX_CONFIG.sync) || {}; return { url: String(c.url || '').replace(/\/+$/, ''), key: String(c.key || '') }; },
  get ready() { const c = this.cfg(); return !!(c.url && c.key) && !PWA.embedded; },
  get code() { return lsGet('jx1:fam') || ''; },
  get linked() { return this.ready && this.code.length >= 16; },
  busy: false, again: false, timer: 0, merging: false, err: '',
  get last() { return +(lsGet('jx1:famt') || 0); },
  async rpc(fn, args) {
    const c = this.cfg(), ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
    try {
      const r = await fetch(`${c.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: c.key, Authorization: 'Bearer ' + c.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args), signal: ctl.signal });
      if (!r.ok) throw new Error(r.status === 404 ? 'Úložiště rodiny není nastavené.' : 'Server odpověděl chybou ' + r.status + '.');
      return await r.json();
    } finally { clearTimeout(t); }
  },
  soon(ms = 3500) { if (!this.linked || this.merging) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.run(), ms); },
  needPush(remote) {
    if (!remote) return true;
    for (const kind of ['profiles', 'progress', 'custom']) for (const [k, v] of Object.entries(S[kind])) {
      const r = (remote[kind] || {})[k];
      if (!r) { if (v.updatedAt) return true; continue; }
      if ((v.updatedAt || 0) > (r.updatedAt || 0) || canon(mergeEntry(kind, r, v)) !== canon(r)) return true;
    }
    return (S.family.updatedAt || 0) > ((remote.family || {}).updatedAt || 0);
  },
  /* stáhne rodinná data, sloučí je s místními a pošle zpět, co je tu novější */
  async run() {
    if (!this.linked || navigator.onLine === false) return false;
    if (this.busy) { this.again = true; return false; }
    this.busy = true; let changed = 0;
    try {
      for (let i = 0; i < 4; i++) {
        const res = await this.rpc('expres_sync_get', { p_code: this.code }), remote = res && res.data;
        if (remote) { this.merging = true; try { const m = mergeInto(remote); changed += m.changed; if (m.changed) { for (const id of Object.keys(remote.profiles || {})) delete S.remote[id]; rebuildCustom(); flushLocal(); } } finally { this.merging = false; } }
        if (!this.needPush(remote)) break;
        const put = await this.rpc('expres_sync_put', { p_code: this.code, p_data: backupObject(), p_version: (res && res.version) || 0 });
        if (put && put.ok) break;
      }
      lsSet('jx1:famt', String(Date.now())); this.err = '';
    } catch (e) { this.err = e.name === 'AbortError' ? 'Server neodpověděl včas.' : (e.message || 'Chyba sítě.'); }
    finally { this.busy = false; this.changed = changed; emit('sync'); if (this.again) { this.again = false; this.soon(600); } }
    return changed > 0;
  },
  async create() { const c = famNew(); lsSet('jx1:fam', c); try { await this.run(); } catch (e) { /* run hlásí chyby přes err */ } if (this.err) { localStorage.removeItem('jx1:fam'); throw new Error(this.err); } return c; },
  async join(code, before) {
    const c = famNorm(code); if (c.length < 16) throw new Error('Kód je moc krátký – zkontrolujte ho.');
    const res = await this.rpc('expres_sync_get', { p_code: c });
    if (!res || !res.data) throw new Error('Rodina s tímto kódem neexistuje.');
    if (before) before(res.data);
    lsSet('jx1:fam', c); await this.run(); if (this.err) throw new Error(this.err);
    return true;
  },
  leave() { try { localStorage.removeItem('jx1:fam'); localStorage.removeItem('jx1:famt'); } catch (e) { /* nic */ } this.changed = 0; emit('sync'); },
  link() { return location.origin + location.pathname.replace(/index\.html$/, '') + '#rodina=' + this.code; }
};
