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
  const COL = { M: '#6a3fd2', F: '#0b7285', Čj: '#12805c', D: '#a4561a', Aj: '#2050d6', Tv: '#e8590c', Př: '#4f8a10', Inf: '#1098ad', Pv: '#795548', Z: '#2b8a3e', KAj: '#2050d6', SČj: '#12805c',
    Dom: '#d9480f', Prg: '#0ca678', Vč: '#ae3ec9', Hv: '#c2255c', Ov: '#5c7cfa', Frj: '#364fc7', Nj: '#d7261e', Rj: '#c92a2a', Vv: '#ae3ec9' };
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
    const p = CUR(); if (!p || !Sync.linked || typeof Remind === 'undefined' || srv === 'off') return false;
    const id = Remind.ident(); if (!id || (!wantsPush() && !force)) return false;
    if (!force && regFor === p.id + id.dev) return true;
    try { const ok = await Sync.rpc('expres_fam_dev', { p_dev: id.dev, p_secret: id.secret, p_code: Sync.code, p_pid: p.id }); if (ok) regFor = p.id + id.dev; return !!ok; } catch (e) { return false; }
  }
  async function pushOn() {
    if (!Sync.linked) throw new Error('Nejdřív propojte telefon s rodinou (Rodina → Odkaz).');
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
  function addTest(pid, s, k, top, note2, d) {
    const o = put({ id: cid('ts', uid()), t: 'ts', for: pid, s, k, top: top || '', note: String(note2 || '').slice(0, 200), d: iso(d), done: 0, by: (CUR() || {}).id || '', at: now() });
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
        <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">${kind === 'ts' ? `<button class="btn sm" data-act="skQuiz" data-id="${esc(c.id)}">${ic('spark')} Přezkoušet</button><button class="btn sm ghost" data-act="skPlan" data-id="${esc(c.id)}">${ic('people')} Učení</button>` : `<button class="btn sm ghost" data-act="skHelp" data-id="${esc(c.id)}">${ic('spark')} Pomoct</button>`}<button class="icon-btn" data-act="skDone" data-id="${esc(c.id)}" aria-label="Hotovo">${ic('check')}</button></div></div>`;
    };
    return `<section class="sec"><h2>Úkoly a písemky</h2><div class="sklist">${ts.map(c => row(c, 'ts')).join('')}${hw.map(c => row(c, 'hw')).join('')}</div>${isKid ? '' : `<p class="small mut" style="margin-top:6px">„Přezkoušet“ pošle procvičování přímo do telefonu – ${esc(kid.name)} dostane upozornění.</p>`}</section>`;
  }
  function prepHTML(tt, kid) {
    const d = today(), nx = (endOf(tt, d) != null && minNow() < endOf(tt, d)) ? d : nextSchoolDay(tt, d); if (!nx) return '';
    const subs = [...new Set(lessonsOn(tt, nx).filter(Boolean).map(l => l.s))];
    const learn = subs.filter(s => MOD[s] && MODS[MOD[s]]), pack = [...new Set(subs.filter(s => PACK[s]).map(s => PACK[s]))];
    return `<section class="sec"><h2>Na ${esc(dayLabel(nx))}</h2><div class="skday">${subs.map(chip).join('')}</div>
      ${learn.length ? `<div class="skprep">${learn.map(s => { const t = nowTopic(kid.id, s); return `<button class="skpb" data-act="skPrep" data-s="${esc(s)}"><span class="grow"><b>${esc(SUBJ[s])}</b><span class="small mut">${t ? 'Teď ve škole: ' + esc(t.t) : 'Krátké opakování'}</span></span>${ic('next')}</button>`; }).join('')}</div>` : ''}
      ${pack.length ? `<p class="small mut" style="margin-top:8px">Nezapomeň: ${esc(pack.join(', '))}.</p>` : ''}</section>`;
  }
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
  function gridHTML(tt) {
    const d0 = today(), wd = (d0.getDay() + 6) % 7, mon = addDays(d0, -Math.min(wd, 6) + (wd > 4 ? 7 : 0));
    const m = minNow(), w = parity(tt, mon);
    return `<section class="sec"><div class="row"><h2 class="grow">Rozvrh</h2><span class="small mut">${w === 'S' ? 'sudý' : 'lichý'} týden</span></div><div class="sktt" role="table">
      <div class="r h" role="row"><span></span>${HOURS.map((h, i) => `<span role="columnheader">${i + 1}<small>${h[0]}</small></span>`).join('')}</div>
      ${DAYS.map((dn, i) => { const d = addDays(mon, i), ls = lessonsOn(tt, d), td = iso(d) === iso(d0); return `<div class="r${td ? ' td' : ''}" role="row"><span class="dn">${dn}</span>${HOURS.map((h, j) => { const l = ls[j]; const cur = td && l && m >= mins(h[0]) && m < mins(h[1]); return l ? `<button class="c${cur ? ' cur' : ''}" style="--k:${COL[l.s] || '#6b7280'}" data-act="skCell" data-s="${esc(l.s)}" data-t="${esc(l.t)}" data-r="${esc(l.r)}" data-h="${j}" aria-label="${esc(SUBJ[l.s] || l.s)}, ${h[0]}">${esc(l.s)}</button>` : '<span class="c e"></span>'; }).join('')}</div>`; }).join('')}
    </div></section>`;
  }
  function setupHTML(p) {
    const cand = profilesList().filter(x => x.age !== 'adult');
    return `<h1>Škola</h1><section class="card sec"><h2>${ic('book')} Rozvrh a příprava do školy</h2>
      <p class="small mut" style="margin-top:6px">Přehled hodin na každý den, po škole otázka na úkoly a písemky (vždy až po 2 hodinách pauzy), příprava na zítra a společné plánování učení s babičkou. Rozvrh 7.A ze ZŠ Dobříš je připravený.</p>
      ${cand.length ? `<div class="row wrap" style="margin-top:12px">${cand.map(x => `<button class="btn" data-act="skNew" data-id="${esc(x.id)}">${ic('plus')} Rozvrh 7.A pro: ${esc(x.name)}</button>`).join('')}</div>` : `<p class="small" style="margin-top:10px">Nejdřív v Rodině přidejte dítě (věk dítě nebo teenager).</p>`}</section>`;
  }
  function view(p) {
    const kid = childFor(p); if (!kid) return setupHTML(p);
    const tt = ttOf(kid.id), isKid = p.id === kid.id, ks = kids();
    const push = Sync.linked && srv === 'ok' && typeof Remind !== 'undefined' && !wantsPush() && (isKid || partners(tt, kid.id).includes(p.id)) && lsGet('jx1:skpushno') !== '1';
    setTimeout(() => { scheduleCheckins(); registerDev(); }, 50);
    return `<div class="row"><h1 class="grow">Škola${isKid ? '' : ' – ' + esc(kid.name)}</h1><button class="icon-btn" data-act="skSet" aria-label="Nastavení rozvrhu">${ic('cog')}</button></div>
      ${ks.length > 1 ? `<div class="shopwhere">${ks.map(k => `<button data-act="skKid" data-id="${esc(k.id)}" aria-pressed="${k.id === kid.id}">${esc(k.name)}</button>`).join('')}</div>` : ''}
      ${tt.ok ? '' : `<div class="notice">${ic('edit')}<div class="grow"><b>Zkontrolujte skupiny</b><p class="small mut">Angličtina, přírodopis, druhý jazyk a volitelné předměty – podle nich se počítá konec vyučování.</p></div><button class="btn sm" data-act="skSet">Nastavit</button></div>`}
      ${push ? `<div class="notice">${ic('bolt')}<div class="grow"><b>Upozornění na tomhle telefonu</b><p class="small mut">${isKid ? 'Po pauze se aplikace ozve kvůli úkolům a písemkám; přijdou i návrhy učení.' : `Přijde, když má ${esc(kid.name)} písemku a když navrhne učení.`}</p></div><button class="btn sm" data-act="skPush">Zapnout</button><button class="icon-btn" data-act="skPushNo" aria-label="Nechci">${ic('x')}</button></div>` : ''}
      ${statusHTML(tt, kid, isKid)}
      ${ciHTML(tt, kid, isKid)}
      ${listHTML(tt, kid, isKid)}
      ${plansHTML(tt, kid, p)}
      ${prepHTML(tt, kid)}
      ${gridHTML(tt)}`;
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
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="skTsOk">${ic('check')} Uložit</button></div>`, dd => {
      $$('#skTsS [data-s]', dd).forEach(b => { b.onclick = () => { s = b.dataset.s; $$('#skTsS [data-s]', dd).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#skTopW', dd).innerHTML = topicSelect(s, kid.id); }; });
      $('#skTsOk', dd).onclick = () => {
        if (!s) { toast('Vyber předmět.'); return; }
        const sel = $('#skTop', dd), when = subs.includes(s) ? nx : nextLessonOf(tt, s, d);
        const o = addTest(kid.id, s, k, sel ? sel.value : '', $('#skTsN', dd).value, when); setCi(kid.id, d, { ts: 'yes' }); closeDlg(); renderTab();
        const who = partners(tt, kid.id).map(nameOf).join(' a ');
        if (MOD[s] && MODS[MOD[s]]) confirmDlg('Přezkoušet hned?', `${who ? who + ' to uvidí v aplikaci. ' : ''}Pár otázek${o.top ? ' na téma „' + topicTitle(s, o.top) + '“' : ''} a uvidíš, co ještě zopakovat.`, 'Přezkoušet', () => quiz(o), 'Později');
        else toast(who ? `Uloženo. ${who} to uvidí – domluvte si učení.` : 'Uloženo.');
      };
    }, 'Písemka');
  }
  function dlgPlan(kid, pre, edit) {
    const tt = ttOf(kid.id), me = CUR(), ps = partners(tt, kid.id);
    const isKid = me.id === kid.id;
    let withId = edit ? edit.with : isKid ? ps[0] : me.id, dur = edit ? edit.dur : MAXL, s = (edit && edit.s) || (pre && pre.s) || '', top = (edit && edit.top) || (pre && pre.top) || '';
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
    const m = MOD[o.s];
    if (!m) { if (!auto) toast(`Na ${SUBJ[o.s] || o.s} v aplikaci zatím nejsou otázky. Domluv si učení s babičkou.`); return; }
    if (!openSubj(o.s)) return;
    if (o.top === 'pozn' && typeof Pz !== 'undefined') { setTimeout(() => Pz.open('test'), 60); return; }
    const M = MODS[m]; if (M && o.top && M.TOP && M.TOP[o.top]) setTimeout(() => M.practice(o.top), 60);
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
    skPrep(el) { const k = kidOf(), s = el.dataset.s; if (!k) return; if (CUR().id !== k.id) { quiz({ id: 'sk-pp-' + s, for: k.id, s, top: (nowTopic(k.id, s) || {}).id || '' }); return; } const t = nowTopic(k.id, s); openSubj(s); const M = MODS[MOD[s]]; if (t && M && M.practice) setTimeout(() => M.practice(t.id), 60); },
    skPlan(el) { const k = kidOf(); if (!k) return; const c = el.dataset.id ? S.custom[el.dataset.id] : null; dlgPlan(k, c ? { s: c.s, top: c.top, note: `${c.k === 'zk' ? 'zkoušení' : 'písemka'} ${dayLabel(fromIso(c.d))}` } : null); },
    skPlanEd(el) { const k = kidOf(), c = S.custom[el.dataset.id]; if (k && c) dlgPlan(k, null, c); },
    skOk(el) { acceptPlan(el.dataset.id); renderTab(); toast('Potvrzeno – připomenu se 10 minut předem.'); },
    skCancel(el) { confirmDlg('Zrušit učení?', 'Druhému přijde, že je zrušené.', 'Zrušit učení', () => { cancelPlan(el.dataset.id); renderTab(); }, 'Nechat', true); },
    skGoPl(el) { const c = S.custom[el.dataset.id]; if (c) quiz(c); },
    skWatch() { if (typeof Live === 'undefined') return; const k = kidOf(), x = Object.values(Live.peers || {}).find(pp => pp.pid === (k && k.id)); if (x) ACT.liveWatch({ dataset: { dev: x.dev } }); else toast(`${k ? k.name : 'Dítě'} teď nemá aplikaci otevřenou.`); },
    skCell(el) { const h = HOURS[+el.dataset.h]; toast(`${SUBJ[el.dataset.s] || el.dataset.s} · ${h[0]}–${h[1]} · ${el.dataset.t}, ${el.dataset.r}`); },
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
      else if (V.tab === 'home' && typeof homeTileHTML === 'function') { const t = $('#home-skola'); if (t) { const h = homeTileHTML('skola'); if (h && t.outerHTML !== h) t.outerHTML = h; } }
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
    let ask = false;
    if (e != null && !paused(tt, d) && m >= e) {
      const ci = ciOf(kid.id, d);
      if (!ci.done && (!ci.hw || !ci.ts) && m >= sa) { ask = isKid; f.push(isKid ? { t: 'Odpověz: úkoly a písemky', hot: true } : { t: 'Úkoly a písemky: zatím bez odpovědi' }); }
    }
    const okp = pls.find(o => o.st === 'ok' && iso(new Date(o.at)) === iso(d));
    if (okp) f.push({ t: `Učení dnes v ${hmAt(okp.at)} (${nameOf(okp.for)} a ${nameOf(okp.with)})` });
    const ts = tsList(kid.id)[0];
    if (ts) { const dl = dayLabel(fromIso(ts.d)); f.push({ t: capS(`${dl} ${ts.k === 'zk' ? 'zkoušení' : 'písemka'} z ${SUBJ2[ts.s] || ts.s}`), hot: dl === 'dnes' || dl === 'zítra' }); }
    const hw = hwList(kid.id).length;
    if (hw) f.push({ t: `${hw} ${plural(hw, 'úkol', 'úkoly', 'úkolů')} k dodělání` });
    let st;
    if (paused(tt, d)) st = 'Prázdniny';
    else if (e == null) st = holiday(d) ? capS(holiday(d)) : 'Dnes není škola';
    else { const ls = lessonsOn(tt, d), first = ls.findIndex(Boolean); st = m < mins(HOURS[first][0]) ? `Škola dnes ${HOURS[first][0]}–${hhmm(e)}` : m < e ? `Ve škole do ${hhmm(e)}` : m < sa ? `Pauza do ${hhmm(sa)}` : 'Po škole: úkoly a příprava'; }
    f.push({ t: st });
    return { sub: isKid ? '' : kid.name, lines: f.slice(0, 2), n: wait.length + (ask ? 1 : 0) };
  }
  const attention = p => { try { return homeInfo(p).n; } catch (e) { return 0; } };
  /* záložka Škola: kde je dítě (a babička, rodiče); u rodiny bez dětí se neukazuje */
  const visible = () => kids().length > 0 || profilesList().some(x => x.age !== 'adult');
  return { view, acts, init, open, visible, wantsPush, kids, homeInfo, attention, _: { lessonsOn, endOf, studyAt, parity, holiday, isoWeek, T7A, setFake: t => { fake = t; }, scheduleCheckins, proposePlan, acceptPlan, ttOf, nextSchoolDay, dayLabel, topicSelect, addTest, topicTitle } };
})();
