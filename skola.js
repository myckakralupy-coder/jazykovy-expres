/* Rodinný expres – škola: rozvrh, otázky po škole (úkol, písemka, zkoušení), příprava na zítra
   a plánování učení s babičkou (čas navrhne jeden, potvrdí druhý; učení nejvýš 45 minut).
   Pravidlo rodiny: po skončení vyučování má dítě 2 hodiny pauzu, pak úkoly a příprava, pak zase volno.
   Rozvrh 7.A (ZŠ Dobříš) je připravený z fotky; skupiny (angličtina, přírodopis, druhý jazyk…) se nastaví v aplikaci.
   Data jsou mezi vlastními záznamy rodiny (S.custom, lang 'school') – synchronizují se se všemi telefony
   a starší verze aplikace je nesmažou. Upozornění jdou přes server jen na telefony daného člena. */
'use strict';
const Skola = (() => {
  const BREAK = 120, MAXL = 45;
  const HOURS = [['7:55', '8:40'], ['8:50', '9:35'], ['9:50', '10:35'], ['10:45', '11:30'], ['11:40', '12:25'], ['12:30', '13:15'], ['13:20', '14:05'], ['14:10', '14:55']];
  const DAYS = ['Po', 'Út', 'St', 'Čt', 'Pá'], DAYN = ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota', 'neděle'];
  const SUBJ = { M: 'Matematika', F: 'Fyzika', Čj: 'Čeština', D: 'Dějepis', Aj: 'Angličtina', Tv: 'Tělocvik', Př: 'Přírodopis', Inf: 'Informatika', Pv: 'Pracovní výchova', Z: 'Zeměpis',
    KAj: 'Konverzace v angličtině', SČj: 'Seminář z češtiny', Dom: 'Domácnost', Prg: 'Programování', Vč: 'Výtvarné činnosti', Hv: 'Hudební výchova', Ov: 'Občanská výchova',
    Frj: 'Francouzština', Nj: 'Němčina', Rj: 'Ruština', Vv: 'Výtvarná výchova' };
  /* 2. pád pro „písemka z …“ */
  const SUBJ2 = { M: 'matiky', F: 'fyziky', Čj: 'češtiny', D: 'dějepisu', Aj: 'angličtiny', Tv: 'tělocviku', Př: 'přírodopisu', Inf: 'informatiky', Pv: 'pracovní výchovy', Z: 'zeměpisu',
    KAj: 'konverzace v AJ', SČj: 'semináře z češtiny', Dom: 'domácnosti', Prg: 'programování', Vč: 'výtvarných činností', Hv: 'hudebky', Ov: 'občanky', Frj: 'francouzštiny', Nj: 'němčiny', Rj: 'ruštiny', Vv: 'výtvarky' };
  const MOD = { M: 'ma', Čj: 'cz', SČj: 'cz', D: 'dj', Př: 'pr', Aj: 'en', KAj: 'en', Nj: 'de' };
  const COL = { M: '#6a4fb0', F: '#0b7285', Čj: '#2e7d5b', D: '#9a5427', Aj: '#2f5b9a', Tv: '#e8590c', Př: '#5b7f1f', Inf: '#1098ad', Pv: '#795548', Z: '#2b8a3e', KAj: '#2f5b9a', SČj: '#2e7d5b',
    Dom: '#d9480f', Prg: '#0ca678', Vč: '#ae3ec9', Hv: '#c2255c', Ov: '#5c7cfa', Frj: '#364fc7', Nj: '#cc2235', Rj: '#c92a2a', Vv: '#ae3ec9' };
  const PACK = { Tv: 'cvičky a úbor', Vv: 'výtvarné potřeby', Vč: 'výtvarné potřeby', Pv: 'pracovní oblečení', Dom: 'zástěru' };
  /* rozvrh 7.A (ZŠ Dobříš) z fotky. „S|T|M|podmínka“: předmět, učitel, místnost; podmínka vybírá skupinu (w = sudý/lichý týden) */
  const T7A = [
    ['M|HA|7.A', 'F|TZ|F', 'Čj|IŽ|7.A', 'D|IŽ|7.A', '', 'Aj|MH|6.A|aj=1; Aj|MB|4.B|aj=2', 'Tv|NP|Tv|tv=d; Tv|VM|G|tv=c', 'Př|ML|8.B|pr=1; Př|JH|Př|pr=2'],
    ['Aj|MH|7.A|aj=1; Aj|MB|6.C|aj=2', 'M|HA|7.A', 'Inf|VL|Poč|ip=1,w=S; Pv|JR|Díl|ip=2,w=S; Pv|JR|Díl|ip=1,w=L; Inf|VL|Poč|ip=2,w=L', 'Inf|VL|Poč|ip=1,w=S; Pv|JR|Díl|ip=2,w=S; Pv|JR|Díl|ip=1,w=L; Inf|VL|Poč|ip=2,w=L',
      'Z|VM|7.A', 'KAj|AK|6.C|v6=KAj; SČj|LČ|7.C|v6=SČj', 'Dom|LČ|Kuch|v78=Dom,w=S; Prg|SL|Poč|v78=Prg,w=S; Vč|ES|5.C|v78=Vč,w=S', 'Dom|LČ|Kuch|v78=Dom,w=S; Prg|SL|Poč|v78=Prg,w=S; Vč|ES|5.C|v78=Vč,w=S'],
    ['Čj|IŽ|ČJP|st=1; M|HA|7.A|st=2', 'M|HA|7.A|st=1; Čj|IŽ|ČJP|st=2', 'Hv|RJ|Hv', 'Z|VM|7.A', '', 'Ov|PJ|9.C', 'Frj|AŠ|6.A|l=frj; Nj|PV|8.C|l=nja; Nj|LV|6.B|l=njab; Rj|RJ|7.C|l=rj', ''],
    ['Čj|IŽ|7.A', 'M|HA|7.A', 'Tv|NP|G|tv=d; Tv|VM|Tv|tv=c', 'Vv|ES|7.A', 'Vv|ES|7.A', '', '', ''],
    ['Př|JH|Př|pr=1; Př|ML|8.B|pr=2', 'Čj|IŽ|7.A', 'D|IŽ|7.A', 'Aj|MH|7.A|aj=1; Aj|MB|9.A|aj=2', 'F|TZ|7.A', 'Frj|AŠ|7.B|l=frj; Nj|PV|7.C|l=nja; Nj|LV|6.C|l=njab; Rj|RJ|9.A|l=rj', '', '']
  ].map(day => day.map(cell => (cell ? cell.split('; ').map(o => { const [s, t, r, c] = o.split('|'); return { s, t, r, c: c ? Object.fromEntries(c.split(',').map(x => x.split('='))) : {} }; }) : null)));
  const G0 = { aj: '1', pr: '1', st: '1', tv: 'c', l: 'nja', ip: '1', v6: '', v78: '' };
  const GROUPS = [
    ['aj', 'Angličtina', [['1', 'skupina 1 (MH)'], ['2', 'skupina 2 (MB)']]],
    ['pr', 'Přírodopis', [['1', 'skupina 1'], ['2', 'skupina 2']]],
    ['st', 'Středa 1. hodina', [['1', 'čeština (pak matika)'], ['2', 'matika (pak čeština)']]],
    ['tv', 'Tělocvik', [['c', 'chlapci'], ['d', 'dívky']]],
    ['l', 'Druhý jazyk', [['nja', 'Němčina A'], ['njab', 'Němčina AB'], ['frj', 'Francouzština'], ['rj', 'Ruština']]],
    ['ip', 'Informatika / pracovní v.', [['1', 'skupina 1'], ['2', 'skupina 2']]],
    ['v6', 'Úterý 6. hodina', [['', 'nic'], ['KAj', 'konverzace v AJ'], ['SČj', 'seminář z ČJ']]],
    ['v78', 'Úterý 7.–8. (sudé týdny)', [['', 'nic'], ['Dom', 'domácnost'], ['Prg', 'programování'], ['Vč', 'výtvarné činnosti']]]
  ];

  /* ---------- čas a kalendář ---------- */
  let fake = 0;
  const now = () => fake || Date.now();
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromIso = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + n); return x; };
  const mins = hm => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  const hhmm = m => `${Math.floor(m / 60)}:${pad(m % 60)}`;
  const atMin = (d, m) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return new Date(x.getTime() + m * 6e4); };
  const today = () => addDays(new Date(now()), 0);
  const minNow = () => { const d = new Date(now()); return d.getHours() * 60 + d.getMinutes(); };
  function isoWeek(d) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7); }
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
  const FIX = new Set(['1-1', '5-1', '5-8', '7-5', '7-6', '9-28', '10-28', '11-17', '12-24', '12-25', '12-26']);
  /* svátky a hlavní prázdniny (jarní a podzimní se liší podle okresu – na ty je „pozastavit“ v nastavení) */
  function holiday(d) {
    const m = d.getMonth() + 1, day = d.getDate();
    if (FIX.has(m + '-' + day)) return 'svátek';
    if (m === 7 || m === 8) return 'letní prázdniny';
    if ((m === 12 && day >= 23) || (m === 1 && day <= 2)) return 'vánoční prázdniny';
    const df = Math.round((addDays(d, 0) - easter(d.getFullYear())) / 864e5);
    if (df === -3 || df === -2 || df === 1) return 'Velikonoce';
    return '';
  }
  function dayLabel(d) { const n = Math.round((addDays(d, 0) - today()) / 864e5); if (n === 0) return 'dnes'; if (n === 1) return 'zítra'; if (n === 2) return 'pozítří'; return `${['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'][d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}.`; }

  /* ---------- data (vlastní záznamy rodiny) ---------- */
  const cid = (t, x) => 'sk-' + t + '-' + x;
  const all = () => Object.values(S.custom).filter(c => c && !c.deleted && c.lang === 'school');
  const ttOf = pid => { const c = S.custom[cid('tt', pid)]; return c && !c.deleted && S.profiles[pid] && !S.profiles[pid].deleted ? c : null; };
  const kids = () => all().filter(c => c.t === 'tt' && ttOf(c.for)).map(c => S.profiles[c.for]);
  const nameOf = pid => (S.profiles[pid] ? S.profiles[pid].name : '?');
  let dirty = false;
  function put(o) { o.lang = 'school'; o.updatedAt = Date.now(); S.custom[o.id] = o; dirty = true; save(); try { Sync.soon(400); } catch (e) { /* nic */ } return o; }
  function drop(id) { const c = S.custom[id]; if (c && !c.deleted) { c.deleted = true; c.updatedAt = Date.now(); dirty = true; save(); try { Sync.soon(400); } catch (e) { /* nic */ } } }
  const groupsOf = tt => Object.assign({}, G0, (tt && tt.g) || {});
  const parity = (tt, d) => ((isoWeek(d) % 2 === 0) !== !!(tt && tt.flip) ? 'S' : 'L');
  function paused(tt, d) { return !!(tt && tt.pause && iso(d) <= tt.pause); }
  /* hodiny dítěte v daný den podle jeho skupin; [] = není škola */
  function lessonsOn(tt, d) {
    const wd = (d.getDay() + 6) % 7; if (wd > 4 || holiday(d)) return [];
    const g = groupsOf(tt), w = parity(tt, d);
    return T7A[wd].map(cell => (cell ? cell.find(o => Object.entries(o.c).every(([k, v]) => (k === 'w' ? v === w : String(g[k] || '') === v))) || null : null));
  }
  const schoolDay = (tt, d) => lessonsOn(tt, d).some(Boolean);
  function endOf(tt, d) { const ls = lessonsOn(tt, d); let e = null; ls.forEach((l, i) => { if (l) e = mins(HOURS[i][1]); }); return e; }
  const studyAt = (tt, d) => { const e = endOf(tt, d); return e == null ? null : e + BREAK; };
  function nextSchoolDay(tt, d) { for (let i = 1; i < 21; i++) { const x = addDays(d, i); if (schoolDay(tt, x)) return x; } return null; }
  function nextLessonOf(tt, s, d) { for (let i = 1; i < 21; i++) { const x = addDays(d, i); if (lessonsOn(tt, x).some(l => l && l.s === s)) return x; } return addDays(d, 1); }
  const subjOfTT = tt => { const set = new Set(); for (let i = 0; i < 14; i++) lessonsOn(tt, addDays(today(), i)).forEach(l => l && set.add(l.s)); return [...set]; };
  const partners = (tt, child) => (tt.par && tt.par.length ? tt.par : profilesList().filter(p => p.id !== child && /^(bab|děd|ded)/i.test(p.name)).map(p => p.id)).filter(id => S.profiles[id] && !S.profiles[id].deleted);

  /* ---------- upozornění přes server (jen na telefony daného člena) ---------- */
  const FN = 'jx1:famnote';
  const wantsPush = () => lsGet(FN) === '1';
  /* server bez rodinných upozornění (ještě nenasazeno): nic neposílat a tlačítko neukazovat */
  let srv = 'unknown';
  const offErr = e => /nastaven|404/.test(String(e && e.message));
  async function probe() {
    if (srv !== 'unknown' || !Sync.linked || navigator.onLine === false) return;
    try { await Sync.rpc('expres_fam_note_del', { p_code: Sync.code, p_id: 'probe' }); srv = 'ok'; } catch (e) { if (offErr(e)) srv = 'off'; }
    if (srv === 'off' && V.tab === 'skola' && !$('#dlg').firstChild) renderTab();
  }
  async function note(id, to, kind, title, body, when) {
    if (!Sync.linked || !to || navigator.onLine === false || srv === 'off') return false;
    try { return await Sync.rpc('expres_fam_note', { p_code: Sync.code, p_id: String(id).toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 80), p_to: to, p_kind: kind, p_title: title, p_body: body, p_url: './?skola', p_at: new Date(when || now()).toISOString() }); } catch (e) { if (offErr(e)) srv = 'off'; return false; }
  }
  async function unnote(id) { if (!Sync.linked || navigator.onLine === false || srv === 'off') return; try { await Sync.rpc('expres_fam_note_del', { p_code: Sync.code, p_id: String(id).toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 80) }); } catch (e) { /* nic */ } }
  let regFor = '';
  async function registerDev(force) {
    const p = CUR(); if (!p || !Sync.linked || typeof Remind === 'undefined' || srv === 'off' || (typeof Acct !== 'undefined' && Acct.peeking())) return false; /* kdo se na cizí profil jen dívá, tomu dál chodí jeho upozornění */
    const id = Remind.ident(); if (!id || (!wantsPush() && !force)) return false;
    if (!force && regFor === p.id + id.dev + Sync.code) return true;
    try { const ok = await Sync.rpc('expres_fam_dev', { p_dev: id.dev, p_secret: id.secret, p_code: Sync.code, p_pid: p.id }); if (ok) regFor = p.id + id.dev + Sync.code; return !!ok; } catch (e) { return false; }
  }
  async function pushOn() {
    if (!Sync.linked) throw new Error('Nejdřív se přihlaste – Rodina → Přihlášení.');
    await Remind.ensure(); lsSet(FN, '1');
    if (!await registerDev(true)) throw new Error('Upozornění se nepodařilo zapnout. Zkuste to za chvíli.');
  }
  async function pushOff() {
    lsSet(FN, '0'); regFor = '';
    const id = Remind.ident(); if (id && Sync.linked) { try { await Sync.rpc('expres_fam_dev', { p_dev: id.dev, p_secret: id.secret, p_code: Sync.code, p_pid: '' }); } catch (e) { /* nic */ } }
    await Remind.release();
  }
  /* dotaz po škole: na 14 dní dopředu, vždy 2 hodiny po konci vyučování (stejné id = žádné dvojí upozornění) */
  async function scheduleCheckins() {
    if (!Sync.linked || navigator.onLine === false) return;
    await probe(); if (srv !== 'ok') return;
    const key = iso(today()) + ':' + kids().map(k => k.id + JSON.stringify(ttOf(k.id).g || {}) + (ttOf(k.id).pause || '') + (ttOf(k.id).flip ? 1 : 0)).join('|');
    if (lsGet('jx1:skci') === key) return;
    let ok = true;
    for (const k of kids()) {
      const tt = ttOf(k.id);
      for (let i = 0; i < 14; i++) {
        const d = addDays(today(), i), sa = studyAt(tt, d), id = 'ci-' + k.id + '-' + iso(d);
        if (sa == null || paused(tt, d) || ciOf(k.id, d).done) { if (i < 3) await unnote(id); continue; }
        const when = atMin(d, sa); if (when.getTime() < now() - 6e4) continue;
        if (!await note(id, k.id, 'ci', `📚 ${sklon(k.name, 5)}, pauza skončila`, 'Máš na zítra úkol, písemku nebo zkoušení? Klepni a odpověz – pak máš zase volno.', when)) ok = false;
      }
    }
    if (ok) lsSet('jx1:skci', key);
  }

  /* ---------- záznamy: odpověď po škole, úkoly, písemky, učení ---------- */
  function ciOf(pid, d) { const c = S.custom[cid('ci', pid + '-' + iso(d))]; const o = c && !c.deleted ? c : { hw: '', ts: '' }; return Object.assign({ done: !!(o.hw && o.ts) }, o); }
  function setCi(pid, d, f) { const id = cid('ci', pid + '-' + iso(d)), o = Object.assign({ id, t: 'ci', for: pid, d: iso(d), hw: '', ts: '' }, S.custom[id] && !S.custom[id].deleted ? S.custom[id] : {}, f, { at: now() }); put(o); if (o.hw && o.ts) unnote('ci-' + pid + '-' + iso(d)); }
  const hwList = pid => all().filter(c => c.t === 'hw' && c.for === pid && !c.done).sort((a, b) => (a.d < b.d ? -1 : 1));
  const tsList = pid => all().filter(c => c.t === 'ts' && c.for === pid && !c.done && c.d >= iso(today())).sort((a, b) => (a.d < b.d ? -1 : 1));
  const plList = pid => all().filter(c => c.t === 'pl' && c.for === pid && c.st !== 'x' && c.at + c.dur * 6e4 > now()).sort((a, b) => a.at - b.at);
  function topicTitle(s, top) { if (top === 'pozn') return 'Poznávačka ptáků'; const m = MOD[s], M = m && MODS[m]; return M && M.TOP && M.TOP[top] ? M.TOP[top].t : ''; }
  function nowTopic(pid, s) { const m = MOD[s]; if (!m || !MODS[m]) return null; const g = S.progress[pid + '_' + m]; const M = MODS[m]; return g && g.now && M.TOP && M.TOP[g.now.id] ? { id: g.now.id, t: M.TOP[g.now.id].t } : null; }
  function addHw(pid, s, note2, due) { return put({ id: cid('hw', uid()), t: 'hw', for: pid, s, note: String(note2 || '').slice(0, 200), d: iso(due), done: 0, by: (CUR() || {}).id || '', at: now() }); }
  function addTest(pid, s, k, top, note2, d, pn) {
    const o = put(Object.assign({ id: cid('ts', uid()), t: 'ts', for: pid, s, k, top: top || '', note: String(note2 || '').slice(0, 200), d: iso(d), done: 0, by: (CUR() || {}).id || '', at: now() }, pn && String(pn).trim() ? { pn: String(pn).slice(0, 6000) } : {}));
    const tt = ttOf(pid), what = (k === 'zk' ? 'zkoušení' : 'písemka') + ' z ' + (SUBJ2[s] || s), t = topicTitle(s, top) || o.note;
    for (const pp of partners(tt, pid)) note('ts-' + o.id.slice(3) + '-' + pp, pp, 'test', `📝 ${nameOf(pid)}: ${dayLabel(d)} ${what}`, `${t ? t + '. ' : ''}Domluvíte si učení? (nejvýš ${MAXL} minut)`);
    return o;
  }
  function planText(o) { const d = new Date(o.at); return `${dayLabel(d)} v ${hhmm(d.getHours() * 60 + d.getMinutes())}, ${o.dur} min`; }
  const planTopic = o => [o.s ? SUBJ[o.s] || o.s : '', topicTitle(o.s, o.top), o.note].filter(Boolean).join(' – ').trim();
  const dot = t => (/[.!?]$/.test(t) ? '' : '.');
  /* návrh učení: navrhovatel ho rovnou přijímá, druhý potvrdí; každá změna vynuluje potvrzení */
  function proposePlan(o) {
    const me = CUR(); if (!me) return null;
    const was = o.id ? S.custom[o.id] : null;
    const pl = put(Object.assign({}, was || {}, o, { id: o.id || cid('pl', uid()), t: 'pl', by: me.id, ok: { [me.id]: 1 }, st: 'nav', n: ((was && was.n) || 0) + 1 }));
    const other = pl.by === pl.for ? pl.with : pl.for;
    if (was && was.at !== pl.at) for (const x of [pl.for, pl.with]) unnote(`pr-${pl.id.slice(3)}-${was.at}-${x}`);
    const tp = planTopic(pl);
    note(`pl-${pl.id.slice(3)}-${pl.n}`, other, 'plan', `📅 ${me.name} ${was ? 'navrhuje jiný čas' : 'navrhuje učení'}`, `${planText(pl)}${tp ? ' – ' + tp + dot(tp) : '.'} Potvrdíš?`);
    return pl;
  }
  function acceptPlan(id) {
    const pl = S.custom[id], me = CUR(); if (!pl || !me) return;
    pl.ok = Object.assign({}, pl.ok, { [me.id]: 1 });
    const both = pl.ok[pl.for] && pl.ok[pl.with];
    put(Object.assign(pl, { st: both ? 'ok' : 'nav' }));
    if (both) {
      note(`pa-${pl.id.slice(3)}-${pl.n}`, pl.by, 'plan', '✅ Učení je domluvené', `${planText(pl)}${planTopic(pl) ? ' – ' + planTopic(pl) : ''}`);
      const rem = pl.at - 10 * 6e4;
      if (rem > now()) for (const x of [pl.for, pl.with]) note(`pr-${pl.id.slice(3)}-${pl.at}-${x}`, x, 'plan', '⏰ Za 10 minut učení', `${sSe(nameOf(x === pl.for ? pl.with : pl.for))}: ${planTopic(pl) || 'opakování'} (${pl.dur} min)`, rem);
    }
  }
  function cancelPlan(id) {
    const pl = S.custom[id], me = CUR(); if (!pl || !me) return;
    put(Object.assign(pl, { st: 'x' }));
    for (const x of [pl.for, pl.with]) unnote(`pr-${pl.id.slice(3)}-${pl.at}-${x}`);
    const other = me.id === pl.for ? pl.with : pl.for;
    note(`px-${pl.id.slice(3)}-${pl.n}`, other, 'plan', '❌ Učení je zrušené', `${me.name} zrušil(a): ${planText(pl)}`);
  }

  /* ---------- vykreslení ---------- */
  const chip = s => `<span class="skc" style="--k:${COL[s] || '#6b7280'}">${esc(s)}</span>`;
  function childFor(p) {
    const ks = kids(); if (!ks.length) return null;
    if (V.skKid && ttOf(V.skKid)) return S.profiles[V.skKid];
    return ks.find(k => k.id === p.id) || ks[0];
  }
  function statusHTML(tt, kid, isKid) {
    const d = today(), ls = lessonsOn(tt, d), m = minNow(), e = endOf(tt, d), sa = e == null ? null : e + BREAK;
    if (paused(tt, d)) return `<p class="skst">${ic('bolt')} Škola je pozastavená (prázdniny) do ${esc(fromIso(tt.pause).toLocaleDateString('cs-CZ'))}.</p>`;
    if (e == null) { const h = holiday(d), nx = nextSchoolDay(tt, d); return `<p class="skst">${h ? 'Dnes jsou ' + esc(h) + '.' : 'Dnes není škola.'}${nx ? ` Další škola: ${esc(dayLabel(nx))}.` : ''}</p>`; }
    const first = ls.findIndex(Boolean), st = mins(HOURS[first][0]);
    if (m < st) return `<p class="skst">Škola začíná v ${HOURS[first][0]} (${ls[first].s}). Konec ve ${hhmm(e)}.</p>`;
    if (m < e) { const i = HOURS.findIndex(([a, b]) => m >= mins(a) && m < mins(b)); const l = i >= 0 ? ls[i] : null; return `<p class="skst">${l ? `Teď: ${i + 1}. hodina – <b>${esc(SUBJ[l.s] || l.s)}</b> (do ${HOURS[i][1]})` : 'Teď je přestávka.'} Konec školy ve ${hhmm(e)}.</p>`; }
    if (m < sa) return `<p class="skst ok">😎 ${isKid ? 'Pauza' : `${esc(kid.name)} má pauzu`} do ${hhmm(sa)}. Pak úkoly a příprava na zítra (učení nejvýš ${MAXL} min) a zase volno.</p>`;
    return `<p class="skst">Pauza skončila v ${hhmm(sa)} – teď je čas na úkoly a přípravu na zítra. Potom volno.</p>`;
  }
  function ciHTML(tt, kid, isKid) {
    const d = today(), e = endOf(tt, d), m = minNow();
    if (e == null || paused(tt, d) || m < e) return '';
    const ci = ciOf(kid.id, d), sa = e + BREAK, early = m < sa;
    if (!isKid) {
      if (!ci.hw && !ci.ts) return `<div class="notice skci"><span class="skico">💬</span><div class="grow"><b>${esc(kid.name)} ${early ? 'má teď pauzu' : 'zatím neodpověděl(a)'}</b><p class="small mut">${early ? `Ve ${hhmm(sa)} se ho aplikace zeptá na úkoly a písemky.` : 'Na úkoly a písemky na zítra.'}</p></div></div>`;
      return '';
    }
    if (ci.done) return '';
    const nx = nextSchoolDay(tt, d), nxl = nx ? dayLabel(nx) : 'zítra';
    return `<div class="card skci me"><h3>${early ? '😎 Pauza – ale jestli chceš, odpověz už teď' : '📚 Pauza skončila'}</h3>
      ${ci.hw ? '' : `<p class="skq">Máš domácí úkol?</p><div class="row wrap"><button class="btn sm ghost" data-act="skHw" data-v="no">Nemám</button><button class="btn sm" data-act="skHw" data-v="yes">${ic('plus')} Mám úkol</button></div>`}
      ${ci.ts ? '' : `<p class="skq">Píšete ${esc(nxl)} písemku, nebo tě budou zkoušet?</p><div class="row wrap"><button class="btn sm ghost" data-act="skTs" data-v="no">Nic</button><button class="btn sm" data-act="skTs" data-v="pis">Písemka</button><button class="btn sm" data-act="skTs" data-v="zk">Zkoušení</button></div>`}
    </div>`;
  }
  function listHTML(tt, kid, isKid) {
    const hw = hwList(kid.id), ts = tsList(kid.id);
    if (!hw.length && !ts.length) return '';
    const row = (c, kind) => {
      const d = fromIso(c.d), late = c.d < iso(today()), t = kind === 'ts' ? topicTitle(c.s, c.top) : '';
      return `<div class="skrow${late ? ' late' : ''}">${chip(c.s)}<div class="grow"><b>${kind === 'ts' ? (c.k === 'zk' ? 'Zkoušení' : 'Písemka') + ' z ' + esc(SUBJ2[c.s] || c.s) : 'Úkol – ' + esc(SUBJ[c.s] || c.s)}</b><span class="small mut">${esc(dayLabel(d))}${t ? ' · ' + esc(t) : ''}${c.note ? ' · ' + esc(c.note) : ''}</span></div>
        <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">${kind === 'ts' ? `${canLearn(c) ? `<button class="btn sm" data-act="skLearn" data-id="${esc(c.id)}">📖 Naučit se</button>` : ''}<button class="btn sm${canLearn(c) ? ' ghost' : ''}" data-act="skQuiz" data-id="${esc(c.id)}">${ic('spark')} Přezkoušet</button><button class="btn sm ghost" data-act="skPlan" data-id="${esc(c.id)}">${ic('people')} Učení</button>` : `<button class="btn sm ghost" data-act="skHelp" data-id="${esc(c.id)}">${ic('spark')} Pomoct</button>`}<button class="icon-btn" data-act="skDone" data-id="${esc(c.id)}" aria-label="Hotovo">${ic('check')}</button></div></div>`;
    };
    return `<section class="sec"><h2>Úkoly a písemky</h2><div class="sklist">${ts.map(c => row(c, 'ts')).join('')}${hw.map(c => row(c, 'hw')).join('')}</div>${isKid ? '' : `<p class="small mut" style="margin-top:6px">„Přezkoušet“ pošle procvičování přímo do telefonu – ${esc(kid.name)} dostane upozornění.</p>`}</section>`;
  }
  /* poslední téma hodiny z Bakalářů pro předmět (co se naposledy probíralo) */
  function lastTheme(D, s) {
    if (!D || !D.tt) return ''; const t0 = iso(today()); let out = '';
    D.tt.days.filter(x => x.d <= t0).forEach(x => x.l.forEach(l => { if (l.th && appS(l.s, l.sn) === s) out = l.th; }));
    return out;
  }
  function prepMini(tt, kid, D) {
    const d = today(), nx = (endOf(tt, d) != null && minNow() < endOf(tt, d)) ? d : nextSchoolDay(tt, d); if (!nx) return '';
    const subs = [...new Set(lessonsOn(tt, nx).filter(Boolean).map(l => l.s))], pack = [...new Set(subs.filter(s => PACK[s]).map(s => PACK[s]))];
    const bd = D && D.tt ? D.tt.days.find(x => x.d === iso(nx)) : null, ch = bd ? bd.l.filter(l => l.ch) : [], pk = bd ? bd.l.filter(l => l.pk) : [];
    return `<section class="sec"><div class="row"><h2 class="grow">Na ${esc(dayLabel(nx))}</h2><button class="pill" data-act="skTab" data-v="rozvrh">${ic('book')} Rozvrh</button></div><div class="skday">${subs.map(chip).join('')}</div>
      ${pk.map(l => `<p class="small" style="margin-top:6px">📝 <b>Písemka – ${esc(l.sn || l.s)}${l.pk !== 'písemka' ? ':' : ''}</b> ${l.pk !== 'písemka' ? esc(l.pk) : ''}</p>`).join('')}
      ${ch.map(l => `<p class="small" style="margin-top:6px">🔁 <b>${esc(l.h)}. hodina${l.sn || l.s ? ' – ' + esc(l.sn || l.s) : ''}:</b> ${esc(l.chd || l.ch)}</p>`).join('')}
      ${pack.length ? `<p class="small mut" style="margin-top:6px">S sebou: ${esc(pack.join(', '))}.</p>` : ''}</section>`;
  }
  function prepHTML(tt, kid, D) {
    const d = today(), nx = (endOf(tt, d) != null && minNow() < endOf(tt, d)) ? d : nextSchoolDay(tt, d); if (!nx) return '';
    const subs = [...new Set(lessonsOn(tt, nx).filter(Boolean).map(l => l.s))];
    const learn = subs.filter(s => MOD[s] && MODS[MOD[s]]), pack = [...new Set(subs.filter(s => PACK[s]).map(s => PACK[s]))];
    const bd = D && D.tt ? D.tt.days.find(x => x.d === iso(nx)) : null, ch = bd ? bd.l.filter(l => l.ch) : [], pk = bd ? bd.l.filter(l => l.pk) : [];
    return `<section class="sec"><h2>Na ${esc(dayLabel(nx))}</h2><div class="skday">${subs.map(chip).join('')}</div>
      ${pk.length ? `<ul class="sklst plain">${pk.map(l => `<li><span class="ske">📝</span><div class="grow"><b>Písemka – ${esc(l.sn || l.s)}</b><span class="small mut">${l.pk !== 'písemka' ? esc(l.pk) + ' · ' : ''}${esc(l.h)}. hodina · plánovaná v Bakalářích</span></div></li>`).join('')}</ul>` : ''}
      ${ch.length ? `<ul class="sklst plain">${ch.map(l => `<li class="chg"><span class="ske">🔁</span><div class="grow"><b>${esc(l.h)}. hodina${l.sn || l.s ? ' – ' + esc(l.sn || l.s) : ''}</b><span class="small mut">${esc(l.chd || l.ch)}</span></div></li>`).join('')}</ul>` : ''}
      ${learn.length ? `<div class="skprep">${learn.map(s => { const t = nowTopic(kid.id, s), th = lastTheme(D, s); return `<button class="skpb" data-act="skPrep" data-s="${esc(s)}"><span class="grow"><b>${esc(SUBJ[s])}</b><span class="small mut">${t ? 'Teď ve škole: ' + esc(t.t) : th ? 'Naposledy: ' + esc(th) : 'Krátké opakování'}</span></span>${ic('next')}</button>`; }).join('')}</div>` : ''}
      ${pack.length ? `<p class="small mut" style="margin-top:8px">Nezapomeň: ${esc(pack.join(', '))}.</p>` : ''}</section>`;
  }
  /* pro denní rozvrh (Úkoly): co do tašky na příští školní den a domluvené učení v daný den */
  function bagFor(pid) {
    const tt = ttOf(pid), kid = S.profiles[pid]; if (!tt || !kid) return null;
    const nx = nextSchoolDay(tt, today()); if (!nx) return null;
    const subs = [...new Set(lessonsOn(tt, nx).filter(Boolean).map(l => l.s))], D = bkOf(kid);
    const bd = D && D.tt ? D.tt.days.find(x => x.d === iso(nx)) : null;
    return { d: iso(nx), label: dayLabel(nx), subs: subs.map(s => SUBJ[s] || s), pack: [...new Set(subs.filter(s => PACK[s]).map(s => PACK[s]))],
      tests: bd ? bd.l.filter(l => l.pk).map(l => l.sn || l.s) : [], ch: bd ? bd.l.filter(l => l.ch).length : 0 };
  }
  const plansOn = (pid, day) => all().filter(c => c.t === 'pl' && c.for === pid && c.st !== 'x' && iso(new Date(c.at)) === day).sort((a, b) => a.at - b.at)
    .map(c => ({ at: c.at, dur: c.dur, with: c.with, ok: c.st === 'ok', s: c.s ? SUBJ[c.s] || c.s : '' }));
  function plansHTML(tt, kid, p) {
    const pls = plList(kid.id), ps = partners(tt, kid.id), mine = p.id === kid.id || ps.includes(p.id);
    const row = o => {
      const other = o.by === o.for ? o.with : o.for, waitMe = o.st === 'nav' && !o.ok[p.id] && (p.id === o.for || p.id === o.with), d = new Date(o.at), live = now() >= o.at - 5 * 6e4 && now() < o.at + o.dur * 6e4 && o.st === 'ok';
      return `<div class="skrow plan s-${o.st}">${avatar(S.profiles[o.with] || { name: '?', color: '#888' })}<div class="grow"><b>${esc(dayLabel(d))} ${hhmm(d.getHours() * 60 + d.getMinutes())} · ${o.dur} min</b><span class="small mut">${esc(nameOf(o.for))} a ${esc(nameOf(o.with))}${planTopic(o) ? ' · ' + esc(planTopic(o)) : ''}</span>
        <span class="skbadge s-${o.st}">${o.st === 'ok' ? '✓ Domluveno oběma' : waitMe ? 'Čeká na tvé potvrzení' : `Čeká na: ${esc(nameOf(other))}`}</span></div>
        <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">${live && p.id === o.for && o.s ? `<button class="btn sm" data-act="skGoPl" data-id="${esc(o.id)}">${ic('next')} Začít</button>` : ''}${live && p.id === o.with && typeof Live !== 'undefined' ? `<button class="btn sm" data-act="skWatch" data-id="${esc(o.id)}">${ic('eye')} Sledovat</button>` : ''}${waitMe ? `<button class="btn sm" data-act="skOk" data-id="${esc(o.id)}">${ic('check')} Potvrdit</button>` : ''}${p.id === o.for || p.id === o.with ? `<button class="btn sm ghost" data-act="skPlanEd" data-id="${esc(o.id)}">Jiný čas</button><button class="icon-btn" data-act="skCancel" data-id="${esc(o.id)}" aria-label="Zrušit učení">${ic('x')}</button>` : ''}</div></div>`;
    };
    return `<section class="sec"><div class="row"><h2 class="grow">${ps.length === 1 ? 'Učení – ' + esc(nameOf(ps[0])) : 'Společné učení'}</h2>${mine && ps.length ? `<button class="btn sm" data-act="skPlan">${ic('plus')} Naplánovat</button>` : ''}</div>
      ${pls.length ? `<div class="sklist">${pls.map(row).join('')}</div>` : `<p class="small mut">${ps.length ? `Zatím nic domluveno. Čas navrhne jeden, druhý ho potvrdí – učení trvá nejvýš ${MAXL} minut.` : `Kdo se ${esc(sSe(kid.name))} učí? Nastavte to v ${ic('cog')}.`}</p>`}</section>`;
  }
  function gridHTML(tt, D) {
    const d0 = today(), wd = (d0.getDay() + 6) % 7, mon = addDays(d0, -Math.min(wd, 6) + (wd > 4 ? 7 : 0));
    const m = minNow(), w = parity(tt, mon);
    const bk = (d, j) => { if (!D || !D.tt) return null; const x = D.tt.days.find(y => y.d === iso(d)); return x ? x.l.find(l => String(l.h) === String(j + 1)) || null : null; };
    return `<section class="sec"><div class="row"><h2 class="grow">Rozvrh</h2><span class="small mut">${w === 'S' ? 'sudý' : 'lichý'} týden</span></div><div class="sktt" role="table">
      <div class="r h" role="row"><span></span>${HOURS.map((h, i) => `<span role="columnheader">${i + 1}<small>${h[0]}</small></span>`).join('')}</div>
      ${DAYS.map((dn, i) => { const d = addDays(mon, i), ls = lessonsOn(tt, d), td = iso(d) === iso(d0); return `<div class="r${td ? ' td' : ''}" role="row"><span class="dn">${dn}</span>${HOURS.map((h, j) => { const l = ls[j]; const cur = td && l && m >= mins(h[0]) && m < mins(h[1]); const b = bk(d, j); return l ? `<button class="c${cur ? ' cur' : ''}${b && b.ch ? ' chg' : ''}${b && b.pk ? ' pk' : ''}" style="--k:${COL[l.s] || '#6b7280'}" data-act="skCell" data-s="${esc(l.s)}" data-t="${esc(l.t)}" data-r="${esc(l.r)}" data-h="${j}" data-ch="${esc(b && b.ch ? b.chd || b.ch : '')}" data-th="${esc(b && b.th ? b.th : '')}" data-pk="${esc(b && b.pk ? b.pk : '')}" aria-label="${esc(SUBJ[l.s] || l.s)}, ${h[0]}${b && b.ch ? ', změna: ' + esc(b.chd || b.ch) : ''}${b && b.pk ? ', písemka' : ''}">${esc(l.s)}</button>` : b && b.ch ? `<span class="c e chg" title="${esc(b.chd || b.ch)}">+</span>` : '<span class="c e"></span>'; }).join('')}</div>`; }).join('')}
    </div></section>`;
  }
  function setupHTML(p) {
    const cand = profilesList().filter(x => x.age !== 'adult');
    return `<h1>Škola</h1><section class="card sec"><h2>${ic('book')} Rozvrh a příprava do školy</h2>
      <p class="small mut" style="margin-top:6px">Přehled hodin na každý den, po škole otázka na úkoly a písemky (vždy až po 2 hodinách pauzy), příprava na zítra a společné plánování učení s babičkou. Rozvrh 7.A ze ZŠ Dobříš je připravený.</p>
      ${cand.length ? `<div class="row wrap" style="margin-top:12px">${cand.map(x => `<button class="btn" data-act="skNew" data-id="${esc(x.id)}">${ic('plus')} Rozvrh 7.A pro: ${esc(x.name)}</button>`).join('')}</div>` : `<p class="small" style="margin-top:10px">Nejdřív přidejte dítě. Pak tu bude jeho rozvrh, přehled a po připojení Bakalářů i známky.</p><div class="row wrap" style="margin-top:10px"><button class="btn" data-act="addKid">${ic('plus')} Přidat dítě</button></div>`}</section>`;
  }

  /* ---------- přehled pro Maxe, rodiče i babičku: Bakaláři + čas učení + rozvrh ---------- */
  const fold = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');
  const BKN = [['matem', 'M'], ['cesk', 'Čj'], ['angl', 'Aj'], ['nemec', 'Nj'], ['prirod', 'Př'], ['dejep', 'D'], ['zemep', 'Z'], ['fyzik', 'F'], ['chem', 'Ch'], ['inform', 'Inf'], ['telesn', 'Tv'], ['telocv', 'Tv'], ['hudeb', 'Hv'], ['vytvar', 'Vv'], ['obcan', 'Ov'], ['franc', 'Frj'], ['rus', 'Rj'], ['pracov', 'Pv']];
  function appS(a, n) { const fa = fold(a), k = Object.keys(SUBJ).find(x => fold(x) === fa); if (k) return k; const fn = fold(n), m = BKN.find(([q]) => fn.startsWith(q)); return m ? m[1] : (String(a || n || '?').trim()); }
  const markNum = t => { const m = /^([1-5])\s*([+-])?$/.exec(String(t || '').trim()); return m ? Number(m[1]) + (m[2] === '-' ? 0.5 : 0) : null; };
  const avgNum = t => { const v = parseFloat(String(t || '').replace(',', '.')); return Number.isFinite(v) && v > 0 ? v : null; };
  const gcls = v => (v == null ? 'g0' : v < 1.75 ? 'g1' : v < 2.5 ? 'g2' : v < 3.25 ? 'g3' : v < 4 ? 'g4' : 'g5');
  const fmtAvg = v => (v == null ? '–' : v.toFixed(2).replace('.', ','));
  const ORD = ['Čj', 'M', 'Aj', 'Nj', 'Frj', 'Rj', 'Př', 'D', 'Z', 'F', 'Ch', 'Inf', 'Ov', 'Hv', 'Vv', 'Tv', 'Pv'];
  const ordOf = k => { const i = ORD.indexOf(k); return i < 0 ? 99 : i; };
  const bkOf = kid => (typeof Baka !== 'undefined' && Baka.on && Baka.st.kid === kid.id ? Baka.data : null);
  const ago = n => iso(addDays(today(), -n));
  const dshort = t => { const d = fromIso(String(t).slice(0, 10)), n = Math.round((addDays(d, 0) - today()) / 864e5); return n === 0 ? 'dnes' : n === -1 ? 'včera' : n === 1 ? 'zítra' : `${d.getDate()}. ${d.getMonth() + 1}.`; };
  const ktime = t => { const d = new Date(t); return Number.isNaN(d.getTime()) ? '' : hhmm(d.getHours() * 60 + d.getMinutes()); };
  /* N, A, ? místo známky: zatím bez známky (? = teprve se opravuje) */
  const SPEC = { '?': 'čeká na známku', N: 'zatím bez známky', A: 'zatím bez známky' };
  /* „nová“ známka podle dne zápisu (učitel občas zadá datum dopředu), „?“ se nepočítá */
  const edOf = m => (/^\d{4}-\d{2}-\d{2}/.test(m.ed || '') ? m.ed.slice(0, 10) : m.d);
  const recent = (D, n) => ((D && D.marks) || []).filter(m => m.t && m.t !== '?' && edOf(m) >= ago(n));
  /* tučný rámeček od váhy: škola s vahami 1–10 od 7, jinak od 3 */
  let HV = 3;
  const hvOf = D => (Math.max(0, ...((D && D.marks) || []).map(m => m.w || 0)) > 5 ? 7 : 3);
  const tnOf = m => (/^známka v\.?\s*\d+$/i.test(m.tn || '') ? '' : m.tn || '');
  const finOf = D => { const t = (D && D.fin) || []; return t.length ? t[t.length - 1] : null; };
  const finLbl = F => `${F.gr ? F.gr + '. třída' : F.g}${F.s ? (/^\d$/.test(F.s) ? `, ${F.s}. pololetí` : `, ${F.s} pololetí`) : ''}`;
  const finAvg = F => { if (!F) return null; if (F.avg != null) return F.avg; const v = Object.values(F.m).map(markNum).filter(x => x != null); return v.length ? v.reduce((a, x) => a + x, 0) / v.length : null; };
  const keyFor = (o, x) => { const ks = Object.keys(o || {}); return ks.find(n => fold(n) === fold(x.n)) || ks.find(n => appS('', n) === x.app) || ''; };
  function subjStats(D) {
    const by = {}, F = finOf(D);
    const mk = (k, x) => (by[k] = by[k] || { id: k, a: x.a || k, n: x.n || x.a || k, app: appS(x.a, x.n), avgT: x.avg || '', avg: avgNum(x.avg), note: x.note || '', marks: [] });
    Object.entries(D.subj || {}).forEach(([k, x]) => mk(k, x));
    (D.marks || []).forEach(m => mk(m.s, (D.subj || {})[m.s] || { a: m.s }).marks.push(m));
    /* škola průměr neposílá: vážený průměr ze známek a jejich vah (N, A, ? a body se nepočítají) */
    Object.values(by).forEach(x => {
      if (x.avg != null) return;
      let sw = 0, sm = 0;
      x.marks.forEach(m => { const v = m.isP ? null : markNum(m.t), w = typeof m.w === 'number' && m.w > 0 ? m.w : 1; if (v != null) { sw += w; sm += v * w; } });
      if (sw) { x.avg = sm / sw; x.avgT = fmtAvg(x.avg); x.calc = true; }
    });
    return Object.values(by).filter(x => x.marks.length || x.avg != null).map(x => { const fk = F ? keyFor(F.m, x) : '', tk = keyFor(D.tch, x); x.fin = fk ? F.m[fk] : ''; x.tch = tk ? D.tch[tk] : ''; return x; })
      .sort((a, b) => ordOf(a.app) - ordOf(b.app) || a.n.localeCompare(b.n, 'cs'));
  }
  /* plánované písemky z Bakalářů: z rozvrhu (plánovaná klasifikace) a „?“ s datem dopředu */
  function bkTests(D) {
    if (!D) return [];
    const t0 = iso(today()), out = [], seen = new Set();
    const push = (d, s, sn, cap) => { const k = d + '|' + s; if (seen.has(k)) return; seen.add(k); out.push({ d, s, sn, cap }); };
    ((D.tt && D.tt.days) || []).forEach(x => { if (x.d >= t0) x.l.forEach(l => { if (l.pk) push(x.d, appS(l.s, l.sn), l.sn || l.s, l.pk === 'písemka' ? '' : l.pk); }); });
    (D.marks || []).forEach(m => { if (m.t === '?' && m.d >= t0) { const x = (D.subj || {})[m.s] || {}; push(m.d, appS(x.a, x.n), x.n || m.s, m.cap); } });
    return out.sort((a, b) => a.d.localeCompare(b.d));
  }
  /* všechny písemky: zapsané v aplikaci + z Bakalářů, bez dvojic */
  function allTests(kid, D) {
    const own = tsList(kid.id).map(c => ({ d: c.d, s: c.s, own: c })), have = new Set(own.map(o => o.d + '|' + o.s));
    return own.concat(bkTests(D).filter(b => !have.has(b.d + '|' + b.s)).map(b => ({ d: b.d, s: b.s, bk: b }))).sort((a, b) => a.d.localeCompare(b.d));
  }
  /* procvičení k písemce z Bakalářů (poznávačka ptáků → poznávačka) */
  const bkAct = b => {
    const f = fold(b.cap);
    if (b.s === 'Př' && /pozn/.test(f) && /pta[ck]/.test(f) && typeof Pz !== 'undefined') return 'data-act="skPractice" data-s="Př" data-top="pozn"';
    const M = MODS[MOD[b.s]], top = M && M.findTopics && b.cap ? (M.findTopics(b.cap) || [])[0] : '';
    return M ? `data-act="skPractice" data-s="${esc(b.s)}" data-top="${esc(top || '')}"` : '';
  };
  const MK = [[/pochv/i, '🌟', 'Pochvala'], [/pozn|dutk|napom/i, '⚠️', 'Poznámka'], [/hodn/i, '📊', 'Hodnocení'], [/omluv/i, '🩹', 'Omluvenka']];
  const msgK = m => MK.find(([r]) => r.test(m.ty || '')) || null;
  const msgIco = m => { const k = msgK(m); return k ? k[1] : m.read ? '✉️' : '📩'; };
  const msgSub = m => [msgK(m) ? msgK(m)[2] : '', m.from, dshort(m.d)].filter(Boolean).join(' · ');
  const linkify = h => h.replace(/https?:\/\/[^\s<]+/g, u => { const t = u.replace(/[).,;:!?]+$/, ''); return `<a href="${t}" target="_blank" rel="noopener noreferrer">${t}</a>${u.slice(t.length)}`; });
  function overall(D) { const st = subjStats(D).filter(x => x.avg != null); return st.length ? st.reduce((a, x) => a + x.avg, 0) / st.length : null; }
  /* trend: vážený průměr posledních 30 dní proti dřívějším známkám */
  function trend(D) {
    const w = (arr) => { let a = 0, b = 0; arr.forEach(m => { const v = markNum(m.t); if (v != null) { const k = m.w || 1; a += v * k; b += k; } }); return b ? a / b : null; };
    const cut = ago(30), t0 = iso(today()), md = m => (m.d > t0 ? t0 : m.d), nw = w((D.marks || []).filter(m => md(m) >= cut)), old = w((D.marks || []).filter(m => md(m) < cut));
    if (nw == null || old == null) return null;
    const df = nw - old; return Math.abs(df) < 0.25 ? 0 : df < 0 ? 1 : -1;
  }
  const mkChip = m => { const sp = SPEC[m.t] || ''; return `<span class="mk ${gcls(markNum(m.t))}${sp ? ' sp' : ''}${(m.w || 0) >= HV ? ' hv' : ''}" title="${esc([sp, m.cap, tnOf(m), m.w != null ? 'váha ' + m.w : '', dshort(m.d)].filter(Boolean).join(' · '))}">${esc(m.isP && m.pts ? m.pts : m.t)}</span>`; };
  const schip = k => `<span class="skc" style="--k:${COL[k] || '#6b7280'}">${esc(k)}</span>`;
  const kt = (emo, label, val, sub, act, v, cls, id) => `<button class="kpi${cls ? ' ' + cls : ''}" data-act="${act}" data-v="${v || ''}"${id ? ` data-id="${esc(id)}"` : ''}><span class="kl"><span aria-hidden="true">${emo}</span> ${esc(label)}</span><b class="kv">${esc(val)}</b><span class="ks">${esc(sub)}</span></button>`;
  const tabsHTML = cur => `<div class="seg sktabs" role="tablist">${[['prehled', 'Přehled'], ['znamky', 'Známky'], ['uceni', 'Učení'], ['rozvrh', 'Rozvrh']].map(([k, t]) => `<button role="tab" data-act="skTab" data-v="${k}" aria-pressed="${k === cur}">${t}</button>`).join('')}</div>`;
  const bkHw = D => (D && D.hw || []).filter(h => !h.done && (h.e || h.a) >= iso(today()));
  /* hid = id dítěte, když se čísla ukazují na Domů: každé pak vede rovnou do jeho Školy (skGo) */
  function kpisHTML(p, kid, tt, D, hid) {
    const sm = typeof Tm !== 'undefined' ? Tm.summary(kid.id) : null, out = [];
    const k = (emo, label, val, sub, act, v, cls) => (hid ? kt(emo, label, val, sub, 'skGo', act === 'bkConnect' ? 'znamky' : v, cls, hid) : kt(emo, label, val, sub, act, v, cls));
    if (hid && typeof Acct !== 'undefined' && !Acct.can('znamky')) out.push(k('🔥', 'Učení v řadě', sm ? `${sm.streak} ${plural(sm.streak, 'den', 'dny', 'dní')}` : '–', 'aspoň 2 minuty denně', 'skTab', 'uceni'));
    else if (D) {
      const ov = overall(D), nw = recent(D, 7), tr = trend(D), fa = finAvg(finOf(D));
      out.push(k('🎓', 'Průměr známek', fmtAvg(ov), nw.length ? `${nw.length} ${plural(nw.length, 'nová známka', 'nové známky', 'nových známek')} za týden` : tr === 1 ? 'zlepšuje se ↑' : tr === -1 ? 'poslední dobou horší ↓' : fa != null ? `na vysvědčení ${fmtAvg(fa)}` : 'za pololetí', 'skTab', 'znamky', gcls(ov)));
    } else out.push(k('🎓', 'Známky', 'Bakaláři', Sync.linked ? 'Připojit – známky uvidíte hned' : 'Nejdřív se přihlaste', 'bkConnect', '', 'g0'));
    out.push(k('⏱️', 'Učení tento týden', sm ? Tm.fmt(sm.wsec) : '0 min', sm ? `${sm.wdays} ${plural(sm.wdays, 'den', 'dny', 'dní')} z ${sm.wdOf} · dnes ${Tm.fmt(sm.today)}` : '', 'skTab', 'uceni'));
    const hw = hwList(kid.id).length + bkHw(D).length, nxh = bkHw(D).concat(hwList(kid.id).map(c => ({ e: c.d, s: c.s }))).sort((a, b) => String(a.e).localeCompare(String(b.e)))[0];
    out.push(k('📒', 'Úkoly', String(hw), hw ? `nejbližší ${dshort(nxh.e || nxh.a)}${nxh.s ? ' · ' + appS(nxh.s, nxh.sn) : ''}` : 'nic nečeká', 'skTab', 'prehled'));
    const at = allTests(kid, D)[0];
    out.push(k('📝', 'Písemky', at ? dayLabel(fromIso(at.d)) : 'žádná', at ? (at.own ? `${at.own.k === 'zk' ? 'zkoušení' : 'písemka'} z ${SUBJ2[at.s] || at.s}` : `${SUBJ[at.s] || at.bk.sn}${at.bk.cap ? ': ' + at.bk.cap : ''}`) : D ? 'žádná plánovaná' : 'zapisuje se po škole', 'skTab', 'prehled', at && (fromIso(at.d) - today()) / 864e5 <= 1 ? 'g3' : ''));
    return `<div class="skkpi">${out.join('')}</div>`;
  }
  /* co zlepšit: nejvýš 4 věci, nejdůležitější první */
  function improve(p, kid, tt, D) {
    const isKid = p.id === kid.id, it = [];
    tsList(kid.id).forEach(c => { const n = Math.round((fromIso(c.d) - today()) / 864e5); if (n <= 4) it.push({ w: 100 - n, e: '📝', t: `${c.k === 'zk' ? 'Zkoušení' : 'Písemka'} z ${SUBJ2[c.s] || c.s} ${dayLabel(fromIso(c.d))}`, d: topicTitle(c.s, c.top) || c.note || 'Přezkoušej se v aplikaci.', b: `<button class="btn sm" data-act="skQuiz" data-id="${esc(c.id)}">${ic('spark')} Přezkoušet</button>` }); });
    allTests(kid, D).filter(x => x.bk && (fromIso(x.d) - today()) / 864e5 <= 4).forEach(x => { const n = Math.round((fromIso(x.d) - today()) / 864e5), act = bkAct(x.bk); it.push({ w: 100 - n, e: '📝', t: `Písemka z ${SUBJ2[x.s] || x.bk.sn} ${dayLabel(fromIso(x.d))}`, d: x.bk.cap ? `${x.bk.cap} · plánovaná v Bakalářích` : 'Plánovaná v Bakalářích', b: act ? `<button class="btn sm" ${act}>${ic('spark')} ${isKid ? 'Procvičit' : 'Poslat procvičení'}</button>` : '' }); });
    if (D) subjStats(D).forEach(x => {
      const t0 = iso(today()), rec = x.marks.filter(m => m.d >= ago(28) && m.d <= t0), bad = rec.filter(m => (markNum(m.t) || 0) >= 3), miss = x.marks.filter(m => (m.t === 'N' || m.t === 'A') && m.d >= ago(30));
      const fv = markNum(x.fin), df = x.avg != null && fv != null ? x.avg - fv : 0;
      if (!(x.avg != null && x.avg >= 2.5) && !bad.length && !miss.length) return;
      const m = bad[0] || x.marks.find(k => markNum(k.t) != null) || x.marks[0], mod = MOD[x.app], M = mod && MODS[mod], top = M && M.findTopics && m ? (M.findTopics(`${m.cap} ${m.th}`) || [])[0] : null;
      const det = [df >= 0.75 ? `na vysvědčení ${x.fin}` : '', m && (bad.length || x.avg != null) ? `${bad.length ? 'horší známka' : 'poslední'}: ${m.t}${m.cap ? ' – ' + m.cap : ''}` : '', miss.length ? `bez známky: ${miss.slice(0, 2).map(k => k.cap || k.t).join(', ')}` : '', top && M.TOP[top] ? `zopakovat: ${M.TOP[top].t}` : ''].filter(Boolean).join(' · ');
      it.push({ w: 60 + (x.avg || 3) * 6 + bad.length * 4 + Math.max(0, df) * 8 + miss.length * 2, e: '📉', t: `${x.n}: ${x.avg != null ? 'průměr ' + x.avgT : bad.length ? 'horší známka' : 'chybí známka'}`, d: capS(det), b: M ? `<button class="btn sm ghost" data-act="skPractice" data-s="${esc(x.app)}" data-top="${esc(top || '')}">${ic('next')} ${isKid ? 'Procvičit' : 'Poslat procvičení'}</button>` : '' });
    });
    const t0 = iso(today()), t1 = iso(addDays(today(), 1));
    bkHw(D).filter(h => (h.e || '') <= t1).forEach(h => it.push({ w: 80, e: '📒', t: `Úkol z ${SUBJ2[appS(h.s, h.sn)] || h.sn || h.s} na ${h.e === t0 ? 'dnes' : 'zítra'}`, d: h.txt, b: `<button class="btn sm ghost" data-act="skBkHw" data-id="${esc(h.id)}">Zobrazit</button>` }));
    if (typeof Tm !== 'undefined') { const ld = Tm.lastDays(kid.id, 4); if (!ld.some(x => x.sec >= 120)) it.push({ w: 40, e: '⏱️', t: 'Několik dní bez učení', d: 'Stačí 15 minut denně – kartičky, poznávačka nebo procvičení na zítra.', b: '' }); }
    if (D && !isKid) {
      if (D.abs && D.abs.tot && D.abs.tot.uns > 0) it.push({ w: 70, e: '🏫', t: `Neomluvená absence: ${D.abs.tot.uns} ${plural(D.abs.tot.uns, 'hodina', 'hodiny', 'hodin')}`, d: 'Omluvit jde v Bakalářích (omluvný list).', b: '' });
      (D.msg || []).filter(m => m.conf).slice(0, 1).forEach(m => it.push({ w: 65, e: '✉️', t: 'Zpráva ze školy čeká na potvrzení', d: m.ti, b: `<button class="btn sm ghost" data-act="skMsg" data-id="${esc(m.id)}">Přečíst</button>` }));
    }
    it.sort((a, b) => b.w - a.w);
    if (!it.length) return `<section class="card skimp ok"><h2>👍 Všechno v pořádku</h2><p class="small mut">Žádná písemka na krku, známky v pohodě. ${isKid ? 'Pár minut kartiček stejně neuškodí.' : 'Stačí pochválit.'}</p></section>`;
    return `<section class="card skimp"><h2>Co zlepšit</h2><ul class="sklst">${it.slice(0, 4).map(x => `<li><span class="ske" aria-hidden="true">${x.e}</span><div class="grow"><b>${esc(x.t)}</b>${x.d ? `<span class="small mut">${esc(x.d)}</span>` : ''}</div>${x.b}</li>`).join('')}</ul></section>`;
  }
  /* návrh učení podle rozvrhu: po pauze, nejvýš 45 minut */
  function suggest(p, kid, tt, D) {
    const isKid = p.id === kid.id, d0 = today(), m = minNow(), e = endOf(tt, d0), sa = e == null ? null : e + BREAK;
    let when;
    if (paused(tt, d0)) when = { d: d0, lbl: 'dnes (prázdniny)' };
    else if (e != null && m < 19 * 60 + 30) when = { d: d0, lbl: m < sa ? `dnes od ${hhmm(sa)}` : 'dnes – teď je čas' };
    else if (e == null && m < 19 * 60) when = { d: d0, lbl: 'dnes' };
    else { const nx = nextSchoolDay(tt, d0); if (!nx) return ''; const at = studyAt(tt, nx); when = { d: nx, lbl: `${dayLabel(nx)}${at != null ? ' od ' + hhmm(at) : ''}` }; }
    const nxs = nextSchoolDay(tt, when.d) || addDays(when.d, 1), blocks = [], used = new Set();
    const add = (b) => { if (blocks.reduce((a, x) => a + x.min, 0) + b.min > MAXL || used.has(b.key)) return; used.add(b.key); blocks.push(b); };
    tsList(kid.id).filter(c => (fromIso(c.d) - d0) / 864e5 <= 4).slice(0, 2).forEach(c => add({ key: c.s + (c.top || ''), s: c.s, min: 20, t: topicTitle(c.s, c.top) || SUBJ[c.s] || c.s, d: `${c.k === 'zk' ? 'zkoušení' : 'písemka'} ${dayLabel(fromIso(c.d))}`, act: `data-act="skQuiz" data-id="${esc(c.id)}"` }));
    allTests(kid, D).filter(x => x.bk && (fromIso(x.d) - d0) / 864e5 <= 4).slice(0, 2).forEach(x => { const act = bkAct(x.bk); if (act) add({ key: x.s + 'bk', s: x.s, min: 20, t: x.bk.cap || SUBJ[x.s] || x.bk.sn, d: `písemka ${dayLabel(fromIso(x.d))}`, act }); });
    if (D) subjStats(D).filter(x => MOD[x.app] && MODS[MOD[x.app]] && ((x.avg || 0) >= 2.5 || x.marks.some(mm => mm.d >= ago(28) && (markNum(mm.t) || 0) >= 3))).slice(0, 1).forEach(x => {
      const mm = x.marks.find(k => (markNum(k.t) || 0) >= 3) || x.marks[0], M = MODS[MOD[x.app]], top = M.findTopics && mm ? (M.findTopics(`${mm.cap} ${mm.th}`) || [])[0] : null;
      add({ key: x.app + (top || ''), s: x.app, min: 15, t: top && M.TOP[top] ? M.TOP[top].t : SUBJ[x.app] || x.n, d: `zlepšit ${SUBJ2[x.app] || x.n}${mm ? ` (známka ${mm.t})` : ''}`, act: `data-act="skPractice" data-s="${esc(x.app)}" data-top="${esc(top || '')}"` });
    });
    [...new Set(lessonsOn(tt, nxs).filter(Boolean).map(l => l.s))].filter(s2 => MOD[s2] && MODS[MOD[s2]]).forEach(s2 => { const t = nowTopic(kid.id, s2); add({ key: s2 + (t ? t.id : ''), s: s2, min: 10, t: t ? t.t : SUBJ[s2], d: `na ${dayLabel(nxs)}`, act: `data-act="skPrep" data-s="${esc(s2)}"` }); });
    if (!blocks.length) return '';
    const tot = blocks.reduce((a, x) => a + x.min, 0), ps = partners(tt, kid.id);
    return `<section class="card sknav"><div class="row"><h2 class="grow">Návrh učení</h2><span class="small mut">${esc(when.lbl)} · ${tot} min</span></div>
      <ol class="sklst">${blocks.map(b => `<li>${schip(b.s)}<div class="grow"><b>${esc(b.t)}</b><span class="small mut">${esc(b.d)} · ${b.min} min</span></div><button class="btn sm${isKid ? '' : ' ghost'}" ${b.act}>${isKid ? `${ic('next')} Začít` : 'Poslat'}</button></li>`).join('')}</ol>
      ${ps.length ? `<div class="row wrap" style="margin-top:10px"><button class="btn sm ghost" data-act="skPlanSug" data-s="${esc(blocks[0].s)}" data-dur="${Math.min(MAXL, tot)}">${ic('people')} ${isKid ? 'Domluvit ' + esc(sSe(nameOf(ps[0]))) : p.id === ps[0] ? 'Domluvit učení ' + esc(sSe(kid.name)) : 'Naplánovat učení'}</button></div>` : ''}
      <p class="small mut" style="margin-top:8px">Podle rozvrhu: po škole ${BREAK / 60} hodiny pauza, pak nejvýš ${MAXL} minut učení.</p></section>`;
  }
  /* novinky ze školy na přehledu: změny rozvrhu, zprávy, akce, úkoly z Bakalářů */
  function schoolNewsHTML(kid, D) {
    if (!D) return '';
    const t0 = iso(today()), rows = [];
    const nx = ((D.tt && D.tt.days) || []).filter(x => x.d >= t0 && x.l.some(l => l.ch)).slice(0, 2);
    nx.forEach(x => x.l.filter(l => l.ch).forEach(l => rows.push(`<li class="chg"><span class="ske">🔁</span><div class="grow"><b>${esc(dshort(x.d))}: ${esc(l.h)}. hodina${l.sn || l.s ? ' – ' + esc(l.sn || l.s) : ''}</b><span class="small mut">${esc(l.chd || l.ch)}</span></div></li>`)));
    (D.msg || []).filter(m => m.d.slice(0, 10) >= ago(7) || !m.read || m.conf).slice(0, 3).forEach(m => rows.push(`<li><span class="ske">${msgIco(m)}</span><div class="grow"><b>${esc(m.ti)}</b><span class="small mut">${esc(msgSub(m))}${m.conf ? ' · čeká na potvrzení' : ''}</span></div><button class="btn sm ghost" data-act="skMsg" data-id="${esc(m.id)}">Číst</button></li>`));
    (D.nb || []).filter(m => m.d.slice(0, 10) >= ago(14)).slice(0, 2).forEach(m => rows.push(`<li><span class="ske">📌</span><div class="grow"><b>${esc(m.ti)}</b><span class="small mut">Nástěnka třídy · ${esc(msgSub(m))}</span></div><button class="btn sm ghost" data-act="skMsg" data-id="${esc(m.id)}">Číst</button></li>`));
    (D.ev || []).filter(v => v.a.slice(0, 10) >= t0 && v.a.slice(0, 10) <= iso(addDays(today(), 7))).slice(0, 3).forEach(v => rows.push(`<li><span class="ske">📅</span><div class="grow"><b>${esc(v.ti)}</b><span class="small mut">${esc(dshort(v.a))}${v.wd ? '' : ' ' + ktime(v.a)}${v.ty ? ' · ' + esc(v.ty) : ''}</span></div></li>`));
    const hw = bkHw(D).slice(0, 5);
    return `${hw.length ? `<section class="sec"><h2>Úkoly z Bakalářů</h2><div class="sklist">${hw.map(h => `<button class="skrow bkhw" data-act="skBkHw" data-id="${esc(h.id)}">${schip(appS(h.s, h.sn))}<div class="grow"><b>${esc(SUBJ[appS(h.s, h.sn)] || h.sn || h.s)} · do ${esc(dshort(h.e || h.a))}</b><span class="small mut clamp2">${esc(h.txt)}</span></div>${ic('next')}</button>`).join('')}</div></section>` : ''}
      ${rows.length ? `<section class="sec"><h2>Ze školy</h2><ul class="sklst plain">${rows.join('')}</ul></section>` : ''}`;
  }
  function bkStatusHTML(kid, D) {
    if (typeof Baka === 'undefined') return '';
    const st = Baka.st;
    if (!st) return `<section class="card bkcon"><div class="row" style="gap:12px;align-items:center"><span class="bkico" aria-hidden="true">🎓</span><div class="grow"><h2>Připojit Bakaláře</h2><p class="small mut">Známky, plánované písemky, změny rozvrhu, zprávy a nástěnka třídy. Novinky přijdou jako upozornění rodičům i babičce.</p></div></div><div class="row wrap" style="margin-top:10px"><button class="btn" data-act="bkConnect">${ic('plus')} Připojit</button></div></section>`;
    if (st.kid !== kid.id) return `<p class="small mut">Bakaláři jsou připojení pro ${esc(sklon(nameOf(st.kid), 4))}.</p>`;
    const at = st.at ? new Date(st.at) : null;
    return `<div class="bkst${st.status === 'relogin' ? ' bad' : ''}">${st.status === 'relogin' ? `<span class="grow">⚠️ ${esc(st.err || 'Přihlášení do Bakalářů vypršelo.')}</span><button class="btn sm" data-act="bkConnect">Přihlásit</button>` : `<span class="grow small mut">Z Bakalářů · ${at ? `aktualizováno ${dshort(iso(at))} ${hhmm(at.getHours() * 60 + at.getMinutes())}` : 'čeká se na data'}${st.err ? ' · ' + esc(st.err) : ''}</span><button class="btn sm ghost" data-act="bkSync">${ic('review')} Obnovit</button>`}<button class="icon-btn" data-act="bkSet" aria-label="Nastavení Bakalářů">${ic('cog')}</button></div>`;
  }
  /* záložka Známky */
  function marksTab(p, kid, D) {
    let h = bkStatusHTML(kid, D);
    if (!D) return h;
    const st = subjStats(D), ov = overall(D), nw = recent(D, 7), tr = trend(D), F = finOf(D), fa = finAvg(F);
    const calc = st.some(x => x.calc);
    h += `<div class="skkpi">${kt('🎓', 'Průměr', fmtAvg(ov), calc ? 'vypočteno z vah' : 'průměr předmětů', 'skTab', 'znamky', gcls(ov))}${kt('🆕', 'Za týden', String(nw.length), plural(nw.length, 'nová známka', 'nové známky', 'nových známek'), 'skTab', 'znamky')}${kt(tr === 1 ? '📈' : tr === -1 ? '📉' : '➡️', 'Poslední měsíc', tr === 1 ? 'lepší' : tr === -1 ? 'horší' : 'stejné', 'proti předtím', 'skTab', 'znamky', tr === -1 ? 'g4' : tr === 1 ? 'g1' : '')}${F ? kt('📜', 'Vysvědčení', fmtAvg(fa), finLbl(F), 'skTab', 'znamky', gcls(fa)) : kt('📚', 'Známek', String((D.marks || []).length), `z ${st.length} předmětů`, 'skTab', 'znamky')}</div>`;
    h += `<section class="sec"><h2>Předměty</h2><div class="bksubj">${st.map(x => `<button class="bkrow" data-act="skSubj" data-id="${esc(x.id)}">${schip(x.app)}<span class="grow"><b>${esc(x.n)}</b><span class="mks">${x.marks.slice(0, 8).map(mkChip).join('')}</span></span><span class="bkavgw"><span class="bkavg ${gcls(x.avg)}">${esc(x.avgT || '–')}</span>${x.fin ? `<span class="small mut">vysv. ${esc(x.fin)}</span>` : ''}</span></button>`).join('')}</div><p class="small mut" style="margin-top:6px">Barva: zelená 1, žlutá 3, červená 5. Tučný rámeček = váha ${HV} a víc. N, A, ? = zatím bez známky.${calc ? ' Průměry škola nezveřejňuje – aplikace je počítá ze známek a vah, jako vážený průměr v Bakalářích.' : ''}${F ? ` Vysv. = ${esc(finLbl(F))}.` : ''}</p></section>`;
    h += `<section class="sec"><h2>Poslední známky</h2><div class="sklist">${(D.marks || []).slice(0, 12).map(m => { const x = (D.subj || {})[m.s] || {}; return `<div class="skrow bkm">${mkChip(m)}<div class="grow"><b>${esc(x.n || m.s)}</b><span class="small mut">${esc([SPEC[m.t] || '', m.cap, tnOf(m), m.w != null ? 'váha ' + m.w : ''].filter(Boolean).join(' · '))}</span></div><span class="small mut">${esc(dshort(m.d))}</span></div>`; }).join('') || '<p class="small mut">Zatím žádné známky.</p>'}</div></section>`;
    if (D.abs) {
      const a = D.abs, t = a.tot || {};
      h += `<section class="sec"><h2>Absence</h2><div class="card bkabs"><div class="row wrap" style="gap:16px"><span><b class="disp">${t.ok || 0}</b> <span class="small mut">omluvených hodin</span></span><span class="${t.uns ? 'bad' : ''}"><b class="disp">${t.uns || 0}</b> <span class="small mut">neomluvených</span></span><span><b class="disp">${t.late || 0}</b> <span class="small mut">pozdních příchodů</span></span></div>
        ${(a.subj || []).filter(x => x.lc && x.base).length ? `<div class="bkabsl">${a.subj.filter(x => x.lc && x.base).sort((x, y) => y.base / y.lc - x.base / x.lc).slice(0, 6).map(x => { const pc = Math.round(100 * x.base / x.lc), lim = Math.round(100 * (a.thr || 0.25)); return `<div class="bkabr"><span class="grow small">${esc(x.n)}</span><span class="bar"><i style="width:${Math.min(100, Math.round(100 * pc / Math.max(1, lim)))}%" class="${pc >= lim ? 'over' : ''}"></i></span><span class="small mut">${pc} %</span></div>`; }).join('')}<p class="small mut">Hranice pro hodnocení: ${Math.round(100 * (a.thr || 0.25))} % zameškaných hodin.</p></div>` : ''}</div></section>`;
    }
    if ((D.msg || []).length) h += `<section class="sec"><h2>Zprávy ze školy</h2><ul class="sklst plain">${D.msg.slice(0, 8).map(m => `<li><span class="ske">${msgIco(m)}</span><div class="grow"><b>${esc(m.ti)}</b><span class="small mut">${esc(msgSub(m))}${m.conf ? ' · čeká na potvrzení' : ''}</span></div><button class="btn sm ghost" data-act="skMsg" data-id="${esc(m.id)}">Číst</button></li>`).join('')}</ul></section>`;
    if ((D.nb || []).length) h += `<section class="sec"><h2>Nástěnka třídy</h2><ul class="sklst plain">${D.nb.slice(0, 6).map(m => `<li><span class="ske">📌</span><div class="grow"><b>${esc(m.ti)}</b><span class="small mut">${esc(msgSub(m))}</span></div><button class="btn sm ghost" data-act="skMsg" data-id="${esc(m.id)}">Číst</button></li>`).join('')}</ul></section>`;
    if ((D.ev || []).length) h += `<section class="sec"><h2>Akce školy</h2><ul class="sklst plain">${D.ev.slice(0, 8).map(v => `<li><span class="ske">📅</span><div class="grow"><b>${esc(v.ti)}</b><span class="small mut">${esc(dshort(v.a))}${v.wd ? '' : ' ' + ktime(v.a)}${v.ty ? ' · ' + esc(v.ty) : ''}${v.de ? ' · ' + esc(v.de) : ''}</span></div></li>`).join('')}</ul></section>`;
    return h;
  }
  /* záložka Učení: kolik a jak často (jen opravdové učení) + pokrok v aplikaci */
  const SUBN = { de: 'Němčina', en: 'Angličtina', ma: 'Matematika', cz: 'Čeština', dj: 'Dějepis', pr: 'Přírodopis', cd: 'Čeština pro dospělé', vo: 'Být v obraze', pis: 'Test z poznámek' };
  function chartHTML(days) {
    const W = 336, H = 150, pad = 22, bw = Math.floor((W - 8) / days.length) - 4, max = Math.max(15 * 60, ...days.map(x => x.sec)), goal = 15 * 60;
    const y = v => H - pad - Math.round((H - pad - 12) * v / max), DN = ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'];
    const bars = days.map((x, i) => { const xx = 6 + i * (bw + 4), top = y(x.sec), h2 = H - pad - top, d = new Date(x.t), lbl = `${DN[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}.: ${Tm.fmt(x.sec)}`; return `<g class="cb${i === days.length - 1 ? ' td' : ''}"><title>${esc(lbl)}</title><rect x="${xx - 2}" y="0" width="${bw + 4}" height="${H - pad}" fill="transparent"/>${x.sec ? `<path d="M${xx},${H - pad} V${top + 4} q0,-4 4,-4 h${bw - 8} q4,0 4,4 V${H - pad} Z" class="bar"/>` : `<rect x="${xx}" y="${H - pad - 2}" width="${bw}" height="2" class="nil"/>`}<text x="${xx + bw / 2}" y="${H - 6}" class="dl">${DN[d.getDay()]}</text></g>`; }).join('');
    const best = days.reduce((a, x, i) => (x.sec > days[a].sec ? i : a), 0);
    const lab = days[best].sec ? `<text x="${6 + best * (bw + 4) + bw / 2}" y="${y(days[best].sec) - 5}" class="vl">${Math.round(days[best].sec / 60)}</text>` : '';
    return `<svg class="tmch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Minuty učení za posledních 14 dní"><line x1="0" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" class="goal"/><text x="${W - 2}" y="${y(goal) - 4}" class="gl">15 min</text><line x1="0" x2="${W}" y1="${H - pad}" y2="${H - pad}" class="base"/>${bars}${lab}</svg>`;
  }
  function learnTab(p, kid) {
    if (typeof Tm === 'undefined') return '';
    const sm = Tm.summary(kid.id), days = Tm.lastDays(kid.id, 14), sess = Tm.sessions(kid.id).slice(-8).reverse();
    let h = typeof Pis !== 'undefined' ? `<div class="notice pisnote"><span class="ske">📝</span><div class="grow"><b>Test z poznámek</b><p class="small mut">Vlož zápis ze sešitu a aplikace z něj udělá test s výběrem odpovědí – bez AI, i bez internetu.</p></div><button class="btn sm" data-act="pisOpen">Vložit poznámky</button></div>` : '';
    h += `<div class="skkpi">${kt('⏱️', 'Tento týden', Tm.fmt(sm.wsec), `minulý týden ${Tm.fmt(sm.prev)}`, 'skTab', 'uceni')}${kt('📅', 'Dní s učením', `${sm.wdays} z ${sm.wdOf}`, 'tento týden', 'skTab', 'uceni')}${kt('🔥', 'V řadě', `${sm.streak} ${plural(sm.streak, 'den', 'dny', 'dní')}`, 'aspoň 2 minuty denně', 'skTab', 'uceni')}${kt('⌛', 'Jedno učení', sm.sess7 ? Tm.fmt(sm.avg) : '–', sm.sess7 ? `průměr ze ${sm.sess7} za 7 dní` : 'za 7 dní nic', 'skTab', 'uceni')}</div>`;
    h += `<section class="sec"><h2>Posledních 14 dní</h2><div class="card tmcard">${chartHTML(days)}<details class="small"><summary>Tabulka</summary><table class="tmtab"><tbody>${days.slice().reverse().map(x => `<tr><td>${esc(dshort(x.k))}</td><td>${esc(Tm.fmt(x.sec))}</td><td class="mut">${esc(Object.entries(x.by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${SUBN[k] || k} ${Math.round(v / 60)}`).join(', '))}</td></tr>`).join('')}</tbody></table></details></div></section>`;
    const wk = Object.entries(sm.week).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...wk.map(x => x[1]));
    h += `<section class="sec"><h2>Tento týden podle předmětu</h2>${wk.length ? `<div class="tmsub">${wk.map(([k, v]) => `<div class="tmr"><span class="grow">${esc(SUBN[k] || k)}</span><span class="tmb"><i style="width:${Math.max(4, Math.round(100 * v / mx))}%"></i></span><b>${esc(Tm.fmt(v))}</b></div>`).join('')}</div>` : '<p class="small mut">Tento týden zatím žádné učení.</p>'}</section>`;
    if (sess.length) h += `<section class="sec"><h2>Poslední učení</h2><ul class="sklst plain">${sess.map(x => { const a = new Date(x[0]); return `<li><span class="ske">📘</span><div class="grow"><b>${esc(SUBN[x[2]] || x[2])}</b><span class="small mut">${esc(dshort(iso(a)))} ${hhmm(a.getHours() * 60 + a.getMinutes())}</span></div><b>${esc(Tm.fmt(x[3]))}</b></li>`; }).join('')}</ul></section>`;
    const prog = ['ma', 'cz', 'dj', 'pr'].filter(id => MODS[id] && MODS[id].summary).map(id => { const c = MODS[id].summary(kid); return { id, n: SUBN[id], c }; });
    const pz = typeof Pz !== 'undefined' ? Pz.sum(kid.id) : null;
    h += `<section class="sec"><h2>Pokrok v aplikaci</h2><div class="tmsub">${prog.map(x => `<div class="tmr"><span class="grow">${esc(x.n)}${x.c.now ? `<span class="small mut"> · teď: ${esc(x.c.now)}</span>` : ''}</span><span class="tmb"><i style="width:${Math.max(2, x.c.pct)}%"></i></span><b>${x.c.done}/${x.c.total}</b></div>`).join('')}${pz ? `<div class="tmr"><span class="grow">Poznávačka ptáků</span><span class="tmb"><i style="width:${Math.max(2, Math.round(100 * pz.known / Math.max(1, pz.total)))}%"></i></span><b>${pz.known}/${pz.total}</b></div>` : ''}</div><p class="small mut" style="margin-top:6px">Témata na 2 hvězdy z celku. Počítá se jen opravdové učení: když se 90 vteřin nic neděje nebo je aplikace v pozadí, čas se nepočítá.</p></section>`;
    return h;
  }
  /* záložka Rozvrh: příprava na zítra, rozvrh se změnami z Bakalářů, co se probíralo */
  function ttTab(p, kid, tt, D) {
    let h = prepHTML(tt, kid, D) + gridHTML(tt, D);
    if (D && D.tt) {
      const t0 = iso(today()), ch = D.tt.days.filter(x => x.d >= t0).flatMap(x => x.l.filter(l => l.ch).map(l => ({ d: x.d, l })));
      if (ch.length) h += `<section class="sec"><h2>Změny v rozvrhu</h2><ul class="sklst plain">${ch.slice(0, 10).map(({ d, l }) => `<li class="chg"><span class="ske">🔁</span><div class="grow"><b>${esc(dshort(d))}: ${esc(l.h)}. hodina${l.sn || l.s ? ' – ' + esc(l.sn || l.s) : ''}</b><span class="small mut">${esc(l.chd || l.ch)}</span></div></li>`).join('')}</ul></section>`;
      const th = {}; D.tt.days.filter(x => x.d <= t0).forEach(x => x.l.forEach(l => { if (l.th && l.s) th[appS(l.s, l.sn)] = { th: l.th, d: x.d }; }));
      const ths = Object.entries(th).sort((a, b) => ordOf(a[0]) - ordOf(b[0]));
      if (ths.length) h += `<section class="sec"><h2>Co se naposledy probíralo</h2><ul class="sklst plain">${ths.map(([k, v]) => `<li>${schip(k)}<div class="grow"><b>${esc(v.th)}</b><span class="small mut">${esc(SUBJ[k] || k)} · ${esc(dshort(v.d))}</span></div></li>`).join('')}</ul><p class="small mut" style="margin-top:6px">Témata hodin zapisují učitelé do Bakalářů.</p></section>`;
    }
    return h;
  }
  function dlgSubj(kid, sid) {
    const D = bkOf(kid); if (!D) return;
    const x = subjStats(D).find(z => z.id === sid); if (!x) return;
    const M = MODS[MOD[x.app]];
    const F = finOf(D);
    openDlg(`<div class="row" style="gap:10px;align-items:center">${schip(x.app)}<h2 class="grow">${esc(x.n)}</h2><span class="bkavg ${gcls(x.avg)}">${esc(x.avgT || '–')}</span></div>${x.note ? `<p class="small mut">${esc(x.note)}</p>` : ''}
      ${x.tch || x.fin || x.calc ? `<p class="small mut" style="margin-top:4px">${[x.calc ? 'Průměr vypočtený ze známek a vah' : '', x.tch ? 'Učí: ' + esc(x.tch) : '', x.fin && F ? `Vysvědčení (${esc(finLbl(F))}): <b>${esc(x.fin)}</b>` : ''].filter(Boolean).join(' · ')}</p>` : ''}
      <div class="sklist" style="margin-top:10px">${x.marks.map(m => `<div class="skrow bkm">${mkChip(m)}<div class="grow"><b>${esc(m.cap || tnOf(m) || 'Známka')}</b><span class="small mut">${esc([dshort(m.d), SPEC[m.t] || '', tnOf(m), m.w != null ? 'váha ' + m.w : '', m.th && m.th !== m.cap ? m.th : ''].filter(Boolean).join(' · '))}</span></div></div>`).join('') || '<p class="small mut">Zatím bez známek.</p>'}</div>
      <div class="acts">${M ? `<button class="btn ghost" data-act="skPractice" data-s="${esc(x.app)}" data-top="">${ic('next')} Procvičit</button>` : ''}<button class="btn" data-act="dlgClose">Zavřít</button></div>`, null, x.n);
  }
  function view(p) {
    const kid = childFor(p); if (!kid) return setupHTML(p);
    const tt = ttOf(kid.id), isKid = p.id === kid.id, ks = kids(), D = bkOf(kid), tab = V.skTab || 'prehled';
    HV = hvOf(D);
    if (typeof Baka !== 'undefined') Baka.load();
    const bkWho = typeof Baka !== 'undefined' && Baka.st && Array.isArray(Baka.st.notify) && Baka.st.notify.includes(p.id);
    const push = Sync.linked && srv === 'ok' && typeof Remind !== 'undefined' && !wantsPush() && (isKid || bkWho || partners(tt, kid.id).includes(p.id)) && lsGet('jx1:skpushno') !== '1';
    setTimeout(() => { scheduleCheckins(); registerDev(); }, 50);
    return `<div class="row"><h1 class="grow">Škola${isKid ? '' : ' – ' + esc(kid.name)}</h1><button class="icon-btn" data-act="skSet" aria-label="Nastavení rozvrhu">${ic('cog')}</button></div>
      ${ks.length > 1 ? `<div class="shopwhere">${ks.map(k => `<button data-act="skKid" data-id="${esc(k.id)}" aria-pressed="${k.id === kid.id}">${esc(k.name)}</button>`).join('')}</div>` : ''}
      ${tt.ok ? '' : `<div class="notice">${ic('edit')}<div class="grow"><b>Zkontrolujte skupiny</b><p class="small mut">Angličtina, přírodopis, druhý jazyk a volitelné předměty – podle nich se počítá konec vyučování.</p></div><button class="btn sm" data-act="skSet">Nastavit</button></div>`}
      ${push ? `<div class="notice">${ic('bolt')}<div class="grow"><b>Upozornění na tomhle telefonu</b><p class="small mut">${isKid ? 'Po pauze se aplikace ozve kvůli úkolům a písemkám; přijdou i návrhy učení.' : bkWho ? 'Přijde nová známka, zpráva ze školy, změna rozvrhu, písemka a návrh učení.' : `Přijde, když má ${esc(kid.name)} písemku a když navrhne učení.`}</p></div><button class="btn sm" data-act="skPush">Zapnout</button><button class="icon-btn" data-act="skPushNo" aria-label="Nechci">${ic('x')}</button></div>` : ''}
      ${tabsHTML(tab)}
      ${tab === 'znamky' ? marksTab(p, kid, D) : tab === 'uceni' ? learnTab(p, kid) : tab === 'rozvrh' ? ttTab(p, kid, tt, D) : `
      ${statusHTML(tt, kid, isKid)}
      ${ciHTML(tt, kid, isKid)}
      ${kpisHTML(p, kid, tt, D)}
      ${improve(p, kid, tt, D)}
      ${suggest(p, kid, tt, D)}
      ${listHTML(tt, kid, isKid)}
      ${plansHTML(tt, kid, p)}
      ${prepMini(tt, kid, D)}
      ${schoolNewsHTML(kid, D)}
      ${D ? '' : bkStatusHTML(kid, D)}`}`;
  }

  /* ---------- dialogy ---------- */
  function subjChips(tt, pref, id) {
    const all2 = subjOfTT(tt), first = pref.filter(s => all2.includes(s)), rest = all2.filter(s => !first.includes(s)).sort((a, b) => (SUBJ[a] || a).localeCompare(SUBJ[b] || b, 'cs'));
    return `<div class="seg skss" id="${id}">${first.concat(rest).map(s => `<button type="button" data-s="${esc(s)}" aria-pressed="false" style="--k:${COL[s] || '#6b7280'}">${esc(SUBJ[s] || s)}</button>`).join('')}</div>`;
  }
  function topicSelect(s, pid) {
    const m = MOD[s], M = m && MODS[m]; if (!M || !M.TOP) return '';
    const cur = nowTopic(pid, s), chs = Array.isArray(M.CHS) ? M.CHS : null;
    const opt = id => `<option value="${esc(id)}"${cur && cur.id === id ? ' selected' : ''}>${esc(M.TOP[id].t)}</option>`;
    const body = chs ? chs.map(c => `<optgroup label="${esc(c.t)}">${(c.topics || []).filter(id => M.TOP[id]).map(opt).join('')}</optgroup>`).join('') : Object.keys(M.TOP).map(opt).join('');
    const pz = m === 'pr' && typeof Pz !== 'undefined' ? `<optgroup label="Poznávačka"><option value="pozn">Poznávačka ptáků (fotky)</option></optgroup>` : '';
    return `<label class="small mut" for="skTop" style="display:block;margin-top:12px">Z čeho (téma v aplikaci – podle něj tě přezkouší)</label><select class="inp" id="skTop"><option value="">— nevím / jiné —</option>${pz}${body}</select>`;
  }
  function dlgHw(kid) {
    const tt = ttOf(kid.id), d = today(), nx = nextSchoolDay(tt, d) || addDays(d, 1);
    let s = '';
    openDlg(`<h2>Domácí úkol</h2><p class="small mut">Z čeho? (Nahoře jsou předměty, které máš ${esc(dayLabel(nx))}.)</p>
      ${subjChips(tt, [...new Set(lessonsOn(tt, nx).filter(Boolean).map(l => l.s))], 'skHwS')}
      <label class="small mut" for="skHwN" style="display:block;margin-top:12px">Co je zadané (nepovinné)</label><input class="inp" id="skHwN" maxlength="200" placeholder="třeba str. 45, cv. 3">
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="skHwOk">${ic('check')} Uložit</button></div>`, dd => {
      $$('#skHwS [data-s]', dd).forEach(b => { b.onclick = () => { s = b.dataset.s; $$('#skHwS [data-s]', dd).forEach(x => x.setAttribute('aria-pressed', String(x === b))); }; });
      $('#skHwOk', dd).onclick = () => {
        if (!s) { toast('Vyber předmět.'); return; }
        const due = nextLessonOf(tt, s, d), o = addHw(kid.id, s, $('#skHwN', dd).value, due); setCi(kid.id, d, { hw: 'yes' }); closeDlg(); renderTab();
        confirmDlg(`Úkol z ${SUBJ2[s] || s} je zapsaný`, `Na ${dayLabel(due)}. Potřebuješ s ním pomoct?`, 'Pomoct', () => helpFor(o), 'Zvládnu sám');
      };
    }, 'Domácí úkol');
  }
  function dlgTest(kid, k) {
    const tt = ttOf(kid.id), d = today(), nx = nextSchoolDay(tt, d) || addDays(d, 1), subs = [...new Set(lessonsOn(tt, nx).filter(Boolean).map(l => l.s))];
    let s = '';
    openDlg(`<h2>${k === 'zk' ? 'Zkoušení' : 'Písemka'}</h2><p class="small mut">Z čeho? Nahoře jsou předměty, které máš ${esc(dayLabel(nx))}. U ostatních se uloží na jejich nejbližší hodinu.</p>
      ${subjChips(tt, subs, 'skTsS')}<div id="skTopW"></div>
      <label class="small mut" for="skTsN" style="display:block;margin-top:12px">Poznámka (nepovinné)</label><input class="inp" id="skTsN" maxlength="200" placeholder="třeba Lucemburkové, str. 60–64">
      <label class="small mut" for="skTsP" style="display:block;margin-top:12px">Poznámky ze sešitu (nepovinné) – aplikace z nich udělá test, bez AI</label><textarea class="inp" id="skTsP" rows="4" maxlength="6000" placeholder="1453 – Turci dobyli Konstantinopol&#10;janičáři – elitní pěchota sultána"></textarea>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="skTsOk">${ic('check')} Uložit</button></div>`, dd => {
      $$('#skTsS [data-s]', dd).forEach(b => { b.onclick = () => { s = b.dataset.s; $$('#skTsS [data-s]', dd).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#skTopW', dd).innerHTML = topicSelect(s, kid.id); }; });
      $('#skTsOk', dd).onclick = () => {
        if (!s) { toast('Vyber předmět.'); return; }
        const sel = $('#skTop', dd), when = subs.includes(s) ? nx : nextLessonOf(tt, s, d);
        const o = addTest(kid.id, s, k, sel ? sel.value : '', $('#skTsN', dd).value, when, ($('#skTsP', dd) || {}).value || ''); setCi(kid.id, d, { ts: 'yes' }); closeDlg(); renderTab();
        const who = partners(tt, kid.id).map(nameOf).join(' a ');
        if ((MOD[s] && MODS[MOD[s]]) || o.pn) confirmDlg('Přezkoušet hned?', `${who ? who + ' to uvidí v aplikaci. ' : ''}Pár otázek${o.top ? ' na téma „' + topicTitle(s, o.top) + '“' : ''} a uvidíš, co ještě zopakovat.`, 'Přezkoušet', () => quiz(o), 'Později');
        else toast(who ? `Uloženo. ${who} to uvidí – domluvte si učení.` : 'Uloženo.');
      };
    }, 'Písemka');
  }
  function dlgPlan(kid, pre, edit) {
    const tt = ttOf(kid.id), me = CUR(), ps = partners(tt, kid.id);
    const isKid = me.id === kid.id;
    let withId = edit ? edit.with : isKid ? ps[0] : me.id, dur = edit ? edit.dur : Math.min(MAXL, (pre && pre.dur) || MAXL), s = (edit && edit.s) || (pre && pre.s) || '', top = (edit && edit.top) || (pre && pre.top) || '';
    const days = []; for (let i = 0; i < 8 && days.length < 6; i++) { const d = addDays(today(), i); if (i === 0 || schoolDay(tt, d) || d.getDay() === 6 || d.getDay() === 0) days.push(d); }
    let day = edit ? addDays(new Date(edit.at), 0) : days.find(d => { const sa = studyAt(tt, d); return sa == null ? true : atMin(d, sa).getTime() > now(); }) || days[0];
    const defTime = d => { const sa = studyAt(tt, d); return sa != null ? hhmm(sa) : '16:00'; };
    const subs = subjOfTT(tt).filter(x => MOD[x]);
    openDlg(`<h2>${edit ? 'Jiný čas učení' : 'Naplánovat učení'}</h2>
      <p class="small mut" style="margin-top:4px">Čas navrhneš ty, ${isKid ? 'babička' : esc(kid.name)} ho potvrdí. Učení trvá nejvýš ${MAXL} minut – a až po pauze po škole.</p>
      ${isKid && ps.length > 1 ? `<p class="small mut" style="margin:12px 0 6px">S kým</p><div class="seg" id="plW">${ps.map(x => `<button type="button" data-v="${esc(x)}" aria-pressed="${x === withId}">${esc(nameOf(x))}</button>`).join('')}</div>` : ''}
      <p class="small mut" style="margin:12px 0 6px">Kdy</p><div class="seg" id="plD">${days.map(d => `<button type="button" data-v="${iso(d)}" aria-pressed="${iso(d) === iso(day)}">${esc(dayLabel(d))}</button>`).join('')}</div>
      <div class="row" style="gap:10px;margin-top:10px;align-items:center"><label class="small mut" for="plT">V kolik</label><input class="inp" type="time" id="plT" step="300" value="${edit ? hhmm(new Date(edit.at).getHours() * 60 + new Date(edit.at).getMinutes()) : defTime(day)}" style="width:auto;min-width:120px"><span class="small mut" id="plHint"></span></div>
      <p class="small mut" style="margin:12px 0 6px">Jak dlouho</p><div class="seg" id="plL">${[15, 20, 30, 45].map(n => `<button type="button" data-v="${n}" aria-pressed="${n === dur}">${n} min</button>`).join('')}</div>
      <p class="small mut" style="margin:12px 0 6px">Co (nepovinné)</p><div class="seg skss" id="plS">${subs.map(x => `<button type="button" data-s="${esc(x)}" aria-pressed="${x === s}" style="--k:${COL[x] || '#6b7280'}">${esc(SUBJ[x])}</button>`).join('')}</div><div id="plTopW">${s ? topicSelect(s, kid.id) : ''}</div>
      <input class="inp" id="plN" maxlength="120" placeholder="poznámka, třeba „písemka ve středu“" value="${esc((edit && edit.note) || (pre && pre.note) || '')}" style="margin-top:10px">
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="plOk">${ic('send')} ${edit ? 'Navrhnout nový čas' : 'Navrhnout'}</button></div>`, dd => {
      const hint = () => { const sa = studyAt(tt, day), t = $('#plT', dd).value; $('#plHint', dd).textContent = sa != null && t && mins(t) < sa ? `Pauza po škole je do ${hhmm(sa)}.` : ''; };
      if (top) { const sel = $('#skTop', dd); if (sel) sel.value = top; }
      hint(); $('#plT', dd).addEventListener('input', hint);
      $$('#plW [data-v]', dd).forEach(b => { b.onclick = () => { withId = b.dataset.v; $$('#plW [data-v]', dd).forEach(x => x.setAttribute('aria-pressed', String(x === b))); }; });
      $$('#plD [data-v]', dd).forEach(b => { b.onclick = () => { day = fromIso(b.dataset.v); $$('#plD [data-v]', dd).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#plT', dd).value = defTime(day); hint(); }; });
      $$('#plL [data-v]', dd).forEach(b => { b.onclick = () => { dur = Math.min(MAXL, +b.dataset.v); $$('#plL [data-v]', dd).forEach(x => x.setAttribute('aria-pressed', String(x === b))); }; });
      $$('#plS [data-s]', dd).forEach(b => { b.onclick = () => { s = s === b.dataset.s ? '' : b.dataset.s; $$('#plS [data-s]', dd).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.s === s))); $('#plTopW', dd).innerHTML = s ? topicSelect(s, kid.id) : ''; }; });
      $('#plOk', dd).onclick = () => {
        const t = $('#plT', dd).value; if (!t) { toast('Vyber čas.'); return; }
        const when = atMin(day, mins(t)).getTime();
        if (when < now() - 6e4) { toast('Tenhle čas už byl.'); return; }
        const ls = lessonsOn(tt, day); if (ls.some((l, i) => l && mins(t) < mins(HOURS[i][1]) && mins(t) + dur > mins(HOURS[i][0]))) { toast('V tu dobu je škola.'); return; }
        if (!withId) { toast('Nejdřív v nastavení vyberte, kdo se s dítětem učí.'); return; }
        const sel = $('#skTop', dd);
        proposePlan({ id: edit ? edit.id : '', for: kid.id, with: withId, at: when, dur: Math.min(MAXL, dur), s, top: sel ? sel.value : '', note: $('#plN', dd).value.trim().slice(0, 120) });
        closeDlg(); renderTab(); toast(`Návrh odeslán – čeká na potvrzení (${nameOf(me.id === kid.id ? withId : kid.id)}).`);
      };
    }, 'Učení');
  }
  function dlgSet(kid) {
    const tt = ttOf(kid.id), g = groupsOf(tt), par = partners(tt, kid.id);
    const adults = profilesList().filter(x => x.id !== kid.id);
    const st = Object.assign({}, g); let parSel = par.slice(), flip = !!tt.flip;
    const curW = parity(tt, today());
    openDlg(`<h2>${ic('book')} Rozvrh – ${esc(kid.name)}</h2><p class="small mut" style="margin-top:4px">7.A, ZŠ Dobříš. Vyberte skupiny – podle nich se ukazují hodiny a počítá konec vyučování.</p>
      ${GROUPS.map(([k, t, opts]) => `<p class="small mut" style="margin:12px 0 6px">${esc(t)}</p><div class="seg" data-g="${k}">${opts.map(([v, l]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${String(g[k] || '') === v}">${esc(l)}</button>`).join('')}</div>`).join('')}
      <p class="small mut" style="margin:12px 0 6px">Tento týden je (kvůli informatice a volitelným předmětům)</p><div class="seg" id="ssW"><button type="button" data-v="S" aria-pressed="${curW === 'S'}">sudý</button><button type="button" data-v="L" aria-pressed="${curW === 'L'}">lichý</button></div>
      <h3 style="margin-top:18px">Kdo se ${esc(sSe(kid.name))} učí</h3><p class="small mut">Těm přijde, že má písemku, a s nimi se plánuje učení.</p>
      <div class="seg" id="ssP">${adults.map(x => `<button type="button" data-v="${esc(x.id)}" aria-pressed="${parSel.includes(x.id)}">${esc(x.name)}</button>`).join('')}</div>
      <h3 style="margin-top:18px">Prázdniny</h3><p class="small mut">Svátky, Vánoce, Velikonoce a léto aplikace zná. Jarní nebo podzimní prázdniny nastavte tady – do té doby se nebude ptát.</p>
      <div class="row" style="gap:10px;margin-top:6px"><input class="inp" type="date" id="ssPause" value="${esc(tt.pause || '')}" style="width:auto"><button type="button" class="btn sm ghost" id="ssPauseX">Bez pauzy</button></div>
      <div class="acts"><button class="btn ghost" id="ssDel">${ic('trash')} Odebrat rozvrh</button><button class="btn" id="ssOk">${ic('check')} Uložit</button></div>`, dd => {
      $$('[data-g]', dd).forEach(sg => $$('[data-v]', sg).forEach(b => { b.onclick = () => { st[sg.dataset.g] = b.dataset.v; $$('[data-v]', sg).forEach(x => x.setAttribute('aria-pressed', String(x === b))); }; }));
      $$('#ssW [data-v]', dd).forEach(b => { b.onclick = () => { flip = (isoWeek(today()) % 2 === 0) !== (b.dataset.v === 'S'); $$('#ssW [data-v]', dd).forEach(x => x.setAttribute('aria-pressed', String(x === b))); }; });
      $$('#ssP [data-v]', dd).forEach(b => { b.onclick = () => { const v = b.dataset.v; parSel = parSel.includes(v) ? parSel.filter(x => x !== v) : parSel.concat(v); b.setAttribute('aria-pressed', String(parSel.includes(v))); }; });
      $('#ssPauseX', dd).onclick = () => { $('#ssPause', dd).value = ''; };
      $('#ssOk', dd).onclick = () => { put(Object.assign(tt, { g: st, par: parSel, flip, pause: $('#ssPause', dd).value || '', ok: 1 })); lsSet('jx1:skci', ''); closeDlg(); renderTab(); toast('Rozvrh je nastavený.'); };
      $('#ssDel', dd).onclick = () => { closeDlg(); confirmDlg(`Odebrat rozvrh – ${kid.name}?`, 'Zmizí rozvrh i otázky po škole. Úkoly a domluvené učení zůstanou.', 'Odebrat', () => { drop(tt.id); renderTab(); }, 'Nechat', true); };
    }, 'Rozvrh');
  }

  /* ---------- pomoc a přezkoušení ---------- */
  function openSubj(s) {
    const m = MOD[s]; if (!m) return false;
    const p = CUR(); if (!p) return false;
    if (m === 'en' || m === 'de') { if (!p.langs.includes(m)) p.langs = p.langs.concat(m); switchLang(m); V.tab = 'review'; renderTab(); return true; }
    switchLang(m); return true;
  }
  /* „Přezkoušet“: dítě rovnou procvičuje; babička nebo rodič mu to pošle do telefonu */
  function quiz(o, auto) {
    const me = CUR(); if (!me) return;
    if (me.id !== o.for) {
      const t = topicTitle(o.s, o.top);
      note('qz-' + o.id.slice(3) + '-' + Date.now().toString(36), o.for, 'test', `✍️ ${me.name}: přezkoušení z ${SUBJ2[o.s] || o.s}`, `${t || 'Krátké procvičení'} – klepni a začni.`)
        .then(ok => toast(ok ? `Posláno – ${nameOf(o.for)} dostane upozornění.` : `Upozornění teď poslat nejde. Ať si ${nameOf(o.for)} otevře Škola → Přezkoušet.`)); return;
    }
    const m = MOD[o.s], ttl = `${o.k === 'zk' ? 'Zkoušení' : 'Písemka'} z ${SUBJ2[o.s] || o.s}`;
    if (o.pn && typeof Pis !== 'undefined') {
      const M0 = m && MODS[m];
      if (M0 && o.top && M0.TOP && M0.TOP[o.top]) { openDlg(`<h2>Z čeho přezkoušet?</h2><div class="acts" style="flex-direction:column;align-items:stretch;gap:8px"><button class="btn" id="qzT">📘 Otázky z aplikace: ${esc(topicTitle(o.s, o.top))}</button><button class="btn ghost" id="qzN">📝 Test z poznámek ze sešitu</button></div>`, d => { $('#qzT', d).onclick = () => { closeDlg(); if (openSubj(o.s)) setTimeout(() => M0.practice(o.top), 60); }; $('#qzN', d).onclick = () => Pis.open(o.pn, ttl); }, 'Přezkoušet'); return; }
      Pis.open(o.pn, ttl); return;
    }
    if (!m) { if (!auto) toast(`Na ${SUBJ[o.s] || o.s} v aplikaci zatím nejsou otázky. Vlož u písemky poznámky ze sešitu (test z poznámek) nebo si domluv učení.`); return; }
    if (!openSubj(o.s)) return;
    if (o.top === 'pozn' && typeof Pz !== 'undefined') { setTimeout(() => Pz.open('test'), 60); return; }
    const M = MODS[m]; if (M && o.top && M.TOP && M.TOP[o.top]) setTimeout(() => M.practice(o.top), 60);
  }
  /* „Naučit se“ před písemkou: učivo tématu po kouscích a hned si ho vybavit; rodič nebo babička to pošle do telefonu */
  const learnMod = o => { const m = MOD[o.s], M = m && MODS[m]; return M && M.learn && o.top && M.TOP && M.TOP[o.top] ? M : null; };
  const canLearn = o => !!learnMod(o) || (o.top === 'pozn' && typeof Pz !== 'undefined');
  function learnFor(o) {
    const me = CUR(); if (!me) return;
    if (me.id !== o.for) {
      const t = topicTitle(o.s, o.top);
      note('nl-' + o.id.slice(3) + '-' + Date.now().toString(36), o.for, 'test', `📖 ${me.name}: nauč se na ${o.k === 'zk' ? 'zkoušení' : 'písemku'} z ${SUBJ2[o.s] || o.s}`, `${t || 'Učivo'} – v Škole klepni na Naučit se.`)
        .then(ok => toast(ok ? `Posláno – ${nameOf(o.for)} dostane upozornění.` : `Upozornění teď poslat nejde. Ať si ${nameOf(o.for)} otevře Škola → Naučit se.`)); return;
    }
    if (o.top === 'pozn' && typeof Pz !== 'undefined') { openSubj(o.s); setTimeout(() => Pz.open('learn'), 60); return; }
    const M = learnMod(o); if (M && openSubj(o.s)) setTimeout(() => M.learn(o.top), 60);
  }
  function helpFor(o) {
    if (o.top === 'pozn' && typeof Pz !== 'undefined') { openSubj(o.s); setTimeout(() => Pz.open('learn'), 60); return; }
    if (MOD[o.s] && MODS[MOD[o.s]]) { openSubj(o.s); const M = MODS[MOD[o.s]], t = nowTopic(o.for, o.s); if (t && M.howTo) setTimeout(() => M.howTo(t.id), 60); return; }
    if (typeof Foto !== 'undefined' && ACT.foto) { ACT.foto({ dataset: { subj: 'auto' } }); return; }
    toast('Vyfoť úlohu na rozcestníku (Vyfotit úlohu) – aplikace pozná, o co jde.');
  }

  /* ---------- akce ---------- */
  const kidOf = () => childFor(CUR());
  const acts = {
    skNew(el) { const pid = el.dataset.id; if (!S.profiles[pid]) return; put({ id: cid('tt', pid), t: 'tt', for: pid, g: Object.assign({}, G0), par: [], flip: false, pause: '', ok: 0 }); V.skKid = pid; renderTab(); setTimeout(() => dlgSet(S.profiles[pid]), 200); },
    skKid(el) { V.skKid = el.dataset.id; renderTab(); },
    skSet() { const k = kidOf(); if (k) dlgSet(k); },
    skHw(el) { const k = kidOf(); if (!k) return; if (el.dataset.v === 'no') { setCi(k.id, today(), { hw: 'no' }); renderTab(); } else dlgHw(k); },
    skTs(el) { const k = kidOf(); if (!k) return; if (el.dataset.v === 'no') { setCi(k.id, today(), { ts: 'no' }); renderTab(); toast('Paráda, tak volno. 🎉'); } else dlgTest(k, el.dataset.v); },
    skDone(el) { const c = S.custom[el.dataset.id]; if (!c) return; put(Object.assign(c, { done: now() })); renderTab(); toast(c.t === 'ts' ? 'Odškrtnuto. Ať se daří!' : 'Úkol je hotový. 👍'); },
    skQuiz(el) { const c = S.custom[el.dataset.id]; if (c) quiz(c); },
    skHelp(el) { const c = S.custom[el.dataset.id]; if (c) helpFor(c); },
    skLearn(el) { const c = S.custom[el.dataset.id]; if (c) learnFor(c); },
    skPrep(el) { const k = kidOf(), s = el.dataset.s; if (!k) return; if (CUR().id !== k.id) { quiz({ id: 'sk-pp-' + s, for: k.id, s, top: (nowTopic(k.id, s) || {}).id || '' }); return; } const t = nowTopic(k.id, s); openSubj(s); const M = MODS[MOD[s]]; if (t && M && M.practice) setTimeout(() => M.practice(t.id), 60); },
    skPlan(el) { const k = kidOf(); if (!k) return; const c = el.dataset.id ? S.custom[el.dataset.id] : null; dlgPlan(k, c ? { s: c.s, top: c.top, note: `${c.k === 'zk' ? 'zkoušení' : 'písemka'} ${dayLabel(fromIso(c.d))}` } : null); },
    skPlanEd(el) { const k = kidOf(), c = S.custom[el.dataset.id]; if (k && c) dlgPlan(k, null, c); },
    skOk(el) { acceptPlan(el.dataset.id); renderTab(); toast('Potvrzeno – připomenu se 10 minut předem.'); },
    skCancel(el) { confirmDlg('Zrušit učení?', 'Druhému přijde, že je zrušené.', 'Zrušit učení', () => { cancelPlan(el.dataset.id); renderTab(); }, 'Nechat', true); },
    skGoPl(el) { const c = S.custom[el.dataset.id]; if (c) quiz(c); },
    skWatch() { if (typeof Live === 'undefined') return; const k = kidOf(), x = Object.values(Live.peers || {}).find(pp => pp.pid === (k && k.id)); if (x) ACT.liveWatch({ dataset: { dev: x.dev } }); else toast(`${k ? k.name : 'Dítě'} teď nemá aplikaci otevřenou.`); },
    skCell(el) { const h = HOURS[+el.dataset.h]; toast(`${SUBJ[el.dataset.s] || el.dataset.s} · ${h[0]}–${h[1]} · ${el.dataset.t}, ${el.dataset.r}${el.dataset.ch ? ' · ZMĚNA: ' + el.dataset.ch : ''}${el.dataset.pk ? ' · PÍSEMKA' + (el.dataset.pk !== 'písemka' ? ': ' + el.dataset.pk : '') : ''}${el.dataset.th ? ' · téma: ' + el.dataset.th : ''}`); },
    skTab(el) { V.skTab = el.dataset.v || 'prehled'; renderTab(); window.scrollTo(0, 0); },
    /* z Domů: Škola konkrétního dítěte rovnou na vybrané záložce */
    skGo(el) {
      const id = el.dataset.id, v = el.dataset.v || 'prehled', setup = v === 'nastavit' && id && S.profiles[id] && !ttOf(id);
      if (id && S.profiles[id]) V.skKid = id;
      V.skTab = setup ? 'prehled' : v; if ($('#dlg').firstChild) closeDlg();
      V.lang = 'hub'; V.tab = 'skola'; render(); window.scrollTo(0, 0);
      if (setup) acts.skNew({ dataset: { id } });
    },
    skSubj(el) { const k = kidOf(); if (k) dlgSubj(k, el.dataset.id); },
    skMsg(el) { const k = kidOf(), D = k && bkOf(k), m = D && ((D.msg || []).find(x => x.id === el.dataset.id) || (D.nb || []).find(x => x.id === el.dataset.id)); if (!m) return; const nb = (D.nb || []).includes(m); openDlg(`<h2>${esc(m.ti)}</h2><p class="small mut">${nb ? 'Nástěnka třídy · ' : msgK(m) ? esc(msgK(m)[2]) + ' · ' : ''}${esc(m.from)} · ${esc(dshort(m.d))} ${esc(ktime(m.d))}</p><div class="bkmsg">${linkify(esc(m.tx)).replace(/\n/g, '<br>')}</div>${m.att ? `<p class="small mut">Příloh: ${m.att} – otevřete v Bakalářích.</p>` : ''}${m.conf ? '<p class="small">Zpráva čeká na potvrzení – potvrdit jde v Bakalářích.</p>' : ''}<div class="acts"><button class="btn" data-act="dlgClose">Zavřít</button></div>`, null, m.ti); },
    skBkHw(el) { const k = kidOf(), D = k && bkOf(k), h = D && (D.hw || []).find(x => x.id === el.dataset.id); if (!h) return; const s = appS(h.s, h.sn); openDlg(`<div class="row" style="gap:10px;align-items:center">${schip(s)}<h2 class="grow">Úkol – ${esc(SUBJ[s] || h.sn || h.s)}</h2></div><p class="small mut">Zadáno ${esc(dshort(h.a))} · odevzdat ${esc(dshort(h.e || h.a))}</p><div class="bkmsg">${esc(h.txt).replace(/\n/g, '<br>')}</div>${h.note ? `<p class="small mut">${esc(h.note)}</p>` : ''}${h.att ? `<p class="small mut">Příloh: ${h.att} – otevřete v Bakalářích.</p>` : ''}<div class="acts">${typeof Foto !== 'undefined' ? `<button class="btn ghost" data-act="foto" data-subj="auto">${ic('device')} Vyfotit a pomoct</button>` : ''}<button class="btn" data-act="dlgClose">Zavřít</button></div>`, null, 'Úkol'); },
    skPractice(el) { const k = kidOf(), s = el.dataset.s, top = el.dataset.top || ''; if (!k || !MOD[s]) return; if ($('#dlg').firstChild) closeDlg(); if (CUR().id !== k.id) { quiz({ id: 'sk-pr-' + fold(s), for: k.id, s, top: top || (nowTopic(k.id, s) || {}).id || '' }); return; } if (!openSubj(s)) return; if (top === 'pozn' && typeof Pz !== 'undefined') { setTimeout(() => Pz.open(), 60); return; } const M = MODS[MOD[s]], t = top || (nowTopic(k.id, s) || {}).id; if (M && t && M.TOP && M.TOP[t]) setTimeout(() => M.practice(t), 60); },
    skPlanSug(el) { const k = kidOf(); if (k) dlgPlan(k, { s: el.dataset.s, dur: +el.dataset.dur || MAXL }); },
    async skPush(el) { el.disabled = true; try { await pushOn(); toast('Upozornění jsou zapnutá.'); } catch (e) { toast(e.message || 'Nepovedlo se.'); } renderTab(); },
    skPushNo() { lsSet('jx1:skpushno', '1'); renderTab(); }
  };
  function open() { if (!CUR()) { V.after = 'skola'; return; } if ($('#dlg').firstChild) closeDlg(); V.lang = 'hub'; V.tab = 'skola'; render(); window.scrollTo(0, 0); }
  function init() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}; if (d.jx === 'open' && /skola/.test(d.url || '')) open(); });
    /* po uložení školních věcí ať se ostatní telefony hned stáhnou novou verzi */
    BUS.addEventListener('sync', () => { if (dirty && !Sync.err && !Sync.busy) { dirty = false; if (typeof Live !== 'undefined' && Live.nudge) Live.nudge(); } });
    setInterval(() => {
      if (!CUR() || V.lang !== 'hub' || document.visibilityState !== 'visible' || $('#dlg').firstChild || $('#layer').firstChild) return;
      if (V.tab === 'skola') renderTab();
      else if (V.tab === 'home' && typeof homeTileHTML === 'function') {
        const t = $('#home-skola'); if (t) { const h = homeTileHTML('skola'); if (h && t.outerHTML !== h) t.outerHTML = h; }
        /* přehledy dětí na Domů: ve škole, pauza, po škole */
        $$('.kidov[id^="kidov-"]').forEach(sec => { const kid = S.profiles[sec.id.slice(6)]; if (!kid || kid.deleted) return; const prev = KH[kid.id], h = homeKidHTML(CUR(), kid); if (h && h !== prev) sec.outerHTML = h; });
      }
    }, 60000);
    setTimeout(() => { if (kids().length) { scheduleCheckins(); registerDev(); } }, 5000);
  }
  /* dlaždice Škola na Domů: co je teď nejdůležitější (nejvýš dva řádky) */
  const capS = t => (t ? t.charAt(0).toLocaleUpperCase('cs') + t.slice(1) : t);
  const hmAt = t => { const d = new Date(t); return hhmm(d.getHours() * 60 + d.getMinutes()); };
  function homeInfo(p) {
    const kid = childFor(p);
    if (!kid) return { sub: '', lines: [{ t: 'Rozvrh a příprava do školy' }], n: 0 };
    const tt = ttOf(kid.id), isKid = p.id === kid.id, f = [], d = today(), m = minNow(), e = endOf(tt, d), sa = e == null ? null : e + BREAK;
    const pls = plList(kid.id), wait = pls.filter(o => o.st === 'nav' && !o.ok[p.id] && (p.id === o.for || p.id === o.with));
    wait.forEach(o => f.push({ t: `Potvrdit učení: ${dayLabel(new Date(o.at))} v ${hmAt(o.at)}`, hot: true }));
    const D = bkOf(kid), nm = D ? recent(D, 2) : [];
    if (nm.length) { const x = (D.subj || {})[nm[0].s] || {}; f.push({ t: nm.length === 1 ? `Nová známka: ${nm[0].t} z ${SUBJ2[appS(x.a, x.n)] || x.n || nm[0].s}` : `Nové známky: ${nm.slice(0, 4).map(m => `${((D.subj || {})[m.s] || {}).a || m.s} ${m.t}`).join(', ')}`, hot: true }); }
    let ask = false;
    if (e != null && !paused(tt, d) && m >= e) {
      const ci = ciOf(kid.id, d);
      if (!ci.done && (!ci.hw || !ci.ts) && m >= sa) { ask = isKid; f.push(isKid ? { t: 'Odpověz: úkoly a písemky', hot: true } : { t: 'Úkoly a písemky: zatím bez odpovědi' }); }
    }
    const okp = pls.find(o => o.st === 'ok' && iso(new Date(o.at)) === iso(d));
    if (okp) f.push({ t: `Učení dnes v ${hmAt(okp.at)} (${nameOf(okp.for)} a ${nameOf(okp.with)})` });
    const at = allTests(kid, D)[0];
    if (at) { const dl = dayLabel(fromIso(at.d)); f.push({ t: capS(`${dl} ${at.own && at.own.k === 'zk' ? 'zkoušení' : 'písemka'} z ${SUBJ2[at.s] || (at.bk && at.bk.sn) || at.s}`), hot: dl === 'dnes' || dl === 'zítra' }); }
    const hw = hwList(kid.id).length;
    if (hw) f.push({ t: `${hw} ${plural(hw, 'úkol', 'úkoly', 'úkolů')} k dodělání` });
    f.push({ t: dayState(tt) });
    return { sub: isKid ? '' : kid.name, lines: f.slice(0, 2), n: wait.length + (ask ? 1 : 0) };
  }
  /* jedna věta, kde dítě dnes je: ve škole, na pauze, po škole, prázdniny */
  function dayState(tt) {
    const d = today(), m = minNow(), e = endOf(tt, d), sa = e == null ? null : e + BREAK;
    if (paused(tt, d)) return 'Prázdniny';
    if (e == null) return holiday(d) ? capS(holiday(d)) : 'Dnes není škola';
    const ls = lessonsOn(tt, d), first = ls.findIndex(Boolean);
    return m < mins(HOURS[first][0]) ? `Škola dnes ${HOURS[first][0]}–${hhmm(e)}` : m < e ? `Ve škole do ${hhmm(e)}` : m < sa ? `Pauza do ${hhmm(sa)}` : 'Po škole: úkoly a příprava';
  }
  /* Domů: přehledy dítěte (Max) – kde dnes je, čtyři čísla a cesty do Přehledu, Známek, Učení a Rozvrhu.
     Rodiče a babička vidí všechny děti, dítě jen sebe. */
  function kidCard(p, kid) {
    const tt = ttOf(kid.id), isKid = p.id === kid.id, id = esc(kid.id);
    const head = sub => `<div class="kidhd">${avatar(kid)}<div class="grow"><h2>${isKid ? 'Moje přehledy' : `Přehledy – ${esc(kid.name)}`}</h2><p class="small mut">${esc(sub)}</p></div><button class="pill" data-act="skGo" data-id="${id}" data-v="prehled">${ic('book')} Škola</button></div>`;
    if (!tt) return `<section class="kidov" id="kidov-${id}">${head(isKid ? 'Škola zatím není nastavená' : `${kid.name}: škola zatím není nastavená`)}<div class="notice">${ic('book')}<div class="grow"><b>Rozvrh 7.A a přehledy</b><p class="small mut">Po nastavení rozvrhu tu bude Přehled, Známky z Bakalářů, čas učení a Rozvrh.</p></div><button class="btn sm" data-act="skGo" data-id="${id}" data-v="nastavit">Nastavit</button></div></section>`;
    const D = bkOf(kid), zn = typeof Acct === 'undefined' || Acct.can('znamky');
    HV = hvOf(D);
    const tabs = [['prehled', 'Přehled'], ['znamky', 'Známky'], ['uceni', 'Učení'], ['rozvrh', 'Rozvrh']].filter(([k]) => zn || k !== 'znamky');
    return `<section class="kidov" id="kidov-${id}">${head(dayState(tt))}${kpisHTML(p, kid, tt, D, kid.id)}<nav class="kidtabs" aria-label="Přehledy – ${esc(kid.name)}">${tabs.map(([k, t]) => `<button data-act="skGo" data-id="${id}" data-v="${k}">${t}${ic('next')}</button>`).join('')}</nav></section>`;
  }
  /* naposledy vykreslené přehledy na Domů: obnoví se jen tehdy, když se opravdu změní */
  const KH = {};
  function homeKidHTML(p, kid) { const h = kidCard(p, kid); KH[kid.id] = h; return h; }
  const attention = p => { try { return homeInfo(p).n; } catch (e) { return 0; } };
  /* záložka Škola: kde je dítě (a babička, rodiče); u rodiny bez dětí se neukazuje */
  const visible = () => kids().length > 0 || profilesList().some(x => x.age !== 'adult');
  return { view, acts, init, open, visible, wantsPush, pushOn, pushOff, srvOk: () => srv !== 'off', kids, homeInfo, homeKidHTML, attention, bkOf, bagFor, plansOn, _: { appS, markNum, subjStats, overall, trend, bkTests, allTests, recent, finOf, lessonsOn, endOf, studyAt, parity, holiday, isoWeek, T7A, setFake: t => { fake = t; }, scheduleCheckins, proposePlan, acceptPlan, ttOf, nextSchoolDay, dayLabel, topicSelect, addTest, topicTitle } };
})();
