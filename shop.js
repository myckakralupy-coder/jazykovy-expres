/* Rodinný expres – nákupní seznam.
   Společný seznam pro rodiče (a děti, kterým ho pošlete) a soukromá sekce jen pro rodiče.
   Každý seznam má vlastní tajný kód a telefon ho dostane jen odkazem: kdo odkaz nemá (babička), nic nevidí,
   a do telefonu dítěte se soukromá sekce vůbec nestáhne – ani když si v aplikaci přepne profil.
   Seznam je uložený i v telefonu, takže v obchodě funguje bez signálu; změny se pošlou, jakmile je internet,
   a ostatní telefony je díky Supabase Realtime uvidí během vteřiny. Data nejsou v rodinné synchronizaci ani v zálohách.
   Fotky věcí jsou na serveru zvlášť (tabulka shop_pics) a v telefonu v mezipaměti, v seznamu je jen odkaz. */
'use strict';
const Shop = (() => {
  const LS = 'jx1:shop', KS = ['s', 'p'];
  const CATS = [
    ['ovo', 'Ovoce a zelenina', '🥕'], ['pec', 'Pečivo', '🥖'], ['mas', 'Maso, uzeniny a ryby', '🥩'],
    ['mle', 'Mléčné a chlazené', '🧀'], ['trv', 'Trvanlivé a vaření', '🥫'], ['sla', 'Sladké a slané', '🍫'],
    ['nap', 'Nápoje', '🥤'], ['mra', 'Mražené', '🧊'], ['dro', 'Drogerie a domácnost', '🧴'], ['jin', 'Ostatní', '🛍️']
  ];
  const CAT = Object.fromEntries(CATS.map(c => [c[0], c]));
  /* oddělení podle slova (bez diakritiky, začátek slova); „=“ = jen celé slovo, „_“ = mezera; delší shoda vyhrává */
  const DICT = {
    ovo: 'jablk jablek jablic hrusk hrusek =hruska banan pomeranc mandarin klementin citron limet grep kiwi ananas mango avokad hrozn jahod malin boruvk ostruzin rybiz angrest tresn visn svestk merunk broskv nektarin meloun dyne dyni cuket okurk okurek rajc paprik mrkev mrkv petrzel celer brambor cibul cesnek porek salat spenat brokolic kvetak zeli kapust kedlub ridkv ridkev redkvick zampion houb hrib zazvor bylink bazalk kopr pazitk rukol polnick chilli fazolk cherry batat ovoce zelenin chren repa lilek fenykl pomel datl =fiky granatov',
    pec: 'rohlik chleb chlebic baget housk kaiserk veka veky toust croissant kroasan kolac koblih buchet buchta buchty vanock pecivo tortil =pita bulk loupak dalamank sendvic makovk pletynk mazanec knedlik strudl zavin',
    mas: 'maso masa kure kurat kurec krut krocan vepr hovez telec telet jehnec kachn kachen =husa husi krkovic kotlet plec panenk mlete mleteho rizek rizk steak slanin sunk salam parek parky klobas spekac jitrnic jelit tlacenk pastik uzen ryb losos pstruh kapr treska krevet filet prsa prsic stehn stehyn kridl kridel jatr hamburger sekan cevap gyros',
    mle: 'mlek mlecn mlicn jogurt tvaroh tvaruz smetan slehack masl syr eidam gouda mozzarel parmaz hermelin =niva cottage lucin ricott mascarpon kefir podmasl acidof vejce vajec vajic puding margarin =rama pomazank termix zakys cheddar feta balkansk drozd hummus bramborovy_salat jogobel tavene',
    trv: 'mouk cukr =sul soli ryz testovin spaget makaron penne fusill kolink nudl lasagn kuskus bulgur quinoa cocka cocky cocku fazol hrach ovesn vlock musli cerealie cornflak olej ocet octa kecup horcic majonez tatark dresink omack konzerv tunak sardink koren koreni pepr bujon =med medu dzem marmelad nutell arasidove_masl kakao kav =caj caje cajov pudink prasek_do_peci vanilk skoric kypric strouhank kokos rozink orech semink sezam chia polevk instant oliv protlak passata pyre kukuric krupic kroupy pohank mleta_paprik kokosove_mlek pesto mung cizrn jahl amarant spald lusteni sojov tofu tempeh seitan kesu mandl lnene psyllium datl',
    sla: 'cokolad bonbon susenk oplatk tycink chips lupink bramburk krekr preclik popcorn gumov medvid lizat zvykack dort zakusk muffin pernik cukrov orisk arasid pistac kesu mandl lentilk marshmal sladkost bonbonier kinder =milka tatrank horalk',
    nap: 'voda vody vodu mineralk dzus limonad sirup cola kofol sprit fanta pivo piva =vino vina svarak =rum vodk slivovic becherovk whisk =gin prosecc sekt tonic energet redbull ledovy_caj smoothie mattoni radler cider',
    mra: 'mrazen zmrzlin nanuk hranolk pizz =led ledu kostky_ledu rybi_prsty',
    dro: 'toaletn papirov kapesnik ubrousk praci =jar avivaz na_nadobi do_mycky myck sampon mydl sprchov zubn kartacek deodor =deo antiperspir holic zilet vlozk tampon plenk =pleny vlhcen krem odlicov vatov sacky sacku pytl alobal foli pecici_papir houbick hadr uterk cistic =savo domestos =wc baterie zarovk svick zapalovac sirky lepic izolep kondom ubrus kelimk osvezovac',
    jin: 'krmiv granul stelivo kvetin =leky noviny casopis'
  };
  const PRIO = [['mrazen', 'mra'], ['kostky ledu', 'mra'], ['na nadobi', 'dro'], ['do mycky', 'dro'], ['na prani', 'dro'], ['pro psy', 'jin'], ['pro kocky', 'jin']];
  const STEMS = [];
  for (const [c, s] of Object.entries(DICT)) for (const w of s.split(' ')) if (w) STEMS.push({ w: w.replace(/^=/, '').replace(/_/g, ' '), ex: w[0] === '=', c });
  STEMS.sort((a, b) => b.w.length - a.w.length);
  /* obchody: Billa a Lidl rovnou, další si rodina přidá. Tvary pro „jde do …“ a „je v …“ u známých řetězců */
  const SHOPS0 = [['billa', 'Billa', 1], ['lidl', 'Lidl', 2]];
  const DECL = { planeo: ['Planea', 'v Planeu'], billa: ['Billy', 'v Bille'], lidl: ['Lidlu', 'v Lidlu'], albert: ['Alberta', 'v Albertu'], kaufland: ['Kauflandu', 'v Kauflandu'], tesco: ['Tesca', 'v Tescu'],
    penny: ['Penny', 'v Penny'], globus: ['Globusu', 'v Globusu'], makro: ['Makra', 'v Makru'], dm: ['dm', 'v dm'], rossmann: ['Rossmannu', 'v Rossmannu'], teta: ['Tety', 'v Tetě'],
    coop: ['Coopu', 'v Coopu'], hruska: ['Hrušky', 'v Hrušce'], zabka: ['Žabky', 'v Žabce'], flop: ['Flopu', 've Flopu'], norma: ['Normy', 'v Normě'], lekarna: ['lékárny', 'v lékárně'],
    drogerie: ['drogerie', 'v drogerii'], pekarna: ['pekárny', 'v pekárně'], reznictvi: ['řeznictví', 'v řeznictví'], ikea: ['IKEA', 'v IKEA'], obi: ['OBI', 'v OBI'] };
  /* obrázek k věci: emoji podle slova (bez diakritiky, začátek slova), jinak podle oddělení */
  const EMO = [['mlek', '🥛'], ['mlicn', '🥛'], ['kefir', '🥛'], ['rohlik', '🥖'], ['baget', '🥖'], ['veka', '🥖'], ['housk', '🥯'], ['croissant', '🥐'], ['kroasan', '🥐'], ['chlebic', '🥪'], ['chleb', '🍞'], ['toust', '🍞'],
    ['masl', '🧈'], ['vejce', '🥚'], ['vajic', '🥚'], ['syr', '🧀'], ['eidam', '🧀'], ['jogurt', '🥣'], ['tvaroh', '🥣'], ['smetan', '🥛'], ['banan', '🍌'], ['jablk', '🍎'], ['jablek', '🍎'], ['hrusk', '🍐'],
    ['citron', '🍋'], ['limet', '🍋'], ['pomeranc', '🍊'], ['mandarin', '🍊'], ['klementin', '🍊'], ['hrozn', '🍇'], ['jahod', '🍓'], ['tresn', '🍒'], ['broskv', '🍑'], ['kiwi', '🥝'], ['ananas', '🍍'],
    ['meloun', '🍉'], ['mango', '🥭'], ['avokad', '🥑'], ['rajc', '🍅'], ['okurk', '🥒'], ['paprik', '🫑'], ['mrkev', '🥕'], ['mrkv', '🥕'], ['brambor', '🥔'], ['cibul', '🧅'], ['cesnek', '🧄'],
    ['brokolic', '🥦'], ['salat', '🥬'], ['spenat', '🥬'], ['zeli', '🥬'], ['kukuric', '🌽'], ['houb', '🍄'], ['zampion', '🍄'], ['kure', '🍗'], ['kurec', '🍗'], ['kridl', '🍗'], ['maso', '🥩'],
    ['vepr', '🥩'], ['hovez', '🥩'], ['steak', '🥩'], ['rizk', '🥩'], ['slanin', '🥓'], ['sunk', '🥓'], ['salam', '🥓'], ['parek', '🌭'], ['parky', '🌭'], ['klobas', '🌭'], ['spekac', '🌭'], ['ryb', '🐟'],
    ['losos', '🐟'], ['kapr', '🐟'], ['tunak', '🐟'], ['krevet', '🦐'], ['testovin', '🍝'], ['spaget', '🍝'], ['nudl', '🍜'], ['ryz', '🍚'], ['mouk', '🌾'], ['vlock', '🌾'], ['musli', '🥣'],
    ['cukr', '🍬'], ['=sul', '🧂'], ['olej', '🫒'], ['oliv', '🫒'], ['=med', '🍯'], ['dzem', '🍯'], ['kav', '☕'], ['=caj', '🍵'], ['caje', '🍵'], ['kakao', '☕'], ['cokolad', '🍫'], ['susenk', '🍪'],
    ['oplatk', '🍪'], ['bonbon', '🍬'], ['dort', '🎂'], ['zmrzlin', '🍦'], ['nanuk', '🍦'], ['pizz', '🍕'], ['hranolk', '🍟'], ['chips', '🍟'], ['bramburk', '🍟'], ['popcorn', '🍿'], ['orech', '🥜'],
    ['orisk', '🥜'], ['arasid', '🥜'], ['pivo', '🍺'], ['piva', '🍺'], ['=vino', '🍷'], ['vina', '🍷'], ['prosecc', '🥂'], ['dzus', '🧃'], ['voda', '💧'], ['vody', '💧'], ['mineralk', '💧'],
    ['cola', '🥤'], ['kofol', '🥤'], ['limonad', '🥤'], ['toaletn', '🧻'], ['papirov', '🧻'], ['kapesnik', '🧻'], ['ubrousk', '🧻'], ['sampon', '🧴'], ['mydl', '🧼'], ['sprchov', '🧴'], ['krem', '🧴'],
    ['zubn', '🪥'], ['kartacek', '🪥'], ['plenk', '👶'], ['=pleny', '👶'], ['praci', '🧺'], ['avivaz', '🧺'], ['=jar', '🧽'], ['houbick', '🧽'], ['baterie', '🔋'], ['zarovk', '💡'], ['svick', '🕯️'],
    ['krmiv', '🐾'], ['granul', '🐾'], ['kvetin', '💐'], ['kecup', '🍅'], ['lego', '🧱'], ['hrack', '🧸'], ['darek', '🎁'], ['knih', '📚']];
  const EMO_PICK = ['🥛', '🥖', '🍞', '🥐', '🧈', '🥚', '🧀', '🥣', '🍌', '🍎', '🍐', '🍋', '🍊', '🍇', '🍓', '🍅', '🥒', '🫑', '🥕', '🥔', '🧅', '🧄', '🥦', '🥬', '🍄', '🍗', '🥩',
    '🥓', '🌭', '🐟', '🍝', '🍚', '🌾', '🫒', '🍯', '☕', '🍵', '🍫', '🍪', '🍬', '🍦', '🍕', '🍟', '🥜', '🍺', '🍷', '🧃', '💧', '🥤', '🧻', '🧴', '🧼', '🪥', '🧺', '🧽', '👶', '🐾', '💐', '🎁', '🛒'];
  /* vlastní kresby (emoji bochníku ani rohlíku není). Uložené jsou jako nejbližší emoji a neviditelný znak –
     starší verze aplikace tak ukáže aspoň to emoji: bochník 🍞, rohlík 🥖, celozrnný rohlík 🥖 */
  const WJ = '\u2060', A_CHL = '🍞' + WJ, A_ROH = '🥖' + WJ, A_CEL = '🥖' + WJ + WJ;
  const rohlik = (a, b, c, ln, sd) => `<defs><linearGradient id="b" x1=".3" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><path d="M5 48C7 29 22 13 41 10c9-1.400 17 1.500 18.600 7.500 1.300 5-3.200 7.600-8.600 8.300C37 27.500 27 36 21 49c-2.500 5.500-6.500 8.600-10.800 7.600C6.200 55.700 4.600 52.400 5 48z" fill="url(#b)"/><g fill="none" stroke="${ln}" stroke-width="2" stroke-linecap="round" opacity=".75"><path d="M8 36c5 .5 10 3 13.500 7"/><path d="M14.500 25c5.500 1 11 4.500 14.500 10"/><path d="M25 16c5 1.500 10.500 6 13 11.500"/><path d="M38 10.800c4.500 2.500 8.500 8 10 14.600"/></g><path d="M11 33C16 22 26 14.500 38 12.800" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".38"/>${sd}`;
  const ART = {
    [A_CHL]: '<defs><radialGradient id="a" cx=".4" cy=".18" r=".95"><stop offset="0" stop-color="#f2bd72"/><stop offset=".5" stop-color="#cf8236"/><stop offset="1" stop-color="#87481a"/></radialGradient></defs><ellipse cx="32" cy="53" rx="26" ry="4.500" opacity=".13"/><path d="M4 41C4 24 16 12 32 12s28 12 28 29c0 8-10 12-28 12S4 49 4 41z" fill="url(#a)"/><g fill="none" stroke-linecap="round"><path d="M9.500 31c2-6 5.500-10.500 10.500-13.200" stroke="#fff" stroke-width="2.600" opacity=".42"/><g stroke="#8a4c1d" stroke-width="6.400"><path d="M19 27c3 4 4 10 3 16"/><path d="M32 21c3 5 4 13 3 22"/><path d="M45 25c3 5 4 11 3 17"/></g><g stroke="#f9e2b6" stroke-width="3.800"><path d="M19.400 27.400c2.800 4 3.600 9.700 2.800 15"/><path d="M32.400 21.600c2.800 5 3.600 13 2.700 20.800"/><path d="M45.400 25.500c2.700 4.800 3.500 10.700 2.700 15.900"/></g></g>',
    [A_ROH]: rohlik('#f9d596', '#e2a04e', '#b8702b', '#a9662a', ''),
    [A_CEL]: rohlik('#c08a52', '#935a2b', '#5e3515', '#4f2c11', [[12, 44, -50], [16, 38, -20, 1], [18, 30, -60], [24, 33, -30], [23, 24, -50, 1], [30, 26, -10], [32, 18, -40], [37, 22, -60, 1], [43, 17, -20], [46, 22, -50], [52, 17, -10, 1], [54, 21, -40], [14, 51, -30], [26, 40, -60, 1]].map(([x, y, r, d]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="1.100" transform="rotate(${r} ${x} ${y})" fill="${d ? '#3f2410' : '#f4dfb0'}"/>`).join(''))
  };
  for (const k of Object.keys(ART)) ART[k] = `<img class="shart" alt="" src="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' + ART[k] + '</svg>')}">`;
  const picE = e => ART[e] || esc(e); /* obrázek do dlaždice: kresba, nebo emoji */
  const bare = e => String(e || '').replace(/\u2060/g, '');
  function emojiOf(name, c) {
    const words = norm(name).split(' '), has = (...w) => words.some(x => w.some(y => x.startsWith(y)));
    if (has('rohlik')) return has('celozrn', 'cerealn', 'grahamov', 'vicezrn', 'zitn', 'tmav') ? A_CEL : A_ROH;
    if (has('chleb') && !has('toust', 'chlebic')) return A_CHL;
    for (const [w, e] of EMO) if (w[0] === '=' ? words.includes(w.slice(1)) : words.some(x => x.startsWith(w))) return e;
    return (CAT[c] || CAT[guessCat(name)] || CAT.jin)[2];
  }
  /* oblíbené pro začátek (pevný čas 1, aby se na dvou telefonech sloučily beze změny) – smazat jdou jedním klepnutím */
  const FAV0 = [['mleko', 'Mléko', 'mle'], ['rohliky', 'Rohlíky', 'pec'], ['rohliky-celozrnne', 'Celozrnné rohlíky', 'pec', 2.5], ['chleba', 'Chleba', 'pec'], ['chleba-toust', 'Toustový chléb', 'pec', 3.5], ['maslo', 'Máslo', 'mle'], ['vejce', 'Vejce', 'mle'], ['syr', 'Sýr', 'mle'],
    ['jogurt', 'Jogurt', 'mle'], ['banany', 'Banány', 'ovo'], ['jablka', 'Jablka', 'ovo'], ['brambory', 'Brambory', 'ovo'], ['rajcata', 'Rajčata', 'ovo'], ['toaletni-papir', 'Toaletní papír', 'dro']];
  const favs0 = () => { let i = 0; return Object.fromEntries(FAV0.map(([id, n, c, o]) => ['f-' + id, { id: 'f-' + id, n, e: bare(emojiOf(n, c)), p: '', c, s: '', q: '', o: o || ++i, u: 1, x: 0 }])); };
  /* přibyly později: do už založeného rodinného seznamu se doplní samy, smazané se nevracejí */
  const FAV_NEW = ['f-rohliky-celozrnne', 'f-chleba-toust'];
  /* stejný obrázek, jaký by věc dostala podle názvu (i ve starší podobě bez kresby) = vybral ho název, ne člověk */
  const favE = f => { const a = emojiOf(f.n, f.c); return !f.e || bare(f.e) === bare(a) ? a : f.e; };
  /* co rodiny kupují nejčastěji – našeptávač funguje hned od začátku, pak se učí z vlastní historie */
  const START = ('Mléko,Rohlíky,Chleba,Máslo,Vejce,Jogurt,Sýr,Šunka,Salám,Párky,Smetana,Tvaroh,Banány,Jablka,Mandarinky,Citrony,Brambory,Cibule,Česnek,'
    + 'Rajčata,Okurka,Paprika,Mrkev,Kuřecí prsa,Mleté maso,Těstoviny,Rýže,Mouka,Cukr,Olej,Káva,Čaj,Kečup,Toaletní papír,Papírové kapesníky,Prací prášek,'
    + 'Jar,Zubní pasta,Šampon,Minerálka,Pivo,Džus,Čokoláda,Sušenky,Brambůrky,Zmrzlina,Kapr,Vánočka').split(',');

  /* ---------- pomůcky ---------- */
  const now = () => Date.now();
  /* letáky a akce: odkazy na Kupi.cz (veřejné stránky s letáky; nic se odtud nestahuje) */
  const KUPI = { billa: 'billa', lidl: 'lidl', albert: 'albert', kaufland: 'kaufland', tesco: 'tesco', penny: 'penny-market', pennymarket: 'penny-market', globus: 'globus', dm: 'dm-drogerie', rossmann: 'rossmann', teta: 'teta-drogerie', coop: 'coop', norma: 'norma', flop: 'flop', makro: 'makro', hruska: 'hruska', zabka: 'zabka' };
  const kupiFind = n => 'https://www.kupi.cz/hledej?f=' + encodeURIComponent(String(n || '').trim());
  /* vlastní seznam (babička): zařízení má jen svůj seznam – bez rodinných věcí, hlídání akcí a spíže */
  const ownMode = () => { try { return !!(typeof Acct !== 'undefined' && Acct.ownProf && Acct.ownProf()); } catch (e) { return false; } };
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const cap = s => (s ? s.charAt(0).toLocaleUpperCase('cs') + s.slice(1) : s);
  const low = s => (s && s.length > 1 && s[1] === s[1].toLocaleLowerCase('cs') ? s.charAt(0).toLocaleLowerCase('cs') + s.slice(1) : s);
  const hm = t => new Date(t).toLocaleTimeString('cs-CZ', { hour: 'numeric', minute: '2-digit' });
  const items = n => `${n} ${plural(n, 'položka', 'položky', 'položek')}`;
  const names = a => (a.length <= 4 ? a.map(low).join(', ') : a.slice(0, 3).map(low).join(', ') + ` a ${a.length - 3} ${plural(a.length - 3, 'další', 'další', 'dalších')}`);
  function guessCat(name) {
    const t = norm(name); if (!t) return 'jin';
    const sp = ' ' + t, words = t.split(' ');
    for (const [w, c] of PRIO) if (sp.includes(' ' + w)) return c;
    for (const s of STEMS) {
      if (s.w.includes(' ')) { if (sp.includes(' ' + s.w)) return s.c; }
      else if (s.ex ? words.includes(s.w) : words.some(x => x.startsWith(s.w))) return s.c;
    }
    return 'jin';
  }
  /* „mléko 2 l“, „2 l mléko“, „3x jogurt“, „rohlíky 10“ → název a množství */
  const UNIT = '(ks|kus[ůuy]?|kg|kil[oay]?|g|dkg|dag|dek[ay]?|l|litr[yůu]?|ml|dl|bal(?:en[ií])?|x|×)';
  const RQ1 = new RegExp('^(\\d+(?:[.,]\\d+)?)\\s*' + UNIT + '?\\.?\\s+(.+)$', 'i'), RQ2 = new RegExp('^(.+?)\\s+(\\d+(?:[.,]\\d+)?)\\s*' + UNIT + '?\\.?$', 'i');
  function fmtQ(n, u) {
    n = n.replace('.', ','); if (!u) return /^\d+$/.test(n) ? n + ' ks' : n;
    u = u.toLowerCase();
    if (u === 'x' || u === '×') return n + '×';
    if (/^kus/.test(u)) u = 'ks'; else if (/^bal/.test(u)) u = 'bal.'; else if (u === 'dag' || /^dek/.test(u)) u = 'dkg'; else if (/^kil/.test(u)) u = 'kg'; else if (/^litr/.test(u)) u = 'l';
    return n + ' ' + u;
  }
  function parseQty(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    let m = s.match(RQ1); if (m && /\D/.test(m[3])) return { n: m[3], q: fmtQ(m[1], m[2]) };
    m = s.match(RQ2); if (m) return { n: m[1], q: fmtQ(m[2], m[3]) };
    return { n: s, q: '' };
  }

  /* počet kusů z množství („10 ks“, „10“, „10×“ → 10; „2 l“ → null), zápis z políčka („10“ → „10 ks“) a na obrazovku */
  const ksOf = q => { const m = String(q || '').trim().match(/^(\d{1,4})\s*(?:ks|×|x)?$/i); return m ? +m[1] : null; };
  const RQ = new RegExp('^(\\d+(?:[.,]\\d+)?)\\s*' + UNIT + '?\\.?$', 'i');
  const normQ = v => { const s = String(v || '').replace(/\s+/g, ' ').trim(), m = s.match(RQ); return m ? (+m[1].replace(',', '.') ? fmtQ(m[1], m[2]).slice(0, 24) : '') : s.slice(0, 24); };
  const showQ = q => (/^\d+$/.test(q || '') ? q + ' ks' : q || '');
  /* jednotky: [zkratka, název na tlačítku, čísla v nabídce po přidání, čísla v okně, první plus] */
  const UNITS = [['ks', 'kusy', [1, 2, 3, 4, 5, 6, 8, 10], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30], '1'],
    ['kg', 'kila', ['0,5', 1, '1,5', 2, 3, 5], ['0,5', 1, '1,5', 2, '2,5', 3, 4, 5, 8, 10], '1'],
    ['dkg', 'deka', [5, 10, 15, 20, 25, 30, 50], [5, 10, 15, 20, 25, 30, 40, 50, 60, 80], '10'],
    ['l', 'litry', ['0,5', 1, '1,5', 2, 3, 4, 6], ['0,5', 1, '1,5', 2, 3, 4, 5, 6, 8, 10], '1']];
  const UN = u => UNITS.find(x => x[0] === u) || UNITS[0];
  const RSTEP = /^(\d+(?:[.,]\d+)?)\s*(ks|kg|g|dkg|l|ml|dl|bal\.?|×|x)$/i;
  const qSplit = q => { const m = showQ(q).trim().match(RSTEP); return m ? { n: m[1].replace('.', ','), u: m[2].toLowerCase() } : null; };
  /* co se u nás obvykle váží a co nalévá – jen návrh, dokud si aplikace nezapamatuje, jak to kupujete vy */
  const BYU = [['dkg', /(^| )(sunk|salam|slanin|uzen|polican|vysocin|herkules|tlacenk|prosciut|mortadel)/], ['kg', /(^| )(brambor|cibul|mrkv|mrkev|jablk|jablek|hrusk|mandarin|pomeranc|mouk|cukr( |$)|mlet)/], ['l', /(^| )(mleko|mleka|dzus|olej( |$)|most( |$))/]];
  const unitOf = (k, it) => { const a = qSplit(it.q), h = D(k).hist[norm(it.n)], b = h && qSplit(h.q), ok = x => x && UNITS.some(y => y[0] === x.u); if (a) return a.u; if (ok(b)) return b.u; const g = BYU.find(x => x[1].test(norm(it.n))); return g ? g[0] : 'ks'; };
  /* plus a mínus: kusy a litry po jednom (od litru dolů půlka), kila po půl, od tří po jednom, deka po pěti, gramy a mililitry po 100.
     Nezadané množství začne podle jednotky (1 ks, 1 kg, 10 dkg, 1 l), pod nejmenším zmizí; slovní („malé balení“) se nekrokuje = null */
  function stepQ(q, d, unit) {
    const s = showQ(q).trim(), x = qSplit(q); if (!s) return d > 0 ? fmtQ(UN(unit)[4], UN(unit)[0]) : ''; if (!x) return null;
    const n = +x.n.replace(',', '.'), u = x.u, up = d > 0;
    const k = u === 'g' || u === 'ml' ? (n > 100 || (up && n === 100) ? 100 : 50) : u === 'dkg' ? (n > 50 || (up && n === 50) ? 10 : 5) : u === 'kg' ? (n > 3 || (up && n === 3) ? 1 : 0.5) : n % 1 || (!up && n === 1 && u === 'l') ? 0.5 : 1;
    const r = Math.min(9999, Math.round((n + d * k) * 100) / 100);
    return r > 0 ? fmtQ(String(r), u) : '';
  }

  /* ---------- místní stav (jen tohle zařízení) ---------- */
  function load() {
    let o = null; try { o = JSON.parse(lsGet(LS) || 'null'); } catch (e) { o = null; }
    o = o && typeof o === 'object' ? o : {};
    o.lists = o.lists || {}; o.seen = o.seen || {}; o.pend = o.pend || {}; o.notif = Object.assign({ on: false, add: true, go: true }, o.notif || {});
    return o;
  }
  let st = load();
  const persist = () => lsSet(LS, JSON.stringify(st));
  const L = k => st.lists[k] || null;
  const empty = () => ({ app: 'jx-shop', v: 1, items: {}, hist: {}, stores: {}, favs: {}, go: null, u: 0 });
  /* výchozí obchody mají pevný čas 1 – když je dva telefony založí zároveň, sloučí se beze změny */
  const STORE_NEW = ['planeo', 'Planeo Elektro', 50];
  const stores0 = () => Object.fromEntries(SHOPS0.map(([id, n, o]) => [id, { id, n, o, u: 1, x: 0 }]));
  const D = k => { const l = L(k); if (!l) return empty(); if (!l.data) l.data = empty(); if (k === 's' && (!l.data.stores || !Object.keys(l.data.stores).length)) l.data.stores = stores0(); if (k === 's' && !l.data.stores[STORE_NEW[0]] && !ownMode() && !Object.values(l.data.stores).some(x => !x.x && norm(x.n).startsWith('planeo'))) l.data.stores.planeo = { id: 'planeo', n: STORE_NEW[1], o: STORE_NEW[2], u: 1, x: 0 }; if (!l.data.favs) l.data.favs = k === 's' ? favs0() : {}; if (k === 's' && FAV_NEW.some(id => !l.data.favs[id]) && !ownMode()) { const F = favs0(); for (const id of FAV_NEW) if (!l.data.favs[id]) l.data.favs[id] = F[id]; } return l.data; };
  const joined = () => !!(L('s') && L('s').code);
  const prof = () => CUR();
  /* soukromá sekce: dospělí, nebo komu ji správce povolí */
  const adult = () => { const p = prof(); return !!(p && (typeof Acct !== 'undefined' ? Acct.can('nakupP', p) : p.age === 'adult')); };
  const me = () => { const p = prof(); return p ? { name: p.name, color: p.color } : { name: 'Někdo z rodiny', color: '#6b7280' }; };
  /* které seznamy smí vidět ten, kdo je teď přihlášený: soukromou sekci jen dospělý profil a jen na telefonu, který ji má */
  const keys = () => (joined() ? (adult() && L('p') ? KS : ['s']) : []);
  const live = it => it && !it.x;
  const openItems = k => Object.values(D(k).items).filter(it => live(it) && !it.d);
  const goNow = () => { const g = D('s').go; return g && !g.end && now() - g.at < 3 * 36e5 ? g : null; };
  const storesOf = () => (L('s') ? Object.values(D('s').stores || {}).filter(x => x && !x.x).sort((a, b) => (a.o || 0) - (b.o || 0) || String(a.n).localeCompare(String(b.n), 'cs')) : []);
  const storeName = id => { if (!id || !L('s')) return ''; const x = (D('s').stores || {})[id]; return x && !x.x ? x.n : ''; };
  const curStore = () => (st.store && storeName(st.store) ? st.store : '');
  /* věc patří do pohledu obchodu, když je pro něj, nebo je „kdekoli“ (i když její obchod mezitím zmizel) */
  const inStore = (it, s) => !s || !it.s || it.s === s || !storeName(it.s);
  function decl(id) { const n = storeName(id), w = norm(n), d = n ? DECL[w.replace(/ /g, '')] || DECL[w.split(' ')[0]] : null; return { n, to: d ? 'do ' + d[0] : '', at: d ? d[1] : '' }; }

  /* ---------- sloučení dvou verzí seznamu (telefon × server) ---------- */
  /* obsah položky (název, množství, oddělení, smazání), zaškrtnutí a fotka mají každé vlastní čas – v obchodě se tak
     nepřepíše zaškrtnutí, když druhý mezitím opraví množství, a focení (chvíli trvá) nepřepíše počet, který mezitím někdo zadal */
  function mergeItem(a, b) {
    if (!a) return b; if (!b) return a;
    const ca = canon(a), cb = canon(b), win = x => ((a[x] || 0) > (b[x] || 0) || ((a[x] || 0) === (b[x] || 0) && ca >= cb) ? a : b);
    const c = win('u'), d = win('du'), f = win('pu'), o = Object.assign({}, c, { d: d.d || 0, db: d.db || '', du: d.du || 0 });
    if ((f.pu || 0) > (c.pu || 0)) { o.p = f.p || ''; o.pu = f.pu; o.u = (c.u || 0) + 1; } /* +1: převezmou to i starší verze aplikace, které čas fotky neznají */
    return o;
  }
  const newer = (a, b, f) => (!a ? b || null : !b ? a : (a[f] || 0) > (b[f] || 0) || ((a[f] || 0) === (b[f] || 0) && canon(a) >= canon(b)) ? a : b);
  function tidy(o) {
    const t = now();
    for (const [id, it] of Object.entries(o.items)) {
      if (it.x && t - it.x > 30 * 864e5) delete o.items[id];
      else if (!it.x && it.d && t - it.d > 24 * 36e5) { it.x = t; it.u = t; } /* koupené se samo uklidí po dni */
    }
    for (const [id, f] of Object.entries(o.favs || {})) if (f.x && t - f.x > 30 * 864e5 && !FAV_NEW.includes(id) && !id.startsWith('a-')) delete o.favs[id]; /* samo přidaná a smazaná oblíbená se nevrátí */
    const hk = Object.keys(o.hist);
    if (hk.length > 400) hk.sort((p, q) => (o.hist[q].t || 0) - (o.hist[p].t || 0) || (p < q ? -1 : 1)).slice(400).forEach(k => delete o.hist[k]);
    return o;
  }
  function merge(a, b) {
    if (!a && !b) return empty();
    if (!a || !b) return tidy(Object.assign(empty(), JSON.parse(JSON.stringify(a || b))));
    const o = empty(), ia = a.items || {}, ib = b.items || {}, ha = a.hist || {}, hb = b.hist || {};
    for (const id of new Set([...Object.keys(ia), ...Object.keys(ib)])) o.items[id] = JSON.parse(JSON.stringify(mergeItem(ia[id], ib[id])));
    for (const k of new Set([...Object.keys(ha), ...Object.keys(hb)])) { const x = ha[k], y = hb[k], w = newer(x, y, 't'); o.hist[k] = Object.assign({}, w, { k: Math.max((x && x.k) || 0, (y && y.k) || 0) }); }
    const sa = a.stores || {}, sb = b.stores || {};
    for (const id of new Set([...Object.keys(sa), ...Object.keys(sb)])) o.stores[id] = Object.assign({}, newer(sa[id], sb[id], 'u'));
    if (a.favs || b.favs) { const fa = a.favs || {}, fb = b.favs || {}; for (const id of new Set([...Object.keys(fa), ...Object.keys(fb)])) o.favs[id] = Object.assign({}, newer(fa[id], fb[id], 'u')); } else delete o.favs;
    const g = newer(a.go, b.go, 'u'); o.go = g ? Object.assign({}, g) : null;
    o.u = Math.max(a.u || 0, b.u || 0);
    return tidy(o);
  }

  /* ---------- synchronizace se serverem ---------- */
  const busy = {}, again = {}, tm = {};
  function soon(k, ms = 250) { clearTimeout(tm[k]); tm[k] = setTimeout(() => run(k), ms); }
  async function run(k) {
    const l = L(k);
    if (!l || !l.code || !Sync.ready || navigator.onLine === false) { status(); return false; }
    if (busy[k]) { again[k] = true; return false; }
    busy[k] = true; let changed = false; status();
    try {
      for (let i = 0; i < 4; i++) {
        const res = (await Sync.rpc('expres_shop_get', { p_code: l.code })) || {}, remote = res.data || null;
        const m = merge(l.data, remote);
        if (canon(m) !== canon(l.data || null)) changed = true;
        l.data = m; l.ver = res.version || 0;
        if (remote && canon(m) === canon(remote)) { l.dirty = false; break; }
        const put = await Sync.rpc('expres_shop_put', { p_code: l.code, p_data: m, p_version: l.ver });
        if (put && put.ok) { l.ver = put.version; l.dirty = canon(l.data) !== canon(m); RT.nudge(k, put.version); break; }
      }
      l.at = now(); l.err = '';
    } catch (e) { l.err = e.name === 'AbortError' ? 'Server neodpověděl včas.' : (e.message || 'Chyba sítě.'); }
    finally {
      busy[k] = false; persist();
      if (changed) refresh(); else status();
      if (again[k]) { again[k] = false; soon(k, 150); }
      picAfter(k);
    }
    return changed;
  }
  const syncAll = () => { for (const k of KS) if (L(k)) run(k); };
  function changedLocal(k) { const l = L(k); if (!l) return; D(k).u = now(); l.dirty = true; persist(); soon(k); refresh(); }

  /* ---------- živé propojení: když jeden telefon uloží, ostatní si hned stáhnou novou verzi ---------- */
  const RT = (() => {
    let ws = null, hb = 0, ref = 1, retry = 0, rt = 0, want = false, topics = {}, joinedT = {};
    const later = {}; /* uložení, o kterém se ostatní ještě nedozvěděli (spojení se zrovna navazovalo) */
    const hex = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
    async function topicOf(code) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('jx-shop:' + code)); return 'realtime:jxs-' + hex(h).slice(0, 32); }
    const raw = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
    async function connect() {
      if (!want || ws || !Sync.ready || navigator.onLine === false || !window.WebSocket || !(window.crypto && crypto.subtle)) return;
      const map = {};
      try { for (const k of KS) if (L(k)) map[await topicOf(L(k).code)] = k; } catch (e) { return; }
      if (!Object.keys(map).length || ws || !want) return;
      const c = Sync.cfg(); topics = map; joinedT = {};
      try { ws = new WebSocket(c.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.key) + '&vsn=1.0.0'); } catch (e) { ws = null; schedule(); return; }
      ws.onopen = () => {
        Object.keys(topics).forEach((t, i) => raw({ topic: t, event: 'phx_join', payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false }, access_token: c.key }, ref: String(ref++), join_ref: 's' + i }));
        clearInterval(hb); hb = setInterval(() => raw({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(ref++) }), 25000);
      };
      ws.onmessage = m => {
        let d; try { d = JSON.parse(m.data); } catch (e) { return; }
        const k = d && topics[d.topic]; if (!k) return;
        if (d.event === 'phx_reply' && !joinedT[d.topic]) { if (d.payload && d.payload.status === 'ok') { joinedT[d.topic] = true; retry = 0; if (later[k]) nudge(k, later[k]); soon(k, 50); status(); } else drop(); }
        else if (d.event === 'broadcast' && d.payload && d.payload.event === 'chg') soon(k, 30);
        else if (d.event === 'phx_error' || d.event === 'phx_close') drop();
      };
      ws.onclose = () => drop();
      ws.onerror = () => {};
    }
    function drop() {
      clearInterval(hb);
      if (ws) { ws.onclose = ws.onmessage = ws.onerror = null; try { ws.close(); } catch (e) { /* nic */ } }
      ws = null; joinedT = {}; schedule(); status();
    }
    function schedule() { clearTimeout(rt); if (want && joined()) rt = setTimeout(connect, Math.min(30000, 1500 * 2 ** retry++)); }
    function nudge(k, v) {
      const t = Object.keys(topics).find(x => topics[x] === k);
      if (!t || !joinedT[t] || !ws || ws.readyState !== 1) { later[k] = v; return; }
      delete later[k];
      const i = Object.keys(topics).indexOf(t);
      raw({ topic: t, event: 'broadcast', payload: { type: 'broadcast', event: 'chg', payload: { v } }, ref: String(ref++), join_ref: 's' + i });
    }
    function start() { if (!joined()) return; want = true; retry = 0; connect(); }
    function stop() { want = false; clearTimeout(rt); drop(); clearTimeout(rt); }
    return { start, stop, restart() { stop(); start(); }, nudge, get on() { return Object.keys(topics).length > 0 && Object.keys(topics).every(t => joinedT[t]); } };
  })();

  /* ---------- upozornění pro ostatní (souhrnně, až člověk dopíše) ---------- */
  const NEWS_WAIT = 45000;
  /* stejné označení telefonu jako u připomínek (jx1:push) – server podle něj nepošle upozornění tomu, kdo změnu udělal */
  function devId() {
    let s; try { s = JSON.parse(lsGet('jx1:push') || 'null') || {}; } catch (e) { s = {}; }
    if (!s.dev) { s.dev = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join(''); lsSet('jx1:push', JSON.stringify(s)); }
    return s.dev;
  }
  function pendAdd(k, name) {
    const p = st.pend[k] = st.pend[k] || { n: [], at: 0 };
    if (!p.n.includes(name)) p.n.push(name);
    p.at = now(); p.by = me().name; persist();
    clearTimeout(tm['n' + k]); tm['n' + k] = setTimeout(() => flush(k), NEWS_WAIT);
  }
  function pendDel(k, name) { const p = st.pend[k]; if (!p) return; p.n = p.n.filter(x => x !== name); if (!p.n.length) delete st.pend[k]; persist(); }
  async function rpcKeep(fn, args) {
    const c = Sync.cfg();
    const r = await fetch(`${c.url}/rest/v1/rpc/${fn}`, { method: 'POST', keepalive: true, headers: { apikey: c.key, Authorization: 'Bearer ' + c.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error('Server odpověděl chybou ' + r.status + '.');
    return r.json();
  }
  async function news(k, kind, title, body) {
    const l = L(k); if (!l || !l.code || !Sync.ready) return false;
    return rpcKeep('expres_shop_news', { p_code: l.code, p_dev: devId(), p_kind: kind, p_title: title, p_body: body });
  }
  async function flush(k) {
    const p = st.pend[k]; if (!p || !p.n.length || !L(k)) { delete st.pend[k]; persist(); return; }
    if (navigator.onLine === false || !Sync.ready) return;
    if (L(k).dirty || busy[k]) { try { await run(k); } catch (e) { /* nic */ } if (L(k) && L(k).dirty) { clearTimeout(tm['n' + k]); tm['n' + k] = setTimeout(() => flush(k), 20000); return; } }
    const n = p.n.length, who = p.by || me().name, sent = p.n.slice();
    const title = k === 'p' ? '🔒 Soukromá sekce nákupu' : '🛒 Nové v nákupu';
    /* soukromá sekce: bez názvů – aby je dítě nepřečetlo na zamčeném displeji */
    const body = k === 'p' ? `${who}: ${n} ${plural(n, 'nová položka', 'nové položky', 'nových položek')}` : `${who}: ${names(sent)}`;
    try {
      await news(k, 'add', title, body);
      const q = st.pend[k]; if (q) { q.n = q.n.filter(x => !sent.includes(x)); if (!q.n.length) delete st.pend[k]; persist(); }
    } catch (e) { /* zkusí se příště */ }
  }
  function flushAll() { for (const k of KS) if (st.pend[k] && st.pend[k].n && st.pend[k].n.length) flush(k); }
  /* rozjeté upozornění „jdu nakupovat“, které se nestihlo poslat bez signálu */
  async function flushGo() {
    const g = st.pend.go; if (!g || navigator.onLine === false) return;
    if (now() - g.at > 30 * 6e4) { delete st.pend.go; persist(); return; }
    try { await news('s', g.kind, g.title, g.body); delete st.pend.go; persist(); } catch (e) { /* zkusí se příště */ }
  }
  function goNews(kind, title, body) { st.pend.go = { kind, title, body, at: now() }; persist(); flushGo(); }

  /* ---------- práce s položkami ---------- */
  function addItem(k, text, opt) {
    const { n, q } = parseQty(text), name = cap(n.trim()).slice(0, 80);
    if (!name || !L(k)) return null;
    const d = D(k), key = norm(name), m = me(), t = now();
    const ex = Object.values(d.items).find(it => live(it) && !it.d && norm(it.n) === key);
    if (ex) {
      if (q && q !== ex.q) { ex.q = q; ex.u = t; changedLocal(k); return { it: ex, upd: true }; }
      return { it: ex, dup: true };
    }
    const h = d.hist[key], c = (opt && opt.c) || (h && h.c) || guessCat(name);
    const sh = opt && opt.s != null ? opt.s : h && h.s != null && (h.s === '' || storeName(h.s)) ? h.s : curStore();
    const it = { id: uid(), n: name, q: q || (opt && opt.q) || '', note: '', c, s: sh, by: m.name, bc: m.color, at: t, u: t, d: 0, db: '', du: 0, x: 0 };
    if (h && h.p) { it.p = h.p; it.pu = t; } /* fotka z minula: stejná věc, stejný obal */
    d.items[it.id] = it;
    if (!(opt && opt.nh)) d.hist[key] = Object.assign({ n: h && h.n ? h.n : name, c, k: ((h && h.k) || 0) + 1, t }, h && h.s != null ? { s: h.s } : sh ? { s: sh } : {}, h && h.p ? { p: h.p } : {}, it.q || (h && h.q) ? { q: it.q || h.q } : {});
    pendAdd(k, name); changedLocal(k);
    return { it };
  }
  function toggle(k, id) {
    const it = D(k).items[id]; if (!live(it)) return;
    const t = now(), h = D(k).hist[norm(it.n)]; it.d = it.d ? 0 : t; it.db = it.d ? me().name : ''; it.du = t;
    if (it.d && it.p && h && !h.p) { h.p = it.p; h.t = t; } /* koupeno podle fotky: příště se nabídne sama */
    changedLocal(k);
    /* koupené (mimo drogerii) si zapamatuje spíž „Doma máme“ – recepty pak vědí, co chybí */
    try { if (k === 's' && it.d && it.c !== 'dro' && !ownMode() && typeof Rec !== 'undefined' && Rec.pantryAdd && Acct.can('recepty')) Rec.pantryAdd(it.n); } catch (e) { /* nic */ }
    try { if (it.d && navigator.vibrate) navigator.vibrate(25); } catch (e) { /* nic */ }
  }
  function remove(k, id) { const it = D(k).items[id]; if (!live(it)) return null; const t = now(); it.x = t; it.u = t; pendDel(k, it.n); picFree(k, it.p); changedLocal(k); return it; }
  function edit(k, id, f) {
    const it = D(k).items[id]; if (!live(it)) return;
    const name = cap(String(f.n || '').trim()).slice(0, 80) || it.n, ren = norm(name) !== norm(it.n);
    const s2 = f.s != null ? (f.s === '' || storeName(f.s) ? f.s : '') : it.s || '';
    Object.assign(it, { n: name, q: normQ(f.q), note: String(f.note || '').trim().slice(0, 120), c: CAT[f.c] ? f.c : it.c, s: s2, u: now() });
    const d = D(k), key = norm(name), h = d.hist[key];
    if (ren && !it.p && h && h.p) { it.p = h.p; it.pu = now(); }
    d.hist[key] = Object.assign({ n: name, c: it.c, s: s2, k: (h && h.k) || 1, t: now() }, it.p || (h && h.p) ? { p: it.p || h.p } : {}, it.q || (h && h.q) ? { q: it.q || h.q } : {}); /* oddělení, obchod, fotku a množství si zapamatuje pro příště */
    changedLocal(k);
  }
  function setQ(k, id, q) { const it = D(k).items[id]; if (!live(it)) return; q = normQ(q); if (q === showQ(it.q)) return; const t = now(), h = D(k).hist[norm(it.n)]; it.q = q; it.u = t; if (q && h && h.q !== q) { h.q = q; h.t = t; } changedLocal(k); }
  async function move(k, id, to) {
    const pid = (D(k).items[id] || {}).p || '', data = pid ? await picData(pid) : '';
    const it = D(k).items[id]; if (!live(it) || !L(to)) return;
    const key = norm(it.n), h = D(k).hist[key], r = addItem(to, it.n, { c: it.c, q: it.q, s: it.s || '', nh: h ? 0 : 1 });
    if (r && r.it && it.note && !r.dup) { r.it.note = it.note; changedLocal(to); }
    if (r && r.it && data) picSet(to, r.it.id, data);
    if (h && to === 'p') D(k).hist[key] = { n: '', c: '', k: 1, t: now() }; /* ve společném seznamu nezůstane fotka ani název v „Často kupujete“ */
    remove(k, id);
  }
  function clearDone(k) { const t = now(); let n = 0; for (const it of Object.values(D(k).items)) if (live(it) && it.d) { it.x = t; it.u = t; n++; picFree(k, it.p); } if (n) changedLocal(k); return n; }
  function goStart(sid) {
    const m = me(), t = now(), s = storeName(sid) ? sid : '', n = openItems('s').filter(it => inStore(it, s)).length, w = decl(s);
    D('s').go = { by: m.name, bc: m.color, dev: devId(), at: t, u: t, end: 0, s };
    st.store = s; persist();
    changedLocal('s');
    try { if (typeof Uk !== 'undefined') Uk.shopGo(); } catch (e) { /* nic */ }
    goNews('go', `🛒 ${m.name} jde ${s ? (w.to || `nakupovat (${w.n})`) : 'nakupovat'}`, n ? `Na seznamu: ${items(n)}. Chceš ještě něco? Přidej to – hned to uvidí.` : 'Seznam je zatím prázdný. Chceš něco? Přidej to – hned to uvidí.');
    wake();
  }
  function goEnd() {
    const m = me(), t = now(), g = D('s').go || {}, s = storeName(g.s) ? g.s : '', w = decl(s);
    const bought = Object.values(D('s').items).filter(it => live(it) && it.d).length, left = openItems('s').filter(it => inStore(it, s)).map(it => it.n);
    for (const k of KS) if (L(k)) clearDone(k);
    D('s').go = Object.assign({}, g, { end: t, u: t });
    st.store = ''; persist();
    changedLocal('s');
    try { if (typeof Uk !== 'undefined') Uk.shopDone(); } catch (e) { /* nic */ }
    goNews('done', `🛒 Nakoupeno${s ? ' ' + (w.at || `(${w.n})`) : ''}`, `${m.name}: ${bought ? 'koupeno ' + items(bought) : 'nákup je hotový'}${left.length ? '. Nekoupeno: ' + names(left) : '.'}`);
    wake();
    return { bought, left: left.length };
  }
  /* obchody: přidat, přejmenovat, odebrat (jsou ve společném seznamu, takže je mají všichni stejně) */
  function storeAdd(name) {
    name = cap(String(name || '').trim()).slice(0, 24); if (!name || !L('s')) return '';
    const d = D('s'), ex = storesOf().find(x => norm(x.n) === norm(name)); if (ex) return ex.id;
    if (storesOf().length >= 20) { toast('Míst může být nejvýš dvacet.'); return ''; }
    let id = norm(name).replace(/ /g, '-').slice(0, 20) || 'obchod';
    if (d.stores[id] && !d.stores[id].x) id += '-' + uid().slice(-4);
    d.stores[id] = { id, n: name, o: Math.max(0, ...storesOf().map(x => x.o || 0)) + 1, u: now(), x: 0 };
    changedLocal('s'); return id;
  }
  function storeRen(id, name) { name = cap(String(name || '').trim()).slice(0, 24); const x = D('s').stores[id]; if (!x || !name || x.n === name) return; x.n = name; x.u = now(); changedLocal('s'); }
  function storeDel(id) { const x = D('s').stores[id]; if (!x) return; x.x = now(); x.u = now(); if (st.store === id) st.store = ''; changedLocal('s'); }
  /* v obchodě nezhasínat displej, dokud je seznam otevřený */
  let lock = null;
  async function wake() {
    const g = goNow(), want = !!(g && g.dev === devId() && V.tab === 'shop' && document.visibilityState === 'visible');
    try {
      if (want && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
      else if (!want && lock) { const l = lock; lock = null; await l.release(); }
    } catch (e) { lock = null; }
  }

  /* ---------- fotky: v telefonu v mezipaměti, na serveru zvlášť (seznam tak zůstane malý a rychlý) ---------- */
  /* odkaz na fotku má věc v seznamu (it.p), oblíbená (f.p) a paměť názvů (hist.p – příště se k věci přidá sama) */
  const PICS = {}, PIC_CACHE = 'jx-keep-pics', PIC_MAX = 79000, PIC_KEEP = 120; /* server bere nejvýš 80 000 znaků a 300 fotek na seznam */
  const PIC_OK = /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/;
  const picRaw = {}, picTry = {}, picBusy = new Set(); let picHave = null, picT = 0, picJob = null, picDraw = null;
  const picReq = id => new Request(location.origin + '/jx-pic/' + id);
  function picShow(id, data) {
    if (PICS[id]) return;
    const i = data.indexOf(','), b = atob(data.slice(i + 1)), a = new Uint8Array(b.length); for (let j = 0; j < b.length; j++) a[j] = b.charCodeAt(j);
    PICS[id] = URL.createObjectURL(new Blob([a], { type: data.slice(5, data.indexOf(';')) }));
  }
  async function picInit() {
    try { const c = await caches.open(PIC_CACHE); picHave = new Set((await c.keys()).map(r => r.url.split('/').pop())); } catch (e) { picHave = new Set(); } /* bez mezipaměti se stáhnou znovu */
    keys().forEach(picNeed);
  }
  async function picKeep(id, data) { picShow(id, data); picRaw[id] = data; try { const c = await caches.open(PIC_CACHE); await c.put(picReq(id), new Response(data)); if (picHave) picHave.add(id); if (!(st.picq || {})[id]) delete picRaw[id]; } catch (e) { /* zůstane v paměti */ } }
  async function picDrop(id) { if (PICS[id]) { const u = PICS[id]; delete PICS[id]; setTimeout(() => URL.revokeObjectURL(u), 5000); } delete picRaw[id]; if (picHave) picHave.delete(id); try { const c = await caches.open(PIC_CACHE); await c.delete(picReq(id)); } catch (e) { /* nic */ } }
  async function picData(id) { if (picRaw[id]) return picRaw[id]; try { const m = await (await caches.open(PIC_CACHE)).match(picReq(id)), t = m ? await m.text() : ''; return PIC_OK.test(t) ? t : ''; } catch (e) { return ''; } }
  /* fotky, které jsou teď vidět (seznam a oblíbené), a fotky, které ještě někdo potřebuje (i paměť názvů) */
  const picRefs = k => { const d = D(k), o = new Set(); for (const x of Object.values(d.items).concat(Object.values(d.favs || {}))) if (live(x) && x.p) o.add(x.p); return o; };
  const picUsed = (k, id) => picRefs(k).has(id) || Object.values(D(k).hist).some(h => h.p === id);
  /* poslat nové a smazat nepotřebné; co se nepovede bez signálu, zkusí se příště */
  function picPush() { return picJob || (picJob = picSend().finally(() => { picJob = null; })); }
  async function picSend() {
    if (navigator.onLine === false || !Sync.ready) return;
    const bad = e => /chybou (400|413)\./.test(e && e.message); /* server ji odmítl – znovu to zkoušet nemá smysl */
    for (const [id, k] of Object.entries(st.picq || {})) {
      const l = L(k), data = l && picUsed(k, id) ? await picData(id) : '';
      let ok = !data;
      if (data) try { ok = !!(await Sync.rpc('expres_shop_pic_put', { p_code: l.code, p_id: id, p_data: data })); } catch (e) { if (!bad(e)) break; ok = true; }
      if (ok) { delete st.picq[id]; if (picHave && picHave.has(id)) delete picRaw[id]; persist(); }
    }
    for (const [id, k] of Object.entries(st.picx || {})) {
      const l = L(k);
      if (l) try { await Sync.rpc('expres_shop_pic_del', { p_code: l.code, p_id: id }); } catch (e) { if (!bad(e)) break; }
      delete st.picx[id]; persist();
    }
  }
  /* fotka, kterou už nic nepoužívá: pryč z telefonu i ze serveru */
  function picFree(k, id) {
    if (!id || !L(k) || picUsed(k, id)) return;
    if (st.picq) delete st.picq[id];
    (st.picx = st.picx || {})[id] = k; persist(); picDrop(id); picPush();
  }
  /* co je vidět a v telefonu není, načíst z mezipaměti nebo stáhnout; fotka, která je teprve na cestě, se zkusí znovu */
  function picNeed(k) { if (!L(k) || !picHave) return; const w = [...picRefs(k)].filter(id => !PICS[id] && !picBusy.has(id)); if (w.length) picLoad(k, w); }
  async function picLoad(k, ids) {
    ids.forEach(id => picBusy.add(id));
    const miss = []; let n = 0;
    try {
      for (const id of ids) { const t = await picData(id); if (t) { picShow(id, t); n++; } else miss.push(id); }
      if (n) refresh();
      const l = L(k), ask = navigator.onLine === false || !Sync.ready || !l ? [] : miss.filter(id => !picTry[id] || now() >= picTry[id].at);
      for (let i = 0; i < ask.length; i += 8) {
        const part = ask.slice(i, i + 8); let m = 0;
        for (const id of part) { const x = picTry[id] = picTry[id] || { n: 0, at: 0 }; x.at = now() + [3e3, 8e3, 2e4, 6e4, 3e5][Math.min(x.n++, 4)]; }
        const r = await Sync.rpc('expres_shop_pic_get', { p_code: l.code, p_ids: part });
        for (const [id, d] of Object.entries(r && typeof r === 'object' ? r : {})) if (part.includes(id) && PIC_OK.test(d)) { await picKeep(id, d); delete picTry[id]; m++; }
        if (m) refresh();
      }
    } catch (e) { /* zkusí se znovu */ }
    ids.forEach(id => picBusy.delete(id));
    const at = miss.filter(id => !PICS[id] && picTry[id]).map(id => picTry[id].at - now());
    if (at.length) { clearTimeout(picT); picT = setTimeout(() => { if (document.visibilityState === 'visible') keys().forEach(picNeed); }, Math.max(500, Math.min(...at) + 50)); }
  }
  function picAfter(k) { if (keys().includes(k)) picNeed(k); if (Object.keys(st.picq || {}).length || Object.keys(st.picx || {}).length) picPush(); }
  /* úklid v telefonu: fotky, na které už nic neukazuje (a fotky smazaných věcí bez názvu i na serveru) */
  function picSweep(local) {
    const ks = KS.filter(L); if (!picHave || (!local && (!ks.length || ks.some(k => L(k).err || now() - (L(k).at || 0) > 12e4)))) return;
    for (const id of [...picHave]) {
      if ((st.picq || {})[id] || ks.some(k => picUsed(k, id))) continue;
      const k = !local && ks.find(q => Object.values(D(q).items).some(it => it.p === id)); if (k) picFree(k, id); else picDrop(id);
    }
  }
  /* fotka z telefonu → nejvýš 960 bodů a 60 kB: obal i nápisy jsou vidět a odešle se hned (poloha ani jiné údaje v ní nezůstanou) */
  async function photoFrom(file) {
    let b = null, u = '';
    try { b = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) { u = URL.createObjectURL(file); b = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Fotku se nepodařilo otevřít. Zkuste jinou.')); i.src = u; }).catch(x => { URL.revokeObjectURL(u); throw x; }); }
    try {
      const W = b.width, H = b.height, cv = document.createElement('canvas'), g = cv.getContext('2d');
      for (const m of [960, 800, 660, 520, 400]) {
        const z = Math.min(1, m / Math.max(W, H)); cv.width = Math.max(1, Math.round(W * z)); cv.height = Math.max(1, Math.round(H * z));
        g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, cv.width, cv.height);
        for (const q of [0.74, 0.62, 0.5]) { const d = cv.toDataURL('image/jpeg', q); if (d.length <= PIC_MAX && PIC_OK.test(d)) return d; }
      }
      throw new Error('Fotku se nepodařilo zmenšit. Zkuste jinou.');
    } finally { if (b.close) b.close(); if (u) URL.revokeObjectURL(u); }
  }
  /* uložit fotku k věci: hned je vidět tady, nejdřív se pošle fotka a pak seznam (ostatním tak přijde celé) */
  async function picSet(k, id, data) {
    const pid = uid(); await picKeep(pid, data);
    if (!L(k) || !live(D(k).items[id])) { picDrop(pid); return false; }
    picRaw[pid] = data; (st.picq = st.picq || {})[pid] = k;
    picTo(k, D(k).items[id], pid); D(k).u = now(); L(k).dirty = true; persist(); refresh();
    Promise.race([picPush(), new Promise(r => setTimeout(r, 8000))]).then(() => soon(k, 0));
    return true;
  }
  function picTo(k, it, pid) {
    const d = D(k), old = it.p || '', t = now(), h = d.hist[norm(it.n)], was = h && h.p;
    it.p = pid; it.pu = t; it.u = (it.u || 0) + 1;
    if (h) { if (pid) h.p = pid; else delete h.p; h.t = t; }
    for (const x of new Set([old, was])) if (x && x !== pid) picFree(k, x);
    /* pamatovat si jen posledních pár fotek, ať se vejdou na server */
    const all = Object.values(d.hist).filter(x => x.p).sort((a, b) => (a.t || 0) - (b.t || 0));
    for (const x of all.slice(0, Math.max(0, all.length - PIC_KEEP))) { const q = x.p; delete x.p; picFree(k, q); }
  }
  function picDel(k, id) { const it = D(k).items[id]; if (!live(it) || !it.p) return; picTo(k, it, ''); changedLocal(k); }
  /* fotka věci: vlastní, jinak fotka stejnojmenné oblíbené */
  const picOf = (k, it) => it.p || (favOf(k, it.n) || {}).p || '';
  /* na telefonu jde fotit rovnou, na počítači se vybírá soubor (nebo vloží obrázek zkopírovaný z webu) */
  const touch = () => matchMedia('(pointer:coarse)').matches;
  const phBtns = (has, kind, at = '') => {
    const L1 = kind === 'link', sm = kind === 'sm' || has ? ' sm' : '', a = L1 ? 'link' : `btn${sm}${has ? ' ghost' : ''}`, b = L1 ? 'link' : `btn ghost${sm}`, i = L1 ? '' : ic('cam') + ' ';
    return touch() ? `<button class="${a}" type="button" data-ph="cam"${at}>${i}${has ? 'Vyfotit znovu' : 'Vyfotit'}</button><button class="${b}" type="button" data-ph="lib">Z galerie</button>` : `<button class="${a}" type="button" data-ph="lib"${at}>${i}${has ? 'Jiná fotka' : 'Vybrat fotku'}</button>`;
  };
  /* on('', true) = zmenšuje se, on(data) = hotovo, on('') = nepovedlo se */
  async function photoGo(file, on) { on('', true); try { on(await photoFrom(file)); } catch (e) { on(''); toast(e.message || 'Fotku se nepodařilo načíst.'); } }
  function photoPick(cam, on) {
    let i = $('#shopFile'); if (!i) { i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.id = 'shopFile'; i.hidden = true; document.body.appendChild(i); }
    if (cam) i.setAttribute('capture', 'environment'); else i.removeAttribute('capture');
    i.value = ''; i.onchange = () => { const f = i.files && i.files[0]; if (f) photoGo(f, on); };
    i.click();
  }
  function photoPaste(d, on) {
    const h = e => { if (!d.isConnected) { document.removeEventListener('paste', h); return; } const f = [...((e.clipboardData && e.clipboardData.files) || [])].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); photoGo(f, on); } };
    document.addEventListener('paste', h);
  }
  const favList = k => Object.values(D(k).favs || {}).filter(f => f && !f.x).sort((a, b) => (a.o || 0) - (b.o || 0) || String(a.n).localeCompare(String(b.n), 'cs'));
  const favOf = (k, name) => favList(k).find(f => norm(f.n) === norm(name));
  /* co se na seznam přidává pořád dokola (potřetí a víc), dostane samo dlaždici mezi oblíbenými. Pevné id a čas 1: na všech telefonech
     vznikne stejná a vaše úprava nebo smazání má vždycky přednost */
  const FAV_AT = 3, FAV_AUTO = 16;
  function favAuto(k) {
    if (k !== 's' || !L(k)) return [];
    const d = D(k), favs = d.favs, have = new Set(favList(k).map(f => norm(f.n))), n0 = Object.values(favs).filter(f => f.a && !f.x).length, out = [];
    for (const [key, h] of Object.entries(d.hist).sort((a, b) => (b[1].k || 0) - (a[1].k || 0) || (a[0] < b[0] ? -1 : 1))) {
      const id = 'a-' + key.replace(/ /g, '-').slice(0, 40);
      if ((h.k || 0) < FAV_AT || n0 + out.length >= FAV_AUTO) break;
      if (!h.n || favs[id] || have.has(key) || have.has(norm(h.n))) continue;
      const c = CAT[h.c] ? h.c : guessCat(h.n); favs[id] = { id, n: h.n, e: bare(emojiOf(h.n, c)), p: h.p || '', c, s: h.s || '', q: '', o: 100, u: 1, x: 0, a: 1 }; have.add(key); out.push(h.n);
    }
    return out;
  }
  /* pás oblíbených: vpředu, co se kupuje nejčastěji (starší nákupy váží míň). Pořadí se spočítá při otevření Nákupu a pak se nehýbe */
  function favBand(k) {
    const fs = favList(k), o = V.shopFo && V.shopFo.k === k ? V.shopFo.o : null;
    if (!o) { const t = now(), w = f => { const h = D(k).hist[norm(f.n)]; return h && h.k ? h.k / (1 + Math.max(0, t - (h.t || 0)) / (30 * 864e5)) : 0; }, v = new Map(fs.map(f => [f.id, w(f)])); fs.sort((a, b) => v.get(b.id) - v.get(a.id)); V.shopFo = { k, o: fs.map(f => f.id) }; return fs; }
    const i = f => { const x = o.indexOf(f.id); return x < 0 ? 1e4 : x; }; return fs.sort((a, b) => i(a) - i(b));
  }
  function favSave(k, f) {
    const d = D(k); d.favs = d.favs || {};
    const id = f.id || uid(), old = d.favs[id], t = now(), n = cap(String(f.n || '').trim()).slice(0, 60) || (old && old.n) || '';
    if (!n) return '';
    const c = CAT[f.c] ? f.c : guessCat(n);
    d.favs[id] = { id, n, e: f.e || emojiOf(n, c), p: f.p || '', c, s: storeName(f.s) ? f.s : '', q: normQ(f.q), o: old && !old.x ? old.o : Math.max(0, ...favList(k).map(x => x.o || 0)) + 1, u: t, x: 0 };
    if (old && old.p && old.p !== d.favs[id].p) picFree(k, old.p);
    changedLocal(k); return id;
  }
  function favDel(k, id) { const f = (D(k).favs || {})[id]; if (!f || f.x) return; f.x = now(); f.u = now(); picFree(k, f.p); changedLocal(k); }
  /* klepnutí na oblíbenou: přidat na seznam, další klepnutí ji zase odebere */
  function favTap(k, id) {
    const f = (D(k).favs || {})[id]; if (!f || f.x) return;
    const ex = openItems(k).find(it => norm(it.n) === norm(f.n));
    if (ex) { remove(k, ex.id); toast(`${f.n}: odebráno ze seznamu.`); return; }
    const r = addItem(k, f.n, { c: f.c, s: f.s || null, q: f.q }); if (r && r.it) askQ(k, r.it.id);
  }

  /* ---------- založení, připojení, odpojení ---------- */
  function need() {
    if (!Sync.ready) throw new Error('Nákupní seznam tady není dostupný (chybí připojení k serveru).');
    if (navigator.onLine === false) throw new Error('Na tohle je potřeba internet. Zkuste to znovu, až bude signál.');
  }
  async function create(k) {
    need();
    const fresh = { code: famNew(), ver: 0, data: Object.assign(empty(), k === 's' ? { stores: stores0(), favs: favs0() } : {}) };
    const prev = st.lists[k]; st.lists[k] = fresh; persist();
    await run(k);
    if (fresh.err || !fresh.ver) { if (prev) st.lists[k] = prev; else delete st.lists[k]; persist(); throw new Error(fresh.err || 'Seznam se nepodařilo založit.'); }
    st.tip = 1; persist(); RT.restart(); resub();
  }
  async function fetchList(code) { const r = await Sync.rpc('expres_shop_get', { p_code: code }); return r && r.data ? r : null; }
  /* položky ze starého seznamu se při přepnutí nezahodí – přenesou se do nového */
  function carry(from, toData) {
    if (!from || !from.data) return;
    const have = new Set(Object.values(toData.items).filter(it => live(it) && !it.d).map(it => norm(it.n)));
    for (const it of Object.values(from.data.items || {})) if (live(it) && !it.d && !have.has(norm(it.n))) { const c = Object.assign({}, it, { id: uid(), u: now() }); toData.items[c.id] = c; have.add(norm(it.n)); }
  }
  async function join(a, b) {
    need();
    const ra = await fetchList(a); if (!ra) throw new Error('Nákupní seznam z odkazu neexistuje. Zkontrolujte, že je odkaz celý.');
    const rb = b ? await fetchList(b) : null;
    const set = (k, code, r) => {
      const old = L(k); if (old && old.code === code) return;
      const l = { code, ver: r.version, data: merge(null, r.data) };
      if (old) { carry(old, l.data); if (old.code) unsubOne(old.code); }
      st.lists[k] = l; if (old && old.data && canon(old.data.items) !== canon(l.data.items)) { l.dirty = true; for (const it of Object.values(l.data.items)) if (live(it) && it.p && !(r.data.items || {})[it.id]) (st.picq = st.picq || {})[it.p] = k; }
    };
    set('s', a, ra); if (rb) set('p', b, rb);
    persist(); RT.restart(); syncAll(); resub();
    return { p: !!rb };
  }
  function unsubOne(code) {
    const id = Remind.ident(); if (!id || !st.notif.on) return;
    Sync.rpc('expres_shop_sub', { p_dev: id.dev, p_secret: id.secret, p_code: code, p_add: false, p_go: false }).catch(() => {});
  }
  /* vlastní seznam člena: bez soukromé sekce a bez přenášení položek z rodinného seznamu; bez kódu založí nový */
  async function own(code) {
    need();
    if (L('p')) await leave('p');
    const cur = L('s');
    if (code) {
      if (cur && cur.code === code) return code;
      const r = await fetchList(code);
      if (r) {
        if (cur && cur.code) unsubOne(cur.code);
        st.lists.s = { code, ver: r.version, data: merge(null, r.data) }; delete st.pend.s; delete st.seen.s;
        persist(); RT.restart(); syncAll(); resub(); return code;
      }
    }
    if (cur && cur.code) unsubOne(cur.code);
    delete st.lists.s; delete st.pend.s; delete st.seen.s;
    await create('s');
    return L('s') ? L('s').code : '';
  }
  async function leave(k) {
    const ks = k ? [k] : KS;
    for (const x of ks) { const l = L(x); if (!l) continue; unsubOne(l.code); delete st.lists[x]; delete st.pend[x]; delete st.seen[x]; }
    if (!joined()) { delete st.lists.p; delete st.pend.go; delete st.tip; if (st.notif.on) { st.notif.on = false; Remind.release().catch(() => {}); } }
    persist(); RT.restart(); picSweep(true);
  }
  function link(withP) {
    const base = location.origin + location.pathname.replace(/index\.html$/, '');
    const codes = L('s').code + (withP && L('p') ? '.' + L('p').code : '');
    return base + '#nakup=' + codes + (withP && Sync.linked ? '&rodina=' + Sync.code : '');
  }

  /* ---------- hlídané akce a páteční připomínka letáků (rodinná data S.custom 'watch') ---------- */
  const wData = () => { const o = S.custom.watch; return o && !o.deleted ? o : null; };
  const wNew = () => { let o = wData(); if (!o) { const t = now(); o = S.custom.watch = { id: 'watch', t: 'watch', for: 'all', it: {}, rem: {}, createdAt: t, updatedAt: t }; } return o; };
  const watchOk = () => Sync.linked && !ownMode();
  const watchList = () => { const o = wData(); return o && o.it ? Object.values(o.it).filter(v => v && v.n && !v.x).sort((a, b) => a.n.localeCompare(b.n, 'cs')) : []; };
  const watched = n => watchList().some(v => norm(v.n) === norm(n));
  function watchSet(n, on) {
    const nm = cap(String(n || '').trim()).slice(0, 60); if (!nm) return;
    const o = wNew(), t = now(); o.it = Object.assign({}, o.it, { [norm(nm)]: { n: nm, u: t, x: on ? 0 : t, by: CURPID || '' } });
    touch(o); flyPlan(true);
  }
  const remOn = pid => { const o = wData(), r = o && o.rem && o.rem[pid]; return !!(r && r.on); };
  function remSet(pid, on) { const o = wNew(), t = now(); o.rem = Object.assign({}, o.rem, { [pid]: { on: on ? 1 : 0, u: t } }); touch(o); flyPlan(true); }
  /* letáky na další týden bývají venku koncem týdne: připomínka v pátek v 17:00, naplánovaná na serveru dva pátky dopředu */
  const fridays = n => { const out = [], d = new Date(); for (let i = 0; out.length < n && i < 22; i++) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 17, 0, 0); if (x.getDay() === 5 && x.getTime() > Date.now() + 60e3) out.push(x); } return out; };
  const ymd8 = x => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}`;
  let flyT = 0;
  function flyPlan(force) {
    const p = CUR(); if (!p || !Sync.linked || ownMode()) return;
    const items = watchList().map(v => v.n), on = remOn(p.id) && items.length > 0, sig = JSON.stringify([p.id, on, items, ymd8(new Date())]);
    if (!force && lsGet('jx1:flyplan') === sig) return;
    clearTimeout(flyT);
    flyT = setTimeout(async () => {
      if (navigator.onLine === false) return;
      try {
        for (const f of fridays(2)) {
          const id = ('lt:' + p.id + ':' + ymd8(f)).toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 80);
          if (on) await Sync.rpc('expres_fam_note', { p_code: Sync.code, p_id: id, p_to: p.id, p_kind: 'info', p_title: '🏷️ Letáky na příští týden', p_body: `Mrkni, co je v akci: ${items.slice(0, 6).join(', ')}${items.length > 6 ? '…' : ''}`.slice(0, 240), p_url: './?nakup', p_at: f.toISOString() });
          else await Sync.rpc('expres_fam_note_del', { p_code: Sync.code, p_id: id }).catch(() => {});
        }
        lsSet('jx1:flyplan', sig);
      } catch (e) { /* zkusí se příště */ }
    }, force ? 400 : 4000);
  }
  function watchHTML() {
    if (!watchOk()) return '';
    const W = watchList(), p = CUR(), on = p && remOn(p.id);
    if (!W.length) return `<p class="small mut shopwa0"><button class="link" data-act="shopWatch">🏷️ Hlídat akce</button> – u věcí, které chcete koupit ve slevě. V pátek můžu připomenout letáky na příští týden.</p>`;
    return `<section class="shopwatch"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><b>🏷️ Hlídané akce</b><button class="link" data-act="shopWatch">Upravit</button></div>
      <div class="shopwal">${W.map(v => `<a class="pill" href="${esc(kupiFind(v.n))}" target="_blank" rel="noopener" title="Kde je ${esc(v.n)} v akci? (Kupi.cz)">${esc(v.n)} ↗</a>`).join('')}</div>
      <p class="small mut" style="margin-top:6px">${on ? '🔔 V pátek v 17:00 ti připomenu letáky na příští týden.' : 'Klepnutím na věc uvidíš, kde je teď v akci.'}</p></section>`;
  }
  function dlgWatch() {
    const p = CUR();
    const draw = () => watchList().map(v => `<span class="pill shopwai">${esc(v.n)} <a href="${esc(kupiFind(v.n))}" target="_blank" rel="noopener" aria-label="Kde je ${esc(v.n)} v akci">↗</a><button type="button" class="icon-btn" data-wx="${esc(v.n)}" aria-label="Přestat hlídat ${esc(v.n)}">${ic('x')}</button></span>`).join('') || '<p class="small mut">Zatím nic.</p>';
    const pushBtn = () => (typeof Skola !== 'undefined' && Skola.wantsPush && !Skola.wantsPush() ? `<button class="btn sm" id="waPush">${ic('bolt')} Zapnout upozornění na tomhle telefonu</button>` : '');
    openDlg(`<h2>🏷️ Hlídané akce</h2>
      <p class="small mut" style="margin-top:4px">Věci, které chcete koupit ve slevě. U každé jedním klepnutím uvidíte, kde je teď v akci (Kupi.cz). Letáky na další týden bývají venku už koncem týdne – v pátek v 17:00 vám to můžu připomenout.</p>
      <form id="waF" class="row" style="gap:8px;margin-top:10px"><input class="inp grow" id="waI" placeholder="Třeba káva, mungo, prací gel" autocomplete="off" maxlength="120"><button class="btn" type="submit">${ic('plus')} Hlídat</button></form>
      <div class="shopwal" id="waL" style="margin-top:10px">${draw()}</div>
      ${p ? `<label class="pzchk" style="margin-top:14px"><input type="checkbox" id="waR"${remOn(p.id) ? ' checked' : ''}> 🔔 Připomínat mi v pátek v 17:00 letáky na příští týden</label>` : ''}
      <div id="waP" style="margin-top:8px">${remOn(p && p.id) ? pushBtn() : ''}</div>
      <p class="small mut" style="margin-top:10px">Aplikace Kupi.cz umí hlídat oblíbené zboží sama a upozorní, jakmile je v nějakém letáku.</p>
      <div class="acts"><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      $('#waF', d).onsubmit = e => { e.preventDefault(); const v = $('#waI', d).value; v.split(/[,;\n]/).map(z => z.trim()).filter(Boolean).slice(0, 12).forEach(n => watchSet(n, true)); $('#waI', d).value = ''; $('#waL', d).innerHTML = draw(); };
      $('#waL', d).addEventListener('click', e => { const b = e.target.closest('[data-wx]'); if (!b) return; watchSet(b.dataset.wx, false); $('#waL', d).innerHTML = draw(); });
      const R = $('#waR', d); if (R) R.onchange = () => { remSet(p.id, R.checked); $('#waP', d).innerHTML = R.checked ? pushBtn() : ''; bindPush(); if (R.checked) toast('V pátek v 17:00 přijde připomínka letáků.'); };
      const bindPush = () => { const b = $('#waPush', d); if (b) b.onclick = async () => { b.disabled = true; try { await Skola.pushOn(); toast('Upozornění jsou zapnutá.'); $('#waP', d).innerHTML = ''; } catch (er) { toast(er.message || 'Nepovedlo se.'); b.disabled = false; } }; };
      bindPush();
      setTimeout(() => { const i = $('#waI', d); if (i) i.focus(); }, 60);
    }, 'Hlídané akce');
  }

  /* ---------- upozornění na tomto telefonu ---------- */
  const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && Sync.ready;
  async function notifSet(add, go) {
    const id = await Remind.ensure();
    for (const k of KS) if (L(k)) {
      const ok = await Sync.rpc('expres_shop_sub', { p_dev: id.dev, p_secret: id.secret, p_code: L(k).code, p_add: add, p_go: go });
      if (!ok) throw new Error('Upozornění se nepodařilo zapnout. Zkuste to za chvíli znovu.');
    }
    st.notif = { on: !!(add || go), add: !!add, go: !!go }; persist();
  }
  async function notifOff() {
    const id = Remind.ident();
    if (id) for (const k of KS) if (L(k)) { try { await Sync.rpc('expres_shop_sub', { p_dev: id.dev, p_secret: id.secret, p_code: L(k).code, p_add: false, p_go: false }); } catch (e) { /* nic */ } }
    st.notif.on = false; persist();
    await Remind.release();
  }
  /* nový seznam nebo nové zařízení: přihlásit i ten k upozorněním */
  function resub() { if (st.notif.on && pushOk() && Notification.permission === 'granted') notifSet(st.notif.add, st.notif.go).catch(() => {}); }

  /* ---------- vykreslení ---------- */
  function badge() {
    let n = 0; const who = me().name;
    for (const k of keys()) { const seen = st.seen[k] || 0; for (const it of openItems(k)) if (it.at > seen && it.by !== who) n++; }
    return n;
  }
  function updBadge() {
    const b = $('.nav [data-tab="shop"]'); if (!b) return;
    const n = V.tab === 'shop' ? 0 : badge(); let s = b.querySelector('.badge');
    if (!n) { if (s) s.remove(); return; }
    if (!s) { s = document.createElement('span'); s.className = 'badge'; b.appendChild(s); }
    s.textContent = n > 99 ? '99+' : String(n);
  }
  function status() {
    const el = $('#shopSt'); if (el) el.innerHTML = statusText(V.shopL || 's');
    updBadge();
  }
  function statusText(k) {
    const l = L(k); if (!l) return '';
    if (navigator.onLine === false) return `${ic('cloud')} Bez internetu – změny jsou uložené v telefonu a pošlou se, až bude signál.`;
    if (busy[k]) return 'Ukládám…';
    if (l.err) return `Poslední synchronizace se nepovedla: ${esc(l.err)} Zkusím to znovu.`;
    return `<span class="${RT.on ? 'okc' : ''}">${RT.on ? '● Živě propojeno' : 'Synchronizováno'}</span>${l.at ? ' · ' + esc(ago(l.at)) : ''}`;
  }
  const catHead = c => { const x = CAT[c] || CAT.jin; return `<span class="ce" aria-hidden="true">${x[2]}</span><span class="grow">${esc(x[1])}</span>`; };
  const thumb = (k, it) => { const p = picOf(k, it), u = p && PICS[p]; return p ? `<button class="shopph${u ? '' : ' wait'}" data-act="shopPic" data-id="${esc(it.id)}" aria-label="Ukázat fotku: ${esc(it.n)}">${u ? `<img src="${esc(u)}" alt="" decoding="sync">` : ic('cam')}</button>` : ''; };
  function stepHTML(k, it) {
    const q = showQ(it.q), go = stepQ(it.q, 1) != null, b = (d, t, l, off) => `<button class="stp" data-act="shopStep" data-d="${d}" data-id="${esc(it.id)}" aria-label="${l}: ${esc(it.n)}"${off ? ' disabled' : ''}>${t}</button>`;
    return `<span class="shopqs${q ? '' : ' nil'}">${go ? b(-1, '−', 'Méně', !q) : ''}<button class="shopqb" data-act="shopQty" data-id="${esc(it.id)}" aria-label="Kolik: ${esc(it.n)}${q ? ', teď ' + esc(q) : ''}">${q ? esc(q) : UN(unitOf(k, it))[0]}</button>${go ? b(1, '+', 'Víc', false) : ''}</span>`;
  }
  function rowHTML(k, it, hi) {
    const mine = it.by === me().name, fresh = !it.d && !mine && it.at > hi, ph = thumb(k, it);
    return `<div class="shopit${it.d ? ' got' : ''}${fresh ? ' new' : ''}${ph && !it.d ? ' ph' : ''}" data-id="${esc(it.id)}">
      <button class="shopck" data-act="shopTog" data-id="${esc(it.id)}" aria-pressed="${!!it.d}" aria-label="${it.d ? 'Vrátit do seznamu' : 'Mám v košíku'}: ${esc(it.n)}">${ic('check')}</button>${ph}
      <div class="shopmn"><button class="shopnm" data-act="shopTog" data-id="${esc(it.id)}" tabindex="-1"><b>${esc(it.n)}</b>${it.d && it.q ? `<span class="shopq">${esc(showQ(it.q))}</span>` : ''}${!curStore() && storeName(it.s) ? `<span class="shoptag">${esc(storeName(it.s))}</span>` : ''}${mine ? '' : `<span class="shopby" title="Přidal(a) ${esc(it.by || '')}">${avatar({ name: it.by || '?', color: it.bc || '#6b7280' })}</span>`}${it.note ? `<span class="shopnote">${esc(it.note)}</span>` : ''}</button>${it.d ? '' : stepHTML(k, it)}</div>
      ${it.d || ph ? '' : `<button class="icon-btn shoped" data-act="shopPic" data-id="${esc(it.id)}" aria-label="Přidat fotku: ${esc(it.n)}">${ic('cam')}</button>`}<button class="icon-btn shoped" data-act="shopEdit" data-id="${esc(it.id)}" aria-label="Upravit: ${esc(it.n)}">${ic('edit')}</button></div>`;
  }
  function listHTML(k) {
    const cs = curStore(), every = Object.values(D(k).items).filter(live), all = every.filter(it => inStore(it, cs));
    const open = all.filter(it => !it.d), done = all.filter(it => it.d).sort((a, b) => b.d - a.d);
    const hi = (V.shopHi && V.shopHi[k]) || 0;
    /* věci pro jiné obchody: v pohledu jednoho obchodu jen jako poznámka dole */
    const away = {}; for (const it of every) if (!it.d && !inStore(it, cs)) away[it.s] = (away[it.s] || 0) + 1;
    const awayH = Object.keys(away).length ? `<p class="small mut shopelse">Jinde: ${Object.entries(away).map(([id, n]) => `${esc(storeName(id))} ${n}`).join(' · ')} · <button class="linkb" data-act="shopWhere" data-s="">Ukázat vše</button></p>` : '';
    if (every.length && !all.length) return `<div class="shopempty sm"><p><b>${esc(decl(cs).at ? 'Pro nákup ' + decl(cs).at : storeName(cs))} na seznamu nic není.</b></p></div>${awayH}`;
    if (!all.length) return `<div class="shopempty">${mascot('happy', 70)}<p><b>${k === 'p' ? 'Soukromá sekce je prázdná.' : 'Seznam je prázdný.'}</b></p><p class="small mut">${k === 'p' ? 'Sem patří, co děti nemají vidět – třeba dárky. Vidíte to jen vy dva rodiče.' : 'Napište, co je potřeba koupit. Druhý telefon to uvidí hned – i když bude v obchodě.'}</p></div>`;
    let h = '';
    for (const [c] of CATS) {
      const its = open.filter(it => (CAT[it.c] ? it.c : 'jin') === c).sort((a, b) => a.at - b.at);
      if (its.length) h += `<section class="shopcat"><h3>${catHead(c)}<span class="cn">${its.length}</span></h3>${its.map(it => rowHTML(k, it, hi)).join('')}</section>`;
    }
    if (!open.length) h += `<div class="shopempty sm"><p><b>Všechno je v košíku.</b> ${goNow() && goNow().dev === devId() ? 'Až zaplatíte, klepněte na Nakoupeno.' : ''}</p></div>`;
    h += awayH;
    if (done.length) h += `<section class="shopcat shopdone"><h3><span class="ce" aria-hidden="true">✅</span><span class="grow">V košíku</span><span class="cn">${done.length}</span></h3>${done.map(it => rowHTML(k, it, hi)).join('')}<button class="link" data-act="shopClear">Smazat koupené ze seznamu</button></section>`;
    return h;
  }
  function topHTML(k) {
    const g = goNow(), mineGo = g && g.dev === devId();
    let h = '';
    const w = g ? decl(g.s) : null, where = w && w.n ? w.at || `na nákupu (${w.n})` : 'na nákupu';
    if (g) h += mineGo
      ? `<div class="shopgo me">${ic('cart')}<div class="grow"><b>Jsi ${esc(where)}</b><span class="small">Od ${esc(hm(g.at))}. Co ostatní přidají, objeví se tu hned.</span></div><button class="btn sm" data-act="shopDone">${ic('check')} Nakoupeno</button></div>`
      : `<div class="shopgo">${avatar({ name: g.by, color: g.bc })}<div class="grow"><b>${esc(g.by)} je ${esc(where)}</b><span class="small">Od ${esc(hm(g.at))}. Co teď přidáte, uvidí hned.</span></div></div>`;
    else if (joined()) h += `<button class="btn shopgob" data-act="shopGo">${ic('cart')} Jdu nakupovat</button>`;
    if (joined() && !g && !ownMode() && typeof Uk !== 'undefined' && CUR() && Acct.can('ukolyZadat') && profilesList().some(x => x.age !== 'adult')) h += `<button class="btn ghost sm shopkid" data-act="ukShop">${ic('task')} Zadat nákup dítěti</button>`;
    if (st.tip && k === 's' && !Sync.linked) h += `<div class="notice shoptip">${ic('share')}<div class="grow"><b>Pozvěte druhého rodiče</b><p class="small mut">Pošlete mu odkaz – uvidí stejný seznam.</p></div><button class="btn sm" data-act="shopInv" data-w="p">Pozvat</button><button class="icon-btn" data-act="shopTipNo" aria-label="Skrýt">${ic('x')}</button></div>`;
    return h;
  }
  function favHTML(k) {
    const cs = curStore(), fs = favBand(k).filter(f => !cs || !f.s || f.s === cs || !storeName(f.s));
    const on = new Map(openItems(k).map(it => [norm(it.n), it]));
    picNeed(k);
    return `<div class="shopfavs" role="group" aria-label="Oblíbené – klepnutím přidat nebo odebrat">${fs.map(f => { const it = on.get(norm(f.n)), o = !!it, n = it && ksOf(it.q); return `<button class="shopfav${o ? ' on' : ''}" data-act="shopFav" data-f="${esc(f.id)}" aria-pressed="${o}" aria-label="${esc(f.n)}${o ? ` (na seznamu${it.q ? ' ' + esc(showQ(it.q)) : ''} – klepnutím odebrat)` : ''}"><span class="fp">${f.p && PICS[f.p] ? `<img src="${esc(PICS[f.p])}" alt="">` : `<span class="fe" aria-hidden="true">${picE(favE(f))}</span>`}</span><span class="fn">${esc(f.n)}</span>${o ? `<span class="fck${n ? ' n' : ''}">${n || ic('check')}</span>` : ''}</button>`; }).join('')}<button class="shopfav add" data-act="shopFavs" aria-label="Upravit oblíbené"><span class="fp">${ic(fs.length ? 'edit' : 'plus')}</span><span class="fn">${fs.length ? 'Upravit' : 'Oblíbené'}</span></button></div>`;
  }
  function kupiSlug(id) { const n = norm(storeName(id)); return n ? KUPI[n.replace(/ /g, '')] || KUPI[n.split(' ')[0]] || '' : ''; }
  function flyHTML() { const cs = curStore(), sl = kupiSlug(cs), u = sl ? 'https://www.kupi.cz/letaky/' + sl : cs && norm(storeName(cs)).startsWith('planeo') ? 'https://www.planeo.cz/letaky' : ''; return u ? `<a class="pill shopfly" href="${u}" target="_blank" rel="noopener">📰 Leták ${esc(storeName(cs))}</a>` : ''; }
  function whereHTML(k) {
    const ss = storesOf();
    const cs = curStore(), open = openItems(k), cnt = s => open.filter(it => inStore(it, s)).length;
    return `<div class="shopwhere" role="group" aria-label="Obchod"><button data-act="shopWhere" data-s="" aria-pressed="${!cs}">Všude${open.length ? ` (${open.length})` : ''}</button>${ss.map(x => { const n = cnt(x.id); return `<button data-act="shopWhere" data-s="${esc(x.id)}" aria-pressed="${cs === x.id}">${esc(x.n)}${n ? ` (${n})` : ''}</button>`; }).join('')}<button class="add" data-act="shopPlace">${ic('plus')} Místo</button></div>${flyHTML()}`;
  }
  function sugHTML(k) {
    const q = parseQty(V.shopQ || '').n, nq = norm(q), d = D(k);
    const active = new Set(openItems(k).map(it => norm(it.n)));
    const pool = new Map();
    const cs = curStore();
    for (const [key, h] of Object.entries(d.hist)) if (h.n && (!cs || !h.s || h.s === cs || !storeName(h.s))) pool.set(key, { n: h.n, s: 1000 + (h.k || 0) * 10 + (h.t || 0) / 1e13 });
    for (const n of START) { const key = norm(n); if (!pool.has(key)) pool.set(key, { n, s: 0 }); }
    const out = [];
    for (const [key, x] of pool) {
      if (active.has(key)) continue;
      if (nq) { if (key === nq || !(key.startsWith(nq) || key.includes(' ' + nq))) continue; }
      else if (x.s < 1000 || favOf(k, x.n)) continue;
      out.push(x);
    }
    out.sort((a, b) => b.s - a.s || a.n.localeCompare(b.n, 'cs'));
    const top = out.slice(0, nq ? 6 : 8);
    if (!top.length) return '';
    return `${nq ? '' : '<span class="small mut">Často kupujete:</span>'}${top.map(x => `<button type="button" class="pill" data-act="shopAddS" data-n="${esc(x.n)}">${ic('plus')}${esc(x.n)}</button>`).join('')}`;
  }
  /* „Kolik kusů?“ hned po přidání – zůstane pod oblíbenými, dokud nepřidáte další věc nebo ho nezavřete */
  function askQ(k, id) {
    const it = D(k).items[id], h = it && D(k).hist[norm(it.n)]; V.shopQk = { k, id, was: it && !it.q && h && h.q ? showQ(h.q) : '' };
    const f = favAuto(k); if (f.length) { changedLocal(k); toast(`${f.slice(0, 3).join(', ')}: ${f.length > 1 ? 'kupujete často, jsou teď' : 'kupujete často, najdete'} mezi oblíbenými.`); }
    refresh();
  }
  const unitHTML = (u, act) => `<div class="qun" role="group" aria-label="Jednotka">${UNITS.map(x => `<button type="button" ${act}="${x[0]}" aria-pressed="${x[0] === u}">${x[1]}</button>`).join('')}</div>`;
  function qkHTML(k) {
    const o = V.shopQk, it = o && o.k === k && L(k) ? D(k).items[o.id] : null; if (!live(it) || it.d) return '';
    const a = qSplit(it.q), u = o.u || unitOf(k, it), U = UN(u), on = x => !!a && a.u === U[0] && a.n === String(x), out = it.q && !(a && a.u === U[0] && U[2].some(on));
    return `<div class="qkh"><span class="grow"><b>${esc(it.n)}</b> – kolik?${out ? ` <b>${esc(showQ(it.q))}</b>` : ''}</span>${thumb(k, it) || `<button class="btn sm ghost qkc" data-act="shopPic" data-cam="1" data-id="${esc(it.id)}" aria-label="Přidat fotku: ${esc(it.n)}">${ic('cam')} Fotka</button>`}<button class="icon-btn" data-act="shopQkX" aria-label="Zavřít">${ic('x')}</button></div>
      ${unitHTML(U[0], 'data-act="shopQkU" data-u')}<div class="qkn">${o.was && !it.q ? `<button class="was" data-act="shopQkN" data-q="${esc(o.was)}">Jako minule: ${esc(o.was)}</button>` : ''}${U[2].map(x => `<button data-act="shopQkN" data-q="${x} ${U[0]}" aria-pressed="${on(x)}" aria-label="${x} ${U[0]}">${x}</button>`).join('')}<button data-act="shopQty" data-id="${esc(it.id)}" aria-label="Jiné množství">…</button></div>`;
  }
  function segHTML(k) {
    if (!adult()) return '';
    const cs = openItems('s').length, cp = L('p') ? openItems('p').length : 0;
    return `<div class="seg shopseg" role="group" aria-label="Seznam"><button data-act="shopSeg" data-k="s" aria-pressed="${k === 's'}">Společný${cs ? ` (${cs})` : ''}</button><button data-act="shopSeg" data-k="p" aria-pressed="${k === 'p'}">${ic('lock')} Jen rodiče${cp ? ` (${cp})` : ''}</button></div>`;
  }
  function privIntro() {
    return `<section class="card sec shopcard"><h2>${ic('lock')} Soukromá sekce</h2>
      <p class="small mut" style="margin-top:6px">Seznam jen pro vás dva rodiče – třeba na dárky. Je to samostatný seznam s vlastním klíčem, takže se do telefonů dětí ani babičky vůbec nestáhne, ani kdyby si v aplikaci přepnuly profil.</p>
      <p class="small mut">Má ji už druhý rodič? Ať vám z Nákup → ${ic('cog')} pošle odkaz „Pozvat druhého rodiče“. Jinak ji založte tady a odkaz pošlete vy.</p>
      <div class="row wrap" style="margin-top:12px"><button class="btn" data-act="shopNewP">${ic('plus')} Založit soukromou sekci</button></div></section>`;
  }
  function phText(k) {
    const cs = curStore(), w = decl(cs);
    if (k === 'p') return cs ? `Co koupit tajně ${w.at || '(' + w.n + ')'}?` : 'Co koupit tajně? Třeba „lego“';
    return cs ? `Co koupit ${w.at || '(' + w.n + ')'}?` : 'Co koupit? Třeba „mléko 2 l“';
  }
  function view(p) {
    if (!joined()) return `<h1>Nákup</h1>${cardHTML()}`;
    let k = V.shopL === 'p' && adult() ? 'p' : 's'; V.shopL = k;
    V.shopHi = V.shopHi || {};
    if (V.shopHi[k] == null) V.shopHi[k] = st.seen[k] || 0;
    if (L(k)) { st.seen[k] = now(); persist(); }
    return `<div class="shopv">
      <div class="row shophead"><h1 class="grow">${ownMode() ? 'Můj nákup' : 'Nákup'}</h1><button class="pill" data-act="shopShare" aria-label="Poslat seznam jako text">${ic('share')} Poslat</button><button class="icon-btn" data-act="shopSet" aria-label="Nastavení nákupu">${ic('cog')}</button></div>
      <div id="shopSeg">${segHTML(k)}</div>
      ${L(k) ? `<div id="shopTop">${topHTML(k)}</div>
      <div id="shopWh">${whereHTML(k)}</div>
      <form class="shopadd" id="shopForm" autocomplete="off"><span class="shopinw"><input id="shopIn" class="inp" enterkeyhint="done" autocomplete="off" autocapitalize="sentences" maxlength="90" placeholder="${esc(phText(k))}" aria-label="Přidat položku" value="${esc(V.shopQ || '')}"><button class="icon-btn" type="button" data-act="shopCam" aria-label="Přidat podle fotky">${ic('cam')}</button></span><button class="btn" type="submit" aria-label="Přidat na seznam">${ic('plus')}</button></form>
      <div id="shopFav">${favHTML(k)}</div>
      <div id="shopSug" class="shopsug">${sugHTML(k)}</div>
      <div id="shopQk" class="shopqk" role="group" aria-label="Kolik kusů">${qkHTML(k)}</div>
      <div id="shopList">${listHTML(k)}</div>
      <p class="small mut shopst" id="shopSt">${statusText(k)}</p>
      <div id="shopWa">${k === 's' ? watchHTML() : ''}</div>` : privIntro()}
    </div>`;
  }
  let rT = 0;
  function refresh() { clearTimeout(rT); rT = setTimeout(doRefresh, 30); }
  /* pás, který se posouvá do strany: vymění se jen dlaždice, které se změnily, takže posunutí zůstane */
  function strip(id, html) {
    const el = $(id); if (!el) return;
    const t = document.createElement('template'); t.innerHTML = html;
    const a = el.firstElementChild, b = t.content.firstElementChild;
    if (!a || !b || a.className !== b.className || el.children.length !== t.content.children.length) { const x = a ? a.scrollLeft : 0; el.innerHTML = html; if (x && el.firstElementChild) el.firstElementChild.scrollLeft = x; return; }
    const A = [...a.children], B = [...b.children];
    B.forEach((n, i) => {
      const o = A[i]; if (!o) { a.appendChild(n); return; }
      if (o.outerHTML === n.outerHTML) return;
      for (const x of [...o.attributes]) if (!n.hasAttribute(x.name)) o.removeAttribute(x.name);
      for (const x of [...n.attributes]) if (o.getAttribute(x.name) !== x.value) o.setAttribute(x.name, x.value);
      if (o.innerHTML !== n.innerHTML) o.innerHTML = n.innerHTML;
    });
    A.slice(B.length).forEach(x => x.remove());
    for (let i = 1; i < el.children.length; i++) if (el.children[i].outerHTML !== t.content.children[i].outerHTML) el.children[i].outerHTML = t.content.children[i].outerHTML;
  }
  /* seznam: překreslí se jen to, co se změnilo, a řádek zůstává u své věci – rychlé ťukání na + se neztratí, netrefí
     cizí věc, když druhý mezitím něco přidá, a fotky neproblikávají */
  function morph(a, b) {
    if (a.nodeType === 3 && b.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
    if (a.nodeType !== 1 || a.nodeName !== b.nodeName) { a.replaceWith(b); return; }
    for (const x of [...a.attributes]) if (!b.hasAttribute(x.name)) a.removeAttribute(x.name);
    for (const x of [...b.attributes]) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
    morphIn(a, b);
  }
  function morphIn(a, b) {
    const key = x => (x.nodeType === 1 && x.classList.contains('shopit') ? x.dataset.id : ''), K = {};
    for (const x of a.childNodes) if (key(x)) K[key(x)] = x;
    let at = a.firstChild;
    for (const n of [...b.childNodes]) {
      let o = key(n) ? K[key(n)] : at; if (!key(n)) while (o && key(o)) o = o.nextSibling;
      if (!o) { a.insertBefore(n, at); continue; }
      if (o === at) at = at.nextSibling; else a.insertBefore(o, at);
      morph(o, n);
    }
    while (at) { const x = at.nextSibling; at.remove(); at = x; }
  }
  function listSet(html) { const el = $('#shopList'); if (!el || el._h === html) return; const t = document.createElement('template'); t.innerHTML = html; morphIn(el, t.content); el._h = html; }
  function doRefresh() {
    updBadge();
    if (picDraw) { if ($('#spX')) picDraw(); else picDraw = null; }
    if (!CUR() || V.lang !== 'hub' || $('#layer').firstChild) return;
    if (V.tab === 'shop') {
      const k = V.shopL || 's';
      if (!$('#shopList') && L(k)) { renderTab(); return; }
      if (L(k)) { st.seen[k] = now(); persist(); }
      const set = (id, html) => { const el = $(id); if (el && el.innerHTML !== html) el.innerHTML = html; };
      set('#shopSeg', segHTML(k)); set('#shopTop', topHTML(k)); strip('#shopWh', whereHTML(k)); strip('#shopFav', favHTML(k)); set('#shopQk', qkHTML(k)); listSet(listHTML(k)); set('#shopSug', sugHTML(k)); set('#shopWa', k === 's' ? watchHTML() : ''); status();
      const inp = $('#shopIn'); if (inp && inp.placeholder !== phText(k)) inp.placeholder = phText(k);
      wake();
    } else if (V.tab === 'home' && typeof homeTileHTML === 'function') { const t = $('#home-shop'); if (t) { const h = homeTileHTML('shop'); if (h && t.outerHTML !== h) t.outerHTML = h; } }
  }
  function flashRow(id) { requestAnimationFrame(() => { const r = $(`.shopit[data-id="${id}"]`); if (r) { r.classList.add('flash'); setTimeout(() => r.classList.remove('flash'), 900); } }); }

  /* ---------- rozcestník a stránka Rodina ---------- */
  function noteInner() {
    const g = goNow(); if (!g || g.dev === devId()) return '';
    const w = decl(g.s);
    return `<div class="notice shopnote">${avatar({ name: g.by, color: g.bc })}<div class="grow"><b>${esc(g.by)} je ${esc(w.n ? w.at || `na nákupu (${w.n})` : 'na nákupu')}</b><p class="small mut">Potřebujete ještě něco? Co přidáte, uvidí hned.</p></div><button class="btn sm" data-act="shopOpen">${ic('plus')} Přidat</button></div>`;
  }
  const hubHTML = () => (joined() ? `<div id="shopNote">${noteInner()}</div>` : '');
  /* dlaždice Nákup na Domů: kdo je zrovna v obchodě, kolik je na seznamu */
  function homeInfo() {
    if (!joined()) return null;
    const n = keys().reduce((a, k) => a + openItems(k).length, 0), g = goNow(), lines = [];
    if (g) { const w = decl(g.s); lines.push({ t: g.dev === devId() ? `Nakupuješ${w.n ? ' – ' + w.n : ''}` : `${g.by} je ${w.n ? w.at || `na nákupu (${w.n})` : 'na nákupu'}`, hot: g.dev !== devId() }); }
    lines.push({ t: n ? `Na seznamu ${plural(n, 'je', 'jsou', 'je')} ${items(n)}` : 'Seznam je prázdný' });
    return { lines, n: badge() };
  }
  function cardHTML() {
    if (!Sync.ready) return '';
    if (!joined()) return `<section class="card sec shopcard"><h2>${ic('cart')} Nákupní seznam</h2>
      <p class="small mut" style="margin-top:6px">${Sync.linked ? 'Společný seznam celé rodiny: co jeden připíše, ostatní hned vidí – i v obchodě bez signálu. Všichni přihlášení ho budou mít sami, správce může nákup někomu vypnout. Rodiče mají navíc soukromou sekci.' : `Společný seznam pro rodiče: co jeden připíše, druhý hned vidí – i v obchodě bez signálu. Kdo nedostane odkaz, nic neuvidí (babička ani nikdo další). Dětem můžete poslat odkaz jen na společný seznam a vy dva máte navíc soukromou sekci, kam děti nevidí.`}</p>
      <div class="row wrap" style="margin-top:12px"><button class="btn" data-act="shopNew">${ic('plus')} Založit nákupní seznam</button>${Sync.linked ? '' : '<button class="btn ghost" data-act="shopJoinDlg">Mám odkaz</button>'}</div></section>`;
    const n = openItems('s').length;
    return `<section class="card sec shopcard on"><div class="row wrap"><h2 class="grow">${ic('cart')} Nákupní seznam</h2><button class="btn sm" data-act="shopOpen">Otevřít</button></div>
      <p class="small mut" style="margin-top:6px">Na seznamu ${n ? `${plural(n, 'je', 'jsou', 'je')} ${items(n)}` : 'teď nic není'}. ${Sync.linked ? 'Všichni přihlášení z rodiny ho mají stejný.' : `Další telefon připojíte v Nákup → ${ic('cog')} Nastavení.`}</p></section>`;
  }

  /* ---------- dialogy ---------- */
  function dlgEdit(k, id) {
    const it = D(k).items[id]; if (!live(it)) return;
    let cat = CAT[it.c] ? it.c : 'jin', shp = storeName(it.s) ? it.s : '';
    const other = k === 's' ? 'p' : 's', canMove = adult() && L('p') && L('s');
    openDlg(`<h2>Upravit položku</h2>
      <label class="small mut" for="seN" style="display:block;margin-top:12px">Co</label><input class="inp" id="seN" maxlength="80" value="${esc(it.n)}">
      <div class="row" style="gap:10px;margin-top:10px;align-items:flex-start"><div style="flex:1"><label class="small mut" for="seQ">Kolik</label><input class="inp" id="seQ" maxlength="24" placeholder="10 ks, 20 dkg, 2 l…" value="${esc(showQ(it.q))}"></div><div style="flex:2"><label class="small mut" for="seT">Poznámka</label><input class="inp" id="seT" maxlength="120" placeholder="polotučné, ta levnější…" value="${esc(it.note || '')}"></div></div>
      ${placeHTML('seW', shp)}
      <p class="small mut" style="margin:14px 0 6px">Oddělení v obchodě</p>
      <div class="seg shopcats" id="seC">${CATS.map(c => `<button type="button" data-c="${c[0]}" aria-pressed="${c[0] === cat}"><span aria-hidden="true">${c[2]}</span> ${esc(c[1])}</button>`).join('')}</div>
      <p class="small mut" style="margin-top:12px">Přidal(a) ${esc(it.by || '?')} ${esc(ago(it.at))}${it.d ? ` · v košíku${it.db ? ' (' + esc(it.db) + ')' : ''}` : ''}</p>
      <button class="link" id="seF" type="button">${favOf(k, it.n) ? ic('star') + ' Je v oblíbených' : ic('star') + ' Přidat do oblíbených'}</button>
      <div class="row wrap" style="gap:16px;margin-top:6px"><button class="link" id="seP" type="button">${ic('cam')} ${it.p ? 'Fotka' : 'Přidat fotku'}</button><a class="link" href="${esc(kupiFind(it.n))}" target="_blank" rel="noopener">🏷️ Je někde v akci?</a>${k === 's' && watchOk() ? `<button class="link" id="seWa" type="button">${watched(it.n) ? '🏷️ Hlídáte akce ✓' : '🏷️ Hlídat akce'}</button>` : ''}</div>
      <div class="acts">${canMove ? `<button class="btn ghost" id="seM">${k === 's' ? ic('lock') + ' Do soukromé sekce' : 'Do společného seznamu'}</button>` : ''}<button class="btn ghost" id="seD">${ic('trash')} Smazat</button><button class="btn" id="seS" autofocus>${ic('check')} Uložit</button></div>`, d => {
      $$('#seC [data-c]', d).forEach(b => { b.onclick = () => { cat = b.dataset.c; $$('#seC [data-c]', d).forEach(x => x.setAttribute('aria-pressed', String(x === b))); }; });
      placeBind(d, 'seW', () => shp, v => { shp = v; });
      const save = () => { edit(k, id, { n: $('#seN', d).value, q: $('#seQ', d).value, note: $('#seT', d).value, c: cat, s: storesOf().length ? shp : null }); closeDlg(); };
      $('#seS', d).onclick = save;
      $('#seP', d).onclick = () => { save(); dlgPic(k, id); };
      $$('input', d).forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save(); } }));
      $('#seD', d).onclick = () => { const r = remove(k, id); closeDlg(); if (r) toast(`${r.n}: smazáno ze seznamu.`); };
      const m = $('#seM', d); if (m) m.onclick = () => { move(k, id, other); closeDlg(); toast(other === 'p' ? 'Přesunuto do soukromé sekce.' : 'Přesunuto do společného seznamu.'); };
      const wa = $('#seWa', d); if (wa) wa.onclick = () => { const on = !watched(it.n); watchSet(it.n, on); closeDlg(); toast(on ? `${it.n}: hlídáte akce – najdete je dole pod seznamem.` : `${it.n}: už nehlídáte.`); refresh(); };
      $('#seF', d).onclick = () => { const ex = favOf(k, it.n); closeDlg(); if (ex) dlgFav(k, ex.id); else { favSave(k, { n: it.n, c: it.c, s: it.s, q: it.q, p: it.p }); toast(`${it.n}: přidáno do oblíbených.`); } };
    }, 'Upravit položku');
  }
  /* fotka věci: velká na celé okno, v obchodě rovnou „Mám v košíku“; bez fotky nabídne vyfocení */
  function dlgPic(k, id, cam) {
    const it0 = D(k).items[id]; if (!live(it0)) return;
    openDlg(`<h2>${esc(it0.n)}</h2><div id="spX"></div>`, d => {
      let wait = false, was = '', saved = false; const who = k === 'p' ? 'Uvidíte ji jen vy rodiče.' : 'Uvidí ji každý, kdo má tenhle seznam.';
      const on = (data, w) => {
        wait = !!w || !!data; draw(); if (!data) return;
        picSet(k, id, data).then(ok => { wait = false; saved = ok; draw(); if (ok && !d.isConnected) toast(`${it0.n}: fotka je uložená.`); });
      };
      const draw = () => {
        if (!d.isConnected && was) return;
        const it = D(k).items[id], X = $('#spX', d); if (!live(it)) { if (d.isConnected) closeDlg(); return; }
        const pid = picOf(k, it), u = pid && PICS[pid], go = u && !it.d, sub = [showQ(it.q), storeName(it.s), it.note].filter(Boolean).join(' · ');
        const h = `${sub ? `<p class="shopbs">${esc(sub)}</p>` : ''}<div class="shopbig${u && !wait ? '' : ' nil'}">${wait ? '<p>Ukládám fotku…</p>' : u ? `<img src="${esc(u)}" alt="Fotka: ${esc(it.n)}">` : pid ? `<p>${navigator.onLine === false ? 'Fotka se ukáže, až bude signál.' : 'Stahuji fotku… ukáže se sama.'}</p>` : `${ic('cam')}<p>${touch() ? 'Vyfoťte obal nebo značku, ať je jasné, co přesně koupit.' : 'Vyberte fotku z počítače, nebo sem vložte zkopírovaný obrázek (Ctrl+V). Vyfotit jde na telefonu.'}</p><p class="small mut">${who} Když věc přidáte příště, fotka u ní bude zas.</p>`}</div>
          ${saved && u ? `<p class="small shopsv">${ic('check')} Uloženo. ${who}</p>` : pid && !it.p ? '<p class="small mut shopsv">Fotka je z oblíbených.</p>' : ''}
          <div class="row wrap phb${pid ? ' lk' : ''}">${phBtns(!!pid, pid ? 'link' : '', pid ? '' : ' autofocus')}${it.p ? '<button class="link" type="button" data-ph="no" aria-label="Smazat fotku">Smazat</button>' : ''}</div>
          <div class="acts">${saved && u ? '<button class="btn" data-act="dlgClose" autofocus>Hotovo</button>' : `<button class="btn ghost" data-act="dlgClose"${pid && !go ? ' autofocus' : ''}>Zavřít</button>${go ? `<button class="btn shopok" type="button" id="spG" autofocus>${ic('check')} Mám v košíku</button>` : ''}`}</div>`;
        if (h === was) return;
        const re = !!was; was = h; X.innerHTML = h;
        $$('[data-ph]', X).forEach(b => { b.disabled = wait; b.onclick = () => { const w = b.dataset.ph; if (w === 'no') { saved = false; picDel(k, id); draw(); } else photoPick(w === 'cam', on); }; });
        const g = $('#spG', X); if (g) g.onclick = () => { closeDlg(); toggle(k, id); };
        const f = $('[autofocus]', X); if (re && f && !d.contains(document.activeElement)) f.focus({ preventScroll: true });
      };
      draw(); picDraw = draw; photoPaste(d, on);
      if (cam && touch() && !picOf(k, it0)) photoPick(true, on);
    }, 'Fotka: ' + it0.n);
  }
  /* nejdřív fotka, pak název („dochází tohle“) */
  function dlgShot(k, v) {
    openDlg(`<h2>Přidat podle fotky</h2><div class="shopbig nil" id="snB"></div><div class="row wrap phb" id="snP"></div>
      <form id="snF"><label class="small mut" for="snN" style="display:block;margin-top:12px">Co to je</label><input class="inp" id="snN" maxlength="90" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Třeba „jogurt 2 ks“" value="${esc(v)}"></form>
      <p class="small mut" style="margin-top:6px">Když název nevyplníte, bude na seznamu „Podle fotky“.</p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="snS" type="button" autofocus>${ic('check')} Přidat na seznam</button></div>`, d => {
      let data = '', wait = false;
      const draw = () => {
        const B = $('#snB', d); B.className = 'shopbig sm' + (data ? '' : ' nil');
        B.innerHTML = data ? `<img src="${esc(data)}" alt="Nová fotka">` : wait ? '<p>Připravuji fotku…</p>' : `${ic('cam')}<p>${touch() ? 'Vyfoťte, co má být na seznamu – třeba prázdný obal.' : 'Vyberte fotku z počítače, nebo sem vložte zkopírovaný obrázek (Ctrl+V).'}</p>`;
        $('#snP', d).innerHTML = phBtns(!!data); $$('[data-ph]', d).forEach(b => { b.onclick = () => photoPick(b.dataset.ph === 'cam', on); });
        $('#snS', d).disabled = wait;
      };
      const on = (x, w) => { if (!d.isConnected) return; wait = !!w; if (x) data = x; draw(); if (x && !$('#snN', d).value.trim()) $('#snN', d).focus(); };
      const add = () => {
        const n = $('#snN', d).value.trim(); if (wait) return; if (!data && !n) { toast('Vyfoťte to, nebo napište název.'); $('#snN', d).focus(); return; }
        let nm = n; if (!n) { const has = new Set(openItems(k).map(it => norm(it.n))); nm = 'Podle fotky'; for (let i = 2; has.has(norm(nm)); i++) nm = `Podle fotky (${i})`; }
        const r = addItem(k, nm, n ? null : { nh: 1 }); if (!r) return;
        if (data) picSet(k, r.it.id, data);
        closeDlg(); V.shopQ = ''; const i = $('#shopIn'); if (i) i.value = '';
        if (r.dup) toast(data ? `${r.it.n} už na seznamu je – přidal jsem k tomu fotku.` : `${r.it.n} už na seznamu je.`);
        if (!r.dup) askQ(k, r.it.id); else refresh(); flashRow(r.it.id);
      };
      draw(); photoPaste(d, on);
      $('#snS', d).onclick = add; $('#snF', d).onsubmit = e => { e.preventDefault(); add(); };
      if (touch()) photoPick(true, on);
    }, 'Přidat podle fotky');
  }
  /* nové místo, kde se nakupuje: napsat, nebo vybrat známé */
  const PLACES = ['Albert', 'Kaufland', 'Penny', 'Tesco', 'Globus', 'dm', 'Rossmann', 'Teta', 'Lékárna', 'Řezník', 'Pekárna', 'Trh', 'Planeo Elektro', 'Datart', 'IKEA', 'OBI', 'Hornbach', 'Pepco', 'Action', 'E-shop'];
  function dlgPlace() {
    const have = new Set(storesOf().map(x => norm(x.n))), tips = PLACES.filter(x => !have.has(norm(x)));
    openDlg(`<h2>Nové místo</h2><p class="small mut" style="margin-top:4px">Kde ještě nakupujete? Místo pak půjde vybrat u každé věci a uvidí ho všichni na seznamu.</p>
      <form id="plF" class="row" style="gap:8px;margin-top:12px"><input class="inp grow" id="plN" maxlength="24" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Název místa" aria-label="Název místa"><button class="btn" type="submit">Přidat</button></form>
      <div class="shopsug" style="margin-top:12px">${tips.map(x => `<button type="button" data-pl="${esc(x)}">${ic('plus')} ${esc(x)}</button>`).join('')}</div>
      <div class="acts">${storesOf().length ? '<button class="btn ghost" id="plE" type="button">Přejmenovat nebo odebrat</button>' : ''}<button class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, d => {
      const add = n => { const id = storeAdd(n); if (!id) return; closeDlg(); toast(`${storeName(id)}: přidáno mezi místa.`); refresh(); setTimeout(() => { const b = $(`.shopwhere [data-s="${id}"]`); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, 80); };
      $('#plF', d).onsubmit = e => { e.preventDefault(); const v = $('#plN', d).value.trim(); if (v) add(v); else $('#plN', d).focus(); };
      $$('[data-pl]', d).forEach(b => { b.onclick = () => add(b.dataset.pl); });
      const e = $('#plE', d); if (e) e.onclick = () => { closeDlg(); acts.shopSet(); };
    }, 'Nové místo');
  }
  /* „Kde koupit“ u věci a u oblíbené: i nové místo, rozepsané okno zůstane */
  const placeHTML = (id, shp) => `<p class="small mut" style="margin:14px 0 6px">Kde koupit</p><div class="seg shopcats" id="${id}"><button type="button" data-w="" aria-pressed="${!shp}">Kdekoli</button>${storesOf().map(x => `<button type="button" data-w="${esc(x.id)}" aria-pressed="${shp === x.id}">${esc(x.n)}</button>`).join('')}<button type="button" class="add" data-wn="1">${ic('plus')} Jiné</button></div><div class="row plnew" hidden style="gap:8px;margin-top:8px"><input class="inp grow" maxlength="24" autocomplete="off" enterkeyhint="done" placeholder="Název místa" aria-label="Název nového místa"><button class="btn sm" type="button">Přidat</button></div>`;
  function placeBind(d, id, get, set) {
    const box = $('#' + id, d), row = $('.plnew', d), i = $('input', row); if (!box) return;
    const mark = () => $$('[data-w]', box).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.w === get())));
    const add = () => { const v = i.value.trim(), n = v ? storeAdd(v) : ''; if (!n) { i.focus(); return; } if (!$(`[data-w="${n}"]`, box)) { const b = document.createElement('button'); b.type = 'button'; b.dataset.w = n; b.textContent = storeName(n); box.insertBefore(b, $('[data-wn]', box)); } set(n); mark(); i.value = ''; row.hidden = true; };
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.wn) { row.hidden = !row.hidden; if (!row.hidden) i.focus(); return; } set(b.dataset.w); mark(); };
    $('button', row).onclick = add; i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); add(); } }; /* Enter jinak ukládá celé okno */
  }
  function dlgQty(k, id) {
    const it = D(k).items[id]; if (!live(it)) return;
    const a = qSplit(it.q); let u = UN(unitOf(k, it))[0]; if (a && !UNITS.some(x => x[0] === a.u)) u = '';
    openDlg(`<h2>${esc(it.n)}</h2><p class="small mut" style="margin-top:4px">Kolik?</p><div id="qyU"></div>
      <form id="qyF" class="row" style="gap:8px;margin-top:14px"><input class="inp grow" id="qyI" maxlength="24" autocomplete="off" enterkeyhint="done" placeholder="Jinak: 500 g, 2 balení" aria-label="Jiné množství"><button class="btn" type="submit">Uložit</button></form>
      <div class="acts">${it.q ? '<button class="btn ghost" id="qyX" type="button">Bez množství</button>' : ''}<button class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, d => {
      const done = q => { closeDlg(); setQ(k, id, q); flashRow(id); };
      const draw = () => {
        const U = UN(u), on = x => !!a && a.u === u && a.n === String(x);
        $('#qyU', d).innerHTML = unitHTML(u, 'data-u') + `<div class="qgr">${U[3].map((x, i) => `<button type="button" data-q="${x} ${U[0]}" aria-label="${x} ${U[0]}" aria-pressed="${on(x)}"${on(x) || (!i && !(a && U[3].some(on))) ? ' autofocus' : ''}>${x}</button>`).join('')}</div>`;
        $$('[data-u]', d).forEach(b => { b.onclick = () => { u = b.dataset.u; draw(); const f = $(`[data-u="${u}"]`, d); if (f) f.focus({ preventScroll: true }); }; });
        $$('.qgr [data-q]', d).forEach(b => { b.onclick = () => done(b.dataset.q); });
        return !!(a && U[3].some(on));
      };
      if (!draw() && it.q) $('#qyI', d).value = showQ(it.q);
      /* samotné číslo do políčka = vybraná jednotka */
      $('#qyF', d).onsubmit = e => { e.preventDefault(); const v = $('#qyI', d).value.trim(); if (v) done(/^\d+([.,]\d+)?$/.test(v) ? `${v} ${u || 'ks'}` : v); else closeDlg(); };
      const x = $('#qyX', d); if (x) x.onclick = () => done('');
    }, 'Kolik');
  }
  function dlgFavs(k) {
    const fs = favList(k);
    openDlg(`<h2>${ic('star')} Oblíbené</h2>
      <p class="small mut" style="margin-top:6px">Věci, které kupujete pořád. V nákupu je stačí klepnutím přidat – dalším klepnutím je zase odeberete. Klepněte sem na obrázek a můžete ho změnit nebo dát vlastní fotku (třeba té správné značky).</p>
      <div class="favgrid">${fs.map(f => `<button class="shopfav" data-fe="${esc(f.id)}"><span class="fp">${f.p && PICS[f.p] ? `<img src="${esc(PICS[f.p])}" alt="">` : `<span class="fe" aria-hidden="true">${picE(favE(f))}</span>`}</span><span class="fn">${esc(f.n)}</span></button>`).join('')}<button class="shopfav add" data-fe=""><span class="fp">${ic('plus')}</span><span class="fn">Přidat</span></button></div>
      <div class="acts"><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      $$('[data-fe]', d).forEach(b => { b.onclick = () => dlgFav(k, b.dataset.fe || null); });
    }, 'Oblíbené');
  }
  function dlgFav(k, id, pre) {
    const f0 = id ? (D(k).favs || {})[id] : null, f = f0 || Object.assign({ n: '', e: '', p: '', c: '', s: '', q: '' }, pre || {});
    let e = f.e || '', eAuto = favE(f) === emojiOf(f.n, f.c), photo = f.p && PICS[f.p] ? PICS[f.p] : '', photoNew = false, photoNo = false, cat = CAT[f.c] ? f.c : '', shp = storeName(f.s) ? f.s : '';
    const picIn = () => (photo ? `<img src="${esc(photo)}" alt="">` : picE((!eAuto && e) || emojiOf($('#fvN') ? $('#fvN').value : f.n, cat) || '🛒'));
    openDlg(`<h2>${id ? 'Oblíbená věc' : 'Nová oblíbená věc'}</h2>
      <div class="row favtop"><span class="favpic" id="fvPic" aria-hidden="true"></span><div class="grow row wrap phb" id="fvPh"></div></div>
      <label class="small mut" for="fvN" style="display:block;margin-top:12px">Název</label><input class="inp" id="fvN" maxlength="60" value="${esc(f.n)}" placeholder="třeba Jogurt bílý Olma">
      <div class="row" style="gap:10px;margin-top:10px;align-items:flex-start"><div style="flex:1"><label class="small mut" for="fvQ">Kolik obvykle</label><input class="inp" id="fvQ" maxlength="24" value="${esc(f.q || '')}" placeholder="10 ks, 20 dkg, 2 l…"></div></div>
      ${placeHTML('fvW', shp)}
      <p class="small mut" style="margin:14px 0 6px">Oddělení</p>
      <div class="seg shopcats" id="fvC">${CATS.map(c => `<button type="button" data-c="${c[0]}" aria-pressed="${c[0] === cat}"><span aria-hidden="true">${c[2]}</span> ${esc(c[1])}</button>`).join('')}</div>
      <p class="small mut" style="margin:14px 0 6px">Obrázek (když není fotka)</p>
      <div class="favemo" id="fvE">${[A_CHL, A_ROH, A_CEL].concat(EMO_PICK).map(x => `<button type="button" data-e="${x}" aria-pressed="${x === favE(f) && !photo}">${picE(x)}</button>`).join('')}</div>
      <div class="acts">${id ? `<button class="btn ghost" id="fvD" type="button">${ic('trash')} Smazat</button>` : ''}<button class="btn ghost" id="fvB" type="button">Zpět</button><button class="btn" id="fvS" type="button" autofocus>${ic('check')} Uložit</button></div>`, d => {
      const on = (x, w) => { if (!d.isConnected) return; if (x) { photo = x; photoNew = true; } $('#fvS', d).disabled = !!w; pic(); };
      const pic = () => {
        $('#fvPic', d).innerHTML = picIn(); $('#fvPh', d).innerHTML = phBtns(!!photo, 'sm') + (photo ? '<button class="btn sm ghost" type="button" data-ph="no">Bez fotky</button>' : '');
        $$('#fvPh [data-ph]', d).forEach(b => { b.onclick = () => { const x = b.dataset.ph; if (x === 'no') { photo = ''; photoNew = false; photoNo = true; pic(); } else photoPick(x === 'cam', on); }; });
      };
      pic(); photoPaste(d, on);
      $('#fvN', d).addEventListener('input', () => { if (eAuto) { e = ''; if (!cat) { /* oddělení se dopočítá při uložení */ } } pic(); });
      $$('#fvE [data-e]', d).forEach(b => { b.onclick = () => { e = b.dataset.e; eAuto = false; $$('#fvE [data-e]', d).forEach(x => x.setAttribute('aria-pressed', String(x === b))); pic(); }; });
      $$('#fvC [data-c]', d).forEach(b => { b.onclick = () => { cat = b.dataset.c; $$('#fvC [data-c]', d).forEach(x => x.setAttribute('aria-pressed', String(x === b))); pic(); }; });
      placeBind(d, 'fvW', () => shp, v => { shp = v; });
      $('#fvB', d).onclick = () => dlgFavs(k);
      const del = $('#fvD', d); if (del) del.onclick = () => { favDel(k, id); toast(`${f.n}: odebráno z oblíbených.`); dlgFavs(k); };
      $('#fvS', d).onclick = async () => {
        const n = $('#fvN', d).value.trim(); if (!n) { toast('Napište název.'); $('#fvN', d).focus(); return; }
        const p = photoNew ? uid() : photoNo ? '' : f.p || '';
        if (photoNew) await picKeep(p, photo);
        const nid = favSave(k, { id: id || '', n, e: eAuto && !e ? '' : e, p, c: cat || guessCat(n), s: shp, q: $('#fvQ', d).value });
        if (!nid) return;
        if (photoNew) { picRaw[p] = photo; (st.picq = st.picq || {})[p] = k; persist(); }
        picPush(); dlgFavs(k);
      };
    }, 'Oblíbená věc');
  }
  function dlgInv(w) {
    const withP = w === 'p' && !!L('p'), url = link(withP);
    openDlg(`<h2>${withP ? 'Pozvat druhého rodiče' : 'Pozvat dítě'}</h2>
      <p>Otevřete tenhle odkaz na jeho telefonu – třeba ho pošlete přes WhatsApp. Telefon se sám připojí ${withP ? 'ke společnému seznamu <b>i k soukromé sekci</b>' : '<b>jen ke společnému seznamu</b> – soukromou sekci neuvidí'}.</p>
      <div class="codebox">${esc(url)}</div>
      ${withP ? '<p class="small note-box" style="margin-top:12px">Tenhle odkaz posílejte jen druhému rodiči. Kdo ho otevře, uvidí i soukromou sekci. Dětem pošlete odkaz „Pozvat dítě“.</p>' : '<p class="small mut" style="margin-top:12px">Babičce ani nikomu dalšímu odkaz neposílejte – kdo ho nemá, nákup neuvidí.</p>'}
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button>${navigator.share ? `<button class="btn ghost" id="inS">${ic('share')} Sdílet</button>` : ''}<button class="btn" id="inC">${ic('copy')} Zkopírovat odkaz</button></div>`, d => {
      $('#inC', d).onclick = async () => { const ok = await copyText(url); toast(ok ? 'Odkaz je zkopírovaný.' : 'Kopírování nejde – odkaz podržte a zkopírujte ručně.'); if (ok) { delete st.tip; persist(); } };
      const s = $('#inS', d); if (s) s.onclick = async () => { try { await navigator.share({ title: 'Náš nákupní seznam', text: withP ? 'Připoj se k našemu nákupnímu seznamu (i soukromé sekci):' : 'Připoj se k našemu nákupnímu seznamu:', url }); delete st.tip; persist(); } catch (e) { /* zrušeno */ } };
    }, 'Pozvat');
  }
  function notifHTML() {
    if (!pushOk()) return '<p class="small mut">Tenhle prohlížeč upozornění neumí. Na Androidu použijte Chrome, na iPhonu aplikaci přidanou na plochu.</p>';
    const n = st.notif, ios = PWA.ios && !PWA.standalone, denied = Notification.permission === 'denied';
    return `${ios ? '<p class="small note-box">Na iPhonu fungují upozornění jen v aplikaci přidané na plochu (Safari → Sdílet → Přidat na plochu).</p>' : ''}
      ${denied ? '<p class="small note-box">Upozornění jsou v prohlížeči zakázaná. Povolte je u téhle stránky (zámek vedle adresy → Oznámení).</p>' : ''}
      <label class="row small shopchk" style="gap:8px;margin-top:8px"><input type="checkbox" id="snA"${n.add ? ' checked' : ''}> Když někdo přidá věci na seznam (jedno upozornění, až dopíše)</label>
      <label class="row small shopchk" style="gap:8px;margin-top:6px"><input type="checkbox" id="snG"${n.go ? ' checked' : ''}> Když někdo vyrazí nakupovat nebo nakoupí</label>
      <p class="small mut" style="margin-top:6px">U soukromé sekce upozornění neukáže, co se přidalo – jen počet.</p>
      <div class="row wrap" style="margin-top:10px">${n.on ? `<button class="btn sm" data-act="shopNotif" data-v="save">${ic('check')} Uložit</button><button class="btn sm ghost" data-act="shopNotif" data-v="test">Vyzkoušet</button><button class="btn sm ghost" data-act="shopNotif" data-v="off">Vypnout</button>` : `<button class="btn sm" data-act="shopNotif" data-v="on"${ios ? ' disabled' : ''}>${ic('bolt')} Zapnout upozornění</button>`}</div>`;
  }
  function storesHTML() {
    return `${storesOf().map(x => `<div class="row shopsrow"><input class="inp" data-store="${esc(x.id)}" maxlength="24" value="${esc(x.n)}" aria-label="Název obchodu"><button class="icon-btn" data-act="shopStoreDel" data-s="${esc(x.id)}" aria-label="Odebrat ${esc(x.n)}">${ic('trash')}</button></div>`).join('')}
      <div class="row shopsrow"><input class="inp" id="ssNew" maxlength="24" placeholder="Další obchod, třeba Albert" aria-label="Nový obchod"><button class="btn sm" data-act="shopStoreAdd">${ic('plus')} Přidat</button></div>`;
  }
  function dlgSet() {
    const hasP = !!L('p'), ad = adult();
    openDlg(`<h2>${ic('cart')} Nastavení nákupu</h2>
      <h3 style="margin-top:16px">Přidat další telefon</h3>
      <p class="small mut" style="margin-top:4px">Pošlete odkaz. Kdo ho nedostane, nákup neuvidí.</p>
      <div class="row wrap" style="margin-top:10px">${hasP && ad ? `<button class="btn sm" data-act="shopInv" data-w="p">${ic('share')} Pozvat druhého rodiče</button>` : ''}<button class="btn sm ${hasP && ad ? 'ghost' : ''}" data-act="shopInv" data-w="s">${ic('share')} ${hasP && ad ? 'Pozvat dítě (bez soukromé sekce)' : 'Pozvat další telefon'}</button></div>
      ${!hasP && ad ? '<p class="small mut" style="margin-top:6px">Soukromou sekci jen pro rodiče zapnete v Nákup → Jen rodiče.</p>' : ''}
      <h3 style="margin-top:18px">Obchody</h3>
      <p class="small mut" style="margin-top:4px">U každé věci jde vybrat, kde se kupuje. Při nákupu pak v seznamu vyberete obchod a uvidíte jen to, co se kupuje tam (a věci „kdekoli“).</p>
      <div id="shopStores">${storesHTML()}</div>
      <h3 style="margin-top:18px">Upozornění na tomto telefonu</h3><div id="shopNot">${notifHTML()}</div>
      <h3 style="margin-top:18px">Tento telefon</h3>
      <div class="row wrap" style="margin-top:8px">${hasP && ad ? '<button class="btn sm ghost" data-act="shopLeave" data-k="p">Odebrat soukromou sekci</button>' : ''}<button class="btn sm ghost" data-act="shopLeave" data-k="">Odpojit od nákupního seznamu</button></div>
      <div class="acts"><button class="btn" data-act="dlgClose">Hotovo</button></div>`, null, 'Nastavení nákupu');
  }
  function dlgGo() {
    const ss = storesOf();
    if (!ss.length) { goStart(''); toast('Ostatní dostanou upozornění, že jdeš nakupovat.'); return; }
    openDlg(`<h2>Kam jdeš nakupovat?</h2><p class="small mut" style="margin-top:6px">Ostatním přijde upozornění a seznam ti ukáže, co se tam kupuje.</p>
      <div class="shopgos">${ss.map(x => { const w = decl(x.id); return `<button class="btn" data-g="${esc(x.id)}">${ic('cart')} ${esc(w.to ? cap(w.to) : x.n)}</button>`; }).join('')}<button class="btn ghost" data-g="">Jinam – ukázat všechno</button></div>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button></div>`, d => {
      $$('[data-g]', d).forEach(b => { b.onclick = () => { closeDlg(); goStart(b.dataset.g); renderTab(); toast('Ostatní dostanou upozornění, že jdeš nakupovat.'); }; });
    }, 'Kam jdeš nakupovat');
  }
  function dlgJoin() {
    openDlg(`<h2>Připojit nákupní seznam</h2><p>Vložte odkaz, který vám poslal druhý rodič (začíná adresou aplikace a obsahuje „nakup=“).</p>
      <input class="inp" id="sjL" autocomplete="off" spellcheck="false" placeholder="https://…#nakup=…" style="margin-top:12px">
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="sjG">Připojit</button></div>`, d => {
      const go = async () => {
        const m = $('#sjL', d).value.match(/nakup=([0-9A-Za-z.-]+)/), b = $('#sjG', d);
        if (!m) { toast('V odkazu chybí „nakup=“ – zkopírujte ho celý.'); return; }
        b.disabled = true; b.textContent = 'Připojuji…';
        try { const [a, c] = m[1].split('.').map(famNorm); const r = await join(a, c && c.length >= 16 ? c : ''); closeDlg(); toast(r.p ? 'Připojeno – i se soukromou sekcí.' : 'Připojeno k nákupnímu seznamu.'); open(); }
        catch (e) { toast(e.message || 'Připojení se nepovedlo.'); b.disabled = false; b.textContent = 'Připojit'; }
      };
      $('#sjG', d).onclick = go; $('#sjL', d).addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    }, 'Připojit nákupní seznam');
  }
  function shareText() {
    const ks = keys().filter(k => k === 's'), lines = [], cs = curStore();
    for (const k of ks) for (const [c, name] of CATS) {
      const its = openItems(k).filter(it => (CAT[it.c] ? it.c : 'jin') === c && inStore(it, cs)); if (!its.length) continue;
      lines.push(name + ':'); for (const it of its) lines.push(`• ${it.n}${it.q ? ' – ' + showQ(it.q) : ''}${it.note ? ' (' + it.note + ')' : ''}`);
    }
    return lines.length ? `Nákup${cs ? ' – ' + storeName(cs) : ''}:\n` + lines.join('\n') : '';
  }

  /* ---------- akce ---------- */
  function open() {
    if (!joined()) return;
    if (!CUR()) { V.after = 'shop'; render(); return; }
    if ($('#dlg').firstChild) closeDlg();
    V.lang = 'hub'; V.tab = 'shop'; render(); window.scrollTo(0, 0);
  }
  function submit() {
    const inp = $('#shopIn'), v = (inp ? inp.value : V.shopQ || '').trim(), k = V.shopL || 's';
    if (!v || !L(k)) return;
    const r = addItem(k, v); if (!r) return;
    V.shopQ = ''; if (inp) inp.value = '';
    if (r.dup) toast(`${r.it.n} už na seznamu je.`); else if (r.upd) toast(`${r.it.n}: množství je teď ${r.it.q}.`);
    const sg = $('#shopSug'); if (sg) sg.innerHTML = sugHTML(k);
    if (!r.dup && !r.upd) askQ(k, r.it.id);
    flashRow(r.it.id);
  }
  const acts = {
    shopOpen: () => open(),
    shopSeg(el) { V.shopL = el.dataset.k === 'p' ? 'p' : 's'; renderTab(); },
    shopTog(el) { toggle(V.shopL || 's', el.dataset.id); },
    shopEdit(el) { dlgEdit(V.shopL || 's', el.dataset.id); },
    shopAddS(el) {
      const k = V.shopL || 's', typed = parseQty(V.shopQ || ''), r = addItem(k, el.dataset.n, { q: typed.q });
      const inp = $('#shopIn'), had = !!(V.shopQ || '').trim();
      V.shopQ = ''; if (inp) inp.value = '';
      const sg = $('#shopSug'); if (sg) sg.innerHTML = sugHTML(k);
      if (r && r.dup) toast(`${r.it.n} už na seznamu je.`); else if (r) { askQ(k, r.it.id); flashRow(r.it.id); }
      if (had && inp) inp.focus();
    },
    shopClear() { const n = clearDone(V.shopL || 's'); if (n) toast(`Smazáno ${items(n)} z košíku.`); },
    shopGo: () => dlgGo(),
    shopFav(el) { favTap(V.shopL || 's', el.dataset.f); },
    shopFavs: () => dlgFavs(V.shopL || 's'),
    shopPic(el) { dlgPic(V.shopL || 's', el.dataset.id, !!el.dataset.cam); },
    shopCam() { const i = $('#shopIn'); dlgShot(V.shopL || 's', (i ? i.value : V.shopQ || '').trim()); },
    shopPlace() { dlgPlace(); },
    shopStep(el) { const k = V.shopL || 's', it = D(k).items[el.dataset.id], q = live(it) ? stepQ(it.q, +el.dataset.d, unitOf(k, it)) : null; if (q != null) setQ(k, it.id, q); },
    shopQty(el) { dlgQty(V.shopL || 's', el.dataset.id); },
    shopQkN(el) { const o = V.shopQk; if (o) { setQ(o.k, o.id, el.dataset.q); flashRow(o.id); } },
    shopQkU(el) { if (V.shopQk) { V.shopQk.u = el.dataset.u; refresh(); } },
    shopQkX() { V.shopQk = null; refresh(); },
    shopWhere(el) { st.store = el.dataset.s || ''; persist(); refresh(); },
    shopStoreAdd() { const i = $('#ssNew'); if (!i || !i.value.trim()) { if (i) i.focus(); return; } storeAdd(i.value); const b = $('#shopStores'); if (b) b.innerHTML = storesHTML(); },
    shopStoreDel(el) { const n = storeName(el.dataset.s); storeDel(el.dataset.s); const b = $('#shopStores'); if (b) b.innerHTML = storesHTML(); if (n) toast(`${n} je odebraný. Věci pro něj teď patří „kdekoli“.`); },
    shopDone() { const r = goEnd(); toast(r.left ? `Hotovo. Nekoupeno: ${items(r.left)} – zůstává na seznamu.` : 'Hotovo, všechno koupeno.'); },
    async shopShare() {
      const t = shareText(); if (!t) { toast('Seznam je prázdný.'); return; }
      if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      toast((await copyText(t)) ? 'Seznam je zkopírovaný jako text.' : 'Kopírování nejde.');
    },
    shopSet: () => dlgSet(),
    shopWatch: () => dlgWatch(),
    shopInv(el) { dlgInv(el.dataset.w); },
    shopTipNo() { delete st.tip; persist(); refresh(); },
    shopJoinDlg: () => dlgJoin(),
    async shopNew(el) {
      el.disabled = true; el.textContent = 'Zakládám…';
      try { await create('s'); if (adult()) { try { await create('p'); } catch (e) { /* soukromou sekci jde založit i později */ } } toast('Nákupní seznam je založený.'); open(); }
      catch (e) { toast(e.message || 'Nepovedlo se.'); renderTab(); }
    },
    async shopNewP(el) {
      el.disabled = true; el.textContent = 'Zakládám…';
      try { await create('p'); V.shopL = 'p'; toast('Soukromá sekce je založená. Pošlete odkaz druhému rodiči.'); renderTab(); dlgInv('p'); }
      catch (e) { toast(e.message || 'Nepovedlo se.'); renderTab(); }
    },
    shopLeave(el) {
      const k = el.dataset.k;
      confirmDlg(k === 'p' ? 'Odebrat soukromou sekci?' : 'Odpojit nákupní seznam?', k === 'p' ? 'Soukromá sekce zmizí jen z tohoto telefonu. Druhému rodiči zůstane a můžete se k ní znovu připojit jeho odkazem.' : 'Seznam zmizí jen z tohoto telefonu. Ostatním zůstane a znovu se připojíte odkazem.', k === 'p' ? 'Odebrat' : 'Odpojit', async () => {
        if (!k && L('s')) lsSet('jx1:shopoff', L('s').code);
        await leave(k || ''); if (k === 'p') V.shopL = 's';
        toast(k === 'p' ? 'Soukromá sekce je z tohoto telefonu pryč.' : 'Telefon je od nákupního seznamu odpojený.');
        if (!joined()) { V.tab = 'family'; render(); } else renderTab();
      }, 'Nechat', true);
    },
    async shopNotif(el) {
      const v = el.dataset.v, a = $('#snA'), g = $('#snG');
      const add = a ? a.checked : st.notif.add, go = g ? g.checked : st.notif.go;
      el.disabled = true;
      try {
        if (v === 'off' || (v === 'save' && !add && !go)) { await notifOff(); toast('Upozornění na nákup jsou vypnutá.'); }
        else if (v === 'test') { const reg = await navigator.serviceWorker.ready; await reg.showNotification('🛒 Nové v nákupu', { body: `${me().name}: mléko, rohlíky a máslo`, icon: 'icons/icon-192.png', tag: 'jx-shop-test', data: { url: './?nakup' } }); }
        else { if (!add && !go) { toast('Vyberte aspoň jedno upozornění.'); el.disabled = false; return; } await notifSet(add, go); toast(v === 'on' ? 'Upozornění na nákup jsou zapnutá.' : 'Uloženo.'); }
      } catch (e) { toast(e.message || 'Nepovedlo se.'); }
      el.disabled = false;
      const box = $('#shopNot'); if (box) box.innerHTML = notifHTML();
    }
  };

  /* ---------- odkazy a start ---------- */
  async function fromLink(raw, fam) {
    const [a, b] = String(raw || '').split('.').map(famNorm);
    if (!a || a.length < 16) { toast('Odkaz na nákupní seznam je neúplný.'); return; }
    if (!Sync.ready) { toast('Nákupní seznam tady není dostupný.'); return; }
    if (navigator.onLine === false) { toast('Pro připojení k nákupu je potřeba internet. Otevřete odkaz znovu, až bude signál.'); return; }
    /* nový telefon bez profilů se rovnou připojí i k rodině, aby měl profily */
    if (fam && fam.length >= 16 && fam !== Sync.code && !profilesList().length) { try { await Sync.join(fam); afterJoin(); } catch (e) { /* nákup funguje i bez rodiny */ } }
    const bb = b && b.length >= 16 ? b : '';
    if (L('s') && L('s').code === a && (!bb || (L('p') && L('p').code === bb))) { open(); return; }
    const go = async () => {
      try { const r = await join(a, bb); toast(r.p ? 'Připojeno k nákupnímu seznamu i k soukromé sekci.' : 'Připojeno k nákupnímu seznamu.'); if (CUR()) open(); else { V.after = 'shop'; render(); } }
      catch (e) { toast(e.message || 'Připojení se nepovedlo.'); }
    };
    const n = L('s') && L('s').code !== a ? openItems('s').length : 0;
    if (n) confirmDlg('Přepnout nákupní seznam?', `Tenhle telefon už má jiný nákupní seznam (${items(n)}). Položky z něj se přenesou do seznamu z odkazu.`, 'Přepnout', go);
    else go();
  }
  function mounted() {
    if (V.tab !== 'shop') { V.shopHi = null; V.shopQk = null; V.shopX = null; V.shopFo = null; }
    else { const x = V.shopX || {}; for (const c in x) { const el = $('.' + c); if (el && x[c]) el.scrollLeft = x[c]; } wake(); flyPlan(); } /* po překreslení celé obrazovky vrátit pásy, kde byly */
    updBadge();
  }
  function init() {
    document.addEventListener('scroll', e => { const t = e.target, c = t && t.classList && ['shopfavs', 'shopwhere'].find(x => t.classList.contains(x)); if (c) (V.shopX = V.shopX || {})[c] = t.scrollLeft; }, { capture: true, passive: true });
    document.addEventListener('input', e => { if (e.target && e.target.id === 'shopIn') { V.shopQ = e.target.value; const sg = $('#shopSug'); if (sg) sg.innerHTML = sugHTML(V.shopL || 's'); } });
    document.addEventListener('submit', e => { if (e.target && e.target.id === 'shopForm') { e.preventDefault(); submit(); } });
    document.addEventListener('change', e => { const t = e.target; if (t && t.dataset && t.dataset.store) storeRen(t.dataset.store, t.value); });
    document.addEventListener('keydown', e => { const t = e.target; if (e.key === 'Enter' && t && t.id === 'ssNew') { e.preventDefault(); acts.shopStoreAdd(); } });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { flushAll(); RT.stop(); V.shopHi = null; wake(); }
      else if (joined()) { RT.start(); syncAll(); flushGo(); refresh(); }
    });
    addEventListener('pagehide', () => flushAll());
    addEventListener('online', () => { if (!joined()) return; RT.restart(); syncAll(); flushGo(); setTimeout(flushAll, 2500); setTimeout(picPush, 1500); });
    addEventListener('offline', () => status());
    addEventListener('storage', e => { if (e.key === LS) { st = load(); refresh(); } });
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}; if (d.jx === 'open' && /nakup/.test(d.url || '')) open(); });
    /* když telefon chvíli neviděl server (kapsa, obchod), dorovná se */
    setInterval(() => {
      if (!joined() || document.visibilityState !== 'visible') return;
      if (V.tab === 'shop' || !RT.on) syncAll();
    }, 30000);
    picInit(); setTimeout(() => picSweep(), 25000);
    setTimeout(() => { if (joined() && !L('s').err && favAuto('s').length) changedLocal('s'); }, 6000);
    if (joined()) {
      RT.start(); syncAll(); setTimeout(picPush, 4000);
      setTimeout(() => { flushGo(); for (const k of KS) { const p = st.pend[k]; if (p && p.n && p.n.length && now() - (p.at || 0) > NEWS_WAIT) flush(k); else if (p && p.n && p.n.length) { tm['n' + k] = setTimeout(() => flush(k), NEWS_WAIT); } } }, 3000);
    }
  }
  return {
    init, view, cardHTML, hubHTML, homeInfo, acts, open, fromLink, mounted, badge,
    get joined() { return joined(); },
    codes: withP => (joined() ? L('s').code + (withP && L('p') ? '.' + L('p').code : '') : ''),
    wantsPush: () => !!(st.notif.on && joined()),
    _: { parseQty, normQ, setQ, stepQ, unitOf, favAuto, favBand, favTap, favDel, guessCat, merge, norm, st: () => st, run, RT, flush, keys, sugHTML, addItem, toggle, goStart, goEnd, link, join, own, leave, CATS, storesOf, storeAdd, decl, curStore, emojiOf, favList, favSave, PICS, picPush, picSet, picDel, picSweep, picNeed, move, remove, edit, kupiFind, kupiSlug, watchList, watchSet, remSet, remOn, flyPlan, notifSet, notifOff, notifState: () => Object.assign({}, st.notif),
      items: k => (L(k) ? Object.values(D(k).items).filter(live) : []) }
  };
})();
