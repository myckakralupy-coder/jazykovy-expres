/* Rodinný expres – Domácí práce, část Kuchyň: údaje o čtyřech strojích, vlastními slovy podle návodů.
   Trouba Siemens HB635GNS1 (návod BSH 9001042662), myčka Bosch SMV46KX01E (návody 9001517256 a 9001701265, list výrobku),
   deska Faber Galileo Smart typ 4300 (návod 991.0637.130 / 991.0642.711), robot Monsieur Cuisine smart SKMS 1200 C1 (návod HOYER).
   Časy vaření na desce v návodu nejsou, ty jsou obvyklé kuchařské hodnoty a v aplikaci je to u nich napsané.
   Stroje: t trouba, m myčka, d deska, r robot. */
'use strict';
const KuchData = (() => {
  const radky = (t, f) => t.trim().split('\n').map(r => f(r.split('|').map(x => x.trim())));

  /* ===================== TROUBA ===================== */
  /* druhy ohřevu: n název na displeji, r rozsah °C, st = místo stupňů 1 až 3, d co trouba navrhne, na = k čemu, obr = odkud jde teplo */
  const OHR = {
    '4D': { n: '4D horký vzduch', r: [30, 275], d: 160, na: 'Větrák žene teplo kolem dokola. Cukroví, chleba i koláče, klidně na dvou plechách naráz.', obr: 'v' },
    HD: { n: 'Horní/dolní ohřev', r: [30, 300], d: 160, na: 'Hřeje shora i zdola. Klasika na jeden plech: koláče, vánočka, bábovka.', obr: 'hd' },
    VE: { n: 'Horký vzduch eco', r: [30, 275], d: 160, na: 'Úsporné pečení na jednom plechu. Troubu předem nerozehříváš.', obr: 'v' },
    HE: { n: 'Horní/dolní ohřev eco', r: [30, 300], d: 160, na: 'Úsporná klasika na jednom plechu.', obr: 'hd' },
    GC: { n: 'Gril s cirkulací vzduchu', r: [30, 300], d: 190, na: 'Kuře, celá ryba a větší kus masa. Kůrka chytne ze všech stran.', obr: 'gv' },
    VG: { n: 'Velkoplošný gril', st: 3, d: 3, na: 'Žhaví nahoře po celé šířce. Steaky, klobásy, toasty.', obr: 'g' },
    MG: { n: 'Maloplošný gril', st: 3, d: 3, na: 'Žhaví nahoře jen uprostřed. Na malou porci.', obr: 'm' },
    PZ: { n: 'Stupeň pro pizzu', r: [30, 275], d: 220, na: 'Nejvíc tepla zespodu. Pizza, quiche, slaný koláč.', obr: 'dv' },
    CS: { n: 'coolStart', r: [30, 275], d: 200, na: 'Mražené dáš rovnou do studené trouby. Nic se nepředehřívá.', obr: 'hdv' },
    MO: { n: 'Mírný ohřev', r: [70, 120], d: 80, na: 'Opečené maso se pomalu dodělá a zůstane šťavnaté.', obr: 'hd' },
    DO: { n: 'Dolní ohřev', r: [30, 250], d: 150, na: 'Když je spodek ještě bledý.', obr: 'd' },
    UD: { n: 'Udržování teploty', r: [60, 100], d: 70, na: 'Hotové jídlo počká teplé, nejdéle dvě hodiny.', obr: 'hd' },
    NA: { n: 'Předehřívání nádobí', r: [30, 70], d: 50, na: 'Teplé talíře, aby jídlo hned nevystydlo.', obr: 'd' }
  };
  const OPOR = ['4D', 'HD', 'VE', 'HE', 'GC', 'VG', 'MG', 'PZ', 'CS', 'MO', 'DO', 'UD', 'NA'];
  /* do čeho: [krátce, co udělat, co říct u vkládání (když je to jinak)] */
  const NAD = {
    rost: ['na rošt', 'Polož to přímo na rošt.'], plech: ['na plech', 'Dej na plech papír na pečení. Nesmí přesahovat okraj.'], hlub: ['na hluboký plech', 'Dej to na hluboký plech.'],
    forma: ['do formy na rošt', 'Formu postav doprostřed roštu, ne až k zadní stěně.'], misa: ['do zapékací mísy na rošt', 'Mísu postav doprostřed roštu.'],
    pekac: ['do pekáče bez poklice', 'Pekáč postav na rošt. Poklici nedávej.'], pekacp: ['do pekáče s poklicí', 'Pekáč přiklop a postav na rošt.'],
    rostp: ['na rošt položený na hlubokém plechu', 'Rošt polož na hluboký plech a zasuň je spolu. Do plechu nalij až půl litru vody.', 'Polož to na rošt a zasuň ho i s hlubokým plechem.'], rostg: ['na rošt, hluboký plech o patro níž', 'Do nižší výšky zasuň hluboký plech. Chytí tuk, který kape.', 'Polož to doprostřed roštu. Hluboký plech už je pod ním.'],
    rosth: ['na rošt s papírem na pečení', 'Na rošt dej papír na pečení a rozlož všechno vedle sebe.'], mist: ['v míse na rošt', 'Mísu s těstem přikryj vlhkou utěrkou a postav ji na rošt.'], tepl: ['v nádobě na rošt', 'Nádoba musí snést teplo. Postav ji doprostřed roštu.'],
    kulaty: ['na plech na pizzu na roštu', 'Kulatý plech postav na rošt.'], dva: ['na dva plechy', 'Hluboký plech do výšky 3, obyčejný do výšky 1.']
  };
  const TSK = { r: 'Rychlovky', p: 'Pizza a slané koláče', z: 'Zapékané, brambory, zelenina', k: 'Koláče a buchty', c: 'Cukroví a drobné', b: 'Chléb a pečivo', d: 'Kuře, kachna, krůta', m: 'Maso', y: 'Ryby', o: 'Kynout, sušit, ohřát' };
  /* id | obrázek | jídlo | skupina | nádoba | výška | ohřev | °C (st3 = stupeň grilu, obal = z obalu) | minuty | příznaky: p předehřát, p5 předehřát 5 minut bez vlnek, o v půlce obrátit, z = druhá fáze „teplota/minuty“ | rada */
  const PEC = Object.fromEntries(radky(`
    pizzam|🍕|Mražená pizza|r|rost|3|CS|obal|obal||Bez krabice a bez fólie.
    hranolky|🍟|Mražené hranolky a krokety|r|hlub|3|CS|obal|obal|o|Rozlož je do jedné vrstvy. Mají být zlaté, ne hnědé.
    nugety|🍗|Mražené nugety|r|hlub|3|CS|obal|obal|o|
    prsty|🐟|Rybí prsty|r|hlub|3|HD|200-220|20-30|o|
    pizzach|🍕|Pizza z lednice|r|rost|3|CS|obal|obal||
    toastz|🥪|Zapečené toasty, 4 kusy|r|rostg|3|GC|190-210|10-15||Sýr rád kape. Proto ten plech pod ním.
    toasto|🍞|Opečený chleba|r|rost|5|VG|st3|4-6||Je to rychlé. Stůj u toho.
    parky|🌭|Grilovací párky|r|rostg|4|VG|st3|10-15|o|Obracej je kleštěmi.
    bageta|🥖|Bagety a housky na rozpékání|r|hlub|3|CS|obal|obal||
    croasy|🥐|Mražené croissanty, syrové|r|hlub|3|4D|170-190|30-35||
    lasagnem|🍝|Mražené lasagne|r|rost|2|CS|obal|obal||
    pizza|🍕|Domácí pizza|p|plech|3|HD|200-220|25-35||
    pizzat|🍕|Tenká pizza|p|kulaty|2|PZ|220-230|20-30||
    pizza2|🍕|Dvě pizzy naráz|p|dva|3+1|4D|180-200|35-45||Vyndej nejdřív tu, která je dřív zlatá.
    quiche|🥧|Quiche|p|forma|3|PZ|190-210|30-40||
    slany|🥧|Slaný koláč|p|forma|2|PZ|170-190|55-65||
    pirohy|🥟|Zapečené pirohy|p|misa|2|HD|190-200|30-45||
    burek|🥮|Burek|p|hlub|1|4D|200-220|20-30|p|
    placka|🫓|Chlebová placka|p|hlub|3|HD|250-270|20-25||
    lasagne|🍝|Lasagne, 1 kg|z|misa|2|4D|160-180|50-60||
    testoviny|🧀|Zapečené těstoviny|z|misa|2|HD|200-220|30-50||Těstoviny dávej už uvařené.
    nakyp|🍚|Sladký nákyp, žemlovka|z|misa|2|HD|170-190|40-60||
    gratin|🥔|Zapékané syrové brambory|z|misa|2|PZ|160-190|50-70||Vrstva nejvýš 4 cm.
    brambory|🥔|Pečené brambory, půlené|z|hlub|3|4D|160-180|45-60||
    zelenina|🫑|Grilovaná zelenina|z|hlub|5|VG|st3|10-15||
    hranolky2|🍟|Hranolky na dvou plechách|z|dva|3+1|4D|190-210|30-40|o|A rovnou prohoď i plechy.
    babovka|🍰|Třená bábovka, biskupský chléb|k|forma|2|HD|150-170|50-70||
    ovocny|🍎|Třený koláč s ovocem ve formě|k|forma|2|HD|160-180|40-60||
    korpus|🎂|Dortový korpus|k|forma|3|HD|160-180|20-30||
    tvaroh|🍰|Tvarohový nebo ovocný dort|k|forma|2|HD|170-190|60-80||
    kynbab|🍩|Kynutá bábovka|k|forma|2|HD|150-170|50-70||
    piskot|🥚|Piškot ze 3 vajec|k|forma|2|HD|160-170|25-35|p|
    piskot6|🥚|Piškot ze 6 vajec|k|forma|2|4D|150-170|30-50|p|
    naplech|🍰|Třený koláč na plech|k|plech|3|HD|160-180|20-40||
    kynovoce|🫐|Kynutý koláč s ovocem|k|hlub|3|HD|180-200|30-40||Šťáva z ovoce ráda přeteče, proto hluboký plech.
    drobenka|🥮|Kynutý koláč s drobenkou|k|hlub|3|HD|160-180|15-20||
    vanocka|🥨|Vánočka|k|plech|2|HD|160-170|25-35||
    rolada|🍥|Piškotová roláda|k|plech|3|4D|180-200|8-15|p|
    stola|🎄|Štola, 500 g|k|plech|2|HD|150-170|45-60||
    zavin|🍏|Jablečný závin|k|hlub|2|4D|170-180|50-60||
    zavinm|🍏|Mražený závin|k|hlub|3|4D|200-220|35-45||
    muffiny|🧁|Muffiny|c|forma|3|HD|170-190|15-20||
    buchty|🍩|Drobné kynuté pečivo|c|plech|3|HD|160-180|25-35||
    listove|🥐|Listové pečivo|c|plech|3|4D|170-190|20-35|p|
    vetrnik|🍮|Větrníky a věnečky|c|plech|3|HD|200-220|30-40||
    cukrovi|🍪|Cukroví|c|plech|3|4D|140-160|15-30||Mezi kousky nech 2 cm. Vyšší cukroví peč déle.
    cukrovi2|🍪|Cukroví, dva plechy|c|dva|3+1|4D|140-160|15-30||
    strikane|🍪|Stříkané cukroví|c|plech|3|HD|140-150|25-40|p5|
    pusinky|🤍|Pusinky z bílků|c|plech|3|4D|80-90|120-150|p|
    makronky|🥥|Makronky|c|plech|3|4D|90-110|20-40||
    chlebb|🍞|Bílý chléb, 750 g|b|hlub|2|4D|210-220|10-15|p z180-190/25-35|
    chlebs|🍞|Pšeničnožitný chléb, 1,5 kg|b|hlub|2|4D|210-220|10-15|p z180-190/40-50|
    chlebc|🍞|Celozrnný chléb, 1 kg|b|hlub|2|4D|210-220|10-15|p z180-190/40-50|
    housky|🥖|Domácí housky|b|plech|3|HD|180-200|20-30||
    sladke|🥐|Sladké housky|b|plech|3|HD|170-190|15-20|p|
    kure|🍗|Celé kuře, 1 kg|d|rostp|2|GC|200-220|60-70|o|Začni prsy dolů.
    dily|🍗|Kuřecí díly, 250 g kus|d|rostp|3|GC|220-230|30-35|o|
    prsa|🍗|Plátky kuřecích prsou|d|rostg|4|VG|st3|15-20|p5 o|
    kachna|🦆|Kachna, 2 kg|d|rostp|1|GC|180-200|90-110|o|Začni prsy dolů.
    kachnip|🦆|Kachní prsa, 300 g kus|d|rostp|3|GC|230-250|25-30|o|
    husa|🪿|Husa, 3 kg|d|rostp|2|GC|160-180|120-150|o|Začni prsy dolů.
    husis|🪿|Husí stehna|d|rostp|2|GC|210-230|40-50|o|
    kruta|🦃|Krůta, 2,5 kg|d|rostp|2|GC|180-200|70-90|o|
    krutip|🦃|Krůtí prsa, 1 kg|d|pekacp|2|HD|240-260|80-100||
    krutis|🦃|Krůtí stehno, 1 kg|d|rostp|2|GC|180-200|80-100|o|
    pecene|🥩|Vepřová pečeně, 1,5 kg|m|pekac|2|GC|220-230|70-80||
    krkovice|🥩|Krkovice, 1,5 kg|m|pekac|2|GC|180-190|110-130||
    plec|🥩|Vepřová plec s kůží, 2 kg|m|rostp|2|GC|190-200|130-140||
    panenka|🥩|Vepřová panenka, 400 g|m|rostp|3|GC|220-230|20-25||
    vepsteak|🥩|Vepřové steaky, 2 cm|m|rostg|5|VG|st2|16-20|o|
    svickova|🥩|Hovězí svíčková, 1 kg|m|rostp|2|GC|210-220|40-50||
    hovezi|🥩|Dušené hovězí, 1,5 kg|m|pekacp|2|GC|200-220|130-160||
    steak|🥩|Hovězí steak, 3 cm|m|rostg|3|VG|st3|15-20|o|
    burger|🍔|Burgery, 3 až 4 cm|m|rostg|4|VG|st3|25-30|o|
    teleci|🥩|Telecí pečeně, 1,5 kg|m|pekac|2|GC|160-170|100-120||
    jehneci|🍖|Jehněčí kýta, 1,5 kg|m|pekac|2|GC|170-190|50-80||
    sekana|🍖|Sekaná, 1 kg|m|pekac|2|GC|170-180|60-70||
    pstruh|🐟|Celý pstruh, 300 g|y|rostp|2|GC|170-190|20-30||
    losos|🐟|Celý losos, 1,5 kg|y|rostp|2|GC|170-190|30-40||
    file|🐟|Rybí filé na grilu|y|rostg|4|VG|st1|15-25|p|
    podkova|🐟|Rybí podkova, 3 cm|y|rostg|4|VG|st3|10-20||
    filem|🐟|Mražené filé pod poklicí|y|pekacp|2|HD|210-230|20-30||
    filez|🐟|Mražené zapékané filé|y|rost|2|GC|200-220|45-60||
    kynout|🥣|Nechat vykynout těsto|o|mist|2|HD|35-40|25-30||Dvířka zatím neotvírej.
    jablka|🍎|Sušit jablka, 3 mm|o|rosth|3|4D|80|300-540||
    bylinky|🌿|Sušit bylinky|o|rosth|3|4D|60|120-360||
    rozmraz|🧊|Rozmrazit pečivo|o|rost|2|4D|50|40-70||Maso a ryby rozmrazuj v lednici, ne tady.
    teple|🍲|Udržet jídlo teplé|o|tepl|2|UD|70|60||Nejdéle dvě hodiny.`,
  ([id, e, n, s, d, v, o, t, m, f, tip]) => {
    const F = (f || '').split(' '), z = F.find(x => /^z/.test(x)), roz = x => (/^\d/.test(x) ? x.split('-').map(Number) : null);
    return [id, { id, e, n, s, d, v: v.split('+').map(Number), o, st: /^st/.test(t) ? +t[2] : 0, t: roz(t), m: roz(m), obal: t === 'obal' ? 1 : 0, p: F.includes('p') || F.includes('p5') ? 1 : 0, p5: F.includes('p5') ? 1 : 0, ob: F.includes('o') ? 1 : 0, z: z ? z.slice(1).split('/').map(roz) : null, tip: tip || '' }];
  }));

  /* jak se pozná, že je hotovo: podle jídla, jinak podle skupiny */
  const HOT = { k: 'Píchni do nejvyššího místa špejlí. Vytáhneš ji čistou? Je upečeno.', b: 'Poklepej na chleba zespodu. Když to zní dutě, je upečený.', c: 'Má být zlaté, ne hnědé. Když je bledé, přidej pár minut.', r: 'Má být zlaté, ne hnědé. Když je bledé, přidej 5 minut.', p: 'Okraj má být zlatý a spodek pevný. Když je bledý, přidej 5 minut.', z: 'Nahoře má být zlatá kůrka. Když je bledá, přidej 5 minut.', d: 'Píchni do nejsilnějšího místa. Šťáva má být čirá, ne růžová.', m: 'Píchni do středu. Šťáva má být čirá, ne růžová.', y: 'Zkus to vidličkou. Hotová ryba se sama rozpadá na plátky.', o: 'Podívej se a případně přidej čas.',
    brambory: 'Píchni do největšího kusu. Má být měkký.', zelenina: 'Píchni do nejsilnějšího kusu. Má být měkký a trochu opečený.', prsa: 'Jeden plátek rozkroj. Uvnitř nesmí být růžový.', steak: 'Čím déle je uvnitř, tím víc se propeče. Nakroj ho a podívej se.', vepsteak: 'Jeden rozkroj. Uvnitř nesmí být růžový.', svickova: 'Kratší doba nechá střed růžový, delší ho propeče.', burger: 'Jeden rozkroj. Mleté maso nesmí být uvnitř růžové.', sekana: 'Rozkroj ji uprostřed. Mleté maso nesmí být růžové.', parky: 'Mají být ze všech stran opečené.', pusinky: 'Mají být suché a jít samy z papíru.', muffiny: 'Píchni do jednoho špejlí. Vytáhneš ji čistou? Je upečeno.', housky: 'Mají být zlaté ze všech stran.', sladke: 'Mají být zlaté ze všech stran.', placka: 'Má být zlatá a na okraji křupavá.', kynout: 'Těsto má být asi dvakrát větší.', jablka: 'Kolečka mají být ohebná a nesmí z nich téct šťáva.', bylinky: 'Mají se mezi prsty drolit.', rozmraz: 'Zmáčkni ho. Uvnitř má být měkké.', teple: 'Dej to na stůl.' };
  /* malé návody: b = které tlačítko se v kresbě panelu zvýrazní */
  const NT = [
    { id: 'rych', n: 'Rozehřát ji rychle', b: 'rych', kr: ['Nastav ohřev a teplotu.', 'Zmáčkni vlnky vpravo. Kdyby se trouba nerozjela, zmáčkni i start/stop.', 'Až pípne a vlnky zhasnou, dej jídlo dovnitř.'], p: 'Vlnky fungují jen u 4D horkého vzduchu a horního/dolního ohřevu, a to nad 100 °C.' },
    { id: 'doba', n: 'Ať se vypne sama', b: 'hod', kr: ['Nastav ohřev a teplotu.', 'Zmáčkni hodiny. Na displeji naskočí Doba trvání.', 'Otoč voličem na tolik minut, kolik potřebuješ.', 'Zmáčkni start/stop.'], p: 'Na konci pípne a přestane hřát. Pípání vypneš hodinami.' },
    { id: 'minutka', n: 'Jen minutka', b: 'hod', kr: ['Zmáčkni hodiny. Trouba může být i vypnutá.', 'Otoč voličem na čas.', 'Počkej pár vteřin, rozběhne se sama.'], p: 'Je to jen budík. Troubu nevypne.' },
    { id: 'konec', n: 'Hotovo na určitou hodinu', b: 'dal', kr: ['Nastav ohřev, teplotu a Dobu trvání.', 'Šipkou vpravo přejdi na Konec.', 'Voličem nastav, v kolik má být hotovo.', 'Zmáčkni start/stop. Trouba počká a začne včas.'], p: 'Syrové maso, ryby a vejce takhle čekat nenechávej. Zkazily by se.' },
    { id: 'pokrmy', n: 'Ať se nastaví sama', b: 'menu', kr: ['Zapni ji a zmáčkni menu.', 'Voličem najdi Pokrmy a klepni na šipku vpravo.', 'Vyber jídlo a znovu šipka vpravo.', 'Nastav váhu a znovu šipka. Trouba napíše výšku i nádobu.', 'Zmáčkni start/stop.'], p: 'Umí třeba kuře, krůtí prsa, pečeně, sekanou a guláš. Začíná se ve studené troubě.' },
    { id: 'dva', n: 'Dva plechy naráz', b: 'volic', kr: ['Vyber 4D horký vzduch.', 'Hluboký plech dej do výšky 3, obyčejný do výšky 1.', 'Hlídej oba. Nemusí být hotové ve stejnou chvíli.'], p: '' },
    { id: 'zamek', n: 'Dětská pojistka', b: 'klic', kr: ['Podrž klíč asi 4 vteřiny. Trouba se zamkne.', 'Stejně ji i odemkneš.'], p: 'Zamčenou troubu jde jen vypnout.' },
    { id: 'cas', n: 'Přetočit hodiny', b: 'menu', kr: ['Zapni ji a zmáčkni menu.', 'Voličem najdi Nastavení a klepni na šipku vpravo.', 'Šipkou dojdi na Čas a voličem ho změň.', 'Zmáčkni menu a potvrď uložení.'], p: 'Po dlouhém výpadku proudu se trouba na jazyk, čas a datum zeptá sama.' },
    { id: 'cist', n: 'Vyčistit ji', b: '', dosp: 1, kr: ['Nech ji úplně vychladnout a vyndej z ní všechno.', 'Dno, strop a boky umyj hadříkem s teplou vodou a prostředkem na nádobí. Připálené nejdřív namoč.', 'Vytři ji do sucha a dvířka nech chvíli otevřená.'], b2: 'Zadní stěna je drsná a čistí se sama. Prostředek na trouby na ni nikdy nedávej.', p: 'Zadní stěnu obnovíš tak, že prázdnou troubu pustíš na 4D horký vzduch naplno, aspoň na hodinu. Drátěnka, škrabka na sklo ani parní čistič sem nepatří.' }
  ];

  /* ===================== MYČKA ===================== */
  const PM = [
    { id: 'eco', n: 'Eco 50°', cas: '3 h 30 min', kdy: 'Běžné nádobí po obědě', d: 'Nejmíň vody a proudu. Trvá dlouho, ale nic za to nemusíš dělat. Nastaví se sám.' },
    { id: 'auto', n: 'Auto 45 až 65°', cas: '1 h 35 až 2 h 40', kdy: 'Všechno dohromady', d: 'Myčka sama pozná, jak je nádobí špinavé, a podle toho přidá vodu a teplo.' },
    { id: 'int', n: 'Intenzivní 70°', cas: '2 h 05 až 2 h 15', kdy: 'Připálené hrnce a pánve', d: 'Nejvíc síly. Na zaschlou rýži, brambory a zapečený sýr.' },
    { id: 'hod', n: '1h 65°', cas: '1 hodina', kdy: 'Spěcháš', d: 'Běžně špinavé nádobí za hodinu.' },
    { id: 'sklo', n: 'Sklo 40°', cas: '1 h 25 až 1 h 30', kdy: 'Skleničky a křehké věci', d: 'Šetrně a vlažně. Jen na čerstvé, málo špinavé nádobí.' },
    { id: 'pred', n: 'Předmytí', cas: '15 minut', kdy: 'Plná ještě není a nádobí začíná být cítit', d: 'Jen ho opláchne studenou vodou. Prostředek se nedává.' }
  ];
  const FM = [
    { id: 'speed', n: 'VarioSpeedPlus', d: 'Program bude o 20 až 66 % kratší. Vezme si víc vody a proudu.' },
    { id: 'hyg', n: 'HygienePlus', d: 'Déle a teplejší voda. Na prkénka a dětské lahve.' },
    { id: 'susit', n: 'Extra sušení', d: 'Pomůže hlavně plastům, které z myčky lezou mokré.' }
  ];
  /* kam co patří: z příborová zásuvka, h horní koš, d dolní koš, n do myčky ne */
  const KAM = { z: ['Zásuvka nahoře', 'zásuvky'], h: ['Horní koš', 'horního koše'], d: ['Dolní koš', 'dolního koše'], n: ['Do myčky ne', ''] };
  const VEC = radky(`
    talir|Talíř|d|Postav ho mezi trny, ať na něj proud dosáhne z obou stran.
    hluboky|Hluboký talíř|d|Postav ho mezi trny. Nesmí ležet na sousedovi.
    hrnec|Hrnec|d|Dnem nahoru. Dole stříká voda nejsilněji.
    panev|Pánev|d|Šikmo a dnem ven. Rukojeť nesmí překážet rameni.
    misa|Velká mísa|d|Dnem nahoru. Trny pod ní sklop.
    sklenice|Sklenice|h|Dnem nahoru, ať v ní nezůstane voda.
    hrnek|Hrnek|h|Dnem nahoru a trochu šikmo. Jinak bude v důlku kaluž.
    salek|Malý šálek|h|Na sklápěcí polici v horním koši.
    miska|Miska od cereálií|h|Otvorem dolů, trochu nakloněná.
    krabicka|Plastová krabička|h|Otvorem dolů a zapřít, ať ji voda neotočí.
    naberacka|Naběračka|h|Naležato, aby nepropadla k ramenu.
    vidlicka|Vidlička|z|Naležato do zásuvky, špičkou dolů.
    lzice|Lžíce|z|Naležato do zásuvky. Lžíce nesmí ležet v sobě.
    nuz|Příborový nůž|z|Naležato do zásuvky, ostřím dolů.
    vareka|Dřevěná vařečka|n|Dřevo v horké vodě popraská.
    prkenko|Dřevěné prkénko|n|Dřevo nasákne a zkroutí se.
    medeny|Měděný hrnek|n|Měď i cín v myčce ztratí barvu.
    zlata|Sklenička se zlatým zdobením|n|Zdobení se časem smyje.
    popelnik|Popelník s popelem|n|Popel by se rozvířil po celém nádobí.`,
  ([id, n, k, p]) => ({ id, n, k, p }));
  const NEM = ['Dřevo: vařečky, prkénka, válečky', 'Zdobené a staré sklo', 'Měď a cín', 'Plasty, které nesnesou teplo', 'Věci od popela, vosku, barvy a mazacího tuku', 'Úplně malé kousky, propadnou k ramenu'];
  const NM = [
    { id: 'sul', n: 'Dosypat sůl', ob: 'sul', kr: ['Kup sůl do myčky. Kuchyňská ani tablety nestačí.', 'Vyndej dolní koš a dole odšroubuj víčko.', 'Nasyp sůl až po okraj. Trocha vody vyteče, to je v pořádku.', 'Víčko pevně zašroubuj.', 'Hned pusť mytí. Rozsypaná sůl by jinak poškodila dno.'], b2: 'Prostředek do tohohle otvoru nikdy. Zničil by změkčovač vody.', p: 'Vodu do něj naléváš jen úplně poprvé v životě myčky.' },
    { id: 'lest', n: 'Dolít leštidlo', ob: 'lest', kr: ['Na dvířkách vedle komory na tabletu zmáčkni víčko a zvedni ho.', 'Nalij leštidlo po značku max.', 'Rozlité utři ubrouskem, jinak bude pěnit.', 'Víčko zavři, až cvakne.'], p: 'Dělá, aby voda stekla a nezůstaly kapky.' },
    { id: 'sitka', n: 'Vyčistit sítko', ob: 'sitko', kr: ['Vyndej dolní koš.', 'Kulatým sítkem uprostřed otoč a vytáhni ho i s plochým.', 'Opláchni obě pod tekoucí vodou.', 'Vrať je zpátky a otoč, až budou šipky proti sobě.'], b2: 'Uvnitř můžou být střepy. Nesahej tam naslepo.', p: 'Se špatně nasazeným sítkem se zanese čerpadlo.' },
    { id: 'ramena', n: 'Vyčistit ramena', ob: 'rameno', kr: ['Spodní rameno vytáhni rovně nahoru.', 'Horní odšroubuj.', 'Dírky propíchni párátkem a propláchni vodou.', 'Ramena vrať a zkus, jestli se volně točí.'], p: '' },
    { id: 'pridat', n: 'Přidat zapomenutý hrnek', ob: 'dvere', kr: ['Dvířka jen pootevři a pár minut počkej. Uvnitř je horká pára.', 'Zmáčkni vypínač. Program si myčka zapamatuje.', 'Přidej hrnek.', 'Zmáčkni vypínač a zavři. Myčka pojede dál.'], p: '' },
    { id: 'zrusit', n: 'Zastavit nebo změnit program', ob: 'start', kr: ['Pootevři dvířka.', 'Drž Start asi 3 vteřiny. Na displeji bude 0:01.', 'Zavři a minutu počkej, voda musí odtéct.', 'Na displeji je 0:00. Můžeš vybrat jiný program.'], p: '' },
    { id: 'odlozit', n: 'Ať začne až v noci', ob: 'start', kr: ['Zapni ji a vyber program.', 'Tlačítkem časové předvolby nastav, za kolik hodin má začít. Jde to až o den.', 'Zmáčkni Start a zavři.'], p: 'Tabletu dej jen do úplně suché komory.' },
    { id: 'cistm', n: 'Umýt samotnou myčku', ob: 'dvere', kr: ['Vyndej všechno nádobí.', 'Vyčisti sítko.', 'Dej dovnitř čistič myček podle obalu.', 'Pusť program péče o myčku.'], p: 'Pomůže, když začne být uvnitř cítit nebo na stěnách zůstává mastný povlak.' },
    { id: 'kos', n: 'Posunout horní koš', ob: 'kos', kr: ['Vytáhni horní koš a drž ho nahoře za okraj.', 'Zmáčkni páčky vlevo i vpravo dovnitř.', 'Posuň ho nahoru nebo dolů. Obě strany stejně vysoko.'], p: 'Koš úplně nahoře: dole se vejdou talíře do 31 cm. Koš úplně dole: nahoru se vejdou věci do 21 cm.' }
  ];
  /* tvrdost vody podle návodu: °dH a co nastavit */
  const TVR = [['0 až 6', 'H:00'], ['7 až 8', 'H:01'], ['9 až 10', 'H:02'], ['11 až 12', 'H:03'], ['13 až 16', 'H:04'], ['17 až 21', 'H:05'], ['22 až 30', 'H:06'], ['31 až 50', 'H:07']];

  /* ===================== DESKA ===================== */
  /* co na jaký stupeň: podle tabulky v návodu */
  const STU = [
    ['1 a 2', 'Rozpouští se', 'Máslo, čokoláda, želatina', '#f3b25a'], ['3', 'Ohřívá se', 'Rýže, hotové jídlo', '#f0a040'], ['4 a 5', 'Pomalu se vaří', 'Zelenina, brambory, omáčky, ryba', '#ea8a30'],
    ['6', 'Vaří se', 'Těstoviny, polévky, dušené maso', '#e27226'], ['7', 'Lehce se smaží', 'Omelety, palačinky, řízky, klobásy', '#d85a20'], ['8', 'Smaží se', 'Maso, hranolky', '#cc441c'], ['9', 'Prudce se peče', 'Steak', '#bd301a'], ['P', 'Naplno, nejvýš 5 minut', 'Voda na vaření', '#a81c18']
  ];
  /* co vařit: f = fáze { v stupeň, x co dělat, kdy dokdy } */
  const VSK = { o: 'Ohřát', v: 'Uvařit ve vodě', s: 'Na pánvi', m: 'Mléko, omáčky, sladké' };
  const VAR = [
    { id: 'polevka', e: '🥣', n: 'Ohřát polévku', s: 'o', pri: ['Nalij ji do hrnce, nejvýš do tří čtvrtin.'], f: [{ v: '5', x: 'Občas ji promíchej až ode dna.', kdy: 'až začne bublat' }], kon: ['Vypni desku.', 'Než ochutnáš, chvilku počkej.'] },
    { id: 'omacka', e: '🍛', n: 'Ohřát omáčku nebo guláš', s: 'o', pri: ['Přilij dvě lžíce vody, ať se nepřipálí.'], f: [{ v: '4', x: 'Často míchej ode dna.', kdy: 'až začne bublat' }], kon: ['Vypni desku.'] },
    { id: 'parky', e: '🌭', n: 'Párky', s: 'o', pri: ['Dej do hrnce vodu, aby se párky ponořily. Zatím bez nich.'], f: [{ v: 'P', x: 'Přiklop a ohřej vodu.', kdy: 'až skoro vře' }, { v: '3', x: 'Vlož párky. Voda se už nesmí vařit, jinak prasknou.', kdy: '5 až 7 minut' }], kon: ['Vypni desku a vyndej je kleštěmi.'] },
    { id: 'voda', e: '💧', n: 'Jen uvařit vodu', s: 'v', pri: ['Nalij jen tolik, kolik potřebuješ.'], f: [{ v: 'P', x: 'Přiklop, uvaří se to dřív.', kdy: 'až vře' }], kon: ['Vypni desku. Poklici odklop směrem od sebe.'] },
    { id: 'testoviny', e: '🍝', n: 'Těstoviny', s: 'v', pri: ['Na 100 g těstovin dej litr vody a lžičku soli.'], f: [{ v: 'P', x: 'Přiklop a přiveď k varu.', kdy: 'až vře' }, { v: '6', x: 'Nasyp těstoviny, sundej poklici a promíchej.', kdy: 'podle obalu' }], kon: ['Vypni desku.', 'Slij je ve dřezu směrem od sebe. Stoupá z nich pára.'] },
    { id: 'ryze', e: '🍚', n: 'Rýže', s: 'v', pri: ['Na hrnek rýže dva hrnky vody a špetku soli.'], f: [{ v: 'P', x: 'Přiklop a přiveď k varu.', kdy: 'až vře' }, { v: '3', x: 'Poklici nech a neodklápěj ji.', kdy: '12 až 15 minut' }], kon: ['Vypni desku a nech rýži 5 minut stát pod poklicí.'] },
    { id: 'brambory', e: '🥔', n: 'Brambory', s: 'v', pri: ['Oškrab je a větší rozkroj.', 'Zalij je vodou, ať jsou pod ní, a osol.'], f: [{ v: 'P', x: 'Přiklop a přiveď k varu.', kdy: 'až vře' }, { v: '5', x: 'Poklici nech kousek pootevřenou. Píchni do největší: když z vidličky sama sklouzne, jsou hotové.', kdy: 'asi 20 minut' }], kon: ['Vypni desku a slij je směrem od sebe.'] },
    { id: 'vejce', e: '🥚', n: 'Vejce', s: 'v', pri: ['Dej je do hrnce a zalij studenou vodou, ať jsou pod ní.'], f: [{ v: 'P', x: 'Přiveď je k varu.', kdy: 'až vře' }, { v: '6', x: 'Odteď počítej čas.', kdy: 'naměkko 4, natvrdo 10 minut' }], kon: ['Vypni desku.', 'Zalij je studenou vodou. Půjdou líp loupat.'] },
    { id: 'zelenina', e: '🥦', n: 'Dušená zelenina', s: 'v', pri: ['Nakrájej ji na stejně velké kousky.', 'Přidej tři lžíce vody a kousek másla.'], f: [{ v: '5', x: 'Přiklop a občas zatřes hrncem.', kdy: '8 až 12 minut' }], kon: ['Vypni desku.'] },
    { id: 'vyvar', e: '🍲', n: 'Polévka od začátku', s: 'v', pri: ['Hrnec naplň nejvýš do tří čtvrtin.'], f: [{ v: 'P', x: 'Přiklop a přiveď k varu.', kdy: 'až vře' }, { v: '6', x: 'Bublá to moc? Uber na 5.', kdy: 'až zelenina změkne' }], kon: ['Vypni desku a ochutnej, jestli nechybí sůl.'] },
    { id: 'vajicka', e: '🍳', n: 'Míchaná vajíčka a omeleta', s: 's', pri: ['Vajíčka rozklepni do misky a prošlehej.'], f: [{ v: '7', x: 'Rozpusť na pánvi kousek másla.', kdy: 'až začne pěnit' }, { v: '7', x: 'Vlij vajíčka a míchej. Jde to moc rychle? Uber na 5.', kdy: '2 až 3 minuty' }], kon: ['Vypni desku. Vajíčka dojdou sama.'] },
    { id: 'palacinky', e: '🥞', n: 'Palačinky', s: 's', pri: ['Potři pánev trochou oleje.'], f: [{ v: '7', x: 'Rozehřej pánev.', kdy: 'asi 2 minuty' }, { v: '7', x: 'Nalij tenkou vrstvu. Obrať ji, až se okraje samy odlepí.', kdy: 'minuta z každé strany' }], kon: ['Vypni desku.'] },
    { id: 'klobasa', e: '🌭', n: 'Klobása', s: 's', pri: ['Na několika místech ji nařízni.'], f: [{ v: '7', x: 'Obracej ji kleštěmi.', kdy: '8 až 10 minut' }], kon: ['Vypni desku.'] },
    { id: 'bramborak', e: '🥔', n: 'Bramboráky', s: 's', tuk: 1, pri: ['Dej na pánev dvě lžíce oleje.'], f: [{ v: '7', x: 'Rozehřej olej.', kdy: 'asi 2 minuty' }, { v: '7', x: 'Polož těsto a rozetři ho do tenka.', kdy: '3 až 4 minuty z každé strany' }], kon: ['Vypni desku a nech je okapat na ubrousku.'] },
    { id: 'rizek', e: '🍖', n: 'Řízky', s: 's', tuk: 1, pri: ['Nalij olej asi na výšku prstu.'], f: [{ v: '7', x: 'Rozehřej olej. Ke zkoušce stačí drobek strouhanky, má hned šumět.', kdy: 'asi 4 minuty' }, { v: '7', x: 'Řízek polož směrem od sebe.', kdy: '4 minuty z každé strany' }], kon: ['Vypni desku a nech je okapat.', 'Olej nech na desce úplně vychladnout.'] },
    { id: 'platek', e: '🍗', n: 'Kuřecí nebo vepřový plátek', s: 's', tuk: 1, pri: ['Osuš ho ubrouskem, bude míň prskat.'], f: [{ v: '8', x: 'Rozehřej na pánvi lžíci oleje.', kdy: 'asi 2 minuty' }, { v: '7', x: 'Polož maso směrem od sebe a neposouvej ho. Jeden kus nakonec rozkroj, uvnitř nesmí být růžový.', kdy: '4 až 6 minut z každé strany' }], kon: ['Vypni desku.'] },
    { id: 'steak', e: '🥩', n: 'Steak', s: 's', tuk: 1, pri: ['Vyndej ho z lednice půl hodiny předem a osuš.'], f: [{ v: '9', x: 'Pánev pořádně rozpal, maso musí zasyčet.', kdy: '2 až 3 minuty' }, { v: '9', x: 'Opékej a neposouvej.', kdy: '2 až 4 minuty z každé strany' }], kon: ['Vypni desku a nech ho 5 minut odpočinout.'] },
    { id: 'gulas', e: '🥘', n: 'Guláš a dušené maso', s: 'v', tuk: 1, pri: ['Maso nakrájej na stejné kostky.'], f: [{ v: '8', x: 'Opeč maso na trošce oleje ze všech stran.', kdy: 'asi 5 minut' }, { v: '6', x: 'Podlij vodou a přiklop. Občas zamíchej a dolij. Bublá to moc? Uber na 4.', kdy: 'až je maso měkké, hodinu a půl až dvě' }], kon: ['Vypni desku.'] },
    { id: 'mleko', e: '☕', n: 'Kakao a teplé mléko', s: 'm', pri: ['Nalij mléko do hrnce, nejvýš do půlky.'], f: [{ v: '5', x: 'Míchej a neodcházej. Mléko uteče během chvilky.', kdy: 'až se z něj kouří' }], kon: ['Vypni desku.'] },
    { id: 'pudink', e: '🍮', n: 'Puding', s: 'm', pri: ['Prášek rozmíchej v troše studeného mléka.'], f: [{ v: '5', x: 'Ohřej zbytek mléka a míchej.', kdy: 'až začne bublat' }, { v: '3', x: 'Vlij rozmíchaný prášek a míchej dál.', kdy: 'až zhoustne, asi minutu' }], kon: ['Vypni desku a nalij ho do misek.'] },
    { id: 'kase', e: '🥣', n: 'Krupicová nebo ovesná kaše', s: 'm', pri: ['Nalij mléko do hrnce, nejvýš do půlky.'], f: [{ v: '5', x: 'Ohřej ho a míchej.', kdy: 'až začne bublat' }, { v: '3', x: 'Přisyp krupici nebo vločky a míchej.', kdy: '3 až 5 minut' }], kon: ['Vypni desku.'] },
    { id: 'coko', e: '🍫', n: 'Rozpustit čokoládu nebo máslo', s: 'm', pri: ['Nalámej ji na malé kousky.'], f: [{ v: '1', x: 'Pomalu míchej. Stejně dobře poslouží vlnka na panelu.', kdy: '3 až 5 minut' }], kon: ['Vypni desku.'] }
  ];
  /* funkce desky: b = co se zvýrazní na panelu */
  const ND = [
    { id: 'casovac', n: 'Ať se plotna vypne sama', b: 'hodL', kr: ['Zapni plotnu a dej na ni stupeň.', 'Klepni na hodiny u číslice téhle plotny. Objeví se tři nuly.', 'Tlačítky plus a minus nastav hodiny, desítky minut a minuty.', 'Deset vteřin na nic nesahej. Odpočet se rozběhne.'], p: 'Na konci deska pípne a plotnu vypne. Každá plotna má svůj časovač.' },
    { id: 'boost', n: 'Naplno na pět minut', b: 'P', kr: ['Klepni na číslici plotny.', 'Na liště klepni na P.'], p: 'Vydrží nejvýš 5 minut. Druhá plotna na stejné straně se mezitím drží nejvýš na 9.' },
    { id: 'pauza', n: 'Pauza, zvoní telefon', b: 'pauza', kr: ['Podrž hrnec s pauzou aspoň vteřinu. Všechno se ztlumí.', 'Když se vrátíš, podrž ho znovu, až začne blikat.', 'Do 10 vteřin zmáčkni cokoliv. Deska pokračuje.'], p: 'Vrať se do 10 minut, jinak se deska vypne úplně.' },
    { id: 'zamek', n: 'Zamknout při utírání', b: 'klic', kr: ['Podrž klíč vteřinu.', 'Utři panel.', 'Klepni na klíč a je odemčeno.'], p: 'Zámek vydrží i vypnutí a zapnutí desky.' },
    { id: 'detska', n: 'Dětská pojistka', b: 'cisla', kr: ['Podrž 3 vteřiny číslici některé plotny. Bez hrnce není vidět, hledej ji u tečky vlevo.', 'Pusť a pomalu přejeď prstem po liště zleva doprava. Všude naskočí L.', 'Odemkneš stejně, jen přejedeš zprava doleva.'], p: 'Na každé zamčení i odemčení máš 10 vteřin.' },
    { id: 'spojit', n: 'Spojit dvě plotny', b: 'cisla', kr: ['Postav velký hrnec nebo pekáč přes obě plotny na jedné straně.', 'Klepni naráz na obě jejich číslice. Jedna se změní na oblouček.', 'Druhou číslicí nastav stupeň pro obě.'], p: 'Spojit jde jen dvě levé nebo dvě pravé. Rozpojíš je stejně.' },
    { id: 'rozpustit', n: 'Rozpustit máslo nebo čokoládu', b: 'vlnka', kr: ['Klepni na číslici plotny.', 'Klepni na vlnku.'], p: 'Drží jemné teplo. Zrušíš to vlnkou.' },
    { id: 'rozjezd', n: 'Nejdřív rozpálit, potom ubrat', b: 'lista', kr: ['Klepni na číslici plotny.', 'Na liště podrž 3 vteřiny stupeň, na kterém chceš vařit, třeba 5. Naskočí A.', 'Deska chvíli topí naplno a pak sama ubere.'], p: 'Jde to u stupňů 1 až 8.' },
    { id: 'zpet', n: 'Deska se omylem vypnula', b: 'pauza', kr: ['Do 6 vteřin ji znovu zapni.', 'Hrnec s pauzou začne blikat. Klepni na něj.'], p: 'Všechno se vrátí tak, jak to bylo.' },
    { id: 'odsavac', n: 'Odsavač', b: 'vetrak', kr: ['Po zapnutí desky jede sám. Poznáš to podle jasného A.', 'Chceš ho řídit ručně? Klepni na číslici u větráku a na liště vyber rychlost.', 'Zpátky na automatiku se vrátíš klepnutím na A.'], p: 'Na 9 jede silně 10 minut, na P nejsilněji 5 minut. Pak se sám ztiší.' },
    { id: 'dobeh', n: 'Odsavač ať ještě chvíli jede', b: 'hodO', kr: ['Klepnutím vypni A.', 'Klepni na číslici u větráku a vyber rychlost.', 'Klepni na tři číslice času. Místo CL naskočí 15 minut.'], p: 'Po čtvrt hodině se vypne sám.' },
    { id: 'cistd', n: 'Vyčistit desku', b: '', kr: ['Vypni ji a počkej, až zmizí H.', 'Utři ji měkkým hadříkem a trochou prostředku.', 'Bílé mapy od vody pustí po troše octa nebo citronu.'], b2: 'Vyteklý cukr, marmeláda nebo roztavený plast musí pryč ještě zahorka, škrabkou na sklokeramiku. To je práce pro dospělého.', p: 'Drátěnka a drsná houba sklo poškrábou.' },
    { id: 'tukf', n: 'Umýt tukový filtr', b: 'kapka', kr: ['Vypni desku a nech ji vychladnout.', 'Zvedni mřížku uprostřed a vyndej filtr.', 'Filtr dej do myčky. Mřížku umyj v ruce, do myčky nesmí.', 'Suché je vrať zpátky.', 'Svítila kapka? Podrž ji 5 vteřin, zhasne.'], p: 'Stačí jednou za dva měsíce. Když hodně smažíte, tak častěji. Zanesený tukem může chytnout.' },
    { id: 'uhlif', n: 'Uhlíkový filtr', b: 'ctyr', kr: ['Máte ho jen tehdy, když odsavač vrací vzduch do kuchyně.', 'Umyj ho v horké vodě nebo v myčce do 70 °C. Bez prostředku.', 'Dvě hodiny ho suš v troubě na 70 °C, ne víc.', 'Vrať ho a podrž čtyřlístek 5 vteřin.'], p: 'Každé tři až čtyři měsíce, nejvýš osmkrát. Pak nový. Platí pro filtr, který jde podle návodu k montáži obnovit.' }
  ];
  /* kde co na panelu je: poloha v procentech šířky a výšky kresleného pruhu */
  const PAN = { pauza: [9, 34], klic: [17, 34], vlnka: [25.5, 34], ctyr: [33.5, 34], lista: [23, 78], P: [42.5, 78], on: [50.5, 78], kapka: [58.5, 78], cas: [51.5, 34], hodL: [70, 14], hodP: [94, 14], hodO: [82, 58], cisla: [82, 50], vetrak: [82, 44], LZ: [70, 36], PZ: [94, 36], LP: [70, 80], PP: [94, 80], A: [82, 14] };
  const ZVUK = [['Bzučí', 'Vaříš na vysoký stupeň. Uber a ztichne.'], ['Píská nebo syčí', 'Hrnec je prázdný, nebo má dno z několika vrstev.'], ['Praská', 'Hrnec má dno z několika vrstev kovu.'], ['Tiká', 'Jedou aspoň tři plotny naráz.'], ['Hučí i po vypnutí', 'Větráček dochlazuje elektroniku.']];
  const HRN = ['Na dně je značka cívky, nebo na něm drží magnet.', 'Dno je rovné.', 'Dno měří 11 až 19 cm. Na spojené plotny 19 až 23 cm.', 'Hrnec stojí přesně uprostřed a zakrývá značku na skle.', 'Nikdy ho nehřej prázdný.'];

  /* ===================== ROBOT ===================== */
  const DILY = [['noze', 'Nože', 'Drž je jen nahoře za plast. Čepele jsou jako břitva.'], ['nadoba', 'Nádoba', 'Rukojeť směrem k tobě. Zatlač ji, až dosedne.'], ['jidlo', 'Suroviny', 'Nejvýš po značku 3 litry, na mixování do 2,5 litru.'], ['viko', 'Víko', 'Polož ho a oběma rukama otoč doprava. Robot pípne.'], ['odmerka', 'Odměrka', 'Otvorem dolů do díry ve víku a otočit. Zadrží páru.']];
  /* programy: na = k čemu, d = co je přednastavené, lim = meze, kr = co klepnout na displeji, rp = programy v receptech */
  const PRR = [
    { id: 'man', e: '🍲', n: 'Manuální vaření', na: 'Vařit, dusit, míchat i sekat podle vlastního nastavení. Tohle používá většina receptů.', d: 'nastavíš si sám', dz: 'nastavuje se ručně', lim: 'do 130 °C, stupeň 0 až 10, do 99 minut', kr: ['Klepni na TEPLOTA a otoč regulátorem.', 'Klepni na DOBA a otoč regulátorem.', 'Klepni na STUPEŇ a otoč regulátorem.', 'Mají kousky zůstat celé? Klepni na SMĚR OTÁČENÍ a ZPĚTNÝ CHOD.', 'Klepni na ZAHÁJIT.'], p: 'S teplotou jde jen stupeň 1 až 3. Chceš mixovat? Teplotu dej na 0.', rp: [''] },
    { id: 'hnet', e: '🍞', n: 'Hnětení', na: 'Těsto na pizzu, chleba, buchty i palačinky.', d: '2 minuty', lim: 'pevné a měkké těsto do 4 minut, tekuté do 6', kr: ['Droždí nejdřív rozpusť ve vlažné tekutině.', 'Klepni na HNĚTENÍ.', 'Vyber Pevné, Měkké nebo Tekuté.', 'Nastav DOBA a klepni na ZAHÁJIT.'], p: 'Pak musí hnětení půl hodiny odpočívat. Mouky nejvýš kilo.', rp: ['MEKKE', 'PEVNE', 'TEKUTE', 'KNEAD'] },
    { id: 'opek', e: '🧅', n: 'Opékání', na: 'Osmahnout cibuli, maso nebo koření.', d: '7 minut na 130 °C', lim: 'do 500 g a do 14 minut', kr: ['Dej dovnitř trochu oleje a suroviny.', 'Klepni na OPÉKÁNÍ.', 'Nastav DOBA a klepni na ZAHÁJIT.'], p: 'Větší kusy předem nakrájej.', rp: ['ROAST'] },
    { id: 'para', e: '🥦', n: 'Vaření v páře', na: 'Zelenina, ryby, knedlíky. Nic se nepřipálí.', d: '20 minut na 120 °C', lim: 'do 60 minut', kr: ['Nalij do nádoby litr vody. S košíkem stačí půl litru.', 'Nasaď hluboký nástavec, cvakne a robot pípne.', 'Naskládej jídlo a nech volné otvory. Maso a ryby vždycky dolů.', 'Přiklop, klepni na VAŘENÍ V PÁŘE a nastav DOBA.', 'Klepni na ZAHÁJIT a vyber, jestli má předehřát.'], b2: 'Víko zvedej nejdřív vzadu, směrem od sebe. Jde z něj horká pára.', p: '', rp: ['STEAMER'] },
    { id: 'vejce', e: '🥚', n: 'Vaření vajec', na: 'Naměkko, nahniličku i natvrdo.', d: '8 minut', lim: 'nejvýš 5 až 6 vajec', kr: ['Nalij půl litru studené vody.', 'Vejce dej do košíku a ten do nádoby.', 'Přiklop a klepni na VAŘENÍ VAJEC.', 'Vyber velikost a jak mají být tvrdá.', 'Klepni na ZAHÁJIT. Košík potom vytáhni špachtlí.'], p: '', rp: [] },
    { id: 'mix', e: '🥣', n: 'Mixování', na: 'Hladké polévky a omáčky.', d: '30 vteřin na stupeň 8', lim: 'do 2 minut', kr: ['Klepni na MIXOVÁNÍ.', 'Nastav DOBA a klepni na ZAHÁJIT.', 'Na konci 10 vteřin počkej a víko otevři pomalu.'], p: 'Horkou polévku jde mixovat. Robot se pak rozjíždí pomalu.', rp: [] },
    { id: 'smoothie', e: '🥤', n: 'Smoothie', na: 'Ovoce, zelenina i led na jemno.', d: '1 minuta na stupeň 10', lim: 'do 2 minut', kr: ['Ovoce umyj, vypeckuj a nakrájej na větší kusy.', 'Naplň nejvýš po značku 1 litr.', 'Klepni na SMOOTHIE, nastav DOBA a klepni na ZAHÁJIT.'], p: '', rp: [] },
    { id: 'turbo', e: '⚡', n: 'Turbo', na: 'Rozdrtit led nebo tvrdé věci během chvilky.', d: 'dokud držíš, nejdéle 20 vteřin', lim: 'jen studené, tekutin do 2,5 litru', kr: ['Klepni na TURBO.', 'Drž regulátor. Když ho pustíš, robot zastaví.'], b2: 'Nikdy s horkým jídlem. Nad 60 °C ho robot ani nepustí.', p: '', rp: ['TURBO'] },
    { id: 'vaha', e: '⚖️', n: 'Váha', na: 'Vážit suroviny rovnou do nádoby.', d: 'po 1 gramu', lim: 'do 5 kg, od 5 gramů', kr: ['Klepni na VÁHA. Ukáže 0.', 'Nasyp první surovinu.', 'Klepni na TÁRA, je zase 0. Sypej další.'], p: 'Robota u toho nedrž a neopírej se o něj.', rp: [] },
    { id: 'voda', e: '💧', n: 'Zahřívání vody', na: 'Jako konvice.', d: 'vypne se, až voda vře', lim: 'do 1,5 litru', kr: ['Nalij vodu, zavři víko a dej odměrku.', 'Klepni na ZAHŘÍVÁNÍ VODY a ZAHÁJIT.'], p: '', rp: [] },
    { id: 'ryze', e: '🍚', n: 'Vaření rýže', na: 'Rýže přímo v nádobě.', d: '30 minut na 100 °C', lim: 'do 40 minut', kr: ['Propláchnutou rýži s vodou a solí dej do nádoby.', 'Klepni na VAŘENÍ RÝŽE a ZAHÁJIT.'], p: 'Kolik vody, to návod nepíše. Drž se obalu od rýže.', rp: ['RICE'] },
    { id: 'pomalu', e: '🥘', n: 'Pomalé vaření', na: 'Guláš a pečeně, které změknou samy.', d: '4 hodiny na 90 °C', lim: '37 až 95 °C, do 8 hodin', kr: ['Dej dovnitř maso i vývar.', 'Klepni na POMALÉ VAŘENÍ.', 'Nastav teplotu a dobu a klepni na ZAHÁJIT.'], p: '', rp: ['SLOW'] },
    { id: 'sousv', e: '🛍️', n: 'Sous-vide', na: 'Maso zavařené v sáčku, šťavnaté až do středu.', d: '6 hodin na 60 °C', lim: '40 až 85 °C, do 12 hodin', kr: ['Vakuovaný sáček dej do košíku, daleko od nožů.', 'Zalij ho vodou, nejvýš po 3 litry.', 'Klepni na SOUS-VIDE, nastav a ZAHÁJIT.'], p: 'Čas začne běžet, až se voda ohřeje.', rp: ['SOUSVIDE'] },
    { id: 'ferm', e: '🥛', n: 'Fermentování', na: 'Jogurt, čerstvý sýr a kynutí těsta.', d: '8 hodin na 40 °C', lim: '37 až 65 °C, do 12 hodin', kr: ['Klepni na FERMENTOVÁNÍ.', 'Nastav teplotu a dobu a klepni na ZAHÁJIT.'], p: '', rp: ['FERMENT'] },
    { id: 'myti', e: '🫧', n: 'Předmytí', na: 'Robot se sám zevnitř opláchne.', d: 'krátké 1:30, dlouhé 1:45', lim: '', kr: ['Nalij půl litru vody a kápni prostředek na nádobí.', 'Zavři víko a klepni na PŘEDMYTÍ.', 'Vyber krátké nebo dlouhé, ZAHÁJIT.', 'Vodu vylij a nádobu domyj.'], p: '', rp: [] },
    { id: 'food', e: '🔪', n: 'Food processor', na: 'Krájení a strouhání.', d: '30 vteřin na stupeň 5', lim: 'do 5 minut', kr: ['Potřebuje nástavec, který se kupuje zvlášť.'], p: '', rp: [] }
  ];
  /* sekání a mletí: obrázek | co | kolik | stupeň | vteřiny */
  const SEK = radky(`
    🧅|Cibule, půlky|1 kus|6|8
    🧄|Česnek|1 stroužek|8|5
    🌿|Bylinky|20 g|6|8
    🥕|Mrkev, 5 cm kusy|500 g|6|8
    🥔|Brambory, kousky|1 kg|5|10
    🍎|Jablka, kousky|600 g|5|6
    🥬|Zelí|500 g|6|8
    🍫|Čokoláda|200 g|8|15
    🥖|Suchá houska na strouhanku|1 kus|8|20
    🌰|Ořechy|200 g|10|10
    🥜|Mandle|200 g|10|10
    🍬|Cukr na moučku|100 g|10|20
    ☕|Kávová zrna|100 g|10|45
    🧂|Pepř nebo koření|20 g|10|20
    ⚫|Mák|250 g|9|35
    🌾|Ovesné vločky nebo zrno|250 g|10|90
    🌾|Pšenice na mouku|250 g|10|90
    🥩|Zmrzlé maso, kostky|100 g|8|16
    🟤|Lněná semínka|100 g|10|15
    🧊|Kostky ledu|250 g|T|3`, ([e, n, k, v, s]) => ({ e, n, k, v, s: +s }));
  /* pára: obrázek | co | kolik | minuty | skupina */
  const PARA = radky(`
    🥔|Brambory malé nebo čtvrtky|800 g|15|z
    🥦|Brokolice, růžičky|500 g|12|z
    🥬|Květák, růžičky|500 g|15|z
    🥕|Mrkev, kolečka 3 mm|500 g|12|z
    🫛|Mražený hrášek|250 g|8|z
    🫛|Zelené fazolky|500 g|10|z
    🥒|Cuketa, 5 mm|500 g|12|z
    🫑|Paprika, proužky|500 g|10|z
    🧅|Pórek, kolečka|500 g|6|z
    🍄|Žampiony, plátky|250 g|15|z
    🥬|Kedlubna, 1 cm|500 g|15|z
    🥬|Růžičková kapusta|500 g|12|z
    🥬|Zelí, proužky|500 g|12|z
    🥬|Čerstvý špenát|250 g|7|z
    🌱|Chřest|500 g|18|z
    🍗|Kuřecí nebo krůtí plátek vcelku|150 g kus|15|m
    🍗|Kuřecí maso na kousky|500 g|12|m
    🧆|Masové kuličky|500 g|15|m
    🐟|Losos, 3 až 4 cm|300 g kus|12|m
    🐟|Treska, 2 cm|200 g kus|12|m
    🦐|Krevety syrové|250 g|10|m
    🐟|Celý pstruh|2 po 250 g|15|m
    🍎|Jablka, čtvrtky|500 g|12|o
    🍐|Hrušky, čtvrtky|500 g|12|o
    🍑|Meruňky a broskve, půlky|500 g|10|o
    🍇|Švestky|500 g|12|o`, ([e, n, k, m, s]) => ({ e, n, k, m: +m, s }));
  const SMO = [['1 minuta', 'Měkké', 'banán, jahody, hrozny, meloun, okurka'], ['Minuta a půl', 'Tvrdší', 'mango, jablko, broskev, vločky, zmrzlina'], ['2 minuty', 'Tvrdé', 'mrkev, led, ořechy, tvrdá jablka']];
  const POM = [['🥘', 'Hovězí guláš, 800 g', '500 ml vývaru', '4 h', '85 °C'], ['🥩', 'Hovězí pečeně, 800 g', '1 litr vývaru', '6 h', '85 °C'], ['🥩', 'Vepřová pečeně, 800 g', '1 litr vývaru', '6 h', '85 °C'], ['🥘', 'Vepřový guláš, 800 g', '500 ml vývaru', '4 h', '85 °C'], ['🍗', 'Kuřecí nudličky, 800 g', '500 ml vývaru', '1 h', '90 °C'], ['🥣', 'Zeleninová polévka, 1 kg', '1 litr vývaru', '2 h', '90 °C'], ['🍎', 'Jablečné pyré, 1,2 kg', '200 ml šťávy', '5 h', '80 °C'], ['🍑', 'Kompot, 800 g', '100 ml vody, 3 lžíce cukru', '2 h', '90 °C']];
  const NR = [
    { id: 'umyt', n: 'Umýt robota', kr: ['Nalij půl litru vody, kápni prostředek a pusť Předmytí.', 'Vypni ho vzadu a vytáhni ze zásuvky.', 'Vyndej nože: nádobu polož, dole otoč páčku na otevřený zámek a nože vytáhni za plast.', 'Všechno kromě základny může do myčky.', 'Základnu jen otři vlhkým hadříkem.'], b2: 'Nože nikdy nenechávej ve vodě s pěnou. Nejsou v ní vidět.', p: 'Těsnění z nožů, víka a parního nástavce sundej, umyj a vrať hladce, bez vln.' },
    { id: 'zpetny', n: 'Zpětný chod', kr: ['Klepni na SMĚR OTÁČENÍ a vyber ZPĚTNÝ CHOD.'], p: 'Nože jedou tupou stranou, takže jen míchají. Kousky masa a zeleniny zůstanou celé. Jde to na stupni 1 až 3.' },
    { id: 'motyl', n: 'Šlehačka a sníh', kr: ['Míchací nástavec nasaď NA nože, křidélka mezi čepele.', 'Nalij aspoň 200 g vychlazené smetany, nebo dej aspoň 4 bílky.', 'Stupeň 3, u šlehačky 2 až 2,5 minuty. Koukej na ni, jinak bude máslo.'], p: 'S míchacím nástavcem nejvýš stupeň 4, bez turba a bez špachtle.' },
    { id: 'kosik', n: 'Vařit v košíku', kr: ['Nalij aspoň půl litru vody.', 'Jídlo dej do košíku a ten do nádoby.', 'Manuální vaření, 100 °C, stupeň 1.', 'Horký košík vytáhni háčkem na špachtli.'], p: 'Když voda jídlo zakryje, vaří se. Když ne, dusí se v páře.' },
    { id: 'pauzar', n: 'Podívat se, jestli je hotovo', kr: ['Klepni na PŘERUŠENÍ.', 'Víko otevři pomalu a směrem od sebe.', 'Je hotovo? STOP. Ještě ne? Víko zpátky a POKRAČOVAT.'], p: '' },
    { id: 'kamen', n: 'Vodní kámen', kr: ['Vytři nádobu hadříkem s octem.', 'Nepomohlo to? Půl bílého octa a půl vařící vody nech půl hodiny působit.', 'Dobře ji vypláchni.'], p: '' }
  ];

  /* ===================== bezpečně ===================== */
  const OHEN = ['Vypni desku.', 'Přikryj pánev poklicí nebo druhou pánví. Zasuň ji ze strany, ne shora.', 'Nech ji přikrytou a nehýbej s ní.', 'Hoří to dál? Odejdi, zavři dveře a volej 150.'];
  const BEZ = [['🔥', 'Od smažení se neodchází', 'Ani na chvilku. Olej chytne rychleji, než se vrátíš.'], ['🍳', 'Rukojeť nad linku, ne ven', 'Za rukojeť, která trčí, jde snadno zavadit.'], ['🧤', 'Suchá chňapka', 'Mokrou utěrkou teplo projde okamžitě.'], ['💨', 'Poklici a dvířka od sebe', 'Nejdřív vyjde pára, a ta pálí.'], ['🔪', 'Nože nikdy do dřezu s pěnou', 'Nikdo je tam neuvidí.'], ['💧', 'Mokré ruce ne na stroje', 'Voda a elektřina k sobě nepatří.'], ['⚫', 'Vypnutá deska ještě pálí', 'Dokud svítí H, má přes 50 stupňů.']];

  /* ===================== potíže bez kódu ===================== */
  const POT = [
    { id: 'tspadl', s: 't', n: 'Koláč spadl', k: ['Příště dej míň tekutiny.', 'Nebo ho peč o 10 °C míň a o něco déle.'], w: 'propadl klesl srazil nevykynul těsto' },
    { id: 'tsuchy', s: 't', n: 'Koláč je suchý', k: ['Příště přidej 10 °C a peč kratší dobu.'], w: 'vysušený tvrdý' },
    { id: 'tsvetly', s: 't', n: 'Nahoře je moc světlý', k: ['Příště ho dej o výšku výš.'], w: 'bledý nepečený nezhnědl barva' },
    { id: 'ttmavy', s: 't', n: 'Nahoře je moc tmavý', k: ['Příště o výšku níž a o trochu míň stupňů.', 'Peč ho o to déle.'], w: 'spálený připálený černý hnědý' },
    { id: 'tspejle', s: 't', n: 'Nevím, jestli je upečený', k: ['Píchni špejlí do nejvyššího místa.', 'Vytáhneš ji čistou? Je hotový.', 'Je na ní těsto? Ještě pár minut.'], w: 'syrový uvnitř nedopečený hotovo špejle' },
    { id: 'tforma', s: 't', n: 'Nejde z formy', k: ['Nech ho 5 až 10 minut vychladnout.', 'Potom formu pomalu překlop.'], p: 'formu vymaž tukem i v rozích.', w: 'přilepený vyklopit bábovka' },
    { id: 'tslite', s: 't', n: 'Cukroví se slilo dohromady', k: ['Příště nech mezi kousky 2 cm.'], w: 'rozteklo slepené' },
    { id: 'tpara', s: 't', n: 'Na dvířkách je voda', k: ['To je normální, z jídla jde pára.', 'Až dopečeš, dvířka vytři do sucha.'], w: 'mokré rosí kondenz sklo zamlžené' },
    { id: 'tvetrak', s: 't', n: 'Trouba hučí i po vypnutí', k: ['Větrák ji dochlazuje. Za chvíli se vypne sám.'], w: 'ventilátor hluk běží' },
    { id: 'mspina', s: 'm', n: 'Nádobí není čisté', k: ['Neleží kusy na sobě? Voda musí dosáhnout všude.', 'Zkus rukou, jestli se ramena volně točí.', 'Vyčisti sítko.', 'Na zaschlé pusť Intenzivní.'], p: 'odstraň velké zbytky, ale nádobí předem neoplachuj.', w: 'špinavé špatně umyté zbytky jídla nemyje' },
    { id: 'mmokre', s: 'm', n: 'Nádobí je mokré', k: ['Dolij leštidlo.', 'Přidej funkci Extra sušení.', 'Vyndávej ho až půl hodiny po konci.', 'Hrnky dávej šikmo, ať z nich voda steče.'], p: '', w: 'nesuší suché vlhké kapky plasty voda' },
    { id: 'mpovlak', s: 'm', n: 'Bílý povlak na skle', k: ['Jde setřít? Je to vápno. Dosyp sůl a zkontroluj nastavení tvrdosti vody.', 'Setřít nejde? Sklo se poškrábalo a do myčky už ho nedávej.'], w: 'bílé skvrny vápno kámen matné zakalené mléčné sklenice' },
    { id: 'msmouhy', s: 'm', n: 'Šmouhy nebo kapky na skleničkách', k: ['Barevné šmouhy znamenají moc leštidla.', 'Zaschlé kapky znamenají málo leštidla.'], w: 'leštidlo duha fleky' },
    { id: 'mrez', s: 'm', n: 'Rez na příborech', k: ['Něco v myčce rezaví a špiní ostatní. Najdi to a vyřaď.', 'Zkontroluj, že je víčko od soli pevně dotažené.'], w: 'rezavé hnědé tečky nože' },
    { id: 'moranz', s: 'm', n: 'Oranžové plasty', k: ['To je od rajčat. Nic se neděje, časem to vybledne.'], w: 'krabičky zbarvené kečup' },
    { id: 'mvoda', s: 'm', n: 'Uvnitř zůstala voda', k: ['Program možná neskončil. Zapni ji, zavři a nech dojet.', 'Vyčisti sítko.', 'Podívej se, jestli není zlomená odpadní hadice.'], w: 'neodtekla stojí nevypustila louže dno' },
    { id: 'mtab', s: 'm', n: 'Tableta se nerozpustila', k: ['Dávej ji naležato a do suché komory.', 'Nic před komorou nesmí překážet.', 'Na krátké programy je lepší prášek.'], w: 'zbytek zůstala prostředek komora' },
    { id: 'mdvere', s: 'm', n: 'Dvířka nejdou otevřít', k: ['Je zapnutá dětská pojistka nahoře ve dvířkách.', 'Posuň páčku a dvířka půjdou otevřít.'], w: 'zaseknuté zamčené pojistka' },
    { id: 'mpena', s: 'm', n: 'Myčka pění', k: ['Prostředek na ruční mytí do ní nikdy nepatří.', 'Rozlité leštidlo vytři ubrouskem.'], w: 'pěna bubliny jar' },
    { id: 'dhrn', s: 'd', n: 'Deska nevidí hrnec', k: ['Zkus na dno přiložit magnet. Když nedrží, tenhle hrnec na indukci nepatří.', 'Postav ho přesně doprostřed.', 'Dno musí mít aspoň 11 cm.'], w: 'netopí nehřeje nereaguje nepozná pánev indukce' },
    { id: 'dzvuk', s: 'd', n: 'Deska bzučí, píská nebo tiká', k: ['U indukce je to normální. Zvuk dělá hrnec.', 'Uber stupeň a zvuk zeslábne.', 'Píská prázdný hrnec? Hned ho sundej.'], w: 'hluk zvuk syčí praská hučí vrčí' },
    { id: 'dsama', s: 'd', n: 'Deska se sama vypnula', k: ['Utři panel do sucha a nic na něm nenechávej.', 'Bez použití se vypne za 20 vteřin, pauza vydrží 10 minut.', 'Přehřála se? Nech ji vychladnout.'], w: 'zhasla vypíná pořád nejde zapnout' },
    { id: 'dslabe', s: 'd', n: 'Plotna sama ubírá', k: ['Dvě plotny na stejné straně se dělí o proud.', 'Přesuň jeden hrnec na druhou stranu.'], w: 'nehřeje naplno slabá snižuje výkon' },
    { id: 'rnejde', s: 'r', n: 'Robot se nerozjede', k: ['Zatlač nádobu pořádně dolů.', 'Zkontroluj, že je víko nebo parní nástavec úplně zavřený. Robot má pípnout.', 'Zkontroluj zástrčku a vypínač vzadu.'], w: 'nejde zapnout spustit nereaguje nejede víko nádoba' },
    { id: 'rstup', s: 'r', n: 'Nejde víc než stupeň 3', k: ['Je nastavená teplota a horké jídlo by stříkalo.', 'Dej teplotu na 0 a pak přidej stupeň.'], w: 'rychlost otáčky mixovat' },
    { id: 'rtep', s: 'r', n: 'Nejde nastavit teplota', k: ['Je nastavený vysoký stupeň.', 'Uber ho na 3 nebo míň a pak dej teplotu.'], w: 'neohřívá nehřeje studené' },
    { id: 'rturbo', s: 'r', n: 'Nejde turbo', k: ['Jídlo má přes 60 °C a turbo je zamčené.', 'Nech ho vychladnout.'], w: 'zamčené horké' },
    { id: 'rmotor', s: 'r', n: 'Motor škube nebo se zastavil', k: ['Na nízkém stupni je škubání normální.', 'Zastavil se při hnětení? Nech ho půl hodiny odpočinout.', 'Příště dej míň těsta.'], w: 'trhá zaseknutý přetížený těsto hnětení' },
    { id: 'rpod', s: 'r', n: 'Teče pod robotem', k: ['Vytáhni ho ze zásuvky a vytři to.', 'Nože musí být dole zamčené a mít těsnění.', 'Uvnitř smí být nejvýš 3 litry.'], w: 'uniká kape louže voda spodek' },
    { id: 'rviko', s: 'r', n: 'Teče kolem víka', k: ['Sundej těsnění z víka a umyj ho.', 'Vrať ho hladce, bez vln.'], w: 'stříká uniká těsnění pára' },
    { id: 'rnoze', s: 'r', n: 'Nože se netočí', k: ['Zkontroluj, že jsou nože zamčené páčkou.', 'Jsou? Nejspíš je opotřebený upínač nožů. Vypni robota a zavolej servis.'], w: 'nesekají nemixuje motor běží' },
    { id: 'rwifi', s: 'r', n: 'Robot nenajde wifi', k: ['Umí jen síť 2,4 GHz.', 'V nastavení routeru ji zapni nebo ji pojmenuj zvlášť.'], w: 'internet připojení recepty stáhnout síť' },
    { id: 'rzlute', s: 'r', n: 'Plast zežloutl', k: ['To je od kari nebo mrkve. Ničemu to nevadí.'], w: 'barva oranžové kurkuma skvrny' }
  ];

  /* ===================== co hlásí ===================== */
  const VENM = ['Zavři kohoutek s vodou.', 'Vypni myčku a vytáhni ji ze zásuvky.', 'Zavolej servis a řekni jim ten kód.'];
  const KODY = [
    /* ---------- trouba ---------- */
    { id: 'te', s: 't', k: [], re: '^E\\d{3,4}$', vz: 'E0111', jm: 'E a tři nebo čtyři čísla', u: 'zkus', sv: 1, n: 'Porucha trouby', t: 'Trouba našla chybu uvnitř. Za písmenem E je její číslo, třeba E0111.', kr: ['Vypni troubu vypínačem vlevo.', 'Zapni ji znovu.', 'Objevilo se to zase? Opiš si celé číslo.'], w: 'porucha chyba číslo error' },
    { id: 'tklic', s: 't', k: [], ob: 'klic', jm: 'Klíč', u: 'doma', n: 'Dětská pojistka', t: 'Na displeji svítí klíč a trouba na nic nereaguje.', kr: ['Drž klíč vlevo asi 4 vteřiny.', 'Až zhasne, je odemčeno.'], w: 'klíč zámek zamčená nereaguje nejde ovládat pojistka tlačítka' },
    { id: 'tdemo', s: 't', k: [], ob: 'text', jm: 'Předváděcí režim', u: 'zkus', n: 'Svítí, ale nehřeje', t: 'Trouba si myslí, že je v obchodě na výstavě.', kr: ['Na 10 vteřin vypni jistič trouby.', 'Zapni ho a zapni troubu.', 'V Nastavení dej předváděcí režim na vypnutý.'], w: 'nehřeje netopí studená předváděcí demo režim' },
    { id: 'thork', s: 't', k: [], ob: 'text', jm: 'Příliš horký pečicí prostor', u: 'doma', n: 'Je ještě moc rozpálená', t: 'Vybraný pokrm musí začít ve studené troubě.', kr: ['Nech ji vychladnout se zavřenými dvířky.', 'Pusť pokrm znovu.'], w: 'horko rozpálená pokrmy vychladnout' },
    { id: 'tmax', s: 't', k: [], ob: 'text', jm: 'Překročena maximální doba', u: 'doma', n: 'Vypnula se sama pro jistotu', t: 'Jela dlouho a nikdo na ni nesáhl.', kr: ['Vypni ji a zapni.', 'Nastav znovu ohřev a teplotu.', 'Přidej k tomu Dobu trvání.'], w: 'vypnula sama doba provozu dlouho přestala hřát' },
    { id: 'tcas', s: 't', k: [], ob: 'text', jm: 'Jazyk, čas a datum', u: 'doma', n: 'Byl výpadek proudu', t: 'Trouba zapomněla hodiny a ptá se na ně.', kr: ['Voličem vyber jazyk a klepni na šipku vpravo.', 'Stejně nastav čas a datum.'], w: 'hodiny čas bliká výpadek proud jazyk datum' },
    { id: 'tnic', s: 't', k: [], ob: 'nic', jm: 'Nic nesvítí', u: 'zkus', sv: 1, n: 'Nejde zapnout', t: 'Do trouby nejspíš nejde proud.', kr: ['Podívej se, jestli nevypadl jistič trouby.', 'Zkus, jestli v kuchyni jde něco jiného na elektřinu.'], w: 'nejde zapnout nesvítí mrtvá tma jistič proud' },
    { id: 'tkour', s: 't', k: [], ob: 'kour', jm: 'Kouř', u: 'doma', n: 'Kouří se z trouby', t: 'Něco se uvnitř pálí. Hlavně neotvírej dvířka, vzduch by oheň rozfoukal.', kr: ['Nech dvířka zavřená.', 'Vypni troubu.', 'Vypni i její jistič.', 'Hoří to dál? Odejdi a volej 150.'], w: 'kouř hoří oheň smrdí spálenina dým' },
    /* ---------- myčka ---------- */
    { id: 'm18', s: 'm', k: ['E:18'], u: 'doma', sv: 1, n: 'Neteče do ní voda', t: 'Myčka čeká na vodu. Někdy místo kódu svítí jen kohoutek.', kr: ['Otevři naplno kohoutek s vodou, většinou je pod dřezem.', 'Narovnej přívodní hadici.', 'Pomohlo to? Pusť program znovu.', 'Nepomohlo? Dospělý ji vypne, zavře vodu, odšroubuje hadici a vyčistí v ní sítko.'], w: 'voda neteče nenapouští kohoutek přívod kohoutek svítí nebere' },
    { id: 'm22', s: 'm', k: ['E:22'], u: 'doma', n: 'Ucpané sítko', t: 'Na dně je sítko plné zbytků a voda neodteče.', kr: ['Vyndej dolní koš.', 'Kulaté sítko otoč, vytáhni a opláchni.', 'Vrať ho a otoč, až budou šipky proti sobě.', 'Pusť program znovu.'], w: 'sítko sítka filtr voda neodteče ucpané zbytky' },
    { id: 'm24', s: 'm', k: ['E:24'], u: 'doma', sv: 1, n: 'Voda nemůže odtéct', t: 'Odpadní hadice je ucpaná nebo zlomená, případně nesedí kryt čerpadla.', kr: ['Podívej se pod dřez, jestli není odpadní hadice zlomená.', 'Vyčisti sítko.', 'Uvolněný kryt čerpadla pod sítkem domáčkni, až cvakne.'], w: 'odpad odtok hadice voda stojí neodčerpává nevypouští sifon' },
    { id: 'm25', s: 'm', k: ['E:25'], u: 'doma', sv: 1, n: 'Zaseknuté čerpadlo', t: 'V čerpadle uvízl kousek něčeho, třeba střep nebo párátko.', kr: ['Vytáhni myčku ze zásuvky.', 'Vyndej koš i sítko a houbou vysaj vodu.', 'Nadzvedni kryt čerpadla a vyndej, co tam nepatří.', 'Kryt zacvakni a vrať sítko.'], b: 'Můžou tam být střepy. Tohle je práce pro dospělého.', w: 'čerpadlo zablokované střep bručí hučí voda' },
    { id: 'm12', s: 'm', k: ['E:12'], u: 'doma', sv: 1, n: 'Usazené vápno', t: 'Topení uvnitř je obalené vodním kamenem.', kr: ['Pusť prázdnou myčku s odvápňovačem do myčky.', 'Doplň sůl.', 'Zkontroluj nastavení tvrdosti vody.'], w: 'vápno vodní kámen topení odvápnit neohřívá' },
    { id: 'm14', s: 'm', k: ['E:14', 'E:15'], u: 'servis', n: 'Myčka hlídá vytopení', t: 'Uvnitř se dostala voda tam, kam nemá. Myčka proto přívod zavřela.', kr: VENM, w: 'voda teče uniká vytopila louže aquastop podlaha' },
    { id: 'm16', s: 'm', k: ['E:16'], u: 'servis', n: 'Voda teče pořád', t: 'Do myčky teče voda, i když nemá.', kr: VENM, w: 'voda teče nepřestává pořád napouští ventil' },
    { id: 'm27', s: 'm', k: ['E:27'], u: 'zkus', n: 'Slabý proud', t: 'V zásuvce je nízké napětí. Myčka je v pořádku.', kr: ['Zapoj ji rovnou do zdi, ne přes prodlužovačku.', 'Zkus to později.', 'Vrací se to? Zavolej elektrikáře, ne servis myček.'], w: 'elektřina proud napětí zásuvka' },
    { id: 'mjiny', s: 'm', k: [], re: '^E([0-2]\\d|30)$', vz: 'E:05', jm: 'E:01 až E:30', u: 'zkus', sv: 1, n: 'Jiná porucha', t: 'Tenhle kód návod nevysvětluje, je určený pro servis.', kr: ['Vypni myčku a vytáhni ji ze zásuvky.', 'Počkej aspoň 2 minuty, zapoj ji a zapni.', 'Vrátilo se to? Vypni ji a zavři vodu.'], w: 'porucha chyba error jiný kód' },
    { id: 'msul', s: 'm', k: [], ob: 'sul', jm: 'Svítí sůl', u: 'doma', n: 'Dochází sůl', t: 'Svítí písmeno S se šipkou.', kr: ['Vyndej dolní koš a dole odšroubuj víčko.', 'Nasyp sůl do myčky až po okraj.', 'Víčko pevně zašroubuj a hned pusť mytí.'], p: 'Dej tam jen sůl do myčky, nikdy prostředek.', w: 'sůl došla chybí svítí s šipka dosypat bílé skvrny ikona' },
    { id: 'mlest', s: 'm', k: [], ob: 'lest', jm: 'Svítí hvězdička', u: 'doma', n: 'Dochází leštidlo', t: 'Svítí hvězdička. Nádobí umyje, ale zůstanou na něm kapky.', kr: ['Na dvířkách otevři víčko vedle komory na tabletu.', 'Nalij leštidlo po značku max.', 'Rozlité utři a víčko zacvakni.'], w: 'leštidlo došlo chybí hvězdička svítí dolít ikona kapky' },
    { id: 'mvod', s: 'm', k: [], ob: 'kohout', jm: 'Svítí kohoutek', u: 'doma', sv: 1, n: 'Neteče do ní voda', t: 'Myčka nedostává vodu. Je to totéž co E:18.', kr: ['Otevři naplno kohoutek pod dřezem.', 'Narovnej přívodní hadici.', 'Pusť program znovu.'], w: 'kohoutek svítí voda neteče ikona přívod' },
    /* ---------- deska ---------- */
    { id: 'dh', s: 'd', k: ['H'], u: 'doma', n: 'Ještě pálí', t: 'Sklo má víc než 50 °C, i když je vypnuté.', kr: ['Nesahej na něj a nic na něj nepokládej.', 'Počkej, až H zmizí.'], w: 'horká pálí teplo svítí po vypnutí zbytkové' },
    { id: 'dn', s: 'd', k: ['⊔'], al: ['U'], jm2: 'čárka pod obloučkem', u: 'doma', n: 'Nevidí hrnec', t: 'Na ploše nic není, nebo je tam hrnec, který na indukci nefunguje.', kr: ['Postav hrnec přesně doprostřed.', 'Zkus na dno magnet. Nedrží? Vezmi jiný hrnec.', 'Dno musí mít aspoň 11 cm.'], w: 'hrnec bliká symbol nevidí nepozná u podtržené pánev miska oblouček' },
    { id: 'dl', s: 'd', k: ['L'], u: 'doma', n: 'Dětská pojistka', t: 'Deska je zamčená, aby ji nikdo nezapnul omylem.', kr: ['Zapni desku.', 'Podrž 3 vteřiny kteroukoliv číslici a pusť ji.', 'Pomalu přejeď prstem po liště zprava doleva.'], p: 'Máš na to 10 vteřin.', w: 'zamčená zámek nejde zapnout nereaguje pojistka' },
    { id: 'dkl', s: 'd', k: [], ob: 'klic', jm: 'Svítí klíč', u: 'doma', n: 'Zamčený panel', t: 'Někdo zamkl tlačítka, většinou kvůli utírání.', kr: ['Klepni na klíč.'], w: 'klíč zámek nereaguje tlačítka blokování' },
    { id: 'du', s: 'd', k: ['u'], u: 'doma', n: 'Rozpouští', t: 'Plotna drží jemné teplo na máslo nebo čokoládu. Není to chyba.', kr: ['Chceš to zrušit? Klepni na vlnku.'], w: 'rozpouštění rozpustit vlnka jemné teplo' },
    { id: 'da', s: 'd', k: ['A'], u: 'doma', n: 'Nejdřív naplno', t: 'Plotna chvíli topí naplno a pak sama ubere. Není to chyba.', kr: ['Chceš to zrušit? Sniž stupeň, nebo podrž číslici plotny 3 vteřiny.'], w: 'rozehřátí ohřev automaticky' },
    { id: 'dp', s: 'd', k: ['P'], u: 'doma', n: 'Jede naplno', t: 'Je zapnutý nejsilnější stupeň. Není to chyba.', kr: ['Hlídej to. Voda na P uteče za chvilku.', 'Ubereš jiným číslem na liště.'], p: 'Po 5 minutách si deska ubere sama.', w: 'booster boost výkon naplno' },
    { id: 'dkap', s: 'd', k: [], ob: 'kapka1', jm: 'Svítí kapka', u: 'doma', n: 'Zanesený tukový filtr', t: 'Odsavač chce vyčistit filtr od mastnoty.', kr: ['Zvedni mřížku uprostřed a vyndej filtr.', 'Filtr dej do myčky, mřížku umyj v ruce.', 'Suché je vrať a podrž kapku 5 vteřin.'], w: 'kapka svítí tuk filtr odsavač digestoř mastný ikona' },
    { id: 'dctyr', s: 'd', k: [], ob: 'ctyr', jm: 'Svítí čtyřlístek', u: 'doma', n: 'Zanesený uhlíkový filtr', t: 'Filtr proti pachům je plný.', kr: ['Umyj ho v horké vodě bez prostředku.', 'Dvě hodiny ho suš v troubě nejvýš na 70 °C.', 'Vrať ho a podrž čtyřlístek 5 vteřin.'], w: 'čtyřlístek květina svítí uhlík pach filtr odsavač digestoř ikona' },
    { id: 'dpau', s: 'd', k: [], ob: 'pauza', jm: 'Hrnec s pauzou', u: 'doma', n: 'Deska má pauzu', t: 'Všechno je ztlumené a čeká.', kr: ['Podrž hrnec s pauzou vteřinu, až začne blikat.', 'Do 10 vteřin zmáčkni cokoliv.'], p: 'Po 10 minutách se deska vypne úplně.', w: 'pauza pozastavená čeká hrnec svítí' },
    { id: 'der03', s: 'd', k: ['ER03'], u: 'doma', n: 'Něco leží na panelu', t: 'Na tlačítkách je voda nebo hrnec, proto se deska vypnula.', kr: ['Sundej z panelu všechno.', 'Utři ho do sucha.', 'Zapni desku znovu.'], w: 'voda panel mokrý vypnula pípá tlačítka hrnec leží' },
    { id: 'der21', s: 'd', k: ['ER21'], u: 'doma', sv: 1, n: 'Přehřátá elektronika', t: 'Deska je uvnitř moc horká, tak se vypnula.', kr: ['Nech ji vychladnout.', 'Podívej se, jestli pod ní v šuplíku něco nebrání vzduchu.'], w: 'horká přehřátá vypnula teplota větrání' },
    { id: 'de2', s: 'd', k: ['E2'], u: 'doma', n: 'Moc horký hrnec', t: 'Plotna se vypnula, protože hrnec byl prázdný nebo se přehřál.', kr: ['Nech plotnu vychladnout.', 'Nikdy nehřej prázdný hrnec.', 'Vrací se to? Vezmi jiný hrnec.'], w: 'prázdný hrnec přehřátý pánev vypnula plotna' },
    { id: 'de3', s: 'd', k: ['E3'], u: 'doma', sv: 1, n: 'Nevhodný hrnec', t: 'Hrnec ztrácí magnetické dno a mohl by desku poškodit.', kr: ['Vezmi jiný hrnec.', 'Počkej 8 vteřin, kód zmizí sám.'], w: 'hrnec pánev magnet nevhodný starý' },
    { id: 'de6', s: 'd', k: ['E6'], u: 'zkus', sv: 1, n: 'Špatné napětí', t: 'Do desky nejde správná elektřina, proto se nezapne.', kr: ['Zkontroluj jistič desky.', 'Vrací se to? Zavolej elektrikáře nebo servis.'], w: 'elektřina proud napětí nezapne jistič' },
    { id: 'de8', s: 'd', k: ['E8'], u: 'zkus', sv: 1, n: 'Větráček se netočí', t: 'Chlazení desky je zanesené prachem nebo porouchané.', kr: ['Vypni desku a nech ji vychladnout.', 'Vyndej ze šuplíku pod ní všechno, co by mohlo překážet.', 'Zapni ji znovu.'], w: 'ventilátor větrák chlazení prach' },
    { id: 'dost', s: 'd', k: ['E4', 'E5', 'E7', 'E9', 'ER20', 'ER22', 'ER31', 'ER36', 'ER42', 'ER47', 'EA', 'EH'], zk: 1, u: 'zkus', sv: 1, n: 'Porucha desky', t: 'Deska našla chybu uvnitř.', kr: ['Vypni jistič desky.', 'Pár vteřin počkej a zapni ho.', 'Zapni desku znovu.'], w: 'porucha chyba error' },
    { id: 'dpip', s: 'd', k: [], ob: 'nic', jm: 'Pípne a nic neukáže', u: 'servis', n: 'Nefunguje odsavač', t: 'Deska při zapnutí pípne, žádný kód nesvítí a odsavač nejde.', kr: ['Uvolnil se kabel mezi deskou a odsavačem.', 'Zavolej servis.'], w: 'pípá pípne zapnutí odsavač digestoř nejde nejede nefunguje' },
    /* ---------- robot ---------- */
    { id: 'rkruh', s: 'r', k: [], ob: 'kruh', jm: 'Kroužek bliká', u: 'doma', n: 'Přehřátá nádoba', t: 'Dokud světelný kroužek bliká, je nádoba moc horká.', kr: ['Přečti si, co píše displej, a klepni na OK.', 'Nech ho vychladnout a na nádobu nesahej.'], w: 'bliká kroužek kolečko světlo horká přehřátá nádoba' },
    { id: 'rvyp', s: 'r', k: [], ob: 'nic', jm: 'Vypnul se sám', u: 'doma', n: 'Došla voda na páru', t: 'V nádobě nezbyla voda, teplota vyletěla a robot se pro jistotu vypnul.', kr: ['Vytáhni ho ze zásuvky.', 'Nech ho vychladnout.', 'Dolij vodu a pusť ho znovu.'], p: 'Na páru patří do nádoby litr vody, s košíkem půl litru.', w: 'vypnul zhasl pára voda přehřátí ochrana' },
    { id: 'rspi', s: 'r', k: [], ob: 'nic', jm: 'Displej zhasl', u: 'doma', n: 'Robot usnul', t: 'Po 5 minutách bez práce si jde lehnout. Není to chyba.', kr: ['Otoč regulátorem, probudí se.'], w: 'displej zhasl černý spí pohotovost vypnul' }
  ];
  /* servis: telefony z českých stránek výrobců (Bosch a Siemens), ostatní jen jménem */
  const STROJ = { t: ['Trouba', 'Siemens', '251 095 042'], m: ['Myčka', 'Bosch', '251 095 043'], d: ['Deska', 'Faber', ''], r: ['Robot', 'Monsieur Cuisine', ''] };

  /* ===================== hry a otázky ===================== */
  const NAST = [['Uvařit vodu na těstoviny', 'P', 'Naplno. Až začne vřít, ubereš na 6.'], ['Usmažit steak', '9', 'Pánev musí být rozpálená, ať maso zasyčí.'], ['Rozpustit čokoládu', '1', 'Čokoláda se rychle připálí. Proto úplně nejmíň.'], ['Vařit těstoviny, když už voda vře', '6', 'Vodu stačí jen udržet ve varu.'], ['Udělat omeletu', '7', 'Lehké smažení. Na víc by zhnědla.'], ['Dodělat rýži pod poklicí', '3', 'Rýže dojde pomalu, víc by ji připálilo.'], ['Vařit brambory', '5', 'Mírný var. Prudký by je rozbil.'], ['Usmažit maso na pánvi', '8', 'Hodně, ale ne tolik jako na steak.'], ['Ohřát párky, voda nesmí vřít', '3', 'Ve vroucí vodě prasknou.'], ['Palačinky', '7', 'Rozpálená pánev a střední plamen, jak by řekla babička.']];
  const NEBEZ = [
    ['Na pánvi chytil olej.', ['Přikryju ho poklicí', 'Uhasím ho vodou', 'Odnesu pánev ven'], 0, 'Voda by vybuchla v páru a rozhodila hořící olej po kuchyni.'],
    ['Z trouby jde kouř.', ['Nechám ji zavřenou a vypnu', 'Otevřu ji a podívám se', 'Naliju dovnitř vodu'], 0, 'Čerstvý vzduch by oheň rozfoukal.'],
    ['Deska je vypnutá, ale svítí H.', ['Ještě pálí, nesahám', 'Je to chyba, volám servis', 'Můžu ji utřít'], 0, 'H znamená víc než 50 stupňů.'],
    ['Otvíráš dvířka horké trouby.', ['Stojím bokem a počkám na páru', 'Skloním se, ať vidím dovnitř', 'Otevřu je naráz'], 0, 'První vyjde horká pára.'],
    ['Na liště desky je rozlitá voda.', ['Vypnu desku a utřu ji', 'Vařím dál', 'Posunu na ni hrnec'], 0, 'Mokrý panel se nedá ovládat. Deska se sama vypne s kódem ER03.'],
    ['Myčka zrovna jede a ty máš hrnek.', ['Pootevřu a pár minut počkám', 'Prudce otevřu', 'Vytáhnu ji ze zásuvky'], 0, 'Uvnitř je horká voda a pára.'],
    ['Slíváš brambory.', ['Naklápím hrnec od sebe', 'Naklápím hrnec k sobě', 'Nesu ho přes celý byt'], 0, 'Pára jde na druhou stranu než ty.'],
    ['V robotu je horká polévka.', ['Mixuju ji programem Mixování', 'Zmáčknu turbo', 'Vyndám víko a mixuju'], 0, 'Turbo by horkou polévku vystříklo. Robot ho nad 60 °C ani nepustí.'],
    ['Do dřezu s pěnou jde ostrý nůž.', ['Nechám ho na lince', 'Hodím ho na dno', 'Zapíchnu ho do houby'], 0, 'V pěně ho nikdo neuvidí.'],
    ['Smažíš řízky a někdo zvoní.', ['Vypnu desku a pak jdu', 'Doběhnu tam, je to minuta', 'Dám pánev na 9, ať je to hotové'], 0, 'Od rozpáleného oleje se neodchází.']
  ];
  const { bank, fixed } = QUIZ, cv = t => (t === 'mc' ? 'Vyber správnou odpověď.' : 'Pravda, nebo ne?'), mc = (t, x) => bank(t, cv('mc'), x, { sh: true }), tf = (t, x) => fixed(t, cv('tf'), ['ano', 'ne'], x);
  const TOP = {
    dqtr: { t: 'Trouba', d: 'Výška, ohřev a minuty', items: [...mc('dqtr', `
Odkud se v troubě počítají výšky? | odspodu/odshora/od prostředku/je to jedno | odspodu | Jednička je úplně dole a pětka úplně nahoře.
Kam dáš plech s cukrovím? | do výšky 3/na dno trouby/do výšky 5/do výšky 1 | do výšky 3 | Nízké pečivo patří doprostřed. Na dno nesmí nikdy nic.
Který ohřev umí péct dva plechy naráz? | 4D horký vzduch/velkoplošný gril/dolní ohřev/mírný ohřev | 4D horký vzduch | Větrák rozežene teplo na oba.
Pečeš mraženou pizzu. Co vybereš? | coolStart, do studené trouby/gril na 3/dolní ohřev/mírný ohřev | coolStart, do studené trouby | Nic se nepředehřívá. Teplotu najdeš na obalu.
V receptu je 180 až 200 °C. Čím začneš? | nižší teplotou/vyšší teplotou/200 a pak ubrat/naplno | nižší teplotou | Upeče se rovnoměrněji. Když bude bledé, příště přidáš.
Jak poznáš, že je bábovka hotová? | špejle vyjde čistá/voní/je tmavá/drží tvar | špejle vyjde čistá | Píchni ji do nejvyššího místa.
Koláč je nahoře moc tmavý. Co příště? | dát ho o výšku níž/dát ho o výšku výš/přidat 20 °C/zapnout gril | dát ho o výšku níž | A trochu ubrat stupně a péct déle.
Co uděláš, aby se trouba po 30 minutách sama vypnula? | zmáčknu hodiny a nastavím Dobu trvání/podržím klíč/nic, vypne se vždycky/nastavím minutku | zmáčknu hodiny a nastavím Dobu trvání | Minutka jen zazvoní, ale troubu nevypne.
Co udělá tlačítko s vlnkami? | rychle troubu rozehřeje/pustí gril/vyčistí ji/zapne větrání kuchyně | rychle troubu rozehřeje | Až pípne, dáš jídlo dovnitř.`), ...tf('dqtr', `
Alobal na dno trouby je dobrý nápad. | ne | Teplo se pod ním zadrží a poškodí smalt.
Když otevřeš dvířka, trouba přestane hřát. | ano | Zavřeš je a jede dál.
U grilu mají být dvířka pootevřená. | ne | Griluje se se zavřenými dvířky.`)], h: 'Výšky se počítají odspodu a začíná se nižší teplotou.', rules: ['Výška 1 je dole, 5 nahoře. Vysoké věci do 2, nízké do 3.', 'Jeden plech: horní/dolní. Dva plechy: 4D horký vzduch.', 'Mražené: coolStart a studená trouba.', 'Doba trvání troubu vypne, minutka ne.'] },
    dqmy: { t: 'Myčka', d: 'Kam co a který program', items: [...mc('dqmy', `
Kam patří hrnce? | do dolního koše/do horního koše/do zásuvky/na dvířka | do dolního koše | Dole stříká voda nejsilněji.
Kam patří skleničky? | do horního koše/do dolního koše/do zásuvky/do myčky nesmí | do horního koše | Nahoře je proud jemnější.
Jak dáš do koše hrnek? | dnem nahoru a šikmo/dnem dolů/naležato na talíř/je to jedno | dnem nahoru a šikmo | Voda z něj steče a nezůstane kaluž.
Který program je nejúspornější? | Eco 50°/Intenzivní 70°/1h 65°/Sklo 40° | Eco 50° | Trvá nejdéle, ale bere nejmíň proudu.
Máš připálený pekáč. Co pustíš? | Intenzivní 70°/Sklo 40°/Předmytí/Eco 50° | Intenzivní 70° | Horká voda a víc síly.
Kam patří tableta? | naležato do suché komory/volně na dno/do zásuvky na příbory/do soli | naležato do suché komory | Komora se otevře sama v pravý čas.
Co do myčky nepatří? | dřevěné prkénko/hrnec z nerezu/porcelánový talíř/obyčejná sklenice | dřevěné prkénko | Dřevo nasákne a popraská.
Odkud myčku vyklízíš? | odspodu/odshora/odprostřed/je to jedno | odspodu | Z horního koše kape. Suché talíře dole by namokly.
Myčka hlásí E:22. Co uděláš? | vyčistím sítko/přidám sůl/zavolám hasiče/zavřu vodu | vyčistím sítko | Je plné zbytků a voda neodtéká.
Svítí písmeno S se šipkou. Co chybí? | sůl do myčky/leštidlo/tableta/voda | sůl do myčky | Kuchyňská sůl nestačí.`), ...tf('dqmy', `
Nádobí se má před myčkou opláchnout. | ne | Stačí shodit velké zbytky. Oplachování jen plýtvá vodou.
Do otvoru na sůl můžeš dát i prostředek. | ne | Zničil by změkčovač vody.
Ramena se musí volně točit. | ano | Zkus je rukou, než zavřeš dvířka.`)], h: 'Hrnce dolů, sklo nahoru, vyklízí se odspodu.', rules: ['Hrnce a talíře dolů, skleničky a hrnky nahoru, příbory do zásuvky.', 'Eco je úsporný, Intenzivní na připálené.', 'Tableta naležato do suché komory.', 'Vyklízí se odspodu.'] },
    dqde: { t: 'Varná deska', d: 'Stupně, hrnce a znaky', items: [...mc('dqde', `
Jak dlouho držíš vypínač, aby se deska zapnula? | 2 vteřiny/půl minuty/stačí se dotknout/10 vteřin | 2 vteřiny | Když pak 20 vteřin nic neuděláš, zase zhasne.
Na čem uvaříš vodu nejrychleji? | na P/na 9/na 5/na 1 | na P | Naplno, nejdéle 5 minut. A s poklicí.
Co dáš na 1? | čokoládu na rozpuštění/steak/hranolky/vodu na čaj | čokoládu na rozpuštění | Připálí se snadno, proto nejmíň.
Co znamená H na vypnuté desce? | sklo ještě pálí/je hotovo/chybí hrnec/je to hodina | sklo ještě pálí | Má víc než 50 °C.
Jak poznáš hrnec na indukci? | na dno drží magnet/je lehký/má poklici/je barevný | na dno drží magnet | Nebo má na dně značku cívky.
Kam postavíš hrnec? | přesně doprostřed plotny/na okraj/na panel/mezi plotny | přesně doprostřed plotny | Musí zakrýt značku na skle.
Deska hlásí ER03. Co se stalo? | na panelu je voda nebo hrnec/rozbil se větrák/došel proud/je zamčená | na panelu je voda nebo hrnec | Utři ho do sucha a zapni znovu.
Kdy se rozjede odsavač? | sám, když vaříš/až ho zapne dospělý/jen v noci/nikdy | sám, když vaříš | Svítí u něj jasné A.
Co se stane s cukrem, který vyteče na horké sklo? | zničí ho, když se neseškrábne/sám zmizí/nic/zhasne deska | zničí ho, když se neseškrábne | Musí pryč ještě zahorka, škrabkou. To udělá dospělý.`), ...tf('dqde', `
Na desku si můžeš odložit lžíci nebo poklici. | ne | Kov se na indukci rozpálí.
Prázdný hrnec se na desce hřát nesmí. | ano | Přehřeje se a poškodí se on i deska.
Hořící olej se hasí vodou. | ne | Nikdy. Vypnout a přikrýt poklicí.`)], h: 'Vypínač 2 vteřiny, H znamená horké.', rules: ['Vypínač 2 vteřiny, číslice plotny, stupeň na liště.', '1 rozpouští, 5 vaří brambory, 7 smaží palačinky, P vaří vodu.', 'H znamená, že sklo pálí.', 'Olej se hasí poklicí, nikdy vodou.'] },
    dqro: { t: 'Robot', d: 'Skládání, meze a páry', items: [...mc('dqro', `
Co patří do nádoby úplně první? | nože/odměrka/víko/voda | nože | Bez nich by nádoba dole tekla.
Do kolika litrů se smí nádoba naplnit? | do 3 litrů/až po okraj/do 5 litrů/do 1 litru | do 3 litrů | Na mixování nejvýš 2,5 litru.
Je nastavená teplota. Na jaký stupeň jde robot? | nejvýš na 3/nejvýš na 10/jen na 0/na 7 | nejvýš na 3 | Horké jídlo by jinak stříkalo.
K čemu je zpětný chod? | míchá a neseká/jede rychleji/váží/ohřívá | míchá a neseká | Kousky zůstanou celé.
Kolik vody patří do nádoby na vaření v páře? | 1 litr/1 lžíce/3 litry/žádná | 1 litr | S košíkem stačí půl litru.
Jak dlouho smí robot v kuse hníst těsto na chleba? | nejvýš 4 minuty/půl hodiny/10 vteřin/hodinu | nejvýš 4 minuty | Pak musí půl hodiny odpočívat.
Kdy nejde turbo? | když je jídlo horké/když je studené/v neděli/s ledem | když je jídlo horké | Nad 60 °C je zamčené.
Čím zatlačíš jídlo ze stěn? | špachtlí od robota/prstem/nožem/lžící za chodu | špachtlí od robota | A jen když robot stojí.
Jak dlouho poběží mrkvové smoothie? | 2 minuty/10 vteřin/15 minut/1 vteřinu | 2 minuty | Na měkký banán stačí minuta.
Co z robota nesmí do myčky? | základna s displejem/nože/víko/odměrka | základna s displejem | Tu jen otřeš vlhkým hadříkem.`), ...tf('dqro', `
Podle návodu smí robota používat děti samy. | ne | Návod to zakazuje. Vař s ním s dospělým.
Po mixování se má 10 vteřin počkat, než se otevře víko. | ano | Uvnitř se to ještě točí a stříká.
Nože se drží jen za plastovou část. | ano | Čepele jsou velmi ostré.`)], h: 'Nejdřív nože, s teplotou nejvýš stupeň 3.', rules: ['Pořadí: nože, nádoba, suroviny, víko, odměrka.', 'S teplotou stupeň 1 až 3, zpětný chod neseká.', 'Na páru litr vody.', 'Děti jen s dospělým.'] }
  };
  const CHS = [{ t: 'Kuchyň', d: 'Trouba, myčka, deska a robot', topics: ['dqtr', 'dqmy', 'dqde', 'dqro'] }];
  const KEYS = { dqtr: ['trouba', 'péct', 'plech', 'gril'], dqmy: ['myčk', 'nádobí', 'tableta'], dqde: ['deska', 'plotna', 'indukce', 'hrnec'], dqro: ['robot', 'monsieur', 'mixovat'] };

  return { OHR, OPOR, NAD, TSK, PEC, HOT, NT, PM, FM, KAM, VEC, NEM, NM, TVR, STU, VSK, VAR, ND, PAN, ZVUK, HRN, DILY, PRR, SEK, PARA, SMO, POM, NR, OHEN, BEZ, POT, KODY, STROJ, NAST, NEBEZ, TOP, CHS, KEYS };
})();
