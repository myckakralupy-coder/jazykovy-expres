/* Rodinný expres – Léky a vitamíny: rozvrh pro každého, připomínky, co se s čím bere a kolik je moc.
   Položky jsou v rodinných datech (S.custom, t: 'med', for: člen). Vidí je člen sám, správce a u dětí dospělí s právem „Léky dětí“.
   Soukromé položky („jen pro mě“) jsou v soukromém úložišti účtu (Priv, druh 'leky') – nevidí je nikdo jiný, ani správce.
   Odškrtnutí dávek: tk['RRRR-MM-DD@HH:MM'] = { d: vzato, x: vynecháno, u: vráceno } – slučuje se po klíčích, nic se neztratí.
   Zásoba: stock k času stockAt, ubývá podle odškrtnutých dávek po stockAt (per kusů na dávku).
   Připomínky: rodinná upozornění serveru (druh 'med') na 3 dny dopředu – v čas dávky, po 30 minutách znovu a hlídačům,
   když dávka ani po nastavené době není odškrtnutá. Z upozornění jde rovnou odškrtnout „Vzato“.
   Rady a limity jsou obecné informace (EFSA, nařízení EU 1169/2011, NIH ODS, příbalové informace) – nenahrazují lékaře ani lékárníka. */
'use strict';
const Lek = (() => {
  /* ---------- katalog: s čím se bere, kdy, k čemu se počítá do limitů a co je dobré vědět ---------- */
  const CAT = {
    vitD: { t: 'Vitamín D', k: 'vit', n: 'd', w: 'tuk', at: '12:00', tip: 'Vstřebá se líp s jídlem, ve kterém je trochu tuku.', src: 'nihD' },
    omega3: { t: 'Omega-3 (rybí olej)', k: 'dop', w: 'jidlo', at: '12:00', tip: 'Ber s jídlem – obsahuje tuk a líp se snáší.' },
    mg: { t: 'Hořčík', k: 'min', n: 'mg', w: 'jidlo', at: '18:30', tip: 'Z doplňků nejvýš 250 mg hořčíku denně, víc může projímat. Větší množství je lepší rozdělit do dvou dávek.', src: 'bfr' },
    vitC: { t: 'Vitamín C', k: 'vit', n: 'c', w: 'kdykoli', at: '07:30', tip: 'Pomáhá vstřebat železo z rostlinné stravy.', src: 'nihFe' },
    zn: { t: 'Zinek', k: 'min', n: 'zn', w: 'jidlo', at: '12:00', tip: 'Neber ho naráz s vyšší dávkou železa (25 mg a víc) – zinek se pak hůř vstřebá.', src: 'nihZn' },
    fe: { t: 'Železo', k: 'min', n: 'fe', w: 'nalacno', at: '07:30', tip: 'Vstřebá se líp s vitamínem C (třeba sklenice džusu). Káva, čaj, mléko a vápník vstřebávání zhoršují – ber je s odstupem. Balení schovej před malými dětmi.', src: 'nihFe' },
    ca: { t: 'Vápník', k: 'min', n: 'ca', w: 'jidlo', at: '18:30', tip: 'Najednou nejvýš 500 mg, tak se vstřebá nejlíp. Uhličitan vápenatý ber s jídlem.', src: 'nihCa' },
    b12: { t: 'Vitamín B12', k: 'vit', n: 'b12', w: 'kdykoli', at: '07:30' },
    bkomplex: { t: 'B-komplex', k: 'vit', n: 'b6', w: 'jidlo', at: '07:30', tip: 'Hlídej vitamín B6: dospělí nejvýš 12 mg denně ze všech zdrojů dohromady.', src: 'efsa' },
    multi: { t: 'Multivitamín', k: 'vit', w: 'jidlo', at: '07:30', tip: 'Má v sobě i vitamíny rozpustné v tucích – ber s jídlem. Jeho obsah se sčítá s ostatními doplňky (vitamín D, zinek, železo…).' },
    vitK2: { t: 'Vitamín K2', k: 'vit', n: 'k', w: 'tuk', at: '12:00', tip: 'Kdo bere léky na ředění krve (warfarin), musí vitamín K nejdřív probrat s lékařem – mění jejich účinek.', src: 'nihK' },
    folic: { t: 'Kyselina listová', k: 'vit', n: 'fol', w: 'kdykoli', at: '07:30' },
    jod: { t: 'Jód', k: 'min', n: 'i', w: 'jidlo', at: '07:30' },
    se: { t: 'Selen', k: 'min', n: 'se', w: 'jidlo', at: '12:00' },
    probio: { t: 'Probiotika', k: 'dop', w: 'kdykoli', at: '07:30', tip: 'Při antibiotikách ber probiotika s odstupem od antibiotika (podle obalu).' },
    melatonin: { t: 'Melatonin', k: 'dop', w: 'kdykoli', at: '21:30', tip: 'Obvykle se bere chvíli před spaním. Dětem jen po poradě s lékařem.' },
    kreatin: { t: 'Kreatin', k: 'dop', w: 'kdykoli', at: '07:30', tip: 'Zapíjej dostatkem vody.' },
    levo: { t: 'Levothyroxin (štítná žláza)', k: 'lek', w: 'nalacno', at: '06:30', tip: 'Ráno nalačno, 30–60 minut před snídaní. Vápník, železo, hořčík a multivitamín ber aspoň 4 hodiny od něj.', src: 'levo' },
    atb: { t: 'Antibiotikum', k: 'lek', w: 'kdykoli', at: '07:30', tip: 'Ber přesně podle lékaře, i když je ti už líp. Některá antibiotika se nesmí brát spolu s vápníkem, hořčíkem, železem nebo zinkem – odstup podle příbalového letáku.', src: 'nihMg' },
    adhdLdx: { t: 'Lék na ADHD – lisdexamfetamin', k: 'lek', w: 'kdykoli', at: '07:30', tip: 'Ber ve stejný čas, jak určil lékař. Vitamín C (kyselina askorbová) může snižovat hladinu účinné látky v krvi – kombinaci probrat s lékařem.', src: 'amf' },
    adhdMph: { t: 'Lék na ADHD – methylfenidát', k: 'lek', w: 'kdykoli', at: '07:30', tip: 'Ber ve stejný čas, jak určil lékař.' },
    lekRx: { t: 'Lék na předpis', k: 'lek', w: '', at: '07:30', tip: 'Dávku a čas určuje lékař – řiď se receptem a příbalovým letákem.' },
    lekOtc: { t: 'Lék bez předpisu', k: 'lek', w: '', at: '07:30', tip: 'Řiď se příbalovým letákem a nekombinuj víc léků se stejnou účinnou látkou (třeba paracetamol).' },
    jine: { t: 'Jiné', k: 'dop', w: '', at: '07:30' }
  };
  const TOP = ['vitD', 'omega3', 'mg', 'vitC', 'zn', 'fe', 'ca', 'b12', 'bkomplex', 'multi', 'lekRx', 'lekOtc'];
  const KIND = { vit: 'Vitamín', min: 'Minerál', dop: 'Doplněk', lek: 'Lék' };
  /* živiny: RHP = referenční hodnota příjmu z obalu (nařízení EU 1169/2011, příloha XIII),
     ul = horní bezpečný limit podle věku [1–3, 4–6, 7–10, 11–14, 15–17 let, dospělí] (EFSA, přehled 2025); u železa bezpečná úroveň příjmu */
  const NUT = {
    d: { t: 'Vitamín D', u: 'µg', rhp: 5, ul: [50, 50, 50, 100, 100, 100] },
    c: { t: 'Vitamín C', u: 'mg', rhp: 80, ul: null },
    mg: { t: 'Hořčík', u: 'mg', rhp: 375, ul: [null, 250, 250, 250, 250, 250], sup: true },
    zn: { t: 'Zinek', u: 'mg', rhp: 10, ul: [7, 10, 13, 18, 22, 25] },
    fe: { t: 'Železo', u: 'mg', rhp: 14, ul: [10, 15, 20, 30, 35, 40], sli: true },
    ca: { t: 'Vápník', u: 'mg', rhp: 800, ul: [null, null, null, null, null, 2500] },
    b6: { t: 'Vitamín B6', u: 'mg', rhp: 1.4, ul: [3.2, 4.5, 6.1, 8.6, 10.7, 12] },
    b12: { t: 'Vitamín B12', u: 'µg', rhp: 2.5, ul: null },
    fol: { t: 'Kyselina listová', u: 'µg', rhp: 200, ul: [200, 300, 400, 600, 800, 1000] },
    k: { t: 'Vitamín K', u: 'µg', rhp: 75, ul: null },
    a: { t: 'Vitamín A', u: 'µg', rhp: 800, ul: [800, 1100, 1500, 2000, 2600, 3000] },
    e: { t: 'Vitamín E', u: 'mg', rhp: 12, ul: [100, 120, 160, 220, 260, 300] },
    se: { t: 'Selen', u: 'µg', rhp: 55, ul: [70, 95, 130, 180, 230, 255] },
    i: { t: 'Jód', u: 'µg', rhp: 150, ul: [200, 250, 300, 450, 500, 600] }
  };
  const BANDS = ['1–3 roky', '4–6 let', '7–10 let', '11–14 let', '15–17 let', 'dospělé'];
  const WITH = { jidlo: 'S jídlem', tuk: 'S jídlem s trochou tuku', nalacno: 'Nalačno', kdykoli: 'Kdykoli' };
  const WITHS = { jidlo: 's jídlem', tuk: 's jídlem s tukem', nalacno: 'nalačno', kdykoli: '' };
  const SLOTS = [['07:30', 'Ráno'], ['12:00', 'Poledne'], ['16:00', 'Odpoledne'], ['18:30', 'Večer'], ['21:30', 'Před spaním']];
  const DOSES = ['1 tableta', '2 tablety', '1 kapsle', '5 kapek', '1 sáček', '1 lžička'];
  const WD = ['', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
  const SRC = {
    efsa: ['EFSA – horní bezpečné limity vitamínů a minerálů (přehled 2025)', 'https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf'],
    rhp: ['Nařízení (EU) 1169/2011, příloha XIII – referenční hodnoty příjmu', 'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32011R1169'],
    nihD: ['NIH Office of Dietary Supplements – vitamín D', 'https://ods.od.nih.gov/factsheets/VitaminD-Consumer/'],
    nihCa: ['NIH Office of Dietary Supplements – vápník', 'https://ods.od.nih.gov/factsheets/Calcium-Consumer/'],
    nihFe: ['NIH Office of Dietary Supplements – železo', 'https://ods.od.nih.gov/factsheets/Iron-Consumer/'],
    nihZn: ['NIH Office of Dietary Supplements – zinek', 'https://ods.od.nih.gov/factsheets/Zinc-HealthProfessional/'],
    nihMg: ['NIH Office of Dietary Supplements – hořčík (i antibiotika)', 'https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/'],
    nihK: ['NIH Office of Dietary Supplements – vitamín K', 'https://ods.od.nih.gov/factsheets/VitaminK-Consumer/'],
    bfr: ['BfR – hořčík v doplňcích stravy', 'https://www.bfr.bund.de/en/press-release/bfr-assesses-maximum-daily-level-for-magnesium-in-food-supplements/'],
    psu: ['Penn State Extension – vápník a železo', 'https://extension.psu.edu/calcium-supplements'],
    levo: ['Příbalová informace levothyroxinu (DailyMed)', 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=levothyroxine'],
    amf: ['Příbalová informace lisdexamfetaminu (FDA)', 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/021977s054%2C208510s011lbl.pdf']
  };

  /* ---------- čas ---------- */
  const now = () => Date.now();
  const pad = n => String(n).padStart(2, '0');
  const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const today = () => dk(now());
  const addD = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dk(d); };
  const wd = k => (new Date(k + 'T12:00:00').getDay() + 6) % 7 + 1;
  const mm = tm => { const [h, m] = String(tm).split(':').map(Number); return h * 60 + m; };
  const tmTxt = tm => String(tm).replace(/^0(\d)/, '$1');
  const at = (day, tm) => new Date(`${day}T${tm}:00`).getTime();
  const tmLabel = tm => { const m = mm(tm); return m < 270 ? 'V noci' : m < 600 ? 'Ráno' : m < 840 ? 'Poledne' : m < 1020 ? 'Odpoledne' : m < 1260 ? 'Večer' : 'Před spaním'; };
  const DNY = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'];
  const dayTxt = k => { const d = new Date(k + 'T12:00:00'); return `${DNY[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}.`; };

  /* ---------- data ---------- */
  const prof = pid => { const x = S.profiles[pid]; return x && !x.deleted ? x : null; };
  const ownPid = () => (typeof Priv !== 'undefined' && Priv.ready() ? Priv.owner() : '');
  const shared = () => Object.values(S.custom).filter(c => c && c.t === 'med' && !c.deleted && prof(c.for));
  const privItems = () => (typeof Priv !== 'undefined' ? Priv.list('leky').map(x => Object.assign({}, x, { priv: true, for: ownPid() })) : []);
  function itemsOf(pid) {
    const a = shared().filter(x => x.for === pid);
    if (pid && pid === ownPid()) a.push(...privItems());
    return a.sort((x, y) => String((x.times || [])[0] || '99').localeCompare(String((y.times || [])[0] || '99')) || String(x.name).localeCompare(String(y.name), 'cs'));
  }
  const findItem = id => { const o = S.custom[id]; if (o && o.t === 'med' && !o.deleted) return o; const p = typeof Priv !== 'undefined' ? Priv.get('leky', id) : null; return p ? Object.assign(p, { priv: true, for: ownPid() }) : null; };
  const cfgOf = pid => { const c = S.custom['mdcfg-' + pid]; return c && !c.deleted ? c : { watch: [], after: 60 }; };
  /* kdo čí rozvrh vidí: svůj každý (s právem Léky), správce všechny, dospělí s právem „Léky dětí“ děti */
  function canSee(pid) {
    const me = CUR(), x = prof(pid); if (!me || !x || !Acct.can('leky', me)) return false;
    if (pid === me.id || Acct.isAdmin()) return true;
    return x.age !== 'adult' && Acct.can('lekyDeti', me);
  }
  const people = () => profilesList().filter(x => canSee(x.id));
  const whoNow = () => { const w = V.lkWho; return w && canSee(w) ? w : CURPID; };
  const occurs = (it, day) => {
    if (it.createdAt && day < dk(it.createdAt)) return false;   /* před přidáním do rozvrhu se nic nebralo */
    if (it.from && day < it.from) return false;
    if (it.to && day > it.to) return false;
    if (!it.days) return true;
    if (it.days[0] === 'w') return it.days.slice(1).split(',').includes(String(wd(day)));
    if (it.days === 'e2') { const a = new Date((it.from || dk(it.createdAt || now())) + 'T12:00:00'), b = new Date(day + 'T12:00:00'); return Math.round((b - a) / 864e5) % 2 === 0; }
    return true;
  };
  function dayPlan(pid, day, list) {
    const g = {};
    for (const it of list || itemsOf(pid)) if (occurs(it, day)) for (const tm of it.times || []) (g[tm] = g[tm] || []).push(it);
    return Object.keys(g).sort().map(tm => ({ tm, day, items: g[tm], key: day + '@' + tm }));
  }
  const stOf = (it, key) => { const e = (it.tk || {})[key] || {}, d = e.d || 0, x = e.x || 0, u = e.u || 0; return d > u && d >= x ? 'ok' : x > u && x > d ? 'skip' : 'todo'; };
  /* stav dávky: ok (vše vzato nebo vynecháno), due (teď – od 30 min předem do 2 h po), late (déle než 2 h), miss (minulý den), later */
  function slotState(s) {
    if (s.items.every(it => stOf(it, s.key) !== 'todo')) return 'ok';
    const t = today();
    if (s.day < t) return 'miss';
    if (s.day > t) return 'later';
    const d = (now() - at(s.day, s.tm)) / 6e4;
    return d >= 120 ? 'late' : d >= -30 ? 'due' : 'later';
  }
  const withTxt = its => { const w = its.map(it => it.with || '').filter(Boolean); return w.length && w.every(x => x === w[0]) ? WITHS[w[0]] : ''; };
  const doseName = it => it.name + (it.dose ? ` (${it.dose})` : '');

  /* ---------- změny ---------- */
  const pruneTk = tk => { const old = addD(today(), -60); for (const k of Object.keys(tk)) if (k.slice(0, 10) < old) delete tk[k]; return tk; };
  function setMark(it, key, kind) {
    const t = now();
    if (it.priv) {
      const cur = Priv.get('leky', it.id); if (!cur) return;
      const tk = pruneTk(Object.assign({}, cur.tk || {})); tk[key] = Object.assign({}, tk[key] || {}, { [kind]: t });
      Priv.put('leky', it.id, Object.assign({}, cur, { tk }));
    } else {
      const o = S.custom[it.id]; if (!o) return;
      o.tk = pruneTk(Object.assign({}, o.tk || {})); o.tk[key] = Object.assign({}, o.tk[key] || {}, { [kind]: t });
      touch(o);
    }
  }
  function takeSlot(pid, key) {
    const [day, tm] = key.split('@'), s = dayPlan(pid, day).find(x => x.tm === tm); if (!s) return 0;
    let n = 0;
    for (const it of s.items) if (stOf(it, key) === 'todo') { setMark(it, key, 'd'); n++; }
    afterSlot(pid, s);
    return n;
  }
  /* po odškrtnutí: když je dávka celá hotová, zrušit její připomínky (i hlídačům) */
  function afterSlot(pid, s) {
    const fresh = dayPlan(pid, s.day).find(x => x.tm === s.tm);
    const done = !fresh || fresh.items.every(it => stOf(it, s.key) !== 'todo');
    for (const scope of ['md', 'mp']) {
      const base = `${scope}:${pid}:${s.day.replace(/-/g, '')}:${s.tm.replace(':', '')}`;
      if (done) {
        const r = reg(), ws = new Set((cfgOf(pid).watch || []).map(w => base + ':w' + w));
        for (const k of Object.keys(r)) if (k.startsWith(base + ':w')) ws.add(k);
        unnote(base); unnote(base + ':n'); for (const k of ws) unnote(k); forget(base);
      }
    }
    if (!done) plan(pid);
    try { Sync.soon(800); } catch (e) { /* nic */ }
  }
  function putItem(o, prev) {
    const t = now();
    if (o.priv) {
      const x = Object.assign({}, o); delete x.priv;
      Priv.put('leky', o.id, x);
      if (S.custom[o.id] && !S.custom[o.id].deleted) { const s0 = S.custom[o.id]; s0.deleted = true; s0.defAt = t; touch(s0); }
    } else {
      const x = Object.assign({}, S.custom[o.id] || {}, o, { t: 'med', defAt: t }); delete x.priv;
      S.custom[o.id] = x; touch(x);
      if (prev && prev.priv) Priv.del('leky', o.id);
    }
    plan(o.for, prev ? [prev] : null, true);
  }
  function delItem(it) {
    if (it.priv) Priv.del('leky', it.id);
    else { const o = S.custom[it.id]; if (o) { o.deleted = true; o.defAt = now(); touch(o); } }
    plan(it.for, [it], true);
  }

  /* ---------- zásoba ---------- */
  const doneMark = e => (e.d || 0) > (e.u || 0) && (e.d || 0) >= (e.x || 0);
  function stockLeft(it) {
    if (it.stock == null || it.stock === '') return null;
    let used = 0; const since = it.stockAt || 0;
    for (const e of Object.values(it.tk || {})) if (doneMark(e) && (e.d || 0) >= since) used++;
    return Math.max(0, Math.round(((+it.stock) - used * (+it.per || 1)) * 10) / 10);
  }
  const perDay = it => (it.times || []).length * (+it.per || 1) * (!it.days ? 1 : it.days === 'e2' ? 0.5 : it.days.slice(1).split(',').length / 7);
  const daysLeft = it => { const s = stockLeft(it), p = perDay(it); return s == null || !p ? null : Math.floor(s / p); };

  /* ---------- rady: co se s čím bere ---------- */
  function tips(pid) {
    const its = itemsOf(pid), p = prof(pid), kid = p && p.age !== 'adult', out = [];
    const has = k => its.some(x => x.cat === k);
    const share = (x, y) => (x.times || []).some(t => (y.times || []).includes(t));
    const near = (x, y, min) => (x.times || []).some(t => (y.times || []).some(u => Math.abs(mm(t) - mm(u)) < min));
    const pair = (A, B, f) => { const r = []; for (const x of its) if (A.includes(x.cat)) for (const y of its) if (y !== x && B.includes(y.cat) && f(x, y)) r.push([x, y]); return r; };
    const nm = L => [...new Set(L.map(x => x.name))].join(', ');
    if (kid) out.push({ lv: 'info', t: 'U dětí platí dávka podle lékaře nebo podle obalu pro daný věk.' });
    let r = pair(['fe'], ['ca', 'multi'], share);
    if (r.length) out.push({ lv: 'warn', t: `${nm(r.map(x => x[0]))} a ${nm(r.map(x => x[1]))} máš ve stejný čas. Vápník (i v multivitamínu) zhoršuje vstřebání železa – dej je do jiné denní doby.`, src: 'psu' });
    r = pair(['fe'], ['zn'], share);
    if (r.length) out.push({ lv: 'warn', t: `Železo a zinek máš ve stejný čas. Vyšší dávka železa zhoršuje vstřebání zinku – dej je raději zvlášť.`, src: 'nihZn' });
    r = pair(['levo'], ['ca', 'fe', 'mg', 'zn', 'multi'], (x, y) => near(x, y, 240));
    if (r.length) out.push({ lv: 'warn', t: `Levothyroxin a ${nm(r.map(x => x[1]))} jsou blíž než 4 hodiny. Minerály a multivitamín ber aspoň 4 hodiny od levothyroxinu.`, src: 'levo' });
    r = pair(['atb'], ['ca', 'mg', 'fe', 'zn', 'multi'], () => true);
    if (r.length) out.push({ lv: 'warn', t: `Antibiotikum a ${nm(r.map(x => x[1]))}: některá antibiotika (třeba doxycyklin nebo ciprofloxacin) se s minerály váží a pak nepůsobí. Ber je aspoň 2 hodiny před nebo 4–6 hodin po minerálech – nebo se zeptej lékárníka.`, src: 'nihMg' });
    if (has('adhdLdx') && has('vitC')) out.push({ lv: 'warn', t: 'Lisdexamfetamin a vitamín C: podle příbalové informace vitamín C (kyselina askorbová) snižuje hladinu léku v krvi. Domluv se s lékařem, jestli a kdy ho brát.', src: 'amf' });
    const fat = its.filter(x => ['vitD', 'vitK2', 'multi', 'omega3'].includes(x.cat) && x.with === 'nalacno');
    if (fat.length) out.push({ lv: 'info', t: `${nm(fat)} je lepší brát s jídlem, ve kterém je trochu tuku – nalačno se vstřebá hůř.`, src: 'nihD' });
    if (its.filter(x => x.cat === 'lekOtc').length > 1) out.push({ lv: 'info', t: 'Máš víc léků bez předpisu – zkontroluj, že nemají stejnou účinnou látku (třeba paracetamol).' });
    const caBig = its.find(x => x.cat === 'ca' && (x.amt || []).some(a => a.n === 'ca' && a.v > 500));
    if (caBig) out.push({ lv: 'info', t: `${caBig.name}: najednou nejvýš 500 mg vápníku, větší dávku rozděl do dvou.`, src: 'nihCa' });
    if (kid && has('melatonin')) out.push({ lv: 'warn', t: 'Melatonin dětem jen po poradě s lékařem.' });
    const seen = new Set(caBig ? ['ca'] : []);
    for (const x of its) { const c = CAT[x.cat]; if (c && c.tip && !seen.has(x.cat)) { seen.add(x.cat); out.push({ lv: 'tip', who: c.t, t: c.tip, src: c.src }); } }
    return out;
  }

  /* ---------- kolik je denně: součet obsahu všech položek vs. RHP a horní limit podle věku ---------- */
  function band(p) {
    let y = null;
    if (p && p.bday && /^\d{4}-\d{2}-\d{2}$/.test(p.bday)) { const b = new Date(p.bday + 'T12:00:00'), n = new Date(); y = n.getFullYear() - b.getFullYear() - (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate()) ? 1 : 0); }
    const exact = y != null;
    if (!exact) y = !p || p.age === 'adult' ? 30 : p.age === 'teen' ? 12 : 8;
    return { i: y < 4 ? 0 : y < 7 ? 1 : y < 11 ? 2 : y < 15 ? 3 : y < 18 ? 4 : 5, exact };
  }
  function totals(pid) {
    const t = {}, miss = [];
    for (const it of itemsOf(pid)) {
      const c = CAT[it.cat], n = (it.times || []).length || 1;
      if (it.amt && it.amt.length) for (const a of it.amt) { if (NUT[a.n] && a.v > 0) { const o = t[a.n] = t[a.n] || { v: 0, from: [] }; o.v += a.v * n; o.from.push(it.name); } }
      else if (c && c.n) miss.push(it.name);
    }
    return { t, miss };
  }
  const fmtN = (v, u) => { const r = v >= 100 ? Math.round(v) : Math.round(v * 10) / 10; return r.toLocaleString('cs-CZ') + ' ' + u; };
  const fromBase = (n, v, u) => { const b = NUT[n] ? NUT[n].u : u; if (u === b) return v; if (u === 'IU') return n === 'd' ? v * 40 : v; if (u === 'mg' && b === 'µg') return v / 1000; if (u === 'µg' && b === 'mg') return v * 1000; return v; };
  const toBase = (n, v, u) => { const b = NUT[n] ? NUT[n].u : u; if (!(v > 0)) return 0; if (u === b) return v; if (u === 'IU') return n === 'd' ? v / 40 : v; if (u === 'mg' && b === 'µg') return v * 1000; if (u === 'µg' && b === 'mg') return v / 1000; return v; };

  /* ---------- připomínky přes rodinná upozornění serveru ---------- */
  const NK = 'jx1:mdn';
  const reg = () => { try { return JSON.parse(lsGet(NK) || '{}') || {}; } catch (e) { return {}; } };
  const regPut = o => lsSet(NK, JSON.stringify(o));
  const forget = base => { const r = reg(); let ch = 0; for (const k of Object.keys(r)) if (k === base || k.startsWith(base + ':')) { delete r[k]; ch++; } if (ch) regPut(r); };
  const nid = s => String(s).toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 80);
  const slotAt = id => { const m = String(id).match(/:(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})/); return m ? at(`${m[1]}-${m[2]}-${m[3]}`, `${m[4]}:${m[5]}`) : 0; };
  const pushOk = () => typeof Skola !== 'undefined' && Skola.srvOk();
  /* druh upozornění 'med'; starší server ho nezná (chyba 400) – pak se posílá jako 'info' a za den se 'med' zkusí znovu */
  const kindNow = () => { const v = +(lsGet('jx1:mdkind') || 0); return v && now() - v < 864e5 ? 'info' : 'med'; };
  async function note(id, o) {
    if (!Sync.linked || navigator.onLine === false || !pushOk()) return false;
    const args = k => ({ p_code: Sync.code, p_id: nid(id), p_to: o.to, p_kind: k, p_title: String(o.title).slice(0, 90), p_body: String(o.body || '').slice(0, 240), p_url: o.url || './?leky', p_at: new Date(Math.max(o.at, now())).toISOString() });
    const k = kindNow();
    try { return await Sync.rpc('expres_fam_note', args(k)); }
    catch (e) {
      if (k === 'med' && /400/.test(String(e && e.message))) { lsSet('jx1:mdkind', String(now())); try { return await Sync.rpc('expres_fam_note', args('info')); } catch (e2) { return false; } }
      return false;
    }
  }
  async function unnote(id) { if (!Sync.linked || navigator.onLine === false || !pushOk()) return; try { await Sync.rpc('expres_fam_note_del', { p_code: Sync.code, p_id: nid(id) }); } catch (e) { /* nic */ } }
  /* co má být naplánované: 3 dny dopředu; md = sdílené položky, mp = soukromé (plánuje jen zařízení jejich účtu) */
  function wanted(pid, list, scope, near) {
    const out = {}, p = prof(pid); if (!p) return out;
    const cfg = cfgOf(pid), watch = scope === 'md' ? (cfg.watch || []).filter(w => w !== pid && prof(w)) : [], after = +cfg.after || 60;
    const its = list.filter(it => it.remind !== false && (scope === 'mp' ? it.priv : !it.priv));
    for (let i = 0; i < 3; i++) {
      const day = addD(today(), i);
      for (const s of dayPlan(pid, day, its)) {
        const todo = s.items.filter(it => stOf(it, s.key) === 'todo'); if (!todo.length) continue;
        const t0 = at(day, s.tm);
        if (!near && t0 - now() < 6 * 36e5) continue;   /* blízké dávky plánuje jen zařízení toho člověka (ví, co už odškrtl) */
        const base = `${scope}:${pid}:${day.replace(/-/g, '')}:${s.tm.replace(':', '')}`, w = withTxt(todo), names = todo.map(doseName).join(', ');
        if (t0 > now() - 6e4) out[base] = { to: pid, at: t0, title: todo.length === 1 ? `💊 ${todo[0].name}` : `💊 Léky na ${tmTxt(s.tm)}`, body: [todo.length === 1 ? todo[0].dose : names, w].filter(Boolean).join(' · ') || 'Je čas.' };
        if (t0 + 30 * 6e4 > now()) out[base + ':n'] = { to: pid, at: t0 + 30 * 6e4, title: `Už máš léky na ${tmTxt(s.tm)}?`, body: `${names}. Až je vezmeš, odškrtni je.` };
        for (const g of watch) if (t0 + after * 6e4 > now()) out[base + ':w' + g] = { to: g, at: t0 + after * 6e4, title: `${p.name}: léky na ${tmTxt(s.tm)} nejsou odškrtnuté`, body: names, url: './?leky=' + pid };
      }
    }
    return out;
  }
  /* naplánovat znovu: zrušit, co už neplatí (i podle předchozí podoby změněných položek), přidat nové a změněné */
  async function plan(pid, prev, edited) {
    if (!Sync.linked || !prof(pid)) return;
    const mine = pid === CURPID, near = mine || !!edited, list = itemsOf(pid);
    const scopes = ['md'].concat(pid === ownPid() ? ['mp'] : []);
    const r = reg(), jobs = [];
    for (const scope of scopes) {
      const want = wanted(pid, list, scope, near), pre = `${scope}:${pid}:`;
      const old = new Set(Object.keys(r).filter(k => k.startsWith(pre)));
      if (prev) { const L = list.filter(x => !prev.some(y => y.id === x.id)).concat(prev); for (const k of Object.keys(wanted(pid, L, scope, true))) old.add(k); }
      for (const k of old) if (!want[k]) {
        /* zařízení jiného člověka neruší blízké dávky (neví, jestli už je odškrtnul) a ruší jen to, co samo naplánovalo */
        if (!near && (!r[k] || slotAt(k) - now() < 6 * 36e5)) continue;
        jobs.push(unnote(k)); delete r[k];
      }
      for (const [k, o] of Object.entries(want)) { const sig = canon(o); if (r[k] !== sig) { jobs.push(note(k, o)); r[k] = sig; } }
    }
    for (const k of Object.keys(r)) { const m = k.match(/:(\d{8}):(\d{4})/); if (m && m[1] < addD(today(), -1).replace(/-/g, '')) delete r[k]; }
    regPut(r);
    await Promise.all(jobs);
  }
  /* jednou denně na zařízení doplnit připomínky dopředu (svoje a lidí, které hlídám) */
  function topUp(force) {
    const p = CUR(); if (!p || !Sync.linked || navigator.onLine === false) return;
    const k = today() + p.id;
    if (!force && lsGet('jx1:mdplan') === k) return;
    lsSet('jx1:mdplan', k);
    plan(p.id);
    for (const x of profilesList()) if (x.id !== p.id && canSee(x.id) && (cfgOf(x.id).watch || []).includes(p.id)) plan(x.id);
  }

  /* ---------- obrazovka ---------- */
  const chk = on => `<span class="lkchk${on ? ' on' : ''}" aria-hidden="true">${on ? ic('check') : ''}</span>`;
  function itemBtn(it, s, pid) {
    const v = stOf(it, s.key), sub = [it.dose, WITHS[it.with] || ''].filter(Boolean).join(' · ');
    return `<button class="lkit${v === 'ok' ? ' ok' : v === 'skip' ? ' skip' : ''}" data-act="lkTick" data-p="${esc(pid)}" data-id="${esc(it.id)}" data-k="${esc(s.key)}" aria-pressed="${v === 'ok'}" aria-label="${esc(it.name)}${v === 'ok' ? ' – vzato' : ''}">${chk(v === 'ok')}<span class="grow"><b>${esc(it.name)}${it.priv ? ` <span class="lkpv" title="Soukromé">${ic('lock')}</span>` : ''}</b>${sub ? `<span class="small mut">${esc(sub)}</span>` : ''}</span>${v === 'skip' ? '<span class="small mut">vynecháno</span>' : ''}</button>`;
  }
  const STXT = { ok: 'Hotovo ✓', due: 'Teď', late: 'Ještě nevzato', miss: 'Zmeškáno', later: '' };
  function slotHTML(s, pid) {
    const v = slotState(s), todo = s.items.filter(it => stOf(it, s.key) === 'todo').length;
    return `<div class="lkslot s-${v}"><div class="lkt"><b>${esc(tmTxt(s.tm))}</b><span>${esc(tmLabel(s.tm))}</span>${STXT[v] ? `<em>${STXT[v]}</em>` : ''}</div><div class="lkits">${s.items.map(it => itemBtn(it, s, pid)).join('')}${todo > 1 && v !== 'later' ? `<button class="btn sm lkall" data-act="lkTake" data-p="${esc(pid)}" data-k="${esc(s.key)}">${ic('check')} Vzato všechno</button>` : ''}</div></div>`;
  }
  function weekHTML(pid) {
    const t = today(), L = [];
    let streak = 0;
    for (let i = 6; i >= 0; i--) {
      const d = addD(t, -i), sl = dayPlan(pid, d).filter(s => d < t || at(d, s.tm) <= now() || slotState(s) === 'ok');
      const all = dayPlan(pid, d).length, ok = sl.filter(s => slotState(s) === 'ok').length;
      L.push({ d, all, ok, cls: !all ? 'd-none' : ok >= all ? 'd-full' : ok ? 'd-half' : d < t ? 'd-empty' : 'd-wait' });
    }
    /* série: dny, kdy bylo všechno vzato (den bez plánu sérii nepřeruší, dnešek se počítá, až je hotový) */
    for (let i = 0; i < 60; i++) {
      const d = addD(t, -i), sts = dayPlan(pid, d).map(slotState);
      if (!sts.length) continue;
      if (sts.every(v => v === 'ok')) { streak++; continue; }
      if (i === 0 && sts.every(v => v === 'ok' || v === 'later' || v === 'due')) continue;
      break;
    }
    if (!L.some(x => x.all)) return '';
    return `<section class="sec lkweek"><h2 class="lkh">Posledních 7 dní${streak > 1 ? ` <span class="lkstreak">${streak} ${plural(streak, 'den', 'dny', 'dní')} v řadě všechno ✓</span>` : ''}</h2><div class="lkdots">${L.map(x => `<span class="lkdot ${x.cls}" title="${esc(dayTxt(x.d))}: ${x.all ? `${x.ok} z ${x.all}` : 'nic'}"><i></i><small>${WD[wd(x.d)]}</small></span>`).join('')}</div></section>`;
  }
  function tipsHTML(pid) {
    const L = tips(pid); if (!L.length) return '';
    const head = L.filter(x => x.lv !== 'tip'), rest = L.filter(x => x.lv === 'tip');
    const row = x => `<li class="lktip ${x.lv}">${x.lv === 'warn' ? '⚠️' : x.lv === 'info' ? 'ℹ️' : '💡'}<span>${x.who ? `<b>${esc(x.who)}:</b> ` : ''}${esc(x.t)}${x.src && SRC[x.src] ? ` <a href="${esc(SRC[x.src][1])}" target="_blank" rel="noopener" class="lksrc" title="${esc(SRC[x.src][0])}">zdroj</a>` : ''}</span></li>`;
    /* upozornění vždy vidět, rady k jednotlivým položkám schované (ať je obrazovka krátká) */
    return `<section class="sec"><h2 class="lkh">Co se s čím bere</h2>${head.length ? `<ul class="lktips">${head.map(row).join('')}</ul>` : '<p class="small mut">Žádná kolize – kombinace v rozvrhu jsou v pořádku.</p>'}${rest.length ? `<details class="lkmore lkrady"${rest.length <= 2 ? ' open' : ''}><summary>Rady k položkám (${rest.length})</summary><ul class="lktips" style="margin-top:8px">${rest.map(row).join('')}</ul></details>` : ''}</section>`;
  }
  function totalsHTML(pid) {
    const p = prof(pid), b = band(p), { t, miss } = totals(pid), keys = Object.keys(t);
    if (!keys.length && !miss.length) return '';
    const rows = keys.map(n => {
      const N = NUT[n], v = t[n].v, ul = N.ul ? N.ul[b.i] : null, pr = Math.round(100 * v / N.rhp), r = ul ? v / ul : 0;
      const cls = ul && r >= 1 ? 'over' : ul && r >= 0.7 ? 'near' : '';
      return `<div class="lkn ${cls}"><div class="row" style="justify-content:space-between;gap:8px"><b>${esc(N.t)}</b><span>${esc(fmtN(v, N.u))}${n === 'd' ? ` (${Math.round(v * 40).toLocaleString('cs-CZ')} IU)` : ''}</span></div>
        <div class="lkbar"><i style="width:${Math.min(100, Math.round((ul ? r : v / N.rhp / 4) * 100))}%"></i></div>
        <p class="small mut">${pr.toLocaleString('cs-CZ')} % RHP${ul ? ` · ${N.sli ? 'bezpečná úroveň' : 'horní limit'} ${esc(fmtN(ul, N.u))}${N.sup ? ' z doplňků' : ''}` : N.ul && !ul ? ' · limit pro tento věk není stanovený' : ' · horní limit není stanovený'}${cls === 'over' ? ' – <b>překročeno, probrat s lékařem</b>' : cls === 'near' ? ' – blízko limitu (počítá se i jídlo)' : ''}</p></div>`;
    }).join('');
    return `<section class="sec"><h2 class="lkh">Kolik je to denně</h2><div class="card lkns">${rows || '<p class="small mut">Zatím nic k sečtení.</p>'}
      ${miss.length ? `<p class="small mut" style="margin-top:8px">Doplň obsah u: ${esc(miss.join(', '))} (Upravit → Další nastavení), ať můžu hlídat limity.</p>` : ''}
      <p class="small mut lkfine">Limity platí pro ${esc(BANDS[b.i])}${b.exact ? '' : ' (podle věku v profilu – přesnější s narozeninami)'} a pro všechno dohromady včetně jídla. RHP = referenční hodnota příjmu z obalu. <a href="${SRC.efsa[1]}" target="_blank" rel="noopener">EFSA</a> · <a href="${SRC.rhp[1]}" target="_blank" rel="noopener">RHP</a></p></div></section>`;
  }
  function stockHTML(pid) {
    const L = itemsOf(pid).map(it => ({ it, s: stockLeft(it), d: daysLeft(it) })).filter(x => x.s != null && x.d != null && x.d <= 7);
    if (!L.length) return '';
    return L.map(x => `<div class="notice lklow">${ic('cart')}<div class="grow"><b>Dochází: ${esc(x.it.name)}</b><p class="small mut">Zbývá ${esc(String(x.s).replace('.', ','))} ks${x.d ? ` – asi na ${x.d} ${plural(x.d, 'den', 'dny', 'dní')}` : ' – dojde dnes'}.</p></div><button class="btn sm" data-act="lkStock" data-id="${esc(x.it.id)}">Doplnit</button></div>`).join('');
  }
  function listHTML(pid) {
    const its = itemsOf(pid); if (!its.length) return '';
    const rep = it => (!it.days ? 'každý den' : it.days === 'e2' ? 'obden' : it.days.slice(1).split(',').map(n => WD[+n]).join(', ')) + (it.from && it.from > today() ? ` od ${Kal.showDay(it.from)}` : '') + (it.to ? ` do ${Kal.showDay(it.to)}` : '');
    return `<section class="sec"><div class="row" style="justify-content:space-between;align-items:baseline"><h2 class="lkh">Rozvrh</h2><button class="link" data-act="lkAdd" data-p="${esc(pid)}">${ic('plus')} Přidat</button></div><div class="lklist">${its.map(it => {
      const s = stockLeft(it), c = CAT[it.cat];
      return `<button class="lkrow" data-act="lkEdit" data-id="${esc(it.id)}"><span class="lkic k-${esc(c ? c.k : 'dop')}">${ic('pill')}</span><span class="grow"><b>${esc(it.name)}${it.priv ? ` <span class="lkpv">${ic('lock')}</span>` : ''}${it.remind === false ? ' <span class="small mut">· bez připomínky</span>' : ''}</b><span class="small mut">${esc([it.dose, (it.times || []).map(tmTxt).join(', '), rep(it), WITHS[it.with] || ''].filter(Boolean).join(' · '))}${s != null ? ` · zásoba ${esc(String(s).replace('.', ','))} ks` : ''}</span></span>${ic('edit')}</button>`;
    }).join('')}</div></section>`;
  }
  function pushHTML(pid) {
    const me = CUR(); if (!me || pid !== me.id || !Sync.linked || typeof Skola === 'undefined' || !Skola.srvOk() || !('Notification' in window)) return '';
    if (Skola.wantsPush()) return '';
    if (lsGet('jx1:lkpushno') === today()) return '';
    return `<div class="notice lkpush">${ic('bolt')}<div class="grow"><b>Připomínky na tomhle telefonu</b><p class="small mut">Telefon se ozve v čas léků, za půl hodiny znovu, a když to odškrtneš, je klid. Jde to i z upozornění tlačítkem Vzato.</p></div><button class="btn sm" data-act="lkPush">Zapnout</button><button class="icon-btn" data-act="lkPushNo" aria-label="Teď ne">${ic('x')}</button></div>`;
  }
  function watchHTML(pid) {
    const p = prof(pid), c = cfgOf(pid), w = (c.watch || []).filter(x => prof(x) && x !== pid);
    return `<section class="sec"><div class="card lkwatch"><div class="row" style="justify-content:space-between;gap:10px;align-items:flex-start"><div class="grow"><h3>${ic('people')} Hlídání</h3><p class="small mut">${w.length ? `Když ${esc(p.name)} léky do ${c.after || 60} minut neodškrtne, dostane upozornění ${esc(w.map(x => prof(x).name).join(' a '))}.` : `Nikdo nedostane zprávu, když ${esc(p.name)} léky neodškrtne.`}</p></div><button class="btn sm ghost" data-act="lkWatch" data-p="${esc(pid)}">Nastavit</button></div></div></section>`;
  }
  function view(me) {
    if (!Acct.can('leky', me)) return '<h1>Léky a vitamíny</h1><p class="mut" style="margin-top:8px">Léky vám správce rodiny zatím nezpřístupnil.</p>';
    if (typeof Priv !== 'undefined') Priv.fresh('leky');
    const pid = whoNow(), p = prof(pid), ps = people(), its = itemsOf(pid), t = today();
    let h = `<section class="lkhead"><h1 class="grow">Léky a vitamíny</h1><button class="btn sm" data-act="lkAdd" data-p="${esc(pid)}">${ic('plus')} Přidat</button></section>`;
    if (ps.length > 1) h += `<div class="seg lkwho" role="group" aria-label="Čí rozvrh">${ps.map(x => `<button data-act="lkWho" data-p="${esc(x.id)}" aria-pressed="${x.id === pid}">${esc(x.id === me.id ? 'Já' : x.name)}</button>`).join('')}</div>`;
    h += pushHTML(pid);
    if (!its.length) {
      return h + `<section class="card sec lkempty"><h2>${pid === me.id ? 'Tvůj rozvrh je prázdný' : `${esc(p.name)} zatím nemá nic v rozvrhu`}</h2><p class="mut" style="margin-top:6px">Přidej lék, vitamín nebo doplněk: kolik, v kolik a s čím. Aplikace připomene čas, pohlídá, co se nemá brát spolu, a sečte, jestli to není moc.</p>
        <div class="row wrap" style="gap:8px;margin-top:14px"><button class="btn" data-act="lkAdd" data-p="${esc(pid)}">${ic('plus')} Přidat první</button>${typeof Rec !== 'undefined' && Acct.can('recepty', me) ? `<button class="btn ghost" data-act="rcStacks">Vybrat ze stacků</button>` : ''}</div></section>` + footHTML();
    }
    h += stockHTML(pid);
    const today1 = dayPlan(pid, t);
    h += `<h2 class="kmon">Dnes · ${esc(dayTxt(t))}</h2>`;
    h += today1.length ? `<div class="lkday">${today1.map(s => slotHTML(s, pid)).join('')}</div>` : '<p class="mut">Dnes nic.</p>';
    const tom = dayPlan(pid, addD(t, 1));
    if (tom.length) h += `<details class="lktom"><summary>Zítra · ${esc(dayTxt(addD(t, 1)))}</summary><div class="lkday">${tom.map(s => slotHTML(s, pid)).join('')}</div></details>`;
    h += weekHTML(pid) + tipsHTML(pid) + totalsHTML(pid) + listHTML(pid) + watchHTML(pid) + footHTML();
    return h;
  }
  const footHTML = () => `<p class="small mut lkfoot">Rady a limity jsou obecné informace, nenahrazují lékaře ani lékárníka. U léků na předpis platí pokyny lékaře a příbalový leták.</p>`;

  /* ---------- dialogy ---------- */
  function dlgItem(it, pid0) {
    const ed = !!it, me = CUR(), x = it ? JSON.parse(JSON.stringify(it)) : { name: '', cat: '', dose: '', times: [], with: '', days: '', from: '', to: '', amt: [], stock: null, per: 1, note: '', remind: true, priv: false, for: pid0 || whoNow() };
    const ps = people(), st = { cat: x.cat, times: new Set(x.times || []), with: x.with || '', freq: !x.days ? 'd' : x.days === 'e2' ? 'e2' : 'w', wds: new Set(x.days && x.days[0] === 'w' ? x.days.slice(1).split(',') : []), who: x.for, amt: (x.amt || []).map(a => Object.assign({}, a)) };
    const canPriv = () => Priv.ready() && st.who === ownPid();
    const amtRow = (a, i) => `<div class="lkamt" data-i="${i}"><select class="inp" data-f="n">${Object.entries(NUT).map(([k, N]) => `<option value="${k}"${k === a.n ? ' selected' : ''}>${esc(N.t)}</option>`).join('')}</select><input class="inp" data-f="v" inputmode="decimal" value="${a.v ? esc(String(Math.round(fromBase(a.n, a.v, a.u || NUT[a.n].u) * 1000) / 1000).replace('.', ',')) : ''}" placeholder="množství"><select class="inp" data-f="u">${unitsOf(a.n).map(u => `<option${u === (a.u || NUT[a.n].u) ? ' selected' : ''}>${u}</option>`).join('')}</select><button type="button" class="icon-btn" data-f="x" aria-label="Odebrat">${ic('x')}</button></div>`;
    openDlg(`<h2>${ed ? 'Upravit' : 'Přidat lék nebo vitamín'}</h2>
      ${!ed && ps.length > 1 ? `<div class="field"><span>Pro koho</span><div class="seg" id="lkWho">${ps.map(q => `<button type="button" data-v="${esc(q.id)}" aria-pressed="${q.id === st.who}">${esc(q.id === me.id ? 'Já' : q.name)}</button>`).join('')}</div></div>` : ''}
      <div class="field"><span>Co</span><div class="lkcats" id="lkC">${TOP.map(k => `<button type="button" class="pill" data-c="${k}" aria-pressed="${k === st.cat}">${esc(CAT[k].t)}</button>`).join('')}<select class="inp lkmorec" id="lkC2" aria-label="Další"><option value="">Další…</option>${Object.keys(CAT).filter(k => !TOP.includes(k)).map(k => `<option value="${k}"${k === st.cat ? ' selected' : ''}>${esc(CAT[k].t)}</option>`).join('')}</select></div></div>
      <label class="field"><span>Název</span><input class="inp" id="lkN" maxlength="80" value="${esc(x.name)}" placeholder="Třeba Vitamín D3 2000 IU" autocomplete="off"></label>
      <p class="small lkhint" id="lkHint"></p>
      <div class="field"><span>Kolik najednou</span><input class="inp" id="lkD" maxlength="40" value="${esc(x.dose || '')}" placeholder="1 tableta" autocomplete="off"><div class="lkchips">${DOSES.map(d => `<button type="button" class="pill" data-d="${esc(d)}">${esc(d)}</button>`).join('')}</div></div>
      <div class="field"><span>Kdy</span><div class="seg" id="lkT">${SLOTS.map(([tm, l]) => `<button type="button" data-t="${tm}" aria-pressed="${st.times.has(tm)}">${l} ${tmTxt(tm)}</button>`).join('')}</div>
        <div class="row" style="gap:8px;margin-top:8px;align-items:center"><span class="small mut">Jiný čas</span><input class="inp" type="time" id="lkTt" style="max-width:130px"><button type="button" class="btn sm ghost" id="lkTa">${ic('plus')} Přidat</button></div><div class="lkchips" id="lkTx"></div></div>
      <div class="field"><span>Jak</span><div class="seg" id="lkW">${Object.entries(WITH).map(([k, l]) => `<button type="button" data-w="${k}" aria-pressed="${k === st.with}">${l}</button>`).join('')}</div></div>
      <div class="field"><span>Jak často</span><div class="seg" id="lkF"><button type="button" data-f="d" aria-pressed="${st.freq === 'd'}">Každý den</button><button type="button" data-f="w" aria-pressed="${st.freq === 'w'}">Vybrané dny</button><button type="button" data-f="e2" aria-pressed="${st.freq === 'e2'}">Obden</button></div>
        <div class="seg" id="lkWd" style="margin-top:8px"${st.freq === 'w' ? '' : ' hidden'}>${[1, 2, 3, 4, 5, 6, 7].map(n => `<button type="button" data-n="${n}" aria-pressed="${st.wds.has(String(n))}">${WD[n]}</button>`).join('')}</div></div>
      <details class="lkmore"${x.amt && x.amt.length || x.stock != null || x.note || x.from || x.to ? ' open' : ''}><summary>Další nastavení – obsah, zásoba, kúra, poznámka</summary>
        <div class="field"><span>Obsah účinné látky v jedné dávce <span class="small mut" style="font-weight:400">– pro hlídání limitů</span></span><div id="lkA">${st.amt.map(amtRow).join('')}</div><button type="button" class="link" id="lkAa">${ic('plus')} Přidat látku</button></div>
        <div class="row wrap" style="gap:10px"><label class="field grow"><span>Zásoba (kusů)</span><input class="inp" id="lkS" inputmode="decimal" value="${x.stock != null && x.stock !== '' ? esc(String(stockLeft(x) ?? x.stock)) : ''}" placeholder="třeba 60"></label><label class="field grow"><span>Kusů na dávku</span><input class="inp" id="lkP" inputmode="decimal" value="${esc(String(x.per || 1))}"></label></div>
        <div class="row wrap" style="gap:10px"><label class="field grow"><span>Od (kúra)</span><input class="inp" type="date" id="lkFr" value="${esc(x.from || '')}"></label><label class="field grow"><span>Do</span><input class="inp" type="date" id="lkTo" value="${esc(x.to || '')}"></label></div>
        <label class="field"><span>Poznámka</span><textarea class="inp" id="lkNo" rows="2" maxlength="500" placeholder="Třeba: předepsal MUDr. …, rozpustit ve vodě">${esc(x.note || '')}</textarea></label>
      </details>
      <label class="pzchk" style="margin-top:12px"><input type="checkbox" id="lkR"${x.remind !== false ? ' checked' : ''}> Připomínat na telefonu</label>
      <label class="pzchk" id="lkPvL"${canPriv() ? '' : ' hidden'}><input type="checkbox" id="lkPv"${x.priv ? ' checked' : ''}> Soukromé – uvidím jen já <span class="small mut">(ani správce)</span></label>
      <p class="small" id="lkE" role="alert" style="color:var(--bad);margin-top:8px"></p>
      <div class="acts">${ed ? '<button class="btn ghost" id="lkDel" style="margin-right:auto">Smazat</button>' : ''}<button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="lkSave">${ed ? 'Uložit' : 'Přidat'}</button></div>`, d => {
      const $d = s => $(s, d);
      const hint = () => { const c = CAT[st.cat]; $d('#lkHint').innerHTML = c && c.tip ? `💡 ${esc(c.tip)}` : ''; };
      const extra = () => { $d('#lkTx').innerHTML = [...st.times].filter(t => !SLOTS.some(s => s[0] === t)).sort().map(t => `<button type="button" class="pill on" data-tx="${t}">${tmTxt(t)} ${ic('x')}</button>`).join(''); };
      const pickCat = k => {
        const prevT = CAT[st.cat] ? CAT[st.cat].t : '', c = CAT[k];
        st.cat = k; $$('#lkC [data-c]', d).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === k))); $d('#lkC2').value = TOP.includes(k) ? '' : k;
        const n = $d('#lkN'); if (c && (!n.value.trim() || n.value.trim() === prevT)) n.value = c.t;
        if (c && !ed) {
          if (!st.times.size && c.at) { st.times.add(c.at); $$('#lkT [data-t]', d).forEach(b => b.setAttribute('aria-pressed', String(st.times.has(b.dataset.t)))); extra(); }
          if (c.w) { st.with = c.w; $$('#lkW [data-w]', d).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.w === c.w))); }
          if (c.n && !st.amt.length) { st.amt.push({ n: c.n, v: 0, u: NUT[c.n].u }); $d('#lkA').innerHTML = st.amt.map(amtRow).join(''); }
        }
        hint();
      };
      $d('#lkC').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) pickCat(b.dataset.c); });
      $d('#lkC2').onchange = e => { if (e.target.value) pickCat(e.target.value); };
      $$('[data-d]', d).forEach(b => { b.onclick = () => { $d('#lkD').value = b.dataset.d; }; });
      $d('#lkT').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t; if (st.times.has(t)) st.times.delete(t); else st.times.add(t); b.setAttribute('aria-pressed', String(st.times.has(t))); });
      $d('#lkTa').onclick = () => { const v = $d('#lkTt').value; if (!/^\d{2}:\d{2}$/.test(v)) { $d('#lkTt').focus(); return; } st.times.add(v); $$('#lkT [data-t]', d).forEach(b => b.setAttribute('aria-pressed', String(st.times.has(b.dataset.t)))); extra(); $d('#lkTt').value = ''; };
      $d('#lkTx').addEventListener('click', e => { const b = e.target.closest('[data-tx]'); if (b) { st.times.delete(b.dataset.tx); extra(); } });
      $d('#lkW').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; st.with = st.with === b.dataset.w ? '' : b.dataset.w; $$('#lkW [data-w]', d).forEach(z => z.setAttribute('aria-pressed', String(z.dataset.w === st.with))); });
      $d('#lkF').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; st.freq = b.dataset.f; $$('#lkF [data-f]', d).forEach(z => z.setAttribute('aria-pressed', String(z === b))); $d('#lkWd').hidden = st.freq !== 'w'; });
      $d('#lkWd').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; const n = b.dataset.n; if (st.wds.has(n)) st.wds.delete(n); else st.wds.add(n); b.setAttribute('aria-pressed', String(st.wds.has(n))); });
      const W = $d('#lkWho'); if (W) W.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; st.who = b.dataset.v; $$('[data-v]', W).forEach(z => z.setAttribute('aria-pressed', String(z === b))); $d('#lkPvL').hidden = !canPriv(); });
      const readAmt = () => { st.amt = $$('#lkA .lkamt', d).map(r => { const n = $('[data-f=n]', r).value, u = $('[data-f=u]', r).value, v0 = parseFloat(String($('[data-f=v]', r).value).replace(/\s/g, '').replace(',', '.')); return { n, u, v: v0 > 0 ? toBase(n, v0, u) : 0 }; }); };
      $d('#lkA').addEventListener('click', e => { const b = e.target.closest('[data-f=x]'); if (!b) return; readAmt(); st.amt.splice(+b.closest('.lkamt').dataset.i, 1); $d('#lkA').innerHTML = st.amt.map(amtRow).join(''); });
      $d('#lkA').addEventListener('change', e => { if (e.target.dataset.f === 'n') { readAmt(); const i = +e.target.closest('.lkamt').dataset.i; st.amt[i].u = NUT[st.amt[i].n].u; st.amt[i].v = 0; $d('#lkA').innerHTML = st.amt.map(amtRow).join(''); } });
      $d('#lkAa').onclick = () => { readAmt(); const c = CAT[st.cat], n = c && c.n && !st.amt.some(a => a.n === c.n) ? c.n : Object.keys(NUT).find(k => !st.amt.some(a => a.n === k)) || 'd'; st.amt.push({ n, v: 0, u: NUT[n].u }); $d('#lkA').innerHTML = st.amt.map(amtRow).join(''); };
      extra(); hint();
      $d('#lkSave').onclick = () => {
        const er = $d('#lkE'), name = $d('#lkN').value.trim();
        if (!name) { er.textContent = 'Napiš, co to je.'; $d('#lkN').focus(); return; }
        if (!st.times.size) { er.textContent = 'Vyber, v kolik se to bere.'; return; }
        if (st.freq === 'w' && !st.wds.size) { er.textContent = 'Vyber dny v týdnu.'; return; }
        const fr = $d('#lkFr').value, to = $d('#lkTo').value;
        if (fr && to && to < fr) { er.textContent = 'Konec kúry je dřív než začátek.'; return; }
        readAmt();
        const sRaw = $d('#lkS').value.trim(), sNum = sRaw === '' ? null : parseFloat(sRaw.replace(',', '.')), per = parseFloat(String($d('#lkP').value).replace(',', '.')) || 1;
        if (sRaw !== '' && !(sNum >= 0)) { er.textContent = 'Zásobu napiš číslem.'; return; }
        const prevStock = it ? stockLeft(it) : null;
        const o = { id: it ? it.id : 'md-' + uid(), for: st.who, name: name.slice(0, 80), cat: st.cat || 'jine', dose: $d('#lkD').value.trim().slice(0, 40), times: [...st.times].sort(), with: st.with,
          days: st.freq === 'd' ? '' : st.freq === 'e2' ? 'e2' : 'w' + [...st.wds].sort().join(','), from: fr || (st.freq === 'e2' ? (x.from || today()) : ''), to: to || '',
          amt: st.amt.filter(a => a.v > 0).map(a => ({ n: a.n, v: Math.round(a.v * 1000) / 1000, u: a.u })), per, note: $d('#lkNo').value.trim().slice(0, 500),
          remind: $d('#lkR').checked, by: (it && it.by) || CURPID, createdAt: (it && it.createdAt) || now(), tk: (it && it.tk) || {} };
        if (sNum == null) { o.stock = null; o.stockAt = 0; }
        else if (it && prevStock != null && Math.abs(prevStock - sNum) < 1e-9) { o.stock = it.stock; o.stockAt = it.stockAt; }
        else { o.stock = sNum; o.stockAt = now(); }
        o.priv = canPriv() && $d('#lkPv').checked;
        putItem(o, it);
        V.lkWho = o.for;
        closeDlg(); renderTab(); toast(ed ? 'Uloženo.' : `${o.name} je v rozvrhu.`);
      };
      const del = $d('#lkDel');
      if (del) del.onclick = () => { closeDlg(); confirmDlg(`Smazat „${it.name}“?`, 'Zmizí z rozvrhu i s připomínkami.', 'Smazat', () => { delItem(it); renderTab(); toast('Smazáno.'); }, 'Nechat', true); };
    }, ed ? 'Upravit lék' : 'Přidat lék');
  }
  const unitsOf = n => (n === 'd' ? ['µg', 'IU'] : NUT[n] && NUT[n].u === 'mg' ? ['mg', 'µg'] : ['µg', 'mg']);
  function dlgStock(it) {
    openDlg(`<h2>Doplnit zásobu: ${esc(it.name)}</h2><p class="small mut">Teď zbývá ${esc(String(stockLeft(it) ?? 0).replace('.', ','))} ks.</p>
      <label class="field"><span>Kolik kusů je teď doma</span><input class="inp" id="lsN" inputmode="decimal" placeholder="třeba 60" autofocus></label>
      <div class="lkchips">${[30, 60, 90, 100, 120].map(n => `<button type="button" class="pill" data-n="${n}">+${n}</button>`).join('')}</div>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="lsS">Uložit</button></div>`, d => {
      $$('[data-n]', d).forEach(b => { b.onclick = () => { $('#lsN', d).value = String(Math.round(((stockLeft(it) || 0) + +b.dataset.n) * 10) / 10); }; });
      $('#lsS', d).onclick = () => {
        const v = parseFloat(String($('#lsN', d).value).replace(',', '.'));
        if (!(v >= 0)) { $('#lsN', d).focus(); return; }
        putItem(Object.assign({}, it, { stock: v, stockAt: now() }), it);
        closeDlg(); renderTab(); toast('Zásoba je doplněná.');
      };
    }, 'Doplnit zásobu');
  }
  function dlgWatch(pid) {
    const p = prof(pid), c = cfgOf(pid), sel = new Set((c.watch || []).filter(x => prof(x))), others = profilesList().filter(x => x.id !== pid);
    let after = +c.after || 60;
    openDlg(`<h2>Hlídání léků: ${esc(p.name)}</h2><p class="small mut">Když ${esc(p.name)} dávku do zvolené doby neodškrtne, přijde upozornění vybraným lidem (na telefon, kde mají zapnutá upozornění).</p>
      <div class="field"><span>Komu dát vědět</span>${others.map(x => `<label class="pzchk"><input type="checkbox" data-w="${esc(x.id)}"${sel.has(x.id) ? ' checked' : ''}> ${esc(x.name)}</label>`).join('') || '<p class="small mut">V rodině není nikdo další.</p>'}</div>
      <div class="field"><span>Za jak dlouho</span><div class="seg" id="lwA">${[30, 60, 120].map(n => `<button type="button" data-a="${n}" aria-pressed="${n === after}">${n < 60 ? n + ' minut' : n / 60 + (n === 60 ? ' hodina' : ' hodiny')}</button>`).join('')}</div></div>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="lwS">Uložit</button></div>`, d => {
      $('#lwA', d).addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; after = +b.dataset.a; $$('#lwA [data-a]', d).forEach(z => z.setAttribute('aria-pressed', String(z === b))); });
      $('#lwS', d).onclick = () => {
        const prevW = (c.watch || []).slice(), watch = $$('[data-w]', d).filter(i => i.checked).map(i => i.dataset.w);
        const o = Object.assign({}, S.custom['mdcfg-' + pid] || {}, { id: 'mdcfg-' + pid, t: 'medcfg', for: pid, watch, after });
        S.custom[o.id] = o; touch(o);
        /* zrušit upozornění lidem, kteří už nehlídají */
        const gone = prevW.filter(w => !watch.includes(w)), r = reg();
        for (const k of Object.keys(r)) if (k.startsWith(`md:${pid}:`) && gone.some(g => k.endsWith(':w' + g))) { unnote(k); delete r[k]; }
        regPut(r);
        plan(pid, null, true);
        closeDlg(); renderTab(); toast(watch.length ? 'Hlídání je nastavené.' : 'Hlídání je vypnuté.');
      };
    }, 'Hlídání léků');
  }

  /* ---------- Domů, režim soustředění, odkazy ---------- */
  function slotsToday(pid) { const t = today(); return dayPlan(pid, t).map(s => Object.assign(s, { state: slotState(s) })); }
  function homeInfo(p) {
    const L = slotsToday(p.id), due = L.find(s => s.state === 'due' || s.state === 'late'), next = L.find(s => s.state === 'later'), lines = [];
    if (due) lines.push({ t: `Teď: ${due.items.filter(it => stOf(it, due.key) === 'todo').map(it => it.name).join(', ')} (${tmTxt(due.tm)})`, hot: true });
    else if (next) lines.push({ t: `Další v ${tmTxt(next.tm)}: ${next.items.map(it => it.name).join(', ')}` });
    else if (L.length) lines.push({ t: 'Dnes máš všechno ✓' });
    for (const k of people().filter(x => x.id !== p.id)) { const z = slotsToday(k.id).find(s => s.state === 'late'); if (z) lines.push({ t: `${k.name}: ${tmTxt(z.tm)} ještě neodškrtnuto`, hot: true }); }
    const its = itemsOf(p.id), low = its.filter(it => { const d = daysLeft(it); return d != null && d <= 5; });
    if (low.length && lines.length < 2) lines.push({ t: `Dochází: ${low.map(x => x.name).join(', ')}`, hot: true });
    if (!lines.length) lines.push({ t: 'Rozvrh léků a vitamínů s připomínkami' });
    return { lines, n: L.filter(s => s.state === 'due' || s.state === 'late').length };
  }
  function focusItems(p) {
    if (!Acct.can('leky', p)) return [];
    return slotsToday(p.id).filter(s => s.state === 'due' || s.state === 'late').slice(0, 1).map(s => { const todo = s.items.filter(it => stOf(it, s.key) === 'todo'), w = withTxt(todo); return { k: 'lek', t: `Léky na ${tmTxt(s.tm)}`, sub: todo.map(doseName).join(', ') + (w ? ' · ' + w : ''), btn: 'Vzato ✓', act: `data-act="lkTake" data-p="${esc(p.id)}" data-k="${esc(s.key)}"`, ico: 'pill' }; });
  }
  /* z upozornění: ./?leky (=člen) nebo ./?leky&vzato=md:pid:RRRRMMDD:HHMM */
  function open(pid, vz) {
    if (!CUR()) return;
    V.lang = 'hub'; V.tab = 'leky';
    if (pid && canSee(pid)) V.lkWho = pid;
    const m = String(vz || '').match(/^m[dp]:([a-z0-9]+):(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})/);
    if (m && canSee(m[1])) { const n = takeSlot(m[1], `${m[2]}-${m[3]}-${m[4]}@${m[5]}:${m[6]}`); V.lkWho = m[1]; if (n) setTimeout(() => toast('Odškrtnuto – vzato ✓'), 200); }
    closeDlg(); render();
  }
  const acts = {
    lkWho: el => { V.lkWho = el.dataset.p; renderTab(); },
    lkAdd: el => dlgItem(null, el.dataset.p || whoNow()),
    lkEdit: el => { const it = findItem(el.dataset.id); if (it) dlgItem(it); },
    lkStock: el => { const it = findItem(el.dataset.id); if (it) dlgStock(it); },
    lkWatch: el => dlgWatch(el.dataset.p || whoNow()),
    lkTick: el => {
      const it = findItem(el.dataset.id), key = el.dataset.k, pid = el.dataset.p; if (!it) return;
      const v = stOf(it, key);
      setMark(it, key, v === 'todo' ? 'd' : 'u');
      const [day, tm] = key.split('@'); afterSlot(pid, { day, tm, key });
      if (v === 'todo') { try { if (navigator.vibrate) navigator.vibrate(20); } catch (e) { /* nic */ } }
      renderTab();
    },
    lkTake: el => { const n = takeSlot(el.dataset.p, el.dataset.k); if (V.tab === 'home') render(); else renderTab(); if (n) toast('Vzato ✓ Paráda.'); },
    async lkPush(el) { el.disabled = true; try { await Skola.pushOn(); plan(CURPID, null, true); toast('Připomínky jsou zapnuté.'); } catch (e) { toast(e.message || 'Nepovedlo se.'); } renderTab(); },
    lkPushNo: () => { lsSet('jx1:lkpushno', today()); renderTab(); }
  };
  function init() {
    if (typeof Priv !== 'undefined') Priv.setMerge('leky', (a, b) => {
      const base = (b.u || 0) > (a.u || 0) ? JSON.parse(JSON.stringify(b)) : a, other = base === a ? b : a, tk = Object.assign({}, other.tk || {});
      for (const [k, v] of Object.entries(base.tk || {})) tk[k] = maxMap(tk[k] || {}, v);
      base.tk = tk; base.u = Math.max(a.u || 0, b.u || 0); return base;
    });
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}; if (d.jx === 'open' && /leky/.test(d.url || '')) { const u = new URL(d.url, location.href); open(u.searchParams.get('leky') || '', u.searchParams.get('vzato') || ''); } });
    BUS.addEventListener('sync', () => { if (Sync.changed) setTimeout(() => topUp(true), 500); else setTimeout(() => topUp(false), 500); });
    BUS.addEventListener('priv', () => { if (V.tab === 'leky' && CUR() && !$('#dlg').firstChild && !$('#layer').firstChild) renderTab(); });
    /* stav dávek se mění s časem (teď → ještě nevzato): překreslit, jen když se opravdu změnil */
    let sig = '';
    setInterval(() => {
      const p = CUR(); if (!p || document.visibilityState !== 'visible' || $('#dlg').firstChild || $('#layer').firstChild || !['leky', 'home'].includes(V.tab) || V.lang !== 'hub') return;
      const s2 = people().map(x => slotsToday(x.id).map(z => z.state).join()).join('|');
      if (sig && s2 !== sig) { if (V.tab === 'home') render(); else renderTab(); }
      sig = s2;
    }, 60000);
  }
  return { view, acts, init, open, homeInfo, focusItems, canSee, people, itemsOf, findItem, CAT, NUT, BANDS, SRC, _: { dayPlan, slotState, stOf, takeSlot, tips, totals, band, stockLeft, daysLeft, wanted, plan, topUp, occurs, toBase, cfgOf } };
})();
