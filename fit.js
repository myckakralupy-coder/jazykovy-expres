/* Rodinný expres – Fitness: tréninky pro každého podle věku, cíle a domácí posilovny.
   Data člena jsou v rodinných datech (S.custom, t: 'fit', id fit-<člen>): p nastavení (podle času pAt), w váhy, log tréninky,
   rm poslední váhy na cvicích, hs údaje z hodinek po dnech, pr rozběhnuté programy, dech dechová sezení. Každá položka má čas u,
   při slučování zařízení vyhraje novější a nic se neztratí (mergeFit v core.js). Vybavení posilovny je společné (fitgym).
   Trénink „roste s věkem“: etapa (ETAPY) určí počet sérií, opakování, tempo přidávání i to, co je zatím zamčené.
   Zdroje: ACSM 2026 (posilování dospělých), AAP 2020 (děti a dospívající), WHO 2020 (pohyb), EFSA 2013 (energie). */
'use strict';
const Fit = (() => {
  const { SV, EQ, EQG, X } = FitData, A = FitAnim.A, COL = '#5c8a0b';
  const now = () => Date.now(), pad2 = n => String(n).padStart(2, '0');
  const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  const today = () => dk(now());
  const addD = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dk(d); };
  const wdOf = k => (new Date(k + 'T12:00:00').getDay() + 6) % 7 + 1;                    /* 1 = pondělí */
  const diffD = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
  const WD = ['', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'], WDL = ['', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota', 'neděle'];
  const cz = (n, d) => (Math.round(n * 10 ** (d || 0)) / 10 ** (d || 0)).toLocaleString('cs-CZ');
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  const mins = s => { const m = Math.round(s / 60); return m < 1 ? `${Math.round(s)} s` : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}`; };
  const mss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; };

  /* ---------- kdo a jeho data ---------- */
  const prof = pid => { const x = S.profiles[pid]; return x && !x.deleted ? x : null; };
  const rid = pid => 'fit-' + pid;
  const rec = pid => { const r = S.custom[rid(pid)]; return r && !r.deleted ? r : null; };
  function ens(pid) { const id = rid(pid); let r = S.custom[id]; if (!r || r.deleted) r = S.custom[id] = { id, t: 'fit', lang: 'fit', for: pid, p: {}, pAt: 0, createdAt: now() }; for (const k of ['w', 'log', 'rm', 'hs', 'pr', 'dech']) if (!r[k]) r[k] = {}; return r; }
  const keep = r => touch(r);
  /* každý jen svoje: Fitness ukazuje vždycky toho, čí profil je otevřený – ani správce tu nevidí ostatní */
  const who = () => CURPID;
  const FEM = /(a|e|ie|y)$/i, isF = n => { const w = String(n || '').trim().split(/\s+/)[0].toLowerCase(); return SKL_ZEN.has(w) || /^(mami|babi|teta|ségra)$/.test(w) || (FEM.test(w) && !/^(táta|děda|honza|péťa|míša|jirka|kuba|míra|jarda|láďa|tonda|franta|standa|pepa|luboš|luca|sáša)$/.test(w)); };
  function age(pid) {
    const p = prof(pid), r = rec(pid), b = (r && r.p.by) || (p && /^\d{4}-\d{2}-\d{2}$/.test(p.bday || '') ? p.bday : '');
    if (b) { const B = new Date(b + 'T12:00:00'), n = new Date(); return n.getFullYear() - B.getFullYear() - (n.getMonth() < B.getMonth() || (n.getMonth() === B.getMonth() && n.getDate() < B.getDate()) ? 1 : 0); }
    if (r && r.p.vek) return r.p.vek; return !p || p.age === 'adult' ? 40 : p.age === 'teen' ? 13 : 9;
  }
  const MED = (f, a) => { const T = f ? [[8, 128, 26], [10, 139, 33], [12, 152, 42], [14, 161, 51], [16, 165, 56], [18, 167, 60], [40, 167, 68], [60, 164, 70], [90, 160, 68]] : [[8, 129, 27], [10, 140, 33], [12, 152, 42], [14, 166, 53], [16, 176, 64], [18, 180, 71], [40, 180, 85], [60, 177, 86], [90, 172, 80]]; let i = T.findIndex(q => a <= q[0]); if (i <= 0) return i ? T[T.length - 1] : T[0]; const p = T[i - 1], q = T[i], w = (a - p[0]) / (q[0] - p[0]); return [a, Math.round(p[1] + (q[1] - p[1]) * w), Math.round(p[2] + (q[2] - p[2]) * w)]; };
  const weights = pid => { const r = rec(pid); return Object.entries((r && r.w) || {}).filter(([, v]) => v && !v.x).map(([d, v]) => ({ d, kg: v.kg, bf: v.bf, src: v.src })).sort((a, b) => a.d.localeCompare(b.d)); };
  /* nastavení člena doplněné rozumnými výchozími hodnotami; set = člověk si je opravdu vyplnil */
  function P(pid) {
    const r = rec(pid), q = (r && r.p) || {}, a = age(pid), f = q.sex ? q.sex === 'f' : isF((prof(pid) || {}).name), W = weights(pid), md = MED(f, a), old = a >= 65, kid = a < 18;
    return Object.assign({ act: old ? 1 : kid ? 2 : 1, goal: kid ? 'kondice' : old ? 'zdravi' : 'zdravi', lv: 1, dny: a < 13 ? [2, 5] : old ? [1, 3, 5] : kid ? [2, 4, 6] : [1, 3, 5], min: old ? 25 : a < 13 ? 25 : kid ? 35 : 45, lim: [], jidlo: '' }, q, { f, sex: f ? 'f' : 'm', age: a, h: q.h || md[1], kg: W.length ? W[W.length - 1].kg : md[2], set: !!(q.h && W.length), kid, old });
  }
  function saveP(pid, o) { const r = ens(pid); r.p = Object.assign({}, r.p, o); r.pAt = now(); keep(r); }
  function addW(pid, kg, day, src) { const r = ens(pid); r.w[day || today()] = { kg: Math.round(kg * 10) / 10, src: src || '', u: now() }; keep(r); }
  const lookFor = pid => { const p = prof(pid) || {}, q = P(pid), l = q.look || {}, H = Fit3D.HAIRC; return { shirt: p.color || '#2a9d8f', f: q.f, kid: q.age < 11 ? 1 : q.age < 15 ? .7 : q.age < 17 ? .3 : 0, hair: l.hair || (q.age >= 65 ? (q.f ? 'kudrny' : 'kratke') : q.f ? 'dlouhe' : 'kratke'), hairc: H[l.hairc] || (q.age >= 65 ? H.seda : q.f ? H.tmavoblond : H.hneda), skin: Fit3D.SKIN[l.skin] || Fit3D.SKIN.svetla, glasses: l.gl == null ? q.age >= 65 : !!l.gl, slim: q.kid ? 1 : cl(1 + (q.kg / (q.h / 100) ** 2 - 25) * .012, .96, 1.12) }; };

  /* ---------- domácí posilovna (společná) ---------- */
  const GYM0 = ['podlozka', 'zidle', 'cinky', 'kettlebell', 'lavice', 'sklon', 'zebriny', 'hrazda', 'bradla', 'opora', 'trx', 'guma', 'smycka', 'gymball', 'pytel'];
  const gymRec = () => { const g = S.custom.fitgym; return g && !g.deleted ? g : null; };
  const has = e => { if (e === 'podlozka') return true; const g = gymRec(); if (!g || !g.eq || !g.eq[e]) return GYM0.includes(e); return !!g.eq[e].v; };
  function setG(k, v) { let g = S.custom.fitgym; if (!g || g.deleted) g = S.custom.fitgym = { id: 'fitgym', t: 'fitgym', lang: 'fit', eq: {}, createdAt: now() }; g.eq[k] = { v, u: now() }; touch(g); }
  const setEq = (e, v) => setG(e, v ? 1 : 0);
  /* skutečné váhy doma: čísla na kolečku nastavitelných jednoruček a jednotlivé kettlebelly (jde je opravit v Naší posilovně) */
  const DIAL0 = [5, 7, 9, 11, 13, 15, 18, 20, 22, 25, 27, 29, 31, 34, 36, 38, 40], KB0 = [10, 10], OSA = Array.from({ length: 97 }, (_, i) => 10 + i * 2.5), STROJ = Array.from({ length: 80 }, (_, i) => 2.5 + i * 2.5);
  const listOf = (k, d) => { const g = gymRec(), z = g && g.eq && g.eq[k]; return z && Array.isArray(z.v) && z.v.length ? z.v : d; }, dial = () => listOf('cinkyV', DIAL0), kbells = () => listOf('kbV', KB0);
  const WEI = /^(cinky|kettlebell|osa|kladka|peck|predkop|zakop|legpress)/;
  /* čím se dá cvik doma zatížit; prázdné = jde bez závaží */
  function gear(e) { if (!e.kg) return []; for (const q of e.eq) { const O = q.split('|'), h = O.filter(z => WEI.test(z) && has(z)); if (h.length) return h; } return e.opt && has('cinky') ? ['cinky'] : []; }
  function steps(g, e) { if (g === 'cinky') return dial(); if (g === 'kettlebell') { const K = kbells().slice().sort((a, b) => a - b); return [...new Set(e.h === 2 ? K.filter((k, i) => K[i + 1] === k || K[i - 1] === k) : K)]; } return g === 'osa' ? OSA : STROJ; }
  const eqOk = e => e.eq.every(q => q.split('|').some(has));
  const EQS = { cinky: 'jednoručky', osa: 'velká činka', sklon: 'šikmá lavice', lavice: 'lavice', stojany: 'stojany', kladkaH: 'horní kladka', kladkaD: 'spodní kladka', peck: 'motýlek', guma: 'guma', smycka: 'smyčka', trx: 'popruhy', opora: 'opěrka', pytel: 'pytel', bedna: 'bedýnka', kolecko: 'kolečko', mic: 'overball', zidle: 'židle' }, eqn = k => EQS[k] || EQ[k][0].toLowerCase();
  const eqTxt = e => (e.eq.length ? e.eq.map(q => { const L = q.split('|'), h = L.filter(has); return eqn(h[0] || L[0]); }).join(', ') : 'vlastní váha');
  const SVX = { prsa: 'Tlačí ruce před tělo. Dveře, kliky, objetí.', ramena: 'Zvedají paže do stran a nad hlavu.', biceps: 'Ohýbá loket. Tašky z nákupu, přitahování.', predlokti: 'Pevný stisk a jisté ruce.', bricho: 'Drží střed těla a chrání záda.', sikme: 'Otáčejí trup a drží rovnováhu.', kvad: 'Natahují koleno. Schody, dřep, kop do míče.', addukt: 'Stahují nohy k sobě a drží pánev.', trapez: 'Zvedají ramena a drží krk. Často ztuhlé od počítače.', zadram: 'Táhnou paže dozadu a narovnávají ramena.', stredzad: 'Stahují lopatky. Rovná záda u stolu.', lats: 'Největší sval zad. Shyby, šplh, veslování.', triceps: 'Natahuje loket. Dělá většinu objemu paže.', bedra: 'Drží záda při předklonu a zvedání.', hyzde: 'Nejsilnější sval v těle. Vstávání, schody, skok.', ham: 'Ohýbají koleno a brzdí při běhu.', lytka: 'Odraz, chůze, stoj na špičkách.' };

  /* ---------- etapy: jak trénink roste s věkem ---------- */
  const ETAPY = [
    { od: 0, n: 'Pohyb hrou', se: 2, re: [8, 12], pa: 45, rez: 4, txt: 'Obratnost, skákání, lezení a míčové hry. Posiluje se jen vlastní vahou, krátce a s radostí.', dal: 'Od 10 let přibude nácvik správné techniky základních cviků.' },
    { od: 10, n: 'Obratnost a technika', se: 2, re: [10, 12], pa: 45, rez: 4, txt: 'Učíš se správný dřep, klik a přítah. Vlastní váha, popruhy, gumy a velmi lehké činky.', dal: 'Od 13 let přidáme víc cviků s činkami.' },
    { od: 13, n: 'Technika a všestrannost', se: 2, re: [10, 15], pa: 60, rez: 3, txt: 'Lehčí váhy, víc opakování, čistá technika. Dvakrát až třikrát týdně, nikdy na maximum a pod dohledem.', dal: 'Mezi 14. a 16. rokem se postupně odemkne rumunský mrtvý tah, kliky na bradlech a bulharský dřep.' },
    { od: 16, n: 'Základy síly', se: 3, re: [8, 12], pa: 75, rez: 2, txt: 'Víc sérií a těžší činky. Váhu přidáváš po malých krocích, technika má pořád přednost.', dal: 'V 18 přejdeš na plný dospělý plán s větším objemem.' },
    { od: 18, n: 'Stavba síly a svalů', se: 3, re: [6, 12], pa: 90, rez: 1, txt: 'Nejlepší roky na budování síly a svalů. Každý sval aspoň dvakrát týdně, kolem 10 sérií za týden.', dal: 'Po třicítce přidáme víc mobility a hlídání regenerace.' },
    { od: 30, n: 'Síla a kondice', se: 3, re: [6, 12], pa: 90, rez: 2, txt: 'Udržet svaly a výkon, k tomu srdce a pohyblivost. Kvalita před objemem.', dal: 'Od 40 prodloužíme zahřátí a přidáme péči o klouby.' },
    { od: 40, n: 'Síla, klouby a srdce', se: 3, re: [8, 12], pa: 90, rez: 2, txt: 'Delší zahřátí, pevný střed těla, ramena a kyčle v pohybu. K tomu 150 minut svižné chůze nebo kola týdně.', dal: 'Po padesátce přidáme trénink rovnováhy a víc péče o kosti.' },
    { od: 50, n: 'Svaly, kosti a rovnováha', se: 3, re: [8, 12], pa: 90, rez: 2, txt: 'Svaly a kosti potřebují zátěž, proto se posiluje s činkami. K tomu rovnováha, protažení a dost bílkovin.', dal: 'Po šedesátce přidáme rovnováhu třikrát týdně a pomalejší tempo.' },
    { od: 60, n: 'Síla pro každý den', se: 2, re: [8, 12], pa: 90, rez: 3, txt: 'Vstávání, schody, nošení nákupu. Pomalé tempo, jistá opora a rovnováha třikrát týdně.', dal: 'Po sedmdesátce se víc cvičí u židle a na stabilitu.' },
    { od: 70, n: 'Jistota a samostatnost', se: 2, re: [8, 12], pa: 75, rez: 3, txt: 'Silné nohy, rovnováha a pohyblivá ramena. Cviky u židle, krátce, zato skoro každý den.', dal: '' }
  ];
  const etapa = a => { let i = ETAPY.length - 1; while (i > 0 && a < ETAPY[i].od) i--; return Object.assign({ i, next: ETAPY[i + 1] || null }, ETAPY[i]); };
  const GOALS = { zdravi: ['Zdraví a energie', 'Udržet se fit, bez bolesti a s chutí'], zhubnout: ['Zhubnout', 'Pomalu a bez hladovění, svaly zůstanou'], svaly: ['Nabrat svaly', 'Víc sérií a víc jídla'], sila: ['Být silnější', 'Těžší váhy, míň opakování'], kondice: ['Kondice a sport', 'Vydržet víc a rychleji se zotavit'] };
  const ACTS4 = ['', ['Většinou sedím', 'kancelář, škola'], ['Něco nachodím', 'schody, procházky'], ['Hodně v pohybu', 'práce ve stoje, sport navíc'], ['Těžká fyzická práce', '']], PAL = [0, 1.4, 1.6, 1.8, 2.0];
  const LIMS = { kolena: 'Kolena', zada: 'Záda', krk: 'Krk', ramena: 'Ramena', lokty: 'Lokty', zapesti: 'Zápěstí', kycle: 'Kyčle', tlak: 'Vysoký tlak', srdce: 'Srdce', zavrat: 'Závratě', epi: 'Epilepsie', tehu: 'Těhotenství', skoky: 'Bez skákání' };
  const LV = ['', 'Začátek', 'Už cvičím', 'Pokročilí'];

  /* ---------- je cvik pro člověka vhodný? ---------- */
  function fits(e, pid, o) {
    o = o || {}; const q = P(pid);
    if (!o.noEq && !eqOk(e)) return 'vybavení';
    if (e.od && q.age < e.od) return `od ${e.od} let`;
    if (e.do && q.age > e.do) return 'raději lehčí variantu';
    const hit = e.w.find(w => q.lim.includes(w) || (w === 'skoky' && (q.age >= 65 || q.lim.includes('kolena') || q.lim.includes('tehu'))) || (w === 'tlak' && q.lim.includes('srdce')));
    if (hit) return `pozor: ${(LIMS[hit] || hit).toLowerCase()}`;
    if (q.age >= 65 && e.lv > q.lv) return 'raději lehčí variantu';
    if (!o.noLv && e.lv > q.lv + 1) return 'těžší cvik';
    if (e.kg && !e.opt && !o.noEq) { const G = pickGear(e, pid), l = lastOf(e, pid); if (G && G.L[0] > G.b * (q.age >= 65 || q.age < 13 ? 1.3 : q.age < 18 ? 1.45 : 1.5) && !(l && l.kg >= G.L[0])) return `zatím těžké, nejlehčí ${G.g === 'kettlebell' ? 'kettlebell' : 'činka'} má ${cz(G.L[0], 1)} kg`; }
    return '';
  }
  /* náhrada: lehčí nebo jiný cvik, který člověk může */
  function sub(id, pid) { let e = X[id], n = 0; while (e && n++ < 6) { const no = fits(e, pid); if (!no) return e.id; if (e.alt && no.startsWith('pozor') && !fits(X[e.alt], pid)) return e.alt; e = X[e.easy]; } return ''; }

  /* ---------- kolik: série, opakování, čas, váha ---------- */
  const LVK = [0, .7, 1, 1.35];
  const ageK = a => (a < 12 ? .45 : a < 14 ? .6 : a < 16 ? .72 : a < 18 ? .85 : a < 40 ? 1 : a < 50 ? .95 : a < 60 ? .86 : a < 70 ? .74 : .6);
  /* odhad váhy na 10 opakování a nářadí, jehož čísla jsou mu nejblíž */
  const est = (e, pid) => { const q = P(pid); return Math.min(q.kg, q.f ? 80 : 100) * e.kg[q.f ? 1 : 0] * LVK[q.lv] * ageK(q.age); };
  const snap = (L, b) => { let w = L[0]; for (const z of L) if (z <= b * 1.08) w = z; return w; };
  function pickGear(e, pid) {
    const H = gear(e); if (!H.length) return null; const b0 = est(e, pid), first = e.eq.flatMap(q => q.split('|')).find(z => WEI.test(z)) || 'cinky'; let best = null;
    for (const g of H) { const L = steps(g, e); if (!L.length) continue; const b = b0 * (first === 'cinky' && g === 'osa' ? 2 : first === 'osa' && g === 'cinky' ? .5 : 1), w = snap(L, b), r = Math.max(w / b, b / w); if (!best || r < best.r - .02) best = { g, L, b, w, r }; }
    return best;
  }
  const lastOf = (e, pid) => { const r = rec(pid), l = r && r.rm && r.rm[e.id]; if (!l || !l.s || !l.s.length) return null; const kg = Math.max(...l.s.map(z => z[1] || 0)); return kg > 0 ? { kg, m: Math.min(...l.s.filter(z => (z[1] || 0) === kg).map(z => z[0])) } : null; };
  /* tlačítka + a − v přehrávači: další číslo na kolečku, další kettlebell, nebo 2,5 kg na ose */
  function kgStep(e, kg, d, g) { const L = steps(g || gear(e)[0] || 'cinky', e); if (d > 0) { const z = L.find(k => k > kg + .01); return z == null ? kg : z; } const z = L.filter(k => k < kg - .01); return z.length ? z[z.length - 1] : 0; }
  /* týden v bloku: 3 týdny přidávání, 4. lehčí */
  function wave(pid) { const r = rec(pid), st = r && r.pr && r.pr.plan && r.pr.plan.st; const w = st ? Math.max(0, Math.floor(diffD(st, today()) / 7)) : 0; return { w: w + 1, k: w % 4 + 1, blok: Math.floor(w / 4) }; }
  function dose(e, pid, o) {
    o = o || {}; const q = P(pid), T = etapa(q.age), W = wave(pid), adult = q.age >= 18 && q.age < 65, big = e.kg && e.kg[0] >= .28; let se = T.se, re = T.re.slice(), pa = T.pa;
    if (adult) { if (q.goal === 'sila') { if (big && q.lv > 1) { se = 4; re = [4, 6]; pa = 150; } else re = [6, 10]; } else if (q.goal === 'svaly') { se = q.lv > 1 ? 4 : 3; re = [8, 12]; pa = 90; } else if (q.goal === 'zhubnout') { re = [10, 15]; pa = 60; } else if (q.goal === 'kondice') { re = [12, 15]; pa = 45; } else re = [8, 12]; }
    if (q.lv === 1) se = Math.max(2, se - (adult && q.goal !== 'svaly' ? 0 : 0)); if (q.min <= 30) se = Math.max(2, se - 1);
    if (W.k === 3 && !o.once) se += q.age < 16 || q.old ? 0 : 1; if (W.k === 4 && !o.once) se = Math.max(1, se - 1);
    if (e.u === 'rs' && se > 3) se = 3; if (e.vo) se = Math.min(se, 2);                                                     /* každá strana zvlášť trvá dvakrát tak dlouho */
    const D = { se, pa, wave: W.k };
    const ti = [0, 20, 35, 50][q.lv] * (q.age < 12 ? .7 : q.age >= 70 ? .6 : q.age >= 60 ? .75 : 1) + (W.k - 1) * 5;
    if (e.u === 't' && e.str) { D.sec = 30; D.se = 1; } else if (e.u === 't') D.sec = e.met >= 5.5 ? Math.round([0, 30, 40, 50][q.lv] * (q.age >= 60 ? .8 : 1) / 5) * 5 : Math.max(15, Math.round(ti / 5) * 5);
    else if (e.u === 'ts') { D.sec = Math.max(10, Math.round((e.str ? 30 : ti * .7) / 5) * 5); D.side = 1; if (e.str) D.se = 1; }
    else if (e.u === 'd') { D.d = q.age >= 65 ? 4 : 5; D.se = 1; if (e.sd) D.side = 1; }
    else if (e.u === 'p' || e.u === 'ps') { D.p = [0, 40, 70, 100][q.lv] * (q.age >= 65 ? .5 : 1); D.se = 1; if (e.u === 'ps') { D.side = 1; D.p = Math.round(D.p * .6 / 10) * 10; } }
    else { D.re = e.od >= 16 && re[1] > 12 ? [8, 12] : re; if (e.u === 'rs') D.side = 1; if (e.str) { D.se = 1; D.re = [6, 8]; } if (!e.kg && e.met >= 5 && q.lv > 1) D.re = [re[0] + 2, re[1] + 3]; if (e.id === 'hangknee') D.re = [5, 10]; if (e.re) D.re = q.age >= 65 ? [Math.min(e.re[0], 8), Math.min(e.re[1], 12)] : e.re.slice(); }
    const w = load(e, pid, D); if (w) Object.assign(D, w);
    return D;
  }
  function load(e, pid, D) {
    if (!e.kg) return null; const q = P(pid), G = pickGear(e, pid), last = lastOf(e, pid); if (!G) return null; const kN = z => cz(z, 1);
    if (e.opt && G.L[0] > G.b * 1.3 && !last) return null;                                  /* cvik jde i bez závaží */
    if (last) {
      const { kg, m } = last, g = G.L.some(z => Math.abs(z - kg) < .01) ? G.g : gear(e).find(z => steps(z, e).includes(kg)) || G.g, L = steps(g, e), nx = L.find(z => z > kg + .01), dn = L.filter(z => z < kg - .01).pop(), o = { g };
      if (D.wave === 4) { const c = L.filter(z => z <= kg + .01).sort((a, b) => Math.abs(a - kg * .9) - Math.abs(b - kg * .9))[0] || kg; return Object.assign(o, { kg: c, why: c < kg ? 'Lehčí týden: o kousek míň, ať si tělo odpočine.' : 'Lehčí týden: stejná váha, zato o sérii míň.' }); }
      if (D.sec) return Object.assign(o, m >= D.sec && nx && nx / kg < 1.35 ? { kg: nx, why: `Minule to šlo celou dobu. Zkus ${kN(nx)} kg.` } : { kg, why: 'Stejně jako minule, jen jistější krok.' });
      /* o kolik opakování víc je potřeba, aby další váha vyšla aspoň na spodní hranici (Epley) */
      const need = nx ? cl(Math.ceil(30 * (nx / kg * (1 + D.re[0] / 30) - 1)), q.age < 16 ? Math.max(15, D.re[1]) : D.re[1], Math.max(20, D.re[1])) : 99;
      if (m >= need) return Object.assign(o, { kg: nx, why: `Minule vyšlo ${m} opakování. Teď ${kN(nx)} kg.` });
      if (m >= D.re[1]) return Object.assign(o, { kg, re: [Math.min(m + 1, 20), Math.min(m + 3, nx ? need : 20)].sort((a, b) => a - b), why: nx ? `Další závaží je až ${kN(nx)} kg. Nejdřív přidej opakování, od ${need} zvedneme váhu.` : m >= 20 ? 'Těžší závaží doma není. Spouštěj teď čtyři vteřiny, nebo zkus těžší cvik.' : 'Těžší závaží doma není. Přidávej opakování až do dvaceti.' });
      if (m < D.re[0] - 2 && dn) return Object.assign(o, { kg: dn, why: 'Minule to bylo na hraně. Uber a udělej to čistě.' });
      return Object.assign(o, { kg, why: nx ? `Stejně jako minule. Až dáš ${need} ve všech sériích, zvedneme na ${kN(nx)} kg.` : 'Stejně jako minule. Přidávej opakování až do dvaceti.' });
    }
    const mid = D.re ? (D.re[0] + D.re[1]) / 2 : 10, b = G.b * (4 / 3) / (1 + mid / 30), w = snap(G.L, b), top = w === G.L[G.L.length - 1] && b > w * 1.3, o = { kg: w, g: G.g, odh: 1, why: top ? `Je to lehčí, než bys ${q.f ? 'zvládla' : 'zvládl'}. Proto víc opakování a pomalé spouštění.` : 'Odhad na začátek. První série je zkušební, pak si váhu uprav.' };
    if (D.re) { const k = b / w, up = Math.min(8, Math.round(25 * (k - 1))); if (up >= 2) o.re = [Math.min(16, D.re[0] + up), Math.min(20, D.re[1] + up)]; else if (k < .8 && !q.kid) o.re = [Math.max(5, D.re[0] - 2), D.re[1] - 2]; }
    return o;
  }
  const doseTxt = (e, D) => { const s = D.se > 1 ? `${D.se} × ` : ''; return D.sec ? `${s}${D.sec >= 60 ? mss(D.sec) + ' min' : D.sec + ' s'}${D.side ? ' na stranu' : ''}` : D.d ? `${D.d} ${plural(D.d, 'dech', 'dechy', 'dechů')}${D.side ? ' na stranu' : ''}` : D.p ? `${D.p} pulzů${D.side ? ' na stranu' : ''}` : `${s}${D.re[0] === D.re[1] ? D.re[0] : D.re[0] + '–' + D.re[1]}${D.se > 1 ? '' : ' opakování'}${D.side ? ' na stranu' : ''}`; };
  const kgTxt = (e, kg, g) => (kg ? `${cz(kg, 1)} kg${g === 'kettlebell' && !/kettlebell/i.test(e.n) ? ' kettlebell' : ''}${e.h === 2 && !/^(osa|kladka|peck|predkop|zakop|legpress)/.test(g || gear(e)[0] || 'cinky') ? ' v každé ruce' : ''}` : '');

  /* ---------- tréninkový plán ---------- */
  const SL = {
    drep: ['bbsquat', 'legpress', 'dbsquat', 'goblet', 'kbrack', 'trxsquat', 'gbsquat', 'squat', 'zebdrep', 'chairsit', 'sednoha'], jedna: ['bulgar', 'dblunge', 'trxlunge', 'stepup', 'lunge', 'legext', 'gbsquat', 'trxsquat', 'gkick', 'gabd', 'unozidle'],
    kycel: ['deadlift', 'rdl', 'dbhip', 'kbdl', 'gthru', 'hipthrust', 'bridge', 'zanozidle'], kycel2: ['legcurl', 'sldl', 'gbham', 'trxham', 'gthru', 'dbhip', 'bridge'], hyzde: ['hipthrust', 'dbhip', 'gkick', 'sumo', 'gabd', 'gadd', 'bridge', 'clam', 'unozidle'],
    tlak: ['bench', 'dbbench', 'trxpush', 'klik', 'gchest', 'klikKol', 'klikLav', 'klikZed'], tlak2: ['incline', 'pecdeck', 'dips', 'fly', 'trxpush', 'gchest', 'klikLav', 'klikZed'], nad: ['ohp', 'dbpress', 'gpress', 'thruster', 'sedpaze'], ram: ['lateral', 'glat', 'front', 'armcircles'], zram: ['facepull', 'gapart', 'revfly', 'trxy', 'gumaveslo'],
    tahv: ['shyb', 'shybNeut', 'pulldown', 'shybPod', 'gpull', 'shybGuma', 'pullover', 'grow', 'gumaveslo'], tahh: ['cablerow', 'dbrow', 'trxrow', 'inclrow', 'grow', 'bbrow', 'gumaveslo', 'superman'], tahh2: ['inclrow', 'trxrow', 'dbrow', 'cablerow', 'grow', 'gumaveslo'],
    bic: ['bbcurl', 'curl', 'trxcurl', 'gcurl', 'concurl'], bic2: ['hammer', 'inclcurl', 'trxcurl', 'gcurl', 'concurl'], tri: ['pushdown', 'gpush', 'ohext', 'skull', 'trxtri', 'kickback', 'benchdip'], tri2: ['dips', 'skull', 'trxtri', 'ohext', 'gpush', 'benchdip'],
    stred: ['oporakol', 'trxtuck', 'declinesit', 'abwheel', 'hangknee', 'gbtuck', 'legraise', 'plank', 'plankKol', 'deadbug', 'podsazeni'], stred2: ['gbplank', 'plank', 'gbcrunch', 'plankKol', 'deadbug'], bok: ['pallof', 'gwood', 'oporatwist', 'sideplank', 'twist', 'bicycle', 'deadbug', 'sedrotace'], zada: ['gbback', 'birddog', 'superman'], lytka: ['calf'], nes: ['farmer', 'suitcase', 'hang'], rovn: ['strom', 'tcKohout', 'jednanoha'], skok: ['rope', 'boxjab', 'jack', 'jackLow', 'march'], srdce: ['boxjab', 'rope', 'jack', 'jackLow', 'march', 'sedpochod']
  };
  /* od 65 let: u židle a žebřin, s gumou, popruhy jako opora, klik od zdi */
  const SLO = { drep: ['chairsit', 'zebdrep', 'trxsquat', 'squat'], jedna: ['sednoha', 'unozidle', 'legext'], kycel: ['zanozidle', 'bridge', 'gthru', 'rdl'], kycel2: ['bridge', 'zanozidle', 'legcurl'], hyzde: ['unozidle', 'gabd', 'clam', 'bridge'], tlak: ['klikZed', 'gchest', 'klikLav', 'dbbench'], tlak2: ['gchest', 'klikLav', 'klikZed', 'pecdeck'], nad: ['sedpaze', 'gpress', 'dbpress'], ram: ['sedpaze', 'glat', 'armcircles'], zram: ['gapart', 'facepull', 'gumaveslo'], tahv: ['pulldown', 'grow', 'gumaveslo'], tahh: ['gumaveslo', 'grow', 'trxrow', 'dbrow'], tahh2: ['grow', 'gumaveslo', 'dbrow'], bic: ['gcurl', 'curl'], tri: ['gpush', 'kickback', 'pushdown'], stred: ['sedpochod', 'podsazeni', 'deadbug'], stred2: ['podsazeni', 'plankKol', 'deadbug'], bok: ['sedrotace', 'pallof', 'deadbug'], zada: ['birddog', 'zanozidle'], lytka: ['vyponyzidle', 'calf'], nes: ['farmer', 'march'], rovn: ['jednanoha', 'tandem', 'strom', 'tcKohout'], skok: ['march', 'sedpochod'] };
  function split(pid) {
    const q = P(pid), n = q.dny.length, D = (nm, s, f) => ({ n: nm, s: s.split(' '), f });
    if (q.age >= 70) return [D('Silné nohy', 'drep tahh lytka rovn bok', 'nohy'), D('Pohyblivá ramena', 'nad jedna tlak kycel rovn', 'horni'), D('Celé tělo', 'drep tlak tahh hyzde rovn', 'cele')];
    if (q.age >= 60) return [D('Celé tělo A', 'drep tahh tlak kycel rovn stred2', 'cele'), D('Celé tělo B', 'jedna nad tahv hyzde rovn bok', 'cele'), D('Celé tělo C', 'drep tahh2 tlak2 lytka zada rovn', 'cele')];
    if (q.age < 13) return [D('Opičí dráha', 'drep tlak tahh skok stred2', 'cele'), D('Superhrdina', 'jedna tahv zada bok skok', 'cele')];
    if (q.age < 16) return [D('Celé tělo A', 'drep tlak tahv kycel2 stred2 skok', 'cele'), D('Celé tělo B', 'jedna tahh nad hyzde bok skok', 'cele'), D('Celé tělo C', 'drep tlak2 tahh2 bic stred lytka', 'cele')];
    if (q.age >= 50) return n >= 4 ? [D('Nohy a hýždě', 'drep kycel2 jedna lytka stred rovn', 'nohy'), D('Záda a ruce', 'tahv tlak tahh nad bic tri', 'horni'), D('Hýždě a střed', 'kycel hyzde stepn bok zada skok', 'nohy'), D('Ramena a záda', 'nad tahh2 tlak2 zram ram stred2', 'horni')] : [D('Celé tělo A', 'drep tahh tlak kycel2 stred2 rovn lytka', 'cele'), D('Celé tělo B', 'kycel tahv nad jedna bok skok zram', 'cele'), D('Celé tělo C', 'jedna tahh2 tlak2 hyzde zada nes ram', 'cele')];
    if (n >= 5) return [D('Tlaky', 'tlak nad tlak2 ram tri tri2', 'horni'), D('Tahy', 'tahv tahh zram bic bic2 nes', 'horni'), D('Nohy', 'drep kycel2 jedna lytka stred', 'nohy'), D('Horní půlka', 'tahh2 tlak2 nad tahv bic tri', 'horni'), D('Dolní půlka', 'kycel drep hyzde lytka bok', 'nohy')].slice(0, n > 5 ? 5 : n);
    if (n === 4) return [D('Horní půlka A', 'tlak tahh nad tahv bic tri', 'horni'), D('Dolní půlka A', 'drep kycel2 jedna lytka stred', 'nohy'), D('Horní půlka B', 'tahv tlak2 tahh2 zram tri2 bic2', 'horni'), D('Dolní půlka B', 'kycel drep hyzde lytka bok', 'nohy')];
    return [D('Celé tělo A', 'drep tlak tahh kycel2 stred ram bic', 'cele'), D('Celé tělo B', 'kycel nad tahv jedna bok tri lytka', 'cele'), D('Celé tělo C', 'drep tlak2 tahh2 hyzde stred2 zram bic2', 'cele')];
  }
  const WARM = (q) => { const L = q.age >= 65 ? [['march', 45], ['armcircles', 30], ['trunkrot', 30]] : [[has('rotoped') && !q.kid ? 'bike' : q.age < 18 ? 'jack' : 'jackLow', has('rotoped') && !q.kid ? 180 : 45], ['armcircles', 30], ['trunkrot', 30], ['krouzkyboky', 30]]; if (q.age >= 40 && q.age < 65) L.push(['catcow', 35], ['wgs', 40]); else if (q.age < 40 && q.age >= 16) L.push(['wgs', 40]); return L; };
  const COOL = (f, q) => { const z = has('zebriny'), hr = z ? 'zebhrud' : 'cheststretch', zd = z ? 'zebprotaz' : 'child'; return q.old ? ['calfstretch', hr, 'neck'] : f === 'nohy' ? ['hipflex', 'hamstretch', 'calfstretch'] : f === 'horni' ? [hr, zd, 'openbook'] : ['hipflex', 'hamstretch', hr, zd]; };
  const itemOf = (id, pid, o) => { const e = X[id]; return Object.assign({ x: id }, dose(e, pid, o)); };
  /* sestaví jeden trénink: cviky podle míst v rozpisu, vybavení, věku a omezení */
  function build(pid, idx) {
    const q = P(pid), T = split(pid), k0 = ((idx % T.length) + T.length) % T.length, t = T[k0], W = wave(pid), L = [], ov = (rec(pid) || {}).sw || {}, seen = {}, can = {};
    /* děti bez činek, začátečníci první čtyři týdny jen jednodušší cviky */
    const pref = e => (q.age >= 65 ? 0 : q.age < 13 ? (e.kg ? 1 : 0) : (q.lv === 1 && e.lv > 1 && !W.blok ? 1 : 0) + lehke(e, pid));
    const list = s => can[s] || (can[s] = ((q.age >= 65 && q.lv < 3 && SLO[s]) || SL[s] || []).filter(id => !fits(X[id], pid)).map((id, i) => [id, pref(X[id]) * 100 + i]));
    /* projde i předchozí dny cyklu, aby se stejný cvik neopakoval každý trénink */
    for (let k = 0; k <= k0; k++) {
      const used = new Set(); for (const s of T[k].s) {
        const z0 = s === 'stepn' ? 'jedna' : s, c = list(z0).filter(z => !used.has(z[0])).map(([id, v]) => [id, v + (seen[id] || 0) * (q.age >= 65 ? .6 : 1.6)]).sort((a, b) => a[1] - b[1]); if (!c.length) continue;
        /* každý blok (4 týdny) o jeden cvik vedle, ať se tělo i hlava nenudí; hlavní zdvihy zůstávají */
        const rot = c.length > 2 && !/^(drep|kycel|tlak|tahv)$/.test(s) && c[1][1] - c[0][1] < 50 ? W.blok % 2 : 0; let id = c[rot][0]; const w = ov[T[k].n + '|' + s]; if (w && w.id && X[w.id] && !used.has(w.id) && !fits(X[w.id], pid, { noLv: true })) id = w.id;
        used.add(id); seen[id] = (seen[id] || 0) + 1; if (k === k0) L.push(Object.assign(itemOf(id, pid), { slot: s }));
      }
    }
    const wu = WARM(q).map(([id, sec]) => { const z = sub(id, pid) || 'march'; return Object.assign(itemOf(z, pid, { once: 1 }), { se: 1, sec: X[z].u === 't' ? sec : undefined, re: X[z].u === 't' ? undefined : [6, 6], warm: 1 }); });
    const wsec = wu.reduce((a, i) => a + itemSec(i), 0), cool = COOL(t.f, q).map(id => sub(id, pid)).filter(Boolean).map(id => Object.assign(itemOf(id, pid, { once: 1 }), { se: 1, cool: 1 })), csec = cool.reduce((a, i) => a + itemSec(i), 0);
    let sum = wsec + csec, main = []; for (const i of L) { const s = itemSec(i); if (main.length >= 3 && sum + s > q.min * 60 * 1.08) continue; sum += s; main.push(i); }
    return { id: 'plan' + idx, n: t.n, k: 'plan', idx, items: [...wu, ...main, ...cool], main, sec: sum, f: t.f };
  }
  const loopT = id => Fit3D.clip(A[id]).T;
  /* délka jedné série a celého cviku i s pauzami (s) */
  function setSec(i) { const c = Fit3D.clip(A[i.x]), one = i.sec || (i.d ? i.d * c.T / Math.max(1, i.x === 'zaklut' || i.x === 'rotacevleze' ? 2 : 1) : i.p ? i.p * c.T : Math.round((i.re[0] + i.re[1]) / 2) * c.T / c.reps); return one * (i.side ? 2 : 1); }
  function itemSec(i) { return i.se * (setSec(i) + 8) + (i.se - 1) * (i.pa || 0) + (i.warm || i.cool ? 4 : i.pa ? i.pa * .7 : 10); }
  function planState(pid) {
    const r = rec(pid), q = P(pid), pl = (r && r.pr && r.pr.plan) || {}, logs = logsOf(pid).filter(l => l.k === 'plan'), ws = addD(today(), 1 - wdOf(today())), wk = logs.filter(l => l.d >= ws), done = logs.some(l => l.d === today()), n = pl.n || 0;
    return { on: !!pl.st, n, wk: wk.length, goal: q.dny.length, isDay: q.dny.includes(wdOf(today())), done, idx: n, next: (() => { for (let i = 0; i < 8; i++) { const d = addD(today(), i); if (q.dny.includes(wdOf(d)) && !(i === 0 && done)) return d; } return ''; })() };
  }

  /* ---------- záznamy ---------- */
  const logsOf = pid => Object.entries((rec(pid) || {}).log || {}).filter(([, v]) => v && !v.x).map(([id, v]) => Object.assign({ id }, v)).sort((a, b) => (b.at || 0) - (a.at || 0));
  function addLog(pid, o) {
    const r = ens(pid), id = 'l' + uid(), t = now(); r.log[id] = Object.assign({ d: today(), at: t, u: t }, o);
    for (const [x, s] of Object.entries(o.ex || {})) if (X[x] && X[x].kg && s.length) r.rm[x] = { s: s.slice(0, 8), d: today(), u: t };
    if (o.k === 'plan') { const pl = r.pr.plan || {}; r.pr.plan = { st: pl.st || today(), n: (pl.n || 0) + 1, u: t }; }
    const ids = Object.keys(r.log).sort((a, b) => (r.log[b].at || 0) - (r.log[a].at || 0)); ids.slice(40).forEach(i => { if (r.log[i].ex) delete r.log[i].ex; }); ids.slice(80).forEach(i => { delete r.log[i].v; }); ids.slice(320).forEach(i => delete r.log[i]);
    keep(r); return id;
  }
  function vol(pid, days) { const from = addD(today(), 1 - days), v = {}; for (const l of logsOf(pid)) if (l.d >= from) for (const [m, n] of Object.entries(l.v || {})) v[m] = (v[m] || 0) + n; return v; }
  function volOf(ex) { const v = {}; for (const [id, s] of Object.entries(ex)) { const e = X[id]; if (!e || e.str) continue; for (const m of e.m) v[m] = (v[m] || 0) + s.length; for (const m of e.m2) v[m] = (v[m] || 0) + s.length * .5; } return v; }
  function streak(pid) { const D = new Set(logsOf(pid).map(l => l.d)); let n = 0; for (let i = 0; i < 400; i++) { const d = addD(today(), -i); if (D.has(d)) n++; else if (i) break; } return n; }

  /* ---------- energie a živiny ---------- */
  function ree(f, a, kg, hm) { /* Henry 2005, rovnice s váhou a výškou v MJ podle EFSA 2013 */
    const M = f ? (a < 10 ? .0666 * kg + .878 * hm + 1.46 : a < 18 ? .0393 * kg + 1.04 * hm + 1.93 : a < 30 ? .0433 * kg + 2.57 * hm - 1.18 : a < 60 ? .0342 * kg + 2.1 * hm - .0486 : .0356 * kg + 1.76 * hm + .0448)
      : (a < 10 ? .0632 * kg + 1.31 * hm + 1.28 : a < 18 ? .0651 * kg + 1.11 * hm + 1.25 : a < 30 ? .06 * kg + 1.31 * hm + .473 : a < 60 ? .0476 * kg + 2.26 * hm - .574 : .0478 * kg + 2.26 * hm - 1.07);
    return M * 239.006;
  }
  function energy(pid) {
    const q = P(pid), hm = q.h / 100, rest = ree(q.f, q.age, q.kg, hm), base = rest * PAL[q.act] * (q.kid ? 1.01 : 1), tr = q.dny.length * q.min / 60 * 3.6 * q.kg / 7, keepK = base + tr;
    let adj = 0, goal = q.goal; if (q.kid) goal = 'rust'; else if (goal === 'zhubnout') adj = -Math.min(q.old ? 250 : 500, keepK * (q.old ? .1 : .16)); else if (goal === 'svaly') adj = Math.min(300, keepK * .09);
    let kcal = keepK + adj; if (!q.kid) kcal = Math.max(kcal, rest, q.f ? 1400 : 1600); kcal = Math.round(kcal / 50) * 50;
    const ideal = Math.min(q.kg, 25 * hm * hm), gk = q.kid ? Math.max(1.3, kcal * .15 / 4 / q.kg) : q.old ? 1.3 : goal === 'zhubnout' ? 1.9 : goal === 'svaly' || goal === 'sila' ? 1.8 : q.age >= 50 ? 1.6 : 1.5, pr = Math.round((goal === 'zhubnout' ? ideal : Math.min(q.kg, ideal * 1.15)) * gk / 5) * 5, ft = Math.round(Math.max(kcal * .3 / 9, .8 * ideal) / 5) * 5, cb = Math.max(0, Math.round((kcal - pr * 4 - ft * 9) / 4 / 5) * 5);
    return { rest: Math.round(rest), base: Math.round(base), tr: Math.round(tr), keep: Math.round(keepK / 10) * 10, adj: Math.round(adj / 10) * 10, kcal, lo: Math.round(kcal * .95 / 50) * 50, hi: Math.round(kcal * 1.1 / 50) * 50, pr, ft, cb, gk, vl: q.age < 11 ? 16 : q.age < 15 ? 19 : q.age < 18 ? 21 : 25, voda: q.age < 14 ? (q.f ? 1.5 : 1.7) : q.f ? 1.6 : 2.0, goal };
  }
  const kcalOf = (e, kg, sec) => e.met * kg * sec / 3600;

  /* ---------- 3D: jedno hlavní jeviště pro obrazovky a jedno pro okna ---------- */
  const ST3 = { main: null, ov: null };
  const ready3 = () => !!window.THREE;
  function stage(kind) { if (!ST3[kind]) { const c = document.createElement('canvas'); c.className = 'ftcv'; ST3[kind] = new Fit3D.Stage(c, { shadow: kind === 'ov' ? 2048 : 1024 }); } return ST3[kind]; }
  /* vloží živou figurku do připraveného místa; f(stage) nastaví cvik */
  function mount(sel, kind, f) {
    const go = () => { const h = $(sel); if (!h) return; let s; try { s = stage(kind); } catch (e) { h.innerHTML = '<p class="small mut ftno3">Figurka se tady nezobrazí.</p>'; return; } if (s.cv.parentNode !== h) { h.innerHTML = ''; h.appendChild(s.cv); } s.cbs = {}; s.size(); f(s); };
    if (ready3()) Promise.resolve().then(go); else Fit3D.load().then(go).catch(() => { const h = $(sel); if (h) h.innerHTML = '<p class="small mut ftno3">3D trenér se načte, až bude internet.</p>'; });
  }
  const hotOf = e => Object.assign(Object.fromEntries(e.m2.map(m => [m, .42])), Object.fromEntries(e.m.map(m => [m, 1])));
  /* náhledy cviků v seznamech: kreslí se, až když jsou vidět */
  let io = null;
  function thumbs(root) {
    const L = $$('img[data-th]', root || document).filter(i => !i.dataset.ok); if (!L.length) return;
    if (!io) io = new IntersectionObserver(es => es.forEach(z => { if (!z.isIntersecting) return; io.unobserve(z.target); draw(z.target); }), { rootMargin: '200px' });
    const draw = im => { const [x, pid] = im.dataset.th.split('|'), e = X[x]; if (!e) return; Fit3D.load().then(() => Fit3D.thumb(x, A[x], lookFor(pid || who()), hotOf(e), 200)).then(u => { if (u) { im.src = u; im.dataset.ok = '1'; } }).catch(() => {}); };
    L.forEach(i => { i.dataset.ok = '0'; i.removeAttribute('data-ok'); io.observe(i); });
  }
  const th = (x, pid) => `<img class="ftth" data-th="${x}|${esc(pid || who())}" alt="" width="84" height="84" src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=">`;

  /* ================= OBRAZOVKY ================= */
  const TABS = [['dnes', 'Dnes'], ['svaly', 'Svaly'], ['prog', 'Programy'], ['dech', 'Dech'], ['jidlo', 'Jídlo'], ['pokrok', 'Pokrok']];
  const h2 = (t, act) => `<div class="fth2"><h2>${t}</h2>${act || ''}</div>`;
  const row = (e, pid, o) => { o = o || {}; const D = o.D || dose(e, pid), no = o.no; return `<button class="ftrow${no ? ' off' : ''}" data-act="ftEx" data-x="${e.id}">${th(e.id, pid)}<span class="grow"><b>${esc(D.nm || e.n)}</b><span class="small mut">${esc(no || [doseTxt(e, D), D.kg ? kgTxt(e, D.kg, D.g) : ''].filter(Boolean).join(' · '))}</span><span class="ftmus">${e.m.slice(0, 3).map(m => `<i>${esc(SV[m][0])}</i>`).join('')}${o.eq ? `<i class="eq">${esc(eqTxt(e))}</i>${!no && e.lv > P(pid).lv + 1 ? '<i class="eq">pro pokročilé</i>' : ''}` : ''}</span></span>${ic('next')}</button>`; };

  function view(me) {
    if (!Acct.can('fitness', me)) return '<h1>Fitness</h1><p class="mut" style="margin-top:8px">Fitness vám správce rodiny zatím nezpřístupnil.</p>';
    const pid = who(), tab = V.ftTab || 'dnes';
    let h = `<section class="fthead"><h1 class="grow">Fitness</h1><button class="pill" data-act="ftTv">${ic('tv')} Televize</button><button class="icon-btn" data-act="ftProfil" aria-label="Moje údaje a nastavení">${ic('cog')}</button></section>`;
    h += `<div class="fttabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" data-act="ftTab" data-k="${k}" aria-selected="${k === tab}">${l}</button>`).join('')}</div>`;
    const f = { dnes: vDnes, svaly: vSvaly, prog: vProg, dech: pid2 => FitDech.view(pid2), jidlo: pid2 => FitJidlo.view(pid2), pokrok: vPokrok }[tab] || vDnes;
    h += `<div class="ftbody" data-tab="${tab}">${f(pid)}</div>`;
    requestAnimationFrame(() => { thumbs(); const s = $('.fttabs [aria-selected=true]'); if (s) { const b = s.parentNode; b.scrollLeft = s.offsetLeft - b.clientWidth / 2 + s.offsetWidth / 2; } });
    return h;
  }

  /* ---------- Dnes ---------- */
  function weekHTML(pid) {
    const q = P(pid), ws = addD(today(), 1 - wdOf(today())), L = logsOf(pid);
    return `<div class="ftweek">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addD(ws, i), pl = q.dny.includes(i + 1), dn = L.filter(l => l.d === d), tr = dn.some(l => l.k === 'plan' || l.k === 'sval'), t = d === today(); return `<span class="${tr ? 'ok' : dn.length ? 'half' : pl ? 'pln' : ''}${t ? ' td' : ''}${d < today() && pl && !dn.length ? ' miss' : ''}" title="${WDL[i + 1]}${tr ? ': trénink hotový' : pl ? ': trénink' : ''}"><small>${WD[i + 1]}</small><i>${tr ? ic('check') : dn.length ? '•' : pl ? ic('bolt') : ''}</i></span>`; }).join('')}</div>`;
  }
  function vDnes(pid) {
    const q = P(pid), p = prof(pid), s = planState(pid), w = build(pid, s.idx), T = etapa(q.age), W = wave(pid), day = s.isDay && !s.done, hero = (w.main[0] || w.items[0]).x;
    const nm = pid === CURPID ? '' : `${p.name}: `;
    let h = '';
    if (!q.set) h += `<div class="notice fthint">${ic('user')}<div class="grow"><b>${esc(nm)}Doplň váhu a výšku</b><p class="small mut">Zatím počítám s průměrem pro ${q.age} ${plural(q.age, 'rok', 'roky', 'let')}. S tvými čísly budou váhy, série i jídlo sedět.</p></div><button class="btn sm" data-act="ftProfil">Vyplnit</button></div>`;
    const title = s.done ? 'Dnes hotovo' : day ? w.n : 'Dnes je volno', sub2 = s.done ? 'Paráda. Teď odpočinek, jídlo a spánek.' : day ? `${w.main.length} ${plural(w.main.length, 'cvik', 'cviky', 'cviků')} · asi ${Math.round(w.sec / 60)} min` : `Další trénink: ${s.next ? WDL[wdOf(s.next)] : '–'} (${w.n})`;
    h += `<section class="fthero"><i class="fthole" aria-hidden="true"></i><div class="fthx"><p class="ftk">${esc(nm)}${nm ? WDL[wdOf(today())] : WDL[wdOf(today())].replace(/^./, c => c.toUpperCase())}${s.on ? ` · ${W.w}. týden` : ''}</p><h2>${esc(title)}</h2><p>${esc(sub2)}</p>${day ? `<p class="small ftsv">${[...new Set(w.main.flatMap(i => X[i.x].m))].slice(0, 5).map(m => SV[m][0].toLowerCase()).join(', ')}</p>` : ''}
      <button class="btn" data-act="${s.done || !day ? 'ftProgOpen' : 'ftPlay'}" ${s.done || !day ? 'data-id="protaz"' : 'data-k="plan"'}>${ic(s.done || !day ? 'spark' : 'play')} ${s.done || !day ? 'Lehké protažení' : 'Začít trénink'}</button><button class="link" data-act="ftPlan">${day ? 'Co mě čeká' : 'Ukázat příští trénink'}</button></div><div class="ft3" id="ftMain" data-x="${hero}"></div></section>`;
    if (W.k === 4 && s.on) h += `<p class="note-box ftnote">Tenhle týden je lehčí: o sérii míň a o desetinu nižší váhy. Tělo si odpočine a příští týden zase přidáme.</p>`;
    h += weekHTML(pid);
    /* každodenní chvilky */
    const tb = tibDose(pid), dl = logsOf(pid).some(l => l.k === 'dech' && l.d === today()), done = k => logsOf(pid).some(l => l.d === today() && l.id2 === k);
    h += h2('Každý den chvilku');
    h += `<div class="ftduo">
      <button class="ftcard" data-act="ftProgOpen" data-id="tibet">${th('tib5', pid)}<b>Pět Tibeťanů</b><span class="small mut">${done('tibet') ? 'Dnes hotovo ✓' : `dnes ${tb.n}× každý cvik`}</span></button>
      <button class="ftcard" data-act="ftProgOpen" data-id="${q.age >= 65 ? 'rovnovaha' : 'rano'}">${th(q.age >= 65 ? 'jednanoha' : 'catcow', pid)}<b>${q.age >= 65 ? 'Jistá chůze' : 'Ranní rozcvička'}</b><span class="small mut">${done(q.age >= 65 ? 'rovnovaha' : 'rano') ? 'Dnes hotovo ✓' : q.age >= 65 ? 'rovnováha u židle' : '6 minut po probuzení'}</span></button>
      <button class="ftcard" data-act="ftTab" data-k="dech">${th('dechsed', pid)}<b>Dech</b><span class="small mut">${dl ? 'Dnes hotovo ✓' : q.age < 16 || q.old ? 'klidné dýchání' : 'Wim Hof, krabicové…'}</span></button>
    </div>`;
    h += FitHod.miniHTML(pid);
    h += FitJidlo.miniHTML(pid);
    /* etapa podle věku */
    h += `${h2('Roste s tebou')}<section class="ftet"><div class="ftetl" role="img" aria-label="Etapa ${esc(T.n)}">${ETAPY.map((e, i) => `<span class="${i === T.i ? 'on' : i < T.i ? 'was' : ''}"><i></i><small>${e.od || 6}${i === ETAPY.length - 1 ? '+' : ''}</small></span>`).join('')}</div><h3>${q.age} ${plural(q.age, 'rok', 'roky', 'let')}: ${esc(T.n)}</h3><p>${esc(T.txt)}</p>${T.dal ? `<p class="small mut">${ic('next')} ${esc(T.dal)}</p>` : ''}</section>`;
    h += `<p class="small mut ftfoot">Doporučení vycházejí z ACSM 2026, Americké pediatrické akademie, WHO a EFSA. Nenahrazují lékaře. Při bolesti na hrudi, závrati nebo ostré bolesti přestaň a poraď se s ním.</p>`;
    mount('#ftMain', 'main', st => { st.pad = 1.02; st.auto = true; st.setLook(lookFor(pid)); st.play(A[hero], { hot: hotOf(X[hero]) }); st.playing = true; });
    return h;
  }

  /* ---------- Svaly ---------- */
  /* výběr podle nářadí: každý cvik patří do jedné skupiny */
  const SKUP = [['c', 'Činky', e => gear(e).length], ['t', 'Popruhy', e => e.eq.includes('trx')], ['g', 'Gumy', e => e.eq.some(z => /guma|smycka/.test(z)) && e.id !== 'shybGuma'], ['h', 'Hrazda a žebřiny', e => e.eq.some(z => /zebriny|hrazda|bradla|opora/.test(z))], ['m', 'Velký míč', e => e.eq.includes('gymball')], ['p', 'Pytel', e => e.eq.includes('pytel')], ['v', 'Bez nářadí', () => 1]], skup = e => SKUP.find(z => z[2](e))[0];
  function vSvaly(pid) {
    const m = V.ftM && SV[V.ftM] ? V.ftM : 'prsa', all = V.ftAll, q = P(pid), vw = vol(pid, 7)[m] || 0, L = Object.values(X).filter(e => (e.m.includes(m) || (e.m2.includes(m) && e.m2.indexOf(m) < 2)) && !e.jo && !e.tc && !/^tib/.test(e.id) && e.id !== 'savasana');
    const sc = e => svSc(e, m, pid, q) + (e.str ? 20 : 0) + (e.ka ? 8 : 0) + (e.vo ? 6 : 0);
    const ok = L.filter(e => !fits(e, pid, { noLv: true })).map(e => [e, sc(e)]).sort((a, b) => a[1] - b[1]).map(z => z[0]), rest = L.filter(e => fits(e, pid, { noLv: true })).map(e => [e, sc(e)]).sort((a, b) => a[1] - b[1]).map(z => z[0]);
    let h = `<section class="ftbm"><div class="ft3 ftmap" id="ftMain"></div><div class="ftbmx"><p class="ftk">Klepni na sval</p><h2 id="ftMn">${esc(SV[m][0])}</h2><p class="ftsvx">${SVX[m]}</p><div class="ftwk"><span>Tento týden <b>${cz(vw, 1)}</b> z 10 sérií</span><i><b style="width:${Math.min(100, vw * 10)}%"></b></i></div><div class="seg ftturn"><button data-act="ftTurn" data-y="0" aria-pressed="${SV[m][2] === 'f'}">Zepředu</button><button data-act="ftTurn" data-y="180" aria-pressed="${SV[m][2] === 'b'}">Zezadu</button></div><button class="btn" data-act="ftMusGo">${ic('play')} Trénink ${esc(SV[m][1])}</button></div></section>
      <div class="ftchips" role="group" aria-label="Svaly">${Object.entries(SV).map(([k, v]) => `<button class="pill" data-act="ftMus" data-m="${k}" aria-pressed="${k === m}">${v[0]}</button>`).join('')}</div>`;
    h += h2(`${ok.length} ${plural(ok.length, 'cvik', 'cviky', 'cviků')} ve tvé posilovně`, `<button class="link" data-act="ftGym">Moje vybavení</button>`);
    const sk = SKUP.map(([k, l]) => [k, l, ok.filter(e => skup(e) === k).length]).filter(z => z[2]), jen = sk.some(z => z[0] === V.ftSk) ? V.ftSk : '';
    if (sk.length > 1) h += `<div class="ftchips ftsk" role="group" aria-label="Nářadí"><button class="pill" data-act="ftSk" data-k="" aria-pressed="${!jen}">Všechno</button>${sk.map(([k, l, n]) => `<button class="pill" data-act="ftSk" data-k="${k}" aria-pressed="${k === jen}">${l} <small>${n}</small></button>`).join('')}</div>`;
    h += `<div class="ftls">${ok.filter(e => !jen || skup(e) === jen).map(e => row(e, pid, { eq: 1 })).join('') || '<p class="mut">Na tenhle sval zatím nic. Zkus přidat vybavení.</p>'}</div>`;
    if (rest.length) h += `<details class="ftmore"${all ? ' open' : ''}><summary>Další cviky, které teď nejdou (${rest.length})</summary><div class="ftls">${rest.map(e => { const n = fits(e, pid, { noLv: true }); return row(e, pid, { no: n === 'vybavení' ? 'chybí: ' + e.eq.filter(z => !z.split('|').some(has)).map(z => eqn(z.split('|')[0])).join(', ') : n }); }).join('')}</div></details>`;
    mount('#ftMain', 'main', st => mapStage(st, pid, m));
    return h;
  }
  const MAPAN = { cam: [0, 4], k: [[2.4, .4, { arm: [4, 24, 16, 0], f: [.13, .08, 0], b: .7 }], [2.6, .4, { arm: [4, 22, 16, 0], f: [.13, .08, 0], b: 0 }]] };
  function mapStage(st, pid, m, map) {
    st.pad = 1.0; st.auto = !map; const L = lookFor(pid); st.setLook(Object.assign({}, L, { shirt: '#efe2cf', shorts: '#cdb79c' })); const base = Object.fromEntries(Fit3D.MUS.map(k => [k, map ? 0 : .2])); st.play(MAPAN, { hot: Object.assign(base, map || { [m]: 1 }), keepCam: true, cut: false }); st.playing = true;
    if (!map) { st.view(SV[m][2] === 'b' ? 180 : 0, 4); st.on('tap', k => { if (k && SV[k]) pickMus(k); }); }
  }
  function pickMus(k) { V.ftM = k; const y = window.scrollY; renderTab(); window.scrollTo(0, y); }
  /* pořadí cviků na sval: hlavní sval, vhodné nářadí, úroveň; cviky u židle jen pro starší, zadýchávací až na konec */
  const druh = e => (gear(e).length ? 'cinky' : e.eq.includes('trx') ? 'trx' : e.eq.some(z => /guma|smycka/.test(z)) ? 'guma' : e.eq[0] || 'telo'), KARD = new Set('jack jackLow burpee knees march rope run chuze bike jumpsq'.split(' '));
  const stupen = e => { let z = e, k = 0; while (X[z.easy] && k < 6) { z = X[z.easy]; k++; } return k; };
  const lehke = (e, pid) => { if (!e.kg || e.opt) return 0; const G = pickGear(e, pid); return G && G.L[G.L.length - 1] < G.b * .6 ? 1 : 0; };                 /* na cvik není doma dost těžké závaží */
  function svSc(e, m, pid, q) {
    const d = druh(e); return (e.m[0] === m ? 0 : e.m.includes(m) ? .9 : 3) + (q.old ? (e.sen ? 0 : d === 'guma' ? .5 : 1) + stupen(e) * .5 : (e.sen ? 4 : 0) + (q.age < 15 ? (d === 'cinky' ? .8 : 0) : d === 'cinky' ? -Math.min(.8, e.kg[0] * 3) : e.lv > 2 ? -.3 : .4))
      + (KARD.has(e.id) ? 4 : e.met >= 5.5 && e.u !== 'r' ? .8 : 0) + Math.max(0, e.lv - q.lv) * .5 + Math.max(0, q.lv - e.lv - .5) * (d === 'cinky' ? .1 : .9) + lehke(e, pid) * 1.5;
  }
  /* trénink na jeden sval: nejdřív těžší cviky, pak pestře z ostatního nářadí */
  function musWork(pid, m) {
    const q = P(pid), n = q.old ? 3 : q.age < 16 ? 4 : cl(Math.round((q.min - 8) / 8), 3, 6), L = [], cand = k => Object.values(X).filter(e => (e.m.includes(m) || k === 1 && e.m2.includes(m)) && !e.str && !e.jo && !e.tc && !e.vo && (!e.ka || k && e.m.includes(m)) && !/^tib/.test(e.id) && !fits(e, pid, { noLv: k > 1 })).map(e => [e, svSc(e, m, pid, q)]);
    for (const k of [0, 1, 2]) { const C = cand(k), N = k > 1 ? 2 : k ? Math.min(n, 3) : n; while (L.length < N) { let best = null, bv = 1e9; for (const [e, v0] of C) { if (L.includes(e) || (!k && v0 > 3.5)) continue; const v = v0 + L.filter(z => druh(z) === druh(e)).length * .6 + L.filter(z => z.easy === e.id || e.easy === z.id).length * 1.2; if (v < bv) { bv = v; best = e; } } if (!best) break; L.push(best); } }
    /* od těžších závaží k lehčím a na konec to, co zadýchá */
    L.sort((x, y) => (x.met >= 5.5 && x.u !== 'r') - (y.met >= 5.5 && y.u !== 'r') || (y.kg && gear(y).length ? y.kg[0] : 0) - (x.kg && gear(x).length ? x.kg[0] : 0) || y.lv - x.lv);
    const st = Object.values(X).filter(e => e.str && e.m.includes(m) && !fits(e, pid)).sort((a, b) => b.eq.length - a.eq.length).slice(0, 2), wu = WARM(q).slice(0, 3).map(([id, sec]) => { const z = sub(id, pid) || 'march'; return Object.assign(itemOf(z, pid, { once: 1 }), { se: 1, sec: X[z].u === 't' ? sec : undefined, re: X[z].u === 't' ? undefined : [6, 6], warm: 1 }); }), main = L.map(e => itemOf(e.id, pid));
    const items = [...wu, ...main, ...st.map(e => Object.assign(itemOf(e.id, pid, { once: 1 }), { se: 1, cool: 1 }))]; return { id: 'sval-' + m, n: SV[m][0], k: 'sval', items, main, sec: items.reduce((a, i) => a + itemSec(i), 0) };
  }

  /* ---------- Programy ---------- */
  const PRG = {
    box: { n: 'Box na pytli', x: 'boxjab', p: 'Hlas volá údery a ty je dáváš do pytle. Jedna je levá přímá, dva pravá přímá, tři levý hák a čtyři pravý hák. Kdo je levák, stojí opačně.', t: '10–18 min', g: 'nase', auto: 1, od: 8, do: 69, eq: 'pytel', poz: 'Nasaď si rukavice, nejlíp i bandáže. Pěst zavřená, zápěstí rovně. Děti jen s dospělým.' },
    popruhy: { n: 'Celé tělo na popruzích', x: 'trxrow', p: 'Šest cviků se závěsnými popruhy, dokola. Obtížnost si řídíš sklonem těla: krok dál od žebřin a je to lehčí.', t: '15–25 min', g: 'nase', auto: 1, od: 10, do: 69, eq: 'trx', a: 'jackLow:40 armcircles:30', l: 'trxsquat:12 trxrow:10 trxpush:8 trxham:8 trxy:8 trxtuck:8', z: 'zebhrud:30 zebprotaz:30', pa: 20, kol: 1, poz: 'Popruhy zavěs přes hrazdu a pořádně za ně zatáhni, než se do nich opřeš.' },
    gumy: { n: 'Hýždě, nohy a záda s gumou', x: 'gkick', p: 'Guma provlečená žebřinami místo kladky. Šetrné ke kloubům a přitom to pálí.', t: '15–25 min', g: 'nase', auto: 1, od: 10, eq: 'guma', a: 'march:40 krouzkyboky:30', l: 'gthru:12 gkick:12 gabd:12 gadd:12 grow:12 gapart:12', z: 'hamstretch:30 zebprotaz:30', pa: 15, kol: 1, poz: 'Před cvičením gumu prohlédni. S trhlinkou patří do koše.' },
    velkymic: { n: 'Velký míč: záda a břicho', x: 'gbback', p: 'Na míči pracuje celý střed těla, protože musíš držet rovnováhu. Hodí se po dni u počítače.', t: '12–18 min', g: 'nase', auto: 1, od: 10, do: 69, eq: 'gymball', a: 'march:40 catcow:6', l: 'gbsquat:12 gbham:10 gbback:12 gbcrunch:12 gbplank:20 gbtuck:8', z: 'gbstretch:30 child:45', pa: 10, kol: 1 },
    kettle: { n: 'Kettlebell okruh', x: 'kbswing', p: 'Mrtvý tah, dřep, švih a chůze s kettlebellem. Síla i dech najednou.', t: '10–18 min', g: 'nase', auto: 1, od: 15, do: 64, eq: 'kettlebell', a: 'jackLow:40 wgs:3', l: 'kbdl:12 goblet:10 suitcase:25 kbswing:15 kbrack:8', z: 'hipflex:30 zebprotaz:30', pa: 20, kol: 1, kb: 1, poz: 'Švih se učí pomalu: nejdřív mrtvý tah, teprve potom švih. Měj kolem sebe volno.' },
    ninja: { n: 'Ninja okruh', x: 'oporakol', p: 'Hrazda, popruhy, opěrka a pytel za sebou. Kdo dá víc kol?', t: '10–20 min', g: 'nase', auto: 1, od: 10, do: 54, eq: 'opora', a: 'jack:30 armcircles:30', l: 'hang:20 trxrow:10 boxkol:30 oporakol:8 trxsquat:12 boxjab:30 trxtuck:8', z: 'zebprotaz:30 zebhrud:30', pa: 15, kol: 1 },
    tibet: { n: 'Pět Tibeťanů', x: 'tib5', p: 'Pět cviků na pružnou páteř a energii na celý den. Začíná se na třech opakováních a každý týden se přidávají dvě, až k jedenadvaceti.', t: '5–15 min', g: 'klid', auto: 1, poz: 'První cvik může motat hlavu. Při závratích, potížích s krční páteří, vysokém tlaku nebo v těhotenství se nejdřív poraď s lékařem. Aplikace podle tvých omezení nabídne lehčí podobu.' },
    joga1: { n: 'Jóga: první kroky', x: 'valecnik2', p: 'Základní polohy pomalu za sebou. U každé pár klidných dechů, nic se neláme přes koleno.', t: '15 min', g: 'klid', auto: 1, l: 'dechsed:60 catcow:6 child:35 pes:4 predklon:3 hora:3 valecnik1:3 valecnik2:3 strom:3 zidlejoga:3 predklonsed:4 rotacevleze:4 savasana:90' },
    joga2: { n: 'Pozdrav slunci', x: 'pozdrav', o: 'pes', p: 'Jedenáct pohybů spojených s dechem. Ráno stačí pár kol a tělo je vzhůru.', t: '8–12 min', g: 'klid', auto: 1, l: 'hora:3 catcow:6 pozdrav:@ child:35 savasana:45' },
    joga3: { n: 'Jóga na dobrou noc', x: 'motylek', p: 'Pomalé protažení vsedě a vleže. Povolí záda i hlavu před spaním.', t: '12 min', g: 'klid', auto: 1, l: 'dechsed:75 catcow:5 child:45 motylek:6 predklonsed:5 zaklut:4 rotacevleze:5 savasana:150' },
    kalanetika: { n: 'Kalanetika', x: 'kalBricho1', p: 'Drobné pulzy v krajní poloze. Bez skákání, šetrné ke kloubům, zato svaly pálí. Pracují hýždě, břicho, stehna a paže.', t: '20–25 min', g: 'klid', auto: 1, l: 'krouzkyboky:40 kalPas kalPaze kalPlie kalUnozeni kalHyzde kalStehna kalBricho1 kalBricho2 kalVlna:8 kalRozkrok:4 child:35' },
    taichi: { n: 'Tai chi: základní sestava', x: 'tcMraky', p: 'Osm pomalých pohybů. Zlepší rovnováhu a u lidí nad šedesát prokazatelně snižuje riziko pádu.', t: '10 min', g: 'klid', auto: 1, l: 'dechsed:40 tcOtevreni:5 tcHriva:6 tcKoleno:6 tcOpice:6 tcMraky:8 tcPtak:4 tcKohout:6 tcZaver:4' },
    sedm: { n: '7minutový trénink', x: 'jack', p: 'Dvanáct cviků po 30 vteřinách, mezi nimi 10 vteřin pauza. Stačí židle a zeď.', t: '8 min', g: 'pot', auto: 1, do: 64, l: 'jack:30 wallsit:30 klik:30 crunch:30 stepup:30 squat:30 benchdip:30 plank:30 knees:30 lunge:30 climber:30 sideplank:15', pa: 10, cas: 1 },
    tabata: { n: 'Tabata', x: 'climber', p: 'Osmkrát 20 vteřin naplno a 10 vteřin pauza. Čtyři minuty, které zadýchají každého.', t: '4–8 min', g: 'pot', auto: 1, od: 13, do: 65, l: 'squat:20 climber:20 jack:20 klikKol:20 squat:20 climber:20 jack:20 klikKol:20', pa: 10, cas: 1 },
    beh: { n: 'Od gauče k 5 kilometrům', x: 'run', p: 'Tři běhy týdně, chůze a běh se střídají. Za devět týdnů uběhneš půl hodiny v kuse.', t: '25–35 min', g: 'pot', auto: 1, od: 12, do: 69 },
    zada: { n: 'Zdravá záda', x: 'birddog', p: 'Pevný střed těla a uvolněné kyčle. Pro všechny, kdo hodně sedí.', t: '12 min', g: 'telo', auto: 1, l: 'catcow:8 podsazeni:8 birddog:8 deadbug:8 bridge:10 sideplank:15 hipflex:30 hamstretch:30 openbook:6 child:45' },
    rano: { n: 'Ranní rozcvička', x: 'catcow', p: 'Rozhýbe celé tělo dřív, než dojdeš pro kávu.', t: '6 min', g: 'telo', auto: 1, l: 'march:40 armcircles:30 trunkrot:30 krouzkyboky:30 catcow:6 squat:8 wgs:4 hora:3' },
    protaz: { n: 'Protažení celého těla', x: 'hipflex', p: 'Po tréninku nebo večer u televize.', t: '9 min', g: 'telo', auto: 1, l: 'neck:4 cheststretch:30 hipflex:30 quadstretch:25 calfstretch:25 hamstretch:30 openbook:5 child:45' },
    zidle: { n: 'Cvičení na židli', x: 'sednoha', p: 'Celé tělo vsedě a s oporou židle. Pro babičku i po nemoci.', t: '12 min', g: 'babi', auto: 1, l: 'sedpochod:40 sedpaze:10 sednoha:10 gumaveslo:10 sedrotace:6 sedpochod:40 chairsit:8 vyponyzidle:10 neck:4' },
    rovnovaha: { n: 'Jistá chůze', x: 'jednanoha', p: 'Rovnováha a silné nohy proti pádům. Aspoň třikrát týdně, vždy s oporou na dosah.', t: '10 min', g: 'babi', auto: 1, l: 'march:40 vyponyzidle:10 unozidle:8 zanozidle:8 jednanoha:15 tandem:30 chairsit:8 tcMraky:3', poz: 'Židli opři o zeď, obuj si pevné boty a měj někoho nablízku, když si nejsi jistá nohama.' },
    prkno: { n: 'Výzva: prkno 30 dní', x: 'plank', p: 'Každý den o kousek déle, každý čtvrtý den volno.', t: '1–3 min', g: 'vyzva', auto: 1, do: 74, vyzva: 30 },
    drepy: { n: 'Výzva: 100 dřepů', x: 'squat', p: 'Za 30 dní ke stovce dřepů, rozdělené do čtyř sérií.', t: '3–8 min', g: 'vyzva', auto: 1, do: 69, vyzva: 30 },
    kliky: { n: 'Výzva: 100 kliků', x: 'klik', p: 'Třikrát týdně pět sérií podle tvého maxima. Za osm týdnů uvidíš, kam se dostaneš.', t: '6–10 min', g: 'vyzva', auto: 0, od: 13, do: 64, vyzva: 24 },
    voj: { n: 'Vojenský trénink', x: 'vojOtocka', p: 'Sestavy, kterými cvičí americká armáda. Stačí podložka a jednou za tři tréninky hrazda. Cvič třikrát týdně, mezi tréninky dej den volna. Opakování a kola přibývají sama.', t: '15–40 min', g: 'vojna', auto: 1, od: 10, do: 64, poz: 'Nejdřív čistě, potom rychle. Bolí tě kolena, záda nebo ramena? Zaškrtni to v Údajích pro trénink a nevhodné cviky se vymění za šetrnější.' },
    vojRoz: { n: 'Vojenská rozcvička', x: 'vojMlyn', p: 'Deset cviků, kterými armáda začíná každý trénink. Hodí se i samotná, třeba ráno. Začíná se zlehka a opakování pomalu přibývají.', t: '5–12 min', g: 'vojna', auto: 1, od: 10, do: 64 },
    vojTest: { n: 'Zkouška jako u armády', x: 'lehsed', p: 'Krátké zahřátí, minuta sedů-lehů a půl minuty kliků. Čas hlídá hlas, opakování si počítej.', t: '6 min', g: 'vojna', auto: 1, od: 10, do: 64, a: 'jackLow:40 armcircles:30 trunkrot:30 krouzkyboky:30', l: 'lehsed:60 klik:30', z: 'kobra:20 child:30', pa: 90, cas: 1 },
    shyb1: { n: 'Výzva: první shyb', x: 'shybGuma', p: 'Vis, pomalé spouštění, smyčka a nakonec shyb bez pomoci.', t: '10 min', g: 'vyzva', auto: 0, od: 12, do: 64, vyzva: 24, eq: 'hrazda' }
  };
  PRG.rovnovaha.poz = 'Židli opři o zeď, vezmi si pevné boty a při nejistotě ať je někdo nablízku.';
  const PG = [['nase', 'V naší posilovně'], ['vojna', 'Vojenská kalistenika'], ['klid', 'Klid a pružnost'], ['pot', 'Zapotit se'], ['telo', 'Pro každý den'], ['babi', 'Vsedě a u židle'], ['vyzva', 'Výzvy']];
  const prgSt = (pid, id) => { const r = rec(pid), z = r && r.pr && r.pr[id]; return z && z.st ? z : null; };
  function prgStart(pid, id) { const r = ens(pid); if (!r.pr[id] || !r.pr[id].st) r.pr[id] = { st: today(), n: 0, u: now() }; keep(r); return r.pr[id]; }
  /* Tibeťani: týden podle začátku, +2 týdně do 21; starší a děti opatrněji; opakování jde ručně posunout */
  function tibDose(pid) { const q = P(pid), s = prgSt(pid, 'tibet'), wk = s ? Math.floor(diffD(s.st, today()) / 7) : 0, max = q.age >= 70 ? 11 : q.age >= 60 ? 15 : q.age < 13 ? 11 : 21, st = q.age >= 65 ? 1 : 2, n = cl(3 + wk * st + ((s && s.adj) || 0), 1, 21); return { n: Math.min(n, max + Math.max(0, (s && s.adj) || 0)), wk: wk + 1, max }; }
  /* vojenský trénink: kolikátý je, kolik armádních opakování (v předpisu 5–10) a kolik kol. Přidává se po třech trénincích, děti a od 55 let opatrněji */
  const VOJ = {                                                                            /* číslo = kolik pohybů (nebo vteřin) má jedno armádní opakování na čtyři doby, ! = podle síly */
    roz: 'vojPredklon:2 lunge:2 vojSkokan:1 vojVeslar:2 vojDrep:1 vojMlyn:2 vojVypad:2 vojVeslo:2 vojKolena:2 klik:2',
    k1: ['Kondice 1', 'vojVyskok:1 vojVecko:2 climber:3 vojTuck:2 vojKlik1:2'], k2: ['Kondice 2', 'vojOtocka:2 bicycle:2 vojPanak:2 vojPlavec:2 vojOsmicka:1'],
    hr: 'vojLopatky:1 hangknee:1 shyb:! vojLegTuck:!', st: 'deadbug:2 sideplank:4 bridge:2 birddog:2', pr: 'hipflex:20 kobra:3 quadstretch:20 rotacevleze:3 hamstretch:20'
  };
  function vojSt(pid, id) {
    const q = P(pid), s = prgSt(pid, id), n = (s && s.n) || 0, t = Math.floor(n / 3), op = q.age < 14 || q.age >= 55, k = n % 3 === 1 ? 'hr' : n % 3 === 2 && t ? 'k2' : 'k1';
    return { n, t: t + 1, den: n % 3 + 1, k, nm: k === 'hr' ? (has('hrazda') ? 'Hrazda a střed těla' : 'Střed těla') : VOJ[k][0], N: cl((op ? 3 : 4) + q.lv + t, 4, op ? 8 : 10), K: q.min <= 20 ? 1 : cl((q.lv > 1 ? 2 : 1) + (t > 2 ? 1 : 0), 1, op ? 2 : 3) };
  }
  /* výroční přezkoušení vojáků Armády ČR, hranice „vyhovující“ (NV MO č. 12/2011): do věku, sedy-lehy za minutu, kliky za 30 s, metry za 12 minut */
  const ACR = { m: [[30, 42, 22, 2600], [35, 39, 22, 2500], [40, 34, 19, 2400], [45, 32, 16, 2200], [50, 29, 13, 2000], [99, 0, 0, 1800]], f: [[25, 35, 0, 2100], [30, 28, 0, 2000], [35, 26, 0, 1900], [40, 23, 0, 1800], [45, 20, 0, 1600], [99, 0, 0, 1500]] };
  function acrTxt(pid) {
    const q = P(pid), [, sl, kl, m] = ACR[q.f ? 'f' : 'm'].find(z => Math.max(18, q.age) <= z[0]), kdo = q.f ? 'vojákyně' : 'voják', C = [sl && `<b>${sl} sedů-lehů</b> za minutu`, kl && `<b>${kl} kliků</b> za půl minuty`, `<b>${cz(m)} metrů</b> za 12 minut`].filter(Boolean), t = C.length > 1 ? C.slice(0, -1).join(', ') + ' a běh ' + C[C.length - 1] : 'běh ' + C[0];
    return `${q.age < 18 ? `Až ti bude osmnáct: ${kdo} Armády ČR musí zvládnout aspoň` : `${kdo[0].toUpperCase() + kdo.slice(1)} Armády ČR ve tvém věku musí zvládnout aspoň`} ${t}.${!sl ? ' Sedy-lehy a kliky už v tomhle věku povinné nejsou.' : q.f ? ' Kliky ženy v normě nemají.' : ''}`;
  }
  /* běh: [běh s, chůze s] × kolikrát, podle týdne a kolikátý běh v týdnu */
  const C25 = [[[[60, 90, 8]]], [[[90, 120, 6]]], [[[90, 90, 1], [180, 180, 1], [90, 90, 1], [180, 180, 1]]], [[[180, 90, 1], [300, 150, 1], [180, 90, 1], [300, 0, 1]]], [[[300, 180, 3]], [[480, 300, 1], [480, 0, 1]], [[1200, 0, 1]]], [[[300, 180, 1], [480, 180, 1], [300, 0, 1]], [[600, 180, 1], [600, 0, 1]], [[1500, 0, 1]]], [[[1500, 0, 1]]], [[[1680, 0, 1]]], [[[1800, 0, 1]]]];
  function prgWork(id, pid) {
    const p = PRG[id], q = P(pid), items = [], push = (x, v, o) => { const z = sub(x, pid); if (!z) return; const e = X[z], D = itemOf(z, pid, { once: 1 }), na = u => u === 't' || u === 'ts'; D.se = 1;
      if (v != null && z !== x && !p.cas) { const u0 = X[x].u; /* náhrada se může počítat jinak: opakování ↔ vteřiny ↔ dechy */ if (na(e.u) && !na(u0)) v = Math.max(20, Math.round(v * (u0 === 'd' ? 5 : 3) / 5) * 5); else if (!na(e.u) && na(u0)) v = e.u === 'd' ? Math.max(3, Math.round(v / 6)) : /p/.test(e.u) ? 40 : Math.max(6, Math.round(v / 3)); } if (v != null) { delete D.sec; delete D.re; delete D.d; delete D.p; if (p.cas || e.u === 't' || e.u === 'ts') { D.sec = p.cas ? Math.round(v * (q.age >= 65 ? .7 : 1) / 5) * 5 : v; } else if (e.u === 'd') D.d = v; else if (e.u === 'p' || e.u === 'ps') D.p = v; else D.re = [v, v]; } if (p.kb && e.eq.some(z => /kettlebell/.test(z))) { D.g = 'kettlebell'; D.kg = steps('kettlebell', e)[0]; } else { delete D.kg; delete D.g; } delete D.why; D.pa = p.pa || 0; if (p.g === 'nase' && items.length && items[items.length - 1].x === z) return; items.push(Object.assign(D, o)); };
    if (id === 'box') { /* kola na pytli: cb = které kombinace hlas volá (seznam má přehrávač) */
      const R = q.age < 13 ? 40 : q.age < 16 || q.age >= 60 ? 60 : [0, 60, 90, 120][q.lv], pa = q.age < 16 || q.lv > 2 ? 45 : 60, NM = { a: 'přímé údery', b: 'rychlé kombinace', c: 'háky', d: 'všechno dohromady' }; let kolo = 0; const K = (x, cb, sec) => { const z = sub(x, pid) || 'boxjab', nm = cb && /^box(jab|hook)$/.test(z) ? NM[z === 'boxjab' && cb === 'c' ? 'b' : cb] : X[z].n.toLowerCase(); items.push(Object.assign(itemOf(z, pid, { once: 1 }), { se: 1, sec: sec || R, pa, nm: `${++kolo}. kolo: ${nm}` }, /^box(jab|hook)$/.test(z) ? { cb: z === 'boxjab' && cb === 'c' ? 'b' : cb } : {})); };
      push('jackLow', 40, { warm: 1 }); push('armcircles', 30, { warm: 1 }); push('trunkrot', 30, { warm: 1 }); if (fits(X.boxjab, pid, { noLv: true })) return { id, n: p.n, k: 'prog', id2: id, auto: 1, items: [], main: [], sec: 0 };
      K('boxjab', 'a'); K('boxjab', 'b'); K('boxhook', 'c'); K('boxkol', ''); if (!fits(X.boxkick, pid)) K('boxkick', '', Math.round(R / 20) * 10); K('boxjab', 'd'); items[items.length - 1].pa = 0; push(has('zebriny') ? 'zebhrud' : 'cheststretch', 30, { cool: 1 }); push('neck', 4, { cool: 1 }); push('child', 40, { cool: 1 });
    }
    else if (id === 'voj' || id === 'vojRoz') {
      const v = vojSt(pid, id), C = items.casti = [], op = q.age < 14 || q.age >= 55, hr = has('hrazda');
      /* jedna část tréninku: K kol cviků ze seznamu t po N armádních opakováních; stejný náhradní cvik v jednom kole jen jednou */
      const cast = (nm, t, N, o, K) => {
        const i0 = items.length; let i1 = i0;
        for (let k = 0; k < (K || 1); k++) {
          const byl = new Set();
          for (const z of t.split(' ')) {
            let [x, m] = z.split(':'); if (sub(x, pid) === 'klik' && q.lv < 2) x = 'klikKol'; const y = sub(x, pid); if (!y || byl.has(y)) continue; byl.add(y);
            push(x, !m ? null : m === '!' ? (op ? 3 : [0, 3, 5, 7][q.lv]) : /^ts?$/.test(X[x].u) ? Math.max(15, Math.round(N * m / 5) * 5) : m * N * (y !== x && m === '1' ? 2 : 1), o);                                              /* náhrada bývá jednodušší: dva dřepy místo jednoho výskoku */
            if (y !== x && items.length && items[items.length - 1].sec > 40) items[items.length - 1].sec = 40;
          }
          if (!k) i1 = items.length; if (K > 1 && items.length > i0) items[items.length - 1].pa = 60;
        }
        if (i1 > i0) C.push([K > 1 ? `${nm}, ${K} kola dokola` : nm, i0, i1]);
      };
      if (id === 'vojRoz') cast('Deset cviků', VOJ.roz, v.N, { pa: 0 });
      else {
        cast('Rozcvička', VOJ.roz, op ? 4 : 5, { warm: 1, pa: 0 }); if (items.length) items[items.length - 1].pa = 20;
        if (v.k === 'hr') { if (hr) { cast('Hrazda', VOJ.hr + (fits(X.shyb, pid) ? ' negat:!' : ' shybNeut:!'), v.N, { pa: 40 }, v.K); items[items.length - 1].pa = 30; } cast('Střed těla', VOJ.st, v.N, { pa: 0 }, hr ? 1 : v.K); }
        else cast(VOJ[v.k][0], VOJ[v.k][1], v.N, { pa: 10 }, v.K);
        if (items.length) items[items.length - 1].pa = 0; cast('Protažení', VOJ.pr, 1, { cool: 1, pa: 0 });
      }
    }
    else if (id === 'tibet') { const n = tibDose(pid).n; ['tib1', 'tib2', 'tib3', 'tib4', 'tib5'].forEach(x => push(x, n)); push('savasana', 45); }
    else if (id === 'beh') { const s = prgSt(pid, id), k = Math.min(26, (s && s.n) || 0), w = Math.floor(k / 3), t = C25[w][Math.min(k % 3, C25[w].length - 1)], R = (x, sec) => items.push(Object.assign(itemOf(x, pid, { once: 1 }), { se: 1, sec, pa: 0 })); R('chuze', 300); for (const [a, b, n] of t) for (let i = 0; i < n; i++) { R('run', a); if (b) R('chuze', b); } R('chuze', 300); items.tyden = w + 1; items.beh = k % 3 + 1; }
    else if (p.vyzva) {
      const s = prgSt(pid, id), n = (s && s.n) || 0, lv = q.lv * ageK(q.age);
      if (id === 'prkno') items.push(Object.assign(itemOf(sub('plank', pid) || 'plankKol', pid, { once: 1 }), { se: 1, sec: Math.round((15 + 10 * q.lv) * (1 + n * .13) / 5) * 5, pa: 0 }));
      else if (id === 'drepy') { const tot = Math.round((20 + n * 80 / 29) * (q.age >= 65 ? .4 : 1) / 4); items.push(Object.assign(itemOf(sub('squat', pid) || 'chairsit', pid, { once: 1 }), { se: 4, re: [tot, tot], pa: 45 })); }
      else if (id === 'kliky') { const x = sub(q.lv > 1 ? 'klik' : 'klikKol', pid) || 'klikZed', b = Math.max(4, Math.round((5 + lv * 5) * (1 + n * .07))); items.push(Object.assign(itemOf(x, pid, { once: 1 }), { se: 5, re: [b, b + 2], pa: 75 })); }
      else { const f = n / 24, I = (x, o) => { const z = sub(x, pid); if (z && !items.some(i => i.x === z)) items.push(Object.assign(itemOf(z, pid, { once: 1 }), o)); };
        I('hang', { se: 2, sec: 20 + Math.round(f * 25 / 5) * 5, pa: 60 }); I('negat', { se: 3, re: [2 + Math.round(f * 2), 3 + Math.round(f * 2)], pa: 90 }); I('shybGuma', { se: 3, re: [4 + Math.round(f * 3), 6 + Math.round(f * 3)], pa: 90 }); I('trxrow', { se: 3, re: [8, 12], pa: 60 }); }
    } else { /* a = zahřátí, l = kolo (podle úrovně 1–3×), z = protažení na konec */
      const K = p.kol ? Math.min(3, q.old || q.min <= 20 ? 1 : q.lv + 1) : 1, kus = (t, o) => { for (const z of (t || '').split(' ').filter(Boolean)) { const [x, v] = z.split(':'); push(x, v == null ? null : v === '@' ? (q.age >= 65 ? 2 : [0, 3, 5, 8][q.lv]) : +v, o); } };
      kus(p.a, { warm: 1, pa: 0 }); const i0 = items.length; for (let k = 0; k < K; k++) { kus(p.l); if (!k) items.kolo = [i0, items.length]; } if (p.z) items[items.length - 1].pa = 0; kus(p.z, { cool: 1, pa: 0 }); items.kol = K;
    }
    return { id, n: p.n, k: 'prog', id2: id, auto: p.auto, kol: items.kol || 1, kolo: items.kolo || null, casti: items.casti || null, items, main: items, sec: items.reduce((a, i) => a + itemSec(i), 0) };
  }
  function vProg(pid) {
    const q = P(pid); let h = '';
    for (const [g, t] of q.old ? ['babi', 'klid', 'telo', 'nase', 'pot', 'vyzva'].map(k => PG.find(z => z[0] === k)) : PG) {
      const L = Object.entries(PRG).filter(([id, p]) => p.g === g && (!p.od || q.age >= p.od) && (!p.do || q.age <= p.do) && (!p.eq || has(p.eq)) && !(id === 'beh' && fits(X.run, pid, { noEq: true, noLv: true }))); if (!L.length) continue;
      h += h2(t) + `<div class="ftgrid">${L.map(([id, p]) => { const s = prgSt(pid, id), st = s && p.vyzva ? `${Math.min(s.n || 0, p.vyzva)} z ${p.vyzva} dní` : id === 'tibet' ? `teď ${tibDose(pid).n}×` : id === 'voj' ? `${vojSt(pid, id).nm}, ${Math.max(1, Math.round(prgWork(id, pid).sec / 60))} min` : `${Math.max(1, Math.round(prgWork(id, pid).sec / 60))} min`; return `<button class="ftcard big" data-act="ftProgOpen" data-id="${id}">${th(p.o || sub(p.x, pid) || p.x, pid)}<b>${esc(p.n)}</b><span class="small mut">${esc(st)}</span></button>`; }).join('')}</div>`;
    }
    return h;
  }
  /* stránka programu */
  function dlgProg(id) {
    const pid = who(), p = PRG[id]; if (!p) return; const w = prgWork(id, pid), q = P(pid), s = prgSt(pid, id), tb = id === 'tibet' ? tibDose(pid) : null, hero = sub(p.x, pid) || p.x;
    const LI = w.casti ? w.casti.flatMap(([, a, b]) => w.items.slice(a, b)) : w.kolo ? [...w.items.filter(i => i.warm), ...w.items.slice(...w.kolo), ...w.items.filter(i => i.cool)] : w.items, ls = L => `<div class="ftls">${L.map(i => row(X[i.x], pid, { D: i })).join('')}</div>`;
    const head = id === 'box' ? `<p class="ftadj"><span><b>1</b> levá přímá · <b>2</b> pravá přímá · <b>3</b> levý hák · <b>4</b> pravý hák</span></p>` : id === 'tibet' ? `<div class="ftadj"><span>${tb.wk}. týden: <b>${tb.n} opakování</b></span><button class="icon-btn" data-act="ftTib" data-d="-2" aria-label="Míň">−</button><button class="icon-btn" data-act="ftTib" data-d="2" aria-label="Víc">+</button></div>` : id === 'beh' ? `<p class="ftadj"><span>${w.items.tyden}. týden, <b>${w.items.beh}. běh</b></span></p>` : id === 'voj' ? (v => `<p class="ftadj"><span>${v.t}. týden, ${v.den}. trénink: <b>${esc(v.nm)}</b></span></p>`)(vojSt(pid, id)) : p.vyzva ? `<p class="ftadj"><span>Den <b>${Math.min(((s && s.n) || 0) + 1, p.vyzva)}</b> z ${p.vyzva}</span></p>` : '';
    layer(p.n, `<div class="ftpg"><div class="ft3 ftpg3" id="ftOv"></div><h1>${esc(p.n)}</h1><p class="ftlead">${esc(p.p)}</p>${head}<p class="small mut">Pro ${esc(sklon((prof(pid) || {}).name || '', 4))} · ${LI.length} ${plural(LI.length, 'část', 'části', 'částí')} · asi ${mins(w.sec)}</p>${p.poz ? `<p class="note-box ftwarn">${ic('shield')} ${esc(p.poz)}</p>` : ''}${/^voj(Test)?$/.test(id) ? `<p class="note-box ftacr">${acrTxt(pid)}</p>` : ''}${w.casti ? w.casti.map(([t, a, b]) => `<h2>${esc(t)}</h2>${ls(w.items.slice(a, b))}`).join('') : w.kolo && (p.a || p.z) ? `<h2>Zahřátí</h2>${ls(w.items.filter(i => i.warm))}<h2>${w.kol > 1 ? `${w.kol} kola dokola` : 'Jedno kolo'}</h2>${ls(w.items.slice(...w.kolo))}<h2>Protažení</h2>${ls(w.items.filter(i => i.cool))}` : ls(LI)}</div>`,
      `<button class="btn ghost" data-act="ftPlay" data-k="${id}" data-tv="1">${ic('tv')} Na televizi</button><button class="btn" data-act="ftPlay" data-k="${id}">${ic('play')} Začít</button>`);
    mount('#ftOv', 'ov', st => { st.pad = 1.05; st.auto = true; st.setLook(lookFor(pid)); st.play(A[hero], { hot: hotOf(X[hero]) }); st.playing = true; }); thumbs($('#layer'));
  }

  /* ---------- Pokrok ---------- */
  function vPokrok(pid) {
    const q = P(pid), L = logsOf(pid), W = weights(pid), v = vol(pid, 7), sk = streak(pid), m30 = L.filter(l => l.d > addD(today(), -30));
    let h = `<div class="ftkpi"><div><b>${sk}</b><span>${plural(sk, 'den', 'dny', 'dní')} v řadě</span></div><div><b>${m30.length}</b><span>${plural(m30.length, 'cvičení', 'cvičení', 'cvičení')} za 30 dní</span></div><div><b>${cz(m30.reduce((a, l) => a + (l.s || 0), 0) / 3600, 1)}</b><span>hodin pohybu</span></div></div>`;
    h += h2('Co jsi tento týden procvičil/a'.replace('jsi tento týden procvičil/a', 'dostalo tento týden zabrat')) + `<section class="ftbm small"><div class="ft3 ftmap" id="ftMain"></div><div class="ftbmx">${Object.keys(v).length ? `<p class="small mut">Čím sytější, tím víc sérií. Cíl je kolem 10 sérií na sval za týden.</p><ul class="ftvol">${Object.entries(v).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([m, n]) => `<li><span>${SV[m][0]}</span><em>${cz(n, 1)}</em><i><b style="width:${Math.min(100, n * 10)}%"></b></i></li>`).join('')}</ul>` : '<p class="mut">Zatím nic. Po prvním tréninku se tu svaly vybarví.</p>'}<div class="seg ftturn"><button data-act="ftTurn" data-y="0" aria-pressed="true">Zepředu</button><button data-act="ftTurn" data-y="180" aria-pressed="false">Zezadu</button></div></div></section>`;
    h += h2('Váha', `<button class="link" data-act="ftVaha">${ic('plus')} Zapsat</button>`) + chartW(pid, W, q);
    const pr = Object.entries((rec(pid) || {}).rm || {}).filter(([x, z]) => X[x] && z.s && z.s.length).map(([x, z]) => ({ x, kg: Math.max(...z.s.map(s => s[1] || 0)), d: z.d })).filter(z => z.kg).sort((a, b) => b.kg - a.kg).slice(0, 6);
    if (pr.length) h += h2('Moje váhy na cvicích') + `<div class="ftprs">${pr.map(z => `<button class="ftpr" data-act="ftEx" data-x="${z.x}"><b>${cz(z.kg, 1)} kg</b><span>${esc(X[z.x].n)}</span></button>`).join('')}</div>`;
    h += h2('Deník') + (L.length ? `<div class="ftlog">${L.slice(0, 12).map(l => `<div class="ftlg"><span class="ftld"><b>${+l.d.slice(8)}.</b><small>${+l.d.slice(5, 7)}.</small></span><span class="grow"><b>${esc(l.n)}</b><span class="small mut">${[mins(l.s || 0), l.kc ? `${cz(l.kc)} kcal` : '', l.hr ? `tep ${l.hr}` : ''].filter(Boolean).join(' · ')}</span></span><button class="icon-btn" data-act="ftLogDel" data-id="${esc(l.id)}" aria-label="Smazat záznam">${ic('trash')}</button></div>`).join('')}</div>` : '<p class="mut">Tady se budou řadit hotové tréninky, jóga i dech.</p>');
    mount('#ftMain', 'main', st => { mapStage(st, pid, 'prsa', Object.fromEntries(Fit3D.MUS.map(m => [m, Math.min(1, (v[m] || 0) / 10)]))); st.view(0, 4); st.auto = true; });
    requestAnimationFrame(() => bindChart());
    return h;
  }
  /* graf váhy: jedna čára, popisky jen na koncích, detail po najetí */
  function chartW(pid, W, q) {
    if (W.length < 2) return `<section class="card ftchart"><p class="mut">${W.length ? `Poslední váha ${cz(W[0].kg, 1)} kg. Po druhém zápisu se ukáže křivka.` : 'Zapiš první váhu, nebo ji stáhni ze Samsung Health.'}</p></section>`;
    const L = W.slice(-60), x0 = new Date(L[0].d).getTime(), x1 = new Date(L[L.length - 1].d).getTime(), ks = L.map(z => z.kg), lo = Math.floor(Math.min(...ks) - 1), hi = Math.ceil(Math.max(...ks) + 1), X1 = d => 8 + 84 * (new Date(d).getTime() - x0) / Math.max(1, x1 - x0), Y = k => 88 - 76 * (k - lo) / Math.max(1, hi - lo), d = L[L.length - 1].kg - L[0].kg;
    const pts = L.map(z => [X1(z.d), Y(z.kg)]);
    return `<section class="card ftchart" data-ch='${esc(JSON.stringify(L.map((z, i) => [z.d, z.kg, +pts[i][0].toFixed(2), +pts[i][1].toFixed(2)])))}'><div class="row" style="justify-content:space-between;align-items:baseline"><b class="ftbig">${cz(ks[ks.length - 1], 1)} kg</b><span class="small mut">${d > 0 ? '+' : d < 0 ? '−' : '±'}${cz(Math.abs(d), 1)} kg od ${Kal.showDay(L[0].d)}</span></div>
      <div class="ftplot"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[lo, (lo + hi) / 2, hi].map(k => `<line x1="0" x2="100" y1="${Y(k)}" y2="${Y(k)}" class="g"/>`).join('')}<polyline points="${pts.map(z => z.map(n => n.toFixed(2)).join(',')).join(' ')}"/></svg>${[lo, hi].map(k => `<span class="yl" style="top:${Y(k)}%">${k}</span>`).join('')}<i class="dot" style="left:${pts[pts.length - 1][0]}%;top:${pts[pts.length - 1][1]}%"></i><i class="cur" hidden></i><span class="tipx" hidden></span></div>
      ${q.kid ? '<p class="small mut">Při růstu je normální, že váha stoupá. Sleduj ji spolu s výškou, ne samotnou.</p>' : ''}<details class="ftmore"><summary>Tabulka</summary><table class="fttb"><tbody>${L.slice(-14).reverse().map(z => `<tr><th scope="row">${Kal.showDay(z.d)}</th><td>${cz(z.kg, 1)} kg</td><td class="mut">${z.src === 'sh' ? 'Samsung Health' : ''}</td></tr>`).join('')}</tbody></table></details></section>`;
  }
  function bindChart() { const c = $('.ftchart[data-ch]'); if (!c) return; const D = JSON.parse(c.dataset.ch), pl = $('.ftplot', c), cur = $('.cur', c), tip = $('.tipx', c), mv = e => { const b = pl.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 100; let z = D[0]; for (const q of D) if (Math.abs(q[2] - x) < Math.abs(z[2] - x)) z = q; cur.hidden = tip.hidden = false; cur.style.left = z[2] + '%'; tip.style.left = cl(z[2], 14, 86) + '%'; tip.textContent = `${Kal.showDay(z[0])}: ${cz(z[1], 1)} kg`; }; pl.addEventListener('pointermove', mv); pl.addEventListener('pointerdown', mv); pl.addEventListener('pointerleave', () => { cur.hidden = tip.hidden = true; }); }

  /* ---------- celoobrazovkové okno ---------- */
  function layer(title, body, foot, cls) {
    $('#layer').innerHTML = `<div class="lx ftlx ${cls || ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="lx-top"><button class="icon-btn" data-act="ftClose" aria-label="Zavřít">${ic('x')}</button><span class="grow fttt">${esc(title)}</span></div><div class="lx-body">${body}</div>${foot ? `<div class="lx-foot"><div class="foot-row ftfr">${foot}</div></div>` : ''}</div>`;
    document.body.style.overflow = 'hidden';
  }
  function closeLayer() { FitSay.stop(); if (ST3.ov) ST3.ov.an = null; closeOverlay(); const y = V.ftY || 0; if (V.tab === 'fitness' || V.tab === 'home') { renderTab(); window.scrollTo(0, y); } }

  /* ---------- detail cviku: videoprůvodce ---------- */
  function openEx(id, back) {
    const e = X[id]; if (!e) return; const pid = who(), q = P(pid), D = dose(e, pid), no = fits(e, pid, { noLv: true }), sideable = !!A[id].mir; if (!$('#layer').firstChild) V.ftY = window.scrollY;
    const lnk = `https://www.youtube.com/results?search_query=${encodeURIComponent(/^Army|^scap/.test(e.yt) ? e.yt : (e.yt || e.n.replace(/\s*[–(].*$/, '') + ' cvik') + ' správná technika')}`;
    layer('Videoprůvodce', `<div class="ftex"><div class="ftvid"><div class="ft3" id="ftOv"></div><div class="ftcap" id="ftCap" aria-live="off"></div><div class="ftlab" id="ftLab" hidden></div>
        <div class="ftvc"><button class="icon-btn" data-act="ftPp" aria-label="Pozastavit">${ic('pause')}</button><button class="pill" data-act="ftSp" aria-label="Rychlost">1×</button><span class="ftcam" role="group" aria-label="Pohled">${[['a', 'Auto'], ['0', 'Zepředu'], ['90', 'Z boku'], ['180', 'Zezadu']].map(([k, l]) => `<button class="pill" data-act="ftCam" data-y="${k}" aria-pressed="${k === 'a'}">${l}</button>`).join('')}</span>${sideable ? `<button class="pill" data-act="ftMir">Druhá strana</button>` : ''}</div></div>
      <div class="ftexx"><h1>${esc(e.n)}</h1><p class="ftmus big">${e.m.map(m => `<i>${esc(SV[m][0])}</i>`).join('')}${e.m2.map(m => `<i class="eq">${esc(SV[m][0])}</i>`).join('')}</p>
      <button class="btn soft wide" data-act="ftTell">${ic('speaker')} Vysvětlit krok za krokem</button>
      <ol class="ftsteps" id="ftSt">${e.j.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
      ${e.poz ? `<p class="note-box ftwarn">${ic('shield')} ${esc(e.poz)}</p>` : ''}
      <section class="ftme"><p class="ftk">${esc(pid === CURPID ? 'Pro tebe' : 'Pro ' + sklon((prof(pid) || {}).name || '', 4))} · ${q.age} ${plural(q.age, 'rok', 'roky', 'let')}</p>${no ? `<b class="ftbig">${esc(no.charAt(0).toUpperCase() + no.slice(1))}</b><p>${e.easy ? `Zkus místo toho ${X[e.easy].n.toLowerCase()}.` : 'Vyber jiný cvik na stejný sval.'}</p>` : `<b class="ftbig">${esc(doseTxt(e, D))}</b>${D.kg ? `<p><b>${esc(kgTxt(e, D.kg, D.g))}</b>. ${esc(D.why)}</p>` : ''}${D.se > 1 ? `<p class="small mut">Pauza ${D.pa} s. V zásobě nech ${etapa(q.age).rez} opakování, nikdy až do selhání.</p>` : ''}${druh(e) === 'guma' && D.re && !e.str && e.id !== 'shybGuma' ? `<p class="small mut">${/^smycka/.test(e.eq[0]) && has('smycka') ? '' : 'Začni s nejslabší gumou. '}Až dáš ${D.re[1]} čistých opakování, ${e.id === 'gapart' ? 'chyť gumu víc u sebe' : /^smycka/.test(e.eq[0]) && has('smycka') ? 'stoupni si o kousek dál, ať je smyčka napnutější' : e.eq.some(z => /zebriny/.test(z)) ? 'vezmi silnější nebo si stoupni dál' : 'vezmi silnější nebo se postav víc rozkročmo'}.</p>` : ''}`}</section>
      ${e.ch.length ? `<h2>Na co si dát pozor</h2><ul class="ftbad">${e.ch.map(t => `<li>${ic('x')}<span>${esc(t)}</span></li>`).join('')}</ul>` : ''}
      ${e.easy || e.hard ? `<h2>Lehčí a těžší</h2><div class="ftls">${[e.easy, e.hard].filter(z => X[z]).map(z => row(X[z], pid)).join('')}</div>` : ''}
      <h2>Video se skutečným cvičencem</h2><div class="ftvids" id="ftOwn"></div><div class="row wrap" style="gap:8px"><a class="btn ghost sm" href="${lnk}" target="_blank" rel="noopener">${ic('search')} Najít na YouTube</a><button class="btn ghost sm" data-act="ftRec" data-x="${id}">${ic('cam')} Natočit vlastní</button></div><p class="small mut" style="margin-top:8px">Vlastní video zůstane jen v tomhle zařízení. Hodí se na kontrolu techniky, natoč se z boku.</p></div></div>`,
      `<button class="btn ghost" data-act="ftOne" data-x="${id}" data-tv="1">${ic('tv')} Na televizi</button><button class="btn" data-act="ftOne" data-x="${id}">${ic('play')} Cvičit teď</button>`);
    V.ftX = id; V.ftBack = back || '';
    mount('#ftOv', 'ov', st => { st.pad = 1.06; st.speed = 1; st.auto = true; st.setLook(lookFor(pid)); st.play(A[id], { hot: hotOf(e), reset: true }); st.playing = true; V.ftDir = 1; direct(st, e); });
    FitVid.show(id); thumbs($('#layer'));
  }
  /* „režie“: popisek pohybu, střídání záběrů a štítky k tělu */
  function direct(st, e) {
    const cap = $('#ftCap'), lab = $('#ftLab'), base = (A[e.id].cam || [30, 8]).slice(), alt = Math.abs(base[0]) > 55 && Math.abs(base[0]) < 125 ? 32 : 88; let rep = 0, li = -1, lt = 0;
    st.on('phase', m => { if (cap) { cap.textContent = m.l; cap.dataset.br = m.br || ''; } });
    st.on('rep', n => { rep = n; if (!V.ftDir || st.user) return; const k = Math.floor(n / Math.max(2, 2 * Fit3D.clip(A[e.id]).reps)) % 3, s = st.mir ? -1 : 1; st.yaw = s * (k === 1 ? (Math.abs(base[0]) > 90 ? Math.sign(base[0] || 1) * (180 - alt) : alt) : base[0]); st.pitch = k === 2 ? base[1] + 10 : base[1]; });
    /* štítky s radami: jeden po druhém, ukazují na část těla */
    const T = e.t || []; clearInterval(direct.iv); if (!lab || !T.length) return;
    const place = () => { if (!lab.isConnected) { clearInterval(direct.iv); return; } if (li < 0 || lab.hidden) return; const p = st.screen(T[li][0]); if (!p) { lab.hidden = true; return; } const w = st.w || 1, left = p.x > .5; lab.style.left = cl(p.x * 100, 4, 96) + '%'; lab.style.top = cl(p.y * 100, 8, 86) + '%'; lab.classList.toggle('l', left && w < 900); };
    const next = () => { li = (li + 1) % T.length; lab.textContent = T[li][1]; lab.hidden = false; place(); lt = now(); };
    direct.iv = setInterval(() => { if (!lab.isConnected) { clearInterval(direct.iv); return; } if (document.visibilityState === 'hidden') return; const q = now() - lt; if (lab.hidden ? q > 5200 : q > 3600) { if (lab.hidden) next(); else { lab.hidden = true; lt = now() - 3600; } } else place(); }, 60);
    lt = now() - 3400; lab.hidden = true;
  }
  /* přečíst kroky nahlas a zvýraznit je */
  function tell() { const L = $$('#ftSt li'); if (!L.length) return; FitSay.unlock(); L.forEach(l => l.classList.remove('on')); FitSay.seq(L.map(l => l.textContent), i => L.forEach((l, k) => l.classList.toggle('on', k === i)), () => L.forEach(l => l.classList.remove('on'))); }

  /* ---------- plán: přehled tréninku ---------- */
  function dlgPlan() {
    const pid = who(), s = planState(pid), w = build(pid, s.idx), W = wave(pid), q = P(pid), T = split(pid); V.ftY = window.scrollY;
    const wrow = i => `<div class="ftprow">${row(X[i.x], pid, { D: i })}${i.slot ? `<button class="icon-btn" data-act="ftSwap" data-s="${esc(w.n + '|' + i.slot)}" data-x="${i.x}" aria-label="Vyměnit ${esc(X[i.x].n)}">${ic('swap')}</button>` : ''}</div>`;
    layer('Plán tréninku', `<div class="ftpg"><p class="ftk">${W.w}. týden plánu${W.k === 4 ? ' · lehčí' : ''}</p><h1>${esc(w.n)}</h1><p class="ftlead">${w.main.length} ${plural(w.main.length, 'cvik', 'cviky', 'cviků')} · asi ${Math.round(w.sec / 60)} min · ${GOALS[q.goal] ? GOALS[q.goal][0].toLowerCase() : ''}</p>
      <h2>Zahřátí</h2><div class="ftls slim">${w.items.filter(i => i.warm).map(i => row(X[i.x], pid, { D: i })).join('')}</div><h2>Hlavní část</h2><div class="ftls">${w.main.map(wrow).join('')}</div><h2>Protažení</h2><div class="ftls slim">${w.items.filter(i => i.cool).map(i => row(X[i.x], pid, { D: i })).join('')}</div>
      <h2>Celý cyklus</h2><div class="ftcyk">${T.map((t, i) => `<span class="${i === ((s.idx % T.length) + T.length) % T.length ? 'on' : ''}">${esc(t.n)}</span>`).join('')}</div><p class="small mut">Tři týdny přidáváme, čtvrtý je lehčí. Každé čtyři týdny se část cviků vymění.${typeof Rz !== 'undefined' && Rz.canManage && Rz.canManage(CUR()) ? '' : ''}</p>${typeof Rz !== 'undefined' && Rz.canManage && Rz.canManage(CUR()) ? `<button class="btn ghost" data-act="ftRozvrh">${ic('cal')} Dát tréninky do denního rozvrhu</button>` : ''}</div>`,
      `<button class="btn ghost" data-act="ftPlay" data-k="plan" data-tv="1">${ic('tv')} Na televizi</button><button class="btn" data-act="ftPlay" data-k="plan">${ic('play')} Začít</button>`);
    thumbs($('#layer'));
  }
  function dlgSwap(key, x) {
    const pid = who(), s = key.split('|')[1], e = X[x], L = [...new Set([...(SL[s] || []), ...Object.values(X).filter(z => z.m[0] === e.m[0] && !z.str && !z.jo && !z.tc && !z.vo && !z.ka && !/^tib/.test(z.id)).map(z => z.id)])].filter(id => id !== x && !fits(X[id], pid, { noLv: true })).slice(0, 8);
    openDlg(`<h2>Vyměnit: ${esc(e.n)}</h2><p class="small mut">Cviky na stejné svaly, které jdou ve tvé posilovně.</p><div class="ftls" style="margin-top:12px">${L.map(id => `<button class="ftrow" data-sw="${id}">${th(id, pid)}<span class="grow"><b>${esc(X[id].n)}</b><span class="small mut">${esc(eqTxt(X[id]))}</span></span></button>`).join('') || '<p class="mut">Jiný vhodný cvik tu není.</p>'}</div><div class="acts"><button class="btn ghost" data-act="dlgClose">Nechat</button></div>`, d => { d.addEventListener('click', z => { const b = z.target.closest('[data-sw]'); if (!b) return; const r = ens(pid); r.sw = Object.assign({}, r.sw, { [key]: { id: b.dataset.sw, u: now() } }); keep(r); closeDlg(); dlgPlan(); toast('Vyměněno.'); }); thumbs(d); }, 'Vyměnit cvik');
  }

  /* ---------- nastavení člena ---------- */
  function dlgProfil(tab) {
    const pid = who(), p = prof(pid), q = P(pid), r = rec(pid), raw = (r && r.p) || {}, st = { sex: q.sex, act: q.act, goal: q.goal, lv: q.lv, dny: new Set(q.dny), min: q.min, lim: new Set(q.lim), jidlo: q.jidlo || '', look: Object.assign({}, q.look || {}) }, kid = q.kid;
    const sg = (id, L, cur) => `<div class="seg" id="${id}">${L.map(([v, l, s]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${l}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
    const lk = lookFor(pid), by = raw.by || (p.bday && p.bday.length === 10 ? p.bday : '');
    openDlg(`<h2>${esc(p.name)}: údaje pro trénink</h2>
      <div class="ftf2"><label class="field"><span>Váha (kg)</span><input class="inp" id="fpW" inputmode="decimal" value="${q.set || weights(pid).length ? cz(q.kg, 1) : ''}" placeholder="${q.kg}"></label><label class="field"><span>Výška (cm)</span><input class="inp" id="fpH" inputmode="numeric" value="${raw.h || ''}" placeholder="${q.h}"></label></div>
      <div class="ftf2"><label class="field"><span>Narozeniny</span><input class="inp" id="fpB" inputmode="numeric" value="${by ? esc(Kal.showDay(by)) : ''}" placeholder="20. 4. 2013"></label><div class="field"><span>Pohlaví</span>${sg('fpS', [['m', 'Muž'], ['f', 'Žena']], st.sex)}</div></div>
      <div class="field"><span>Co chci</span>${sg('fpG', Object.entries(GOALS).filter(([k]) => !kid || k !== 'zhubnout').map(([k, v]) => [k, v[0]]), st.goal)}</div>
      <div class="field"><span>Jak na tom jsem</span>${sg('fpL', [[1, 'Začátek'], [2, 'Už cvičím'], [3, 'Pokročilí']], st.lv)}</div>
      <div class="field"><span>Kdy budu cvičit</span><div class="seg ftdn" id="fpD">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button type="button" data-n="${n}" aria-pressed="${st.dny.has(n)}">${WD[n]}</button>`).join('')}</div></div>
      <div class="field"><span>Kolik času</span>${sg('fpM', [[20, '20 min'], [30, '30 min'], [45, '45 min'], [60, '60 min'], [75, '75 min']], st.min)}</div>
      <div class="field"><span>Přes den</span>${sg('fpA', [1, 2, 3, 4].map(n => [n, ACTS4[n][0]]), st.act)}</div>
      <div class="field"><span>Na co brát ohled</span><div class="lkchips" id="fpO">${Object.entries(LIMS).filter(([k]) => k !== 'tehu' || (st.sex === 'f' && q.age >= 15 && q.age < 56)).map(([k, l]) => `<button type="button" class="pill" data-l="${k}" aria-pressed="${st.lim.has(k)}">${l}</button>`).join('')}</div></div>
      <div class="field"><span>Jídlo</span>${sg('fpJ', [['', 'Všechno'], ['veg', 'Bez masa'], ['lak', 'Bez laktózy'], ['lep', 'Bez lepku']], st.jidlo)}</div>
      <details class="lkmore"><summary>Vzhled mojí figurky</summary><div class="ftlook"><div class="ft3" id="fpFig"></div><div><div class="field"><span>Účes</span>${sg('fpHr', [['kratke', 'Krátké'], ['dlouhe', 'Dlouhé'], ['culik', 'Culík'], ['drdol', 'Drdol'], ['kudrny', 'Kudrny'], ['ksiltovka', 'Kšiltovka'], ['zadne', 'Bez vlasů']], lk.hair)}</div><div class="field"><span>Barva vlasů</span><div class="swatches" id="fpHc">${Object.entries(Fit3D.HAIRC).map(([k, c]) => `<button type="button" data-v="${k}" style="background:${c}" aria-label="${k}" aria-pressed="${c === lk.hairc}"></button>`).join('')}</div></div><label class="pzchk"><input type="checkbox" id="fpGl"${lk.glasses ? ' checked' : ''}> Brýle</label></div></div></details>
      <div class="row wrap" style="gap:8px;margin-top:14px"><button type="button" class="btn ghost sm" data-act="ftGym">Moje posilovna</button><button type="button" class="btn ghost sm" data-act="ftHod">Hodinky a Samsung Health</button></div>
      <p class="small" id="fpE" role="alert" style="color:var(--bad);margin-top:8px"></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="fpOk">Uložit</button></div>`, d => {
      const one = (id, f) => { const b = $('#' + id, d); b.addEventListener('click', e => { const z = e.target.closest('[data-v]'); if (!z) return; f(z.dataset.v); $$('[data-v]', b).forEach(y => y.setAttribute('aria-pressed', String(y === z))); }); };
      one('fpS', v => { st.sex = v; fig(); }); one('fpG', v => { st.goal = v; }); one('fpL', v => { st.lv = +v; }); one('fpM', v => { st.min = +v; }); one('fpA', v => { st.act = +v; }); one('fpJ', v => { st.jidlo = v; }); one('fpHr', v => { st.look.hair = v; fig(); }); one('fpHc', v => { st.look.hairc = v; fig(); });
      $('#fpGl', d).onchange = e => { st.look.gl = e.target.checked ? 1 : 0; fig(); };
      $('#fpD', d).addEventListener('click', e => { const z = e.target.closest('[data-n]'); if (!z) return; const n = +z.dataset.n; if (st.dny.has(n)) { if (st.dny.size > 1) st.dny.delete(n); } else st.dny.add(n); z.setAttribute('aria-pressed', String(st.dny.has(n))); });
      $('#fpO', d).addEventListener('click', e => { const z = e.target.closest('[data-l]'); if (!z) return; const k = z.dataset.l; if (st.lim.has(k)) st.lim.delete(k); else st.lim.add(k); z.setAttribute('aria-pressed', String(st.lim.has(k))); });
      const fig = () => mount('#fpFig', 'ov', s => { s.pad = 1; s.auto = true; const H = Fit3D.HAIRC; s.setLook(Object.assign({}, lookFor(pid), { f: st.sex === 'f' }, st.look.hair ? { hair: st.look.hair } : {}, st.look.hairc ? { hairc: H[st.look.hairc] } : {}, st.look.gl != null ? { glasses: !!st.look.gl } : {})); s.play(A.hora, { hot: {} }); s.playing = true; });
      $('details', d).addEventListener('toggle', e => { if (e.target.open) fig(); });
      $('#fpOk', d).onclick = () => {
        const er = $('#fpE', d), num = s => parseFloat(String($(s, d).value).replace(/\s/g, '').replace(',', '.')), kg = num('#fpW'), h = num('#fpH'), bt = $('#fpB', d).value.trim(), b = bt ? Kal.parseDay(bt) : '';
        if ($('#fpW', d).value.trim() && !(kg >= 15 && kg <= 250)) { er.textContent = 'Váhu napiš v kilech, třeba 82,5.'; $('#fpW', d).focus(); return; }
        if ($('#fpH', d).value.trim() && !(h >= 80 && h <= 230)) { er.textContent = 'Výšku napiš v centimetrech, třeba 178.'; $('#fpH', d).focus(); return; }
        if (b === null || (b && b.length !== 10)) { er.textContent = 'Narozeniny napiš i s rokem, třeba 20. 4. 2013.'; $('#fpB', d).focus(); return; }
        const o = { sex: st.sex, act: st.act, goal: st.goal, lv: st.lv, dny: [...st.dny].sort(), min: st.min, lim: [...st.lim], jidlo: st.jidlo, look: st.look }; if (h) o.h = Math.round(h); if (b) o.by = b;
        saveP(pid, o); if (kg && (!weights(pid).length || Math.abs(kg - P(pid).kg) > .04 || !weights(pid).some(z => z.d === today()))) addW(pid, kg);
        if (b && p && !p.bday) { p.bday = b; touch(p); }
        closeDlg(); renderTab(); toast('Uloženo. Trénink i jídlo jsou přepočítané.');
      };
    }, 'Údaje pro trénink');
  }
  function dlgVaha() { const pid = who(), q = P(pid); openDlg(`<h2>Zapsat váhu</h2><label class="field"><span>Dnes vážím (kg)</span><input class="inp" id="vaK" inputmode="decimal" value="${cz(q.kg, 1)}" autofocus></label><p class="small mut" style="margin-top:8px">Nejlíp ráno po probuzení, stačí jednou týdně.</p><div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="vaS">Uložit</button></div>`, d => { $('#vaS', d).onclick = () => { const k = parseFloat($('#vaK', d).value.replace(',', '.')); if (!(k >= 15 && k <= 250)) { $('#vaK', d).focus(); return; } addW(pid, k); closeDlg(); renderTab(); toast('Váha je zapsaná.'); }; }, 'Zapsat váhu'); }
  /* moje posilovna: co máme doma */
  /* čísla z políčka: „5 7 9“, „4,5 6,8“ i „5,7,9“ */
  const nums = t => { t = String(t).trim(); return (/[\s;]/.test(t) ? t.split(/[\s;]+/).map(z => z.replace(/,$/, '').replace(',', '.')) : t.split(',')).map(parseFloat).filter(z => z >= .5 && z <= 120); };
  function dlgGym() {
    const G = {}; Object.entries(EQ).forEach(([k, v]) => { if (k !== 'podlozka') (G[v[1]] = G[v[1]] || []).push(k); }); const txt = L => L.map(z => cz(z, 1)).join('  ');
    openDlg(`<h2>Naše posilovna</h2><p class="small mut">Zaškrtnuté je to, co máte doma. Plány i cviky na svaly se podle toho hned přeskládají, pro celou rodinu.</p><div id="gyFo" class="ftgf"></div>${Object.entries(G).map(([g, L]) => `<div class="field"><span>${EQG[g]}</span><div class="ftgy">${L.map(k => `<button type="button" class="pill" data-e="${k}" aria-pressed="${has(k)}">${EQ[k][0]}</button>`).join('')}</div></div>${g === 'c' ? `<label class="field" data-for="cinky"><span>Čísla na jednoručkách (kg)</span><textarea class="inp" id="gyC" rows="2" autocomplete="off" spellcheck="false">${txt(dial())}</textarea></label><label class="field" data-for="kettlebell"><span>Kettlebelly (kg)</span><input class="inp" id="gyK" inputmode="text" autocomplete="off" value="${txt(kbells())}"></label><p class="small mut" id="gyH">Opiš čísla z kolečka na čince a odděl je mezerou. Váhy pak vychází přesně na to, co se dá nastavit.</p>` : ''}`).join('')}<p class="small mut" id="gyN" style="margin-top:12px"></p><div class="acts"><button class="btn ghost" id="gyF">${ic('cam')} Přidat fotku</button><button class="btn" id="gyOk">Hotovo</button></div>`, d => {
      const cnt = () => { const n = Object.values(X).filter(e => eqOk(e)).length; $('#gyN', d).textContent = `S tímhle vybavením jde ${n} z ${Object.keys(X).length} cviků.`; $$('[data-for]', d).forEach(z => { z.hidden = !has(z.dataset.for); }); $('#gyH', d).hidden = !has('cinky') && !has('kettlebell'); }; cnt(); FitVid.gym($('#gyFo', d));
      d.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const v = b.getAttribute('aria-pressed') !== 'true'; setEq(b.dataset.e, v); b.setAttribute('aria-pressed', String(v)); cnt(); });
      const save = (id, k, cur, uniq) => { const el = $(id, d); el.onchange = () => { let L = nums(el.value).sort((a, b) => a - b); if (uniq) L = [...new Set(L)]; if (L.length && L.join() !== cur().join()) { setG(k, L); toast('Váhy jsou uložené.'); } el.value = txt(cur()); }; }; save('#gyC', 'cinkyV', dial, 1); save('#gyK', 'kbV', kbells);
      $('#gyF', d).onclick = () => FitVid.pick('image/*', f => FitVid.put('gym', f).then(() => FitVid.gym($('#gyFo', d))));
      $('#gyOk', d).onclick = () => { closeDlg(); renderTab(); };
    }, 'Naše posilovna');
  }
  /* tréninkové dny jako položky denního rozvrhu (s připomínkou do telefonu) */
  function toRozvrh() {
    const pid = who(), q = P(pid), t = now(), old = Object.values(S.custom).find(c => c && c.t === 'dr' && !c.deleted && c.ft === pid);
    openDlg(`<h2>Trénink do denního rozvrhu</h2><p class="small mut">Každý tréninkový den (${q.dny.map(n => WD[n]).join(', ')}) se objeví v Úkolech a telefon připomene začátek.</p><label class="field"><span>V kolik</span><input class="inp" type="time" id="rzT2" value="${old ? old.tm : q.kid ? '16:30' : '18:00'}"></label><div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="rzS2">Uložit</button></div>`, d => { $('#rzS2', d).onclick = () => { const tm = $('#rzT2', d).value || '18:00', o = Object.assign(old || { id: 'dr-' + uid(), t: 'dr', lang: 'task', st: {}, un: {}, by: CURPID, createdAt: t, ft: pid }, { tm, title: 'Trénink', emo: '💪', who: [pid], days: q.dny.join(''), k: '', min: 0, pts: 0, rem: 1, note: 'Fitness → Dnes' }); S.custom[o.id] = o; touch(o); if (Rz.topUp) try { Rz.topUp(true); } catch (e) { /* nic */ } closeDlg(); toast('Tréninky jsou v denním rozvrhu.'); }; }, 'Do rozvrhu');
  }

  /* ---------- spuštění tréninku ---------- */
  function workFor(k, pid) { return k === 'plan' ? build(pid, planState(pid).idx) : k.startsWith('sval-') ? musWork(pid, k.slice(5)) : prgWork(k, pid); }
  function finish(pid, w, o) { /* uložit hotový trénink */
    const ex = o.ex || {}, l = { n: w.n, k: w.k, id2: w.id2 || '', s: Math.round(o.sec), kc: Math.round(o.kc || 0), ex, v: volOf(ex) }; if (o.hr) l.hr = o.hr; const id = addLog(pid, l);
    if (w.k === 'prog') { const r = ens(pid), z = r.pr[w.id2] || {}; if (!z.st || z.d !== today()) r.pr[w.id2] = Object.assign({}, z, { st: z.st || today(), n: (z.n || 0) + 1, d: today(), u: now() }); keep(r); }
    return id;
  }

  /* ---------- Domů, hledání ---------- */
  function homeInfo(p) {
    const s = planState(p.id), w = s.isDay && !s.done ? build(p.id, s.idx) : null, L = [];
    if (w) L.push({ t: `Dnes: ${w.n} (${Math.round(w.sec / 60)} min)`, hot: true }); else if (s.done) L.push({ t: 'Dnešní trénink je hotový ✓' }); else L.push({ t: s.next ? `Další trénink: ${WDL[wdOf(s.next)]}` : 'Trénink, jóga, dech a jídlo' });
    L.push({ t: s.wk ? `Tento týden ${s.wk} z ${s.goal}` : 'Posilovna, 5 Tibeťanů, jóga, dech' }); return { lines: L, n: 0 };
  }
  const acts = {
    ftTab: el => { V.ftTab = el.dataset.k; if (V.tab !== 'fitness') { V.lang = 'hub'; V.tab = 'fitness'; render(); } else renderTab(); window.scrollTo(0, 0); },
    ftMus: el => pickMus(el.dataset.m), ftSk: el => { V.ftSk = el.dataset.k; const y = window.scrollY; renderTab(); window.scrollTo(0, y); }, ftTurn: el => { const s = ST3.main; if (s) s.view(+el.dataset.y, 4); $$('.ftturn button').forEach(b => b.setAttribute('aria-pressed', String(b === el))); },
    ftMusGo: () => startWork('sval-' + (V.ftM || 'prsa')), ftEx: el => openEx(el.dataset.x), ftPlan: () => dlgPlan(), ftSwap: el => dlgSwap(el.dataset.s, el.dataset.x),
    ftProgOpen: el => { if (!$('#layer').firstChild) V.ftY = window.scrollY; dlgProg(el.dataset.id); },
    ftTib: el => { const pid = who(); prgStart(pid, 'tibet'); const r = ens(pid), z = r.pr.tibet; r.pr.tibet = Object.assign({}, z, { adj: (z.adj || 0) + +el.dataset.d, u: now() }); if (tibDose(pid).n < 1) r.pr.tibet.adj = z.adj; keep(r); dlgProg('tibet'); },
    ftPlay: el => startWork(el.dataset.k, el.dataset.tv === '1'), ftOne: el => startOne(el.dataset.x, el.dataset.tv === '1'), ftClose: () => closeLayer(),
    ftPp: el => { const s = ST3.ov; if (!s) return; s.playing = !s.playing; el.innerHTML = ic(s.playing ? 'pause' : 'play'); el.setAttribute('aria-label', s.playing ? 'Pozastavit' : 'Přehrát'); },
    ftSp: el => { const s = ST3.ov; if (!s) return; s.speed = s.speed === 1 ? .5 : 1; el.textContent = s.speed === 1 ? '1×' : '0,5×'; },
    ftCam: el => { const s = ST3.ov, y = el.dataset.y; if (!s) return; $$('.ftcam button').forEach(b => b.setAttribute('aria-pressed', String(b === el))); if (y === 'a') { V.ftDir = 1; s.user = null; s.auto = true; const c = A[V.ftX].cam || [30, 8]; s.yaw = s.mir ? -c[0] : c[0]; s.pitch = c[1]; } else { V.ftDir = 0; s.auto = false; s.view(+y, 8); } },
    ftMir: () => { const s = ST3.ov, e = X[V.ftX]; if (s) { s.play(A[e.id], { mir: !s.mir, hot: hotOf(e) }); } }, ftTell: () => tell(),
    ftRec: el => FitVid.pick('video/*', f => FitVid.put('v:' + el.dataset.x, f).then(() => { FitVid.show(el.dataset.x); toast('Video je uložené v tomhle zařízení.'); })),
    ftProfil: () => dlgProfil(), ftVaha: () => dlgVaha(), ftGym: () => { closeDlg(); dlgGym(); }, ftHod: () => { closeDlg(); FitHod.open(); }, ftTv: () => FitTv.dlg(), ftRozvrh: () => toRozvrh(),
    ftLogDel: el => { const pid = who(), id = el.dataset.id; confirmDlg('Smazat záznam?', 'Zmizí z deníku i z přehledu svalů.', 'Smazat', () => { const r = ens(pid); if (r.log[id]) { r.log[id] = { x: 1, u: now(), at: 0 }; keep(r); } renderTab(); }, 'Nechat', true); }
  };
  function startWork(k, tv) { const pid = who(), w = workFor(k, pid); if (!w.items.length) { toast('Na tohle teď nemám vhodný cvik. Zkus přidat vybavení.'); return; } if (w.k === 'prog') prgStart(pid, k); if (!$('#layer').firstChild) V.ftY = window.scrollY; FitPlay.start(pid, w, { tv }); }
  function startOne(x, tv) { const pid = who(), e = X[x], i = itemOf(x, pid, { once: 1 }); FitPlay.start(pid, { id: 'one', n: e.n, k: 'sval', auto: 0, items: [i], main: [i], sec: itemSec(i) }, { tv }); }
  function open(tab) { if (!CUR()) return; V.lang = 'hub'; V.tab = 'fitness'; if (tab) V.ftTab = tab; closeDlg(); render(); }
  /* po odchodu z Fitness figurku zastavit, ať nežere baterii */
  setInterval(() => { for (const k of ['main', 'ov']) { const s = ST3[k]; if (s && !s.cv.isConnected && s.an && s.cv.parentNode === null) s.an = null; } }, 4000);

  return { view, acts, open, homeInfo, who, P, prof, rec, ens, keep, age, weights, addW, energy, etapa, ETAPY, build, split, dose, doseTxt, kgTxt, fits, sub, has, kgStep, prgWork, PRG, planState, logsOf, addLog, finish, vol, itemSec, setSec, kcalOf, lookFor, hotOf, stage, mount, thumbs, th, layer, closeLayer, dlgProg, startWork, h2, row, cz, mins, mss, today, addD, dk, wdOf, diffD, WD, WDL, COL, LIMS, ST3, tibDose, _: { ree, musWork, load, wave, SL, SLO, saveP, setEq, setG, C25, volOf, est, pickGear, steps, dial, kbells, gear, druh } };
})();
