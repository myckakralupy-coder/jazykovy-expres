/* Rodinný expres – Hodinky: slovníček dílů, závady do dílny a otázky ke kvízu. */
'use strict';
const HodData = (() => {
  const { bank, fixed } = QUIZ;
  /* díl: název, jednou větou, kapitola */
  const DIL = {
    mala: ['Malá ručička', 'Ukazuje hodiny. Kolem dokola jí to trvá dvanáct hodin.', 'dvanact'], velka: ['Velká ručička', 'Ukazuje minuty. Kolem dokola jí to trvá hodinu.', 'dvanact'], vterinovka: ['Vteřinovka', 'Kolem dokola oběhne za minutu.', 'kolecka'],
    sklicko: ['Sklíčko', 'Chrání ručičky. U dražších hodinek je ze safíru, ten se skoro nepoškrábe.', 'rozloz'], rucicky: ['Ručičky', 'Každá sedí na jiné trubičce, jedna v druhé.', 'rozloz'], cifernik: ['Ciferník', 'Ploška s čísly a čárkami. Pod ní je schovaný strojek.', 'rozloz'], strojek: ['Strojek', 'Srdce hodinek. Točí ručičkami přesně podle času.', 'rozloz'], pouzdro: ['Pouzdro', 'Kovový kryt, který drží všechno pohromadě a nepustí dovnitř prach.', 'rozloz'], dno: ['Dno', 'Zadní víčko. Tudy se hodinář dostane ke strojku.', 'rozloz'], reminek: ['Řemínek', 'Drží hodinky na ruce.', 'rozloz'], korunka: ['Korunka', 'Knoflík na boku. Točením natahuješ péro, povytažením nastavuješ čas.', 'kolecka'],
    pero: ['Péro', 'Dlouhý stočený ocelový pásek. V něm je uložená síla.', 'pero'], bubinek: ['Bubínek', 'Kulatá krabička s pérem uvnitř. Na kraji má zuby a točí prvním kolečkem.', 'pero'], klicek: ['Klíček', 'Tímhle natahuješ péro. V hodinkách na ruku to dělá korunka.', 'pero'], hridelka: ['Hřídelka', 'Na ní je zaháknutý vnitřní konec péra.', 'pero'], zapadka: ['Západka', 'Pustí natahování jen jedním směrem. To je to cvakání.', 'pero'], pastorek: ['Pastorek', 'Malé kolečko s pár zuby. Velké kolo ho roztočí rychle.', 'pero'], vrtulka: ['Vrtulka', 'V hodinkách není. Tady jen ukazuje, že péro něco pohání.', 'pero'], rohatka: ['Rohatka', 'Kolečko nahoře na bubínku. Natahuje péro.', 'kolecka'], natahovaci: ['Natahovací kolečko', 'Přenese točení korunky na rohatku.', 'kolecka'],
    stredni: ['Střední kolo', 'Otočí se jednou za hodinu. Sedí na něm velká ručička.', 'kolecka'], treti: ['Třetí kolo', 'Prostředník. Zrychlí otáčení osmkrát.', 'kolecka'], vterinove: ['Vteřinové kolo', 'Otočí se jednou za minutu. Sedí na něm vteřinovka.', 'kolecka'], krokove: ['Krokové kolo', 'Má patnáct šikmých zubů. Kotva ho pouští po půlce zubu.', 'krok'], kotva: ['Kotva', 'Houpe se sem a tam. Pokaždé jeden zub pustí a druhý chytí.', 'krok'], palety: ['Rubínové palety', 'Dva umělé rubíny. Jsou tvrdé a hladké, zub po nich krásně klouže.', 'krok'], kolik: ['Doraz', 'Kolíček, o který se kotva opře.', 'krok'], impuls: ['Rubínový kolík', 'Sedí na setrvačce. Přehodí kotvu a kotva ho postrčí.', 'krok'],
    setrvacka: ['Setrvačka', 'Těžký kroužek, který se houpe sem a tam. Udává rytmus.', 'setrvacka'], vlasek: ['Vlásek', 'Pružinka tenčí než vlas. Vrací setrvačku pořád zpátky.', 'setrvacka'], mustek: ['Můstek', 'Drží horní konec osičky setrvačky.', 'setrvacka'], kamen: ['Rubínové ložisko', 'Dírka v umělém rubínu, ve které se točí osička. Skoro se neodírá.', 'krok'], deska: ['Základní deska', 'Drží všechna kolečka na svém místě.', 'rozloz'], kruh: ['Čísla', 'Aby bylo vidět dovnitř, zbyl z ciferníku jen kroužek.', 'rozloz'],
    trubka: ['Trubička velké ručičky', 'Dole má dvanáct zubů.', 'dvanact'], stridave: ['Střídavé kolo', 'Zpomalí otáčení třikrát a potom ještě čtyřikrát.', 'dvanact'], hodinove: ['Hodinové kolo', 'Otočí se jednou za dvanáct hodin. Sedí na něm malá ručička.', 'dvanact'],
    rotor: ['Rotor', 'Půlkruh z těžkého kovu. Při pohybu ruky se houpe a natahuje péro.', 'automat'], prevod: ['Převodové kolečko', 'Z rychlého houpání udělá pomalé a silné natahování.', 'automat'],
    baterka: ['Baterka', 'Dává proud. Vydrží asi dva až tři roky.', 'baterka'], krystal: ['Krystal křemene', 'Maličká ladička. Pod proudem se chvěje 32 768krát za vteřinu.', 'baterka'], cip: ['Čip', 'Počítá chvění krystalu a jednou za vteřinu pošle proud.', 'baterka'], spoj: ['Destička s vodiči', 'Vede proud z baterky k čipu, krystalu a cívce.', 'baterka'], civka: ['Cívka', 'Tenký měděný drát namotaný dokola. Když jím teče proud, je z ní magnet.', 'baterka'], stator: ['Jádro', 'Železo, které přivede magnetismus od cívky k rotůrku.', 'baterka'], rotorek: ['Rotůrek', 'Maličký magnet. Každou vteřinu udělá půl otáčky.', 'baterka'], kolecka: ['Kolečka', 'Půl otáčky rotůrku zpomalí na jeden dílek vteřinovky.', 'baterka']
  };
  /* dílna: závada, příznak, správná odpověď je první */
  const ZAV = [
    { id: 'nenat', t: 'V pondělí ráno stojí', p: 'Natahovací hodinky ležely celý víkend na stole. Teď mlčí a vteřinovka se nehne.', sc: ['hstrojek', {}], S: { nat: 0, jede: false }, o: ['Nejsou natažené', 'Mají vybitou baterku', 'Je rozbité sklíčko'], w: 'Natažené péro vydrží asi dva dny. Stačí zatočit korunkou.', nat: 1 },
    { id: 'baterka', t: 'Vteřinovka skáče po čtyřech', p: 'Vteřinovka chvíli stojí a potom přeskočí čtyři dílky najednou. Čas ale ukazují správně.', sc: ['hquartz', {}], S: { slaba: 1 }, o: ['Dochází baterka', 'Zaschl olej', 'Praskl vlásek'], w: 'Schválně! Čip šetří proud a tím dává vědět, že je čas na novou baterku.' },
    { id: 'magnet', t: 'Najednou se předbíhají', p: 'Mechanické hodinky ležely u reproduktoru. Od té doby se za den předběhnou o deset minut.', sc: ['hkrok', {}], S: { v: 3.4, cil: 130 }, o: ['Zmagnetoval se vlásek', 'Dochází baterka', 'Upadla malá ručička'], w: 'V reproduktoru je magnet. Závity vlásku se k sobě přilepí, vlásek je kratší a kmitá rychleji. Hodinář ho za chvilku odmagnetuje.' },
    { id: 'olej', t: 'Každý měsíc pomalejší', p: 'Starší mechanické hodinky se opožďují čím dál víc. Setrvačka se houpe jen kousek.', sc: ['hkrok', {}], S: { v: .8, cil: 62 }, o: ['Zaschl olej', 'Je moc natažené péro', 'Špatně nastavený čas'], w: 'Osičky se točí v kapičce oleje. Za pár let zaschne. Hodinář strojek rozebere, umyje a znovu namaže.' },
    { id: 'automat', t: 'Automat se zastavil', p: 'Hodinky bez baterky i bez natahování. Dědeček byl týden nemocný a hodinky ležely v zásuvce.', sc: ['hautomat', {}], S: { nat: .02 }, o: ['Nikdo s nimi nehýbal', 'Je prasklý rotor', 'Došel krystal'], w: 'Automat natahuje pohyb ruky. Stačí si ho zase vzít, nebo ho párkrát natáhnout korunkou.' },
    { id: 'peroP', t: 'Korunka se protáčí', p: 'Natahuješ a natahuješ, ale odpor neroste a hodinky nejdou.', sc: ['hpero', {}], S: { nat: 0 }, tocit: 1, o: ['Prasklé péro', 'Vybitá baterka', 'Zaschlý olej na ručičkách'], w: 'Péro prasklo, takže není co napínat. Hodinář dá nové.' },
    { id: 'rucky', t: 'Zastaví se vždycky v 6:30', p: 'Hodinky jdou, ale vždycky když se velká ručička potká s malou, zastaví se.', sc: ['hrucicky', {}], S: { fi: 6.5 * 360 }, drh: 1, o: ['Ručičky o sebe zavadí', 'Dochází baterka', 'Je studený strojek'], w: 'Jedna je ohnutá a drhne o druhou. Hodinář ji pinzetou srovná.' },
    { id: 'voda', t: 'Pod sklíčkem je mlha', p: 'Po koupání je sklíčko zevnitř zamlžené.', sc: ['hrozloz', {}], mlha: 1, o: ['Natekla dovnitř voda', 'Zmagnetoval se vlásek', 'Je moc natažené péro'], w: 'Hned k hodináři. Za pár dní by kolečka začala rezavět.' }
  ];

  const cv = t => (t === 'mc' ? 'Vyber správnou odpověď.' : 'Pravda, nebo ne?'), mc = (t, x) => bank(t, cv('mc'), x, { sh: true }), tf = (t, x) => fixed(t, cv('tf'), ['ano', 'ne'], x);
  const A1 = mc('hqc', `
Co ukazuje malá ručička? | hodiny/minuty/vteřiny/dny | hodiny | Malá je pomalá. Kolem dokola jí to trvá dvanáct hodin.
Velká ručička je na trojce. Kolik je to minut? | 15/3/30/13 | 15 | Tři krát pět je patnáct.
Malá je mezi osmičkou a devítkou. Kolik je hodin? | osm/devět/sedm/deset | osm | Platí číslo, které už malá minula.
Velká ručička je na devítce. Kolik je to minut? | 45/9/40/50 | 45 | Devět krát pět je čtyřicet pět.
Kde je velká ručička, když je přesně celá hodina? | na dvanáctce/na šestce/na trojce/u malé ručičky | na dvanáctce | Nahoře začíná každá nová hodina.
Je 4:55. Kde je malá ručička? | těsně před pětkou/přesně na čtyřce/na jedenáctce/těsně za pětkou | těsně před pětkou | Za pět minut bude pět, tak je malá skoro u pětky.
Kolik minut je mezi dvěma sousedními čísly? | 5/1/10/12 | 5 | Číslic je dvanáct a 12 krát 5 je 60.
Je 2:30. Kde stojí malá ručička? | v půlce mezi dvojkou a trojkou/přesně na dvojce/na šestce/přesně na trojce | v půlce mezi dvojkou a trojkou | Velká ujela půlku kola, malá půlku cesty k trojce.`);
  const A2 = tf('hqc', `
Když velká ručička oběhne celé kolo, uplyne hodina. | ano | Jedno kolo je 60 minut.
Malá ručička přeskakuje z čísla na číslo. | ne | Posouvá se pomalu a pořád. Proto je většinou mezi čísly.
Čárky mezi čísly jsou po jedné minutě. | ano | Mezi čísly jsou čtyři čárky, další je už číslo.`);
  const B1 = mc('hqs', `
Kolik je na mobilu, když je půl osmé? | 7:30/8:30/7:15/8:15 | 7:30 | Jdeme k osmé a jsme v půlce cesty.
Kolik je na mobilu, když je čtvrt na tři? | 2:15/3:15/2:45/3:45 | 2:15 | Čtvrtina cesty ke třetí.
Kolik je na mobilu, když je tři čtvrtě na jednu? | 12:45/1:45/12:15/1:15 | 12:45 | Po dvanácté se jde k jedné. Tři čtvrtiny cesty jsou 45 minut.
Je 5:30. Jak se to řekne? | půl šesté/půl páté/půl sedmé/čtvrt na šest | půl šesté | Pět už bylo, jde se k šesté.
Je 8:55. Jak se to řekne? | za pět minut devět/za pět minut osm/půl deváté/čtvrt na devět | za pět minut devět | Do deváté chybí pět minut.
Kolik je, když je za pět minut půl čtvrté? | 3:25/4:25/3:35/3:55 | 3:25 | Půl čtvrté je 3:30 a pět minut chybí.
Kde je velká ručička, když je půl? | na šestce/na trojce/na devítce/na dvanáctce | na šestce | Šestka je přesně v půlce kola.
Kde je velká ručička, když je tři čtvrtě? | na devítce/na trojce/na šestce/na dvanáctce | na devítce | Tři čtvrtiny kola končí na devítce.
Kolik je na mobilu, když je čtvrt na jednu po obědě? | 12:15/13:15/12:45/11:15 | 12:15 | Dvanáct už bylo a k jedné jsme ujeli čtvrtinu.
Je 4:20. Jak se to řekne? | za deset minut půl páté/za deset minut půl čtvrté/čtvrt na pět/tři čtvrtě na pět | za deset minut půl páté | Půl páté je 4:30 a deset minut chybí.`);
  const C1 = mc('hqo', `
Kolik hodin ukazuje malá ručička, když je 17:00? | pět/sedm/čtyři/dvanáct | pět | 17 bez 12 je 5.
Jsou tři odpoledne. Kolik je na mobilu? | 15:00/13:00/3:00/16:00 | 15:00 | Odpoledne přičti dvanáct: 3 + 12.
Kolikrát za den oběhne malá ručička ciferník? | dvakrát/jednou/čtyřikrát/dvanáctkrát | dvakrát | Jedno kolo je 12 hodin, den jich má 24.
Vlak jede v 14:20, teď je 13:50. Kolik máš času? | 30 minut/70 minut/20 minut/50 minut | 30 minut | Do druhé zbývá 10 minut a potom ještě 20.
Film začíná ve čtvrt na devět večer. Kolik to je? | 20:15/21:15/19:45/20:45 | 20:15 | Čtvrt na devět je 8:15 a večer přičti 12.
Pizza se peče 25 minut. Dal jsi ji tam v 18:40. Kdy je hotová? | 19:05/18:65/19:15/18:55 | 19:05 | Do sedmé je 20 minut, zbývá ještě 5.
Je 23:00. Jak se to řekne? | jedenáct večer/jedna v noci/deset večer/tři ráno | jedenáct večer | 23 bez 12 je 11.
Hodina ve škole trvá 45 minut a začíná v 8:00. Kde je na konci velká ručička? | na devítce/na trojce/na šestce/na dvanáctce | na devítce | 45 děleno 5 je 9.`);
  const C2 = tf('hqo', `
Na ručičkových hodinách nepoznáš, jestli je ráno, nebo večer. | ano | Musíš se podívat z okna, nebo to vědět.
Půlnoc a poledne vypadají na ciferníku stejně. | ano | Obě ručičky jsou nahoře na dvanáctce.`);
  const D1 = mc('hqp', `
Kde je v natahovacích hodinkách uložená síla? | ve stočeném péru/v baterce/ve sklíčku/v ručičkách | ve stočeném péru | Stočený ocelový pásek se chce narovnat.
Co je bubínek? | krabička s pérem uvnitř/zvonek budíku/nejmenší kolečko/kryt na sklíčko | krabička s pérem uvnitř | Na kraji má zuby a točí prvním kolečkem.
Kolikrát rychleji se točí vteřinové kolo než střední? | 60krát/12krát/2krát/stejně | 60krát | Vteřinovka oběhne za minutu, velká ručička za hodinu.
Kolo s 80 zuby točí pastorkem s 10 zuby. Kolikrát se pastorek otočí za jednu otáčku kola? | 8krát/10krát/80krát/jednou | 8krát | 80 děleno 10 je 8.
Proč je malá ručička pomalejší než velká? | kolečka mezi nimi ji zpomalí dvanáctkrát/je těžší/má slabší baterku/je kratší | kolečka mezi nimi ji zpomalí dvanáctkrát | Nejdřív třikrát a potom ještě čtyřikrát. 3 krát 4 je 12.
Co je to cvakání při natahování? | západka skáče po zubech/praská péro/narážejí na sebe ručičky/zapíná se čip | západka skáče po zubech | Pustí péro jen jedním směrem, zpátky ne.
K čemu je korunka na boku? | natahuje péro a nastavuje čas/drží řemínek/chladí strojek/je jen na ozdobu | natahuje péro a nastavuje čas | Povytažená posouvá ručičky.
Jak dlouho běžně vydrží natažené péro? | asi dva dny/asi hodinu/asi měsíc/asi rok | asi dva dny | Proto se natahovací hodinky natahují každý den.`);
  const D2 = tf('hqp', `
Kdyby péro nic nebrzdilo, vytočilo by se za pár vteřin. | ano | Proto je v hodinkách krok, který pouští sílu po kouskách.
Velká a malá ručička sedí na stejné trubičce. | ne | Každá má svoji. Jedna je zasunutá v druhé, proto se točí různě rychle.`);
  const E1 = mc('hqk', `
Co dělá krok v hodinkách? | pouští kolečka po malých kouscích/počítá kroky na ruce/drží řemínek/svítí v noci | pouští kolečka po malých kouscích | Jeden zub se pustí, další se hned chytí.
Z čeho je slyšet tikání? | zuby narážejí na rubíny kotvy/ručičky narážejí na čísla/praská sklíčko/točí se korunka | zuby narážejí na rubíny kotvy | Tik je jeden rubín, tak druhý.
Co udává hodinkám rytmus? | setrvačka s vláskem/ciferník/korunka/řemínek | setrvačka s vláskem | Houpe se pořád stejně rychle jako houpačka.
Co se stane, když hodinář vlásek zkrátí? | hodinky půjdou rychleji/hodinky půjdou pomaleji/zastaví se/nic | hodinky půjdou rychleji | Kratší pružinka vrací setrvačku rychleji.
Proč jsou v hodinkách rubíny? | jsou tvrdé a hladké/aby byly drahé/svítí ve tmě/drží sklíčko | jsou tvrdé a hladké | Osičky a zuby po nich kloužou a neodřou se. Jsou umělé.
Kolikrát za vteřinu tikne náš model? | pětkrát/jednou/stokrát/třicetkrát | pětkrát | Novější hodinky tikají i osmkrát za vteřinu.
Co postrkuje setrvačku, aby se nezastavila? | zub krokového kola přes kotvu/magnet/vítr/ručičky | zub krokového kola přes kotvu | Při každém tiku dostane maličké šťouchnutí.`);
  const E2 = tf('hqk', `
Setrvačka potřebuje na velký i malý rozkmit skoro stejný čas. | ano | Díky vlásku. Proto jdou hodinky přesně, i když péro slábne.
Rubíny v hodinkách jsou vykopané v dolech. | ne | Vyrábějí se uměle a stojí pár korun.
Vlásek je tenčí než lidský vlas. | ano | Bývá silný asi tři setiny milimetru.`);
  const F1 = mc('hqb', `
Co udává rytmus v hodinkách na baterku? | krystal křemene/péro/setrvačka/ciferník | krystal křemene | Pod proudem se chvěje jako ladička.
Kolikrát za vteřinu se krystal zachvěje? | 32 768krát/60krát/tisíckrát/jednou | 32 768krát | Když to patnáctkrát rozpůlíš, vyjde přesně jedna.
Jak poznáš hodinky na baterku od natahovacích? | vteřinovka skáče po vteřinách/mají řemínek/mají čísla/jsou kulaté | vteřinovka skáče po vteřinách | V natahovacích se vteřinovka plynule plíží.
Co dělá v automatu rotor? | houpe se a natahuje péro/chladí strojek/ukazuje datum/točí vteřinovkou | houpe se a natahuje péro | Stačí hýbat rukou.
Co se stane, když automat necháš týden ležet? | zastaví se/rozbije se/předběhne se/vybije baterku | zastaví se | Nikdo ho nenatahuje a péro se vytočí.
Vteřinovka skáče po čtyřech vteřinách. Co to znamená? | dochází baterka/je prasklé péro/hodinky jdou rychleji/je zaschlý olej | dochází baterka | Čip tak šetří proud a dává vědět.
Které hodinky jdou přesněji? | na baterku/natahovací/oboje stejně/záleží na řemínku | na baterku | Rozejdou se asi o půl minuty za měsíc, mechanické i o pár minut.
Co udělá cívka, když jí teče proud? | stane se magnetem/rozsvítí se/zazvoní/roztočí krystal | stane se magnetem | Otočí maličký rotůrek o půl otáčky.`);
  const G1 = mc('hqh', `
Proč se ručičky točí zrovna doprava? | stejně se otáčel stín slunečních hodin/aby to bylo hezčí/kvůli magnetu/je to náhoda z roku 2000 | stejně se otáčel stín slunečních hodin | Na naší polovině Země jde stín kolíku doprava.
Jak starý je pražský orloj? | přes šest set let/asi sto let/asi dva tisíce let/asi padesát let | přes šest set let | Poprvé se o něm píše v roce 1410.
Kdo vymyslel kyvadlové hodiny? | Christiaan Huygens/Albert Einstein/Tomáš Baťa/Karel IV. | Christiaan Huygens | Holandský vědec v roce 1656.
Kdy se začaly prodávat první náramkové hodinky s krystalem? | na Vánoce 1969/v roce 1410/v roce 1800/v roce 2005 | na Vánoce 1969 | Vyrobila je japonská firma Seiko.
Čím se řídily hodiny úplně na začátku? | stínem slunce/baterkou/pérem/krystalem | stínem slunce | Sluneční hodiny měli už ve starém Egyptě.
Kolik dílků mívá obyčejný natahovací strojek? | asi 130/asi 10/asi 5 tisíc/asi 30 | asi 130 | Některé šroubky jsou menší než zrnko máku.
Které hodiny jsou nejpřesnější na světě? | atomové/kyvadlové/sluneční/přesýpací | atomové | Rozešly by se o vteřinu až za miliony let. Řídí se jimi i GPS.`);
  const G2 = tf('hqh', `
Tvůj mobil si čas bere z přesných hodin přes síť. | ano | Proto se sám srovná a přejde i na letní čas.
Kyvadlo houpe rychleji, když je kratší. | ano | Dlouhé kyvadlo se houpe pomalu, krátké rychle.`);
  const TOP = {
    hqc: { t: 'Čtení hodin', d: 'Malá, velká a čárky', items: [...A1, ...A2], h: 'Malá = hodiny, velká = minuty po pěti.', rules: ['Malá ručička ukazuje hodiny, velká minuty.', 'Mezi čísly platí hodina, kterou malá už minula.', 'Číslo pod velkou ručičkou krát pět jsou minuty.', 'Nová hodina začne, až velká dojede na dvanáctku.'] },
    hqs: { t: 'Čas slovy', d: 'Čtvrt, půl, tři čtvrtě a za pět minut', items: B1, h: 'Říká se, ke které hodině jdeme: půl páté je 4:30.', rules: ['Česky se říká, ke které hodině jdeme. Půl páté je 4:30.', 'Čtvrt na pět je 4:15, velká je na trojce.', 'Tři čtvrtě na pět je 4:45, velká je na devítce.', 'Za pět minut pět je 4:55.'] },
    hqo: { t: 'Odpoledne a kolik zbývá', d: '24 hodin a počítání času', items: [...C1, ...C2], h: 'Odpoledne přičti 12. Přes celou počítej nadvakrát.', rules: ['Odpoledne a večer se k hodině přičítá dvanáct. Tři odpoledne je 15:00.', 'Kolik zbývá: nejdřív do celé hodiny, potom zbytek.', 'Malá ručička oběhne ciferník dvakrát za den.'] },
    hqp: { t: 'Péro a kolečka', d: 'Kde se bere síla', items: [...D1, ...D2], h: 'Péro dává sílu, kolečka ji přenášejí a mění rychlost.', rules: ['Síla je ve stočeném péru uvnitř bubínku.', 'Velké kolo roztočí malý pastorek rychleji.', 'Mezi velkou a malou ručičkou jsou kolečka, která zpomalí dvanáctkrát.', 'Natažené péro vydrží asi dva dny.'] },
    hqk: { t: 'Tik a tak', d: 'Krok, kotva a setrvačka', items: [...E1, ...E2], h: 'Kotva pouští zub po zubu, rytmus drží setrvačka.', rules: ['Kotva pouští krokové kolo po půlce zubu. To je tik a tak.', 'Setrvačka s vláskem se houpe pořád stejně rychle a drží rytmus.', 'Kratší vlásek znamená rychlejší hodinky.', 'Umělé rubíny jsou tvrdé a hladké, proto se strojek neodře.'] },
    hqb: { t: 'Baterka a automat', d: 'Hodinky bez natahování', items: F1, h: 'Krystal se chvěje 32 768krát za vteřinu, automat natahuje ruka.', rules: ['V hodinkách na baterku drží rytmus krystal křemene.', 'Čip pošle jednou za vteřinu proud do cívky a ta pootočí kolečky.', 'Skákající vteřinovka = baterka, plynulá = péro.', 'Automat natahuje rotor, když hýbeš rukou.'] },
    hqh: { t: 'Zajímavosti', d: 'Orloj, slunce a atomové hodiny', items: [...G1, ...G2], h: 'Ručičky se točí doprava podle stínu slunečních hodin.', rules: ['Ručičky se točí doprava, protože tak šel stín slunečních hodin.', 'Pražský orloj je z roku 1410.', 'Nejpřesnější jsou atomové hodiny.'] }
  };
  const CHS = [{ t: 'Kolik je hodin', d: 'Čtení, slova a počítání', topics: ['hqc', 'hqs', 'hqo'] }, { t: 'Strojek', d: 'Co je uvnitř', topics: ['hqp', 'hqk', 'hqb', 'hqh'] }];
  const KEYS = { hqc: ['ručič', 'hodin', 'minut'], hqs: ['čtvrt', 'půl', 'tři čtvrtě'], hqo: ['odpoledne', 'kolik zbývá'], hqp: ['péro', 'kolečk', 'převod'], hqk: ['tik', 'setrvačk', 'kotv'], hqb: ['baterk', 'krystal', 'quartz', 'automat'], hqh: ['orloj', 'kyvadl'] };
  const OT = Object.values(TOP).flatMap(t => t.items);
  return { DIL, ZAV, TOP, CHS, KEYS, all: () => OT };
})();
