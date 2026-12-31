/* Rodinný expres – Domácí práce: co kam patří, jak to vyprat a usušit.
   Programy a náplně jsou z návodů k pračce Samsung WW90M6 / WW80M6 a k sušičkám LG řady RC8, třídění a skvrny jsou obecné rady.
   RADA spočítá z druhu, barvy, látky a visačky, na kterou hromádku věc patří a co s ní. Ve všem má přednost visačka. */
'use strict';
const DomData = (() => {
  const { bank, fixed } = QUIZ;
  /* ---------- pračka Samsung: název česky, na panelu, nejvíc kg (0 = plný buben) ---------- */
  const PRAC = {
    bavlna: { n: 'Bavlna', en: 'COTTON', kg: 0, na: 'Trička, spodní prádlo, ručníky, povlečení, košile.', p: 'Čas i máchání si pračka upraví podle množství.' },
    ebavlna: { n: 'e Bavlna', en: 'e COTTON', kg: 0, na: 'Totéž co Bavlna, jen úsporně.', p: 'Pere déle a voda může být chladnější, než je nastaveno.' },
    synt: { n: 'Syntetika', en: 'SYNTHETICS', kg: 4, na: 'Halenky a košile z polyesteru nebo polyamidu.', p: 'Buben jen do poloviny, pak se to méně mačká.' },
    jemne: { n: 'Jemné prádlo', en: 'DELICATES', kg: 2, na: 'Viskóza, krajka, směsi, podprsenky v síťce.', p: 'Nejlíp s tekutým prostředkem.' },
    vlna: { n: 'Vlna', en: 'WOOL', kg: 2, na: 'Jen vlna, která má na visačce praní v pračce.', p: 'Buben se jen pohupuje. Tekutý prostředek na vlnu, prášek na ní nechá skvrny.' },
    outdoor: { n: 'Outdoor', en: 'OUTDOOR CARE', kg: 2, na: 'Sportovní, lyžařské a strečové oblečení, mikrovlákno.', p: 'Bez aviváže.' },
    bedding: { n: 'Lůžkoviny', en: 'BEDDING', kg: 2, na: 'Přehozy, deky, povlaky na peřiny.', p: 'Vždycky jen jeden druh. Nejvýš 800 otáček.' },
    hygiena: { n: 'Hygiena s párou', en: 'HYGIENE STEAM', kg: 4, na: 'Bavlna a len, co se nosí na kůži. Hodí se při nemoci a alergii.', p: 'Nastav 60 °C nebo víc.' },
    super: { n: 'Super rychlý', en: 'SUPER SPEED', kg: 5, na: 'Běžné prádlo, když spěcháš.', p: 'Hotovo asi za 39 minut.' },
    eko: { n: 'Super eko', en: 'SUPER ECO WASH', kg: 4, na: 'Běžně špinavé prádlo ve studenější vodě.', p: 'Šetří proud.' },
    rychly: { n: 'Rychlých 15 minut', en: "15' QUICK WASH", kg: 2, na: 'Pár kousků, které jsou jen propocené.', p: 'Prostředku nejvýš 20 ml. Víc už nevymáchá.' },
    machani: { n: 'Máchání a ždímání', en: 'RINSE+SPIN', kg: 0, na: 'Věci vyprané v ruce, nebo když zůstal prášek.', p: '' },
    zdimani: { n: 'Vypustit a ždímat', en: 'DRAIN/SPIN', kg: 0, na: 'Když je prádlo po praní moc mokré.', p: '' },
    buben: { n: 'Čištění bubnu', en: 'ECO DRUM CLEAN+', kg: -1, na: 'Prázdná pračka. Žádné prádlo ani prostředek.', p: 'Po každých 40 praních. Pračka si o to sama řekne.' }
  };
  /* ---------- sušička LG ---------- */
  const SUS = {
    bavlna: { n: 'Bavlna', en: 'Cotton', kg: 8, st: 1, na: 'Povlečení, spodní prádlo, ponožky, pevná trička.' },
    smisene: { n: 'Smíšené prádlo', en: 'Mix', kg: 4, st: 1, na: 'Trička, mikiny, tepláky. Všechno, co jde sušit dohromady.' },
    synt: { n: 'Syntetika', en: 'Easy Care', kg: 3.5, st: 1, na: 'Košile, halenky, polyester a polyamid.' },
    rucniky: { n: 'Ručníky', en: 'Towel', kg: 4.5, na: 'Ručníky, osušky, župany.' },
    pokryvky: { n: 'Pokrývky', en: 'Duvet', kg: 2.5, na: 'Deky, přikrývky, velké kusy.' },
    alergie: { n: 'Pro alergiky', en: 'Allergy Care', kg: 4.5, na: 'Bavlna, povlečení, dětské věci. Pomáhá proti roztočům.' },
    sport: { n: 'Sportovní oblečení', en: 'Sports Wear', kg: 2, na: 'Dresy a tréninkové věci z polyesteru.' },
    jemne: { n: 'Jemné prádlo', en: 'Delicate', kg: 1.5, na: 'Věci citlivé na teplo, když je visačka do sušičky pustí.' },
    vlna: { n: 'Vlna', en: 'Wool', kg: 1, na: 'Vlna, která to má na visačce povolené.', p: 'Nemusí být úplně suchá. Sušení neopakuj, srovnej svetr do tvaru a dosuš naležato.' },
    rychly: { n: 'Rychlý 30', en: 'Quick 30', kg: 1, na: 'Dva tři malé lehké kousky.' },
    teply: { n: 'Teplý vzduch', en: 'Warm Air', kg: 1, na: 'Málo prádla do 1 kg nebo dosušení.' },
    studeny: { n: 'Studený vzduch', en: 'Cool Air', kg: 0, na: 'Provětrání bez tepla.' },
    susak: { n: 'Sušení na sušáku', en: 'Rack Dry', kg: 0, na: 'Kousky položené na mřížce, buben s nimi neháže.' }
  };
  const STUP = { skrin: ['Skříň', 'Suché, rovnou do skříně.'], zehl: ['Žehlení', 'Trochu vlhké, dobře se žehlí.'], extra: ['Extra', 'Na tlusté věci.'] };
  /* ---------- čím prát ---------- */
  const GEL = { bile: ['Prášek nebo tablety na bílé', '#dfe9f3'], barevne: ['Gel na barevné prádlo', '#f0a04b'], tmave: ['Gel na tmavé a černé', '#3c4150'], jemne: ['Tekutý prostředek na jemné', '#d9b8dc'], vlna: ['Tekutý prostředek na vlnu a hedvábí', '#c9b79a'], sport: ['Tekutý prostředek na sport nebo na barevné', '#58b2a6'] };

  /* ---------- hromádky ---------- */
  const KOSE = {
    bile: { n: 'Bílé', hex: '#f4f6f9', tx: '#20303f', sk: 'barva', pr: 'bavlna', t: 40, gel: 'bile', sus: ['bavlna', 'skrin'], co: 'Bílá trička, košile, spodní prádlo, ponožky.', ne: 'Nic barevného. Stačí jedna červená ponožka a všechno je růžové.', proc: 'Bílá chytí každou barvu, která se ve vodě uvolní.', kus: ['triko', 'spodni', 'ponozky', 'kosile'], b: '#f7f8fa' },
    svetle: { n: 'Světlé', hex: '#e6d5bd', tx: '#40331f', sk: 'barva', pr: 'bavlna', t: 40, gel: 'barevne', sus: ['smisene', 'skrin'], co: 'Béžová, světle šedá, pastelové barvy.', ne: 'Červenou, džíny a černou.', proc: 'Světlé barvy s tmavými zašednou.', kus: ['triko', 'kalhoty', 'dlouhe', 'kratasy'], b: '#e3cfae' },
    barevne: { n: 'Barevné', hex: '#cb4a41', tx: '#fff', sk: 'barva', pr: 'bavlna', t: 30, gel: 'barevne', sus: ['smisene', 'skrin'], co: 'Červená, žlutá, zelená, modrá, vzorované.', ne: 'Bílé a úplně nové kusy.', proc: 'Na 30 °C barvy drží. Čím teplejší voda, tím víc pouštějí.', kus: ['triko', 'mikina', 'saty', 'ponozky'], b: '#ee7a4c' },
    tmave: { n: 'Tmavé', hex: '#343a49', tx: '#fff', sk: 'barva', pr: 'bavlna', t: 30, gel: 'tmave', sus: ['smisene', 'skrin'], co: 'Černá, tmavě modrá, tmavě šedá, hnědá, džíny.', ne: 'Ručníky a cokoliv, z čeho lezou chlupy.', proc: 'Tmavé věci pouštějí barvu a je na nich vidět každý chlup.', kus: ['dziny', 'mikina', 'triko', 'ponozky'], b: '#343a49' },
    rucniky: { n: 'Ručníky a utěrky', hex: '#5aa7b8', tx: '#0c2a33', sk: 'druh', pr: 'bavlna', t: 60, gel: 'barevne', avne: 'S aviváží by míň sály vodu.', sus: ['rucniky'], co: 'Ručníky, osušky, župany, utěrky, žínky.', ne: 'Trička a tmavé věci. Chytí se na ně chlupy.', proc: 'Zůstávají dlouho vlhké, proto se perou na 60 °C.', kus: ['rucnik', 'uterka'], b: '#5aa7b8' },
    povleceni: { n: 'Povlečení', hex: '#93b1e0', tx: '#14284a', sk: 'druh', pr: 'bavlna', t: 60, gel: 'barevne', ot: 800, sus: ['bavlna', 'skrin'], co: 'Povlaky, prostěradla, polštáře.', ne: 'Malé kousky. Zalezou do povlaku a nevyperou se.', proc: 'Na 60 °C zmizí pot, mastnota i roztoči.', kus: ['povleceni'], b: '#93b1e0' },
    jemne: { n: 'Jemné', hex: '#d7b3df', tx: '#3a1d45', sk: 'druh', pr: 'jemne', t: 30, gel: 'jemne', avne: '', sus: null, kam: 'Na šňůru nebo na ramínko', co: 'Podprsenky, krajka, viskóza, hedvábí, plavky.', ne: 'Džíny a věci se zipem. Roztrhají krajku.', proc: 'Tenká látka potřebuje málo vody, málo tření a skoro žádné ždímání.', kus: ['podprsenka', 'plavky', 'puncochy', 'saty'], b: '#cfa3d9' },
    vlna: { n: 'Vlna', hex: '#c7a97c', tx: '#33240e', sk: 'druh', pr: 'vlna', t: 30, gel: 'vlna', avne: 'Vlna ji nepotřebuje.', sus: null, kam: 'Naležato na ručník', co: 'Vlněné svetry, čepice, šály, merino, kašmír.', ne: 'Všechno ostatní.', proc: 'V horké vodě a při ždímání vlna zplstnatí a svetr se srazí. Už to nejde vrátit.', kus: ['svetr', 'cepice'], b: '#c7a97c' },
    sport: { n: 'Sport a outdoor', hex: '#277f69', tx: '#fff', sk: 'druh', pr: 'outdoor', t: 30, gel: 'sport', avne: 'Ucpe látku a ta přestane odvádět pot.', sus: ['sport'], opat: 1, kam: 'Na šňůru, schne rychle', co: 'Dresy, legíny, funkční trička, bundy, softshell.', ne: 'Ručníky a bavlnu.', proc: 'Funkční látka má malinké póry. Aviváž a prášek je ucpou.', kus: ['sport', 'bunda'], b: '#4bbd9c' },
    zvlast: { n: 'Zvlášť', hex: '#b9bec8', tx: '#22262e', sk: 'druh', pr: null, t: 0, gel: null, sus: null, kam: 'Podle visačky', co: 'Saka, kabáty, kůže, boty.', ne: '', proc: 'Tohle pračka snadno zničí.', kus: ['sako', 'boty'], b: '#8f97a5' }
  };

  /* ---------- druhy věcí: kg, látka, kam (když nerozhoduje barva), co udělat předem ---------- */
  const TYPY = {
    triko: { n: 'Tričko', kg: .2, mat: 'bavlna', a: ['Potisk obrať naruby.'], sp: 'Bavlna se může trochu srazit. Oblíbené tričko dej radši na šňůru.' },
    dlouhe: { n: 'Dlouhý rukáv', kg: .25, mat: 'bavlna', a: ['Potisk obrať naruby.'], sp: 'Bavlna se může trochu srazit.' },
    kosile: { n: 'Košile, halenka', kg: .25, mat: 'bavlna', a: ['Rozepni knoflíky a narovnej límec.'], sus: ['synt', 'zehl'], sp: 'Hned po konci ji pověs na ramínko, pak skoro nemusíš žehlit.' },
    mikina: { n: 'Mikina', kg: .6, mat: 'bavlna', a: ['Zavři zip, svaž šňůrky a obrať ji naruby.'] },
    svetr: { n: 'Svetr', kg: .5, mat: '', ptej: ['vlna', 'akryl', 'bavlna', 'visk'], q: 'Svetr může být z vlny i z akrylu a pere se úplně jinak. Mrkni na visačku.', a: ['Obrať ho naruby.'] },
    dziny: { n: 'Džíny', kg: .7, mat: 'bavlna', bar: 'tmava', a: ['Vyprázdni kapsy, zavři zip a obrať je naruby.', 'Nové vyper poprvé samotné, pouštějí modrou.'], susne: 'V sušičce se srazí a strečové časem povolí.', kam: 'Na šňůru za pas' },
    kalhoty: { n: 'Kalhoty, tepláky', kg: .5, mat: 'bavlna', a: ['Vyprázdni kapsy a zavři zip.'] },
    kratasy: { n: 'Kraťasy', kg: .3, mat: 'bavlna', a: ['Vyprázdni kapsy a zavři zip.'] },
    saty: { n: 'Šaty, sukně', kg: .35, mat: '', ptej: ['visk', 'bavlna', 'synt', 'hedv', 'len'], q: 'Šaty a sukně bývají z viskózy, bavlny i polyesteru. Mrkni na visačku.', a: ['Obrať je naruby.'] },
    bunda: { n: 'Bunda', kg: 1, mat: 'synt', kos: 'sport', a: ['Vyprázdni kapsy, zavři zipy i suché zipy.', 'Kožíšek z kapuce sundej.'], susne: 'Teplo může poškodit nepromokavou vrstvu. Do sušičky jen když to visačka dovolí.', kam: 'Na ramínko' },
    sako: { n: 'Sako, kabát', kg: 1.2, mat: 'vlna', kos: 'zvlast', rada: 'Do čistírny. Doma ho stačí vyvětrat a vykartáčovat.' },
    sport: { n: 'Dres, legíny', kg: .2, mat: 'synt', kos: 'sport', a: ['Obrať to naruby. Pot je zevnitř.', 'Propocené nenechávej v tašce do druhého dne.'] },
    spodni: { n: 'Spodní prádlo', kg: .07, mat: 'bavlna', a: [], sus: ['bavlna', 'skrin'], horke: 1 },
    podprsenka: { n: 'Podprsenka', kg: .08, mat: 'krajka', kos: 'jemne', a: ['Zapni háčky a dej ji do síťky. Kostice trhá ostatní prádlo.'], susne: 'Teplo zničí pružnost a kostici.', kam: 'Na šňůru' },
    ponozky: { n: 'Ponožky', kg: .06, mat: 'bavlna', a: ['Rozbal je z klubíčka.', 'Malé dej do síťky, jinak se chytí u dvířek.'], sus: ['bavlna', 'skrin'], horke: 1 },
    puncochy: { n: 'Silonky', kg: .03, mat: 'synt', kos: 'jemne', a: ['Vždycky do síťky.'], susne: 'Teplo je roztaví nebo zkroutí.', kam: 'Na šňůru' },
    plavky: { n: 'Plavky', kg: .1, mat: 'synt', kos: 'jemne', a: ['Hned po koupání je vymáchej ve studené vodě. Chlór ničí pružnost.'], susne: 'Pružná látka by v teple povolila.', kam: 'Na šňůru do stínu' },
    pyzamo: { n: 'Pyžamo', kg: .4, mat: 'bavlna', a: [] },
    rucnik: { n: 'Ručník, osuška', kg: .5, mat: 'bavlna', kos: 'rucniky', a: ['Barevný ručník pouští nejvíc při prvních praních.'] },
    uterka: { n: 'Utěrka, hadr', kg: .08, mat: 'bavlna', kos: 'rucniky', a: ['Hadry od oleje, benzinu nebo ředidla do sušičky nikdy. Můžou chytit.'], sus: ['bavlna', 'skrin'] },
    povleceni: { n: 'Povlečení, prostěradlo', kg: .9, mat: 'bavlna', kos: 'povleceni', a: ['Zapni zip nebo knoflíky a obrať povlak naruby.'] },
    deka: { n: 'Deka, přikrývka', kg: 1.6, mat: 'synt', kos: 'povleceni', pr: 'bedding', t: 40, a: ['Zkus, jestli má v bubnu místo. Namačkaná se nevypere.'], sus: ['pokryvky'], sp: 'V půlce sušení ji vyndej a protřep.' },
    cepice: { n: 'Čepice, šála', kg: .12, mat: '', ptej: ['vlna', 'akryl', 'bavlna'], q: 'Vlněná čepice by se v obyčejném praní srazila. Mrkni na visačku.', a: ['Rukavice a čepice dej do síťky.'] },
    boty: { n: 'Tenisky', kg: .8, mat: 'synt', kos: 'zvlast', rada: 'Radši ručně kartáčkem. Do pračky jen látkové, když to výrobce dovolí: bez tkaniček, v síťce, na 30 °C a bez ždímání.', susne: 'Guma a lepidlo v teple povolí.', kam: 'Volně na vzduchu, dovnitř noviny' },
    zaclona: { n: 'Záclona, závěs', kg: .8, mat: 'synt', kos: 'jemne', a: ['Vyklepej prach a sundej žabky.'], susne: 'Zmačkala by se. Pověs ji mokrou rovnou na tyč, vyrovná se sama.', kam: 'Mokrou rovnou na tyč' }
  };
  /* ---------- látky ---------- */
  const LAT = {
    bavlna: { n: 'Bavlna', d: 'Snese hodně. Může se trochu srazit.' }, synt: { n: 'Polyester, polyamid', d: 'Schne rychle. Nemá rád horko.' }, visk: { n: 'Viskóza, modal', d: 'Mokrá je slabá. Na 30 °C a pověsit.' }, vlna: { n: 'Vlna, kašmír', d: 'Jen program Vlna a sušit naležato.' }, hedv: { n: 'Hedvábí', d: 'Na 30 °C jemně, nebo ručně.' }, len: { n: 'Len', d: 'Snese teplo, ale hodně se mačká.' }, akryl: { n: 'Akryl', d: 'Vypadá jako vlna, ale pere se na 30 °C a nesráží se.' }, krajka: { n: 'Krajka, elastan', d: 'Do síťky a na jemný program.' }, peri: { n: 'Peří', d: 'Bundy a peřiny. Zvlášť, málo ždímat.' }, kuze: { n: 'Kůže, semiš', d: 'Do pračky nikdy.' }
  };
  /* ---------- barvy: k jaké hromádce patří ---------- */
  const BARVY = [
    ['bila', 'bílá', '#f7f8fa', 'bila'], ['kremova', 'béžová', '#e6d7bd', 'svetla'], ['svseda', 'světle šedá', '#c6cad0', 'svetla'], ['ruzova', 'růžová', '#f0b7c6', 'svetla'], ['svmodra', 'světle modrá', '#a9c9e6', 'svetla'], ['svzelena', 'světle zelená', '#b9d8b0', 'svetla'], ['lila', 'světle fialová', '#cdbbe3', 'svetla'], ['svzluta', 'světle žlutá', '#f2e6a4', 'svetla'],
    ['zluta', 'žlutá', '#eec02f', 'barevna'], ['oranzova', 'oranžová', '#e98436', 'barevna'], ['cervena', 'červená', '#cb2f38', 'barevna'], ['sytruz', 'sytě růžová', '#dd4a8a', 'barevna'], ['fialova', 'fialová', '#7a4fa3', 'barevna'], ['modra', 'modrá', '#3f79c4', 'barevna'], ['tyrkys', 'tyrkysová', '#2f9fa8', 'barevna'], ['zelena', 'zelená', '#4b9a50', 'barevna'], ['khaki', 'khaki', '#8d8a5f', 'barevna'],
    ['hneda', 'hnědá', '#6e4a33', 'tmava'], ['seda', 'šedá', '#7c828c', 'tmava'], ['vinova', 'vínová', '#6d1f33', 'tmava'], ['tmzelena', 'tmavě zelená', '#1f4234', 'tmava'], ['tmmodra', 'tmavě modrá', '#24304f', 'tmava'], ['tmfialova', 'tmavě fialová', '#3b2752', 'tmava'], ['tmseda', 'tmavě šedá', '#454a54', 'tmava'], ['cerna', 'černá', '#22242a', 'tmava']
  ].map(([id, n, hex, sk]) => ({ id, n, hex, sk }));
  const SKUP = { bila: ['Bílé', '#f7f8fa', 'bile'], svetla: ['Světlé', '#e3cfae', 'svetle'], barevna: ['Barevné', '#d9483f', 'barevne'], tmava: ['Tmavé', '#343a49', 'tmave'] };

  /* ---------- výpočet rady ---------- */
  /* v: { typ, sk: bila|svetla|barevna|tmava, b: id barvy, mat, vzor, spina: ''|'pot'|'hodne', nemoc, vis: { max, setrne, ruka, nesus, sus1, nepr, nezeh, cist } } */
  function rada(v) {
    const T = TYPY[v.typ] || TYPY.triko, m = v.mat || T.mat, vis = v.vis || {}, poz = [], proc = [], r = { typ: v.typ, T, mat: m, v };
    const sk = v.sk || (T.bar || 'barevna'), sk2 = sk === 'bila' && v.vzor ? 'barevna' : sk;
    let k = SKUP[sk2][2];
    if (T.kos && !(m === 'vlna' && T.kos !== 'zvlast')) k = T.kos;
    if (m === 'vlna' && k !== 'zvlast') k = 'vlna'; else if (['hedv', 'visk', 'krajka'].includes(m) && k !== 'zvlast') k = 'jemne'; else if (m === 'peri' && k !== 'zvlast') k = 'sport';
    if (m === 'kuze' || (vis.nepr && !vis.ruka)) k = 'zvlast';
    const K = KOSE[k], vl = k === (T.kos || SKUP[sk2][2]); /* program podle druhu platí jen na jeho vlastní hromádce */
    Object.assign(r, { kos: k, K, pr: (vl && T.pr) || K.pr, t: (vl && T.t) || K.t, gel: K.gel, ot: K.ot || 0, avne: K.avne, a: (T.a || []).slice(), kg: 0 });
    /* barva a látka */
    if (K.sk === 'druh' && r.gel === 'barevne' && sk2 === 'bila') r.gel = 'bile';
    if (['bile', 'svetle', 'barevne', 'tmave'].includes(k)) {
      if (m === 'synt' || m === 'akryl') { r.pr = 'synt'; r.t = Math.min(r.t, 40); }
      if (T.horke) r.t = k === 'bile' ? 60 : 40;
      if (v.b === 'cervena' || v.b === 'vinova') poz.push('Červená pouští nejvíc ze všech barev. Nový kus vyper poprvé sám.');
      if (sk === 'bila' && v.vzor) poz.push('Bílá s barevným vzorem patří k barevným na 30 °C, ne k bílým.');
    }
    if (k === 'povleceni' && sk2 !== 'bila' && !T.t) r.t = 40;
    if (k === 'povleceni' && sk2 === 'bila' && !T.t) r.t = 60;
    if (k === 'rucniky' && sk2 === 'tmava') r.t = 40;
    if (m === 'hedv') { r.gel = 'vlna'; r.kam = 'Na ramínko do stínu'; } if (m === 'peri' && k === 'sport') { r.t = 30; poz.push('Peří per samotné a málo ždímej.'); }
    /* špína a nemoc */
    const bav = ['bavlna', 'len', ''].includes(m) || k === 'rucniky' || k === 'povleceni', kn = ['bile', 'rucniky', 'povleceni'].includes(k);
    if (v.nemoc && bav && !['jemne', 'vlna', 'sport', 'zvlast'].includes(k)) { r.pr = 'hygiena'; r.t = 60; poz.push('Při nemoci v rodině per zvlášť a po vyndání si umyj ruce. Barvy můžou na 60 °C trochu vyblednout.'); }
    else if (v.spina === 'hodne' && k !== 'zvlast') { if (bav && !['jemne', 'vlna', 'sport'].includes(k)) r.t = kn ? 60 : 40; if (['bile', 'svetle', 'barevne', 'tmave', 'rucniky'].includes(k)) { r.volba = 'Zapni Intensive.'; poz.push('Bláto nech nejdřív uschnout a vyklepej ho. Skvrny ošetři před praním.'); } else poz.push('Skvrnu namydli předem. Teplotu nezvyšuj.'); }
    else if (v.spina === 'pot' && ['bile', 'svetle', 'barevne', 'tmave'].includes(k)) { r.rychle = 1; }
    /* visačka má přednost */
    if (vis.max && r.t > vis.max) { r.t = vis.max; r.podle = 1; } if (vis.setrne && ['bavlna', 'hygiena'].includes(r.pr) && vis.setrne) r.pr = vis.setrne > 1 ? 'jemne' : 'synt';
    if (vis.ruka && k !== 'zvlast') { r.rucne = 1; r.t = Math.min(r.t || 30, 30); poz.push(k === 'vlna' ? 'Na visačce je ruka. Nejjistější je vyprat to v ruce. Program Vlna ve studené vodě je na vlastní riziko.' : 'Na visačce je ruka. Vyper to ručně ve vlažné vodě a neždímej.'); }
    if (vis.nepr && !vis.ruka) r.rada = 'Na visačce je přeškrtnutá vanička. Do pračky to nesmí, patří do čistírny.'; else if (m === 'kuze') r.rada = 'Kůže a semiš do pračky nesmí. Otři je, nebo je dej do čistírny.'; else if (T.rada) r.rada = T.rada;
    /* sušení */
    let s = r.rada && k === 'zvlast' ? null : T.susne ? null : T.sus || K.sus, ne = T.susne || '';
    if (k === 'vlna') { s = null; ne = 'V sušičce by se srazila.'; r.kam = K.kam; } else if (k === 'jemne') { s = null; ne = ne || (m === 'visk' ? 'Viskóza se v teple srazí a zkroutí.' : m === 'hedv' ? 'Hedvábí by ztratilo lesk.' : 'Jemné věci teplo ničí.'); }
    if (m === 'peri') { s = null; ne = 'Peří smí do sušičky, jen když to visačka dovolí. Pak k němu přidej pár čistých tenisáků, rozbijou chuchvalce.'; r.kam = 'Naplocho a často protřepat'; }
    if ((m === 'synt' || m === 'akryl') && s && s[0] === 'smisene') s = ['synt', 'skrin'];
    if (vis.nesus) { s = null; ne = 'Na visačce je přeškrtnutá sušička.'; }
    else if ((vis.sus || vis.sus1) && !r.rada) { if (!s) { s = k === 'vlna' ? ['vlna'] : K.sus || ['jemne']; ne = ''; } if (vis.sus1) { r.sp2 = 'Na visačce je jedna tečka, takže šetrně.'; if (s[0] === 'bavlna') s = ['smisene', 'skrin']; } }
    r.sus = s; r.susne = ne; r.kam = r.kam || T.kam || K.kam || 'Na šňůru'; r.sp = s ? T.sp || '' : ''; r.opat = !!(s && K.opat && !vis.sus1 && !vis.sus);
    r.poz = poz; r.proc = proc.concat(K.proc); r.kg = r.pr ? PRAC[r.pr].kg : 0;
    return r;
  }

  /* ---------- symboly z visačky ---------- */
  const SYM = [
    { g: 'prani', n: 'Praní', d: 'Vanička s vodou', s: { p95: ['Až 95 °C', 'Vyvářka. Jen pevná bílá bavlna.', { max: 95 }], p60: ['Do 60 °C', 'Ručníky, povlečení, bílá bavlna.', { max: 60 }], p40: ['Do 40 °C', 'Běžné prádlo.', { max: 40 }], p40j: ['Do 40 °C šetrně', 'Čárka znamená míň otáček a míň prádla.', { max: 40, setrne: 1 }], p30: ['Do 30 °C', 'Barevné a tmavé.', { max: 30 }], p30j: ['Do 30 °C šetrně', 'Čárka znamená míň otáček a míň prádla.', { max: 30, setrne: 1 }], p30v: ['Do 30 °C velmi šetrně', 'Dvě čárky. Program Jemné nebo Vlna.', { max: 30, setrne: 2 }], pruka: ['Jen v ruce', 'Vlažná voda, nemnout, neždímat.', { ruka: 1 }], pne: ['Neprat', 'Do vody nesmí. Patří do čistírny.', { nepr: 1 }] } },
    { g: 'sus', n: 'Sušení', d: 'Čtverec. S kruhem uvnitř je to sušička.', s: { s2: ['Sušička normálně', 'Dvě tečky, běžná teplota.', { sus: 2 }], s1: ['Sušička šetrně', 'Jedna tečka, nízká teplota.', { sus1: 1 }], sne: ['Do sušičky ne', 'Srazilo by se to nebo zkroutilo.', { nesus: 1 }], ssnura: ['Pověsit', 'Na šňůru nebo na ramínko.', { kam: 'Na šňůru' }], sleze: ['Naležato', 'Svetry se pověšené vytahají.', { kam: 'Naležato na ručník' }], skap: ['Pověsit mokré', 'Bez ždímání, nech to odkapat.', { kam: 'Mokré na šňůru, bez ždímání' }], sstin: ['Ve stínu', 'Šikmá čárka v rohu. Slunce by barvu vysálo.', { stin: 1 }] } },
    { g: 'bel', n: 'Bělení', d: 'Trojúhelník', s: { bano: ['Bělit můžeš', 'Jakýmkoliv bělidlem.', {}], bkys: ['Jen kyslíkové', 'Dvě čárky. Žádný chlór.', {}], bne: ['Nebělit', 'Ani odstraňovač skvrn s bělidlem.', {}] } },
    { g: 'zeh', n: 'Žehlení', d: 'Žehlička a tečky', s: { z1: ['Vlažná', 'Jedna tečka. Polyester, akryl.', {}], z2: ['Střední', 'Dvě tečky. Vlna, směsi, viskóza.', {}], z3: ['Horká', 'Tři tečky. Bavlna a len.', {}], zne: ['Nežehlit', 'Látka by se roztavila nebo zplihla.', {}] } },
    { g: 'cis', n: 'Čistírna', d: 'Kruh', s: { cp: ['Čistírna', 'Písmeno je vzkaz pro čistírnu.', { cist: 1 }], cne: ['Čistírna ne', 'Chemicky se čistit nesmí.', {}] } }
  ];
  const symInfo = id => { for (const g of SYM) if (g.s[id]) return { g: g.g, n: g.s[id][0], d: g.s[id][1], v: g.s[id][2] }; return null; };
  function visacka(ids) { const o = {}; for (const id of ids) { const x = symInfo(id); if (x) for (const [k, h] of Object.entries(x.v)) o[k] = k === 'max' && o.max ? Math.min(o.max, h) : h; } return o; }

  /* ---------- čtení složení z textu visačky (text přečte telefon) ---------- */
  const SLOV = { bavlna: 'bavlna bavlny bavlnene cotton baumwolle coton algodon algodao cotone bawelna pamut katoen bomuld bomull puuvilla pamuk bumbac organiccotton', synt: 'polyester polyesterova poliester poliestere polyestere polyamid polyamide poliamida poliammide poliamid nylon polyacryl', akryl: 'akryl acryl acrylic acrilico acrylique akrylik polyacrylic polyakryl', visk: 'viskoza viscose viskose viscosa wiskoza viszkoz rayon modal lyocell tencel cupro', vlna: 'vlna vlny wool wolle laine lana welna gyapju merino cashmere kasmir kaschmir cachemire alpaca alpaka mohair angora schurwolle', hedv: 'hedvabi hedvab silk seide soie seda jedwab selyem', len: 'linen leinen lino lneny flax', elastan: 'elastan elastane elastam elasthan elasthanne elastano spandex lycra elasztan', peri: 'peri down daunen feather federn duvet pierze', kuze: 'kuze leather leder cuir skora' };
  const bezd = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function lev(a, b, mx) { if (Math.abs(a.length - b.length) > mx) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; let mi = i; for (let j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (q[j] < mi) mi = q[j]; } if (mi > mx) return 9; p = q; } return p[b.length]; }
  const SL = Object.entries(SLOV).flatMap(([k, s]) => s.split(' ').map(w => [w, k]));
  function slovo(w) { let nej = null, nd = 9; for (const [s, k] of SL) { const mx = s.length >= 8 ? 2 : s.length >= 5 ? 1 : 0, d = w === s ? 0 : mx ? lev(w, s, mx) : 9; if (d <= mx && d < nd) { nd = d; nej = k; } } return nej; }
  function ctiText(text) {
    const t = bezd(String(text || '')).replace(/[|!]/g, 'l'), R = {}, poc = {}, vis = {}, oprav = w => (/[a-z]/.test(w) && /\d/.test(w) ? w.replace(/0/g, 'o').replace(/1/g, 'i').replace(/5/g, 's').replace(/8/g, 'b') : w);
    /* „95% bavlna“ i „bavlna 95%“ */
    const tok = t.replace(/(\d{1,3})\s*%/g, ' $1% ').split(/[^a-z0-9%]+/).filter(Boolean).map(w => (/^\d{1,3}%$/.test(w) ? { n: parseInt(w, 10) } : { w: oprav(w) })).map(x => (x.w && x.w.length > 2 ? Object.assign(x, { k: slovo(x.w) }) : x)).filter(x => x.n ? x.n <= 100 : x.k);
    const pred = tok.length && tok[0].n !== undefined; /* číslo stojí před látkou, nebo za ní */
    tok.forEach((x, i) => { if (!x.k) return; poc[x.k] = (poc[x.k] || 0) + 1; const s = tok[pred ? i - 1 : i + 1]; if (s && s.n && !R[x.k]) R[x.k] = s.n; });
    const L = Object.keys(poc).map(k => [k, R[k] || 0, poc[k]]).sort((a, b) => b[1] - a[1] || b[2] - a[2]);
    if (/(do\s*not|nicht|nepouzivat|ne\s*pas)[^.]{0,18}(tumble|trommel|trockner|susic)|nesusit\s*v|no\s*tumble|n[o0]t\s*(to\s*)?(be\s*)?tumble|not\s*dry\s*in/.test(t)) vis.nesus = 1;
    if (/hand\s*wash|handwasche|rucni\s*prani|prat\s*(v\s*)?ruc|lavage\s*a\s*la\s*main|lavar\s*a\s*mano/.test(t)) vis.ruka = 1;
    if (/dry\s*clean\s*only|nur\s*chemisch|pouze\s*chemick|jen\s*chemick/.test(t)) vis.nepr = 1;
    const te = t.match(/\b(30|40|60|95)\s*(?:°|o)?\s*c\b/); if (te) vis.max = +te[1];
    if (!L.length) return { mat: '', slozeni: [], vis, jiste: 0 };
    /* rozhoduje citlivější látka, když je jí aspoň pětina */
    const pod = k => { const x = L.find(q => q[0] === k); return x ? x[1] || (L.length === 1 ? 100 : 30) : 0; }; let mat = '';
    if (pod('kuze') >= 50) mat = 'kuze'; else if (pod('vlna') >= 20) mat = 'vlna'; else if (pod('hedv') >= 20) mat = 'hedv'; else if (pod('visk') >= 40) mat = 'visk'; else if (pod('peri') >= 50 && L[0][0] === 'peri') mat = 'peri'; else { const h = L.find(q => q[0] !== 'elastan'); mat = h ? h[0] : 'synt'; }
    return { mat, slozeni: L.map(([k, n]) => [k, n]), vis, jiste: L[0][1] ? 2 : 1, peri: !!poc.peri };
  }
  const LATN = { bavlna: 'bavlna', synt: 'polyester nebo polyamid', akryl: 'akryl', visk: 'viskóza', vlna: 'vlna', hedv: 'hedvábí', len: 'len', elastan: 'elastan', peri: 'peří', kuze: 'kůže', krajka: 'krajka' };

  /* ---------- skvrny: obecné rady ---------- */
  const SKV = [
    { id: 'krev', n: 'Krev', e: '🩸', k: ['Hned pod studenou vodu.', 'Namydli obyčejným mýdlem a jemně promni.', 'Vyper na 30 °C.'], ne: 'Horká voda. Krev se v ní srazí a zůstane tam.' },
    { id: 'mast', n: 'Olej, máslo', e: '🧈', k: ['Odsaj papírovou utěrkou.', 'Kápni prostředek na nádobí a nech ho 10 minut.', 'Vyper tak teple, jak dovolí visačka.'], ne: 'Jen voda. Mastnotu rozpije do větší skvrny.' },
    { id: 'kecup', n: 'Kečup, rajče', e: '🍅', k: ['Seškrábni to lžičkou.', 'Propláchni látku zezadu studenou vodou.', 'Namydli žlučovým mýdlem, nech 15 minut a vyper.'], ne: 'Drhnout. Zatlačíš to hlouběji.' },
    { id: 'cokolada', n: 'Čokoláda', e: '🍫', k: ['Nech ji ztuhnout a seškrábni.', 'Propláchni zezadu studenou vodou.', 'Namydli gelem na praní a vyper.'], ne: 'Hned na začátku horká voda.' },
    { id: 'trava', n: 'Tráva', e: '🌱', k: ['Potři ji žlučovým mýdlem nebo gelem na praní.', 'Nech půl hodiny působit.', 'Vyper na 40 °C, když to visačka dovolí.'], ne: 'Dát to do sušičky, dokud je zelená vidět.' },
    { id: 'blato', n: 'Bláto', e: '🥾', k: ['Nech ho úplně uschnout.', 'Vyklepej a vykartáčuj nasucho.', 'Vyper. Hodně špinavé i s předpírkou.'], ne: 'Drhnout mokré bláto.' },
    { id: 'kava', n: 'Káva, čaj', e: '☕', k: ['Propláchni studenou vodou.', 'Potři žlučovým mýdlem.', 'Bílé vyper s odstraňovačem skvrn s kyslíkem.'], ne: 'Nechat to zaschnout.' },
    { id: 'vino', n: 'Červené víno', e: '🍷', k: ['Odsaj ho ubrouskem, netři.', 'Polij studenou nebo perlivou vodou.', 'Vyper s odstraňovačem skvrn s kyslíkem.'], ne: 'Čekat do rána.' },
    { id: 'pot', n: 'Žluté od potu', e: '💦', k: ['Namoč na hodinu do vlažné vody s odstraňovačem skvrn s kyslíkem.', 'Vyper na tolik stupňů, kolik dovolí visačka.'], ne: 'Bělidlo s chlórem. Skvrna od potu po něm zežloutne ještě víc.' },
    { id: 'propiska', n: 'Propiska, fix', e: '🖊️', k: ['Podlož látku papírovou utěrkou.', 'Vatou s lihem ťukej od kraje do středu. Líh nejdřív zkus na schovaném místě.', 'Vyper.'], ne: 'Rozmazávat to sem a tam.' },
    { id: 'zvykacka', n: 'Žvýkačka, vosk', e: '🕯️', k: ['Dej to na hodinu do mrazáku.', 'Ztuhlé odloupni.', 'Zbytek vosku přežehli přes papírovou utěrku.'], ne: 'Trhat ji za tepla.' },
    { id: 'makeup', n: 'Make-up, krém', e: '💄', k: ['Kápni prostředek na nádobí.', 'Nech 10 minut a propláchni.', 'Vyper.'], ne: 'Třít suchým kapesníkem.' }
  ];
  /* do sušičky nikdy: co, proč, kresba, nebezpečné?, barva */
  const NIK = [
    ['Hadry od oleje, benzinu a ředidla', 'Můžou se v teple samy vznítit. Platí to i po vyprání, dokud je cítíš.', 'uterka', 1, '#8a8f98'], ['Guma, pěna a plast', 'Bryndáky, zástěry, předložky s gumou, polštáře s pěnou. Roztaví se a můžou hořet.', 'boty', 1, '#5aa7b8'], ['Nevyprané prádlo', 'Špína se teplem zapeče a zbytky látek na čištění můžou hořet.', 'ponozky', 1, '#b9a27c'],
    ['Vlna a kašmír', 'Srazí se na dětskou velikost. Výjimka je jen vlna s povolenou sušičkou na visačce.', 'svetr', 0, '#c7a97c'], ['Hedvábí a viskóza', 'Zkroutí se a ztratí lesk.', 'saty', 0, '#cfa3d9'], ['Podprsenky a plavky', 'Pružná látka v teple povolí a kostice může zničit buben.', 'podprsenka', 0, '#e58aa6'], ['Silonky', 'Roztečou se nebo zkroutí.', 'puncochy', 0, '#d8b08c'], ['Kůže, kožíšek, peří bez povolení', 'Kůže ztvrdne a popraská.', 'bunda', 0, '#6e4a33'], ['Záclony', 'Zmačkají se. Pověs je mokré rovnou na tyč.', 'zaclona', 0, '#e6ebf1']
  ];
  /* péče: jak často, co, jak */
  const PECE = [
    { k: 'Před každým sušením', n: 'Filtry sušičky', t: 'Jsou dva v sobě. Vytáhni oba, sundej chlupy a vrať je. Ucpané opláchni vlažnou vodou a nech úplně uschnout. S mokrým filtrem sušička nejede.' },
    { k: 'Po každém sušení', n: 'Nádobka na vodu', t: 'Vytáhni ji, vylij do umyvadla a zasuň zpátky. Když má sušička hadici do odpadu, tohle odpadá.' },
    { k: 'Po každém praní', n: 'Dvířka a guma', t: 'Dvířka i dávkovač nech pootevřené a gumu otři do sucha. Mokrá pračka začne páchnout.' },
    { k: 'Jednou za měsíc', n: 'Dávkovač', t: 'Vytáhni ho celý ven a opláchni teplou vodou. Usazuje se v něm aviváž.' },
    { k: 'Po 40 praních', n: 'Buben pračky', t: 'Prázdná pračka, program Čištění bubnu, žádný prostředek. Pračka ti o to sama řekne.' },
    { k: 'Občas', n: 'Čidlo v sušičce', t: 'Uvnitř bubnu jsou kovové plošky, které měří vlhkost. Otři je vlhkým hadříkem. Zanesené vypínají moc brzy nebo pozdě.' },
    { k: 'Párkrát do roka', n: 'Filtr pračky', t: 'Je dole za malými dvířky. Podlož ručník, vypusť zbylou vodu a filtr opláchni. Bývají v něm mince a knoflíky. Tohle ať dělá dospělý.' }
  ];
  /* nehody */
  const NEH = [
    { n: 'Bílé prádlo zrůžovělo', w: 'růžové obarvené zabarvené pustilo barvu', k: ['Nesuš ho. Dokud je mokré, jde barva většinou ven.', 'Najdi, co barvu pustilo, a vyndej to.', 'Vyper bílé hned znovu s odstraňovačem skvrn s kyslíkem, na tolik stupňů, kolik dovolí visačka.', 'Když to nestačí, v drogerii mají odbarvovač na obarvené prádlo.'], p: 'Bílé per vždycky samotné.' },
    { n: 'Svetr se srazil', w: 'sražené scvrklo malé zmenšilo vlna', k: ['Napusť vlažnou vodu a přidej trochu kondicionéru na vlasy.', 'Nech svetr půl hodiny namočený.', 'Vymačkej ho v ručníku a opatrně natáhni do tvaru.', 'Suš ho naležato. Úplně jako dřív nebude, ale o kousek povolí.'], p: 'Program Vlna a nikdy sušička.' },
    { n: 'Na tmavém jsou bílé šmouhy', w: 'fleky mapy prášek zbytky', k: ['Je to prostředek, který se nevymáchal.', 'Pusť Máchání a ždímání bez prostředku.'], p: 'Nalij míň, dej gel místo prášku a buben nepřeplňuj.' },
    { n: 'Vyprané prádlo páchne', w: 'smrdí zápach zatuchlé zatuchlina pračka smrdí', k: ['Vyper ho znovu a hned vyndej.', 'Pusť s prázdnou pračkou Čištění bubnu.', 'Otři gumu u dvířek a opláchni dávkovač.'], p: 'Dvířka nech pootevřená a mokré prádlo nenechávej ležet v bubnu.' },
    { n: 'Prádlo je po praní moc mokré', s: 'p', w: 'neždímá nevyždímané kape', k: ['Velký kus se nejspíš stočil na jednu stranu a pračka ždímala pomalu.', 'Rozlož to v bubnu, nebo přidej pár menších kusů.', 'Pusť Vypustit a ždímat.'], p: 'K jedné dece přidej něco stejného druhu, ať se buben vyváží.' },
    { n: 'Sušička suší věčně', s: 's', w: 'dlouho pomalu nesuší nedosuší hodiny', k: ['Vyčisti oba filtry.', 'Vylij nádobku na vodu.', 'Uber prádlo.', 'Otři čidlo vlhkosti uvnitř bubnu.'], p: 'Prádlo předem vyždímej na víc otáček. Čím je sušší z pračky, tím kratší sušení.' },
    { n: 'Ze sušičky je všechno zmačkané', s: 's', w: 'pomačkané mačká krabaté žehlit', k: ['Dej ho tam míň a každý kus předtím protřepej.', 'Vyndej ho hned, jak sušička skončí.', 'Co budeš žehlit, suš na stupeň Žehlení.'], p: '' },
    { n: 'V pračce se rozpadl kapesník', w: 'papír papírový žmolky', k: ['Nech prádlo uschnout. Ze suchého jdou chlupy líp.', 'Každý kus vyklepej venku.', 'Zbytek sebere sušička na Studený vzduch. Pak vyčisti filtry.'], p: 'Kapsy prohlédni ještě před praním.' },
    { n: 'Černé zešedlo', w: 'vybledlo vyprané šedé tmavé', k: ['Úplně zpátky to nejde. Pomůže barva na textil z drogerie.', 'Dál ho per naruby na 30 °C s gelem na černé.'], p: 'Suš ho ve stínu, slunce barvu vysaje.' },
    { n: 'Ze sušičky teče voda', s: 's', w: 'louže podlaha uniká vytekla kape mokro pod sušičkou', k: ['Podívej se, jestli ve dvířkách není skřípnuté prádlo.', 'Zkontroluj, že dobře drží hadičky u nádržky na vodu a u odtoku.', 'Teče dál? Vytáhni sušičku ze zásuvky a zavolej servis LG.'], p: '' },
    { n: 'Něco zůstalo ze sušičky mokré', s: 's', w: 'místy vlhké nedosušené nevyschlo deka přikrývka', k: ['Vyčisti filtry.', 'Mokré kusy dosuš na Teplý vzduch.', 'Suší se deka? V půlce ji vyndej, rozbal a vrať. Uvnitř klubka nevyschne.'], p: 'Buben nedávej ani přecpaný, ani skoro prázdný. Čidlo pak špatně pozná, kdy je sucho.' },
    { n: 'Prádlo ze sušičky kope', s: 's', w: 'statická elektřina jiskří lepí se prská', k: ['Je to statická elektřina. Prádlo se sušilo moc dlouho.', 'Příště suš kratší dobu, hlavně syntetiku.', 'Pomůže i trocha aviváže při praní.'], p: '' },
    { n: 'Na prádle jsou chlupy', w: 'chuchvalce žmolky prach cupanina psí', k: ['Vyčisti oba filtry sušičky. U chlupatých věcí klidně i v půlce sušení.', 'Ručníky per a suš zvlášť. Pouštějí nejvíc.', 'Uber prádlo, ať má v bubnu místo.'], p: 'Kapsy prohlédni ještě před praním.' }
  ];

  /* ---------- otázky ---------- */
  const cv = t => (t === 'mc' ? 'Vyber správnou odpověď.' : 'Pravda, nebo ne?'), mc = (t, x) => bank(t, cv('mc'), x, { sh: true }), tf = (t, x) => fixed(t, cv('tf'), ['ano', 'ne'], x);
  const T1 = mc('dqt', `
Proč se bílé pere zvlášť? | chytí barvu, kterou pustí ostatní/je těžší než barevné/víc se mačká/musí se prát studené | chytí barvu, kterou pustí ostatní | Barva se ve vodě uvolní a bílá látka ji nasaje.
Máš úplně nové červené tričko. Jak ho vypereš poprvé? | samotné/s bílými/s ručníky/s vlnou | samotné | Nová červená pouští ze všech barev nejvíc.
Kam patří černé ponožky? | k tmavým/k bílým/k ručníkům/k povlečení | k tmavým | Na světlém by nechaly šedý nádech.
Proč nedávat ručníky k černému tričku? | lezou z nich chlupy/ručníky pouštějí černou/tričko by je namočilo/ručníky se srazí | lezou z nich chlupy | Na černé je každý chlup vidět.
Co patří do síťky na praní? | podprsenka a silonky/džíny/osuška/mikina | podprsenka a silonky | Kostice trhá ostatní prádlo a silonky se natrhnou samy.
Kam patří vlněný svetr? | na program Vlna/k ručníkům na 60 °C/k džínám/k bílým | na program Vlna | V horké vodě by se srazil.
Bílé tričko má velký červený obrázek. Kam patří? | k barevným na 30 °C/k bílým na 60 °C/k ručníkům/k vlně | k barevným na 30 °C | Obrázek může pustit barvu a horká voda mu nesvědčí.
Prádla je málo. Co můžeš prát spolu? | světlé s barevnými na 30 °C/bílé s tmavými/vlnu s džínami/ručníky s krajkou | světlé s barevnými na 30 °C | Bílé, vlnu a jemné per vždycky zvlášť.`);
  const F1 = tf('dqt', `
Dres a legíny se perou bez aviváže. | ano | Aviváž ucpe póry a látka přestane odvádět pot.
Nové oblečení pouští nejvíc barvy při prvních praních. | ano | Proto se džíny a červené poprvé perou samotné.
Ručníky klidně můžou k jemnému prádlu. | ne | Jsou těžké a hrubé, krajku by zničily.`);
  const T2 = mc('dqp', `
Do které přihrádky patří prostředek na praní? | II/I/s květinou/je to jedno | II | Jednička je na předpírku a květina na aviváž.
Jak plný může být buben s bavlnou? | nahoru se vejde ruka/do poloviny/úplně napěchovaný/do třetiny | nahoru se vejde ruka | Prádlo se musí mít kde obracet.
Kolik vlněných věcí dáš do pračky najednou? | třetinu bubnu, do 2 kg/plný buben/polovinu bubnu, do 4 kg/jen jeden svetr | třetinu bubnu, do 2 kg | Ve větším množství by se vlna třela a plstnatěla.
Na kolik stupňů se perou ručníky? | 60 °C/20 °C/30 °C/95 °C | 60 °C | Zůstávají dlouho vlhké, tak ať se vyperou pořádně.
Proč před praním zavřít zip? | zuby škrábou buben a trhají prádlo/aby se nerozbil/aby se rychleji vypral/jinak pračka nejede | zuby škrábou buben a trhají prádlo | Zavřený zip nikomu neublíží.
Co udělá moc prostředku? | nevymáchá se a zůstanou šmouhy/prádlo je čistší/pračka pere rychleji/barvy víc září | nevymáchá se a zůstanou šmouhy | Kolik nalít, je napsané na obalu.
Co je na vaší pračce SUPER SPEED? | praní asi za 39 minut, do 5 kg/ždímání bez praní/čištění bubnu/praní vlny | praní asi za 39 minut, do 5 kg | Na běžně nošené věci, když spěcháš.
Proč se tmavé věci perou naruby? | barva a potisk se míň odřou/lépe se vyždímají/vejde se jich víc/kratší program | barva a potisk se míň odřou | Tře se rub, ne to, co je vidět.
Pračka hlásí 4C. Co to znamená? | neteče do ní voda/má moc pěny/je doprané/dvířka nejsou zavřená | neteče do ní voda | Podívej se na kohoutek a na hadici.
Pračka hlásí 5C a stojí v ní voda. Co prohlédneš? | odtokovou hadici a filtr/dávkovač/žárovku v bubnu/visačku na tričku | odtokovou hadici a filtr | Voda se nemůže dostat ven.
Pračka hlásí UB a neždímá. Co pomůže? | rozložit prádlo v bubnu/přidat prostředek/zavřít kohoutek/dát víc stupňů | rozložit prádlo v bubnu | Prádlo se stočilo na jednu stranu.
Co je program BEDDING? | lůžkoviny, do 2 kg a jeden druh/bílé košile/boty/rychlé praní | lůžkoviny, do 2 kg a jeden druh | Návod k pračce doporučuje nejvýš 800 otáček.`);
  const F2 = tf('dqp', `
Na vlnu je lepší tekutý prostředek než prášek. | ano | Prášek na ní může nechat skvrny.
Vyprané prádlo může v bubnu počkat do druhého dne. | ne | V zavřeném vlhku začne páchnout.
Po 40 praních se má pustit čištění prázdného bubnu. | ano | Bez prádla a bez prostředku. Pračka si o to řekne.`);
  const T3 = mc('dqs', `
Kdy se čistí filtry v sušičce? | před každým sušením/jednou za rok/když se rozbije/nikdy | před každým sušením | Ucpané filtry prodlouží sušení a žerou proud.
Kolik má vaše sušička filtrů na chlupy? | dva, jeden v druhém/jeden/čtyři/žádný | dva, jeden v druhém | Vytahují se oba.
Co do sušičky nesmí, protože by mohlo hořet? | hadr od oleje nebo benzinu/osuška/bavlněné tričko/ponožky | hadr od oleje nebo benzinu | Zbytky oleje se v teple můžou samy vznítit.
Prádlo půjde rovnou do skříně. Jaký stupeň nastavíš? | Skříň/Žehlení/Studený vzduch/Extra | Skříň | Žehlení nechá prádlo trochu vlhké.
Proč nesušit vlněný svetr? | srazí se/je moc těžký/ucpe filtry/vybledne | srazí se | A zpátky už to skoro nejde.
Máš jen dvě trička, ani ne kilo. Co nastavíš? | Teplý vzduch/Bavlna/Pokrývky/Vlna | Teplý vzduch | Čidlo tak málo prádla nepozná.
Na sušičce svítí kapka. Co uděláš? | vyliju nádržku na vodu/zavřu kohoutek/přidám prádlo/otevřu okno | vyliju nádržku na vodu | Vylévá se po každém sušení.
Sušička hlásí dE. Co je špatně? | nejsou dovřená dvířka/je moc horká/chybí prostředek/nic, je hotovo | nejsou dovřená dvířka | Zavři je, až cvaknou, a zmáčkni Start.
Kolik ručníků se vejde do programu Ručníky? | 4,5 kg/8 kg/1 kg/12 kg | 4,5 kg | To je asi devět ručníků.
Co uděláš hned, jak sušička skončí? | prádlo vyndám a složím/nechám ho do večera/pustím ji znovu/zavřu dvířka | prádlo vyndám a složím | Když zchladne na hromadě, zmačká se.`);
  const F3 = tf('dqs', `
S mokrým filtrem sušička normálně jede. | ne | Voda síťku ucpe. Po opláchnutí musí úplně uschnout.
Dobře vyždímané prádlo se suší kratší dobu. | ano | Pračka vyždímá vodu levněji než sušička.
Když sušičku vypneš uprostřed, nech prádlo uvnitř na hromadě. | ne | Horké prádlo hned rozlož, v hromadě se může přehřát.`);
  const T4 = mc('dqv', `
Co znamená vanička s číslem 40? | prát nejvýš na 40 °C/prát 40 minut/dát 40 ml prostředku/ždímat na 40 % | prát nejvýš na 40 °C | Chladněji můžeš vždycky, tepleji ne.
Co znamená přeškrtnutý kruh ve čtverci? | nesušit v sušičce/nežehlit/neprat/nebělit | nesušit v sušičce | Čtverec je sušení a kruh uvnitř je buben.
Co znamená trojúhelník? | bělení/žehlení/sušení/ruční praní | bělení | Přeškrtnutý znamená, že bělidlo nesmí.
Co znamená kruh s písmenem P? | patří do čistírny/prát bez prášku/polyester/sušit pověšené | patří do čistírny | Písmeno je vzkaz pro čistírnu, čím to může čistit.
Co znamená čárka pod vaničkou? | šetrněji, míň otáček/prát dvakrát/prát jen v ruce/nejvyšší teplota | šetrněji, míň otáček | Dvě čárky znamenají ještě šetrněji.
Co znamená ruka ve vaničce? | prát jen v ruce/neprat/dát do síťky/prát na 60 °C | prát jen v ruce | Vlažná voda a žádné ždímání.
Co znamenají tři tečky v žehličce? | horká žehlička/tři minuty/nežehlit/jen přes hadřík | horká žehlička | Jedna tečka je vlažná, tři horká. Tu snese bavlna a len.
Co znamená vodorovná čára ve čtverci? | sušit naležato/sušit v sušičce/pověsit na šňůru/nesušit | sušit naležato | Hlavně svetry. Pověšené se vytahají.`);
  const F4 = tf('dqv', `
Přeškrtnutý symbol znamená, že se to nesmí. | ano | Platí to u všech symbolů.
Jedna tečka v sušičce znamená víc tepla než dvě. | ne | Jedna tečka je šetrná, dvě běžná teplota.
Když si visačka a tabulka odporují, platí visačka. | ano | Výrobce ví nejlíp, co látka vydrží.`);
  const T5 = mc('dqk', `
Jakou vodou se pouští krev? | studenou/horkou/vroucí/žádnou | studenou | V horké se krev srazí a zůstane tam.
Co vezmeš na mastnou skvrnu? | prostředek na nádobí/ocet/cukr/studenou vodu | prostředek na nádobí | Umí rozpustit tuk z talíře i z trička.
Na kalhotách je mokré bláto. Co s ním? | nechat uschnout a vyklepat/hned drhnout/dát do sušičky/polít horkou vodou | nechat uschnout a vyklepat | Mokré bys zatřel do látky.
S čím se nesmí míchat Savo? | s octem/se studenou vodou/s mýdlem na ruce/s ničím, je to jedno | s octem | Vznikne jedovatý plyn. Nemíchej ho ani s jinými čističi.
Proč nesmí skvrna do sušičky? | teplo ji zapeče napořád/ucpe filtr/obarví buben/sušička se vypne | teplo ji zapeče napořád | Nejdřív skvrna, až potom sušička.
Proč nechat dvířka pračky pootevřená? | aby uvnitř vyschlo a nepáchlo/aby se nerozbily/šetří to vodu/jinak nejde zapnout | aby uvnitř vyschlo a nepáchlo | V zavřené mokré pračce se daří plísni.
Na mikině je žvýkačka. Co zabere? | mrazák a odloupnout/horká žehlička/ocet/vytrhnout hned | mrazák a odloupnout | Ztuhlá se nelepí a jde sloupnout.
Bílé prádlo zrůžovělo. Co uděláš? | hned ho vyperu znovu/usuším ho/nechám ho uležet/vyžehlím ho | hned ho vyperu znovu | Dokud je mokré, barva většinou pustí.`);
  const F5 = tf('dqk', `
Skvrna se má pořádně vydrhnout. | ne | Drhnutím ji zatlačíš hlouběji. Jen přikládej ubrousek.
Čerstvá skvrna jde ven snáz než zaschlá. | ano | Proto je nejlepší udělat to hned.
Bělidlo s chlórem je dobré na žluté fleky od potu. | ne | Fleky po něm ještě víc zežloutnou.`);
  const TOP = {
    dqt: { t: 'Třídění', d: 'Co s čím a co nikdy', items: [...T1, ...F1], h: 'Bílé zvlášť, červené poprvé samotné.', rules: ['Bílé per vždycky samotné.', 'Tmavé a barevné na 30 °C, ručníky na 60 °C.', 'Podle druhu zvlášť: ručníky, povlečení, jemné, vlna, sport.', 'Podprsenky, silonky a malé ponožky do síťky.'] },
    dqp: { t: 'Praní', d: 'Buben, přihrádky, programy', items: [...T2, ...F2], h: 'II je praní, I předpírka, květina aviváž.', rules: ['Prostředek do II, aviváž do květiny.', 'Bavlna skoro plný buben, syntetika půlka, jemné a vlna třetina.', 'Kapsy prázdné, zipy zavřené, potisk naruby.', 'Po praní hned vyndat a dvířka nechat pootevřená.'] },
    dqs: { t: 'Sušení', d: 'Filtry, stupně a zákazy', items: [...T3, ...F3], h: 'Filtry před každým sušením.', rules: ['Oba filtry vyčistit před každým sušením.', 'Nikdy vlna, hedvábí, guma a věci od oleje.', 'Skříň je suché, Žehlení trochu vlhké, Extra na tlusté.', 'Hned po konci vyndat, složit a vylít nádobku.'] },
    dqv: { t: 'Visačka', d: 'Vanička, čtverec, trojúhelník', items: [...T4, ...F4], h: 'Přeškrtnuté znamená nedělej.', rules: ['Vanička je praní, trojúhelník bělení, čtverec sušení, žehlička žehlení, kruh čistírna.', 'Tečky jsou teplo: jedna málo, tři hodně.', 'Čárka pod symbolem znamená šetrněji.', 'Visačka má vždycky přednost.'] },
    dqk: { t: 'Skvrny a péče', d: 'Krev, mastnota, zápach', items: [...T5, ...F5], h: 'Hned, netřít a krev jen studenou.', rules: ['Skvrnu řeš hned a netři ji.', 'Krev studenou vodou, mastnotu prostředkem na nádobí.', 'Do sušičky až bez skvrny.', 'Savo nikdy s octem.'] }
  };
  const CHS = [{ t: 'Než to zapneš', d: 'Třídění a visačka', topics: ['dqt', 'dqv'] }, { t: 'Stroje', d: 'Praní a sušení', topics: ['dqp', 'dqs'] }, { t: 'Nehody', d: 'Skvrny a péče', topics: ['dqk'] }];
  const KEYS = { dqt: ['třídit', 'barevné', 'bílé', 'hromádk'], dqp: ['pračk', 'praní', 'aviváž', 'prášek'], dqs: ['sušičk', 'sušení', 'filtr'], dqv: ['visačk', 'symbol', 'žehl'], dqk: ['skvrn', 'krev', 'bělidl'] };
  const OT = Object.values(TOP).flatMap(t => t.items);

  return { PRAC, SUS, STUP, GEL, KOSE, TYPY, LAT, LATN, BARVY, SKUP, rada, SYM, symInfo, visacka, ctiText, SKV, NIK, PECE, NEH, TOP, CHS, KEYS, all: () => OT };
})();
