/* Rodinný expres – poznávačka ptáků (přírodopis 7. ročník).
   Fotky: Wikipedie / Wikimedia Commons (stáhnou se jednou a pak fungují offline, autor je u každé fotky),
   nebo vlastní obrázek (třeba vyfocený z učebnice). Učení kartičkami, výběr ze 4, psaní jmen jako ve škole
   a zkouška nanečisto se známkou. Seznam ptáků je společný pro celou rodinu, výsledky má každý svoje. */
'use strict';
const Pz = (() => {
  /* sada | id | jméno | řád | poznávací znaky | (název článku na Wikipedii, když se liší)
     V = velcí ptáci (nepěvci – výchozí seznam), v = další nepěvci, P = pěvci */
  const RAW = `
V|kane|káně lesní|dravci|Hnědá, zespodu světlejší a různě skvrnitá, široká křídla. Krouží nad poli, ráda sedí na sloupcích u silnic. Nejhojnější dravec.
V|postolka|poštolka obecná|dravci (sokolovití)|Rezavě hnědý hřbet s tmavými skvrnkami, dlouhý ocas. Třepotá se ve vzduchu na jednom místě a vyhlíží myši. Sameček má šedou hlavu a ocas.
V|jestrab|jestřáb lesní|dravci|Velký, šedohnědý hřbet, světlá hruď s jemným příčným vlnkováním, bílý proužek nad okem a oranžové oko.
V|krahujec|krahujec obecný|dravci|Menší než jestřáb, dlouhý ocas a tenké žluté nohy. Sameček má rezavé tváře a rezavě pruhovanou hruď. Loví drobné ptáky.
V|sokol|sokol stěhovavý|dravci (sokolovití)|Břidlicově šedý hřbet, tmavá hlava s výrazným černým „vousem“ pod okem, světlá pruhovaná hruď. Nejrychlejší pták.
V|orelm|orel mořský|dravci|Náš největší dravec. Hnědý, dospělý má bílý klínovitý ocas a velký žlutý zobák. Žije u rybníků a řek.
V|motak|moták pochop|dravci|Létá nízko nad rákosím, křídla drží do tvaru V. Sameček je hnědý se šedými křídly s černými konci, samice tmavě hnědá se světlou hlavou.
V|pustik|puštík obecný|sovy|Kulatá hlava bez pérových oušek, velké tmavé oči, hnědé nebo šedé peří. Nejhojnější sova, v noci volá „hú-hú-húúú“.
V|sovap|sova pálená|sovy|Bílý srdčitý obličej a tmavé oči, zespodu bílá, svrchu zlatavě rezavá. Hnízdí ve věžích, stodolách a na půdách.
V|vyr|výr velký|sovy|Největší sova. Velká pérová „ouška“, oranžové oči, hnědé skvrnité peří.
V|kalous|kalous ušatý|sovy|Dlouhá vztyčená pérová ouška a oranžové oči, štíhlejší a menší než výr. V zimě sedává v hejnech na stromech i ve městech.
V|kachna|kachna divoká|vrubozobí|Kačer má lesklou zelenou hlavu, bílý obojek a hnědou hruď, kachna je hnědě skvrnitá. Na křídle modré zrcátko. Předek kachny domácí.
V|labut|labuť velká|vrubozobí|Celá bílá, oranžový zobák s černým hrbolem u kořene. Plave s krkem prohnutým do písmene S.
V|husa|husa velká|vrubozobí|Šedohnědá, oranžový až růžový zobák a růžové nohy. Předek husy domácí.
V|capb|čáp bílý|brodiví|Bílý s černými letkami, dlouhý červený zobák a červené nohy. Hnízdí na komínech a sloupech, klape zobákem.
V|capc|čáp černý|brodiví|Černý s kovovým leskem a bílým břichem, červený zobák a nohy. Žije skrytě v lesích u potoků.
V|volavka|volavka popelavá|brodiví|Šedá, bílý krk, černý pruh od oka do týla a černá chocholka, žlutý zobák jako dýka. V letu stahuje krk do písmene S.
V|bazant|bažant obecný|hrabaví|Kohout má měděně hnědé peří, zelenomodrou hlavu, červené laloky kolem oka a dlouhý ocas. Slepice je hnědá a nenápadná.
V|koroptev|koroptev polní|hrabaví|Šedavá, rezavě oranžová hlava a na břiše tmavá skvrna ve tvaru podkovy. Žije v hejnkách na polích.
V|tetrev|tetřev hlušec|hrabaví|Největší hrabavý pták našich lesů. Kohout je tmavý se zelenou hrudí, červenou „růží“ nad okem a vějířovitým ocasem. Vzácný.
V|lyska|lyska černá|krátkokřídlí|Celá černá, bílý zobák a bílý štítek na čele. Plave na rybnících, na prstech má laloky.
V|racek|racek chechtavý|dlouhokřídlí|Šedá křídla s černými konci, červený zobák a nohy. V létě čokoládově hnědá hlava, v zimě bílá s tmavou skvrnkou za okem.
V|cejka|čejka chocholatá|dlouhokřídlí|Černobílá se zelenavým leskem na hřbetě, na hlavě dlouhá tenká chocholka. Volá „kvíí-vit“.
V|kormoran|kormorán velký|veslonozí|Černý s leskem, dlouhý krk a zobák zakončený háčkem, u kořene zobáku žlutá kůže a bílé tváře. Suší si roztažená křídla.
V|potapka|potápka roháč|potápky|Na hlavě dvě černé „růžky“ a rezavohnědý límec, bílá tvář a krk. Výborně se potápí.
V|hrivnac|holub hřivnáč|měkkozobí|Náš největší holub. Šedý, bílá skvrna na krku a bílý pruh na křídle (je vidět v letu).
V|hrdlicka|hrdlička zahradní|měkkozobí|Béžově šedá, na krku černý půlobojek. Volá „ku-kúú-ku“.
V|kukacka|kukačka obecná|kukačky|Šedá s příčně pruhovaným bříškem a dlouhým ocasem, trochu jako krahujec. Sameček volá „ku-kuk“. Klade vejce do cizích hnízd.
V|strakapoud|strakapoud velký|šplhavci|Černobílý, velké bílé skvrny na ramenou a červené podocasí. Sameček má červenou skvrnu v týle.
V|datel|datel černý|šplhavci|Celý černý, velký jako vrána, s červenou čepičkou (sameček na celém temeni, samice jen v týle). Tesá velké oválné dutiny.
V|zluna|žluna zelená|šplhavci|Zelená, červené temeno a černá maska kolem oka, žlutozelený kostřec. Často sbírá mravence na zemi.
V|lednacek|ledňáček říční|srostloprstí|Zářivě modrozelený hřbet, oranžové bříško, krátký ocas a dlouhý rovný zobák. Střemhlav loví ryby.
v|orels|orel skalní|dravci|Velký tmavohnědý orel se zlatavou šíjí a mohutným hákovitým zobákem. U nás jen vzácně, žije v horách.
v|lunak|luňák červený|dravci|Rezavý s hluboce vykrojeným (vidličitým) ocasem a světlou hlavou. Plachtí nad poli.
v|sycek|sýček obecný|sovy|Malá sova s plochou hlavou, žlutýma očima a bílými skvrnkami. Často sedí i ve dne.
v|jerab|jeřáb popelavý|krátkokřídlí|Velký šedý pták s dlouhýma nohama a krkem, černobílá hlava s červenou skvrnou na temeni. Létá s nataženým krkem.
v|holubd|holub domácí|měkkozobí|Šedomodrý, na krku zeleně a fialově lesklé peří, na křídle dva černé pruhy, červené nohy. Pochází z holuba skalního, žije hlavně ve městech.
v|rorys|rorýs obecný|svišťouni|Tmavě hnědý, dlouhá úzká srpovitá křídla a krátký vykrojený ocas. Celý den létá a ječivě volá „srííí“.
P|konadra|sýkora koňadra|pěvci|Černá hlava s bílými tvářemi, žluté bříško s černým pruhem uprostřed. Nejhojnější sýkora.
P|modrinka|sýkora modřinka|pěvci|Modrá čepička a křídla, bílé tváře s černým proužkem přes oko, žluté bříško. Menší než koňadra.
P|vrabec|vrabec domácí|pěvci|Sameček má šedé temeno, kaštanové boky hlavy a černou bradu, samička je šedohnědá. Žije u lidí.
P|kos|kos černý|pěvci|Sameček je celý černý se žlutooranžovým zobákem a kroužkem kolem oka, samička tmavě hnědá. Zpívá z komínů a antén.
P|drozd|drozd zpěvný|pěvci|Hnědý hřbet, světlá hruď s tmavými kapkovitými skvrnami. Rozbíjí ulity šneků o kámen.
P|penkava|pěnkava obecná|pěvci|Sameček má modrošedou hlavu a rezavě růžovou hruď, na křídlech dva bílé pruhy. Samička je hnědošedá s bílými pruhy.
P|stehlik|stehlík obecný|pěvci|Červený obličej, černobílá hlava a žlutý pruh na černém křídle. Rád jí semena bodláků.
P|zvonek|zvonek zelený|pěvci|Olivově zelený se žlutými okraji křídel a ocasu, silný světlý zobák.
P|cervenka|červenka obecná|pěvci|Oranžovočervená hruď a obličej, hnědý hřbet, kulaté tělo.
P|rehek|rehek domácí|pěvci|Sameček je šedočerný s rezavým ocasem a bílou skvrnou na křídle, ocasem pořád třese. Hnízdí na budovách.
P|rehekz|rehek zahradní|pěvci|Sameček má černé hrdlo a obličej, bílé čelo, šedý hřbet a oranžově rezavou hruď, rezavým ocasem pořád třese. Žije v sadech a zahradách, hnízdí v dutinách a budkách.
P|vlastovka|vlaštovka obecná|pěvci|Modročerný hřbet, rezavě červené hrdlo a čelo, dlouhý hluboce vykrojený ocas. Hnízdí ve stájích.
P|jiricka|jiřička obecná|pěvci|Modročerný hřbet, celá bílá zespodu a bílý kostřec, krátký vykrojený ocas. Hnízdo z bláta pod okapy.
P|skrivan|skřivan polní|pěvci|Hnědě čárkovaný, na hlavě malá chocholka. Zpívá vysoko ve vzduchu nad poli.
P|konipas|konipas bílý|pěvci|Šedý hřbet, černobílá hlava a hruď, dlouhý ocas, kterým pořád pohupuje. Běhá po zemi u vody.
P|brhlik|brhlík lesní|pěvci|Modrošedý hřbet, černý proužek přes oko, oranžové bříško. Jako jediný leze po kmeni i hlavou dolů.
P|strizlik|střízlík obecný|pěvci|Drobný hnědý ptáček se vztyčeným ocáskem. Na svou velikost zpívá velmi hlasitě.
P|dlask|dlask tlustozobý|pěvci|Velká hlava a mohutný kuželovitý zobák, rezavohnědý, černá brada. Rozlouskne i pecky třešní.
P|hyl|hýl obecný|pěvci|Sameček má růžovočervenou hruď, černou čepičku a šedý hřbet, samička šedohnědou hruď. V zimě chodí na krmítka.
P|spacek|špaček obecný|pěvci|Černý s kovově zeleným a fialovým leskem, na podzim a v zimě s bílými tečkami. Umí napodobovat jiné zvuky.
P|chocholous|chocholouš obecný|pěvci|Hnědě čárkovaný jako skřivan, ale s dlouhou špičatou chocholkou na hlavě. Běhá po zemi u cest, na polních cestách i na sídlištích.
P|strnad|strnad obecný|pěvci|Sameček má zářivě žlutou hlavu a bříško a rezavý kostřec. Zpívá „ci-ci-ci-ci-cíí“.
P|sojka|sojka obecná|pěvci (krkavcovití)|Růžovohnědá, na křídle modře pruhovaná skvrna, bílý kostřec. Varuje ostrým křikem, schovává žaludy.
P|straka|straka obecná|pěvci (krkavcovití)|Černobílá s dlouhým zeleně lesklým ocasem.
P|vrana|vrána obecná|pěvci (krkavcovití)|Vrána černá je celá černá, vrána šedá má šedý hřbet a břicho. Silný černý zobák.
P|kavka|kavka obecná|pěvci (krkavcovití)|Menší než vrána, černá se světle šedou šíjí a týlem a se světlým okem. Hnízdí ve věžích a komínech, často v hejnech.
P|havran|havran polní|pěvci (krkavcovití)|Černý s fialovým leskem, u kořene zobáku světlá lysá kůže. V zimě v hejnech na polích.
P|krkavec|krkavec velký|pěvci (krkavcovití)|Náš největší pěvec. Celý černý, mohutný zobák a klínovitý ocas, volá hluboce „krok“.`;
  const capF = s => (s ? s.charAt(0).toLocaleUpperCase('cs') + s.slice(1) : s);
  const B = {}, ORDER = [];
  RAW.trim().split('\n').forEach(l => {
    const [set, id, n, r, tip, w] = l.split('|').map(x => x.trim());
    B[id] = { id, set, n, r, tip, w: w || capF(n) }; ORDER.push(id);
  });
  /* ptáci z Maxovy učebnice (přírodopis 7): str. 19 pěvci našich sadů, str. 31–32 ptáci v okolí lidských sídel */
  const PRESETS = [
    { k: 'u19', t: 'Učebnice str. 19 – pěvci našich sadů', ids: ['konadra', 'modrinka', 'strnad', 'rehekz', 'stehlik', 'drozd', 'spacek', 'kos'] },
    { k: 'u31', t: 'Učebnice str. 31 – drobní ptáci u lidských sídel', ids: ['jiricka', 'vlastovka', 'vrabec', 'penkava', 'hyl', 'zvonek', 'chocholous'] },
    { k: 'u32', t: 'Učebnice str. 32 – větší ptáci u lidských sídel', ids: ['straka', 'sycek', 'sovap', 'postolka', 'hrdlicka', 'sojka', 'holubd', 'kavka'] },
    { k: 'V', t: 'Další velcí ptáci (dravci, sovy, u vody…)', ids: ORDER.filter(id => B[id].set === 'V') },
    { k: 'P', t: 'Další pěvci', ids: ORDER.filter(id => B[id].set === 'P') }
  ];
  /* výchozí seznam: ptáci z učebnice (paní učitelka může přidat další – seznam jde upravit).
     TB = kolik stránek z učebnice už seznam zná – uložený seznam si nové stránky doplní sám */
  const BOOK = PRESETS.filter(x => x.k[0] === 'u'), DEF = [].concat(...BOOK.map(x => x.ids)), TB = 3;
  const RADY = ['dravci', 'sovy', 'vrubozobí', 'brodiví', 'hrabaví', 'krátkokřídlí', 'dlouhokřídlí', 'veslonozí', 'potápky', 'měkkozobí', 'kukačky', 'šplhavci', 'srostloprstí', 'svišťouni', 'pěvci'];
  const radOf = b => (b.r || '').split(' (')[0];

  /* ---------- seznam (společný pro rodinu) a výsledky (každý svoje) ---------- */
  const SEL = 'pz-sel', stKey = pid => 'pz-st-' + pid;
  function put(o) { o.lang = 'school'; o.updatedAt = Date.now(); S.custom[o.id] = o; save(); return o; }
  function extras() {
    const r = S.custom[SEL], ex = r && Array.isArray(r.extra) ? r.extra : [];
    ex.forEach(e => { if (e && e.id && e.n && !B[e.id]) B[e.id] = { id: e.id, set: 'x', n: e.n, r: e.r || '', tip: '', w: capF(e.n) }; });
    return ex;
  }
  function list() {
    extras();
    const r = S.custom[SEL];
    if (r && Array.isArray(r.ids) && (r.tb || 0) < TB) { const add = DEF.filter(id => !r.ids.includes(id)); put(Object.assign({}, r, { ids: r.ids.concat(add), tb: TB })); }
    const r2 = S.custom[SEL], ids = r2 && Array.isArray(r2.ids) ? r2.ids : DEF;
    return ids.filter(id => B[id]);
  }
  function stats(pid) {
    const r = S.custom[stKey(pid)];
    return r && r.b ? r : { id: stKey(pid), t: 'pzst', for: pid, b: {}, tests: [] };
  }
  /* 0 nový · 1 učí se · 2 skoro · 3 umí (dvakrát po sobě správně napsané jméno) */
  const level = x => (!x || !x.l ? 0 : x.k >= 2 ? 3 : x.k >= 1 ? 2 : 1);
  function mark(pid, id, v, typed) {
    const r = stats(pid); r.b = r.b || {};
    const x = r.b[id] || (r.b[id] = { c: 0, w: 0, k: 0, l: 0 });
    if (v >= 1) { x.c++; x.k = typed ? x.k + 1 : Math.max(x.k, 1); } else if (v <= 0) { x.w++; x.k = 0; }
    x.l = Date.now(); put(r);
  }
  function sum(pid) { const ids = list(), b = stats(pid).b || {}; return { known: ids.filter(id => level(b[id]) === 3).length, total: ids.length }; }

  /* ---------- fotky: Wikipedie → mezipaměť telefonu, nebo vlastní ---------- */
  const PC = 'jx-keep-pz', WKEY = 'jx1:pzwiki', OKEY = 'jx1:pzown';
  const lsJ = k => { try { return JSON.parse(lsGet(k) || '{}') || {}; } catch (e) { return {}; } };
  const WK = lsJ(WKEY), OWN = lsJ(OKEY), URLS = {};
  const keyReq = id => new Request(location.origin + '/jx-pz/' + encodeURIComponent(id));
  let loaded = null, busy = false, prog = null, lastErr = '';
  const tried = new Set(); /* v jednom otevření zkusí každou fotku jen jednou (žádné nekonečné opakování) */
  function loadLocal() {
    if (!loaded) loaded = (async () => {
      try {
        const c = await caches.open(PC);
        for (const r of await c.keys()) { const id = decodeURIComponent(r.url.split('/').pop()), m = await c.match(r); if (m && !URLS[id]) URLS[id] = URL.createObjectURL(await m.blob()); }
      } catch (e) { /* bez mezipaměti */ }
    })();
    return loaded;
  }
  /* jen když se fotka nedala uložit (server nepovolil kopii), ukáže se přímo z Wikipedie */
  const src = id => URLS[id] || (WK[id] && WK[id].u && WK[id].x ? WK[id].u : '');
  const credit = id => (OWN[id] ? 'Vlastní obrázek' : WK[id] && WK[id].u ? `Foto: ${WK[id].a || 'autor neuveden'}${WK[id].l ? ', ' + WK[id].l : ''} · Wikimedia Commons` : '');
  const plain = h => { try { return (new DOMParser().parseFromString(String(h || ''), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim(); } catch (e) { return ''; } };
  async function api(params) {
    const u = 'https://cs.wikipedia.org/w/api.php?' + new URLSearchParams(Object.assign({ action: 'query', format: 'json', formatversion: '2', origin: '*' }, params));
    const r = await fetch(u, { credentials: 'omit' }); if (!r.ok) throw new Error('Wikipedie neodpověděla (' + r.status + ').');
    return r.json();
  }
  async function resolve(ids) {
    const need = ids.filter(id => !OWN[id] && B[id] && (!WK[id] || (!WK[id].u && Date.now() - (WK[id].t || 0) > 6 * 3600e3)));
    for (let i = 0; i < need.length; i += 40) {
      const chunk = need.slice(i, i + 40), titles = chunk.map(id => B[id].w);
      const q = (await api({ redirects: '1', prop: 'pageimages', piprop: 'thumbnail|name', pithumbsize: '640', titles: titles.join('|') })).query || {};
      const map = {}, pages = {};
      (q.normalized || []).concat(q.redirects || []).forEach(x => { map[x.from] = x.to; });
      (q.pages || []).forEach(p => { pages[p.title] = p; });
      chunk.forEach((id, k) => { let t = titles[k]; for (let z = 0; z < 3 && map[t]; z++) t = map[t]; const p = pages[t]; WK[id] = { u: p && p.thumbnail ? p.thumbnail.source : '', f: (p && p.pageimage) || '', t: Date.now() }; });
    }
    const fid = ids.filter(id => WK[id] && WK[id].f && WK[id].a == null);
    for (let i = 0; i < fid.length; i += 40) {
      const chunk = fid.slice(i, i + 40), titles = chunk.map(id => 'File:' + WK[id].f.replace(/_/g, ' '));
      const q = (await api({ prop: 'imageinfo', iiprop: 'extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName', titles: titles.join('|') })).query || {};
      const map = {}, pages = {};
      (q.normalized || []).forEach(x => { map[x.from] = x.to; });
      (q.pages || []).forEach(p => { pages[p.title] = p; });
      chunk.forEach((id, k) => {
        const p = pages[map[titles[k]] || titles[k]], m = (p && p.imageinfo && p.imageinfo[0] && p.imageinfo[0].extmetadata) || {};
        WK[id].a = plain(m.Artist && m.Artist.value).slice(0, 80); WK[id].l = plain(m.LicenseShortName && m.LicenseShortName.value).slice(0, 30);
      });
    }
    lsSet(WKEY, JSON.stringify(WK));
  }
  async function keep(id, blob) {
    try { const c = await caches.open(PC); await c.put(keyReq(id), new Response(blob, { headers: { 'Content-Type': blob.type || 'image/jpeg' } })); } catch (e) { /* plná paměť – fotka aspoň do zavření */ }
    if (URLS[id]) URL.revokeObjectURL(URLS[id]);
    URLS[id] = URL.createObjectURL(blob);
  }
  async function fetchPic(id) {
    const w = WK[id]; if (!w || !w.u) return false;
    try {
      const r = await fetch(w.u, { mode: 'cors', credentials: 'omit' }); if (!r.ok) throw new Error(String(r.status));
      const b = await r.blob(); if (!/^image\//.test(b.type)) throw new Error('není obrázek');
      await keep(id, b); delete w.x; return true;
    } catch (e) { w.x = 1; return false; }
  }
  /* stáhne chybějící fotky (4 najednou); onStep hlásí postup */
  async function ensure(ids, onStep) {
    await loadLocal();
    if (busy) return;
    const miss = ids.filter(id => !src(id) && !OWN[id] && !tried.has(id));
    if (!miss.length || navigator.onLine === false) return;
    miss.forEach(id => tried.add(id));
    busy = true; lastErr = '';
    try {
      await resolve(miss);
      const q = miss.filter(id => WK[id] && WK[id].u && !URLS[id]);
      prog = { n: 0, of: q.length };
      if (onStep) onStep();
      await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const id = q.shift(); await fetchPic(id); prog.n++; if (onStep) onStep(); } }));
      lsSet(WKEY, JSON.stringify(WK));
    } catch (e) { lastErr = e.message || 'Fotky se nepodařilo stáhnout.'; }
    finally { busy = false; prog = null; if (onStep) onStep(); }
  }
  async function shrink(file, max) {
    const bmp = await createImageBitmap(file), k = Math.min(1, max / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(bmp.width * k)); cv.height = Math.max(1, Math.round(bmp.height * k));
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); if (bmp.close) bmp.close();
    return new Promise(res => cv.toBlob(res, 'image/jpeg', 0.82));
  }
  async function ownSet(id, file) { const b = await shrink(file, 900); if (!b) throw new Error('Obrázek se nepodařilo načíst.'); await keep(id, b); OWN[id] = 1; lsSet(OKEY, JSON.stringify(OWN)); }
  async function ownDel(id) {
    delete OWN[id]; lsSet(OKEY, JSON.stringify(OWN));
    if (URLS[id]) { URL.revokeObjectURL(URLS[id]); delete URLS[id]; }
    try { await (await caches.open(PC)).delete(keyReq(id)); } catch (e) { /* nic */ }
    tried.delete(id); await ensure([id]);
  }
  const imgHTML = (id, cls) => { const s = src(id); return s ? `<img class="${cls || ''}" src="${esc(s)}" alt="Pták na fotce" decoding="async">` : `<span class="pznoimg${cls ? ' ' + cls : ''}">🐦</span>`; };

  /* ---------- kontrola napsaného jména ---------- */
  const low = s => String(s || '').toLocaleLowerCase('cs').replace(/[^a-záčďéěíňóřšťúůýž ]/g, ' ').replace(/\s+/g, ' ').trim();
  const fold = s => low(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    let p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[b.length];
  }
  /* 1 = správně, 0.5 = skoro (chybí háčky a čárky nebo malý překlep), 0 = špatně */
  function judge(ans, id) {
    const a = low(ans), n = low(B[id].n);
    if (!a) return { v: 0, why: '' };
    if (a === n) return { v: 1, why: '' };
    if (fold(a) === fold(n)) return { v: 0.5, why: 'Pozor na háčky a čárky.' };
    if (n.length > 7 && lev(fold(a), fold(n)) <= 1) return { v: 0.5, why: 'Malý překlep.' };
    const [ar, ad] = fold(a).split(' '), [nr, nd] = fold(n).split(' ');
    if (ar === nr) return { v: 0, why: `Rod je správně (${n.split(' ')[0]}), druh ne.` };
    if (ad && ad === nd) return { v: 0, why: 'Druhové jméno sedí, ale rod ne.' };
    return { v: 0, why: '' };
  }

  /* ---------- obrazovky ---------- */
  let U = null; /* běžící kolo: { m: 'learn'|'pick'|'type'|'test', ids, i, res, phase } */
  const who = () => CUR();
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const shuf = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const withPic = ids => ids.filter(id => src(id));
  /* napřed to, co ještě neumí */
  function pickIds(ids, n, pid) {
    const b = stats(pid).b || {}, w = id => { const lv = level(b[id]); return (lv === 1 ? 4 : lv === 0 ? 3 : lv === 2 ? 2 : 0.6) + Math.random() * 2; };
    return shuf(ids.slice().sort((x, y) => w(y) - w(x)).slice(0, n));
  }
  function foot(cls, html) { const f = $('#pzFoot'); if (!f) return; f.style.display = ''; f.className = 'lx-foot' + (cls ? ' ' + cls : ''); $('#pzFb').innerHTML = html || ''; }
  function row(btns) {
    $('#pzRow').innerHTML = btns.map((b, k) => `<button class="btn${b.ghost ? ' ghost' : ''}" id="pzB${k}"${b.dis ? ' disabled' : ''}>${b.t}</button>`).join('');
    btns.forEach((b, k) => { $('#pzB' + k).onclick = b.fn; });
  }
  const bar = f => { const b = $('#pzBar'); if (b) b.style.width = Math.round(100 * f) + '%'; };
  function keys(e) {
    if (!$('#pzBody') || $('#dlg').firstChild) return;
    if (e.key === 'Escape') { e.preventDefault(); quit(); return; }
    if (e.key === 'Enter') { const bs = $$('#pzRow .btn:not(.ghost)'), b = bs[bs.length - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); } return; }
    if (U && U.m === 'pick' && U.phase === 'q' && /^[1-4]$/.test(e.key)) { const b = $$('#pzBody .pzopt')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } }
  }
  function open(mode) {
    const p = who(); if (!p) return;
    overlayShell('Poznávačka ptáků', 'pz');
    if (typeof Tm !== 'undefined') Tm.enter('pr');
    $('#pzClose').onclick = quit;
    document.addEventListener('keydown', keys);
    loadLocal().then(() => { if (!mode || mode === 'home') home(); else start(mode); });
    home();
  }
  /* křížek / Zpět: z kola na přehled poznávačky, z přehledu zavřít */
  function quit() {
    if (U && U.m === 'test' && !U.done && U.i > 0) { confirmDlg('Ukončit zkoušku?', 'Rozpracovaná zkouška se neuloží.', 'Ukončit', () => home(), 'Pokračovat'); return; }
    if (U) { home(); return; }
    closeAll();
  }
  function closeAll() { U = null; document.removeEventListener('keydown', keys); if (typeof Tm !== 'undefined') Tm.leave(); closeOverlay(); afterSession(); }

  function home() {
    U = null;
    const body = $('#pzBody'); if (!body) return;
    const p = who(), ids = list(), b = stats(p.id).b || {}, s = sum(p.id), have = ids.filter(id => src(id)).length;
    bar(s.total ? s.known / s.total : 0);
    const lv = id => level(b[id]);
    const ph = prog ? `Stahuji fotky ${prog.n} z ${prog.of}…` : have >= ids.length ? `Fotky jsou v telefonu (${have}), fungují i bez internetu.` : navigator.onLine === false ? `Fotky: ${have} z ${ids.length}. Zbytek se stáhne, až bude internet.` : lastErr ? `Fotky: ${have} z ${ids.length}. ${lastErr}` : `Fotky: ${have} z ${ids.length}. Chybějící můžeš vyfotit z učebnice.`;
    const can = withPic(ids).length >= 4, missing = ids.filter(id => !src(id) && !OWN[id]);
    body.innerHTML = `<div class="mwrap pz"><div class="pzhead"><span class="pzbird" aria-hidden="true">🐦</span><div><h1>Poznávačka ptáků</h1><p class="mut">${esc(p.name)} umí <b>${s.known}</b> z ${s.total} ptáků</p></div></div>
      <p class="small mut" id="pzPh">${esc(ph)}${!prog && missing.length && missing.every(id => tried.has(id)) && navigator.onLine !== false ? ' <button class="link" id="pzRetry">Zkusit znovu</button>' : ''}</p>
      <div class="pzmodes">
        <button class="pzmode" data-m="learn"${have ? '' : ' disabled'}><span aria-hidden="true">📖</span><b>Učit se</b><small>Kartičky: fotka, pak jméno</small></button>
        <button class="pzmode" data-m="pick"${can ? '' : ' disabled'}><span aria-hidden="true">👆</span><b>Vybírat</b><small>Správné jméno ze 4</small></button>
        <button class="pzmode" data-m="type"${can ? '' : ' disabled'}><span aria-hidden="true">✍️</span><b>Psát jména</b><small>Jako v písemce</small></button>
        <button class="pzmode" data-m="test"${can ? '' : ' disabled'}><span aria-hidden="true">📝</span><b>Zkouška nanečisto</b><small>Se známkou</small></button>
      </div>
      <button class="btn ghost pzshootb" id="pzShoot">📷 Nafotit obrázky z učebnice</button>
      <div class="row pzlh"><h2 class="grow">Ptáci v poznávačce (${ids.length})</h2><button class="pill" id="pzEdit">${ic('edit')} Upravit seznam</button></div>
      <div class="pzgrid">${ids.map(id => `<button class="pztile" data-id="${esc(id)}">${imgHTML(id)}<b>${esc(B[id].n)}</b><i class="pzlv l${lv(id)}" title="${['nový', 'učí se', 'skoro', 'umí'][lv(id)]}"></i></button>`).join('')}</div>
      <p class="small mut" style="margin-top:10px">Seznam je podle učebnice (str. 19, 31 a 32). Další ptáky přidáš v Upravit seznam.</p>
      <p class="pzleg small mut"><span><i class="pzlv l0"></i> nový</span><span><i class="pzlv l1"></i> učí se</span><span><i class="pzlv l2"></i> skoro</span><span><i class="pzlv l3"></i> umí (2× po sobě správně napsané jméno)</span></p>
      <p class="small mut" style="margin-top:8px">Fotky jsou z Wikipedie (Wikimedia Commons), autor je u každé fotky. Když má paní učitelka jiné obrázky, klepni na ptáka a vyfoť si obrázek z učebnice.</p></div>`;
    $('#pzFoot').style.display = 'none';
    $$('#pzBody .pzmode').forEach(x => { x.onclick = () => start(x.dataset.m); });
    $$('#pzBody .pztile').forEach(x => { x.onclick = () => card(x.dataset.id); });
    $('#pzEdit').onclick = editList;
    $('#pzShoot').onclick = shootStart;
    const rt = $('#pzRetry'); if (rt) rt.onclick = () => { missing.forEach(id => tried.delete(id)); home(); };
    if (missing.some(id => !tried.has(id)) && navigator.onLine !== false && !busy) ensure(ids, () => {
      const ph2 = $('#pzPh'); if (!ph2 || U) return;
      if (prog) ph2.textContent = `Stahuji fotky ${prog.n} z ${prog.of}…`; else home();
    });
  }

  /* detail ptáka: velká fotka, jméno, znaky, vlastní obrázek */
  function card(id) {
    const x = B[id]; if (!x) return;
    openDlg(`<figure class="pzbig">${imgHTML(id)}</figure><p class="pzcred small mut">${esc(credit(id))}</p>
      <h2>${esc(capF(x.n))}</h2><p class="mut">Řád: ${esc(x.r || 'neuvedeno')}</p>${x.tip ? `<p style="margin-top:8px">${esc(x.tip)}</p>` : ''}
      <div class="row wrap" style="margin-top:14px"><label class="btn ghost">${ic('device')} ${OWN[id] ? 'Jiný vlastní obrázek' : 'Vlastní obrázek'}<input type="file" accept="image/*" id="pzFile" hidden></label>${OWN[id] ? '<button class="btn ghost" id="pzWiki">Fotka z Wikipedie</button>' : ''}</div>
      <p class="small mut" style="margin-top:8px">Vlastní obrázek (třeba vyfocený z učebnice) zůstane v tomhle telefonu.</p>
      <div class="acts"><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      $('#pzFile', d).onchange = async e => {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        try { await ownSet(id, f); toast('Obrázek uložený.'); closeDlg(); home(); card(id); } catch (er) { toast(er.message || 'Obrázek se nepodařilo uložit.'); }
      };
      const w = $('#pzWiki', d); if (w) w.onclick = async () => { await ownDel(id); closeDlg(); home(); };
    }, capF(x.n));
  }

  /* úprava seznamu: zaškrtnout ptáky podle paní učitelky, přidat jiného */
  function editList() {
    const ex = extras(), cur = new Set(list());
    const byR = {}; ORDER.concat(ex.map(e => e.id)).forEach(id => { const r = B[id].set === 'x' ? 'další' : radOf(B[id]); (byR[r] = byR[r] || []).push(id); });
    const groups = RADY.concat(['další']).filter(r => byR[r]);
    openDlg(`<h2>Ptáci v poznávačce</h2><p class="small mut">Zaškrtni ptáky ze seznamu od paní učitelky. Seznam je společný pro celou rodinu.</p>
      <p class="small mut" style="margin-top:10px">Přidat skupinu:</p><div class="row wrap" style="margin-top:6px;gap:6px">${PRESETS.map(x => `<button class="pill" data-ps="${x.k}">+ ${esc(x.t)}</button>`).join('')}<button class="pill" data-ps="all">Všichni</button><button class="pill" data-ps="none">Nikdo</button></div>
      <div class="pzsel">${groups.map(r => `<h3>${esc(capF(r))}</h3>${byR[r].map(id => `<label class="pzchk"><input type="checkbox" value="${esc(id)}"${cur.has(id) ? ' checked' : ''}> ${esc(B[id].n)}</label>`).join('')}`).join('')}</div>
      <h3 style="margin-top:14px">Přidat jiného ptáka</h3><div class="row" style="gap:8px"><input class="inp" id="pzAddN" maxlength="40" placeholder="třeba husa polní"><button class="btn sm" id="pzAdd">Přidat</button></div>
      <p class="small mut" style="margin-top:6px">Fotku najdu na Wikipedii podle jména, nebo si ji vyfotíš.</p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="pzSelOk">${ic('check')} Uložit</button></div>`, d => {
      const boxes = () => $$('.pzsel input', d);
      $$('[data-ps]', d).forEach(b => { b.onclick = () => { const k = b.dataset.ps, ps = PRESETS.find(x => x.k === k); boxes().forEach(c => { if (k === 'all') c.checked = true; else if (k === 'none') c.checked = false; else if (ps && ps.ids.includes(c.value)) c.checked = true; }); }; });
      $('#pzAdd', d).onclick = () => {
        const n = low($('#pzAddN', d).value); if (!n || n.length < 3) { toast('Napiš jméno ptáka.'); return; }
        const dup = Object.values(B).find(x => low(x.n) === n);
        if (dup) { const c = boxes().find(x => x.value === dup.id); if (c) c.checked = true; toast('Ten už v seznamu je – zaškrtnul jsem ho.'); return; }
        const id = 'x' + uid(), e = { id, n };
        put({ id: SEL, t: 'pzsel', ids: boxes().filter(c => c.checked).map(c => c.value).concat(id), extra: ex.concat(e), tb: TB });
        extras(); closeDlg(); editList(); toast(`Přidáno: ${n}.`);
      };
      $('#pzSelOk', d).onclick = () => {
        const ids = boxes().filter(c => c.checked).map(c => c.value);
        if (ids.length < 4) { toast('Vyber aspoň 4 ptáky.'); return; }
        put({ id: SEL, t: 'pzsel', ids, extra: extras(), tb: TB }); closeDlg(); home();
      };
    }, 'Ptáci v poznávačce');
  }

  /* ---------- kola ---------- */
  function start(m) {
    const p = who(), ids = list(), ok = withPic(ids);
    if (m !== 'learn' && ok.length < 4) { home(); toast('Na procvičování jsou potřeba fotky aspoň 4 ptáků.'); return; }
    if (m === 'test') { testSetup(ok); return; }
    const n = m === 'learn' ? ok.length : Math.min(10, ok.length);
    if (!n) { home(); return; }
    U = { m, ids: pickIds(ok, n, p.id), i: 0, res: [], pool: ok, xp: 0 };
    show();
  }
  function testSetup(ok) {
    U = { m: 'setup', done: true, ids: [] };
    const opts = [10, 20].filter(n => n < ok.length).concat([ok.length]);
    $('#pzBody').innerHTML = `<div class="mwrap pz"><h1 class="ph1">Zkouška nanečisto</h1><p>Uvidíš fotku a napíšeš jméno ptáka (rod i druh, třeba <i>káně lesní</i>). Výsledek se ukáže až na konci, se známkou.</p><p class="small mut" style="margin-top:6px">Háčky a čárky se počítají – bez nich je to za půl bodu, jako to bývá ve škole.</p>
      <p style="margin-top:16px"><b>Kolik ptáků?</b></p><div class="row wrap" style="gap:8px;margin-top:8px">${opts.map(n => `<button class="btn${n === opts[0] ? '' : ' ghost'}" data-n="${n}">${n === ok.length ? `Všichni (${n})` : n}</button>`).join('')}</div></div>`;
    $('#pzFoot').style.display = 'none';
    $$('#pzBody [data-n]').forEach(b => { b.onclick = () => { const n = +b.dataset.n; U = { m: 'test', ids: shuf(ok).slice(0, n), i: 0, res: [], pool: ok, t0: Date.now() }; show(); }; });
  }
  function photo(id) { return `<figure class="pzq">${imgHTML(id)}</figure><p class="pzcred small mut">${esc(credit(id))}</p>`; }
  function show() {
    const id = U.ids[U.i], M = { learn: 'Učit se', pick: 'Vybírat', type: 'Psát jména', test: 'Zkouška nanečisto' }[U.m];
    U.phase = 'q'; bar(U.i / U.ids.length);
    const head = `<p class="mtask">${M} · ${U.i + 1}/${U.ids.length}</p>`;
    if (U.m === 'learn') {
      $('#pzBody').innerHTML = `<div class="mwrap pz">${head}${photo(id)}<div id="pzAns" class="pzans"><p class="mut">Víš, co je to za ptáka? Řekni si to nahlas, pak se podívej.</p></div></div>`;
      foot('', ''); row([{ t: 'Ukázat jméno', fn: () => reveal() }]);
      return;
    }
    if (U.m === 'pick') {
      const pool = U.pool.length >= 4 ? U.pool : ORDER, same = shuf(pool.filter(x => x !== id && radOf(B[x]) === radOf(B[id]))).slice(0, 1);
      const o = shuf([id].concat(same, shuf(pool.filter(x => x !== id && !same.includes(x))).slice(0, 3 - same.length)));
      U.o = o;
      $('#pzBody').innerHTML = `<div class="mwrap pz">${head}${photo(id)}<p class="pzask">Který pták to je?</p><div class="opts pzopts">${o.map((x, k) => `<button type="button" class="opt pzopt" data-k="${k}"><kbd>${k + 1}</kbd><span>${esc(B[x].n)}</span></button>`).join('')}</div></div>`;
      $$('#pzBody .pzopt').forEach(b => { b.onclick = () => answerPick(+b.dataset.k); });
      foot('', ''); row([{ t: 'Nevím', ghost: true, fn: () => answerPick(-1) }]);
      return;
    }
    const prev = U.m === 'test' && U.res[U.i] ? U.res[U.i].a : '';
    $('#pzBody').innerHTML = `<div class="mwrap pz">${head}${photo(id)}<label class="pzask" for="pzIn">Napiš jméno ptáka (rod i druh)</label><input class="inp pzin" id="pzIn" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="třeba káně lesní" value="${esc(prev)}"></div>`;
    foot('', '');
    if (U.m === 'test') row([...(U.i > 0 ? [{ t: '← Předchozí', ghost: true, fn: () => { saveTyped(); U.i--; show(); } }] : []), { t: U.i + 1 < U.ids.length ? 'Další →' : 'Vyhodnotit', fn: nextTest }]);
    else row([{ t: 'Nevím', ghost: true, fn: () => answerType(true) }, { t: 'Zkontrolovat', fn: () => answerType(false) }]);
    const inp = $('#pzIn'); if (inp && matchMedia('(hover: hover)').matches) inp.focus();
  }
  const tipHTML = id => `<p class="note"><b>${esc(capF(B[id].n))}</b> · ${esc(B[id].r || '')}</p>${B[id].tip ? `<p class="small" style="margin-top:4px">${esc(B[id].tip)}</p>` : ''}`;
  function reveal() {
    const id = U.ids[U.i]; U.phase = 'fb';
    $('#pzAns').innerHTML = `<h2 class="pzname">${esc(capF(B[id].n))}</h2><p class="mut">Řád: ${esc(B[id].r || '')}</p>${B[id].tip ? `<p style="margin-top:6px">${esc(B[id].tip)}</p>` : ''}`;
    row([{ t: 'Nevěděl/a jsem', ghost: true, fn: () => { mark(who().id, id, 0); next(); } }, { t: 'Věděl/a jsem', fn: () => { mark(who().id, id, 1); U.xp += 1; next(); } }]);
  }
  function answerPick(k) {
    if (U.phase !== 'q') return;
    const id = U.ids[U.i], ok = k >= 0 && U.o[k] === id; U.phase = 'fb';
    mark(who().id, id, ok ? 1 : 0); U.res.push({ id, v: ok ? 1 : 0 });
    $$('#pzBody .pzopt').forEach((b, j) => { b.disabled = true; if (U.o[j] === id) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
    if (ok) { U.xp += 2; SFX.play('ok'); if (typeof Fun !== 'undefined') Fun.ok(); foot('ok', `<h3>${mascot('happy', 40)} ${rnd(['Správně!', 'Výborně!', 'Přesně tak!'])}</h3>${tipHTML(id)}`); }
    else { SFX.play('bad'); if (typeof Fun !== 'undefined') Fun.bad(); foot('bad', `<h3>Tohle je ${esc(B[id].n)}</h3>${tipHTML(id)}`); }
    row([{ t: U.i + 1 < U.ids.length ? 'Další →' : 'Hotovo', fn: next }]);
  }
  function answerType(giveUp) {
    if (U.phase !== 'q') return;
    const id = U.ids[U.i], val = giveUp ? '' : ($('#pzIn') || {}).value || '';
    if (!giveUp && !val.trim()) { toast('Napiš jméno, nebo klepni na Nevím.'); return; }
    const j = judge(val, id); U.phase = 'fb';
    mark(who().id, id, j.v, true); U.res.push({ id, v: j.v, a: val });
    const inp = $('#pzIn'); if (inp) { inp.disabled = true; inp.classList.add(j.v >= 1 ? 'ok' : j.v > 0 ? 'half' : 'bad'); }
    if (j.v >= 1) { U.xp += 3; SFX.play('ok'); if (typeof Fun !== 'undefined') Fun.ok(); foot('ok', `<h3>${mascot('happy', 40)} ${rnd(['Správně!', 'Výborně!', 'Paráda!'])}</h3>${tipHTML(id)}`); }
    else if (j.v > 0) { U.xp += 1; foot('hint', `<h3>Skoro! Správně je: ${esc(B[id].n)}</h3><p class="small">${esc(j.why)}</p>${tipHTML(id)}`); }
    else { SFX.play('bad'); if (typeof Fun !== 'undefined') Fun.bad(); foot('bad', `<h3>${giveUp ? 'Je to' : 'Správně je'}: ${esc(B[id].n)}</h3>${j.why ? `<p class="small">${esc(j.why)}</p>` : ''}${tipHTML(id)}`); }
    row([{ t: U.i + 1 < U.ids.length ? 'Další →' : 'Hotovo', fn: next }]);
  }
  function saveTyped() { const v = ($('#pzIn') || {}).value || ''; U.res[U.i] = { id: U.ids[U.i], a: v }; }
  function nextTest() { saveTyped(); if (U.i + 1 < U.ids.length) { U.i++; show(); } else finishTest(); }
  function next() { U.i++; if (U.i < U.ids.length) show(); else finish(); }
  function finish() {
    const p = who(), good = U.res.filter(r => r.v >= 1).length;
    if (U.xp) { addXP(p, U.xp); touch(p); }
    U.done = true; bar(1);
    const s = sum(p.id);
    $('#pzBody').innerHTML = `<div class="mwrap pz pzdone">${mascot(good >= U.res.length * 0.8 ? 'cheer' : 'happy', 84, 'hop')}<h1>${U.m === 'learn' ? 'Kartičky prošlé!' : `${good} z ${U.res.length} správně`}</h1><p class="mut">Umíš ${s.known} z ${s.total} ptáků.${U.xp ? ` Získáváš ${U.xp} XP.` : ''}</p></div>`;
    foot('', '');
    row([{ t: 'Zpět na poznávačku', ghost: true, fn: home }, { t: 'Znovu', fn: () => start(U.m) }]);
  }
  function finishTest() {
    const p = who(), res = U.ids.map((id, k) => { const a = (U.res[k] || {}).a || '', j = judge(a, id); return { id, a, v: j.v, why: j.why }; });
    res.forEach(r => mark(p.id, r.id, r.v, true));
    const pts = res.reduce((a, r) => a + r.v, 0), max = res.length, pc = Math.round(100 * pts / max);
    const grade = pc >= 90 ? 1 : pc >= 75 ? 2 : pc >= 50 ? 3 : pc >= 30 ? 4 : 5;
    const r = stats(p.id); r.tests = (r.tests || []).concat([{ at: Date.now(), pts, max, grade }]).slice(-20); put(r);
    addXP(p, Math.round(pts * 2) + (grade === 1 ? 5 : 0)); touch(p);
    U.done = true; bar(1);
    const fmt = v => (v >= 1 ? '✓' : v > 0 ? '½' : '✗');
    $('#pzBody').innerHTML = `<div class="mwrap pz"><div class="tgrade"><div class="grade g${grade}">${grade}</div><div>${mascot(grade <= 2 ? 'cheer' : grade === 3 ? 'happy' : 'oops', 84, grade <= 2 ? 'hop' : '')}</div></div>
      <h1 style="margin-top:8px">${String(pts).replace('.', ',')} z ${max} bodů</h1><p class="mut">${grade <= 2 ? 'Výborně, na poznávačku jsi připravený!' : grade === 3 ? 'Dobrý základ. Ptáky s křížkem si projdi v kartičkách.' : 'Ještě to chce trénink – začni kartičkami a vybíráním.'}</p>
      <ol class="pzres">${res.map(x => `<li class="v${x.v >= 1 ? 1 : x.v > 0 ? 5 : 0}">${imgHTML(x.id, 'sm')}<span class="grow"><b>${esc(B[x.id].n)}</b><span class="small mut">${x.a ? 'Napsal/a jsi: ' + esc(x.a) : 'Bez odpovědi'}${x.why && x.v < 1 ? ' · ' + esc(x.why) : ''}</span></span><span class="pzmk">${fmt(x.v)}</span></li>`).join('')}</ol></div>`;
    foot('', '');
    row([{ t: 'Zpět na poznávačku', ghost: true, fn: home }, { t: 'Nová zkouška', fn: () => start('test') }]);
    if (grade <= 2 && typeof confetti === 'function') confetti();
  }

  /* nafocení obrázků z učebnice: pták po ptákovi, ať poznávačka vypadá jako ve škole (zůstanou jen v telefonu) */
  function shootStart() {
    const ids = list(), first = ids.filter(id => !OWN[id]).concat(ids.filter(id => OWN[id]));
    U = { m: 'shoot', ids: first, i: 0, done: true, n: 0 };
    shoot();
  }
  function shoot() {
    const id = U.ids[U.i]; if (!id) { home(); return; }
    bar(U.i / U.ids.length);
    const pic = OWN[id] ? `<figure class="pzq">${imgHTML(id)}</figure><p class="small mut" style="text-align:center">Tenhle obrázek už je z učebnice. Můžeš ho vyfotit znovu.</p>` : src(id) ? `<figure class="pzq sm">${imgHTML(id)}</figure><p class="small mut" style="text-align:center">Teď je tu fotka z Wikipedie.</p>` : '';
    $('#pzBody').innerHTML = `<div class="mwrap pz"><p class="mtask">Obrázky z učebnice · ${U.i + 1}/${U.ids.length}</p><h1 class="pzname">${esc(capF(B[id].n))}</h1>
      <p>Najdi v učebnici obrázek tohohle ptáka a vyfoť jen jeho – přibliž si ho, ať je přes celou fotku.</p>${pic}
      <div class="row wrap pzshot"><label class="btn">📷 Vyfotit<input type="file" accept="image/*" capture="environment" hidden></label><label class="btn ghost">Z galerie<input type="file" accept="image/*" hidden></label></div></div>`;
    $$('#pzBody input[type=file]').forEach(inp => {
      inp.onchange = async e => {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        try { await ownSet(id, f); U.n++; toast(`Uloženo: ${B[id].n}.`); U.i++; shoot(); } catch (er) { toast(er.message || 'Obrázek se nepodařilo uložit.'); }
      };
    });
    foot('', '');
    row([{ t: U.i + 1 < U.ids.length ? 'Přeskočit →' : 'Přeskočit', ghost: true, fn: () => { U.i++; shoot(); } }, { t: 'Hotovo', fn: () => { if (U.n) toast(`Obrázků z učebnice: ${U.n}.`); home(); } }]);
  }

  /* karta v přírodopisu a na Učení */
  function cardHTML(p) {
    const s = sum(p.id), pc = s.total ? Math.round(100 * s.known / s.total) : 0;
    return `<div class="card pzcard"><div class="row" style="gap:12px;align-items:center"><span class="pzbird" aria-hidden="true">🐦</span><div class="grow"><h3>Poznávačka ptáků</h3><p class="small mut">Poznávání z fotek · umíš ${s.known} z ${s.total}</p><div class="mbar"><i style="width:${pc}%"></i></div></div></div>
      <div class="row wrap" style="margin-top:10px;gap:8px"><button class="btn" data-act="pzOpen">${ic('next')} Otevřít poznávačku</button><button class="btn ghost" data-act="pzOpen" data-m="test">${ic('check')} Zkouška nanečisto</button></div></div>`;
  }
  /* „téma“ v kapitole Ptáci (vypadá jako ostatní témata přírodopisu) */
  function topicHTML(p) {
    const s = sum(p.id), pc = s.total ? Math.round(100 * s.known / s.total) : 0;
    return `<div class="mtopic pztopic"><div class="grow"><b>🐦 Poznávačka ptáků</b><span class="mut small">Poznávání z fotek a obrázků z učebnice (str. 19, 31, 32)</span><div class="mbar" role="img" aria-label="Umí ${pc} %"><i style="width:${pc}%"></i></div><span class="mut small">Umíš ${s.known} z ${s.total} ptáků</span></div><div class="row wrap mt-acts"><button class="pill" data-act="pzOpen" data-m="learn">${ic('book')} Učit se</button><button class="btn sm" data-act="pzOpen">${ic('next')} Procvičit</button></div></div>`;
  }
  const acts = { pzOpen: el => open((el && el.dataset && el.dataset.m) || 'home') };
  return { open, cardHTML, topicHTML, acts, sum, list, B, _: { judge, level, stats, WK, URLS, OWN, ensure, resolve, cur: () => (U && U.ids ? U.ids[U.i] : null), mode: () => (U ? U.m : 'home') } };
})();
