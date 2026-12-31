/* Rodinný expres – vyhledávání přes celou aplikaci (lupa nahoře, na počítači i klávesa /).
   Najde aplikace a předměty, nastavení, recepty (i skryté vlastní), léky (jen čí rozvrh člověk vidí), úkoly, kalendář,
   členy rodiny, nákupní seznam a slovíčka. Na háčky a velká písmena se nehledí. */
'use strict';
const Hledat = (() => {
  let res = [], timer = 0;
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const ORDER = ['Aplikace', 'Nastavení', 'Recepty', 'Fitness', 'Výživa', 'Motory', 'Hodinky', 'Domácí práce', 'Kuchyň', 'Léky', 'Úkoly', 'Kalendář', 'Rodina', 'Nákup', 'Slovíčka'];
  const MAX = { 'Domácí práce': 9, Kuchyň: 9, Aplikace: 6, Nastavení: 6, Recepty: 6, Léky: 6, Úkoly: 5, Kalendář: 5, Rodina: 5, Nákup: 5, Slovíčka: 6 };
  const goTab = tab => () => { V.lang = 'hub'; V.tab = tab; render(); window.scrollTo(0, 0); };
  const act = (name, data) => () => { const el = document.createElement('button'); Object.assign(el.dataset, data || {}); if (ACT[name]) ACT[name](el); };
  const then = (f, g) => () => { f(); setTimeout(g, 80); };
  /* všechno, co jde najít – sestaví se při každém otevření (data se mezitím mohou změnit) */
  function index(p) {
    const L = [], admin = Acct.isAdmin(), add = (g, t, s, ico, fn, kw, pr) => L.push({ g, t, s: s || '', ico: ico || 'grid', fn, pr: pr || 0, kw: fold([t, s, kw].join(' ')) }); /* pr: při stejné shodě výš */
    /* aplikace */
    add('Aplikace', 'Domů', 'přehled dne', 'home', goTab('home'), 'hlavní rozcestník');
    add('Aplikace', 'Učení', 'jazyky a školní předměty', 'grid', goTab('hub'), 'lekce');
    if (Acct.can('ukoly')) add('Aplikace', 'Úkoly', 'úkoly a domácí práce', 'task', goTab('ukoly'), 'úkolovník domácnost');
    if (Acct.can('skola')) add('Aplikace', 'Škola', 'rozvrh, úkoly do školy, známky', 'book', goTab('skola'), 'bakaláři známky rozvrh písemka');
    if (Acct.can('nakup') && (Shop.joined || Sync.ready)) add('Aplikace', 'Nákup', 'společný nákupní seznam', 'cart', goTab('shop'), 'nákupní seznam koupit');
    if (Acct.can('darky') && Sync.ready) add('Aplikace', 'Dárky', 'soukromé tipy na dárky', 'gift', goTab('darky'), 'dárkovník narozeniny vánoce');
    if (Acct.can('kalendar')) add('Aplikace', 'Kalendář', 'svátky, prázdniny, narozeniny', 'cal', goTab('kal'), 'odpočet události prázdniny');
    if (Acct.can('leky')) add('Aplikace', 'Léky a vitamíny', 'rozvrh, připomínky, co s čím', 'pill', goTab('leky'), 'prášky tablety doplňky');
    if (Acct.can('recepty')) add('Aplikace', 'Receptář', 'jídla, smoothie, stacky', 'pot', goTab('recepty'), 'recepty vaření jídlo');
    if (typeof Fit !== 'undefined' && Acct.can('fitness')) {
      const f = (tab, a) => then(goTab('fitness'), act('ftTab', { k: tab }), a), A0 = 'fitness cvičení posilovna trénink ';
      add('Aplikace', 'Fitness', 'trénink, svaly, jóga, dech a jídlo', 'dumb', goTab('fitness'), A0 + 'hubnutí svaly kalorie hodinky samsung health televize');
      add('Fitness', 'Vybrat sval k tréninku', 'cviky do naší posilovny', 'dumb', f('svaly'), A0 + 'biceps triceps břicho prsa záda nohy hýždě');
      add('Fitness', 'Dechová cvičení a Wim Hof', 'hlas tě provede', 'dumb', f('dech'), A0 + 'dýchání wimhof otužování box 478 klid');
      add('Fitness', 'Jídelníček a kalorie', 'porce pro každého', 'dumb', f('jidlo'), A0 + 'bílkoviny dieta strava jídlo');
      for (const [id, x] of Object.entries(Fit.PRG)) add('Fitness', x.n, x.t, 'dumb', then(goTab('fitness'), act('ftProgOpen', { id })), A0 + (x.g === 'vojna' ? 'vojenská kalistenika armáda vojna army' : 'jóga tibeťané tai chi kalanetika výzva'));
      for (const e of Object.values(FitData.X)) add('Fitness', e.n, e.m.map(m => FitData.SV[m][0].toLowerCase()).join(', '), 'dumb', then(goTab('fitness'), act('ftEx', { x: e.id })), 'cvik posilování ' + (e.yt || ''));
    }
    add('Aplikace', 'Rodina', 'členové, přihlášení, výzva', 'people', goTab('family'), 'členové žebříček');
    add('Aplikace', 'Já', 'můj profil a nastavení', 'user', goTab('me'), 'profil');
    for (const s of SUBJECTS) add('Aplikace', s.name, s.kind === 'lang' ? 'jazyk' : 'předmět', s.kind === 'lang' ? 'chat' : 'book', act('subj', { id: s.id }), s.kind);
    if (typeof MOTORY !== 'undefined') {
      const K = { pist: 'setrvačník ojnice kliková hřídel válec', ctyr: 'benzinový motor čtyřdobý ventil vačka svíčka jiskra', nafta: 'diesel dieselový vznětový vstřikovač žhavicí', dva: 'dvoudobý motorová pila moped křovinořez olej', elektro: 'elektrický elektroauto magnet cívka rekuperace', souboj: 'porovnání účinnost zvuk', valce: 'čtyřválec šestiválec v8', okoli: 'olej chlazení turbo výfuk alternátor startér baterie rozvody katalyzátor', spojka: 'rozjezd pedál', prevody: 'řazení ozubená kola zpátečka automat', kola: 'diferenciál pohon poloosa 4x4' };
      const m = (t, s, a, d, kw) => add('Motory', t, s, 'motor', then(act('subj', { id: 'mo' }), act(a, d)), 'motor motory auto ' + kw);
      for (const k of MOTORY.KAP) m(k.n, k.d, 'moKap', { id: k.id }, K[k.id] || ''); m('Jízda s řazením', 'spojka, plyn a řadicí páka', 'moHra', { id: 'jizda' }, 'převodovka řidič simulátor hra'); m('Dílna', 'poznej, co se porouchalo', 'moHra', { id: 'dilna' }, 'závada oprava mechanik kontrolka');
    }
    if (typeof DOMACI !== 'undefined') {
      const z = act('subj', { id: 'dp' }), d = (t, s, f, kw, pr) => add('Domácí práce', t, s, 'shirt', then(z, f), kw, pr), D = DomData;
      d('Vyfotit prádlo', 'kam patří a jak ho vyprat', act('dpFoto'), 'fotka třídění kam s tím praní domácnost'); d('Vyprat krok za krokem', 'pračka Samsung', act('dpPrat'), 'návod jak prát praní prádlo'); d('Usušit krok za krokem', 'sušička LG', act('dpSusit'), 'návod jak sušit sušení prádlo'); d('Kolik se vejde do pračky', 'spočítá kila', act('dpVejde', { id: 'prat' }), 'náplň váha buben prádlo');
      for (const [k, x] of Object.entries(D.TYPY)) d(x.n, 'jak vyprat a usušit', act('dpTyp', { id: k }), 'praní prádlo ' + (x.mat ? (D.LAT[x.mat] || {}).n || '' : '')); for (const [k, x] of Object.entries(D.KOSE)) d('Hromádka: ' + x.n, x.co, act('dpHrom', { id: k }), 'jak třídit prádlo'); for (const x of D.SKV) d('Skvrna: ' + x.n, x.k[0], act('dpSkv', { id: x.id }), 'vyčistit flek');
      d('Co to hlásí', 'chybové kódy pračky, sušičky a kuchyně', act('dpKod'), 'chyba error porucha displej kód svítí pípá pračka sušička trouba myčka deska robot', 2); for (const x of DomKody.KODY) if ('ps'.includes(x.s)) d(`${DomKody.jmeno(x)}: ${x.n}`, DomKody.STROJ[x.s].slice(0, 2).join(' '), act('dpKod', { id: x.id }), 'kód chyba error hlásí porucha displej ' + (x.w || ''));
      /* kuchyň */
      const K = KuchData, kz = then(z, act('dpJdi', { id: 'kuhome' })), k = (t, s, a, o, kw, pr) => add('Kuchyň', t, s, 'pot', then(kz, act(a, o)), kw, pr);
      for (const [i, n, w] of [['t', 'Trouba', 'péct pečení siemens'], ['m', 'Myčka', 'nádobí bosch'], ['d', 'Varná deska', 'plotna indukce sporák faber vařit'], ['r', 'Robot Monsieur Cuisine', 'mixér lidl vařit']]) k(n, 'krok za krokem', 'kuStr', { id: i }, w + ' návod', 2);
      k('Pustit myčku', 'krok za krokem', 'kuPus', {}, 'zapnout nádobí tableta', 1); k('Vyklidit myčku', 'odkud začít', 'kuVyk', {}, 'vyndat nádobí', 1); k('Co kam v myčce', 'koše, zásuvka a co do ní nesmí', 'kuKam', {}, 'nádobí naskládat'); k('Hoří olej na pánvi', 'co udělat hned', 'kuHor', {}, 'oheň požár hasit kouř'); k('Poskládat robota', 'nože, nádoba, víko', 'kuSlo', {}, 'monsieur cuisine složit');
      for (const x of K.KODY) k(`${DomKody.jmeno(x)}: ${x.n}`, DomKody.STROJ[x.s].slice(0, 2).join(' '), 'dpKod', { id: x.id }, 'kód chyba error hlásí porucha displej ' + (x.w || ''));
      for (const x of Object.values(K.PEC)) k(x.n, `trouba, výška ${x.v.join(' a ')}, ${x.obal ? 'podle obalu' : x.st ? `gril ${x.st}` : `${x.t[0]} °C`}`, 'kuPec', { id: x.id }, 'péct upéct trouba na kolik stupňů ' + ({ d: 'drůbež', m: 'maso', y: 'ryba', k: 'koláč', c: 'cukroví', b: 'pečivo' }[x.s] || ''));
      for (const x of K.VAR) k(x.n, 'na varné desce', 'kuVarD', { id: x.id }, 'vařit uvařit plotna stupeň'); for (const x of K.NT) k('Trouba: ' + x.n, 'návod', 'kuNT', { id: x.id }, 'siemens'); for (const x of K.NM) k('Myčka: ' + x.n, 'návod', 'kuNM', { id: x.id }, 'bosch nádobí'); for (const x of K.ND) k('Deska: ' + x.n, 'návod', 'kuND', { id: x.id }, 'faber plotna indukce'); for (const x of K.NR) k('Robot: ' + x.n, 'návod', 'kuNR', { id: x.id }, 'monsieur cuisine');
      for (const x of K.PRR) k('Robot: ' + x.n, x.na, 'kuProg', { id: x.id }, 'monsieur cuisine program'); for (const x of K.POT) k(x.n, DomKody.STROJ[x.s][0] + ', co s tím', 'kuPot', { id: x.id }, 'problém nejde ' + (x.w || '')); for (const h of KUCH.HRY) k(h.n, h.d, 'kuHra', { id: h.id }, 'hra kuchyň');
      for (const [i, n, w] of [['sek', 'Robot: nasekat a namlít', K.SEK.map(x => x.n).join(' ')], ['para', 'Robot: jak dlouho v páře', K.PARA.map(x => x.n).join(' ')], ['smo', 'Robot: smoothie', 'ovoce banán mango mrkev'], ['pom', 'Robot: pomalé vaření', 'guláš pečeně']]) k(n, 'stupně a časy', 'kuTab', { id: i }, w);
      D.NEH.forEach((x, i) => d(x.n, 'co s tím', act('dpNeh', { id: i }), 'nehoda problém prádlo')); d('Do sušičky nikdy', 'co se zničí', act('dpNik'), 'zákaz sušení'); d('Péče o pračku a sušičku', 'filtry, buben, nádobka', act('dpPece'), 'čištění údržba pračka sušička'); for (const h of DOMACI.HRA) d(h.n, h.d, act('dpHra', { id: h.id }), 'hra prádlo');
    }
    if (typeof HODINKY !== 'undefined') {
      const h = (t, s, f, kw) => add('Hodinky', t, s, 'watch', then(act('subj', { id: 'ho' }), f), 'hodinky hodiny ručičky čas ' + kw);
      for (const k of HODINKY.LEK) h(k.n, k.d, act('hoLek', { id: k.id }), 'kolik je hodin čtení hodin'); for (const k of HODINKY.STR) h(k.n, k.d, act('hoStr', { id: k.id }), 'strojek jak fungují uvnitř'); for (const u of HODINKY.URO) h('Trénink: ' + u.n.toLowerCase(), u.d, act('hoTre', { id: u.id }), 'procvičit'); h('Minutovka', 'kolik hodin přečteš za minutu', act('hoMin'), 'rekord hra'); h('Dílna hodinek', 'co je s nimi?', act('hoDil'), 'závada oprava hodinář');
    }
    if (typeof VYZIVA !== 'undefined') {
      const w = VYZIVA.kdo(p), z = act('subj', { id: 'vy' }), v = (t, s, f, kw) => add('Výživa', t, s, 'plate', then(z, f), 'výživa jídlo zdraví podcast ' + kw);
      for (const t of VYZIVA.temata(w)) { const x = VYZIVA.TX(t, w); v(x.n, x.k, act('vyTema', { id: t.id }), x.h); }
      if (!w.kid) for (const x of VyzData.DOP) v(x.n, x.t === 'n' ? 'doplněk · zbytečné' : x.t === 'x' ? 'doplněk · pozor' : 'doplněk · ' + x.kolik, act('vyDopl', { id: x.id }), 'doplněk doplňky stravy ' + (x.s || '') + ' ' + (x.na || ''));
      v('Pravda, nebo mýtus?', 'hra o jídle', act('vyHra'), 'kvíz pověry');
    }
    if (typeof Pz !== 'undefined') add('Aplikace', 'Poznávačka ptáků', 'přírodopis', 'eye', act('pzOpen', { m: 'home' }), 'ptáci');
    /* nastavení */
    const meSet = (t, s, kw) => add('Nastavení', t, s, 'cog', goTab('me'), kw);
    meSet('Denní cíl', 'Já → Nastavení', 'cíl xp minut');
    meSet('Režim soustředění (ADHD)', 'Já → Nastavení', 'adhd soustředění focus jedna věc');
    meSet('Vzhled podle svátků', 'Já → Nastavení', 'vánoce velikonoce halloween téma vzhled barvy sváteční');
    meSet('Připomínky učení', 'Já → Připomínky', 'upozornění notifikace připomínka');
    meSet('Rychlost hlasu a výslovnost', 'Já → Nastavení', 'hlas čtení britská americká');
    meSet('Zvuky a animace', 'Já → Nastavení', 'zvuk efekty animace poslech mluvení');
    add('Nastavení', 'Souhrn mého nastavení', 'všechno na jednom místě', 'cog', goTab('souhrn'), 'přehled souhrn');
    if (admin) add('Nastavení', 'Přehled nastavení rodiny', 'pro správce – všichni a jejich práva', 'people', goTab('prehled'), 'správce práva oprávnění admin');
    add('Nastavení', 'Upravit můj profil', 'narozeniny, barva, denní cíl', 'edit', act('editProfile', { id: p.id }), 'jméno narozeniny barva věk');
    if (Sync.ready) add('Nastavení', 'Přihlášení a heslo', 'Rodina → Přihlášení', 'lock', goTab('family'), 'heslo účet email e-mail login přihlásit odhlásit');
    if (Acct.can('leky')) add('Nastavení', 'Hlídání léků', 'kdo dostane zprávu, když léky nejsou odškrtnuté', 'pill', then(goTab('leky'), act('lkWatch', { p: p.id })), 'hlídání upozornění léky');
    if (Acct.can('kalendar') && admin) add('Nastavení', 'Kalendář Google', 'napojit rodinný kalendář', 'cal', then(goTab('kal'), act('kalGoogle')), 'google ical');
    if (admin && Sync.linked) add('Nastavení', 'Zálohy na serveru', 'každou noc, 30 dní zpět', 'cloud', then(goTab('family'), act('srvBackups')), 'záloha obnovit');
    add('Nastavení', 'Záloha do souboru', 'uložit nebo obnovit data', 'cloud', act('backup'), 'záloha export soubor');
    if (Acct.can('rodina')) add('Nastavení', 'Přidat člena rodiny', 'nový profil', 'plus', then(goTab('family'), act('newProfile')), 'nový člen profil');
    if (Acct.canMerge()) add('Nastavení', 'Sloučit dva členy', 'když je někdo v rodině dvakrát', 'people', then(goTab('family'), act('acctMerge')), 'sloučit duplicita');
    if (!PWA.standalone) add('Nastavení', 'Přidat aplikaci na plochu', 'instalace a offline', 'device', act('install'), 'instalovat plocha offline');
    /* recepty */
    if (typeof Rec !== 'undefined' && Acct.can('recepty')) for (const r of Rec.all()) add('Recepty', r.title, [(Rec.CATS.find(c => c[0] === r.cat) || [0, ''])[1], r.priv ? 'skrytý' : r.sb ? 'sbírka' : ''].filter(Boolean).join(' · '), 'pot', act('rcOpen', { id: r.id }), [(r.tags || []).join(' '), (r.ing || []).join(' '), (r.stack || []).map(x => x.name).join(' ')].join(' '));
    /* léky – jen rozvrhy, které člověk smí vidět */
    if (typeof Lek !== 'undefined') for (const x of Lek.people()) for (const it of Lek.itemsOf(x.id)) add('Léky', it.name, [x.id === p.id ? 'můj rozvrh' : x.name, (it.times || []).map(t => t.replace(/^0/, '')).join(', '), it.dose].filter(Boolean).join(' · '), 'pill', () => { V.lkWho = x.id; goTab('leky')(); }, (Lek.CAT[it.cat] || {}).t);
    /* úkoly: moje, zadané mnou, správce všechny */
    if (typeof Uk !== 'undefined' && Acct.can('ukoly')) for (const t of Object.values(S.custom)) if (t && t.t === 'uk' && !t.deleted && (t.for === p.id || t.by === p.id || admin) && S.profiles[t.for]) add('Úkoly', `${t.emo ? t.emo + ' ' : ''}${t.title}`, `pro ${(S.profiles[t.for] || {}).name || '?'}`, 'task', goTab('ukoly'), t.note);
    /* kalendář: rok dopředu */
    if (typeof Kal !== 'undefined' && Acct.can('kalendar')) { try { const seen = new Set(); for (const e of Kal.events({ days: 400 })) { if (seen.has(e.t)) continue; seen.add(e.t); add('Kalendář', e.t, Kal._.when(e).txt, 'cal', then(goTab('kal'), act('kalOpen', { id: e.id })), e.loc); } } catch (e) { /* kalendář ještě nenačtený */ } }
    /* rodina */
    for (const x of profilesList()) add('Rodina', x.name, AGES[x.age] + (Acct.loginOf(x.id) ? ' · ' + Acct.showL(Acct.loginOf(x.id)) : ''), 'user', admin ? then(goTab('family'), act('acctMember', { id: x.id })) : goTab('family'), '');
    /* nákupní seznam */
    try { if (Shop.joined && Acct.can('nakup')) for (const it of Object.values(Shop._.st().lists.s.data.items)) if (it && !it.x) add('Nákup', it.n, it.d ? 'koupeno' : it.q || 'na seznamu', 'cart', goTab('shop'), it.note); } catch (e) { /* seznam není */ }
    return L;
  }
  function words(p, q) {
    const out = [], f = fold(q); if (f.length < 2) return out;
    for (const l of p.langs || []) {
      if (!COURSE[l]) continue;
      for (const it of allItems(l)) {
        const a = fold(it.cz), b = fold(it.disp);
        if (a.startsWith(f) || b.startsWith(f) || a.includes(' ' + f) || b.includes(' ' + f)) { out.push({ g: 'Slovíčka', t: it.disp, s: `${it.cz} · ${LANGS[l].name}`, ico: 'chat', fn: () => { V.wq = q; switchLang(l); V.tab = 'review'; renderTab(); }, sc: a === f || b === f ? 20 : 8 }); if (out.length > 40) return out; }
      }
    }
    return out;
  }
  /* shoda od začátku slova (kratší dotaz uvnitř slova nehledá – „vit“ nenajde „upravit“) */
  const words2 = s => s.split(/[^a-z0-9]+/).filter(Boolean);
  function score(e, f) {
    const t = fold(e.t), qs = words2(f); if (!qs.length) return 0;
    if (t === f) return 30;
    if (t.startsWith(f)) return 20;
    const tw = words2(t), kw = words2(e.kw);
    if (qs.every(q => tw.some(w => w.startsWith(q)))) return 14;
    if (f.length >= 4 && t.includes(f)) return 8;
    if (qs.every(q => kw.some(w => w.startsWith(q)))) return 4;
    if (f.length >= 5 && e.kw.includes(f)) return 2;
    return 0;
  }
  let base = [];
  function search(q) {
    const p = CUR(), f = fold(q.trim());
    if (!f) return base.filter(e => e.g === 'Aplikace' && !SUBJECTS.some(s => s.name === e.t)).slice(0, 11).concat(base.filter(e => e.g === 'Nastavení').slice(0, 4));
    const L = base.map(e => Object.assign({}, e, { sc: score(e, f) })).filter(e => e.sc > 0).concat(words(p, q.trim()));
    const out = [];
    for (const g of ORDER) out.push(...L.filter(e => e.g === g).sort((a, b) => b.sc - a.sc || (b.pr || 0) - (a.pr || 0) || String(a.t).localeCompare(String(b.t), 'cs')).slice(0, MAX[g]));
    return out;
  }
  function draw() {
    const box = $('#hlR'), inp = $('#hlQ'); if (!box || !inp) return;
    const q = inp.value; res = search(q);
    if (!res.length) { box.innerHTML = `<p class="mut hd-none">Na „${esc(q)}“ nic nemám. Zkuste jiné slovo.</p>`; return; }
    let h = '', g = '';
    res.forEach((e, i) => { if (e.g !== g) { g = e.g; h += `<h3 class="hd-g">${esc(q.trim() ? g : g === 'Aplikace' ? 'Rychle otevřít' : g)}</h3>`; } h += `<button class="hd-row" data-act="hlPick" data-i="${i}">${ic(e.ico)}<span class="grow"><b>${esc(e.t)}</b>${e.s ? `<span class="small mut">${esc(e.s)}</span>` : ''}</span>${ic('next')}</button>`; });
    box.innerHTML = h;
  }
  function open() {
    const p = CUR(); if (!p) return;
    closeDlg();
    base = index(p);
    $('#layer').innerHTML = `<div class="hd" role="dialog" aria-modal="true" aria-label="Hledat v aplikaci"><div class="hd-bar">${ic('search')}<input class="inp" id="hlQ" type="search" placeholder="Hledat v aplikaci – recept, lék, úkol, nastavení…" autocomplete="off" enterkeyhint="search" aria-label="Hledat"><button class="icon-btn" data-act="hlClose" aria-label="Zavřít">${ic('x')}</button></div><div class="hd-res" id="hlR"></div></div>`;
    document.body.style.overflow = 'hidden';
    const inp = $('#hlQ');
    inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(draw, 60); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); draw(); if (res[0]) pick(0); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); const b = $('#hlR .hd-row'); if (b) b.focus(); }
    });
    $('#hlR').addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const L = $$('#hlR .hd-row'), i = L.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); const j = i + (e.key === 'ArrowDown' ? 1 : -1);
      if (j < 0) inp.focus(); else if (L[j]) L[j].focus();
    });
    draw();
    /* hned (ve stejném klepnutí), ať se na telefonu otevře klávesnice */
    try { inp.focus({ preventScroll: true }); } catch (e) { /* nic */ }
    setTimeout(() => { try { if (document.activeElement !== inp) inp.focus(); } catch (e) { /* nic */ } }, 60);
  }
  function close() { $('#layer').innerHTML = ''; document.body.style.overflow = ''; }
  function pick(i) { const e = res[i]; close(); if (e && e.fn) e.fn(); }
  const acts = { hledat: () => open(), hlClose: () => close(), hlPick: el => pick(+el.dataset.i) };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#layer .hd')) { e.preventDefault(); close(); return; }
    if ((e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey))) && CUR() && !$('#layer').firstChild && !$('#dlg').firstChild && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && !(document.activeElement || {}).isContentEditable) { e.preventDefault(); open(); }
  });
  return { open, close, acts, _: { index, search, fold } };
})();
