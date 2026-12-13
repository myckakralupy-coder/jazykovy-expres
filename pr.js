/* Jazykový expres – Přírodopis pro 7. ročník ZŠ (a opakování 6. ročníku)
   Podle učebnice Ekologický přírodopis pro 7. ročník, 1. část (Fortuna) a pracovních sešitů pro 6. a 7. ročník:
   strunatci, ryby, obojživelníci, plazi, ptáci; výtrusné rostliny, stavba rostlin, semenné rostliny, rostliny a lidé.
   U každé otázky je vysvětlení, u chyby i to, co zvolená možnost doopravdy je. Obrázky jsou vlastní kresby. Vše funguje offline. */
'use strict';
const PRIRODOPIS = (() => {
  const { P, shuffle, bank, build } = QUIZ;
  const B = (t, task, text) => bank(t, task, text, { sh: true });
  const Q = 'Vyber správnou odpověď.';

  /* ===================== I. Strunatci a ryby ===================== */
  const STRUN = B('strun', Q, `
Co mají všichni strunatci aspoň v některém období života? | strunu hřbetní/peří/krunýř/plíce | strunu hřbetní | Struna hřbetní je pružná tyčinka podél hřbetu. U obratlovců ji nahradila páteř.
Čím je u obratlovců nahrazena struna hřbetní? | páteří z obratlů/krunýřem/žebry/chrupavčitou tyčí | páteří z obratlů | Páteř je složená z obratlů a chrání míchu. Odtud název obratlovci.
Který živočich má strunu hřbetní celý život a nemá lebku? | kopinatec/kapr/žába/mihule | kopinatec | Kopinatec plžovitý patří k bezlebečným. Žije zahrabaný v písku moří.
U pláštěnců (sumek) má strunu hřbetní jen… | larva/dospělec/samec/samice | larva | Larva sumky má strunu v ocasu, dospělá sumka přisedlá na dně ji ztratí.
Co chrání mozek obratlovců? | lebka/páteř/žebra/pánev | lebka | Obratlovci mají vnitřní kostru – lebka chrání mozek, páteř míchu.
Kolik tříd obratlovců rozlišujeme? | sedm/tři/pět/deset | sedm | Kruhoústí, paryby, ryby, obojživelníci, plazi, ptáci a savci.
Která skupina NEPATŘÍ mezi obratlovce? | hmyz/ptáci/obojživelníci/paryby | hmyz | Hmyz je bezobratlý – patří mezi členovce. Má vnější kostru z chitinu.
Kteří obratlovci mají stálou tělesnou teplotu? | ptáci a savci/ryby a plazi/obojživelníci a plazi/všichni obratlovci | ptáci a savci | Ptáci a savci jsou teplokrevní. Ostatní mají teplotu podle okolí.
Jak se jmenuje dutina, ve které leží mícha? | páteřní kanál/lebka/hrudník/žaberní štěrbina | páteřní kanál | Obratle tvoří kanál, ve kterém je chráněná mícha.
Kde žijí kopinatci a sumky? | v moři/ve sladkých vodách/na souši/v jeskyních | v moři | Bezlebeční i pláštěnci jsou mořští živočichové.`);

  const KRUH = B('kruh', Q, `
Proč se mihulím říká kruhoústí? | mají kruhovitá ústa bez čelistí/mají kruhové šupiny/plavou v kruhu/mají kruhové ploutve | mají kruhovitá ústa bez čelistí | Ústa slouží jako přísavka. Kruhoústí nemají čelisti.
Jak se živí mihule mořská? | přisaje se k rybě a živí se její krví a tkání/filtruje plankton/loví hmyz na hladině/spásá řasy | přisaje se k rybě a živí se její krví a tkání | Je to cizopasník ryb.
Která mihule žije v našich potocích? | mihule potoční/mihule mořská/mihule říční/mihule jezerní | mihule potoční | Je chráněná. Její larva žije několik let zahrabaná v bahně.
Z čeho mají paryby kostru? | z chrupavky/z kosti/z vápníkových destiček/nemají kostru | z chrupavky | Paryby (žraloci, rejnoci) mají chrupavčitou kostru, ryby kostěnou.
Které skupině patří žraloci a rejnoci? | parybám/rybám/savcům/kruhoústým | parybám | Paryby mají chrupavčitou kostru a žaberní štěrbiny bez skřelí.
Co paryby na rozdíl od ryb nemají? | plynový měchýř/žábry/ploutve/zuby | plynový měchýř | Bez plynového měchýře by klesaly ke dnu – pomáhají si pohybem a velkými játry s tukem.
Čím je pokryta kůže žraloků? | drobnými šupinami podobnými zubům/peřím/hladkými kostěnými šupinami/rohovými štítky | drobnými šupinami podobnými zubům | Kůže žraloka je drsná jako smirkový papír.
Čím se živí žralok velrybí – největší ryba na světě? | planktonem/tuleni/delfíny/korály | planktonem | Žralok velrybí a žralok obrovský filtrují vodu a živí se drobnými živočichy.
Jaký tvar těla mají rejnoci? | plochý s velkými prsními ploutvemi/protáhlý jako had/kulovitý/válcovitý s dlouhým ocasem a ploutvemi na hřbetě | plochý s velkými prsními ploutvemi | Rejnoci žijí u dna. Někteří mají jedový trn nebo elektrické orgány.
Jak se rozmnožují paryby? | mají vnitřní oplození/kladou jikry do vody/dělí se/rodí larvy na souši | mají vnitřní oplození | Na rozdíl od většiny ryb mají paryby vnitřní oplození, některé rodí živá mláďata.`);

  const RYBY = B('ryby', Q, `
Čím dýchají ryby? | žábrami/plícemi/kůží/vzdušnými vaky | žábrami | Žábry jsou chráněné skřelemi. Ryba nabírá vodu ústy a vypouští ji pod skřelemi.
Co kryje žábry ryby? | skřele/šupiny/ploutve/kůže | skřele | Skřele (skřelová víčka) jsou kostěné destičky po stranách hlavy.
K čemu rybám slouží plynový měchýř? | ke vznášení ve vodě/k dýchání/k trávení/k vylučování | ke vznášení ve vodě | Rybě pomáhá udržet se v určité hloubce bez námahy.
K čemu slouží postranní čára? | vnímá pohyb a tlak vody/dýchá/vylučuje sliz/ukládá tuk | vnímá pohyb a tlak vody | Ryba díky ní pozná překážky i kořist i v kalné vodě.
Kolik oddílů má srdce ryby? | dva – síň a komoru/tři/čtyři/jeden | dva – síň a komoru | Srdcem ryby protéká jen odkysličená krev, kterou žene do žaber.
Které ploutve jsou párové? | prsní a břišní/hřbetní a ocasní/řitní a hřbetní/jen ocasní | prsní a břišní | Nepárové ploutve jsou hřbetní, řitní a ocasní.
Která ploutev rybu hlavně pohání dopředu? | ocasní/hřbetní/prsní/břišní | ocasní | Ostatní ploutve slouží hlavně k udržení rovnováhy a řízení.
Z čeho mají ryby kostru? | z kosti/z chrupavky/z chitinu/z vápence | z kosti | Ryby jsou kostnaté. Chrupavčitou kostru mají paryby.
Jak se jmenují vajíčka ryb? | jikry/mlíčí/potěr/snůška | jikry | Samice klade jikry, samec je polévá mlíčím – oplození je vnější, ve vodě.
Co je potěr? | malé rybky čerstvě vylíhnuté z jiker/samčí pohlavní buňky/rybí šupiny/ryby na výtěr | malé rybky čerstvě vylíhnuté z jiker | Z jiker se líhne plůdek – potěr.
Jak se nazývá rozmnožování ryb, kdy kladou jikry? | tření (výtěr)/tok/líhnutí/svlékání | tření (výtěr) | Ryby se třou většinou na jaře, kapr v pozdním jaře.
Jakou teplotu těla mají ryby? | proměnlivou – podle teploty vody/stálou asi 37 °C/stálou asi 41 °C/vždy 0 °C | proměnlivou – podle teploty vody | Ryby jsou studenokrevné (přesněji „proměnlivě teplé“).
Čím je pokryto tělo ryb? | šupinami a slizem/peřím/rohovými štítky/holou kůží | šupinami a slizem | Sliz snižuje tření ve vodě a chrání před nemocemi.`);

  const SLADK = B('sladk', Q, `
Která ryba se u nás nejvíc chová v rybnících? | kapr obecný/štika obecná/pstruh obecný/úhoř říční | kapr obecný | Kapr je hlavní rybniční ryba, výlovy jsou na podzim.
Která dravá ryba má protáhlé tělo a velkou tlamu plnou zubů? | štika obecná/kapr obecný/lín obecný/plotice obecná | štika obecná | Štika číhá v rostlinách a bleskově vyrazí na kořist.
Která je největší sladkovodní ryba u nás? | sumec velký/kapr obecný/štika obecná/candát obecný | sumec velký | Sumec dorůstá přes 2 metry, má dlouhé vousy a nemá šupiny.
Která ryba potřebuje čisté chladné potoky bohaté na kyslík? | pstruh obecný/kapr obecný/lín obecný/karas obecný | pstruh obecný | Pstruh má červené tečky a žije v horních tocích řek.
Která ryba se tře daleko v Sargasovém moři? | úhoř říční/losos obecný/kapr obecný/štika obecná | úhoř říční | Mladí úhoři pak připlouvají zpět do evropských řek.
Která ryba žije v moři a na tření táhne proti proudu do řek? | losos obecný/úhoř říční/candát obecný/okoun říční | losos obecný | Losos se vrací tam, kde se vylíhl. Úhoř táhne opačně – z řek do moře.
Která ryba je býložravá a vysazuje se, aby čistila vodu od rostlin? | amur bílý/štika obecná/sumec velký/okoun říční | amur bílý | Amur pochází z Asie. U nás se většinou nemnoží.
Který dravec má ostnitou hřbetní ploutev a tmavé pruhy na bocích? | okoun říční/kapr obecný/lín obecný/úhoř říční | okoun říční | Okoun žije v hejnech a loví menší rybky.
Která ryba je zelenavá, slizká a žije v bahnitých vodách? | lín obecný/pstruh obecný/losos obecný/lipan podhorní | lín obecný | Lín snese i vodu s málem kyslíku.
Která ryba má červené oči a je u nás velmi hojná? | plotice obecná/sumec velký/úhoř říční/candát obecný | plotice obecná | Plotice je drobná ryba, potrava dravých ryb.
Které pásmo řeky je u pramenů, v chladné a rychlé vodě? | pstruhové/cejnové/parmové/lipanové | pstruhové | Od pramene k dolnímu toku: pstruhové, lipanové, parmové a cejnové pásmo.
Které pásmo řeky je na dolním toku s pomalou teplejší vodou? | cejnové/pstruhové/lipanové/parmové | cejnové | V pomalé teplé vodě žijí cejn, kapr, štika nebo sumec.
Který dravec ze skupiny okounovitých se loví pro chutné maso? | candát obecný/kapr obecný/amur bílý/plotice obecná | candát obecný | Candát je příbuzný okouna a žije hlavně v údolních nádržích a řekách.`);

  const MORSK = B('morsk', Q, `
Která mořská ryba žije v obrovských hejnech a prodává se jako slaneček nebo zavináč? | sleď obecný/treska obecná/platýs velký/tuňák obecný | sleď obecný | Sleď se loví hlavně v severních mořích.
Z jater které ryby se získává rybí tuk s vitamínem D? | tresky/kapra/štiky/sledě | tresky | Treska obecná se loví i na rybí filé a rybí prsty.
Která ryba má ploché tělo a obě oči na jedné straně hlavy? | platýs velký/makrela obecná/tuňák obecný/sleď obecný | platýs velký | Platýs leží na dně na boku – mladý platýs má oči normálně po stranách.
Který rybník je největší v Česku? | Rožmberk/Máchovo jezero/Lipno/Černé jezero | Rožmberk | Rožmberk na Třeboňsku postavil Jakub Krčín v 16. století. Lipno je přehrada.
Kde je u nás nejvíce rybníků? | na Třeboňsku/v Krkonoších/na Ostravsku/v Praze | na Třeboňsku | Jihočeské rybníky se stavěly hlavně v 15. a 16. století.
Kdo postavil rybník Rožmberk? | Jakub Krčín z Jelčan/Karel IV./Petr Parléř/Jan Žižka | Jakub Krčín z Jelčan | Krčín byl regent rožmberského panství v 16. století.
Proč je dobré jíst ryby? | obsahují bílkoviny, vitamín D a zdravé tuky/obsahují hodně cukru/mají hodně vlákniny/obsahují vitamín C | obsahují bílkoviny, vitamín D a zdravé tuky | Rybí tuk obsahuje omega-3 mastné kyseliny prospěšné srdci a mozku.
Kdy se u nás konají výlovy rybníků? | hlavně na podzim/v zimě pod ledem/na jaře/v létě | hlavně na podzim | Na podzim se rybníky vypouštějí a ryby se loví do sítí.
Co ohrožuje ryby v mořích? | nadměrný rybolov a znečištění/chladná voda/velké vlny/mořské řasy | nadměrný rybolov a znečištění | Některé druhy (tuňáci, tresky) byly vyloveny tak, že jich výrazně ubylo.
Která velká a rychlá mořská ryba se často prodává v konzervách? | tuňák obecný/kapr obecný/lín obecný/pstruh obecný | tuňák obecný | Tuňák je vytrvalý plavec, plave rychlostí desítek kilometrů za hodinu.`);

  /* ===================== II. Obojživelníci ===================== */
  const OBOJZ = B('obojz', Q, `
Proč se obojživelníci tak jmenují? | žijí ve vodě i na souši/mají dvoje oči/mají dva páry nohou/jsou samec i samice zároveň | žijí ve vodě i na souši | Larvy žijí ve vodě, dospělci většinou na souši u vody.
Čím dýchají dospělí obojživelníci? | plícemi a kůží/jen žábrami/vzdušnými vaky/skřelemi | plícemi a kůží | Proto musí mít kůži stále vlhkou.
Čím dýchají pulci? | žábrami/plícemi/kůží a plícemi/vzdušnicemi | žábrami | Pulec žije ve vodě jako ryba, plíce se mu vyvinou až při proměně.
Jakou kůži mají obojživelníci? | holou, vlhkou a slizkou/pokrytou šupinami/pokrytou peřím/suchou s krunýřem | holou, vlhkou a slizkou | Kožní žlázy vylučují sliz, u některých i jedovaté látky.
Kolik oddílů má srdce obojživelníků? | tři – dvě síně a komoru/dva/čtyři/jeden | tři – dvě síně a komoru | V komoře se okysličená a odkysličená krev částečně mísí.
Jak se jmenuje přeměna pulce v žábu? | proměna (metamorfóza)/svlékání/líhnutí/tření | proměna (metamorfóza) | Pulec ztratí žábry a ocas, vyrostou mu nohy a plíce.
Co dělají obojživelníci v zimě? | upadají do zimní strnulosti/odlétají na jih/zůstávají aktivní/vylézají na sníh | upadají do zimní strnulosti | Jsou studenokrevní – zimu přečkají zahrabaní v bahně nebo pod kameny.
Jaká vajíčka kladou obojživelníci? | bez skořápky, v rosolovitém obalu/s tvrdou vápenitou skořápkou/s kožovitou skořápkou/nekladou vajíčka | bez skořápky, v rosolovitém obalu | Vajíčka by na souši vyschla, proto je kladou do vody.
Kolik našich druhů obojživelníků je zvláště chráněných? | skoro všechny/žádný/jen jeden/jen ropucha | skoro všechny | Téměř všechny naše druhy jsou zvláště chráněné – ubývá jim míst k rozmnožování.
V jakém pořadí probíhá vývoj žáby? | vajíčko – pulec – pulec s nohama – žabka – žába/vajíčko – žabka – pulec – žába/pulec – vajíčko – žába/vajíčko – larva – kukla – žába | vajíčko – pulec – pulec s nohama – žabka – žába | Kukla se vyskytuje jen u hmyzu s proměnou dokonalou.
Které nohy narostou pulci jako první? | zadní/přední/všechny najednou/žádné | zadní | Pak přední nohy a nakonec zmizí ocas.
Co ohrožuje obojživelníky? | vysoušení mokřadů a provoz na silnicích/chladné zimy/ptáci/dlouhé deště | vysoušení mokřadů a provoz na silnicích | Na jaře táhnou k vodě – proto se staví zábrany a přenášejí se přes silnice.`);

  const OCAS = B('ocas', Q, `
Který obojživelník je černý se žlutými skvrnami? | mlok skvrnitý/čolek obecný/ropucha obecná/rosnička zelená | mlok skvrnitý | Pestré zbarvení varuje – kůže vylučuje jedovatý sekret.
Kde žije mlok skvrnitý? | ve vlhkých listnatých lesích u potoků/v rybnících/na suchých stráních/v jeskyních | ve vlhkých listnatých lesích u potoků | Je aktivní hlavně v noci a po dešti.
Jak se rozmnožuje mlok skvrnitý? | samice rodí larvy do potoka/klade vajíčka na souš/klade šňůry vajíček/dělí se | samice rodí larvy do potoka | Mladí mloci se vyvíjejí v samici a do vody se rodí jako larvy se žábrami.
Který obojživelník má samce s hřebenem na hřbetě v době rozmnožování? | čolek obecný/skokan hnědý/ropucha obecná/kuňka obecná | čolek obecný | Na jaře žijí čolci ve vodě, samci mají svatební šat s hřebenem.
Do které skupiny patří mloci a čolci? | obojživelníci ocasatí/obojživelníci bezocasí/plazi/ryby | obojživelníci ocasatí | Mají ocas po celý život. Žáby a ropuchy jsou bezocasí.
Čím se čolci liší od ještěrek? | mají holou vlhkou kůži bez šupin/mají šupiny/kladou vejce se skořápkou/dýchají jen plícemi | mají holou vlhkou kůži bez šupin | Ještěrka je plaz se suchou šupinatou kůží.
Který čolek má oranžové břicho a žije i ve vyšších polohách? | čolek horský/čolek obecný/čolek velký/axolotl | čolek horský | Žije v tůních a horských jezírkách.
Který mexický obojživelník zůstává celý život larvou se žábrami? | axolotl/macarát/mlok skvrnitý/čolek velký | axolotl | Axolotl se rozmnožuje jako larva – chová se i v akváriích.
Který slepý ocasatý obojživelník žije v jeskyních? | macarát jeskynní/mlok skvrnitý/čolek obecný/axolotl | macarát jeskynní | Macarát žije v podzemních vodách, hlavně ve Slovinsku.
Čím se živí mloci a čolci? | drobnými živočichy – červy, hmyzem, plži/rostlinami/semeny/plankton filtrují | drobnými živočichy – červy, hmyzem, plži | Obojživelníci jsou masožraví.`);

  const BEZOC = B('bezoc', Q, `
Která žába má na prstech přísavné terčíky a šplhá po rostlinách? | rosnička zelená/ropucha obecná/skokan hnědý/kuňka obecná | rosnička zelená | Samec rosničky má velký hrdelní vak a hlasitě kváká.
Která žába má suchou bradavičnatou kůži a pomalu chodí? | ropucha obecná/rosnička zelená/skokan zelený/skokan hnědý | ropucha obecná | Ropucha má za očima jedové žlázy. Na jaře hromadně táhne k vodě.
Jak vypadá snůška ropuchy? | dlouhé šňůry vajíček/shluky vajíček/jednotlivá vajíčka s tvrdou skořápkou/vajíčka v pěně na listech | dlouhé šňůry vajíček | Skokani kladou vajíčka ve shlucích, ropuchy ve šňůrách.
Která žába má ohnivě zbarvené břicho? | kuňka obecná/skokan hnědý/ropucha obecná/rosnička zelená | kuňka obecná | Když je v ohrožení, ukáže pestré břicho – varování, že je jedovatá.
Která je u nás nejhojnější žába s tmavou skvrnou za okem? | skokan hnědý/skokan zelený/rosnička zelená/kuňka obecná | skokan hnědý | Skokan hnědý žije i daleko od vody, k vodě chodí jen na jaře.
Která žába žije stále ve vodě a hlasitě kváká s měchýřky po stranách hlavy? | skokan zelený/skokan hnědý/ropucha obecná/blatnice skvrnitá | skokan zelený | Měchýřky (rezonátory) zesilují jeho kvákání.
Jak loví žáby hmyz? | vymrštěním lepkavého jazyka/zuby/přísavkami/jedem | vymrštěním lepkavého jazyka | Jazyk je u žab přirostlý vpředu, takže ho rychle vymrští.
K čemu mají skokani dlouhé zadní nohy s plovacími blánami? | ke skákání a plavání/k hrabání/ke šplhání/k chytání kořisti | ke skákání a plavání | Skokani jsou výborní skokani i plavci.
Která žába se přes den zahrabává do písku a páchne po česneku? | blatnice skvrnitá/rosnička zelená/skokan zelený/kuňka obecná | blatnice skvrnitá | Česnekový pach ji chrání před predátory.
Do které skupiny patří žáby a ropuchy? | obojživelníci bezocasí/obojživelníci ocasatí/plazi/paryby | obojživelníci bezocasí | Dospělí bezocasí obojživelníci ocas nemají – ztratí ho při proměně.
Proč se ropuchám pomáhá přes silnice? | na jaře hromadně táhnou k vodě, kde se narodily/přes zimu hledají potravu/stěhují se do jeskyní/utíkají před dravci | na jaře hromadně táhnou k vodě, kde se narodily | Na silnicích jich tisíce zahynou – staví se zábrany a podchody.`);

  /* ===================== III. Plazi ===================== */
  const PLAZI = B('plazi', Q, `
Jakou kůži mají plazi? | suchou, se šupinami nebo štítky/holou a slizkou/pokrytou peřím/pokrytou srstí | suchou, se šupinami nebo štítky | Rohovinové šupiny chrání před vyschnutím. Plazi se svlékají.
Čím dýchají plazi? | plícemi/žábrami/kůží/plícemi a kůží | plícemi | Na rozdíl od obojživelníků nedýchají kůží – ta je suchá.
Jaká vejce kladou plazi? | s kožovitou skořápkou na souš/bez skořápky do vody/s tvrdou vápenitou skořápkou do hnízda na stromě/nekladou vejce | s kožovitou skořápkou na souš | Vejce nevyschnou, a tak se plazi nemusí kvůli rozmnožování vracet do vody.
Prochází mládě plaza proměnou? | ne, vypadá už jako dospělec/ano, jako pulec/ano, přes kuklu/ano, má žábry | ne, vypadá už jako dospělec | Plazi nemají larvy – líhne se malý plaz.
Kolik oddílů má srdce většiny plazů? | tři, komora má neúplnou přepážku/dva/čtyři/jeden | tři, komora má neúplnou přepážku | Úplně čtyřdílné srdce mají z plazů jen krokodýli.
Jakou teplotu těla mají plazi? | proměnlivou podle okolí/stálou asi 37 °C/stálou asi 41 °C/vždy chladnou pod 10 °C | proměnlivou podle okolí | Proto se plazi vyhřívají na slunci a zimu přečkají ve strnulosti.
Jak se plazi zbavují staré kůže? | svlékají se/kůže se odlupuje po kouskách jen u hadů/peří vypadává/kůži nemění | svlékají se | Had svlékne kůži vcelku – zbyde tzv. svlečka.
Ve kterém období žili dinosauři – příbuzní dnešních plazů? | ve druhohorách/v prvohorách/ve čtvrtohorách/v době ledové | ve druhohorách | Dinosauři vymřeli na konci druhohor asi před 66 miliony let.
Jak se plazi rozmnožují? | mají vnitřní oplození/samice klade jikry, samec je polévá/dělením/pučením | mají vnitřní oplození | Vnitřní oplození je přizpůsobení životu na souši.
Proč se plazi vyhřívají na slunci? | aby se zahřáli a mohli být aktivní/aby se opálili/aby odpařili vodu/aby našli potravu | aby se zahřáli a mohli být aktivní | Studenokrevní živočichové potřebují teplo z okolí.`);

  const ZELVY = B('zelvy', Q, `
Z čeho se skládá krunýř želvy? | z hřbetní a břišní části/jen ze šupin/z chrupavky/z peří | z hřbetní a břišní části | Krunýř srůstá s páteří a žebry – želva z něj nemůže „vylézt“.
Která želva je jediná původní u nás? | želva bahenní/želva nádherná/želva zelenavá/želva sloní | želva bahenní | Je velmi vzácná a přísně chráněná. Žije v tůních a mokřadech.
Proč je želva nádherná u nás nevítaná? | je to nepůvodní druh vypouštěný z akvárií/je jedovatá/ničí stromy/přenáší mor | je to nepůvodní druh vypouštěný z akvárií | Pochází z Ameriky a konkuruje původním živočichům.
Kam kladou vejce mořské želvy? | do písku na plážích/do vody na dno/na stromy/do hnízd ptáků | do písku na plážích | Vylíhlá mláďata pak běží do moře.
Kde žijí obří želvy sloní? | na Galapágách/v Česku/v Antarktidě/v Alpách | na Galapágách | Obří želvy se dožívají i přes 100 let.
Čím mají želvy čelisti místo zubů? | ostrými rohovými lištami/velkými špičáky/kostěnými zuby/přísavkou | ostrými rohovými lištami | Želvy nemají zuby – čelisti připomínají zobák.
Který plaz má čtyřdílné srdce? | krokodýl/želva/ještěrka/užovka | krokodýl | Krokodýli jsou nejbližší příbuzní ptáků, kteří mají také čtyřdílné srdce.
Který krokodýl má úzký a dlouhý čenich a žije v Indii? | gaviál indický/krokodýl nilský/aligátor severoamerický/kajman | gaviál indický | Úzkým čenichem loví ryby.
Jak se krokodýlí samice stará o mláďata? | hlídá snůšku a mláďata nosí v tlamě do vody/opustí vejce hned po snesení/krmí mláďata mlékem/nese vejce na zádech | hlídá snůšku a mláďata nosí v tlamě do vody | Péče o potomstvo je u plazů výjimečná.
Kde žije aligátor severoamerický? | v bažinách Severní Ameriky/v Nilu/v Indii/v Austrálii | v bažinách Severní Ameriky | Krokodýl nilský žije v Africe, gaviál v Indii.`);

  const SUPIN = B('supin', Q, `
Který náš had je jedovatý? | zmije obecná/užovka obojková/užovka stromová/užovka hladká | zmije obecná | Zmije je jediný jedovatý had u nás. Uštknutí je nebezpečné – rychle k lékaři.
Podle čeho poznáš zmiji obecnou? | klikatá čára na hřbetě a svislá zornice/žluté skvrny za hlavou/zelená barva/dlouhé uši | klikatá čára na hřbetě a svislá zornice | Užovky mají kulatou zornici.
Podle čeho poznáš užovku obojkovou? | dvě žluté skvrny za hlavou/klikatá čára na hřbetě/svislá zornice/zelené pruhy | dvě žluté skvrny za hlavou | Užovka obojková je nejedovatá, žije u vody a loví žáby a ryby.
Kdo je slepýš křehký? | beznohý ještěr/had/žížala/obojživelník | beznohý ještěr | Slepýš má pohyblivá víčka a umí odhodit ocas – to hadi neumí.
Jak se nazývá odhození ocasu ještěrkou nebo slepýšem? | autotomie/svlékání/metamorfóza/regenerace kůže | autotomie | Útočník se zabaví mrskajícím se ocasem a ještěrka uteče. Ocas jí částečně doroste.
Čím had čichá? | rozeklaným jazykem/nosem/ušima/kůží | rozeklaným jazykem | Jazyk sbírá pachy a přenáší je do čichového orgánu v patře.
Proč had dokáže spolknout kořist větší než jeho hlava? | má pružně spojené čelisti/má velké zuby/rozkousá ji/má roztažitelný žaludek ve tlamě | má pružně spojené čelisti | Čelisti se mohou roztáhnout a kořist se polyká vcelku.
Který náš had je nejdelší a umí lézt po stromech? | užovka stromová/zmije obecná/užovka obojková/užovka hladká | užovka stromová | Žije jen na několika teplých místech, třeba v Podyjí.
Jak se rozmnožuje zmije obecná? | rodí živá mláďata/klade vejce do písku/klade vejce do vody/dělí se | rodí živá mláďata | Vejce se vyvíjejí v těle samice a mláďata se rodí živá.
Který ještěr mění barvu a má vystřelovací jazyk? | chameleon/gekon/varan/slepýš | chameleon | Chameleon dokáže pohybovat každým okem zvlášť.
Který ještěr je největší na světě? | varan komodský/chameleon/gekon/leguán | varan komodský | Dorůstá až 3 metrů a žije v Indonésii.
Jak hroznýši a krajty zabíjejí kořist? | škrtí ji ve smyčkách těla/jedem/kousnutím do krku/utopí ji | škrtí ji ve smyčkách těla | Jsou to škrtiči, nejsou jedovatí.
Která ještěrka má samce se zelenými boky v době páření a je u nás nejhojnější? | ještěrka obecná/ještěrka zelená/ještěrka živorodá/slepýš křehký | ještěrka obecná | Ještěrka zelená je vzácnější a celá zelená.
Co dělat při uštknutí zmijí? | zůstat v klidu, končetinu znehybnit a vyhledat lékaře/ránu vyříznout a vysát/běžet co nejrychleji domů/přiložit led a nic neřešit | zůstat v klidu, končetinu znehybnit a vyhledat lékaře | Pohyb rozšiřuje jed v těle. Vysávání ani řezání se nedoporučuje.`);

  /* ===================== IV. Ptáci ===================== */
  const PTACI = B('ptaci', Q, `
Čím je pokryto tělo ptáků? | peřím/šupinami/srstí/holou kůží | peřím | Peří chrání před chladem a umožňuje let.
Proč mají ptáci duté kosti? | aby byli lehcí/aby lépe slyšeli/aby se do nich ukládal tuk/aby byli silnější | aby byli lehcí | Duté kosti jsou vyztužené přepážkami – lehké a pevné.
K čemu slouží hřeben na hrudní kosti ptáků? | připojují se k němu silné létací svaly/chrání srdce před ranami/ukládá se v něm vápník/pomáhá při trávení | připojují se k němu silné létací svaly | Létavým ptákům se tento hřeben říká kýl.
Čím je přeměněna přední končetina ptáka? | v křídlo/v ploutev/v drápy/v zobák | v křídlo | Ptáci chodí po zadních končetinách.
Kolik oddílů má srdce ptáků? | čtyři – dvě síně a dvě komory/tři/dva/jeden | čtyři – dvě síně a dvě komory | Okysličená a odkysličená krev se nemísí.
Jakou teplotu těla mají ptáci? | stálou, asi 40–42 °C/proměnlivou podle okolí/stálou, asi 30 °C/stálou, asi 37 °C | stálou, asi 40–42 °C | Ptáci jsou teplokrevní, mají vyšší teplotu než člověk.
Co mají ptáci místo zubů? | zobák/rohové lišty/přísavku/nic, potravu nejedí | zobák | Potravu nemohou rozkousat, drtí ji svalnatý žaludek.
Co je vole? | rozšířená část jícnu, kde se potrava hromadí a měkne/druh peří/část zobáku/mladý pták | rozšířená část jícnu, kde se potrava hromadí a měkne | Vole mají třeba holubi a slepice.
Proč polykají slepice drobné kamínky? | aby jim svalnatý žaludek lépe rozdrtil potravu/aby byly těžší/kvůli vápníku do vajec/omylem | aby jim svalnatý žaludek lépe rozdrtil potravu | Kamínky v žaludku nahrazují zuby.
K čemu slouží ptákům vzdušné vaky? | pomáhají dýchat a odlehčují tělo/ukládá se v nich potrava/zahřívají vejce/zesilují zpěv | pomáhají dýchat a odlehčují tělo | Vzduch proudí plícemi při nádechu i výdechu – ptáci tak získají dost kyslíku pro let.
Jaká vejce kladou ptáci? | s tvrdou vápenitou skořápkou/s kožovitou skořápkou/bez skořápky/nekladou vejce | s tvrdou vápenitou skořápkou | Ptáci na vejcích sedí a zahřívají je – inkubace.
Co drží žloutek uprostřed vejce? | poutka/skořápka/vzduchová komůrka/zárodečný terčík | poutka | Poutka jsou stočená vlákna bílku po stranách žloutku.
Ze které části vejce se vyvíjí mládě? | ze zárodečného terčíku/z bílku/ze skořápky/z poutek | ze zárodečného terčíku | Žloutek a bílek jsou zásoba potravy pro zárodek.
Kde je ve vejci vzduchová komůrka? | na tupém konci/na špičatém konci/uprostřed žloutku/ve skořápce na boku | na tupém konci | Mládě se ze vzduchové komůrky poprvé nadechne.
K čemu slouží vodním ptákům kostrční žláza? | maže peří, aby nepromáčelo/vylučuje jed/zahřívá vejce/láká samice | maže peří, aby nepromáčelo | Kachny si roztírají tuk ze žlázy zobákem po peří.`);

  const PTCHOV = B('ptchov', Q, `
Který pták je tažný a na zimu odlétá do Afriky? | vlaštovka obecná/sýkora koňadra/vrabec domácí/strakapoud velký | vlaštovka obecná | Tažní jsou i čáp bílý, rorýs, kukačka nebo jiřička.
Který pták je stálý a zůstává u nás celý rok? | sýkora koňadra/čáp bílý/rorýs obecný/kukačka obecná | sýkora koňadra | V zimě jí pomůže krmítko. Stálý je i vrabec nebo strakapoud.
Který pták k nám přilétá na zimu ze severu a východu? | havran polní/čáp bílý/vlaštovka obecná/rorýs obecný | havran polní | Velká hejna havranů na polích jsou zimní hosté.
Proč ptáci táhnou na zimu do teplých krajin? | v zimě by u nás nenašli dost potravy/nesnesou mráz na nohou/chtějí se opálit/v zimě se jim nechce zpívat | v zimě by u nás nenašli dost potravy | Hmyzožraví ptáci by v zimě neměli co jíst.
Podle čeho se ptáci orientují při tahu? | podle Slunce, hvězd a magnetického pole Země/jen podle silnic/podle vůně moře/náhodně | podle Slunce, hvězd a magnetického pole Země | Mnozí ptáci se vracejí přesně na místo, kde loni hnízdili.
Jak vědci zkoumají tah ptáků? | kroužkováním/pouze odhadem/zpěvem/podle peří na zemi | kroužkováním | Na nohu ptáka se připevní kroužek s číslem a adresou.
Proč ptáci zpívají? | vymezují si území a lákají samici/aby jim nebyla zima/aby našli potravu/protože mají hlad | vymezují si území a lákají samici | Svatebnímu chování ptáků se říká tok.
Jaká mláďata mají kur, kachna nebo bažant? | nekrmivá – opeřená, hned chodí/krmivá – holá a slepá/vylíhnou se pod vodou/žádná | nekrmivá – opeřená, hned chodí | Kuřata a kachňata hned po vylíhnutí běhají a hledají potravu.
Jaká mláďata mají pěvci, třeba sýkora? | krmivá – holá a slepá, rodiče je krmí/nekrmivá – hned běhají/opeřená a samostatná/vylíhnou se jako dospělci | krmivá – holá a slepá, rodiče je krmí | Mláďata zůstávají v hnízdě, dokud se neopeří.
Který pták klade vejce do cizích hnízd? | kukačka obecná/čáp bílý/sýkora koňadra/vlaštovka obecná | kukačka obecná | Mládě kukačky vyhodí z hnízda ostatní vejce a nevlastní rodiče ho krmí.
Který pták staví hnízdo z bláta pod okapy domů zvenku? | jiřička obecná/sýkora koňadra/strakapoud velký/skřivan polní | jiřička obecná | Vlaštovka staví otevřené hnízdo z bláta uvnitř stájí a chlévů.
Kde hnízdí sýkory a strakapoudi? | v dutinách stromů/na zemi/na skalách nad mořem/na vodě | v dutinách stromů | Sýkorám můžeme pomoci budkou.
Který pták hnízdí na zemi v poli? | skřivan polní/strakapoud velký/jiřička obecná/sýkora koňadra | skřivan polní | Skřivan zpívá vysoko ve vzduchu nad polem.
Jak se jmenuje svatební chování ptáků? | tok/tah/tření/kroužkování | tok | Tokají třeba tetřevi nebo holubi.`);

  const PTZOB = B('ptzob', Q, `
Jaký zobák a nohy mají dravci? | hákovitý zobák a silné drápy/plochý zobák a plovací blány/kuželovitý zobák a tenké nohy/dlouhý zobák a dlouhé nohy | hákovitý zobák a silné drápy | Drápy kořist uchopí, zobákem ji trhají.
K čemu slouží kachně plochý zobák s lištami na okraji? | cedí potravu z vody/louská semena/tesá do dřeva/trhá maso | cedí potravu z vody | Lišty (lamely) fungují jako cedník.
Jakou nohu má datel? | dva prsty dopředu a dva dozadu/tři prsty dopředu a plovací blánu/dlouhou brodivou/s tupými drápy na hrabání | dva prsty dopředu a dva dozadu | Takovou nohou se drží na kmeni, opírá se o tuhá ocasní pera.
Čím se živí pták s krátkým silným kuželovitým zobákem, třeba dlask? | semeny/rybami/masem/nektarem | semeny | Dlask tlustozobý rozlouskne i pecky třešní.
Kteří ptáci mají dlouhé nohy, krk a zobák a brodí se mělkou vodou? | brodiví – čáp, volavka/šplhaví – datel/hrabaví – slepice/pěvci – sýkora | brodiví – čáp, volavka | Volavka popelavá loví ryby a žáby.
Jaké nohy mají hrabaví ptáci, třeba slepice? | silné s tupými drápy k hrabání/s plovacími blánami/se dvěma prsty vzad/s ostrými zahnutými drápy | silné s tupými drápy k hrabání | Slepice hrabou v zemi a hledají semena a drobné živočichy.
Proč sovy loví v noci tak úspěšně? | mají velké oči, výborný sluch a tichý let/mají plovací blány/mají dlouhý zobák/vidí jen ve tmě, ve dne jsou slepé | mají velké oči, výborný sluch a tichý let | Měkké peří tlumí zvuk letu.
Co jsou vývržky sov? | vyvržené nestrávené chlupy a kosti kořisti/sovy mláďata/vajíčka/peří | vyvržené nestrávené chlupy a kosti kořisti | Z vývržků se dá zjistit, co sova jedla.
Čím se živí pták s tenkým špičatým zobákem, třeba červenka? | hmyzem/semeny/rybami/masem velkých zvířat | hmyzem | Tenký zobák je pinzeta na hmyz a pavouky.
Proč má vlaštovka krátký zobák, ale široká ústa? | chytá hmyz v letu/louská semena/cedí vodu/tesá do dřeva | chytá hmyz v letu | Stejně loví i rorýs nebo jiřička.
Co mají kachny mezi prsty? | plovací blány/drápy/peří/přísavky | plovací blány | Plovací blány fungují jako vesla.
Který pták má dlouhý tenký zobák a saje nektar? | kolibřík/dlask/orel/kachna | kolibřík | Kolibříci jsou nejmenší ptáci na světě a umějí se ve vzduchu zastavit.`);

  const PTZAST = B('ptzast', Q, `
Který pták je největší na světě a neumí létat? | pštros dvouprstý/tučňák císařský/orel skalní/labuť velká | pštros dvouprstý | Pštros žije v Africe a rychle běhá.
Který pták žije v Antarktidě a jeho křídla slouží jako ploutve? | tučňák císařský/pštros dvouprstý/čáp bílý/racek chechtavý | tučňák císařský | Samec zahřívá vejce na nohou pod kožní řasou.
Ze kterého ptáka pochází kur domácí? | z kura bankivského/z bažanta obecného/z koroptve polní/z tetřeva hlušce | z kura bankivského | Kur bankivský žije divoce v lesích jihovýchodní Asie.
Ze kterého ptáka pochází kachna domácí? | z kachny divoké/z husy velké/z labutě velké/z potápky roháče | z kachny divoké | Kačer kachny divoké má zelenou hlavu.
Který dravec je u nás nejhojnější a často krouží nad poli? | káně lesní/orel skalní/sokol stěhovavý/orel mořský | káně lesní | Káně loví hlavně hraboše.
Který pták je nejrychlejší na světě? | sokol stěhovavý/pštros dvouprstý/vlaštovka obecná/káně lesní | sokol stěhovavý | Při střemhlavém letu za kořistí dosáhne přes 300 km/h.
Který dravec se třepotá na místě nad polem a vyhlíží myši? | poštolka obecná/orel skalní/jestřáb lesní/káně lesní | poštolka obecná | Poštolka hnízdí i ve městech na budovách.
Která sova je u nás největší? | výr velký/puštík obecný/sova pálená/kalous ušatý | výr velký | Výr má pérová ouška a oranžové oči.
Která sova má bílý srdcovitý obličej a hnízdí ve věžích kostelů? | sova pálená/výr velký/puštík obecný/kalous ušatý | sova pálená | Sova pálená je u nás vzácná.
Který pták je modrooranžový, loví ryby střemhlavým skokem do vody? | ledňáček říční/kos černý/sojka obecná/strakapoud velký | ledňáček říční | Hnízdí v norách v hlinitých březích.
Který pták hnízdí na komínech a klape zobákem? | čáp bílý/volavka popelavá/labuť velká/havran polní | čáp bílý | Na zimu odlétá do Afriky.
Který pták je nejhojnějším datlem u nás, má červenou skvrnu pod ocasem? | strakapoud velký/datel černý/žluna zelená/brhlík lesní | strakapoud velký | Datel černý je největší náš šplhavec, celý černý s červeným temenem.
Který pták napodobuje hlasy, má modrá pírka na křídle a roznáší žaludy? | sojka obecná/straka obecná/kos černý/havran polní | sojka obecná | Zapomenuté žaludy vyklíčí – sojka tak pomáhá šířit duby.
Jak se pozná samec kosa černého? | je černý se žlutým zobákem/je hnědý s tečkami/má červenou hruď/má modrou hlavu | je černý se žlutým zobákem | Samice kosa je hnědá.
Který pták tráví téměř celý život v letu a má srpovitá křídla? | rorýs obecný/vrabec domácí/kur domácí/sýkora koňadra | rorýs obecný | Rorýs ve vzduchu loví, pije i spí.
Který pták je největší náš vodní pták s bílým peřím? | labuť velká/kachna divoká/husa velká/potápka roháč | labuť velká | Labuť se živí rostlinami pod vodou – noří krk.`);

  /* ===================== V. Výtrusné rostliny ===================== */
  const SOUSH = B('soush', Q, `
Co potřebovaly rostliny, aby mohly žít na souši? | pevnou oporu, vodivá pletiva a pokožku proti vysychání/plovací měchýře/žábry/krunýř | pevnou oporu, vodivá pletiva a pokožku proti vysychání | Ve vodě je nadnáší voda a nehrozí vyschnutí – na souši ano.
Čím se mechy přichycují k podkladu? | příchytnými vlákny (rhizoidy)/pravými kořeny/přísavkami/úponky | příchytnými vlákny (rhizoidy) | Mechy nemají pravé kořeny – vodu přijímají celým povrchem.
Jak se mechy rozmnožují? | výtrusy z tobolky/semeny z plodů/šiškami/cibulkami | výtrusy z tobolky | Výtrusnice (tobolka) roste na tenkém štětu.
Na čem roste tobolka mechu? | na štětu/na kořeni/na listu/na květu | na štětu | Štět s tobolkou vyrůstá ze zelené rostlinky mechu.
Mají mechy květy? | ne, nemají květy ani semena/ano, drobné bílé/ano, jen na jaře/ano, ale jen samčí | ne, nemají květy ani semena | Mechy, plavuně, přesličky a kapradiny jsou výtrusné rostliny.
Který mech tvoří rašeliniště a nasaje obrovské množství vody? | rašeliník/ploník obecný/bělomech sivý/porostnice | rašeliník | Z odumřelého rašeliníku vzniká rašelina.
Který náš mech je nejvyšší a roste ve vlhkých lesích? | ploník obecný/rašeliník/bělomech sivý/měřík | ploník obecný | Ploník dorůstá až 40 cm.
Proč jsou mechy důležité pro les? | zadržují vodu jako houba/vyrábějí dřevo/hubí škůdce/opylují stromy | zadržují vodu jako houba | Mech zadrží vodu po dešti a pomalu ji uvolňuje.
Co potřebují mechy k oplození? | vodu/vítr/hmyz/ptáky | vodu | Samčí buňky doplavou k samičím v kapce vody – proto mechy rostou na vlhkých místech.
Která rostlina patří k játrovkám? | porostnice mnohotvárná/ploník obecný/rašeliník/kapraď samec | porostnice mnohotvárná | Játrovky mají často plochou stélku podobnou lupenům.`);

  const KAPR = B('kapr', Q, `
Kde se na kapradině tvoří výtrusy? | ve výtrusnicových kupkách na rubu listů/v šiškách/v květech/v kořenech | ve výtrusnicových kupkách na rubu listů | Hnědé tečky na spodní straně listu jsou kupky výtrusnic.
Mají kapradiny semena? | ne, rozmnožují se výtrusy/ano, v šiškách/ano, v luscích/ano, v bobulích | ne, rozmnožují se výtrusy | Kapradiny nekvetou – „kvetoucí kapradí“ je jen pohádka.
Jak se jmenuje podzemní stonek kapradiny? | oddenek/hlíza/cibule/kořen | oddenek | Z oddenku každý rok vyrůstají nové listy.
Jak vypadá jarní lodyha přesličky rolní? | hnědá, bez zelené barvy, s výtrusnicovým klasem/zelená s přesleny větviček/s velkými žlutými květy/s šiškami | hnědá, bez zelené barvy, s výtrusnicovým klasem | Letní lodyha je zelená s přesleny větviček a provádí fotosyntézu.
Která výtrusná rostlina je plevelem polí a používá se jako léčivý čaj? | přeslička rolní/kapraď samec/plavuň vidlačka/ploník obecný | přeslička rolní | Přeslička obsahuje křemík – kdysi se jí drhlo nádobí.
Která rostlina má plazivou lodyhu a vidličnaté výtrusnicové klasy? | plavuň vidlačka/přeslička rolní/kapraď samec/osladič obecný | plavuň vidlačka | Plavuně jsou u nás vzácné a některé jsou chráněné.
Z čeho vzniklo černé uhlí? | z obrovských plavuní, přesliček a kapradin z prvohor/z mechů/z dinosaurů/z jehličnanů z druhohor | z obrovských plavuní, přesliček a kapradin z prvohor | Stromovité kapraďorosty tvořily v prvohorách (karbon) bažinné lesy.
Která kapradina má sladký oddenek a roste na skalách? | osladič obecný/kapraď samec/hasivka orlíček/papratka samičí | osladič obecný | Odtud jméno osladič.
Mají kapradiny na rozdíl od mechů vodivá pletiva a pravé kořeny? | ano/ne/jen kořeny/jen vodivá pletiva | ano | Proto mohou být mnohem větší než mechy.
Která velká kapradina roste na pasekách a má listy až 2 m dlouhé? | hasivka orlíček/osladič obecný/plavuň vidlačka/přeslička rolní | hasivka orlíček | Hasivka se rychle šíří oddenky.`);

  /* ===================== VI. Stavba rostlinného těla ===================== */
  const STAVBA = B('stavba', Q, `
Které orgány rostliny slouží k výživě a růstu (vegetativní)? | kořen, stonek, list/květ, plod, semeno/jen květ/jen plod | kořen, stonek, list | Květ, plod a semeno jsou orgány rozmnožovací (generativní).
Které orgány slouží k rozmnožování? | květ, plod a semeno/kořen a stonek/list a kořen/jen list | květ, plod a semeno | Z květu vzniká plod se semeny.
Kde v rostlině probíhá hlavně fotosyntéza? | v listech/v kořenech/v semenech/v kůře | v listech | V buňkách listů jsou chloroplasty se zeleným chlorofylem.
Co rostlina při fotosyntéze potřebuje? | oxid uhličitý, vodu a světlo/kyslík a tmu/jen vodu/cukr a kyslík | oxid uhličitý, vodu a světlo | Ze vzduchu bere oxid uhličitý, z půdy vodu, energii jí dodá světlo.
Co rostlina při fotosyntéze vyrábí? | cukr a kyslík/oxid uhličitý a vodu/jen vodu/dusík | cukr a kyslík | Kyslík uvolňuje do vzduchu – díky rostlinám můžeme dýchat.
Jak se jmenuje zelené barvivo rostlin? | chlorofyl/hemoglobin/karoten/melanin | chlorofyl | Chlorofyl zachycuje světelnou energii.
Dýchají rostliny? | ano, ve dne i v noci/ne, rostliny nedýchají/jen v noci/jen ve dne | ano, ve dne i v noci | Dýchání spotřebovává kyslík. Ve dne ale fotosyntéza vyrobí kyslíku víc.
Které pletivo vede vodu s minerálními látkami od kořene vzhůru? | dřevní část cévních svazků/lýková část/pokožka/kořenová čepička | dřevní část cévních svazků | Lýková část vede látky vyrobené v listech do ostatních částí.
Čím rostlina odpařuje vodu a vyměňuje plyny? | průduchy v listech/kořenovými vlásky/květy/semeny | průduchy v listech | Průduchy jsou hlavně na spodní straně listů.
Co je pletivo? | soubor buněk se stejnou stavbou a funkcí/jeden velký orgán/druh kořene/část květu | soubor buněk se stejnou stavbou a funkcí | Pletiva jsou krycí, vodivá, zpevňovací a základní.`);

  const KOREN = B('koren', Q, `
Jaké jsou hlavní úkoly kořene? | upevňuje rostlinu a nasává vodu s minerálními látkami/provádí fotosyntézu/láká opylovače/rozšiřuje semena | upevňuje rostlinu a nasává vodu s minerálními látkami | Kořen také vede vodu do stonku a často ukládá zásoby.
Čím kořen nasává vodu? | kořenovými vlásky/kořenovou čepičkou/průduchy/dřevem | kořenovými vlásky | Kořenové vlásky výrazně zvětšují povrch kořene.
Co chrání rostoucí vrchol kořene? | kořenová čepička/kořenové vlásky/kůra/pupen | kořenová čepička | Čepička se při prodírání půdou obrušuje a stále obnovuje.
Jaké kořeny mají trávy a obilí? | svazčité/hlavní kořen s postranními/vzdušné/příčepivé | svazčité | Svazčité kořeny mají jednoděložné rostliny.
Jaký kořen mají dvouděložné rostliny, třeba pampeliška? | hlavní kořen s postranními kořeny/svazčité kořeny/jen vzdušné kořeny/nemají kořen | hlavní kořen s postranními kořeny | Hlavní kořen sahá hluboko.
Ve kterém kořenu jsou uloženy zásoby, které jíme? | v mrkvi/v bramboru/v cibuli/v kedlubnu | v mrkvi | Brambor je stonková hlíza, cibule zkrácený stonek s dužnatými listy, kedluben ztloustlý stonek.
Jak se nazývá ztloustlý kořen řepy cukrové? | bulva/hlíza/cibule/oddenek | bulva | Z řepy cukrové se vyrábí cukr.
Jakými kořeny se břečťan přichytává ke zdi? | příčepivými/svazčitými/zásobními/vzdušnými dýchacími | příčepivými | Příčepivé kořeny rostou ze stonku.
Která rostlina má na kořenech hlízky s bakteriemi, které obohacují půdu dusíkem? | hrách (bobovité)/pšenice/smrk/tulipán | hrách (bobovité) | Bakterie v hlízkách váží dusík ze vzduchu.
Co je mykorhiza? | soužití hub s kořeny rostlin/nemoc kořenů/druh hlízy/kořenový vlásek | soužití hub s kořeny rostlin | Houba dodá rostlině vodu a minerály, rostlina houbě cukry.`);

  const STONEK = B('stonek', Q, `
Jak se nazývá dutý stonek s kolénky, typický pro trávy? | stéblo/stvol/lodyha/kmen | stéblo | Stéblo mají trávy a obilí.
Jak se nazývá bezlistý stonek, který nese květ (třeba u pampelišky)? | stvol/stéblo/lodyha/oddenek | stvol | Listy pampelišky jsou v přízemní růžici.
Jak se nazývá olistěný stonek bylin? | lodyha/stvol/stéblo/kmen | lodyha | Lodyhu má třeba kopřiva nebo hluchavka.
Co je brambor? | stonková hlíza/kořen/plod/cibule | stonková hlíza | Očka bramboru jsou pupeny – proto brambor není kořen.
Co je cibule z hlediska stavby rostliny? | zkrácený stonek s dužnatými listy/kořen/plod/květ | zkrácený stonek s dužnatými listy | Dole je ploché podpučí, z něj rostou kořeny i dužnaté šupiny.
Čím se rozrůstá jahodník? | šlahouny/oddenky/hlízami/cibulemi | šlahouny | Šlahoun je plazivý stonek, na jehož konci zakoření nová rostlinka.
Jak se nazývá podzemní stonek konvalinky nebo kosatce? | oddenek/hlíza/kořen/šlahoun | oddenek | Oddenek má na rozdíl od kořene šupinaté listy a pupeny.
Podle čeho poznáme stáří pokáceného stromu? | podle letokruhů/podle počtu větví/podle výšky/podle barvy kůry | podle letokruhů | Každý rok přiroste jeden letokruh – světlé jarní a tmavé letní dřevo.
Které pletivo způsobuje, že kmen tloustne? | kambium/pokožka/kořenová čepička/dřeň | kambium | Kambium vytváří dovnitř dřevo a ven lýko.
Má růže trny, nebo ostny? | ostny/trny/oboje/ani jedno | ostny | Ostny vyrůstají z povrchu a dají se snadno odlomit. Trny jsou přeměněné stonky (hloh, trnka) nebo listy.
Které úkoly má stonek? | nese listy a květy a vede vodu a látky/nasává vodu z půdy/vyrábí semena/láká hmyz | nese listy a květy a vede vodu a látky | Stonek spojuje kořen s listy a květy.`);

  const LIST = B('list', Q, `
Jak se jmenuje plochá část listu? | čepel/řapík/žilnatina/pochva | čepel | Čepel zachycuje světlo pro fotosyntézu.
Jak se jmenuje stopka listu? | řapík/čepel/pupen/stéblo | řapík | Řapík připojuje čepel ke stonku.
Co jsou žilky listu? | cévní svazky, které vedou vodu a látky/záhyby kůže/zásobní orgány/kořenové vlásky | cévní svazky, které vedou vodu a látky | Soubor žilek se nazývá žilnatina.
Jakou žilnatinu mají jednoděložné rostliny? | souběžnou/zpeřenou/dlanitou/žádnou | souběžnou | Souběžnou žilnatinu má tráva, tulipán nebo kukuřice.
Jaký list má jírovec (kaštan)? | dlanitě složený/jednoduchý celokrajný/lichozpeřený/jehlici | dlanitě složený | Lístky vyrůstají z jednoho místa jako prsty na ruce.
Který strom má lichozpeřené listy? | jasan/buk/lípa/bříza | jasan | Lichozpeřený list má lístky ve dvojicích a jeden na konci.
Co jsou úponky hrachu? | přeměněné lístky/přeměněné kořeny/přeměněné květy/přeměněné plody | přeměněné lístky | Úponky pomáhají hrachu šplhat.
Proč stromy na podzim shazují listy? | aby v zimě neztrácely vodu, kterou nemohou z mrzlé půdy nasát/protože listy zmrznou/aby uschly/kvůli škůdcům | aby v zimě neztrácely vodu, kterou nemohou z mrzlé půdy nasát | Před opadem se rozloží chlorofyl a objeví se žlutá a červená barviva.
Která rostlina má listy přeměněné v trny? | kaktus/hloh/růže/trnka | kaktus | Hloh a trnka mají trny ze stonků, růže ostny.
Jak se jmenuje masožravá rostlina našich rašelinišť, která lapá hmyz lepkavými chlupy? | rosnatka okrouhlolistá/rašeliník/přeslička rolní/kapraď samec | rosnatka okrouhlolistá | Rosnatka si takto doplňuje dusík, kterého je v rašeliništi málo.
Jak říkáme listům, které vyrůstají po dvou proti sobě? | vstřícné/střídavé/přeslenité/souběžné | vstřícné | Vstřícné listy má třeba javor nebo hluchavka.`);

  const KVET = B('kvet', Q, `
Které části květu jsou samčí? | tyčinky/pestík/kalich/koruna | tyčinky | Tyčinka má nitku a prašník s pylem.
Která část květu je samičí? | pestík/tyčinka/kalich/koruna | pestík | Pestík tvoří blizna, čnělka a semeník.
Ve které části pestíku jsou vajíčka? | v semeníku/v blizně/ve čnělce/v prašníku | v semeníku | Ze semeníku se vyvíjí plod, z vajíček semena.
Kde se tvoří pyl? | v prašnících/v semeníku/na blizně/v kalichu | v prašnících | Prašník je na konci nitky tyčinky.
K čemu slouží barevná koruna? | láká opylovače/chrání plod/vyrábí pyl/nasává vodu | láká opylovače | Hmyz láká barva, vůně i sladký nektar.
Co je kalich? | zelené kališní lístky, které chrání poupě/samčí část květu/barevné lístky/plod | zelené kališní lístky, které chrání poupě | Kalich je pod korunou.
Jak se jmenuje obal květu, který není rozlišený na kalich a korunu (třeba u tulipánu)? | okvětí/koruna/pestík/listen | okvětí | Okvětí mají hlavně jednoděložné rostliny.
Jaké květenství má slunečnice nebo pampeliška? | úbor/hrozen/klas/okolík | úbor | Úbor tvoří mnoho drobných kvítků – vypadá jako jeden velký květ.
Jaké květenství má mrkev nebo kopr? | složený okolík/úbor/klas/jehnědu | složený okolík | Složené okolíky jsou typické pro miříkovité.
Jaké květenství má líska nebo bříza? | jehnědu/úbor/okolík/hlávku | jehnědu | Jehnědy líska kvete už v únoru – pyl roznáší vítr.
Jaké květenství má jetel? | hlávku/jehnědu/hrozen/úbor | hlávku | Hlávka je kulovité květenství z drobných květů.
Jaké květenství má konvalinka? | hrozen/okolík/úbor/klas | hrozen | V hroznu mají kvítky stopky a vyrůstají podél osy.
Co znamená, že je rostlina dvoudomá? | samčí a samičí květy jsou na různých rostlinách/má dva domy/má květy dvou barev/kvete dvakrát do roka | samčí a samičí květy jsou na různých rostlinách | Dvoudomá je třeba vrba nebo chmel. Líska je jednodomá.
Který květ je oboupohlavný? | květ s tyčinkami i pestíkem/květ jen s tyčinkami/květ jen s pestíkem/květ bez koruny | květ s tyčinkami i pestíkem | Oboupohlavné květy má třeba třešeň nebo tulipán.`);

  const OPYL = B('opyl', Q, `
Co je opylení? | přenos pylu z prašníku na bliznu/spojení samčí a samičí buňky/vyklíčení semene/rozšíření plodů | přenos pylu z prašníku na bliznu | Opylení je předpokladem oplození.
Co je oplození? | splynutí samčí buňky s vaječnou buňkou ve vajíčku/přenos pylu větrem/rozpuk poupěte/opad listů | splynutí samčí buňky s vaječnou buňkou ve vajíčku | Pyl na blizně vyklíčí v pylovou láčku, ta dovede samčí buňku k vajíčku.
Které rostliny opyluje vítr? | trávy, obilí, líska, bříza/třešeň a jabloň/jetel a hluchavka/tulipán a růže | trávy, obilí, líska, bříza | Mají nenápadné květy a obrovské množství lehkého pylu – ten způsobuje alergie.
Jaké květy mají rostliny opylované hmyzem? | barevné, voňavé, s nektarem/nenápadné bez vůně/vždy zelené/bez tyčinek | barevné, voňavé, s nektarem | Hmyz přeletuje z květu na květ a přenáší pyl.
Co vznikne z oplozeného vajíčka? | semeno/plod/květ/list | semeno | Ze semeníku se vyvine plod, ve kterém jsou semena.
Z čeho se vyvíjí plod? | ze semeníku/z prašníku/z kalichu/z čnělky | ze semeníku | Někdy se na plodu podílí i jiná část – třeba lůžko u jahody.
Co obsahuje semeno? | zárodek a zásobní látky v osemení/jen pyl/jen vodu/jen dužninu | zárodek a zásobní látky v osemení | Ze zárodku vyroste nová rostlina, zásobní látky ji živí při klíčení.
Co potřebuje semeno ke klíčení? | vodu, teplo a vzduch/tmu a sucho/mráz/sůl | vodu, teplo a vzduch | Suché semeno může „spát“ i několik let.
Kolik děloh mají semena pšenice a kukuřice? | jednu/dvě/tři/žádnou | jednu | Jsou to jednoděložné rostliny. Fazol nebo hrách mají dvě dělohy.
Kolik děloh mají semena fazolu nebo dubu? | dvě/jednu/žádnou/pět | dvě | Jsou to dvouděložné rostliny.`);

  const PLODY = B('plody', Q, `
Jaký plod je třešeň? | peckovice/bobule/malvice/lusk | peckovice | Peckovice má dužninu a tvrdou pecku, v pecce je semeno.
Jaký plod je jablko? | malvice/peckovice/bobule/nažka | malvice | Malvice má uvnitř jádřinec se semeny. Je to nepravý plod.
Jaký plod je rybíz nebo hroznové víno? | bobule/peckovice/malvice/tobolka | bobule | Bobule má dužnaté oplodí s mnoha semeny. Bobule je i rajče nebo borůvka.
Jaký plod má hrách? | lusk/šešuli/tobolku/nažku | lusk | Lusk se otevírá dvěma švy, semena jsou na švu.
Jaký plod má řepka nebo hořčice? | šešuli/lusk/tobolku/bobuli | šešuli | Šešule má uprostřed přepážku, na které jsou semena.
Jaký plod má mák? | tobolku/lusk/šešuli/peckovici | tobolku | Z makovice se semena sypou otvory pod víčkem.
Jaký plod má slunečnice nebo pampeliška? | nažku/obilku/bobuli/lusk | nažku | Nažka pampelišky má chmýr a létá ve větru.
Jaký plod má pšenice? | obilku/nažku/oříšek/šešuli | obilku | U obilky oplodí srostlo se semenem – mouka je z celých obilek.
Jaký plod má líska? | oříšek/peckovici/bobuli/tobolku | oříšek | Oříšek má tvrdé dřevnaté oplodí.
Co je jahoda? | souplodí nažek na zdužnatělém lůžku/bobule/peckovice/malvice | souplodí nažek na zdužnatělém lůžku | Opravdové plody jahodníku jsou drobné nažky na povrchu.
Co je malina? | souplodí peckoviček/bobule/malvice/nažka | souplodí peckoviček | Každá kulička maliny je malá peckovička.
Jak se šíří plody javoru? | větrem – mají křídla/vodou/jen samovolně/ptáci je jedí | větrem – mají křídla | Dvounažky javoru se ve větru točí jako vrtulky.
Jak se šíří plody lopuchu? | zachytí se háčky na srsti zvířat/větrem/vodou/vystřelí je | zachytí se háčky na srsti zvířat | Podle lopuchu prý vznikl suchý zip.
Jak šíří semena netýkavka? | tobolky při dotyku vymrští semena/ptáci je sežerou/chmýr ve větru/plavou po vodě | tobolky při dotyku vymrští semena | Odtud jméno – na zralé tobolky se nesmíš dotknout.
Jak se šíří semena v bobulích jeřábu nebo bezu? | ptáci bobule sežerou a semena vyloučí jinde/větrem/vodou/vystřelením | ptáci bobule sežerou a semena vyloučí jinde | Semena projdou trávicí soustavou a vyklíčí daleko od matečné rostliny.`);

  const ROZM = B('rozm', Q, `
Jak se rostliny rozmnožují pohlavně? | semeny/šlahouny/řízky/hlízami | semeny | Semeno vznikne oplozením – nová rostlina se trochu liší od rodičů.
Které rozmnožování je nepohlavní (vegetativní)? | řízky, šlahouny, hlízy, cibule/semeny/výtrusy po oplození/opylení | řízky, šlahouny, hlízy, cibule | Nová rostlina je přesnou kopií mateřské rostliny.
Jak se rozmnožuje brambor, když ho sázíme? | hlízami/semeny z bobulí/šlahouny/řízky | hlízami | Z oček hlízy vyrostou nové rostliny.
Jak se často množí muškáty nebo vrby? | řízky/cibulemi/hlízami/výtrusy | řízky | Uříznutá větévka zakoření ve vodě nebo v zemi.
Jak se rozmnožuje tulipán na zahradě? | dceřinými cibulkami/řízky/šlahouny/výtrusy | dceřinými cibulkami | Ze semen by kvetl až za několik let.
Proč se ovocné stromy roubují? | aby měly stejné dobré plody jako mateřský strom/aby rostly rychleji než plevel/aby nekvetly/aby byly menší | aby měly stejné dobré plody jako mateřský strom | Roub ze šlechtěné odrůdy se spojí s podnoží.
Který plevel se těžko hubí, protože se šíří oddenky? | pýr plazivý/mák vlčí/chrpa modrá/heřmánek | pýr plazivý | Každý kousek oddenku může vyrůst v novou rostlinu.
Jaká je výhoda nepohlavního rozmnožování pro zahradníka? | nová rostlina má stejné vlastnosti jako mateřská/je vždy větší/nepotřebuje vodu/nikdy nekvete | nová rostlina má stejné vlastnosti jako mateřská | Tak se množí odrůdy ovoce a okrasných rostlin.`);

  /* ===================== VII. Semenné rostliny ===================== */
  const NAHOS = B('nahos', Q, `
Proč se rostlinám jako smrk říká nahosemenné? | jejich semena nejsou uzavřena v plodu/nemají listy/nemají kořeny/nemají kůru | jejich semena nejsou uzavřena v plodu | Semena leží volně na šupinách šišek.
Který jehličnan má šišky visící dolů a jehlice jednotlivě, čtyřhranné a pichlavé? | smrk ztepilý/jedle bělokorá/borovice lesní/modřín opadavý | smrk ztepilý | Smrk je u nás nejrozšířenější strom. Jeho šišky padají celé.
Který jehličnan má šišky vzpřímené a ploché jehlice se dvěma bílými proužky na rubu? | jedle bělokorá/smrk ztepilý/borovice lesní/tis červený | jedle bělokorá | Šišky jedle se rozpadají přímo na stromě – na zemi je nenajdeš celé.
Který jehličnan má jehlice po dvou ve svazečku? | borovice lesní/smrk ztepilý/jedle bělokorá/modřín opadavý | borovice lesní | Borovice roste i na chudých písčitých půdách, kůra nahoře je oranžová.
Který náš jehličnan na zimu shazuje jehlice? | modřín opadavý/smrk ztepilý/borovice lesní/jedle bělokorá | modřín opadavý | Jehlice má ve svazečcích po 20–40, na podzim zezlátnou a opadají.
Který jehličnan má semeno v červeném dužnatém míšku a je jedovatý? | tis červený/jalovec obecný/modřín opadavý/jedle bělokorá | tis červený | Jedovatá je celá rostlina včetně semene – nejedovatý je jen červený míšek.
Které „bobule“ jalovce se používají jako koření? | šištice/plody/květy/pupeny | šištice | Modročerné kuličky jalovce jsou zdužnatělé šištice, ne pravé bobule.
Která borovice roste keřovitě na horách, třeba v Krkonoších? | borovice kleč/borovice lesní/borovice černá/borovice vejmutovka | borovice kleč | Kleč roste nad horní hranicí lesa.
Jak se opylují jehličnany? | větrem/hmyzem/ptáky/vodou | větrem | Na jaře se ze samčích šištic práší žlutý pyl.
Který strom se nazývá živoucí fosilií a má vějířovité listy? | jinan dvoulaločný/tis červený/modřín opadavý/smrk ztepilý | jinan dvoulaločný | Jinany rostly už v druhohorách. Pochází z Číny.
Co ohrožuje smrkové lesy, hlavně v suchých letech? | kůrovec (lýkožrout smrkový)/mšice/slimáci/zajíci | kůrovec (lýkožrout smrkový) | Oslabené smrky v monokulturách se nedokážou bránit.`);

  const LES = B('les', Q, `
Jaká patra má les od země nahoru? | mechové, bylinné, keřové, stromové/stromové, keřové, mechové, bylinné/jen stromové a mechové/keřové a bylinné | mechové, bylinné, keřové, stromové | Pod zemí je ještě patro kořenové.
Proč je les důležitý? | vyrábí kyslík, zadržuje vodu a chrání půdu/jen kvůli dřevu/jen kvůli houbám/kvůli ničemu | vyrábí kyslík, zadržuje vodu a chrání půdu | Les je také domovem tisíců druhů rostlin a živočichů.
Co je monokultura? | porost jediného druhu stromů stejného stáří/smíšený les/prales/louka | porost jediného druhu stromů stejného stáří | Smrkové monokultury jsou náchylné na sucho, vítr a kůrovce.
Proč je smíšený les odolnější? | různé druhy se doplňují a škůdci se tolik nešíří/má více jehličí/je vyšší/nemá keře | různé druhy se doplňují a škůdci se tolik nešíří | Proto se dnes vysazují smíšené lesy.
Které patro lesa tvoří borůvky a kapradiny? | bylinné/stromové/keřové/mechové | bylinné | Keřové patro tvoří třeba líska nebo bez.
Kdo v lese rozkládá spadané listí? | houby, bakterie a drobní živočichové/stromy/ptáci/vítr | houby, bakterie a drobní živočichové | Rozkladem vzniká humus – úrodná vrstva půdy.`);

  const STROM = B('strom', Q, `
Který strom má žaludy na dlouhé stopce? | dub letní/dub zimní/buk lesní/habr obecný | dub letní | Dub zimní má žaludy přisedlé, bez stopky.
Který strom má hladkou šedou kůru a plody bukvice? | buk lesní/dub letní/bříza bělokorá/lípa srdčitá | buk lesní | Bukvice jsou v ostnité číšce.
Který strom má srdčité listy a vonné květy na čaj? | lípa srdčitá/javor mléč/buk lesní/olše lepkavá | lípa srdčitá | Lípa je národním stromem Čechů. Lipový čaj pomáhá při nachlazení.
Který strom má bílou kůru s černými trhlinami? | bříza bělokorá/buk lesní/dub letní/jasan ztepilý | bříza bělokorá | Bříza roste rychle a osídluje i pustá místa.
Který strom má dlanitě laločnaté listy a plody s křídly („nosánky“)? | javor mléč/lípa srdčitá/jírovec maďal/habr obecný | javor mléč | V řapíku javoru mléče je mléčná šťáva.
Jaký strom je „kaštan“ v parku s ostnitými plody? | jírovec maďal/kaštanovník setý/buk lesní/dub letní | jírovec maďal | Kaštany jírovce nejsou jedlé. Jedlé jsou plody kaštanovníku setého.
Který strom roste u vody a má malé dřevnaté „šištice“? | olše lepkavá/bříza bělokorá/lípa srdčitá/buk lesní | olše lepkavá | Mladé listy olše jsou lepkavé.
Který keř brzy na jaře kvete jehnědami a má jedlé oříšky? | líska obecná/bez černý/hloh obecný/trnka obecná | líska obecná | Líska je jednodomá – samčí jehnědy a drobné červené samičí květy.
Který keř má bílé květy v plochých vrcholících a černé bobulky na sirup? | bez černý/líska obecná/hloh obecný/ptačí zob | bez černý | Z květů se dělá čaj a sirup. Bezinky se nejí syrové.
Který strom z Ameriky má trny, bílé hroznovité květy a lusky? | trnovník akát/javor mléč/bříza bělokorá/jasan ztepilý | trnovník akát | Akát je nepůvodní a vytlačuje původní rostliny.
Který keř kvete bíle ještě před olistěním a má modré trpké peckovice? | trnka obecná/hloh obecný/šípková růže/bez černý | trnka obecná | Trnka (slivoň trnitá) má trny. Plody se sbírají až po prvních mrazech.
Který strom má lichozpeřené listy a černé pupeny? | jasan ztepilý/javor mléč/buk lesní/lípa srdčitá | jasan ztepilý | Plody jasanu jsou křídlaté nažky.
Kterou vrbu poznáš podle „kočiček“ brzy na jaře? | vrba jíva/vrba bílá/vrba křehká/vrba košíkářská | vrba jíva | Kočičky jsou jehnědy – první potrava včel na jaře.`);

  const DVOU1 = B('dvou1', Q, `
Do které čeledi patří pryskyřník prudký? | pryskyřníkovité/mákovité/brukvovité/růžovité | pryskyřníkovité | Pryskyřníkovité rostliny bývají jedovaté.
Která rostlina má žluté květy a roste v mokřadech? | blatouch bahenní/sasanka hajní/mák vlčí/kokoška pastuší tobolka | blatouch bahenní | Blatouch je pryskyřníkovitý a jedovatý.
Která rostlina kvete brzy na jaře bíle v listnatých lesích? | sasanka hajní/pryskyřník prudký/mák vlčí/řepka olejka | sasanka hajní | Sasanka stihne vykvést, než stromy olistí a zastíní ji.
Která je podle mnohých nejjedovatější rostlina Evropy a má modré přilbicovité květy? | oměj šalamounek/vlaštovičník větší/sasanka hajní/pryskyřník prudký | oměj šalamounek | Oměj je pryskyřníkovitý, jed se vstřebává i kůží.
Která rostlina má oranžovou šťávu, kterou lidé dávali na bradavice? | vlaštovičník větší/mák setý/blatouch bahenní/hořčice bílá | vlaštovičník větší | Patří k mákovitým, šťáva je jedovatá.
Jaký plod má mák? | tobolku/šešuli/lusk/měchýřek | tobolku | Makovice se semeny je tobolka.
Kolik korunních lístků má květ brukvovitých a jak jsou uspořádané? | čtyři do kříže/pět do hvězdy/šest v kruhu/tři do trojúhelníku | čtyři do kříže | Dříve se brukvovitým říkalo křížaté.
Jaký plod mají brukvovité rostliny? | šešuli nebo šešulku/lusk/malvici/nažku | šešuli nebo šešulku | Šešulka je krátká šešule, třeba u kokošky.
Co mají společného zelí, kapusta, kedluben, květák a brokolice? | všechny pocházejí z jednoho druhu – brukve zelné/všechny jsou kořeny/všechny jsou z Ameriky/všechny jsou lilkovité | všechny pocházejí z jednoho druhu – brukve zelné | Šlechtěním se zvětšila vždy jiná část rostliny.
Která rostlina barví na jaře pole dožluta a dává olej? | řepka olejka/mák vlčí/hořčice bílá/blatouch bahenní | řepka olejka | Řepka patří k brukvovitým.
Který plevel má šešulky ve tvaru srdíček? | kokoška pastuší tobolka/mák vlčí/pýr plazivý/sasanka hajní | kokoška pastuší tobolka | Kokoška je brukvovitá.
Která čeleď má mnoho tyčinek a často jedovaté rostliny – pryskyřník, blatouch, sasanka? | pryskyřníkovité/brukvovité/lilkovité/bobovité | pryskyřníkovité | Pryskyřníkovité mají plody nažky nebo měchýřky.`);

  const RUZOV = B('ruzov', Q, `
Do které čeledi patří podle učebnice třešeň, švestka a meruňka? | mandloňovité/jabloňovité/růžovité/brukvovité | mandloňovité | Mají plod peckovici. Dnes se řadí spolu s jabloňovitými do velké čeledi růžovitých.
Do které čeledi patří podle učebnice jabloň a hrušeň? | jabloňovité/mandloňovité/pryskyřníkovité/bobovité | jabloňovité | Jejich plodem je malvice.
Který plod je typický pro mandloňovité? | peckovice/malvice/lusk/šešule | peckovice | Třešně, višně, švestky, meruňky, broskve.
Který plod je typický pro jabloňovité? | malvice/peckovice/bobule/tobolka | malvice | Jablko, hruška, kdoule, jeřabina.
Kolik korunních lístků mají květy růžovitých rostlin? | pět/čtyři/tři/šest | pět | Růžovité mají pět kališních a pět korunních lístků a mnoho tyčinek.
Co obsahuje šípek? | hodně vitamínu C a uvnitř chlupaté nažky/jedovaté semeno/olej/med | hodně vitamínu C a uvnitř chlupaté nažky | Šípek je plod růže šípkové, dělá se z něj čaj.
Do které čeledi patří jahodník a maliník? | růžovité/lilkovité/bobovité/hvězdnicovité | růžovité | Jahoda je souplodí nažek, malina souplodí peckoviček.
Která rostlina z jabloňovitých má oranžovočervené plody, které jí ptáci v zimě? | jeřáb ptačí/třešeň ptačí/trnka obecná/hrušeň obecná | jeřáb ptačí | Jeřabiny jsou drobné malvice.
Které ovoce není z čeledi růžovitých v širším smyslu? | rybíz/jahoda/hruška/třešeň | rybíz | Rybíz patří do čeledi meruzalkovitých.
Proč se jabloně a třešně opylují hmyzem? | mají voňavé květy s nektarem/mají lehký pyl, který nese vítr/opylují se samy ve tmě/nekvetou | mají voňavé květy s nektarem | Bez včel by bylo ovoce mnohem méně.`);

  const BOBMIR = B('bobmir', Q, `
Jaký květ mají bobovité rostliny? | motýlovitý – s pavézou, křídly a člunkem/křížatý/pyskatý/úbor | motýlovitý – s pavézou, křídly a člunkem | Květ připomíná motýla.
Jaký plod mají bobovité? | lusk/šešuli/malvici/obilku | lusk | Lusk mají hrách, fazol, čočka nebo sója.
Proč bobovité rostliny zúrodňují půdu? | na kořenech mají bakterie, které váží dusík ze vzduchu/mají velké listy/rychle hnijí/kořeny kypří půdu | na kořenech mají bakterie, které váží dusík ze vzduchu | Proto se jetel nebo vojtěška zaorávají jako zelené hnojení.
Co jsou burské oříšky? | semena z lusků podzemnice olejné/plody lísky/semena slunečnice/plody buku | semena z lusků podzemnice olejné | Lusky podzemnice dozrávají v zemi.
Která pícnina má červené kulovité hlávky? | jetel luční/vojtěška setá/hrách setý/akát | jetel luční | Jetel je bobovitý a výborná pastva pro včely.
Jaké květenství mají miříkovité rostliny? | složený okolík/úbor/klas/hrozen | složený okolík | Kvítky na stopkách vyrůstají z jednoho místa jako dráty deštníku.
Která miříkovitá rostlina je jedovatá a má na lodyze fialové skvrny? | bolehlav plamatý/mrkev obecná/kopr vonný/kmín kořenný | bolehlav plamatý | Jedem z bolehlavu byl popraven řecký filozof Sókratés.
Která miříkovitá rostlina je invazní a její šťáva na slunci popaluje kůži? | bolševník velkolepý/kopr vonný/petržel zahradní/celer | bolševník velkolepý | Pochází z Kavkazu, dorůstá až 3–4 m.
Co mají společné mrkev, petržel, celer, kopr a kmín? | patří k miříkovitým/patří k bobovitým/jsou z Ameriky/mají lusky | patří k miříkovitým | Miříkovité mají duté rýhované lodyhy a voňavé silice.
Jaký plod mají miříkovité? | dvojnažku/lusk/bobuli/tobolku | dvojnažku | Kmín, který dáváme do jídla, jsou plody – dvojnažky.`);

  const DVOU2 = B('dvou2', Q, `
Podle čeho poznáš hluchavkovité rostliny? | čtyřhranná lodyha, vstřícné listy a pyskaté květy/křížaté květy/motýlovité květy/úbor | čtyřhranná lodyha, vstřícné listy a pyskaté květy | Často voní, protože obsahují silice.
Proč se hluchavce říká „hluchá kopřiva“? | podobá se kopřivě, ale nepálí/neslyší/neroste na slunci/nemá květy | podobá se kopřivě, ale nepálí | Hluchavka nemá žahavé chlupy.
Která hluchavkovitá rostlina pomáhá při trávení a obsahuje mentol? | máta peprná/šalvěj lékařská/meduňka lékařská/levandule | máta peprná | Mátový čaj zklidní žaludek.
Která rostlina se používá na kloktání při zánětu v ústech? | šalvěj lékařská/máta peprná/kostival lékařský/pampeliška | šalvěj lékařská | Šalvěj je hluchavkovitá.
Do které čeledi patří brambor, rajče a paprika? | lilkovité/brukvovité/bobovité/hvězdnicovité | lilkovité | Lilkovité pocházejí často z Ameriky a obsahují jedovaté látky.
Které části bramboru jsou jedovaté? | zelené části a bobule/hlízy uvařené/jen květy/žádné | zelené části a bobule | Jedovatý je i zezelenalý brambor – obsahuje solanin.
Která rostlina má černé lesklé bobule, které jsou smrtelně jedovaté? | rulík zlomocný/rajče/paprika/borůvka | rulík zlomocný | Rulík je lilkovitý. Bobule si lze splést s borůvkami – pozor!
Která lilkovitá rostlina obsahuje nikotin? | tabák/paprika/rajče/brambor | tabák | Nikotin je jed a návyková látka.
Jaké květenství mají hvězdnicovité? | úbor/okolík/hrozen/klas | úbor | Úbor tvoří desítky až stovky drobných kvítků.
Jaký plod má pampeliška? | nažku s chmýrem/tobolku/bobuli/lusk | nažku s chmýrem | Chmýr funguje jako padáček.
Která hvězdnicovitá rostlina kvete brzy na jaře ještě před listy a léčí kašel? | podběl lékařský/slunečnice roční/heřmánek pravý/chrpa modrá | podběl lékařský | Podběl roste na hlinitých místech.
Která rostlina má celou rostlinu drsně chlupatou a květy, které mění barvu z růžové na modrou? | plicník lékařský/máta peprná/heřmánek pravý/rajče | plicník lékařský | Plicník patří k brutnákovitým.
Do které čeledi patří pomněnka a kostival? | brutnákovité/hluchavkovité/lilkovité/miříkovité | brutnákovité | Brutnákovité mají drsné chlupy a plod tvrdky.
Která léčivá rostlina se používá na záněty a koupele a patří k hvězdnicovitým? | heřmánek pravý/rulík zlomocný/tabák/bolehlav plamatý | heřmánek pravý | Heřmánek pravý poznáš podle dutého květního lůžka.`);

  const JEDNO = B('jedno', Q, `
Jakou žilnatinu mají jednoděložné rostliny? | souběžnou/síťnatou/dlanitou/zpeřenou | souběžnou | Síťnatou žilnatinu mají dvouděložné.
Jaké kořeny mají jednoděložné rostliny? | svazčité/hlavní kořen s postranními/jen vzdušné/zásobní bulvy | svazčité | Například trávy a obilí.
Do které čeledi patří pšenice, žito, ječmen, oves a kukuřice? | lipnicovité/liliovité/bobovité/brukvovité | lipnicovité | Lipnicovité jsou trávy – mají stéblo a plod obilku.
Jaký plod mají trávy a obilí? | obilku/nažku/lusk/tobolku | obilku | Z obilek se mele mouka.
Jak se opylují trávy? | větrem/hmyzem/ptáky/vodou | větrem | Pyl trav způsobuje sennou rýmu.
Které obilí má dlouhé osiny a vyrábí se z něj slad na pivo? | ječmen setý/oves setý/kukuřice setá/rýže setá | ječmen setý | Pšenice je nejpěstovanější obilí u nás – na chléb a pečivo.
Které obilí má květenství latu a dělají se z něj vločky? | oves setý/pšenice setá/žito seté/ječmen setý | oves setý | Pšenice, žito a ječmen mají klas.
Odkud pochází kukuřice? | z Ameriky/z Asie/z Afriky/z Evropy | z Ameriky | Do Evropy se dostala po objevení Ameriky.
Která rostlina kvete bíle v zimě nebo brzy na jaře a má zelené skvrnky na květu? | sněženka podsněžník/bledule jarní/tulipán/lilie zlatohlavá | sněženka podsněžník | Sněženka patří k amarylkovitým a je chráněná.
Která chráněná rostlina vlhkých lesů má šest stejných bílých lístků se zelenožlutými skvrnami? | bledule jarní/sněženka podsněžník/sasanka hajní/konvalinka vonná | bledule jarní | Bledule je amarylkovitá.
Která čeleď má souměrné květy s pyskem a u nás většinu druhů chráněných? | vstavačovité (orchideje)/liliovité/lipnicovité/amarylkovité | vstavačovité (orchideje) | Nejznámější je střevíčník pantoflíček. Orchideje mají drobounká semena, která klíčí jen s pomocí hub.
Které koření pochází z orchideje? | vanilka/pepř/skořice/hřebíček | vanilka | Vanilka jsou usušené tobolky tropické orchideje.
Která chráněná lilie má růžové květy s tmavými skvrnami a zahnutými lístky? | lilie zlatohlavá/tulipán/narcis/konvalinka vonná | lilie zlatohlavá | Okvětní lístky jsou stočené jako turban.
Kolik děloh mají jednoděložné rostliny? | jednu/dvě/tři/žádnou | jednu | Proto jednoděložné.`);

  /* ===================== VIII. Rostliny a lidé ===================== */
  const UZIT = B('uzit', Q, `
Z které části rostliny je skořice? | z kůry/z plodů/z květů/z kořene | z kůry | Skořice je usušená kůra skořicovníku.
Co je hřebíček? | usušené poupě/semeno/kůra/kořen | usušené poupě | Hřebíček je poupě tropického stromu hřebíčkovce.
Z čeho je zázvor? | z oddenku/z plodu/z listu/z kůry | z oddenku | Zázvor je podzemní stonek – oddenek.
Co je pepř? | usušené plody pepřovníku/kůra stromu/listy/poupata | usušené plody pepřovníku | Černý pepř jsou nezralé plody, bílý pepř zralé plody bez dužniny.
Jaký plod je banán? | bobule/peckovice/malvice/lusk | bobule | Banánovník není strom, ale obrovská bylina.
Jaký plod je kokosový ořech? | peckovice/bobule/oříšek/šešule | peckovice | Kokosová palma roste u tropických moří, kokosy plavou po vodě.
Z které rostliny se získává čaj? | z listů čajovníku/z plodů kávovníku/ze semen kakaovníku/z kůry skořicovníku | z listů čajovníku | Čajovník pochází z Asie.
Co jsou kávová zrna? | pražená semena kávovníku/plody kakaovníku/listy čajovníku/kořen | pražená semena kávovníku | Semena jsou uvnitř červených peckovic.
Odkud pochází kakaovník? | ze Střední a Jižní Ameriky/z Číny/z Afriky/z Evropy | ze Střední a Jižní Ameriky | Kakao znali už Aztékové.
Která léčivá rostlina pomáhá při nachlazení – z jejích květů se dělá čaj na pocení? | lípa srdčitá/máta peprná/kostival lékařský/podběl lékařský | lípa srdčitá | Lipový čaj podporuje pocení při horečce.
Která rostlina se používá v mastech na hojení ran a má oranžové úbory? | měsíček lékařský/heřmánek pravý/pampeliška lékařská/slunečnice roční | měsíček lékařský | Měsíček je hvězdnicovitý.
Která rostlina pomáhá při kašli a má úzké listy s podélnými žilkami? | jitrocel kopinatý/máta peprná/lípa srdčitá/šalvěj lékařská | jitrocel kopinatý | List jitrocele se dával i na odřeniny.
Která rostlina je léčivá i jedovatá – lék na srdce se z ní vyrábí v přesné dávce? | náprstník červený/heřmánek pravý/máta peprná/lípa srdčitá | náprstník červený | Sám ji nikdy nesbírej ani neužívej – je prudce jedovatá.
Které koření je nejdražší na světě – usušené blizny květů? | šafrán/vanilka/pepř/skořice | šafrán | Na kilogram šafránu je potřeba asi 150 tisíc květů.`);

  const OCHR = B('ochr', Q, `
Který národní park je u nás nejstarší? | Krkonošský národní park/Šumava/Podyjí/České Švýcarsko | Krkonošský národní park | KRNAP vznikl roku 1963.
Který národní park je u nás největší? | Šumava/Podyjí/České Švýcarsko/Krkonošský národní park | Šumava | NP Šumava vznikl roku 1991.
Který národní park chrání údolí řeky Dyje? | Podyjí/Šumava/České Švýcarsko/Krkonošský národní park | Podyjí | Podyjí je nejmenší národní park, navazuje na rakouský Thayatal.
Ve kterém národním parku je Pravčická brána? | České Švýcarsko/Krkonošský národní park/Šumava/Podyjí | České Švýcarsko | Pravčická brána je největší přírodní skalní brána v Evropě.
Kolik národních parků má Česko? | čtyři/dva/deset/dvacet | čtyři | Krkonošský národní park, Šumava, Podyjí a České Švýcarsko.
Co je CHKO? | chráněná krajinná oblast/chovná hospodářská obora/chráněná kulturní obec/chemická kontrolní oblast | chráněná krajinná oblast | CHKO chrání krajinu, kde lidé žijí a hospodaří, ale šetrně.
Která CHKO je u nás nejstarší? | Český ráj/Beskydy/Šumava/Pálava | Český ráj | CHKO Český ráj byla vyhlášena roku 1955.
Která CHKO je u nás největší? | Beskydy/Český ráj/Pálava/Křivoklátsko | Beskydy | CHKO Beskydy leží na východní Moravě.
Co patří mezi maloplošná chráněná území? | národní přírodní rezervace a přírodní památky/národní parky/chráněné krajinné oblasti/městské parky | národní přírodní rezervace a přírodní památky | Maloplošná území chrání třeba jedno rašeliniště, skálu nebo louku.
Proč jsou nebezpečné invazní druhy? | vytlačují původní rostliny a živočichy/jsou vždy jedovaté/jsou příliš malé/nekvetou | vytlačují původní rostliny a živočichy | Invazní je třeba bolševník velkolepý, křídlatka nebo netýkavka žláznatá.
Co je herbář? | sbírka vylisovaných a usušených rostlin s popiskem/kniha o houbách/zahrada s léčivkami/určovací klíč | sbírka vylisovaných a usušených rostlin s popiskem | Na popisku je název rostliny, místo, datum a jméno sběratele.
Jak funguje určovací klíč? | vybíráš mezi dvojicemi znaků, až dojdeš ke jménu/hádáš podle barvy/porovnáváš jen fotky/měříš výšku rostliny | vybíráš mezi dvojicemi znaků, až dojdeš ke jménu | Klíč vede krok za krokem – vždy si vybereš jednu ze dvou možností.
Co se v chráněném území nesmí? | trhat chráněné rostliny a rušit zvířata/chodit po značených cestách/fotografovat/dívat se dalekohledem | trhat chráněné rostliny a rušit zvířata | V nejcennějších částech národních parků se chodí jen po značených cestách.
Co je Červený seznam (červená kniha)? | seznam ohrožených druhů/seznam jedovatých rostlin/seznam lovné zvěře/kniha receptů | seznam ohrožených druhů | Druhy se v něm dělí podle míry ohrožení.`);

  /* ===================== IX. Opakování ze 6. ročníku ===================== */
  const BUNKA = B('bunka', Q, `
Co je základní stavební a funkční jednotkou všech organismů? | buňka/pletivo/orgán/molekula | buňka | Organismy jsou jednobuněčné (bakterie, prvoci) nebo mnohobuněčné.
Co má rostlinná buňka, ale živočišná ne? | buněčnou stěnu a chloroplasty/jádro/cytoplazmu/membránu | buněčnou stěnu a chloroplasty | Rostlinná buňka má navíc i velkou vakuolu s buněčnou šťávou.
Ve které části buňky probíhá fotosyntéza? | v chloroplastech/v jádře/ve vakuole/v buněčné stěně | v chloroplastech | Chloroplasty obsahují zelený chlorofyl.
Co řídí činnost buňky a obsahuje dědičnou informaci? | jádro/vakuola/buněčná stěna/cytoplazma | jádro | V jádře je DNA – dědičná informace.
Co je vakuola? | dutinka s buněčnou šťávou/zelené barvivo/obal buňky/jádro | dutinka s buněčnou šťávou | Ve stárnoucích rostlinných buňkách je vakuola velká.
Čím se pozoruje buňka? | mikroskopem/dalekohledem/lupou na dálku/rentgenem | mikroskopem | Buňky jsou většinou tak malé, že je pouhým okem nevidíme.
Čím se liší bakterie od rostlinných a živočišných buněk? | nemají jádro/nemají cytoplazmu/jsou mnohobuněčné/jsou viditelné okem | nemají jádro | Dědičná informace je u bakterií volně v cytoplazmě.
Jak se nazývá obal, který ohraničuje každou buňku? | cytoplazmatická membrána/buněčná stěna/vakuola/chloroplast | cytoplazmatická membrána | Buněčnou stěnu mají navíc rostliny, houby a bakterie.`);

  const JEDNOB = B('jednob', Q, `
Proč viry nepovažujeme za buňky? | nemají buněčnou stavbu a množí se jen v živých buňkách/jsou příliš velké/mají jádro/dýchají kyslík | nemají buněčnou stavbu a množí se jen v živých buňkách | Viry způsobují chřipku, rýmu, neštovice nebo klíšťovou encefalitidu.
Pomohou antibiotika na chřipku? | ne, antibiotika působí na bakterie, ne na viry/ano, vždy/jen dětem/jen v zimě | ne, antibiotika působí na bakterie, ne na viry | Proti některým virům chrání očkování.
Které onemocnění způsobují bakterie? | angínu a boreliózu/chřipku a rýmu/neštovice/malárii | angínu a boreliózu | Boreliózu přenáší klíště.
Kde nám bakterie pomáhají? | při výrobě jogurtu a kysaného zelí/při výrobě skla/při stavbě domů/při výrobě oceli | při výrobě jogurtu a kysaného zelí | Mléčné kvašení dělají bakterie mléčného kvašení.
Kdo objevil penicilin – první antibiotikum? | Alexander Fleming/Louis Pasteur/Jan Evangelista Purkyně/Robert Koch | Alexander Fleming | Penicilin vylučuje plíseň štětičkovec (1928).
Co je vodní květ? | přemnožené sinice v létě ve vodě/kvetoucí lekníny/pyl na hladině/řasa v akváriu | přemnožené sinice v létě ve vodě | Sinice mohou vylučovat jedovaté látky – v takové vodě se nekoupej.
Který prvok se pohybuje pomocí panožek? | měňavka/trepka/krásnoočko/zimnička | měňavka | Panožky jsou výběžky cytoplazmy.
Který prvok je pokrytý brvami? | trepka velká/měňavka velká/krásnoočko zelené/zelenivka | trepka velká | Trepka žije ve stojatých vodách.
Který jednobuněčný organismus má bičík i chloroplasty? | krásnoočko zelené/měňavka/trepka/bakterie | krásnoočko zelené | Krásnoočko se umí živit fotosyntézou i potravou z vody.
Který cizopasný prvok způsobuje malárii? | zimnička/měňavka/trepka/krásnoočko | zimnička | Přenáší ji komár rodu anofeles v teplých krajích.
Která řasa je jednobuněčná a zelená? | zelenivka/chaluha/ruducha/rašeliník | zelenivka | Chaluhy jsou velké hnědé mořské řasy.`);

  const HOUBY = B('houby', Q, `
Proč houby nejsou rostliny? | nemají chlorofyl a neprovádějí fotosyntézu/nemají buňky/jsou živočichové/rostou jen v noci | nemají chlorofyl a neprovádějí fotosyntézu | Houby tvoří samostatnou říši.
Jak se jmenuje vláknitá stélka houby v zemi? | podhoubí (mycelium)/plodnice/klobouk/třeň | podhoubí (mycelium) | To, co sbíráme, je jen plodnice. Houba sama je podhoubí.
Čím se houby rozmnožují? | výtrusy/semeny/šiškami/hlízami | výtrusy | Výtrusy vznikají na lupenech nebo v rourkách pod kloboukem.
Která houba je smrtelně jedovatá a způsobuje nejvíc otrav? | muchomůrka zelená/hřib smrkový/bedla vysoká/liška obecná | muchomůrka zelená | Má bílé lupeny, prsten a hlíznatou pochvu na bázi třeně.
Která muchomůrka má červený klobouk s bílými tečkami? | muchomůrka červená/muchomůrka zelená/muchomůrka tygrovaná/muchomůrka růžovka | muchomůrka červená | Je jedovatá.
Jak se jmenuje soužití houby s kořeny stromu? | mykorhiza/parazitismus/kvašení/opylení | mykorhiza | Hřib smrkový roste se smrkem, kozák s břízou.
Co vyrábějí kvasinky při kvašení? | alkohol a oxid uhličitý/kyslík a cukr/bílkoviny/škrob | alkohol a oxid uhličitý | Díky kvasinkám kyne těsto a vzniká pivo a víno.
Jakou houbu poznáš podle posuvného prstenu a vysokého třeně? | bedla vysoká/muchomůrka zelená/hřib satan/čirůvka | bedla vysoká | Pozor: mladou bedlu lze splést s jedovatou muchomůrkou.
Co je lišejník? | soužití houby a řasy nebo sinice/druh mechu/plíseň/kapradina | soužití houby a řasy nebo sinice | Houba dává vodu a ochranu, řasa vyrábí cukry fotosyntézou.
Proč se lišejníkům říká bioindikátory? | rostou jen v čistém ovzduší/svítí ve tmě/ukazují sever/čistí vodu | rostou jen v čistém ovzduší | Kde je hodně lišejníků, je vzduch čistý.
Který lišejník je potravou sobů na severu? | dutohlávka sobí/terčovník zední/mapovník zeměpisný/provazovka | dutohlávka sobí | Dutohlávka má keříčkovitou stélku.
Jak se živí houby rostoucí na pařezech a v hrabance? | rozkládají odumřelé zbytky/loví hmyz/fotosyntézou/sají krev | rozkládají odumřelé zbytky | Rozkladné houby vracejí živiny do půdy.`);

  const BEZOB = B('bezob', Q, `
Který živočich má žahavé buňky? | nezmar/žížala/hlemýžď/škeble | nezmar | Žahavci (nezmar, medúzy, koráli) ochromí kořist žahavými buňkami.
Kteří živočichové stavějí korálové útesy? | koráli (žahavci)/ploštěnci/měkkýši/korýši | koráli (žahavci) | Největší je Velký bariérový útes u Austrálie.
Který parazit se dostane do člověka ze syrového hovězího masa? | tasemnice/škrkavka/roup/pijavka | tasemnice | Tasemnice patří k ploštěncům a žije ve střevě.
Kterým parazitem se člověk nakazí neumytýma rukama a zeleninou? | škrkavkou/tasemnicí/klíštětem/zimničkou | škrkavkou | Škrkavky a roupi patří k hlístům.
Do které skupiny patří hlemýžď, škeble a chobotnice? | měkkýši/kroužkovci/členovci/žahavci | měkkýši | Mají měkké tělo, mnozí mají schránku – ulitu nebo lastury.
Čím je chráněn hlemýžď? | ulitou/lasturami/krunýřem/šupinami | ulitou | Škeble a mušle mají dvě lastury.
Který vzácný mlž žije v čistých šumavských potocích a vytváří perly? | perlorodka říční/škeble rybničná/slávka jedlá/ústřice | perlorodka říční | Perlorodka je kriticky ohrožená.
Kolik ramen má chobotnice? | osm/deset/šest/čtyři | osm | Sépie a krakatice mají deset ramen.
Proč je žížala užitečná? | kypří a provzdušňuje půdu a tvoří humus/opyluje květy/hubí mšice/čistí vodu | kypří a provzdušňuje půdu a tvoří humus | Žížala polyká zeminu s rostlinnými zbytky.
Do které skupiny patří žížala a pijavka? | kroužkovci/měkkýši/hlísti/ploštěnci | kroužkovci | Mají tělo složené z mnoha článků (kroužků).
Čím dýchá žížala? | celým povrchem těla/plícemi/žábrami/vzdušnicemi | celým povrchem těla | Proto musí mít vlhkou kůži – po dešti vylézá na povrch.
Který slimák bez ulity je u nás invazní škůdce zahrad? | plzák španělský/hlemýžď zahradní/páskovka/bahnatka | plzák španělský | Plzák se rychle množí a žere zeleninu.`);

  const CLEN = B('clen', Q, `
Kolik nohou má hmyz? | šest/osm/deset/čtyři | šest | Tři páry nohou vyrůstají z hrudi.
Na jaké části se dělí tělo hmyzu? | hlava, hruď a zadeček/hlavohruď a zadeček/hlava a trup/jen jedno tělo | hlava, hruď a zadeček | Pavoukovci mají tělo jen ze dvou částí – hlavohrudi a zadečku.
Kolik nohou mají pavouci? | osm/šest/deset/čtyři | osm | Čtyři páry nohou mají všichni pavoukovci.
Které nemoci přenáší klíště? | boreliózu a klíšťovou encefalitidu/chřipku/malárii/angínu | boreliózu a klíšťovou encefalitidu | Proti encefalitidě se dá očkovat. Po pobytu v přírodě se prohlédni.
Do které skupiny patří klíště? | pavoukovci (roztoči)/hmyz/korýši/kroužkovci | pavoukovci (roztoči) | Klíště má osm nohou – není to hmyz.
Kterou proměnou prochází motýl? | dokonalou – vajíčko, housenka, kukla, dospělec/nedokonalou – bez kukly/žádnou/jako žába | dokonalou – vajíčko, housenka, kukla, dospělec | Proměnu dokonalou mají i brouci, včely nebo mouchy.
Který hmyz má proměnu nedokonalou (bez kukly)? | kobylka/motýl/včela/moucha | kobylka | Nedokonalou proměnu mají i vážky, švábi nebo ploštice.
Kdo klade vajíčka ve včelím úlu? | královna (matka)/dělnice/trubci/všichni | královna (matka) | Dělnice sbírají nektar a staví plásty, trubci jsou samci.
Do které skupiny patří rak říční? | korýši/hmyz/pavoukovci/měkkýši | korýši | Korýši mají krunýř, dvě páry tykadel a dýchají žábrami.
Který korýš žije na souši pod kameny a na vlhkých místech? | stínka/rak říční/krab/perloočka | stínka | Stínka je suchozemský korýš.
Který brouk je u nás největší a samec má velká kusadla jako parohy? | roháč obecný/chroust obecný/mandelinka bramborová/slunéčko sedmitečné | roháč obecný | Roháč je chráněný, jeho larvy žijí v trouchnivém dřevě dubů.
Proč je slunéčko sedmitečné užitečné? | požírá mšice/opyluje obilí/vyrábí med/kypří půdu | požírá mšice | Slunéčko i jeho larvy sežerou stovky mšic.
Který brouk je škůdcem smrkových lesů? | lýkožrout smrkový (kůrovec)/roháč obecný/slunéčko sedmitečné/střevlík | lýkožrout smrkový (kůrovec) | Larvy vyžírají chodbičky pod kůrou a strom uschne.
Čím dýchá hmyz? | vzdušnicemi/plícemi/žábrami/kůží | vzdušnicemi | Vzdušnice jsou trubičky, které rozvádějí vzduch po těle.`);

  const EKOL = B('ekol', Q, `
Kdo jsou v přírodě producenti? | zelené rostliny/dravci/houby/bakterie rozkladu | zelené rostliny | Rostliny vyrábějí fotosyntézou látky, kterými se živí ostatní.
Kdo jsou rozkladači? | houby, bakterie a drobní živočichové/zelené rostliny/dravci/býložravci | houby, bakterie a drobní živočichové | Rozkládají odumřelá těla a vracejí živiny do půdy.
Který potravní řetězec je seřazený správně? | tráva → kobylka → žába → užovka/užovka → žába → kobylka → tráva/žába → tráva → užovka → kobylka/kobylka → užovka → tráva → žába | tráva → kobylka → žába → užovka | Řetězec začíná vždy producentem – zelenou rostlinou.
Kdo je konzument 1. řádu? | býložravec/rostlina/dravec, který loví dravce/houba | býložravec | Býložravci jedí rostliny, masožravci býložravce.
Jaký vztah je mezi klíštětem a člověkem? | parazitismus/symbióza/konkurence/rozklad | parazitismus | Parazit (cizopasník) škodí hostiteli.
Jaký vztah tvoří houba a řasa v lišejníku? | symbióza – oba mají užitek/parazitismus/predace/konkurence | symbióza – oba mají užitek | Symbióza je soužití ke vzájemnému prospěchu.
Co je ekosystém? | společenstvo organismů a jejich prostředí/jeden druh zvířete/jedna rostlina/seznam zvířat | společenstvo organismů a jejich prostředí | Ekosystémem je les, rybník, louka nebo pole.
Proč je v potravní pyramidě nahoře nejméně živočichů? | na každém stupni se ztrácí energie/dravci se nemnoží/dravci nejedí/je to náhoda | na každém stupni se ztrácí energie | Na vrchol pyramidy (dravce) zbyde nejméně energie.
Jaký je vztah mezi liškou a zajícem? | predace – dravec a kořist/symbióza/parazitismus/rozklad | predace – dravec a kořist | Predátor loví kořist.
Které podmínky prostředí jsou neživé (abiotické)? | světlo, teplota, voda, vzduch, půda/rostliny a zvířata/bakterie/houby | světlo, teplota, voda, vzduch, půda | Živé podmínky (biotické) tvoří ostatní organismy.`);

  /* ===================== obrázky – vlastní kresby (fungují offline) ===================== */
  const HL = '#ffb000', HLS = '#d1001f', OUT = '#3d3d3d';
  const SV = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" class="ill" role="img" aria-label="${label}">${body}</svg>`;
  const on = (hl, k) => hl === k;
  const fill = (hl, k, f) => (on(hl, k) ? HL : f), stroke = (hl, k, s) => (on(hl, k) ? HLS : s);
  const ringAt = (hl, k, x, y, r) => (on(hl, k) ? `<circle class="hlp" cx="${x}" cy="${y}" r="${r || 18}" fill="none" stroke="${HLS}" stroke-width="3" stroke-dasharray="6 4"/>` : '');
  const T_ = (x, y, t, a, s) => `<text x="${x}" y="${y}" font-size="${s || 12}" text-anchor="${a || 'middle'}" fill="#2b2b2b" font-family="Figtree, sans-serif" font-weight="600">${t}</text>`;
  /* popisky v obrázcích: očíslované značky a legenda pod obrázkem (nic se nepřekrývá) */
  const LEG = [];
  const lab = (x1, y1, x2, y2, t) => { LEG.push(t); const n = LEG.length; return `<g><circle cx="${x1}" cy="${y1}" r="9" fill="#1d3557" stroke="#fff" stroke-width="2"/><text x="${x1}" y="${y1 + 4}" font-size="11" text-anchor="middle" fill="#fff" font-family="Figtree, sans-serif" font-weight="700">${n}</text></g>`; };
  const fin = (w, h, b, l) => { const leg = LEG.splice(0); return SV(w, h, b, l) + (leg.length ? `<figcaption class="leg">${leg.map((t, i) => `<span><b>${i + 1}</b>${t}</span>`).join('')}</figcaption>` : ''); };
  const BG = (w, h, c) => `<rect width="${w}" height="${h}" fill="${c || '#fff'}"/>`;

  /* ryba – stavba těla */
  const RYBA = { id: 'r', task: 'Stavba těla ryby', q: 'Jak se nazývá zvýrazněná část těla ryby?', parts: [
    ['hrbetni', 'hřbetní ploutev', 'Hřbetní ploutev je nepárová a drží rybu ve svislé poloze, aby se nepřevracela.'],
    ['ocasni', 'ocasní ploutev', 'Ocasní ploutev rybu pohání dopředu a pomáhá zatáčet.'],
    ['ritni', 'řitní ploutev', 'Řitní ploutev je nepárová, leží na břiše za řitním otvorem.'],
    ['brisni', 'břišní ploutve', 'Břišní ploutve jsou párové a pomáhají udržet rovnováhu.'],
    ['prsni', 'prsní ploutve', 'Prsní ploutve jsou párové, slouží ke kormidlování a brzdění.'],
    ['skrele', 'skřele', 'Skřele jsou kostěná víčka, která chrání žábry.'],
    ['cara', 'postranní čára', 'Postranní čára vnímá pohyb a tlak vody.'],
    ['oko', 'oko', 'Ryby nemají víčka, oči mají stále otevřené.']],
    draw: (hl, lb) => {
      const F = '#c99a3e', FS = '#8a6420';
      let b = BG(320, 190, '#eaf5fb');
      b += `<path d="M266 90L310 50L298 90L310 130Z" fill="${fill(hl, 'ocasni', F)}" stroke="${stroke(hl, 'ocasni', FS)}" stroke-width="2"/>`;
      b += `<path d="M132 52C140 24 172 16 198 30L206 60C180 54 152 52 132 52Z" fill="${fill(hl, 'hrbetni', F)}" stroke="${stroke(hl, 'hrbetni', FS)}" stroke-width="2"/>`;
      b += `<path d="M200 120C210 146 226 152 240 140L234 114Z" fill="${fill(hl, 'ritni', F)}" stroke="${stroke(hl, 'ritni', FS)}" stroke-width="2"/>`;
      b += `<path d="M136 130C132 156 148 164 160 152L164 128Z" fill="${fill(hl, 'brisni', F)}" stroke="${stroke(hl, 'brisni', FS)}" stroke-width="2"/>`;
      b += '<path d="M40 92C70 48 150 40 215 56C245 64 262 80 270 90C262 100 245 116 215 124C150 140 70 136 40 92Z" fill="#e0b860" stroke="#8a6420" stroke-width="2.5"/>';
      for (let x = 112; x < 246; x += 14) for (let y = 70; y < 118; y += 12) b += `<path d="M${x} ${y}q6 6 0 12" fill="none" stroke="#b98a35" stroke-width="1"/>`;
      b += `<path d="M66 64C86 78 96 98 88 122C78 126 62 120 56 108C52 90 56 76 66 64Z" fill="${fill(hl, 'skrele', '#d6aa4e')}" stroke="${stroke(hl, 'skrele', '#8a6420')}" stroke-width="2"/>`;
      b += `<path d="M94 94C150 86 212 88 262 90" fill="none" stroke="${on(hl, 'cara') ? HLS : '#6b4b16'}" stroke-width="${on(hl, 'cara') ? 4 : 2}" stroke-dasharray="4 4"/>`;
      b += `<path d="M96 106C82 128 94 138 110 130L114 110Z" fill="${fill(hl, 'prsni', F)}" stroke="${stroke(hl, 'prsni', FS)}" stroke-width="2"/>`;
      b += `<circle cx="58" cy="84" r="8" fill="${fill(hl, 'oko', '#fff')}" stroke="${stroke(hl, 'oko', '#333')}" stroke-width="2"/><circle cx="56" cy="84" r="3.5" fill="#222"/><path d="M40 92Q46 97 53 95" fill="none" stroke="#6b4b16" stroke-width="2"/>`;
      b += ringAt(hl, 'hrbetni', 170, 34, 24) + ringAt(hl, 'ocasni', 296, 90, 26) + ringAt(hl, 'ritni', 222, 134, 18) + ringAt(hl, 'brisni', 150, 146, 18) + ringAt(hl, 'prsni', 100, 122, 18) + ringAt(hl, 'skrele', 74, 94, 26) + ringAt(hl, 'cara', 180, 88, 22) + ringAt(hl, 'oko', 58, 84, 14);
      if (lb) b += lab(170, 28, 120, 14, 'hřbetní ploutev', 'end') + lab(300, 66, 296, 14, 'ocasní ploutev', 'end') + lab(226, 140, 260, 172, 'řitní ploutev', 'start') + lab(150, 156, 160, 180, 'břišní ploutve', 'middle') + lab(98, 128, 60, 168, 'prsní ploutve', 'middle') + lab(80, 72, 30, 30, 'skřele', 'middle') + lab(236, 89, 266, 112, 'postranní čára', 'start') + lab(52, 86, 18, 120, 'oko', 'middle');
      return fin(320, 190, b, 'Stavba těla ryby');
    } };
  /* pták – stavba těla */
  const PTAK = { id: 'p', task: 'Stavba těla ptáka', q: 'Jak se nazývá zvýrazněná část těla ptáka?', parts: [
    ['zobak', 'zobák', 'Zobák je z rohoviny a nemá zuby. Jeho tvar prozradí, čím se pták živí.'],
    ['kridlo', 'křídlo', 'Křídlo je přeměněná přední končetina, nosné jsou letky.'],
    ['ocas', 'ocasní pera', 'Ocasní pera (rýdováky) slouží při letu jako kormidlo a brzda.'],
    ['behak', 'běhák s prsty', 'Ptáci chodí po zadních končetinách. Spodní část nohy se nazývá běhák.'],
    ['oko', 'oko', 'Ptáci mají výborný zrak – dravci vidí kořist z velké výšky.']],
    draw: (hl, lb) => {
      let b = BG(300, 220, '#eef6e8') + '<path d="M20 190L284 178" stroke="#7a5230" stroke-width="10" stroke-linecap="round"/>';
      b += `<path d="M194 118L270 148L262 166L186 136Z" fill="${fill(hl, 'ocas', '#6d4c30')}" stroke="${stroke(hl, 'ocas', '#3e2a18')}" stroke-width="2"/>`;
      const lg = on(hl, 'behak') ? HLS : '#c0763a';
      b += `<path d="M146 150L142 182M142 182L124 186M142 182L134 192M142 182L152 190M142 182L160 184" stroke="${lg}" stroke-width="${on(hl, 'behak') ? 6 : 4}" stroke-linecap="round"/>`;
      b += '<ellipse cx="150" cy="118" rx="60" ry="40" transform="rotate(-14 150 118)" fill="#c58b4f" stroke="#6d4c30" stroke-width="2"/><ellipse cx="126" cy="132" rx="32" ry="24" fill="#ecc99a"/>';
      b += `<path d="M126 104C160 84 202 94 224 122C198 134 160 134 130 124Z" fill="${fill(hl, 'kridlo', '#8a5a2f')}" stroke="${stroke(hl, 'kridlo', '#4e3219')}" stroke-width="2"/><path d="M150 112L210 122M146 120L200 128" stroke="#5e3d20" stroke-width="1.5"/>`;
      b += '<circle cx="96" cy="82" r="27" fill="#c58b4f" stroke="#6d4c30" stroke-width="2"/>';
      b += `<path d="M73 76L46 86L73 94Z" fill="${fill(hl, 'zobak', '#f0b429')}" stroke="${stroke(hl, 'zobak', '#a06d00')}" stroke-width="2"/>`;
      b += `<circle cx="90" cy="76" r="6" fill="${fill(hl, 'oko', '#1d1d1d')}" stroke="${stroke(hl, 'oko', '#1d1d1d')}" stroke-width="2"/><circle cx="88" cy="74" r="1.8" fill="#fff"/>`;
      b += ringAt(hl, 'zobak', 60, 86, 18) + ringAt(hl, 'kridlo', 176, 114, 34) + ringAt(hl, 'ocas', 232, 142, 26) + ringAt(hl, 'behak', 144, 176, 22) + ringAt(hl, 'oko', 90, 76, 13);
      if (lb) b += lab(54, 86, 30, 46, 'zobák', 'middle') + lab(90, 74, 110, 26, 'oko', 'middle') + lab(190, 112, 210, 50, 'křídlo', 'middle') + lab(250, 150, 270, 110, 'ocasní pera', 'middle') + lab(144, 170, 96, 206, 'běhák', 'end');
      return fin(300, 220, b, 'Stavba těla ptáka');
    } };
  /* květ – podélný řez */
  const KVETD = { id: 'k', task: 'Stavba květu', q: 'Jak se nazývá zvýrazněná část květu?', parts: [
    ['koruna', 'korunní lístky (koruna)', 'Barevné korunní lístky lákají opylovače.'],
    ['kalich', 'kališní lístky (kalich)', 'Zelené kališní lístky chrání poupě.'],
    ['tycinka', 'tyčinky', 'Tyčinka je samčí část květu – nitka a prašník s pylem.'],
    ['blizna', 'blizna', 'Na lepkavou bliznu dopadá pyl.'],
    ['cnelka', 'čnělka', 'Čnělkou prorůstá pylová láčka do semeníku.'],
    ['semenik', 'semeník', 'V semeníku jsou vajíčka. Ze semeníku se vyvine plod.'],
    ['luzko', 'květní lůžko', 'Na květním lůžku jsou upevněny všechny části květu.'],
    ['stopka', 'květní stopka', 'Květní stopka nese květ.']],
    draw: (hl, lb) => {
      let b = BG(240, 270, '#f4f9ef');
      b += `<rect x="116" y="204" width="8" height="62" fill="${fill(hl, 'stopka', '#6aa84f')}" stroke="${stroke(hl, 'stopka', '#38761d')}"/>`;
      const kz = fill(hl, 'kalich', '#6aa84f'), ks = stroke(hl, 'kalich', '#38761d');
      b += `<path d="M106 202Q80 200 70 178Q94 180 112 196Z" fill="${kz}" stroke="${ks}" stroke-width="2"/><path d="M134 202Q160 200 170 178Q146 180 128 196Z" fill="${kz}" stroke="${ks}" stroke-width="2"/>`;
      const kr = fill(hl, 'koruna', '#f48fb1'), krs = stroke(hl, 'koruna', '#ad1457');
      b += `<path d="M108 194C66 174 48 122 62 84C92 104 112 152 116 190Z" fill="${kr}" stroke="${krs}" stroke-width="2"/><path d="M132 194C174 174 192 122 178 84C148 104 128 152 124 190Z" fill="${kr}" stroke="${krs}" stroke-width="2"/>`;
      b += `<path d="M98 204Q120 188 142 204Q120 214 98 204Z" fill="${fill(hl, 'luzko', '#9ccc65')}" stroke="${stroke(hl, 'luzko', '#558b2f')}" stroke-width="2"/>`;
      const tc = on(hl, 'tycinka') ? HLS : '#8d6e63', ta = fill(hl, 'tycinka', '#ffd54f');
      for (const [x1, x2, y2] of [[110, 88, 126], [114, 102, 116], [126, 138, 116], [130, 152, 126]]) b += `<path d="M${x1} 194L${x2} ${y2}" stroke="${tc}" stroke-width="${on(hl, 'tycinka') ? 3.5 : 2}"/><ellipse cx="${x2}" cy="${y2 - 7}" rx="5" ry="9" fill="${ta}" stroke="#a07800" stroke-width="1.5"/>`;
      b += `<ellipse cx="120" cy="180" rx="14" ry="18" fill="${fill(hl, 'semenik', '#81c784')}" stroke="${stroke(hl, 'semenik', '#2e7d32')}" stroke-width="2"/><circle cx="116" cy="176" r="3" fill="#fff"/><circle cx="124" cy="182" r="3" fill="#fff"/><circle cx="117" cy="187" r="3" fill="#fff"/>`;
      b += `<rect x="117" y="112" width="6" height="52" fill="${fill(hl, 'cnelka', '#a5d6a7')}" stroke="${stroke(hl, 'cnelka', '#2e7d32')}"/>`;
      b += `<ellipse cx="120" cy="108" rx="12" ry="7" fill="${fill(hl, 'blizna', '#66bb6a')}" stroke="${stroke(hl, 'blizna', '#2e7d32')}" stroke-width="2"/>`;
      b += ringAt(hl, 'koruna', 70, 120, 26) + ringAt(hl, 'kalich', 82, 186, 18) + ringAt(hl, 'tycinka', 92, 116, 20) + ringAt(hl, 'blizna', 120, 108, 16) + ringAt(hl, 'cnelka', 120, 138, 16) + ringAt(hl, 'semenik', 120, 180, 22) + ringAt(hl, 'luzko', 120, 205, 18) + ringAt(hl, 'stopka', 120, 240, 18);
      if (lb) b += lab(120, 104, 120, 70, 'blizna') + lab(122, 140, 200, 140, 'čnělka', 'start') + lab(134, 182, 200, 166, 'semeník', 'start') + lab(88, 120, 36, 104, 'prašník', 'end') + lab(100, 160, 30, 150, 'tyčinka', 'end') + lab(170, 110, 214, 96, 'koruna', 'start') + lab(164, 182, 206, 196, 'kalich', 'start') + lab(108, 206, 40, 220, 'lůžko', 'end') + lab(124, 246, 170, 252, 'stopka', 'start');
      return fin(240, 270, b, 'Stavba květu');
    } };
  /* stavba těla rostliny */
  const ROSTL = { id: 's', task: 'Stavba rostliny', q: 'Jak se nazývá zvýrazněná část rostliny?', parts: [
    ['koren', 'kořen', 'Kořen upevňuje rostlinu v půdě a nasává vodu s minerálními látkami.'],
    ['stonek', 'stonek', 'Stonek nese listy a květy a vede vodu a živiny.'],
    ['list', 'list', 'V listech probíhá fotosyntéza.'],
    ['kvet', 'květ', 'Květ je orgán rozmnožování.'],
    ['plod', 'plod', 'Plod se vyvíjí ze semeníku a obsahuje semena.']],
    draw: (hl, lb) => {
      let b = BG(240, 290, '#eef6fb') + '<rect y="176" width="240" height="114" fill="#d7c0a0"/><path d="M0 176H240" stroke="#8d6e63" stroke-width="3"/>';
      const kc = on(hl, 'koren') ? HLS : '#8d6e63', kw = on(hl, 'koren') ? 5 : 3.5;
      b += `<path d="M120 176V268M120 196L92 222M120 206L150 232M120 226L98 252M120 240L142 262M92 222L80 240M150 232L164 248" stroke="${kc}" stroke-width="${kw}" stroke-linecap="round" fill="none"/>`;
      b += `<path d="M120 176V62" stroke="${on(hl, 'stonek') ? HLS : '#558b2f'}" stroke-width="${on(hl, 'stonek') ? 9 : 6}"/>`;
      const lz = fill(hl, 'list', '#7cb342'), ls = stroke(hl, 'list', '#33691e');
      b += `<path d="M120 150C96 132 70 134 56 146C74 160 100 160 120 150Z" fill="${lz}" stroke="${ls}" stroke-width="2"/><path d="M120 118C146 100 172 104 186 116C168 130 142 128 120 118Z" fill="${lz}" stroke="${ls}" stroke-width="2"/><path d="M120 92C100 78 80 80 70 90C84 102 104 102 120 92Z" fill="${lz}" stroke="${ls}" stroke-width="2"/>`;
      b += `<path d="M120 132L150 140" stroke="#558b2f" stroke-width="3"/><path d="M146 132C166 130 180 140 178 154C168 160 150 154 146 140Z" fill="${fill(hl, 'plod', '#c62828')}" stroke="${stroke(hl, 'plod', '#7f0000')}" stroke-width="2"/>`;
      const kv = fill(hl, 'kvet', '#f6c945'), kvs = stroke(hl, 'kvet', '#b8860b');
      for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5 - Math.PI / 2; b += `<circle cx="${(120 + 15 * Math.cos(a)).toFixed(1)}" cy="${(48 + 15 * Math.sin(a)).toFixed(1)}" r="11" fill="${kv}" stroke="${kvs}" stroke-width="1.5"/>`; }
      b += '<circle cx="120" cy="48" r="8" fill="#e65100"/>';
      b += ringAt(hl, 'koren', 120, 228, 40) + ringAt(hl, 'stonek', 120, 170, 18) + ringAt(hl, 'list', 86, 148, 30) + ringAt(hl, 'kvet', 120, 48, 30) + ringAt(hl, 'plod', 162, 146, 20);
      if (lb) b += lab(132, 46, 190, 34, 'květ', 'start') + lab(170, 150, 206, 164, 'plod', 'start') + lab(80, 146, 30, 120, 'list', 'middle') + lab(120, 168, 60, 186, 'stonek', 'end') + lab(146, 232, 196, 240, 'kořen', 'start');
      return fin(240, 290, b, 'Stavba rostliny');
    } };
  /* list */
  const LISTD = { id: 'l', task: 'Stavba listu', q: 'Jak se nazývá zvýrazněná část listu?', parts: [
    ['cepel', 'čepel', 'Čepel je plochá část listu, kde probíhá fotosyntéza.'],
    ['rapik', 'řapík', 'Řapík je stopka listu, připojuje čepel ke stonku.'],
    ['zilnatina', 'žilnatina', 'Žilky jsou cévní svazky – vedou vodu a látky.'],
    ['pupen', 'úžlabní pupen', 'V úžlabí listu je pupen – vyroste z něj větévka nebo květ.']],
    draw: (hl, lb) => {
      let b = BG(240, 200, '#f4f9ef') + '<path d="M44 196V8" stroke="#6d4c41" stroke-width="8"/>';
      b += `<path d="M46 128L86 108" stroke="${on(hl, 'rapik') ? HLS : '#558b2f'}" stroke-width="${on(hl, 'rapik') ? 7 : 5}" stroke-linecap="round"/>`;
      b += `<path d="M86 108C110 60 170 34 226 40C214 92 158 132 86 108Z" fill="${fill(hl, 'cepel', '#8bc34a')}" stroke="${stroke(hl, 'cepel', '#33691e')}" stroke-width="2.5"/>`;
      const zc = on(hl, 'zilnatina') ? HLS : '#33691e', zw = on(hl, 'zilnatina') ? 3 : 1.6;
      b += `<path d="M86 108Q150 82 224 42M112 96L118 70M134 88L148 58M156 79L174 50M180 68L198 44M112 96L138 104M134 88L164 96M156 79L186 84M180 68L204 70" stroke="${zc}" stroke-width="${zw}" fill="none"/>`;
      b += `<ellipse cx="52" cy="120" rx="6" ry="10" transform="rotate(30 52 120)" fill="${fill(hl, 'pupen', '#a1887f')}" stroke="${stroke(hl, 'pupen', '#4e342e')}" stroke-width="2"/>`;
      b += ringAt(hl, 'cepel', 160, 74, 40) + ringAt(hl, 'rapik', 66, 118, 18) + ringAt(hl, 'zilnatina', 150, 80, 22) + ringAt(hl, 'pupen', 52, 120, 14);
      if (lb) b += lab(190, 70, 200, 130, 'čepel', 'middle') + lab(66, 118, 90, 150, 'řapík', 'start') + lab(150, 82, 150, 20, 'žilnatina', 'middle') + lab(52, 124, 20, 170, 'pupen', 'start');
      return fin(240, 200, b, 'Stavba listu');
    } };
  /* ptačí vejce */
  const VEJCE = { id: 'v', task: 'Ptačí vejce', q: 'Jak se nazývá zvýrazněná část ptačího vejce?', parts: [
    ['skorapka', 'skořápka', 'Vápenitá skořápka chrání zárodek, ale propouští vzduch.'],
    ['bilek', 'bílek', 'Bílek chrání zárodek a obsahuje vodu a bílkoviny.'],
    ['zloutek', 'žloutek', 'Žloutek je zásoba potravy pro vyvíjející se zárodek.'],
    ['tercik', 'zárodečný terčík', 'Ze zárodečného terčíku se vyvine mládě.'],
    ['poutka', 'poutka', 'Poutka drží žloutek uprostřed vejce.'],
    ['komurka', 'vzduchová komůrka', 'Vzduchová komůrka je na tupém konci – mládě se z ní poprvé nadechne.']],
    draw: (hl, lb) => {
      let b = BG(280, 190, '#fff8ee');
      const eg = 'M40 96C40 46 110 22 170 28C226 34 252 70 252 96C252 122 226 158 170 164C110 170 40 146 40 96Z';
      b += `<path d="${eg}" fill="${fill(hl, 'bilek', '#fdfcf6')}" stroke="${stroke(hl, 'skorapka', '#c8a97e')}" stroke-width="${on(hl, 'skorapka') ? 9 : 6}"/>`;
      b += `<path d="M50 62C44 80 44 112 50 130C62 120 66 74 50 62Z" fill="${fill(hl, 'komurka', '#dfeaf4')}" stroke="${stroke(hl, 'komurka', '#9bb3c9')}" stroke-width="2"/>`;
      const pc = on(hl, 'poutka') ? HLS : '#d8d2bf';
      b += `<path d="M110 96C100 92 92 100 82 96C74 92 70 100 62 96M182 96C192 92 200 100 210 96C220 92 226 100 236 96" fill="none" stroke="${pc}" stroke-width="${on(hl, 'poutka') ? 5 : 4}"/>`;
      b += `<circle cx="146" cy="96" r="36" fill="${fill(hl, 'zloutek', '#ffcc33')}" stroke="${stroke(hl, 'zloutek', '#e0a800')}" stroke-width="2"/>`;
      b += `<ellipse cx="146" cy="64" rx="9" ry="4" fill="${fill(hl, 'tercik', '#fffdf3')}" stroke="${stroke(hl, 'tercik', '#d6b25e')}" stroke-width="1.5"/>`;
      b += ringAt(hl, 'skorapka', 200, 40, 20) + ringAt(hl, 'bilek', 212, 126, 22) + ringAt(hl, 'zloutek', 146, 110, 24) + ringAt(hl, 'tercik', 146, 64, 14) + ringAt(hl, 'poutka', 216, 96, 18) + ringAt(hl, 'komurka', 52, 96, 18);
      if (lb) b += lab(146, 62, 120, 14, 'zárodečný terčík', 'end') + lab(160, 110, 160, 182, 'žloutek', 'middle') + lab(222, 96, 266, 70, 'poutko', 'end') + lab(206, 130, 250, 160, 'bílek', 'end') + lab(220, 44, 250, 22, 'skořápka', 'end') + lab(52, 96, 24, 176, 'vzduchová komůrka', 'start');
      return fin(280, 190, b, 'Ptačí vejce');
    } };
  /* mech */
  const MECH = { id: 'm', task: 'Stavba mechu', q: 'Jak se nazývá zvýrazněná část mechu?', parts: [
    ['tobolka', 'tobolka (výtrusnice)', 'V tobolce se tvoří výtrusy, kterými se mech rozmnožuje.'],
    ['stet', 'štět', 'Štět je tenká stopka, která nese tobolku.'],
    ['listky', 'lístky', 'Lístky provádějí fotosyntézu a přijímají vodu.'],
    ['lodyzka', 'lodyžka', 'Lodyžka nese lístky.'],
    ['rhiz', 'příchytná vlákna', 'Příchytná vlákna (rhizoidy) drží mech v podkladu. Pravé kořeny mechy nemají.']],
    draw: (hl, lb) => {
      let b = BG(220, 270, '#f1f7ee') + '<rect y="228" width="220" height="42" fill="#c9b28f"/>';
      const rc = on(hl, 'rhiz') ? HLS : '#8d6e63';
      b += `<path d="M110 230L96 262M110 230L104 266M110 230L118 264M110 230L128 258M110 230L86 252" stroke="${rc}" stroke-width="${on(hl, 'rhiz') ? 3 : 1.5}"/>`;
      b += `<path d="M110 230V128" stroke="${on(hl, 'lodyzka') ? HLS : '#558b2f'}" stroke-width="${on(hl, 'lodyzka') ? 7 : 4}"/>`;
      const lz = fill(hl, 'listky', '#7cb342');
      for (let y = 136; y < 226; y += 10) b += `<path d="M110 ${y}L${y % 20 ? 84 : 136} ${y - 10}L110 ${y + 4}Z" fill="${lz}" stroke="${stroke(hl, 'listky', '#33691e')}" stroke-width="1"/>`;
      b += `<path d="M110 130C110 100 118 70 116 46" fill="none" stroke="${on(hl, 'stet') ? HLS : '#8e4b2a'}" stroke-width="${on(hl, 'stet') ? 5 : 3}"/>`;
      b += `<ellipse cx="118" cy="34" rx="9" ry="16" transform="rotate(20 118 34)" fill="${fill(hl, 'tobolka', '#a1662f')}" stroke="${stroke(hl, 'tobolka', '#5d3a17')}" stroke-width="2"/><path d="M116 18L126 12L128 22Z" fill="#d7ccc8"/>`;
      b += ringAt(hl, 'tobolka', 118, 34, 22) + ringAt(hl, 'stet', 114, 90, 18) + ringAt(hl, 'listky', 110, 180, 34) + ringAt(hl, 'lodyzka', 110, 200, 14) + ringAt(hl, 'rhiz', 108, 248, 26);
      if (lb) b += lab(126, 34, 176, 30, 'tobolka', 'start') + lab(114, 90, 170, 90, 'štět', 'start') + lab(130, 166, 176, 150, 'lístky', 'start') + lab(110, 206, 48, 196, 'lodyžka', 'end') + lab(96, 250, 40, 252, 'příchytná vlákna', 'middle');
      return fin(220, 270, b, 'Stavba mechu');
    } };
  /* rostlinná buňka */
  const BUNKAD = { id: 'b', task: 'Rostlinná buňka', q: 'Jak se nazývá zvýrazněná část rostlinné buňky?', parts: [
    ['stena', 'buněčná stěna', 'Pevná buněčná stěna dává rostlinné buňce tvar. Živočišná buňka ji nemá.'],
    ['membrana', 'cytoplazmatická membrána', 'Membrána ohraničuje buňku a propouští látky dovnitř a ven.'],
    ['jadro', 'jádro', 'Jádro řídí buňku a obsahuje dědičnou informaci.'],
    ['chloroplast', 'chloroplasty', 'V chloroplastech probíhá fotosyntéza.'],
    ['vakuola', 'vakuola', 'Vakuola je dutinka s buněčnou šťávou.'],
    ['cytoplazma', 'cytoplazma', 'Cytoplazma vyplňuje buňku, probíhají v ní životní děje.']],
    draw: (hl, lb) => {
      let b = BG(280, 200, '#f7fbf4');
      b += `<rect x="30" y="20" width="220" height="160" rx="18" fill="${fill(hl, 'stena', '#a5d6a7')}" stroke="${stroke(hl, 'stena', '#2e7d32')}" stroke-width="3"/>`;
      b += `<rect x="42" y="32" width="196" height="136" rx="12" fill="${fill(hl, 'cytoplazma', '#e8f5e9')}" stroke="${on(hl, 'membrana') ? HLS : '#558b2f'}" stroke-width="${on(hl, 'membrana') ? 4 : 2}" stroke-dasharray="${on(hl, 'membrana') ? '0' : '5 3'}"/>`;
      b += `<path d="M96 60C140 44 200 54 210 92C220 130 170 150 124 144C82 140 70 100 96 60Z" fill="${fill(hl, 'vakuola', '#cfe8f7')}" stroke="${stroke(hl, 'vakuola', '#5b9bd5')}" stroke-width="2"/>`;
      b += `<circle cx="70" cy="130" r="18" fill="${fill(hl, 'jadro', '#b39ddb')}" stroke="${stroke(hl, 'jadro', '#5e35b1')}" stroke-width="2"/><circle cx="74" cy="126" r="6" fill="#7e57c2"/>`;
      const cz = fill(hl, 'chloroplast', '#43a047'), cs = stroke(hl, 'chloroplast', '#1b5e20');
      for (const [x, y, r] of [[64, 56, 20], [222, 60, -30], [226, 140, 15], [176, 156, -10], [100, 160, 30], [56, 92, 70]]) b += `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" transform="rotate(${r} ${x} ${y})" fill="${cz}" stroke="${cs}" stroke-width="1.5"/>`;
      b += ringAt(hl, 'stena', 250, 100, 16) + ringAt(hl, 'membrana', 238, 112, 14) + ringAt(hl, 'jadro', 70, 130, 24) + ringAt(hl, 'chloroplast', 64, 56, 18) + ringAt(hl, 'vakuola', 150, 96, 34) + ringAt(hl, 'cytoplazma', 200, 152, 16);
      if (lb) b += lab(150, 100, 150, 100, 'vakuola') + lab(70, 144, 70, 194, 'jádro') + lab(64, 56, 30, 12, 'chloroplast', 'start') + lab(250, 60, 266, 14, 'stěna', 'end') + lab(238, 124, 270, 194, 'membrána', 'end') + lab(196, 150, 176, 194, 'cytoplazma');
      return fin(280, 200, b, 'Rostlinná buňka');
    } };
  /* hmyz */
  const HMYZ = { id: 'h', task: 'Stavba těla hmyzu', q: 'Jak se nazývá zvýrazněná část těla hmyzu?', parts: [
    ['hlava', 'hlava', 'Na hlavě jsou tykadla, složené oči a ústní ústrojí.'],
    ['hrud', 'hruď', 'Z hrudi vyrůstají tři páry nohou a křídla.'],
    ['zadecek', 'zadeček', 'V zadečku je většina vnitřních orgánů.'],
    ['tykadla', 'tykadla', 'Tykadla slouží k hmatu a čichu.'],
    ['nohy', 'nohy', 'Hmyz má šest nohou – tři páry na hrudi.'],
    ['kridla', 'křídla', 'Většina hmyzu má dva páry křídel.']],
    draw: (hl, lb) => {
      let b = BG(260, 230, '#f7f4ec');
      const nc = on(hl, 'nohy') ? HLS : '#333', nw = on(hl, 'nohy') ? 4 : 2.5;
      b += `<path d="M120 92L80 74L66 52M120 106L74 108L58 124M122 118L86 144L80 168M140 92L180 74L194 52M140 106L186 108L202 124M138 118L174 144L180 168" stroke="${nc}" stroke-width="${nw}" fill="none" stroke-linejoin="round"/>`;
      b += `<path d="M124 48C112 30 98 22 88 14M136 48C148 30 162 22 172 14" stroke="${on(hl, 'tykadla') ? HLS : '#333'}" stroke-width="${on(hl, 'tykadla') ? 4 : 2.5}" fill="none"/>`;
      b += `<ellipse cx="130" cy="166" rx="26" ry="44" fill="${fill(hl, 'zadecek', '#f2b134')}" stroke="${stroke(hl, 'zadecek', '#7a4f00')}" stroke-width="2"/><path d="M106 152H154M104 170H156M108 188H152" stroke="#3a2a00" stroke-width="4"/>`;
      const kz = on(hl, 'kridla') ? 'rgba(255,176,0,.75)' : 'rgba(170,205,240,.65)', ks = stroke(hl, 'kridla', '#5b86b0');
      b += `<ellipse cx="96" cy="118" rx="44" ry="18" transform="rotate(-24 96 118)" fill="${kz}" stroke="${ks}" stroke-width="1.5"/><ellipse cx="164" cy="118" rx="44" ry="18" transform="rotate(24 164 118)" fill="${kz}" stroke="${ks}" stroke-width="1.5"/>`;
      b += `<ellipse cx="130" cy="102" rx="20" ry="24" fill="${fill(hl, 'hrud', '#8d6e63')}" stroke="${stroke(hl, 'hrud', '#3e2723')}" stroke-width="2"/>`;
      b += `<circle cx="130" cy="62" r="16" fill="${fill(hl, 'hlava', '#6d4c41')}" stroke="${stroke(hl, 'hlava', '#3e2723')}" stroke-width="2"/><ellipse cx="120" cy="58" rx="5" ry="7" fill="#222"/><ellipse cx="140" cy="58" rx="5" ry="7" fill="#222"/>`;
      b += ringAt(hl, 'hlava', 130, 62, 22) + ringAt(hl, 'hrud', 130, 102, 26) + ringAt(hl, 'zadecek', 130, 168, 30) + ringAt(hl, 'tykadla', 96, 22, 18) + ringAt(hl, 'nohy', 70, 112, 18) + ringAt(hl, 'kridla', 60, 132, 22);
      if (lb) b += lab(144, 62, 214, 60, 'hlava', 'start') + lab(146, 102, 226, 92, 'hruď', 'start') + lab(150, 176, 214, 196, 'zadeček', 'start') + lab(170, 18, 214, 26, 'tykadla', 'start') + lab(80, 168, 26, 150, 'noha', 'middle') + lab(92, 110, 34, 86, 'křídlo', 'middle');
      return fin(260, 230, b, 'Stavba těla hmyzu');
    } };
  /* vývoj žáby */
  const VYVOJ = { id: 'z', task: 'Vývoj žáby', q: 'Které vývojové stadium žáby je zvýrazněné?', parts: [
    ['vajicka', 'vajíčka (snůška)', 'Žába klade vajíčka v rosolovitém obalu do vody.'],
    ['pulec', 'pulec', 'Pulec žije ve vodě, má ocas a dýchá žábrami.'],
    ['pulec2', 'pulec s nohama', 'Pulci nejdřív narostou zadní nohy, pak přední.'],
    ['zabka', 'žabka s ocáskem', 'Mladá žabka už dýchá plícemi a ocásek se jí zmenšuje.'],
    ['zaba', 'dospělá žába', 'Dospělá žába nemá ocas, dýchá plícemi a kůží.']],
    draw: (hl, lb) => {
      let b = BG(300, 230, '#eaf5fb') + '<defs><marker id="prar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6b8ba4"/></marker></defs>';
      b += '<path d="M182 40Q226 46 240 70M252 124Q248 160 226 178M174 196Q150 206 126 196M70 176Q46 156 46 124M52 72Q70 40 118 38" fill="none" stroke="#6b8ba4" stroke-width="2.5" marker-end="url(#prar)"/>';
      const pos = { vajicka: [150, 36], pulec: [250, 96], pulec2: [210, 182], zabka: [90, 186], zaba: [50, 92] };
      const bgc = k => (on(hl, k) ? `<circle cx="${pos[k][0]}" cy="${pos[k][1]}" r="30" fill="#fff1c7" stroke="${HLS}" stroke-width="3"/>` : '');
      b += Object.keys(pos).map(bgc).join('');
      b += [[140, 30], [152, 26], [162, 34], [146, 42], [158, 44], [136, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#dfeaf0" stroke="#9fb5c4"/><circle cx="${x}" cy="${y}" r="2.6" fill="#222"/>`).join('');
      b += '<ellipse cx="244" cy="96" rx="11" ry="8" fill="#5d4037"/><path d="M254 96Q268 88 276 98Q266 104 254 100Z" fill="#8d6e63"/><path d="M236 92l-5-4M236 100l-5 4" stroke="#5d4037" stroke-width="2"/>';
      b += '<ellipse cx="204" cy="182" rx="12" ry="9" fill="#6d5a3a"/><path d="M215 182Q230 174 238 184Q228 190 215 186Z" fill="#8d7a52"/><path d="M206 190l4 9l6-1M198 190l-3 9l-6 0" stroke="#6d5a3a" stroke-width="2.5" fill="none"/>';
      b += '<ellipse cx="88" cy="186" rx="14" ry="10" fill="#7cb342"/><path d="M100 188Q108 186 110 192" stroke="#7cb342" stroke-width="4" fill="none"/><path d="M80 194l-8 8M96 194l8 8M80 180l-8-6M96 180l8-6" stroke="#558b2f" stroke-width="3"/><circle cx="82" cy="180" r="2.5" fill="#222"/><circle cx="94" cy="180" r="2.5" fill="#222"/>';
      b += '<ellipse cx="50" cy="96" rx="20" ry="13" fill="#689f38"/><path d="M32 104q-10 6-4 12h14M68 104q10 6 4 12H58" stroke="#33691e" stroke-width="3" fill="none"/><circle cx="42" cy="84" r="5" fill="#8bc34a" stroke="#33691e"/><circle cx="58" cy="84" r="5" fill="#8bc34a" stroke="#33691e"/><circle cx="42" cy="84" r="2" fill="#222"/><circle cx="58" cy="84" r="2" fill="#222"/>';
      if (lb) b += T_(150, 72, 'vajíčka', 'middle', 11) + T_(250, 124, 'pulec', 'middle', 11) + T_(210, 212, 'pulec s nohama', 'middle', 11) + T_(90, 216, 'žabka', 'middle', 11) + T_(50, 126, 'žába', 'middle', 11);
      return SV(300, 230, b, 'Vývoj žáby');
    } };
  /* plody */
  function plod(t) {
    let b = BG(170, 150, '#fffaf2');
    if (t === 'bobule') { b += '<path d="M86 22Q92 10 102 8" stroke="#6d4c41" stroke-width="3" fill="none"/><circle cx="85" cy="80" r="52" fill="#b5d96a" stroke="#6b8e23" stroke-width="3"/><circle cx="85" cy="80" r="44" fill="#d8efa0"/>'; for (const [x, y, r] of [[70, 68, 20], [100, 66, -20], [72, 96, 160], [100, 96, 200]]) b += `<ellipse cx="${x}" cy="${y}" rx="5" ry="9" transform="rotate(${r} ${x} ${y})" fill="#8d6e3a"/>`; }
    if (t === 'peckovice') b += '<path d="M84 28Q88 10 104 4" stroke="#4e7d2a" stroke-width="3" fill="none"/><circle cx="84" cy="84" r="52" fill="#c62828" stroke="#7f0000" stroke-width="3"/><circle cx="84" cy="84" r="44" fill="#ef9a9a"/><ellipse cx="84" cy="84" rx="18" ry="22" fill="#e9d6b0" stroke="#8d6e3a" stroke-width="3"/><ellipse cx="84" cy="84" rx="8" ry="11" fill="#a1887f"/>';
    if (t === 'malvice') { b += '<path d="M85 30Q88 14 96 8" stroke="#6d4c41" stroke-width="4" fill="none"/><path d="M85 30C60 14 22 30 24 74C26 118 58 142 85 132C112 142 144 118 146 74C148 30 110 14 85 30Z" fill="#fff3c4" stroke="#c62828" stroke-width="5"/>'; b += '<path d="M85 58L95 78L85 98L75 78Z M65 78L85 68L105 78L85 88Z" fill="#f5e3a3" stroke="#b08d3e" stroke-width="1.5"/>'; for (const [x, y, r] of [[85, 66, 0], [96, 78, 90], [85, 90, 180], [74, 78, 270]]) b += `<ellipse cx="${x}" cy="${y}" rx="3" ry="6" transform="rotate(${r} ${x} ${y})" fill="#5d4037"/>`; }
    if (t === 'lusk') { b += '<path d="M14 92C40 54 120 48 158 66C130 102 50 116 14 92Z" fill="#9ccc65" stroke="#33691e" stroke-width="3"/><path d="M18 88C50 62 120 58 154 68" stroke="#33691e" stroke-width="2" fill="none"/>'; for (let i = 0; i < 5; i++) b += `<circle cx="${44 + i * 22}" cy="${80 - i * 2}" r="9" fill="#7cb342" stroke="#33691e" stroke-width="1.5"/>`; }
    if (t === 'sesule') { b += '<path d="M84 140V12" stroke="#d6cfa8" stroke-width="7"/><path d="M78 132C60 100 60 40 80 14" fill="none" stroke="#9e9d24" stroke-width="5"/><path d="M90 132C108 100 108 40 88 14" fill="none" stroke="#9e9d24" stroke-width="5"/>'; for (let y = 30; y < 126; y += 14) b += `<circle cx="${y % 28 ? 78 : 90}" cy="${y}" r="4.5" fill="#5d4037"/>`; }
    if (t === 'tobolka') { b += '<path d="M85 146V118" stroke="#7cb342" stroke-width="5"/><path d="M85 120C46 120 40 66 58 46C70 34 100 34 112 46C130 66 124 120 85 120Z" fill="#a5c77f" stroke="#558b2f" stroke-width="3"/><ellipse cx="85" cy="42" rx="30" ry="8" fill="#c5d6a8" stroke="#558b2f" stroke-width="2.5"/>'; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; b += `<path d="M85 42L${(85 + 28 * Math.cos(a)).toFixed(1)} ${(42 + 7 * Math.sin(a)).toFixed(1)}" stroke="#558b2f" stroke-width="1.5"/>`; } for (const x of [64, 76, 94, 106]) b += `<circle cx="${x}" cy="54" r="2.5" fill="#33691e"/>`; }
    if (t === 'nazka') { b += '<path d="M85 140C86 120 84 110 85 96" stroke="#795548" stroke-width="5"/><path d="M85 96V42" stroke="#bdbdbd" stroke-width="1.5"/>'; for (let i = 0; i < 15; i++) { const a = Math.PI + i * Math.PI / 14; b += `<path d="M85 42L${(85 + 52 * Math.cos(a)).toFixed(1)} ${(42 + 30 * Math.sin(a)).toFixed(1)}" stroke="#9e9e9e" stroke-width="1.2"/>`; } }
    if (t === 'obilka') b += '<path d="M85 18C120 18 132 70 120 108C110 136 60 136 50 108C38 70 50 18 85 18Z" fill="#e0b860" stroke="#9c7420" stroke-width="3"/><path d="M85 30C80 60 80 100 85 128" stroke="#9c7420" stroke-width="2.5" fill="none"/><path d="M78 18L74 6M85 18V4M92 18L96 6" stroke="#c9a14a" stroke-width="2"/><ellipse cx="85" cy="122" rx="10" ry="6" fill="#f3dfa6"/>';
    if (t === 'orisek') b += '<path d="M40 112C30 84 60 70 66 96L72 112ZM130 112C140 84 110 70 104 96L98 112Z" fill="#9ccc65" stroke="#558b2f" stroke-width="2"/><circle cx="85" cy="72" r="44" fill="#a0632f" stroke="#5d3a17" stroke-width="3"/><path d="M50 98C70 116 100 116 120 98" stroke="#d7b48a" stroke-width="10" fill="none"/><path d="M85 28V20" stroke="#5d3a17" stroke-width="4"/>';
    return SV(170, 150, b, 'Plod');
  }
  const PLODY_T = [
    ['bobule', 'bobule', 'Bobule má dužnaté oplodí s mnoha semeny – rybíz, hroznové víno, rajče, borůvka.'],
    ['peckovice', 'peckovice', 'Peckovice má dužninu a uvnitř tvrdou pecku se semenem – třešeň, švestka, meruňka.'],
    ['malvice', 'malvice', 'Malvice má uprostřed jádřinec se semeny – jablko, hruška, jeřabina.'],
    ['lusk', 'lusk', 'Lusk se otevírá dvěma švy a semena jsou přirostlá na švu – hrách, fazol.'],
    ['sesule', 'šešule', 'Šešule má uprostřed blanitou přepážku se semeny – řepka, hořčice.'],
    ['tobolka', 'tobolka', 'Tobolka se otevírá otvory nebo chlopněmi – mák, tulipán.'],
    ['nazka', 'nažka', 'Nažka má jediné semeno, pampeliška ji má s chmýrem.'],
    ['obilka', 'obilka', 'Obilka je plod trav a obilí – oplodí je srostlé se semenem.'],
    ['orisek', 'oříšek', 'Oříšek má tvrdé dřevnaté oplodí – líska.']];
  /* zobáky */
  function zobak(t) {
    let b = BG(170, 130, '#eef6fb');
    const head = (c, eye) => `<circle cx="104" cy="62" r="34" fill="${c}" stroke="#4e3a2a" stroke-width="2"/><circle cx="${eye || 92}" cy="52" r="5" fill="#111"/><circle cx="${(eye || 92) - 1.5}" cy="50.5" r="1.5" fill="#fff"/>`;
    if (t === 'hak') b += head('#8d6e63') + '<path d="M72 54C52 52 40 62 44 80C46 72 56 70 62 76L74 70Z" fill="#f2c14e" stroke="#8a6400" stroke-width="2"/><path d="M104 28C120 28 130 36 134 48" stroke="#fff" stroke-width="6" fill="none"/>';
    if (t === 'cedidlo') b += head('#2e7d32') + '<path d="M74 58C50 54 22 56 18 66C22 76 50 78 76 72Z" fill="#f9a825" stroke="#8a6400" stroke-width="2"/><path d="M26 66H70" stroke="#8a6400" stroke-width="1.5"/><path d="M30 63v6M38 63v6M46 63v6M54 63v6M62 63v6" stroke="#8a6400"/>';
    if (t === 'dlato') b += head('#fafafa') + '<path d="M86 30C96 22 118 22 128 32L110 40Z" fill="#d32f2f"/><path d="M72 58L22 62L72 70Z" fill="#616161" stroke="#212121" stroke-width="2"/><path d="M80 74H120" stroke="#212121" stroke-width="6"/>';
    if (t === 'kuzel') b += head('#c58b4f') + '<path d="M74 46C52 52 46 62 50 68C54 74 66 78 76 78Z" fill="#b0bec5" stroke="#455a64" stroke-width="2"/><path d="M50 66H76" stroke="#455a64" stroke-width="1.5"/>';
    if (t === 'tenky') b += head('#8d6e63') + '<path d="M96 80C104 96 128 96 132 80C124 86 106 86 96 80Z" fill="#e65100"/><path d="M72 58L40 63L72 66Z" fill="#3e2723"/>';
    if (t === 'dlouhy') b += '<path d="M124 130C118 104 120 92 112 84" stroke="#9e9e9e" stroke-width="14" fill="none"/>' + head('#b0bec5', 96) + '<path d="M90 44C100 36 120 34 132 40" stroke="#212121" stroke-width="5" fill="none"/><path d="M74 58L6 62L74 68Z" fill="#f9a825" stroke="#8a6400" stroke-width="1.5"/>';
    return SV(170, 130, b, 'Zobák');
  }
  const ZOBAKY = [
    ['hak', 'masem – trhá kořist', 'orel', 'Hákovitý zobák mají dravci a sovy – trhají jím maso kořisti.'],
    ['cedidlo', 'cedí potravu z vody', 'kachna', 'Plochý zobák s lištami na okraji má kachna – cedí jím drobné živočichy a rostliny z vody.'],
    ['dlato', 'tesá do dřeva a vytahuje larvy', 'datel', 'Rovný silný zobák jako dláto má datel a strakapoud – tesá do kůry a dřeva.'],
    ['kuzel', 'louská semena', 'dlask', 'Krátký silný kuželovitý zobák mají zrnožraví ptáci – dlask, pěnkava, zvonek.'],
    ['tenky', 'sbírá hmyz', 'červenka', 'Tenký špičatý zobák jako pinzeta mají hmyzožraví ptáci – červenka, rehek, lejsek.'],
    ['dlouhy', 'loví ryby a žáby v mělké vodě', 'volavka', 'Dlouhý ostrý zobák, dlouhý krk a nohy mají brodiví ptáci – volavka, čáp.']];
  /* nohy */
  function noha(t) {
    let b = BG(150, 150, '#f5f7ee');
    if (t === 'plovaci') b += '<path d="M75 10V70" stroke="#f57c00" stroke-width="8"/><path d="M75 70L30 120Q75 108 120 120Z" fill="#ffb74d" stroke="#e65100" stroke-width="3"/><path d="M75 70L30 120M75 70L75 124M75 70L120 120" stroke="#e65100" stroke-width="4"/><path d="M75 70L86 54" stroke="#e65100" stroke-width="3"/>';
    if (t === 'splhava') b += '<rect x="96" y="0" width="54" height="150" fill="#8d6e63"/><path d="M100 20v30M110 60v30M104 100v30" stroke="#5d4037" stroke-width="2"/><path d="M20 70L70 76" stroke="#607d8b" stroke-width="8"/><path d="M70 76L98 52M70 76L100 66M70 76L98 98M70 76L100 110" stroke="#455a64" stroke-width="5" stroke-linecap="round"/>' + T_(6, 140, '2 prsty vpřed, 2 vzad', 'start', 8.5);
    if (t === 'dravci') b += '<path d="M75 8V60" stroke="#f9a825" stroke-width="12"/><path d="M75 60L36 92M75 60L62 104M75 60L96 102M75 60L112 70" stroke="#f9a825" stroke-width="9" stroke-linecap="round"/><path d="M36 92q-12 8-6 20M62 104q-6 12 4 18M96 102q6 12-4 18M112 70q14 2 14 16" stroke="#212121" stroke-width="4" fill="none" stroke-linecap="round"/>';
    if (t === 'brodiva') b += '<rect y="118" width="150" height="32" fill="#90caf9"/><path d="M75 0V112" stroke="#d84315" stroke-width="5"/><path d="M75 112L24 126M75 112L75 136M75 112L126 126M75 112L60 104" stroke="#d84315" stroke-width="4" stroke-linecap="round"/>';
    if (t === 'hrabava') b += '<rect y="120" width="150" height="30" fill="#bcaaa4"/><path d="M30 136l20-6M90 140l22-8" stroke="#8d6e63" stroke-width="2"/><path d="M75 6V80" stroke="#fbc02d" stroke-width="12"/><path d="M73 48L58 44" stroke="#fbc02d" stroke-width="5"/><path d="M75 80L34 116M75 80L76 122M75 80L116 116M75 80L58 72" stroke="#fbc02d" stroke-width="9" stroke-linecap="round"/>';
    if (t === 'pevci') b += '<path d="M0 98L150 92" stroke="#6d4c41" stroke-width="14" stroke-linecap="round"/><path d="M75 6V72" stroke="#8d6e63" stroke-width="6"/><path d="M75 72Q58 84 50 102M75 72Q70 90 66 106M75 72Q84 90 82 106M75 72Q96 80 100 98" stroke="#8d6e63" stroke-width="4" fill="none" stroke-linecap="round"/>' + T_(75, 136, '3 prsty vpřed, 1 vzad', 'middle', 9);
    return SV(150, 150, b, 'Ptačí noha');
  }
  const NOHY = [
    ['plovaci', 'plavání', 'Plovací blány mezi třemi předními prsty mají kachny, husy a labutě.'],
    ['splhava', 'šplhání po kmenech', 'Šplhavou nohu – dva prsty dopředu a dva dozadu – mají datel a strakapoud.'],
    ['dravci', 'chytání a držení kořisti', 'Silné prsty s ostrými zahnutými drápy (pařáty) mají dravci a sovy.'],
    ['brodiva', 'brodění v mělké vodě', 'Dlouhé nohy s rozprostřenými prsty mají brodiví ptáci – čáp a volavka.'],
    ['hrabava', 'hrabání v zemi', 'Silné nohy s tupými drápy mají hrabaví ptáci – slepice, bažant, koroptev.'],
    ['pevci', 'sezení na větvi', 'Pěvci mají tři prsty vpřed a jeden vzad – pevně obejmou větev.']];
  /* srdce obratlovců */
  function srdce(t) {
    const box = (x, y, w, h, c, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c}" stroke="#555" stroke-width="2"/>${T_(x + w / 2, y + h / 2 + 4, s, 'middle', 10)}`;
    let b = BG(160, 160, '#fff');
    if (t === 'ryby') b += box(45, 14, 70, 52, '#90caf9', 'síň') + box(45, 76, 70, 66, '#64b5f6', 'komora');
    if (t === 'oboj') b += box(14, 14, 62, 52, '#ef9a9a', 'síň') + box(84, 14, 62, 52, '#90caf9', 'síň') + box(14, 76, 132, 66, '#ce93d8', 'komora');
    if (t === 'plazi') b += box(14, 14, 62, 52, '#ef9a9a', 'síň') + box(84, 14, 62, 52, '#90caf9', 'síň') + box(14, 76, 132, 66, '#ce93d8', 'komora') + '<path d="M80 142V108" stroke="#555" stroke-width="4"/>';
    if (t === 'ptaci') b += box(14, 14, 62, 52, '#ef9a9a', 'síň') + box(84, 14, 62, 52, '#90caf9', 'síň') + box(14, 76, 62, 66, '#e57373', 'komora') + box(84, 76, 62, 66, '#64b5f6', 'komora');
    return SV(160, 160, b, 'Srdce');
  }
  const SRDCE = [
    ['ryby', 'ryby', 'Srdce ryb má dva oddíly – jednu síň a jednu komoru.'],
    ['oboj', 'obojživelníci', 'Srdce obojživelníků má tři oddíly – dvě síně a jednu komoru, krev se v ní mísí.'],
    ['plazi', 'plazi', 'Srdce plazů má dvě síně a komoru s neúplnou přepážkou (krokodýli mají přepážku úplnou).'],
    ['ptaci', 'ptáci', 'Srdce ptáků má čtyři oddíly – dvě síně a dvě komory, krev se nemísí.']];
  /* obratlovci – kresby celých zvířat */
  function zvire(t) {
    let b = BG(220, 130, '#f3f8ef');
    if (t === 'ryba') b += '<path d="M160 64L204 34L196 64L204 94Z" fill="#c99a3e"/><path d="M24 64C50 30 120 24 166 64C120 104 50 98 24 64Z" fill="#e0b860" stroke="#8a6420" stroke-width="2"/><path d="M90 32C96 14 120 12 134 24L136 40Z" fill="#c99a3e"/><circle cx="44" cy="58" r="5" fill="#222"/><path d="M62 44C70 56 70 72 62 84" stroke="#8a6420" stroke-width="2" fill="none"/>';
    if (t === 'zaba') b += '<ellipse cx="110" cy="74" rx="46" ry="30" fill="#66bb6a" stroke="#2e7d32" stroke-width="2"/><path d="M70 88Q40 96 52 112H84M150 88Q180 96 168 112H136" stroke="#2e7d32" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M84 100L76 116M136 100L144 116" stroke="#2e7d32" stroke-width="5"/><circle cx="92" cy="46" r="11" fill="#81c784" stroke="#2e7d32" stroke-width="2"/><circle cx="128" cy="46" r="11" fill="#81c784" stroke="#2e7d32" stroke-width="2"/><circle cx="92" cy="46" r="5" fill="#222"/><circle cx="128" cy="46" r="5" fill="#222"/><path d="M92 82Q110 90 128 82" stroke="#2e7d32" stroke-width="2" fill="none"/>';
    if (t === 'mlok') b += '<path d="M20 70C40 52 70 54 110 60C150 66 180 74 206 64C186 86 150 84 110 80C74 78 44 88 20 70Z" fill="#1d1d1d"/><path d="M60 76L46 98M64 62L50 42M120 80L110 102M124 64L116 44" stroke="#1d1d1d" stroke-width="7" stroke-linecap="round"/>' + [[34, 66], [56, 62], [80, 70], [100, 62], [126, 72], [150, 70], [176, 74]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#fdd835"/>`).join('') + '<circle cx="26" cy="64" r="2.5" fill="#fdd835"/>';
    if (t === 'jesterka') { b += '<path d="M18 66C34 54 60 56 90 60C130 64 170 66 214 60C170 76 130 76 90 74C60 74 34 78 18 66Z" fill="#8d9b4f" stroke="#4e5a1f" stroke-width="2"/><path d="M60 72L48 92l-6 2M60 60L48 40l-6-2M110 74L102 96l-6 2M112 62L106 40l-6-2" stroke="#4e5a1f" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="26" cy="63" r="2.5" fill="#222"/>'; for (let x = 40; x < 170; x += 9) b += `<circle cx="${x}" cy="${66 + (x % 2)}" r="1.6" fill="#5b6b25"/>`; }
    if (t === 'had') b += '<path d="M30 92C50 40 80 40 96 70C112 100 140 100 156 70C170 44 190 44 206 60" stroke="#6d7b3a" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M30 92C50 40 80 40 96 70C112 100 140 100 156 70C170 44 190 44 206 60" stroke="#3e4a1a" stroke-width="3" fill="none" stroke-dasharray="6 6"/><path d="M24 104l-8 8M24 104l-2 10" stroke="#d32f2f" stroke-width="2"/><circle cx="30" cy="88" r="2.5" fill="#111"/>';
    if (t === 'zelva') b += '<path d="M44 80C44 40 176 40 176 80Z" fill="#8d6e3a" stroke="#4e3a1a" stroke-width="2"/><path d="M80 50l14 14-14 16M140 50l-14 14 14 16M94 64h32" stroke="#4e3a1a" stroke-width="2" fill="none"/><path d="M40 80H180" stroke="#4e3a1a" stroke-width="5"/><ellipse cx="196" cy="74" rx="16" ry="11" fill="#a1887f" stroke="#4e3a1a" stroke-width="2"/><circle cx="202" cy="71" r="2.2" fill="#111"/><path d="M60 84v16M90 84v18M130 84v18M160 84v16" stroke="#a1887f" stroke-width="9" stroke-linecap="round"/><path d="M44 78l-14 4" stroke="#a1887f" stroke-width="5"/>';
    if (t === 'krokodyl') b += '<path d="M10 70L70 62C110 54 150 58 210 66C150 80 110 82 70 78L10 76Z" fill="#558b2f" stroke="#2e5d1a" stroke-width="2"/><path d="M14 72H66" stroke="#2e5d1a" stroke-width="1.5"/><path d="M20 70l4 4 4-4 4 4 4-4 4 4 4-4" stroke="#fff" stroke-width="1.2" fill="none"/>' + [80, 96, 112, 128, 144, 160, 176].map(x => `<path d="M${x} 60l5-8 5 8" fill="#2e5d1a"/>`).join('') + '<path d="M86 78l-10 20M136 78l-6 20" stroke="#558b2f" stroke-width="8" stroke-linecap="round"/><circle cx="62" cy="63" r="3" fill="#ffeb3b" stroke="#111"/>';
    if (t === 'ptak') b += '<path d="M140 64L196 84L190 96L134 78Z" fill="#6d4c30"/><ellipse cx="110" cy="70" rx="42" ry="28" fill="#c58b4f"/><circle cx="72" cy="48" r="20" fill="#c58b4f"/><path d="M54 44L34 50L54 54Z" fill="#f0b429"/><circle cx="68" cy="44" r="3.5" fill="#111"/><path d="M96 62C120 50 150 58 160 76C140 82 116 82 100 76Z" fill="#8a5a2f"/><path d="M106 96L102 116M116 96L114 116" stroke="#c0763a" stroke-width="3"/>';
    return SV(220, 130, b, 'Živočich');
  }
  const ZVIRATA = [
    ['ryba', 'ryby', 'Šupiny, ploutve a skřele – to je ryba.'],
    ['zaba', 'obojživelníci', 'Holá vlhká kůže a dlouhé zadní nohy ke skákání – žába je obojživelník.'],
    ['mlok', 'obojživelníci', 'Mlok skvrnitý má holou lesklou kůži bez šupin – je to ocasatý obojživelník, ne ještěrka.'],
    ['jesterka', 'plazi', 'Suchá šupinatá kůže a drápky – ještěrka je plaz.'],
    ['had', 'plazi', 'Had je plaz bez nohou, má suchou šupinatou kůži a rozeklaný jazyk.'],
    ['zelva', 'plazi', 'Želva je plaz s krunýřem.'],
    ['krokodyl', 'plazi', 'Krokodýl je plaz s rohovými štítky na hřbetě.'],
    ['ptak', 'ptáci', 'Peří, zobák a křídla – to je pták.']];
  /* jehličnany */
  function jehl(t) {
    let b = BG(190, 160, '#f2f7f0') + '<path d="M8 50L182 58" stroke="#6d4c41" stroke-width="5"/>';
    if (t === 'smrk') { for (let x = 12; x < 172; x += 6) { const y = 50 + x * 0.046; b += `<path d="M${x} ${y}l8-12M${x} ${y}l8 12M${x + 3} ${y}l9-6M${x + 3} ${y}l9 6" stroke="#2e7d32" stroke-width="1.8" stroke-linecap="round"/>`; } b += '<path d="M120 60V70" stroke="#6d4c41" stroke-width="3"/><path d="M120 70C138 74 140 132 120 152C100 132 102 74 120 70Z" fill="#8d6e3a" stroke="#4e342e" stroke-width="2"/>'; for (let y = 82; y < 146; y += 8) b += `<path d="M106 ${y}Q120 ${y + 6} 134 ${y}" stroke="#4e342e" fill="none"/>`; }
    if (t === 'jedle') { for (let x = 14; x < 176; x += 7) { const y = 50 + x * 0.046; b += `<rect x="${x - 2}" y="${y - 22}" width="4.5" height="20" rx="2" fill="#2e7d32"/><rect x="${x - 2}" y="${y + 2}" width="4.5" height="20" rx="2" fill="#2e7d32"/><path d="M${x - .6} ${y + 5}v14M${x + 1.4} ${y + 5}v14" stroke="#e8f5e9" stroke-width=".8"/>`; } b += '<path d="M100 48C82 44 80 2 100 -6C120 2 118 44 100 48Z" fill="#6d5a8a" stroke="#3e2f5a" stroke-width="2" transform="translate(0 6)"/>'; }
    if (t === 'borovice') { for (let x = 14; x < 170; x += 16) { const y = 50 + x * 0.046; b += `<path d="M${x} ${y}L${x + 12} ${y - 36}M${x} ${y}L${x + 20} ${y - 32}M${x + 6} ${y}L${x + 18} ${y + 36}M${x + 6} ${y}L${x + 26} ${y + 32}" stroke="#388e3c" stroke-width="2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="2" fill="#5d4037"/><circle cx="${x + 6}" cy="${y}" r="2" fill="#5d4037"/>`; } b += '<path d="M150 58v8" stroke="#6d4c41" stroke-width="3"/><ellipse cx="150" cy="86" rx="14" ry="20" fill="#8d6e3a" stroke="#4e342e" stroke-width="2"/><path d="M138 80h24M138 92h24M150 68v36" stroke="#4e342e"/>'; }
    if (t === 'modrin') { for (const x of [24, 56, 88, 120, 152]) { const y = 50 + x * 0.046; b += `<circle cx="${x}" cy="${y}" r="3" fill="#6d4c41"/>`; for (let i = 0; i < 14; i++) { const a = -Math.PI * 0.95 + i * Math.PI * 0.9 / 13; b += `<path d="M${x} ${y}l${(16 * Math.cos(a)).toFixed(1)} ${(16 * Math.sin(a)).toFixed(1)}" stroke="#7cb342" stroke-width="1.6"/>`; } } b += '<ellipse cx="104" cy="74" rx="10" ry="13" fill="#a1887f" stroke="#4e342e" stroke-width="2"/><path d="M96 70h16M95 78h18" stroke="#4e342e"/>'; }
    return SV(190, 160, b, 'Větvička jehličnanu');
  }
  const JEHL = [
    ['smrk', 'smrk ztepilý', 'Jehlice jednotlivě kolem větvičky a šiška visí dolů – smrk.'],
    ['jedle', 'jedle bělokorá', 'Ploché jehlice ve dvou řadách s bílými proužky a šiška stojí vzhůru – jedle.'],
    ['borovice', 'borovice lesní', 'Dlouhé jehlice po dvou a kulatější šiška – borovice.'],
    ['modrin', 'modřín opadavý', 'Měkké jehlice ve svazečcích a drobné šištice – modřín, jediný opadavý jehličnan.']];
  /* květenství */
  function kvst(t) {
    let b = BG(160, 170, '#fbfaf3');
    const fl = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r || 6}" fill="${c || '#f8bbd0'}" stroke="#ad1457" stroke-width="1.2"/>`;
    if (t === 'hrozen') { b += '<path d="M80 166V20" stroke="#558b2f" stroke-width="4"/>'; for (let i = 0; i < 7; i++) { const y = 30 + i * 18, s = i % 2 ? 1 : -1; b += `<path d="M80 ${y + 6}L${80 + s * 22} ${y}" stroke="#558b2f" stroke-width="2"/>${fl(80 + s * 26, y, 6, '#fff')}`; } }
    if (t === 'klas') { b += '<path d="M80 166V16" stroke="#558b2f" stroke-width="4"/>'; for (let i = 0; i < 8; i++) { const y = 26 + i * 15; b += fl(72, y, 6, '#c5e1a5') + fl(88, y + 7, 6, '#c5e1a5'); } }
    if (t === 'okolik') { b += '<path d="M80 166V90" stroke="#558b2f" stroke-width="4"/>'; for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 7, x = 80 + 62 * Math.cos(a), y = 90 + 62 * Math.sin(a); b += `<path d="M80 90L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#558b2f" stroke-width="2"/>${fl(x.toFixed(1), y.toFixed(1), 7, '#fff')}`; } }
    if (t === 'ubor') { b += '<path d="M80 166V110" stroke="#558b2f" stroke-width="5"/>'; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; b += `<ellipse cx="${(80 + 42 * Math.cos(a)).toFixed(1)}" cy="${(72 + 42 * Math.sin(a)).toFixed(1)}" rx="13" ry="5" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${(80 + 42 * Math.cos(a)).toFixed(1)} ${(72 + 42 * Math.sin(a)).toFixed(1)})" fill="#ffd54f" stroke="#c49000"/>`; } b += '<circle cx="80" cy="72" r="30" fill="#8d6e3a"/>'; for (let i = 0; i < 26; i++) b += `<circle cx="${(80 + (i % 6 - 2.5) * 8 + (i % 2) * 2).toFixed(0)}" cy="${(52 + Math.floor(i / 6) * 9).toFixed(0)}" r="2" fill="#5d4037"/>`; }
    if (t === 'jehneda') { b += '<path d="M10 20H150" stroke="#6d4c41" stroke-width="6"/><path d="M80 20Q82 26 84 34" stroke="#6d4c41" stroke-width="3"/><path d="M84 34C100 60 96 130 80 160C64 130 66 60 84 34Z" fill="#e6c84a" stroke="#9c7c10" stroke-width="2"/>'; for (let y = 46; y < 152; y += 9) b += `<path d="M72 ${y}Q82 ${y + 5} 92 ${y}" stroke="#9c7c10" fill="none"/>`; }
    if (t === 'hlavka') { b += '<path d="M80 166V96" stroke="#558b2f" stroke-width="4"/><circle cx="80" cy="66" r="34" fill="#f48fb1"/>'; for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 6 + (i % 5) * 6; b += fl((80 + r * Math.cos(a)).toFixed(1), (66 + r * Math.sin(a)).toFixed(1), 5, '#ec407a'); } }
    if (t === 'lata') { b += '<path d="M80 166V14" stroke="#9e9d24" stroke-width="3"/>'; for (let i = 0; i < 5; i++) { const y = 30 + i * 24, s = i % 2 ? 1 : -1, l = 50 - i * 6; b += `<path d="M80 ${y + 10}L${80 + s * l} ${y - 8}M${80 + s * l * 0.5} ${y + 1}L${80 + s * l * 0.6} ${y + 18}" stroke="#9e9d24" stroke-width="2"/>` + fl(80 + s * l, y - 8, 4.5, '#dce775') + fl(80 + s * l * 0.6, y + 18, 4.5, '#dce775'); } }
    return SV(160, 170, b, 'Květenství');
  }
  const KVST = [
    ['hrozen', 'hrozen', 'Hrozen – kvítky na stopkách podél osy. Konvalinka, rybíz.'],
    ['klas', 'klas', 'Klas – kvítky bez stopek přisedají k ose. Jitrocel, pšenice (složený klas).'],
    ['okolik', 'okolík', 'Okolík – stopky kvítků vyrůstají z jednoho místa. Miříkovité mají okolík složený.'],
    ['ubor', 'úbor', 'Úbor – mnoho drobných kvítků na rozšířeném lůžku. Slunečnice, sedmikráska.'],
    ['jehneda', 'jehněda', 'Jehněda – převislý klas drobných květů. Líska, bříza, vrba.'],
    ['hlavka', 'hlávka', 'Hlávka – kulovité nahloučení kvítků. Jetel.'],
    ['lata', 'lata', 'Lata – rozvětvené květenství. Oves, šeřík.']];
  /* kořeny */
  function koreny(t) {
    let b = BG(150, 170, '#f7f2ea') + '<rect y="40" width="150" height="130" fill="#d7c0a0"/><path d="M75 40V6" stroke="#558b2f" stroke-width="5"/><path d="M75 12l-14-8M75 20l14-8" stroke="#7cb342" stroke-width="4"/>';
    if (t === 'hlavni') b += '<path d="M75 40V160M75 60L48 80M75 76L104 96M75 96L52 120M75 116L98 138M48 80L36 96M104 96L118 110" stroke="#8d6e63" stroke-width="4" fill="none" stroke-linecap="round"/>';
    if (t === 'svazcite') b += '<path d="M75 40Q50 80 40 140M75 40Q62 90 60 154M75 40Q76 100 74 160M75 40Q90 90 92 154M75 40Q100 80 112 140M75 40Q40 70 24 110M75 40Q110 70 128 110" stroke="#a1887f" stroke-width="2.5" fill="none"/>';
    if (t === 'hlizy') b += '<path d="M75 40L50 70M75 40L75 80M75 40L102 70" stroke="#8d6e63" stroke-width="3"/><ellipse cx="44" cy="98" rx="14" ry="28" fill="#c8a27a" stroke="#6d4c41" stroke-width="2"/><ellipse cx="75" cy="112" rx="15" ry="32" fill="#c8a27a" stroke="#6d4c41" stroke-width="2"/><ellipse cx="108" cy="98" rx="14" ry="28" fill="#c8a27a" stroke="#6d4c41" stroke-width="2"/>';
    return SV(150, 170, b, 'Kořeny');
  }
  const KORENY = [
    ['hlavni', 'hlavní kořen s postranními kořeny', 'Silný hlavní kořen s tenčími postranními mají dvouděložné rostliny.'],
    ['svazcite', 'svazčité kořeny', 'Svazek stejně silných kořenů mají jednoděložné rostliny – trávy a obilí.'],
    ['hlizy', 'kořenové hlízy', 'Ztloustlé zásobní kořeny – hlízy – má třeba orsej jarní nebo jiřina.']];
  /* další obrázky k učivu */
  function kapradina() {
    let b = BG(280, 210, '#f2f7ee') + '<rect y="170" width="280" height="40" fill="#c9b28f"/><path d="M40 180C80 176 120 184 160 178" stroke="#6d4c41" stroke-width="9" stroke-linecap="round"/><path d="M60 180L50 200M90 182L86 204M130 180L138 202" stroke="#8d6e63" stroke-width="2"/>';
    b += '<path d="M100 178C96 130 104 70 130 20" stroke="#558b2f" stroke-width="4" fill="none"/>';
    for (let i = 0; i < 9; i++) { const t = i / 9, x = 100 + 30 * t * t + 4 * t, y = 168 - 148 * t, l = 44 - 30 * t; b += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${-l * 0.6} -6 ${-l} 4M${x.toFixed(1)} ${y.toFixed(1)}q${l * 0.6} -10 ${l} -4" stroke="#7cb342" stroke-width="${(7 - 4 * t).toFixed(1)}" fill="none" stroke-linecap="round"/>`; }
    b += '<path d="M204 40C230 60 240 110 226 150C210 112 196 76 204 40Z" fill="#9ccc65" stroke="#33691e" stroke-width="2"/><path d="M206 46C216 80 222 110 224 146" stroke="#33691e" stroke-width="1.5" fill="none"/>' + [[212, 70], [220, 92], [216, 112], [224, 126], [208, 92], [214, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#8d4e1a"/>`).join('');
    b += T_(214, 30, 'rub listu', 'middle', 10) + lab(220, 92, 256, 84, 'kupky', 'end') + lab(150, 180, 210, 196, 'oddenek', 'middle');
    return fin(280, 210, b, 'Kapradina');
  }
  function preslicka() {
    let b = BG(260, 200, '#f2f7ee') + '<rect y="176" width="260" height="24" fill="#c9b28f"/>';
    b += '<path d="M70 176V70" stroke="#a1887f" stroke-width="8"/>' + [90, 110, 130, 150].map(y => `<path d="M62 ${y}h16" stroke="#6d4c41" stroke-width="3"/>`).join('') + '<ellipse cx="70" cy="56" rx="10" ry="20" fill="#8d6e3a" stroke="#4e342e" stroke-width="2"/>';
    b += '<path d="M190 176V28" stroke="#558b2f" stroke-width="6"/>';
    for (let y = 44; y < 170; y += 18) for (const s of [-1, 1]) b += `<path d="M190 ${y}l${s * 34} 16M190 ${y}l${s * 22} 22" stroke="#7cb342" stroke-width="2"/>`;
    b += T_(70, 196, 'jarní lodyha', 'middle', 10) + T_(190, 196, 'letní lodyha', 'middle', 10) + lab(80, 56, 120, 40, 'výtrusnicový klas', 'start');
    return fin(260, 200, b, 'Přeslička rolní');
  }
  function retezec() {
    const st = [['tráva', '#9ccc65'], ['kobylka', '#c5e1a5'], ['žába', '#81c784'], ['užovka', '#a5d6a7'], ['káně', '#ffcc80']];
    let b = BG(320, 90, '#fff') + '<defs><marker id="prar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#555"/></marker></defs>';
    st.forEach(([t, c], i) => { const x = 8 + i * 63; b += `<rect x="${x}" y="22" width="52" height="34" rx="8" fill="${c}" stroke="#555"/>${T_(x + 26, 43, t, 'middle', 10)}`; if (i < 4) b += `<path d="M${x + 53} 39H${x + 62}" stroke="#555" stroke-width="2" marker-end="url(#prar2)"/>`; });
    b += T_(160, 78, 'producent → býložravec → masožravci', 'middle', 10);
    return SV(320, 90, b, 'Potravní řetězec');
  }
  function stonky() {
    let b = BG(300, 180, '#f7f9f2') + '<rect y="160" width="300" height="20" fill="#c9b28f"/>';
    b += '<path d="M50 160V40" stroke="#558b2f" stroke-width="5"/>' + [60, 90, 120].map((y, i) => `<path d="M50 ${y}q${i % 2 ? 26 : -26} -6 ${i % 2 ? 34 : -34} 6q${i % 2 ? -14 : 14} 10 ${i % 2 ? -34 : 34} -6Z" fill="#7cb342"/>`).join('') + '<circle cx="50" cy="34" r="8" fill="#ce93d8"/>';
    b += '<path d="M150 160V44" stroke="#9ccc65" stroke-width="4"/><path d="M150 160q-30-10-40-30q24 6 40 30M150 160q30-10 40-30q-24 6-40 30" fill="#7cb342"/><circle cx="150" cy="38" r="12" fill="#ffd54f" stroke="#c49000"/>';
    b += '<path d="M250 160V24" stroke="#c0ca33" stroke-width="5"/>' + [60, 100, 136].map(y => `<path d="M245 ${y}h10" stroke="#827717" stroke-width="4"/><path d="M250 ${y}l26-30" stroke="#c0ca33" stroke-width="3"/>`).join('');
    b += T_(50, 176, 'lodyha', 'middle', 10) + T_(150, 176, 'stvol', 'middle', 10) + T_(250, 176, 'stéblo', 'middle', 10);
    return SV(300, 180, b, 'Typy stonků');
  }
  const cap = (svg, t) => svg + `<figcaption>${t}</figcaption>`;

  /* ===================== data pro generátory ===================== */
  const TRIDY = ['kruhoústí', 'paryby', 'ryby', 'obojživelníci', 'plazi', 'ptáci', 'savci'];
  const ANIMALS = [
    ['kapr obecný', 'ryby', 'Kapr má šupiny, ploutve a dýchá žábrami.'], ['štika obecná', 'ryby', 'Štika je dravá ryba, dýchá žábrami.'], ['sumec velký', 'ryby', 'Sumec nemá šupiny, ale má žábry a ploutve – je to ryba.'], ['úhoř říční', 'ryby', 'Úhoř vypadá jako had, ale je to ryba – má žábry a ploutve.'], ['pstruh obecný', 'ryby', 'Pstruh je ryba čistých potoků.'], ['sleď obecný', 'ryby', 'Sleď je mořská ryba.'],
    ['žralok bílý', 'paryby', 'Žralok má chrupavčitou kostru – patří k parybám.'], ['rejnok', 'paryby', 'Rejnok má chrupavčitou kostru – je to paryba.'],
    ['mihule potoční', 'kruhoústí', 'Mihule nemá čelisti a má kruhovitá ústa.'],
    ['mlok skvrnitý', 'obojživelníci', 'Mlok má holou vlhkou kůži – je to ocasatý obojživelník.'], ['čolek obecný', 'obojživelníci', 'Čolek má holou kůži a jeho larvy žijí ve vodě.'], ['skokan hnědý', 'obojživelníci', 'Žáby jsou bezocasí obojživelníci.'], ['ropucha obecná', 'obojživelníci', 'Ropucha má bradavičnatou kůži, ale vajíčka klade do vody – je to obojživelník.'], ['rosnička zelená', 'obojživelníci', 'Rosnička je žába – obojživelník.'], ['kuňka obecná', 'obojživelníci', 'Kuňka je žába – obojživelník.'], ['axolotl', 'obojživelníci', 'Axolotl je ocasatý obojživelník, který zůstává larvou.'],
    ['slepýš křehký', 'plazi', 'Slepýš je beznohý ještěr – plaz.'], ['ještěrka obecná', 'plazi', 'Ještěrka má suchou šupinatou kůži – je to plaz.'], ['užovka obojková', 'plazi', 'Užovka je had – plaz.'], ['zmije obecná', 'plazi', 'Zmije je had – plaz.'], ['želva bahenní', 'plazi', 'Želva je plaz s krunýřem.'], ['krokodýl nilský', 'plazi', 'Krokodýl je plaz.'], ['chameleon', 'plazi', 'Chameleon je ještěr – plaz.'], ['varan komodský', 'plazi', 'Varan je ještěr – plaz.'],
    ['tučňák císařský', 'ptáci', 'Tučňák neumí létat, ale má peří a klade vejce – je to pták.'], ['pštros dvouprstý', 'ptáci', 'Pštros neumí létat, ale je to pták.'], ['ledňáček říční', 'ptáci', 'Ledňáček je pták.'], ['výr velký', 'ptáci', 'Výr je sova – pták.'], ['labuť velká', 'ptáci', 'Labuť je vodní pták.'],
    ['netopýr', 'savci', 'Netopýr létá, ale nemá peří – je to savec, kojí mláďata.'], ['delfín', 'savci', 'Delfín žije v moři, ale dýchá plícemi a kojí mláďata – je to savec.'], ['velryba', 'savci', 'Velryba je savec – dýchá plícemi a kojí mláďata.'], ['tuleň', 'savci', 'Tuleň je savec.']];
  const CELEDI = ['pryskyřníkovité', 'mákovité', 'brukvovité', 'růžovité', 'jabloňovité', 'mandloňovité', 'bobovité', 'miříkovité', 'brutnákovité', 'hluchavkovité', 'lilkovité', 'hvězdnicovité', 'liliovité', 'amarylkovité', 'lipnicovité', 'vstavačovité'];
  const CEL_W = { pryskyřníkovité: 'mnoho tyčinek a pestíků, často jedovaté', mákovité: 'plod tobolka, mléčná šťáva', brukvovité: 'čtyři korunní lístky do kříže, plod šešule', růžovité: 'pět korunních lístků, souplodí – jahoda, malina, šípek', jabloňovité: 'plod malvice', mandloňovité: 'plod peckovice', bobovité: 'motýlovitý květ a plod lusk', miříkovité: 'složené okolíky, dutá lodyha, plod dvojnažka', brutnákovité: 'drsně chlupaté rostliny, plod tvrdky', hluchavkovité: 'čtyřhranná lodyha, pyskaté květy, vůně', lilkovité: 'často jedovaté, plod bobule nebo tobolka', hvězdnicovité: 'květenství úbor, plod nažka', liliovité: 'okvětí ze šesti lístků, cibule', amarylkovité: 'cibule, okvětí, jarní květiny', lipnicovité: 'trávy a obilí – stéblo, obilka', vstavačovité: 'orchideje se souměrnými květy s pyskem' };
  const PLANTS = [
    ['pryskyřník prudký', 'pryskyřníkovité'], ['blatouch bahenní', 'pryskyřníkovité'], ['sasanka hajní', 'pryskyřníkovité'], ['oměj šalamounek', 'pryskyřníkovité'],
    ['mák vlčí', 'mákovité'], ['vlaštovičník větší', 'mákovité'],
    ['řepka olejka', 'brukvovité'], ['hořčice bílá', 'brukvovité'], ['kokoška pastuší tobolka', 'brukvovité'], ['ředkev setá', 'brukvovité'],
    ['jahodník obecný', 'růžovité'], ['ostružiník maliník', 'růžovité'], ['růže šípková', 'růžovité'],
    ['jabloň domácí', 'jabloňovité'], ['hrušeň obecná', 'jabloňovité'], ['jeřáb ptačí', 'jabloňovité'],
    ['třešeň ptačí', 'mandloňovité'], ['slivoň švestka', 'mandloňovité'], ['meruňka obecná', 'mandloňovité'],
    ['hrách setý', 'bobovité'], ['jetel luční', 'bobovité'], ['trnovník akát', 'bobovité'], ['fazol obecný', 'bobovité'],
    ['mrkev obecná', 'miříkovité'], ['kopr vonný', 'miříkovité'], ['bolehlav plamatý', 'miříkovité'], ['bolševník velkolepý', 'miříkovité'],
    ['pomněnka bahenní', 'brutnákovité'], ['kostival lékařský', 'brutnákovité'], ['plicník lékařský', 'brutnákovité'],
    ['hluchavka bílá', 'hluchavkovité'], ['máta peprná', 'hluchavkovité'], ['šalvěj lékařská', 'hluchavkovité'],
    ['lilek brambor', 'lilkovité'], ['rajče', 'lilkovité'], ['rulík zlomocný', 'lilkovité'], ['tabák virginský', 'lilkovité'],
    ['slunečnice roční', 'hvězdnicovité'], ['pampeliška lékařská', 'hvězdnicovité'], ['heřmánek pravý', 'hvězdnicovité'], ['sedmikráska chudobka', 'hvězdnicovité'],
    ['tulipán', 'liliovité'], ['lilie zlatohlavá', 'liliovité'],
    ['sněženka podsněžník', 'amarylkovité'], ['bledule jarní', 'amarylkovité'], ['narcis', 'amarylkovité'],
    ['pšenice setá', 'lipnicovité'], ['kukuřice setá', 'lipnicovité'], ['rákos obecný', 'lipnicovité'],
    ['střevíčník pantoflíček', 'vstavačovité'], ['vanilka', 'vstavačovité']];

  /* ===================== proč ne – slovníček ===================== */
  const LEX_SRC = [
    ['ryby|rybám|rybami', 'dýchají žábrami, mají kostěnou kostru, šupiny a ploutve'], ['paryby|parybám', 'žraloci a rejnoci – mají chrupavčitou kostru'], ['kruhoústí|kruhoústým', 'mihule – nemají čelisti, mají kruhovitá ústa'], ['obojživelníci', 'mají holou vlhkou kůži a larvy ve vodě'], ['obojživelníci ocasatí', 'mloci a čolci – mají ocas celý život'], ['obojživelníci bezocasí', 'žáby a ropuchy – dospělí nemají ocas'], ['plazi', 'mají suchou šupinatou kůži a kladou vejce na souš'], ['ptáci', 'mají peří, zobák a křídla'], ['savci', 'mají srst a kojí mláďata'], ['hmyz', 'má šest nohou a tělo z hlavy, hrudi a zadečku'],
    ['bobule', 'dužnatý plod s mnoha semeny (rybíz, rajče)'], ['peckovice', 'dužnatý plod s peckou (třešeň, švestka)'], ['malvice', 'plod s jádřincem (jablko, hruška)'], ['lusk', 'otevírá se dvěma švy (hrách, fazol)'], ['šešule|šešuli', 'má přepážku se semeny (řepka, hořčice)'], ['šešuli nebo šešulku', 'plod brukvovitých'], ['tobolka|tobolku', 'otevírá se otvory nebo chlopněmi (mák)'], ['nažka|nažku', 'suchý plod s jedním semenem (slunečnice, pampeliška)'], ['obilka|obilku', 'plod trav a obilí'], ['oříšek', 'plod s tvrdým dřevnatým oplodím (líska)'], ['měchýřek', 'suchý plod, otevírá se jedním švem (blatouch)'], ['dvojnažku', 'plod miříkovitých (kmín, mrkev)'],
    ['čepel', 'plochá část listu'], ['řapík', 'stopka listu'], ['žilnatina', 'soustava cévních svazků v listu'], ['kořen', 'upevňuje rostlinu a nasává vodu'], ['stonek', 'nese listy a květy'], ['list', 'v listu probíhá fotosyntéza'], ['květ', 'orgán rozmnožování'], ['plod', 'vzniká ze semeníku, obsahuje semena'],
    ['pestík', 'samičí část květu'], ['tyčinka|tyčinky', 'samčí část květu s prašníkem'], ['kalich', 'zelené kališní lístky'], ['koruna', 'barevné korunní lístky'], ['blizna|na blizně', 'horní část pestíku, zachytí pyl'], ['čnělka|ve čnělce', 'spojuje bliznu se semeníkem'], ['semeník|v semeníku', 'spodní část pestíku s vajíčky'], ['prašník|v prašníku|v prašnících', 'část tyčinky, ve které se tvoří pyl'], ['okvětí', 'lístky, které nejsou rozlišené na kalich a korunu'], ['listen', 'list, z jehož paždí vyrůstá květ'],
    ['stéblo', 'dutý stonek s kolénky (trávy)'], ['stvol', 'bezlistý stonek nesoucí květ (pampeliška)'], ['lodyha', 'olistěný stonek bylin'], ['kmen', 'zdřevnatělý stonek stromu'], ['oddenek', 'podzemní stonek (konvalinka, kapradina)'], ['hlíza|hlízami', 'ztloustlý zásobní orgán (brambor je stonková hlíza)'], ['cibule|cibulemi', 'zkrácený stonek s dužnatými listy'], ['šlahoun|šlahouny', 'plazivý stonek (jahodník)'], ['bulva', 'ztloustlý kořen řepy'],
    ['úbor', 'květenství hvězdnicovitých (slunečnice)'], ['hrozen', 'kvítky na stopkách podél osy (konvalinka)'], ['klas', 'kvítky bez stopek na ose (jitrocel)'], ['okolík', 'stopky z jednoho místa'], ['složený okolík', 'květenství miříkovitých'], ['jehněda|jehnědu', 'převislé květenství (líska, bříza)'], ['hlávka|hlávku', 'kulovité květenství (jetel)'], ['lata|latu', 'rozvětvené květenství (oves)'],
    ['svazčité', 'svazčité kořeny mají jednoděložné rostliny'], ['hlavní kořen s postranními kořeny', 'mají ho dvouděložné rostliny'], ['příčepivými', 'příčepivé kořeny má břečťan'], ['vzdušné|vzdušnými dýchacími', 'vzdušné kořeny mají třeba tropické orchideje'], ['zásobními', 'zásobní kořen má mrkev nebo řepa'],
    ['souběžnou', 'mají ji jednoděložné rostliny'], ['síťnatou|zpeřenou|dlanitou', 'tu mají dvouděložné rostliny'],
    ['chlorofyl', 'zelené barvivo rostlin'], ['hemoglobin', 'červené barvivo krve'], ['karoten', 'oranžové barvivo (mrkev)'], ['melanin', 'tmavé barvivo kůže a vlasů'],
    ['jikry', 'vajíčka ryb'], ['mlíčí', 'samčí pohlavní buňky ryb'], ['potěr', 'malé rybky z jiker'], ['snůška', 'vajíčka obojživelníků nebo plazů'],
    ['žábrami|žábry', 'žábrami dýchají ryby a larvy obojživelníků'], ['plícemi|plíce', 'plícemi dýchají suchozemští obratlovci'], ['kůží', 'kůží dýchají částečně obojživelníci'], ['vzdušnicemi|vzdušnými vaky', 'vzdušnicemi dýchá hmyz, vzdušné vaky mají ptáci'], ['skřele|skřelemi', 'skřele chrání žábry ryb'],
    ['peřím', 'peří mají jen ptáci'], ['šupinami', 'šupiny mají ryby a plazi'], ['srstí', 'srst mají savci'], ['holou kůží|holou, vlhkou a slizkou', 'holou kůži mají obojživelníci'],
    ['tok', 'svatební chování ptáků'], ['tah', 'přelet ptáků na zimoviště'], ['tření|tření (výtěr)', 'rozmnožování ryb'], ['kroužkování|kroužkováním', 'značení ptáků kroužkem'], ['svlékání', 'výměna kůže u plazů a členovců'], ['metamorfóza|proměna (metamorfóza)', 'proměna larvy v dospělce'], ['autotomie', 'odhození ocasu u ještěrek'], ['zimní strnulost', 'zimní nehybnost studenokrevných'],
    ['parazitismus', 'cizopasník škodí hostiteli'], ['symbióza|symbióza – oba mají užitek', 'soužití ke vzájemnému prospěchu'], ['konkurence', 'soupeření o potravu nebo prostor'], ['predace|predace – dravec a kořist', 'dravec loví kořist'], ['mykorhiza', 'soužití houby s kořeny rostlin'], ['kvašení', 'kvasinky mění cukr na alkohol'], ['opylení', 'přenos pylu na bliznu'],
    ['Krkonošský národní park', 'nejstarší národní park (1963)'], ['Šumava', 'největší národní park (1991)'], ['Podyjí', 'nejmenší národní park v údolí Dyje'], ['České Švýcarsko', 'nejmladší národní park s Pravčickou bránou'], ['Český ráj', 'nejstarší CHKO (1955)'], ['Beskydy', 'největší CHKO'], ['Pálava', 'CHKO na jižní Moravě s vápencovými kopci'], ['Křivoklátsko', 'CHKO s rozsáhlými lesy u Berounky'],
    ['Rožmberk', 'největší český rybník'], ['Lipno', 'největší přehradní nádrž v Česku'], ['Máchovo jezero', 'velký rybník u Doks, ale menší než Rožmberk'], ['Černé jezero', 'největší přírodní jezero v Česku, na Šumavě'],
    ['Alexander Fleming', 'objevil penicilin'], ['Louis Pasteur', 'francouzský vědec, vynalezl pasterizaci a očkování proti vzteklině'], ['Jan Evangelista Purkyně', 'český fyziolog, objevil mnoho o buňkách a otiscích prstů'], ['Robert Koch', 'objevil původce tuberkulózy'], ['Jakub Krčín z Jelčan', 'stavitel rybníku Rožmberk']
  ];
  const LEX_MORE = [
    ['lín obecný', 'ryba bahnitých vod, snese i málo kyslíku'], ['candát obecný', 'dravá ryba příbuzná okounovi'], ['plotice obecná', 'drobná hojná ryba s červenýma očima'], ['losos obecný', 'na tření táhne z moře do řek'], ['okoun říční', 'dravec s pruhy a ostnitou hřbetní ploutví'], ['tuňák obecný', 'velká rychlá mořská ryba'], ['karas obecný', 'odolná rybka stojatých vod'], ['lipan podhorní', 'ryba čistých podhorských řek'], ['amur bílý', 'býložravá ryba z Asie'], ['treska obecná|tresky', 'mořská ryba, z jejích jater je rybí tuk'], ['platýs velký', 'plochá mořská ryba s očima na jedné straně'], ['makrela obecná', 'mořská ryba žijící v hejnech'], ['kapr|kapra', 'kapr obecný – hlavní rybniční ryba'], ['štiky|štika', 'štika obecná – dravá ryba'], ['sledě', 'sleď obecný – mořská ryba v hejnech'], ['mihule', 'kruhoústý obratlovec bez čelistí'],
    ['pstruhové', 'pásmo u pramenů – chladná rychlá voda'], ['lipanové', 'pásmo podhorských řek'], ['parmové', 'pásmo středního toku řek'], ['cejnové', 'pásmo dolního toku – pomalá teplejší voda'],
    ['skokan zelený', 'žába, která žije stále u vody a hlasitě kváká'], ['čolek velký', 'největší náš čolek'], ['blatnice skvrnitá', 'žába, která se zahrabává a páchne po česneku'], ['macarát', 'slepý jeskynní obojživelník'], ['žába', 'obojživelník bezocasý'],
    ['gekon', 'ještěr s přilnavými prsty'], ['varan', 'velký dravý ještěr'], ['leguán', 'americký ještěr'], ['slepýš', 'beznohý ještěr'], ['užovka hladká', 'nejedovatý had podobný zmiji, má kulatou zornici'], ['užovka stromová', 'nejdelší náš had, šplhá po stromech'], ['ještěrka zelená', 'vzácná zelená ještěrka teplých strání'], ['ještěrka živorodá', 'ještěrka, která rodí mláďata a žije i v horách'], ['želva nádherná', 'nepůvodní želva z Ameriky'], ['želva zelenavá', 'želva z Balkánu'], ['želva sloní', 'obří želva z Galapág'], ['aligátor severoamerický', 'krokodýl z bažin Severní Ameriky'], ['kajman', 'krokodýl z Jižní Ameriky'], ['užovka', 'nejedovatý had'], ['želva', 'plaz s krunýřem'], ['ještěrka', 'plaz se šupinami a čtyřmi nohami'], ['had', 'plaz bez končetin'],
    ['sýkora koňadra', 'stálý pták, hnízdí v dutinách'], ['strakapoud velký', 'nejhojnější náš šplhavec'], ['čáp bílý', 'tažný pták, hnízdí na komínech'], ['vlaštovka obecná', 'tažný pták, staví hnízdo z bláta ve stájích'], ['orel skalní', 'vzácný velký dravec'], ['vrabec domácí', 'stálý pták u lidských obydlí'], ['rorýs obecný', 'tažný pták, skoro celý život v letu'], ['káně lesní', 'nejhojnější náš dravec'], ['puštík obecný', 'nejběžnější naše sova'], ['kalous ušatý', 'sova s pérovými oušky'], ['kos černý', 'samec je černý se žlutým zobákem'], ['havran polní', 'zimní host na polích'], ['kukačka obecná', 'klade vejce do cizích hnízd'], ['skřivan polní', 'hnízdí na zemi v poli'], ['jiřička obecná', 'staví hnízdo z bláta pod okapy'], ['racek chechtavý', 'vodní pták s tmavou hlavou'], ['sokol stěhovavý', 'nejrychlejší pták'], ['orel mořský', 'největší dravec u nás'], ['jestřáb lesní', 'lesní dravec, loví ptáky'], ['sova pálená', 'sova s bílým srdcovitým obličejem'], ['sojka obecná', 'roznáší žaludy a napodobuje hlasy'], ['volavka popelavá', 'brodivý pták, loví ryby'], ['datel černý', 'největší náš šplhavec'], ['žluna zelená', 'zelený šplhavec, sbírá mravence na zemi'], ['brhlík lesní', 'leze po kmeni i hlavou dolů'], ['straka obecná', 'černobílý pták s dlouhým ocasem'], ['kur domácí', 'domácí pták, předek je kur bankivský'], ['kachna divoká', 'předek kachny domácí'], ['husa velká', 'předek husy domácí'], ['potápka roháč', 'vodní pták, potápí se za rybami'], ['poštolka obecná', 'dravec, který se třepotá na místě'],
    ['buk lesní', 'strom s hladkou šedou kůrou a bukvicemi'], ['lípa srdčitá', 'strom se srdčitými listy a vonnými květy'], ['kapraď samec', 'kapradina s kupkami výtrusnic na rubu listů'], ['rašeliník', 'mech rašelinišť'], ['jedle bělokorá', 'šišky stojí, ploché jehlice s bílými proužky'], ['borovice lesní', 'jehlice po dvou'], ['modřín opadavý', 'opadavý jehličnan s jehlicemi ve svazečcích'], ['smrk ztepilý', 'šišky visí, jehlice jednotlivě'], ['ploník obecný', 'nejvyšší náš mech'], ['bělomech sivý', 'mech tvořící polštáře v lese'], ['přeslička rolní', 'výtrusná rostlina s jarní a letní lodyhou'], ['plavuň vidlačka', 'plazivá výtrusná rostlina'], ['osladič obecný', 'kapradina se sladkým oddenkem'], ['hasivka orlíček', 'velká kapradina pasek'], ['papratka samičí', 'kapradina vlhkých lesů'], ['porostnice', 'játrovka s plochou stélkou'], ['měřík', 'lesní mech'],
    ['dub letní', 'žaludy na dlouhé stopce'], ['dub zimní', 'žaludy přisedlé'], ['bříza bělokorá', 'strom s bílou kůrou'], ['javor mléč', 'strom s dlanitě laločnatými listy a křídlatými plody'], ['hloh obecný', 'trnitý keř s malvicemi'], ['habr obecný', 'strom s rýhovaným kmenem'], ['jasan ztepilý', 'strom s lichozpeřenými listy'], ['bez černý', 'keř s bílými vrcholíky a černými plody'], ['trnka obecná', 'trnitý keř s modrými peckovicemi'], ['olše lepkavá', 'strom u vody se šišticemi'], ['jírovec maďal', 'parkový strom s ostnitými plody (kaštany)'], ['kaštanovník setý', 'strom s jedlými kaštany'], ['líska obecná', 'keř s oříšky a jehnědami'], ['ptačí zob', 'keř s jedovatými černými bobulemi'], ['šípková růže', 'keř s ostny a šípky'], ['vrba bílá|vrba křehká|vrba košíkářská', 'vrba rostoucí u vody'], ['tis červený', 'jedovatý jehličnan s červeným míškem'], ['jalovec obecný', 'jehličnan se šišticemi jako koření'], ['borovice černá', 'nepůvodní borovice'], ['borovice vejmutovka', 'nepůvodní borovice z Ameriky s měkkými jehlicemi po pěti'],
    ['konvalinka vonná', 'jedovatá jarní květina lesů'], ['chrpa modrá', 'modrá hvězdnicovitá květina polí'], ['mák setý', 'pěstuje se pro semena'], ['pýr plazivý', 'plevel s oddenky'], ['vojtěška setá', 'bobovitá pícnina'], ['kmín kořenný', 'miříkovitá rostlina, plody jsou koření'], ['petržel zahradní|celer', 'miříkovitá zelenina'], ['meduňka lékařská|levandule', 'hluchavkovitá vonná rostlina'], ['pampeliška', 'hvězdnicovitá rostlina s chmýrem'], ['oves setý', 'obilí s latou'], ['rýže setá', 'obilí z Asie, pěstuje se na zatopených polích'], ['žito seté', 'obilí, mouka na tmavý chléb'], ['ječmen setý', 'obilí s dlouhými osinami, slad na pivo'], ['podběl lékařský', 'kvete na jaře před listy, léčí kašel'], ['heřmánek', 'heřmánek pravý – léčivka na záněty'], ['akát', 'trnovník akát – nepůvodní bobovitý strom'], ['brambor', 'lilkovitá rostlina, hlíza je ztloustlý stonek'], ['tabák', 'lilkovitá rostlina s nikotinem'], ['borůvka', 'keřík s bobulemi'],
    ['hřib smrkový', 'jedlý hřib'], ['bedla vysoká', 'jedlá houba s posuvným prstenem'], ['liška obecná', 'jedlá žlutá houba'], ['muchomůrka tygrovaná', 'jedovatá muchomůrka'], ['muchomůrka růžovka', 'jedlá muchomůrka, snadno zaměnitelná s jedovatými – jen pro zkušené'], ['hřib satan', 'jedovatý hřib s červenými póry'], ['muchomůrka zelená', 'smrtelně jedovatá houba'], ['terčovník zední', 'žlutý lišejník na zdech'], ['mapovník zeměpisný', 'lišejník na skalách'], ['provazovka', 'lišejník visící z větví'], ['plodnice', 'část houby, kterou sbíráme'], ['klobouk', 'horní část plodnice'], ['třeň', 'noha plodnice'], ['plíseň', 'vláknitá houba'],
    ['trepka|trepka velká', 'prvok s brvami'], ['měňavka|měňavka velká', 'prvok s panožkami'], ['krásnoočko|krásnoočko zelené', 'prvok s bičíkem a chloroplasty'], ['zimnička', 'prvok, který způsobuje malárii'], ['bakterie', 'jednobuněčné organismy bez jádra'], ['zelenivka', 'jednobuněčná zelená řasa'], ['chaluha', 'velká hnědá mořská řasa'], ['ruducha', 'červená mořská řasa'],
    ['měkkýši', 'plži, mlži a hlavonožci'], ['ploštěnci', 'ploché tělo – tasemnice, ploštěnka'], ['korýši', 'krunýř a žábry – rak, stínka'], ['kroužkovci', 'článkované tělo – žížala, pijavka'], ['hlísti', 'válcovité tělo – škrkavka, roup'], ['žahavci', 'žahavé buňky – nezmar, medúzy'], ['členovci', 'článkované tělo a nohy – hmyz, pavoukovci, korýši'], ['pavoukovci', 'osm nohou – pavouci, klíšťata'],
    ['žížala', 'kroužkovec, který kypří půdu'], ['hlemýžď|hlemýžď zahradní', 'plž s ulitou'], ['škeble|škeble rybničná', 'mlž se dvěma lasturami'], ['škrkavka', 'hlíst, parazit ve střevě'], ['roup', 'hlíst, parazit ve střevě'], ['pijavka', 'kroužkovec s přísavkami'], ['slávka jedlá', 'mořský mlž'], ['ústřice', 'mořský mlž'], ['páskovka', 'plž s pruhovanou ulitou'], ['bahnatka', 'vodní plž'], ['slunéčko sedmitečné', 'brouk, který žere mšice'], ['chroust obecný', 'brouk, jehož larvy (ponravy) žijí v zemi'], ['mandelinka bramborová', 'brouk – škůdce brambor'], ['roháč obecný', 'největší náš brouk'], ['střevlík', 'dravý brouk'], ['rak říční', 'korýš čistých vod'], ['krab', 'mořský korýš'], ['perloočka', 'drobný vodní korýš'], ['stínka', 'suchozemský korýš'], ['motýl|včela|moucha', 'hmyz s proměnou dokonalou'], ['dělnice', 'včely, které sbírají nektar a staví plásty'], ['trubci', 'samci včel'],
    ['jádro|v jádře', 'řídí buňku, obsahuje dědičnou informaci'], ['vakuola|ve vakuole', 'dutinka s buněčnou šťávou'], ['buněčná stěna|v buněčné stěně', 'pevný obal rostlinné buňky'], ['cytoplazma|cytoplazmu', 'vyplňuje buňku'], ['chloroplast|chloroplasty', 'v něm probíhá fotosyntéza'], ['membránu|membrána', 'ohraničuje buňku'],
    ['kořenová čepička|kořenovou čepičkou', 'chrání rostoucí vrchol kořene'], ['kořenové vlásky|kořenovými vlásky', 'nasávají vodu'], ['pokožka', 'krycí pletivo'], ['kůra', 'chrání kmen stromu'], ['pupen', 'z pupenu vyroste větévka, list nebo květ'], ['dřeň', 'středová část stonku'], ['průduchy', 'otvůrky v listu pro výměnu plynů'], ['lýková část', 'vede látky vyrobené v listech'], ['trny', 'přeměněné stonky nebo listy'], ['pochva', 'spodní část listu trav, která objímá stéblo'],
    ['výtrusy', 'výtrusy mají houby, mechy a kapradiny'], ['semeny', 'semeny se rozmnožují semenné rostliny'], ['šiškami', 'šišky mají jehličnany'], ['řízky', 'řízky množí zahradníci'], ['cibulkami', 'cibulkami se množí třeba tulipán'], ['oddenky', 'oddenkem se šíří pýr nebo konvalinka'], ['úponky', 'úponky pomáhají šplhat'],
    ['bobuli', 'dužnatý plod s mnoha semeny'], ['peckovici', 'dužnatý plod s peckou'], ['malvici', 'plod s jádřincem'], ['skořápka', 'chrání vejce'], ['vzduchová komůrka', 'je na tupém konci vejce'], ['zárodečný terčík', 'vyvíjí se z něj mládě'],
    ['krunýř|krunýřem', 'krunýř mají želvy nebo korýši'], ['peří', 'peří mají jen ptáci'], ['ploutve', 'ploutve mají ryby'], ['zuby', 'ptáci a želvy zuby nemají'], ['přísavky|přísavkami', 'přísavky má pijavka nebo rosnička na prstech'], ['drápy', 'drápy mají třeba dravci'],
    ['národní parky', 'velkoplošná chráněná území'], ['chráněné krajinné oblasti', 'velkoplošná chráněná území'], ['určovací klíč', 'pomáhá určit rostlinu podle znaků']
  ];
  const LEX = {};
  const lk = s => String(s).toLowerCase().replace(/[„“"!?.]/g, '').trim();
  for (const [ks, t] of LEX_SRC.concat(LEX_MORE)) for (const k of ks.split('|')) LEX[lk(k)] = t;
  for (const [n, c] of ANIMALS) LEX[lk(n)] = LEX[lk(n)] || `patří mezi ${c}`;
  for (const [n, c] of PLANTS) LEX[lk(n)] = LEX[lk(n)] || `patří do čeledi ${c}`;
  for (const [c, w] of Object.entries(CEL_W)) LEX[lk(c)] = w;
  const DIAGS = [];
  function whyNot(it, v) {
    if (!v) return '';
    if (it.k) { for (const D of DIAGS) { if (it.k[0] !== D.id) continue; const p = D.parts.find(x => x[1] === v); if (p) return p[2]; } }
    if (it.set) { const r = it.set.find(x => x[1] === v || x[2] === v); if (r) return r[r.length - 1]; }
    const k = lk(v);
    if (LEX[k]) return `${v} – ${LEX[k]}`;
    return '';
  }

  /* ===================== generátory ===================== */
  function partQ(D, t) { const part = P(D.parts), others = shuffle(D.parts.filter(x => x !== part)).slice(0, 3); return { t, task: D.task, q: D.q, o: shuffle([part, ...others]).map(x => x[1]), a: part[1], w: part[2], img: D.draw(part[0]), k: D.id + part[0] }; }
  function pickOpts(all, a, n) { return shuffle([a, ...shuffle(all.filter(x => x !== a)).slice(0, n - 1)]); }
  function gZvire() {
    const [n, c, w] = P(ANIMALS), pool = c === 'savci' || c === 'paryby' || c === 'kruhoústí' ? TRIDY : ['ryby', 'obojživelníci', 'plazi', 'ptáci', 'savci', 'paryby'];
    return { t: 'zvire', task: 'Zařaď živočicha.', q: `Do které skupiny obratlovců patří [${n}]?`, o: pickOpts(pool, c, 4), a: c, w, k: 'a' + n };
  }
  function gCeled() {
    const [n, c] = P(PLANTS);
    return { t: 'celed', task: 'Zařaď rostlinu.', q: `Do které čeledi patří [${n}]?`, o: pickOpts(CELEDI, c, 4), a: c, w: `${n.charAt(0).toUpperCase() + n.slice(1)} patří do čeledi ${c} – ${CEL_W[c]}.`, k: 'c' + n };
  }
  function gObrZ() {
    const r = Math.random();
    if (r < 0.34) return partQ(P([RYBA, PTAK, VEJCE, VYVOJ, HMYZ]), 'obrz');
    if (r < 0.5) { const z = P(ZOBAKY), v = Math.random() < 0.5; return v ? { t: 'obrz', task: 'Zobáky ptáků', q: 'Čím se nejspíš živí pták s takovým zobákem?', o: pickOpts(ZOBAKY.map(x => x[1]), z[1], 4), a: z[1], w: z[3], img: zobak(z[0]), k: 'Z' + z[0], set: ZOBAKY } : { t: 'obrz', task: 'Zobáky ptáků', q: 'Kterému ptákovi patří tento zobák?', o: pickOpts(ZOBAKY.map(x => x[2]), z[2], 4), a: z[2], w: z[3], img: zobak(z[0]), k: 'Y' + z[0], set: ZOBAKY }; }
    if (r < 0.64) { const n = P(NOHY); return { t: 'obrz', task: 'Nohy ptáků', q: 'K čemu je přizpůsobená tato ptačí noha?', o: pickOpts(NOHY.map(x => x[1]), n[1], 4), a: n[1], w: n[2], img: noha(n[0]), k: 'N' + n[0], set: NOHY }; }
    if (r < 0.78) { const s = P(SRDCE); return { t: 'obrz', task: 'Srdce obratlovců', q: 'Které skupině obratlovců patří takové srdce?', o: SRDCE.map(x => x[1]), a: s[1], w: s[2], img: srdce(s[0]), k: 'S' + s[0], set: SRDCE }; }
    const z = P(ZVIRATA);
    return { t: 'obrz', task: 'Poznej živočicha', q: 'Do které skupiny obratlovců patří živočich na obrázku?', o: ['ryby', 'obojživelníci', 'plazi', 'ptáci'], a: z[1], w: z[2], img: zvire(z[0]), k: 'A' + z[0] };
  }
  function gObrR() {
    const r = Math.random();
    if (r < 0.36) return partQ(P([KVETD, ROSTL, LISTD, MECH, BUNKAD]), 'obrr');
    if (r < 0.58) { const p = P(PLODY_T); return { t: 'obrr', task: 'Plody', q: 'Jaký plod je na obrázku?', o: pickOpts(PLODY_T.map(x => x[1]), p[1], 4), a: p[1], w: p[2], img: plod(p[0]), k: 'P' + p[0], set: PLODY_T }; }
    if (r < 0.72) { const j = P(JEHL); return { t: 'obrr', task: 'Jehličnany', q: 'Který jehličnan je na obrázku?', o: JEHL.map(x => x[1]), a: j[1], w: j[2], img: jehl(j[0]), k: 'J' + j[0], set: JEHL }; }
    if (r < 0.9) { const q = P(KVST); return { t: 'obrr', task: 'Květenství', q: 'Jaké květenství je na obrázku?', o: pickOpts(KVST.map(x => x[1]), q[1], 4), a: q[1], w: q[2], img: kvst(q[0]), k: 'Q' + q[0], set: KVST }; }
    const k = P(KORENY);
    return { t: 'obrr', task: 'Kořeny', q: 'Jaké kořeny jsou na obrázku?', o: KORENY.map(x => x[1]), a: k[1], w: k[2], img: koreny(k[0]), k: 'K' + k[0], set: KORENY };
  }
  DIAGS.push(RYBA, PTAK, KVETD, ROSTL, LISTD, VEJCE, MECH, BUNKAD, HMYZ, VYVOJ);

  /* ===================== témata ===================== */
  const many = (list, fn) => list.map(x => cap(fn(x[0]), x[1]));
  const TOP = {
    strun: { t: 'Strunatci a obratlovci', d: 'Struna hřbetní, páteř, třídy obratlovců', items: STRUN,
      h: 'Strunatci mají strunu hřbetní. Obratlovci ji mají nahrazenou páteří. Třídy: kruhoústí, paryby, ryby, obojživelníci, plazi, ptáci, savci.',
      rules: ['Strunatci mají aspoň v některém období života strunu hřbetní – pružnou tyčinku podél hřbetu, nad ní nervovou trubici.', 'Pláštěnci (sumky) – mořští, strunu má jen larva. Bezlebeční (kopinatec) – struna celý život, nemají lebku.', 'Obratlovci – strunu nahradila páteř z obratlů, lebka chrání mozek, mají vnitřní kostru.', 'Třídy obratlovců: kruhoústí, paryby, ryby, obojživelníci, plazi, ptáci, savci.', 'Stálou tělesnou teplotu mají jen ptáci a savci (teplokrevní), ostatní mají teplotu podle okolí.'] },
    kruh: { t: 'Kruhoústí a paryby', d: 'Mihule, žraloci, rejnoci', items: KRUH,
      h: 'Kruhoústí (mihule) nemají čelisti. Paryby (žraloci, rejnoci) mají chrupavčitou kostru, nemají plynový měchýř ani skřele.',
      rules: ['Kruhoústí – mihule: kruhovitá ústa bez čelistí fungují jako přísavka. Mihule mořská cizopasí na rybách, mihule potoční žije u nás.', 'Paryby – žraloci, rejnoci: chrupavčitá kostra, žaberní štěrbiny bez skřelí, kůže s drobnými zoubky.', 'Paryby nemají plynový měchýř – musí plavat, nadnáší je tuk v játrech.', 'Mají vnitřní oplození, některé rodí živá mláďata.', 'Žralok velrybí a žralok obrovský se živí planktonem. Rejnoci jsou ploší a žijí u dna.'] },
    ryby: { t: 'Ryby – stavba těla', d: 'Žábry, ploutve, postranní čára, jikry', items: RYBY, img: [RYBA.draw(null, true), cap(srdce('ryby'), 'srdce ryby: síň a komora')],
      h: 'Ryby: kostěná kostra, šupiny se slizem, žábry pod skřelemi, plynový měchýř, postranní čára, srdce se síní a komorou, jikry a mlíčí.',
      rules: ['Tělo kryjí šupiny a sliz. Kostra je kostěná.', 'Dýchají žábrami, které chrání skřele.', 'Ploutve: párové – prsní a břišní; nepárové – hřbetní, řitní a ocasní (pohání rybu).', 'Plynový měchýř – vznášení ve vodě. Postranní čára – vnímá pohyb a tlak vody.', 'Srdce má dva oddíly (síň a komoru). Ryby mají proměnlivou teplotu těla.', 'Rozmnožování – tření: samice klade jikry, samec je oplodní mlíčím. Z jiker se líhne potěr.'] },
    sladk: { t: 'Sladkovodní ryby', d: 'Kapr, štika, pstruh, úhoř…', items: SLADK,
      h: 'Kapr – rybníky. Štika, candát, sumec, okoun – dravci. Pstruh – čisté potoky. Úhoř se tře v moři, losos v řekách. Amur – býložravý.',
      rules: ['Kapr obecný – hlavní rybniční ryba. Lín – bahnité vody. Plotice – hojná drobná ryba.', 'Dravci: štika obecná, candát obecný, okoun říční, sumec velký (největší naše ryba).', 'Pstruh obecný – chladné čisté potoky bohaté na kyslík.', 'Úhoř říční se tře v Sargasovém moři. Losos obecný žije v moři a na tření táhne do řek.', 'Amur bílý – býložravý, vysazuje se, aby čistil vodu od rostlin.', 'Pásma řek od pramene: pstruhové, lipanové, parmové, cejnové.'] },
    morsk: { t: 'Mořské ryby a význam ryb', d: 'Sleď, treska, rybníkářství', items: MORSK,
      h: 'Mořské ryby: sleď, treska (rybí tuk), platýs, tuňák. Rybníky: Třeboňsko, Rožmberk (Jakub Krčín). Ryby – bílkoviny, vitamín D, zdravé tuky.',
      rules: ['Mořské ryby: sleď obecný (hejna), treska obecná (rybí tuk z jater), platýs (oči na jedné straně), tuňák, makrela.', 'Rybníkářství: nejvíce rybníků je na Třeboňsku. Největší je Rožmberk – postavil ho Jakub Krčín v 16. století.', 'Výlovy rybníků jsou na podzim.', 'Ryby jsou zdravá potrava: bílkoviny, vitamín D, omega-3 mastné kyseliny.', 'Ryby ohrožuje nadměrný rybolov a znečištění vod.'] },
    obojz: { t: 'Obojživelníci', d: 'Voda i souš, proměna, dýchání kůží', items: OBOJZ, img: [VYVOJ.draw(null, true), cap(srdce('oboj'), 'srdce obojživelníka: dvě síně a komora')],
      h: 'Holá vlhká kůže, dýchají plícemi a kůží, larvy (pulci) žábrami. Srdce: dvě síně a komora. Proměna: vajíčko – pulec – pulec s nohama – žabka – žába.',
      rules: ['Žijí ve vodě i na souši. Larvy ve vodě, dospělci většinou na souši u vody.', 'Kůže je holá, vlhká a slizká – dýchají jí i plícemi. Larvy dýchají žábrami.', 'Srdce má tři oddíly – dvě síně a jednu komoru.', 'Vajíčka bez skořápky kladou do vody (snůška). Proměna: vajíčko → pulec → pulec s nohama → žabka s ocáskem → žába.', 'Jsou studenokrevní – zimu přečkají ve strnulosti.', 'Téměř všechny naše druhy jsou zvláště chráněné. Ohrožuje je vysoušení mokřadů a doprava.'] },
    ocas: { t: 'Obojživelníci ocasatí', d: 'Mlok skvrnitý, čolci', items: OCAS, img: [cap(zvire('mlok'), 'mlok skvrnitý')],
      h: 'Ocasatí mají ocas celý život: mlok skvrnitý (černožlutý, rodí larvy), čolci (samci s hřebenem na jaře), axolotl, macarát.',
      rules: ['Ocasatí obojživelníci mají ocas po celý život.', 'Mlok skvrnitý – černý se žlutými skvrnami (výstraha – jedovatý sekret), listnaté lesy u potoků, samice rodí larvy do vody.', 'Čolek obecný, čolek velký, čolek horský – na jaře ve vodě, samci mají hřeben.', 'Axolotl (Mexiko) zůstává celý život larvou. Macarát jeskynní je slepý.', 'Na rozdíl od ještěrek mají holou vlhkou kůži bez šupin.'] },
    bezoc: { t: 'Obojživelníci bezocasí', d: 'Skokani, ropuchy, rosnička, kuňka', items: BEZOC, img: [cap(zvire('zaba'), 'žába – bezocasý obojživelník')],
      h: 'Skokan hnědý (skvrna za okem), skokan zelený (kvákání, měchýřky), ropucha (bradavice, šňůry vajíček), rosnička (přísavky), kuňka (pestré břicho).',
      rules: ['Dospělí bezocasí obojživelníci (žáby) nemají ocas, zadní nohy mají ke skákání.', 'Skokan hnědý – nejhojnější, tmavá skvrna za okem. Skokan zelený – stále u vody, kváká s měchýřky po stranách hlavy.', 'Ropucha obecná – suchá bradavičnatá kůže, jedové žlázy, šňůry vajíček, na jaře táhne k vodě.', 'Rosnička zelená – přísavné terčíky, šplhá po rostlinách. Kuňka obecná – výstražně zbarvené břicho.', 'Žáby loví hmyz lepkavým jazykem.'] },
    plazi: { t: 'Plazi', d: 'Šupiny, vejce na souši, svlékání', items: PLAZI, img: [cap(zvire('jesterka'), 'ještěrka – plaz'), cap(srdce('plazi'), 'srdce plaza: dvě síně a komora s neúplnou přepážkou')],
      h: 'Suchá kůže se šupinami, dýchají plícemi, vejce s kožovitou skořápkou na souši, mláďata bez proměny, srdce se třemi oddíly (krokodýl čtyři).',
      rules: ['Kůže je suchá, se šupinami nebo štítky z rohoviny. Plazi se svlékají.', 'Dýchají jen plícemi.', 'Mají vnitřní oplození a kladou vejce s kožovitou skořápkou na souš – nepotřebují k rozmnožování vodu.', 'Mláďata se líhnou bez proměny.', 'Srdce má tři oddíly s neúplnou přepážkou v komoře (krokodýli mají čtyřdílné).', 'Jsou studenokrevní – vyhřívají se na slunci, zimu přečkají ve strnulosti.', 'Příbuzní dinosaurů z druhohor.'] },
    zelvy: { t: 'Želvy a krokodýli', d: 'Krunýř, želva bahenní, aligátor', items: ZELVY, img: [cap(zvire('zelva'), 'želva'), cap(zvire('krokodyl'), 'krokodýl')],
      h: 'Želvy mají krunýř a bezzubé čelisti s rohovinou. Želva bahenní je jediná původní u nás. Krokodýli mají čtyřdílné srdce a starají se o mláďata.',
      rules: ['Želvy mají krunýř z hřbetní a břišní části, který srůstá s páteří a žebry. Nemají zuby, čelisti kryje rohovina.', 'Želva bahenní je jediná naše původní želva – vzácná a chráněná. Želva nádherná je nepůvodní.', 'Mořské želvy kladou vejce do písku na plážích. Obří želvy žijí na Galapágách.', 'Krokodýli – krokodýl nilský (Afrika), aligátor (Amerika), gaviál (Indie).', 'Krokodýli mají čtyřdílné srdce a samice hlídá snůšku i mláďata.'] },
    supin: { t: 'Ještěři a hadi', d: 'Ještěrka, slepýš, užovka, zmije', items: SUPIN, img: [cap(zvire('had'), 'had')],
      h: 'Zmije: klikatá čára, svislá zornice, jediný jedovatý had u nás. Užovka obojková: žluté skvrny za hlavou. Slepýš je beznohý ještěr.',
      rules: ['Ještěři: ještěrka obecná, ještěrka zelená, slepýš křehký (beznohý ještěr – má víčka a odhazuje ocas). Ve světě chameleon, gekon, varan komodský.', 'Odhození ocasu se nazývá autotomie.', 'Hadi nemají končetiny ani pohyblivá víčka, čichají rozeklaným jazykem, kořist polykají vcelku.', 'Zmije obecná – jediný jedovatý had u nás: klikatá čára na hřbetě, svislá zornice, rodí živá mláďata.', 'Užovka obojková – dvě žluté skvrny za hlavou, u vody, nejedovatá. Užovka stromová – nejdelší náš had.', 'Hroznýši a krajty jsou škrtiči.', 'Při uštknutí: klid, znehybnit končetinu, lékař.'] },
    ptaci: { t: 'Stavba těla ptáků', d: 'Peří, duté kosti, vejce', items: PTACI, img: [PTAK.draw(null, true), VEJCE.draw(null, true), cap(srdce('ptaci'), 'srdce ptáka: dvě síně a dvě komory')],
      h: 'Peří, křídla, duté kosti, hrudní kost s hřebenem, zobák bez zubů, vole a svalnatý žaludek, vzdušné vaky, stálá teplota, čtyřdílné srdce, vejce s vápenitou skořápkou.',
      rules: ['Tělo kryje peří, přední končetiny jsou křídla, kosti jsou duté (lehké).', 'Hrudní kost má hřeben (kýl) pro létací svaly.', 'Zobák je bez zubů. Potravu změkčí vole a rozdrtí svalnatý žaludek.', 'Dýchají plícemi se vzdušnými vaky. Mají stálou teplotu asi 40–42 °C a čtyřdílné srdce.', 'Kladou vejce s vápenitou skořápkou a sedí na nich. Vejce: skořápka, bílek, poutka, žloutek, zárodečný terčík, vzduchová komůrka.', 'Vodní ptáci si mažou peří tukem z kostrční žlázy.'] },
    ptchov: { t: 'Chování a tah ptáků', d: 'Tažní a stálí ptáci, hnízda, mláďata', items: PTCHOV,
      h: 'Tažní (vlaštovka, čáp, rorýs, kukačka), stálí (sýkora, vrabec, strakapoud), zimní hosté (havran). Mláďata nekrmivá (kur, kachna) a krmivá (pěvci).',
      rules: ['Tažní ptáci odlétají na zimu do Afriky: vlaštovka, jiřička, čáp bílý, rorýs, kukačka.', 'Stálí ptáci jsou u nás celý rok: sýkora koňadra, vrabec domácí, strakapoud velký.', 'Zimní hosté přilétají k nám ze severu a východu: havran polní, brkoslav.', 'Ptáci se orientují podle Slunce, hvězd a magnetického pole. Tah se zkoumá kroužkováním.', 'Zpěv vymezuje území a láká samici. Svatebnímu chování se říká tok.', 'Mláďata nekrmivá (kur, kachna) hned běhají; krmivá (pěvci) jsou holá a slepá a rodiče je krmí.', 'Kukačka klade vejce do cizích hnízd.'] },
    ptzob: { t: 'Zobáky a nohy ptáků', d: 'Podle čeho poznáš, čím se pták živí', items: PTZOB, img: many(ZOBAKY.map(z => [z[0], `${z[2]} – ${z[1]}`]), zobak).concat(many(NOHY.map(n => [n[0], n[1]]), noha)),
      h: 'Hák – dravec. Plochý s lištami – kachna (cedí). Dláto – datel. Kužel – semena. Tenký – hmyz. Dlouhý – brodiví. Noha datla: 2 prsty vpřed a 2 vzad.',
      rules: ['Dravci (káně, orel, sokol) a sovy: hákovitý zobák a silné zahnuté drápy.', 'Kachny: plochý zobák s lištami cedí potravu, mezi prsty plovací blány.', 'Šplhavci (datel, strakapoud): zobák jako dláto, dva prsty vpřed a dva vzad, opěrný ocas.', 'Zrnožraví (dlask, pěnkava): krátký silný kuželovitý zobák.', 'Hmyzožraví (červenka, rehek): tenký špičatý zobák. Vlaštovka a rorýs chytají hmyz v letu.', 'Brodiví (čáp, volavka): dlouhé nohy, krk a zobák. Hrabaví (slepice, bažant): silné nohy s tupými drápy.'] },
    ptzast: { t: 'Přehled ptáků', d: 'Pštros, tučňák, káně, sovy, ledňáček…', items: PTZAST,
      h: 'Pštros – největší, nelétá. Tučňák – Antarktida. Káně – nejhojnější dravec. Sokol – nejrychlejší. Výr – největší sova. Kur domácí pochází z kura bankivského.',
      rules: ['Nelétaví: pštros dvouprstý (největší pták), tučňák císařský (Antarktida).', 'Domácí ptáci a jejich předci: kur bankivský → kur domácí, kachna divoká → kachna domácí, husa velká → husa domácí, holub skalní → holub domácí.', 'Dravci: káně lesní (nejhojnější), poštolka (třepotá se), jestřáb, sokol stěhovavý (nejrychlejší).', 'Sovy: puštík obecný, sova pálená, výr velký (největší), kalous ušatý.', 'Vodní a brodiví: labuť velká, kachna divoká, čáp bílý, volavka popelavá, ledňáček říční.', 'Pěvci: sýkora, kos, drozd, vrabec, vlaštovka, skřivan; dále strakapoud, sojka, straka, havran.'] },
    soush: { t: 'Přechod na souš a mechorosty', d: 'Mechy, rašeliník, výtrusy', items: SOUSH, img: [MECH.draw(null, true)],
      h: 'Mechy nemají pravé kořeny (jen příchytná vlákna) ani cévní svazky. Rozmnožují se výtrusy z tobolky na štětu. K oplození potřebují vodu.',
      rules: ['Na souši potřebovaly rostliny oporu, vodivá pletiva, pokožku proti vysychání a kořeny.', 'Mechorosty (mechy a játrovky) nemají pravé kořeny – jen příchytná vlákna, nemají cévní svazky.', 'Stavba mechu: příchytná vlákna, lodyžka, lístky, štět s tobolkou (výtrusnicí).', 'Rozmnožují se výtrusy. K oplození potřebují vodu.', 'Ploník obecný (nejvyšší), rašeliník (rašeliniště, rašelina), bělomech; játrovka porostnice.', 'Mechy zadržují vodu v krajině.'] },
    kapr: { t: 'Plavuně, přesličky, kapradiny', d: 'Výtrusné rostliny s cévními svazky', items: KAPR, img: [kapradina(), preslicka()],
      h: 'Mají kořen, stonek a list s cévními svazky, ale rozmnožují se výtrusy. Kapradina – kupky výtrusnic na rubu listu. Přeslička – jarní hnědá a letní zelená lodyha.',
      rules: ['Plavuně, přesličky a kapradiny mají kořeny, stonky a listy s cévními svazky, ale nemají květy ani semena – rozmnožují se výtrusy.', 'Plavuň vidlačka – plazivá lodyha, vidličnaté výtrusnicové klasy, vzácná.', 'Přeslička rolní – jarní hnědá lodyha s výtrusnicovým klasem, letní zelená s přesleny větviček; plevel i léčivka.', 'Kapradiny – kapraď samec, papratka, osladič, hasivka. Výtrusnice v kupkách na rubu listů, podzemní oddenek.', 'V prvohorách rostly stromovité plavuně, přesličky a kapradiny – vzniklo z nich černé uhlí.'] },
    stavba: { t: 'Stavba těla rostlin', d: 'Orgány, pletiva, fotosyntéza', items: STAVBA, img: [ROSTL.draw(null, true)],
      h: 'Vegetativní orgány: kořen, stonek, list. Rozmnožovací: květ, plod, semeno. Fotosyntéza: oxid uhličitý + voda + světlo → cukr + kyslík (v chloroplastech).',
      rules: ['Orgány: vegetativní – kořen, stonek, list; generativní (rozmnožovací) – květ, plod, semeno.', 'Pletiva: krycí, vodivá (cévní svazky), zpevňovací, základní.', 'Fotosyntéza probíhá v chloroplastech (chlorofyl): oxid uhličitý + voda + světlo → cukr (glukóza) + kyslík.', 'Rostliny dýchají ve dne i v noci – spotřebovávají kyslík.', 'Dřevní část cévních svazků vede vodu nahoru, lýková část rozvádí látky z listů.', 'Průduchy v listech slouží k výměně plynů a odpařování vody.'] },
    koren: { t: 'Kořen', d: 'Kořenové vlásky, typy a přeměny kořenů', items: KOREN, img: many(KORENY, koreny),
      h: 'Kořen upevňuje a nasává vodu kořenovými vlásky. Hlavní kořen s postranními – dvouděložné; svazčité – jednoděložné. Zásobní: mrkev, řepa.',
      rules: ['Kořen upevňuje rostlinu, nasává vodu s minerálními látkami (kořenovými vlásky) a často ukládá zásoby.', 'Kořenová čepička chrání rostoucí vrchol.', 'Hlavní kořen s postranními – dvouděložné rostliny. Svazčité kořeny – jednoděložné (trávy, obilí).', 'Přeměny: zásobní kořen (mrkev, petržel), bulva (řepa), kořenové hlízy (orsej, jiřina), příčepivé kořeny (břečťan), vzdušné kořeny (orchideje).', 'Bobovité mají na kořenech hlízky s bakteriemi vázajícími dusík. Mykorhiza – soužití hub s kořeny.'] },
    stonek: { t: 'Stonek', d: 'Lodyha, stvol, stéblo, přeměny stonku', items: STONEK, img: [stonky()],
      h: 'Lodyha (olistěná), stvol (bez listů, nese květ), stéblo (duté s kolénky). Přeměny: hlíza (brambor), oddenek, cibule, šlahoun, trny. Růže má ostny!',
      rules: ['Stonek nese listy, květy a plody, vede vodu a živiny.', 'Byliny: lodyha (olistěná – kopřiva), stvol (bez listů – pampeliška), stéblo (duté s kolénky – trávy).', 'Dřeviny mají zdřevnatělý stonek – kmen. Kambium vytváří dřevo a lýko, každý rok přibude letokruh.', 'Přeměny stonku: hlíza (brambor), oddenek (konvalinka, kosatec), cibule (zkrácený stonek s dužnatými listy), šlahoun (jahodník), úponky, trny (hloh, trnka).', 'Ostny (růže, ostružiník) vyrůstají z povrchu – nejsou to trny.'] },
    list: { t: 'List', d: 'Čepel, řapík, žilnatina, tvary listů', items: LIST, img: [LISTD.draw(null, true)],
      h: 'List: čepel, řapík, žilnatina. Souběžná žilnatina – jednoděložné, síťnatá – dvouděložné. Složené listy: lichozpeřený (jasan), dlanitě složený (jírovec).',
      rules: ['Části listu: čepel, řapík, žilnatina (cévní svazky).', 'Listy jednoduché a složené – lichozpeřené (jasan, jeřáb, růže), dlanitě složené (jírovec).', 'Žilnatina souběžná (jednoděložné – tráva, tulipán) a síťnatá: zpeřená nebo dlanitá (dvouděložné).', 'Postavení: střídavé, vstřícné (javor), přeslenité.', 'Funkce: fotosyntéza, dýchání, odpařování vody průduchy.', 'Přeměny: úponky (hrách), trny (kaktus, dřišťál), dužnaté šupiny (cibule), lapací listy (rosnatka).'] },
    kvet: { t: 'Květ a květenství', d: 'Kalich, koruna, tyčinky, pestík', items: KVET, img: [KVETD.draw(null, true)].concat(many(KVST, kvst)),
      h: 'Tyčinky (nitka + prašník s pylem) = samčí. Pestík (blizna, čnělka, semeník s vajíčky) = samičí. Kalich chrání, koruna láká. Úbor, okolík, hrozen, klas, jehněda, hlávka, lata.',
      rules: ['Květ: stopka, lůžko, kalich (kališní lístky), koruna (korunní lístky); nebo okvětí (tulipán).', 'Tyčinky – samčí část: nitka a prašník s pylem.', 'Pestík – samičí část: blizna, čnělka a semeník s vajíčky.', 'Květy oboupohlavné a jednopohlavné; rostliny jednodomé (líska) a dvoudomé (vrba, chmel).', 'Květenství: hrozen (konvalinka), klas (jitrocel), okolík (složený u miříkovitých), úbor (slunečnice), jehněda (líska), hlávka (jetel), lata (oves).'] },
    opyl: { t: 'Opylení, oplození a semeno', d: 'Pyl, blizna, vítr a hmyz, klíčení', items: OPYL,
      h: 'Opylení = přenos pylu na bliznu (vítr nebo hmyz). Oplození = splynutí samčí buňky s vaječnou ve vajíčku → semeno. Ze semeníku vznikne plod.',
      rules: ['Opylení je přenos pylu z prašníků na bliznu.', 'Větrem se opylují trávy, obilí, líska, bříza – mají hodně lehkého pylu. Hmyzem rostliny s barevnými voňavými květy a nektarem.', 'Oplození: pylové zrno vyklíčí v pylovou láčku, samčí buňka splyne s vaječnou buňkou ve vajíčku.', 'Z vajíčka vznikne semeno, ze semeníku plod.', 'Semeno: osemení, zárodek, zásobní látky. Ke klíčení potřebuje vodu, teplo a vzduch.', 'Jednoděložné rostliny mají v semeni jednu dělohu, dvouděložné dvě.'] },
    plody: { t: 'Plody a jejich šíření', d: 'Bobule, peckovice, malvice, lusk…', items: PLODY, img: many(PLODY_T, plod),
      h: 'Dužnaté: bobule, peckovice, malvice. Suché pukavé: lusk, šešule, tobolka. Suché nepukavé: nažka, obilka, oříšek. Jahoda a malina jsou souplodí.',
      rules: ['Dužnaté plody: bobule (rybíz, rajče, borůvka), peckovice (třešeň, švestka), malvice (jablko, hruška).', 'Suché pukavé: lusk (hrách), šešule (řepka), tobolka (mák), měchýřek (blatouch).', 'Suché nepukavé: nažka (slunečnice, pampeliška), obilka (obilí), oříšek (líska), dvojnažka (miříkovité).', 'Souplodí: jahoda (nažky na zdužnatělém lůžku), malina (peckovičky).', 'Šíření: větrem (pampeliška, javor), živočichy – sežráním (bobule) nebo přichycením (lopuch), samovolně (netýkavka), vodou.'] },
    rozm: { t: 'Rozmnožování rostlin', d: 'Semena, řízky, hlízy, roubování', items: ROZM,
      h: 'Pohlavně – semeny. Nepohlavně – šlahouny, oddenky, hlízy, cibule, řízky, roubování. Nepohlavně vzniklá rostlina je kopií mateřské.',
      rules: ['Pohlavní rozmnožování – semeny, potomci se od rodičů trochu liší.', 'Nepohlavní (vegetativní) – nová rostlina je kopií mateřské.', 'Přirozeně: šlahouny (jahodník), oddenky (pýr), hlízy (brambor), cibule (tulipán).', 'Zahradník: řízky (muškát, vrba), roubování a očkování (ovocné stromy), dělení trsů.'] },
    nahos: { t: 'Nahosemenné rostliny', d: 'Smrk, jedle, borovice, modřín, tis', items: NAHOS, img: many(JEHL, jehl),
      h: 'Semena leží volně na šupinách šišek. Smrk – šiška visí; jedle – šiška stojí, ploché jehlice s proužky; borovice – jehlice po dvou; modřín – svazečky, opadavý.',
      rules: ['Nahosemenné rostliny nemají plody – semena leží volně na šupinách šišek. Opylují se větrem.', 'Smrk ztepilý – jehlice jednotlivě, čtyřhranné, šišky visí a padají celé. Nejrozšířenější strom u nás.', 'Jedle bělokorá – ploché jehlice s dvěma bílými proužky, šišky vzpřímené, rozpadají se na stromě.', 'Borovice lesní – jehlice po dvou; kleč roste na horách.', 'Modřín opadavý – jehlice ve svazečcích, na zimu opadá.', 'Tis červený – jedovatý, semeno v červeném míšku. Jalovec – šištice jako koření. Jinan dvoulaločný – živoucí fosilie.'] },
    les: { t: 'Les', d: 'Patra lesa, monokultury, význam', items: LES,
      h: 'Patra: mechové, bylinné, keřové, stromové (a kořenové). Smíšený les je odolnější než smrková monokultura.',
      rules: ['Patra lesa: kořenové, mechové, bylinné, keřové, stromové.', 'Les vyrábí kyslík, zadržuje vodu, chrání půdu a je domovem mnoha organismů.', 'Monokultury (smrčiny) trpí suchem, větrem a kůrovcem. Smíšené lesy jsou odolnější.', 'Spadané listí rozkládají houby, bakterie a drobní živočichové – vzniká humus.'] },
    strom: { t: 'Listnaté stromy a keře', d: 'Dub, buk, lípa, bříza, líska…', items: STROM,
      h: 'Dub letní – žaludy na stopce. Buk – bukvice, hladká kůra. Lípa – srdčité listy. Bříza – bílá kůra. Javor – křídlaté nažky. Jírovec – dlanitě složené listy.',
      rules: ['Dub letní (žaludy na dlouhé stopce), dub zimní (žaludy přisedlé), buk lesní (hladká šedá kůra, bukvice), habr.', 'Lípa srdčitá – národní strom, květy na čaj. Javor mléč – dlanitě laločnaté listy, plody s křídly.', 'Bříza bělokorá – bílá kůra. Olše lepkavá – u vody, šištice. Vrba jíva – kočičky. Jasan – lichozpeřené listy.', 'Jírovec maďal (kaštan) a trnovník akát jsou nepůvodní.', 'Keře: líska (oříšky, jehnědy), bez černý, hloh, trnka, šípková růže.'] },
    dvou1: { t: 'Pryskyřníkovité, mákovité, brukvovité', d: 'Pryskyřník, mák, řepka, zelí', items: DVOU1,
      h: 'Pryskyřníkovité – jedovaté, mnoho tyčinek (pryskyřník, blatouch, sasanka, oměj). Mákovité – tobolka (mák, vlaštovičník). Brukvovité – kříž čtyř lístků a šešule.',
      rules: ['Pryskyřníkovité: pryskyřník prudký, blatouch bahenní, sasanka hajní, orsej, oměj (velmi jedovatý). Často jedovaté.', 'Mákovité: mák vlčí, mák setý (tobolka), vlaštovičník větší (oranžová šťáva).', 'Brukvovité: čtyři korunní lístky do kříže, plod šešule nebo šešulka.', 'Brukev zelná dala zelí, kapustu, kedluben, květák a brokolici. Dále řepka olejka, hořčice, ředkvička, křen, kokoška pastuší tobolka.'] },
    ruzov: { t: 'Růžovité, jabloňovité, mandloňovité', d: 'Jahodník, jabloň, třešeň', items: RUZOV,
      h: 'Pět korunních lístků. Mandloňovité – peckovice (třešeň, švestka). Jabloňovité – malvice (jabloň, hrušeň, jeřáb). Růžovité – jahodník, maliník, šípek.',
      rules: ['Mají pět kališních a pět korunních lístků a mnoho tyčinek. Opylují je hlavně včely.', 'Mandloňovité (podle učebnice): třešeň, višeň, slivoň (švestka), meruňka, broskvoň, mandloň, trnka – plod peckovice.', 'Jabloňovité: jabloň, hrušeň, kdouloň, jeřáb ptačí, hloh – plod malvice.', 'Růžovité: jahodník (souplodí nažek), maliník a ostružiník (souplodí peckoviček), růže šípková (šípky s vitamínem C).', 'Podle novějšího třídění patří všechny tři do jedné čeledi – růžovité.'] },
    bobmir: { t: 'Bobovité a miříkovité', d: 'Hrách, jetel, mrkev, kopr', items: BOBMIR,
      h: 'Bobovité: motýlovitý květ, lusk, hlízky s bakteriemi (dusík). Miříkovité: složené okolíky, duté lodyhy, dvojnažky, silice; pozor na bolehlav a bolševník.',
      rules: ['Bobovité: motýlovitý květ (pavéza, křídla, člunek), plod lusk.', 'Na kořenech mají hlízky s bakteriemi, které váží dusík – zúrodňují půdu.', 'Zástupci: hrách, fazol, čočka, sója, podzemnice olejná (burské oříšky), jetel, vojtěška, akát.', 'Miříkovité: složené okolíky, duté rýhované lodyhy, plod dvojnažka, voňavé silice.', 'Zástupci: mrkev, petržel, celer, kopr, kmín. Jedovatý bolehlav plamatý, invazní bolševník velkolepý (popáleniny).'] },
    dvou2: { t: 'Hluchavkovité, lilkovité, hvězdnicovité…', d: 'Máta, brambor, slunečnice, pomněnka', items: DVOU2,
      h: 'Hluchavkovité – čtyřhranná lodyha, pysky, vůně. Lilkovité – brambor, rajče, rulík (jedovaté). Hvězdnicovité – úbor. Brutnákovité – drsné chlupy.',
      rules: ['Brutnákovité: drsně chlupaté – pomněnka, plicník, kostival, brutnák. Plod tvrdky.', 'Hluchavkovité: čtyřhranná lodyha, vstřícné listy, pyskaté květy, silice – hluchavka, máta, šalvěj, meduňka, tymián, levandule.', 'Lilkovité: často jedovaté – brambor (jedovaté zelené části a bobule), rajče, paprika, tabák, rulík zlomocný, durman.', 'Hvězdnicovité: květenství úbor, plod nažka – slunečnice, pampeliška, sedmikráska, heřmánek, chrpa, podběl, měsíček.'] },
    jedno: { t: 'Jednoděložné rostliny', d: 'Trávy, obilí, lilie, orchideje', items: JEDNO,
      h: 'Jedna děloha, svazčité kořeny, souběžná žilnatina, okvětí. Lipnicovité – obilí a trávy (stéblo, obilka). Liliovité, amarylkovité, vstavačovité (orchideje).',
      rules: ['Jednoděložné: jedna děloha, svazčité kořeny, souběžná žilnatina, květy často s okvětím.', 'Liliovité: tulipán, lilie zlatohlavá (chráněná); podle učebnice i konvalinka, cibule a česnek.', 'Amarylkovité: sněženka podsněžník, bledule jarní (chráněné), narcis.', 'Lipnicovité (trávy): stéblo, plod obilka, opylení větrem – pšenice, žito, ječmen, oves, kukuřice, rýže, rákos.', 'Vstavačovité (orchideje): souměrné květy s pyskem, většina druhů u nás chráněná (střevíčník pantoflíček); vanilka je tropická orchidej.'] },
    uzit: { t: 'Užitkové a léčivé rostliny', d: 'Exotické ovoce, koření, léčivky', items: UZIT,
      h: 'Koření: skořice (kůra), hřebíček (poupě), zázvor (oddenek), pepř (plody), šafrán (blizny). Léčivky: heřmánek, máta, lípa, šalvěj, měsíček, jitrocel.',
      rules: ['Exotické ovoce: banán (bobule, banánovník je bylina), citrusy, ananas, kokos (peckovice), mango, kiwi.', 'Nápoje: čaj (listy čajovníku), káva (pražená semena kávovníku), kakao (semena kakaovníku z Ameriky).', 'Koření: pepř (plody), skořice (kůra), hřebíček (poupata), vanilka (tobolky orchideje), zázvor (oddenek), šafrán (blizny), kmín (dvojnažky).', 'Léčivé rostliny: heřmánek (záněty), máta (trávení), lípa (pocení při nachlazení), šalvěj (kloktání), měsíček (hojení), jitrocel (kašel).', 'Jedovaté: rulík zlomocný, bolehlav, oměj, náprstník, tis, konvalinka. Neznámé rostliny nikdy neochutnávej.'] },
    ochr: { t: 'Ochrana přírody', d: 'Národní parky, CHKO, herbář', items: OCHR,
      h: 'Národní parky: Krkonošský (nejstarší, 1963), Šumava (největší), Podyjí, České Švýcarsko. CHKO Český ráj je nejstarší, Beskydy největší.',
      rules: ['Velkoplošná chráněná území: národní parky (NP) a chráněné krajinné oblasti (CHKO).', 'Národní parky: Krkonošský (1963, nejstarší), Šumava (1991, největší), Podyjí (1991, nejmenší), České Švýcarsko (2000, Pravčická brána).', 'CHKO: Český ráj (1955, nejstarší), Beskydy (největší), Pálava, Třeboňsko, Křivoklátsko…', 'Maloplošná území: národní přírodní rezervace, přírodní rezervace, národní přírodní památky, přírodní památky.', 'Invazní druhy vytlačují původní – bolševník, křídlatka, akát, želva nádherná.', 'Herbář – sbírka usušených rostlin s popiskem. Určovací klíč – výběr ze dvou možností krok za krokem.'] },
    bunka: { t: 'Buňka', d: 'Rostlinná a živočišná buňka', items: BUNKA, img: [BUNKAD.draw(null, true)],
      h: 'Rostlinná buňka navíc: buněčná stěna, chloroplasty, velká vakuola. Obě mají membránu, cytoplazmu a jádro. Bakterie nemají jádro.',
      rules: ['Buňka je základní stavební a funkční jednotka organismů.', 'Rostlinná buňka: buněčná stěna, membrána, cytoplazma, jádro, chloroplasty, vakuola.', 'Živočišná buňka nemá buněčnou stěnu, chloroplasty ani velkou vakuolu.', 'Jádro obsahuje dědičnou informaci. V chloroplastech probíhá fotosyntéza.', 'Bakterie nemají jádro. Buňky pozorujeme mikroskopem.'] },
    jednob: { t: 'Viry, bakterie, sinice, prvoci', d: 'Nejmenší organismy', items: JEDNOB,
      h: 'Viry nejsou buňky, antibiotika na ně nepůsobí. Bakterie: bez jádra (angína, borelióza; jogurt). Sinice – vodní květ. Prvoci: měňavka, trepka, krásnoočko.',
      rules: ['Viry nemají buněčnou stavbu, množí se jen v živých buňkách (chřipka, rýma, neštovice). Pomáhá očkování, antibiotika ne.', 'Bakterie nemají jádro. Užitečné (jogurt, kysané zelí, rozklad) i škodlivé (angína, borelióza, salmonelóza).', 'Penicilin objevil Alexander Fleming (1928).', 'Sinice provádějí fotosyntézu, v létě tvoří vodní květ.', 'Prvoci: měňavka (panožky), trepka (brvy), krásnoočko (bičík a chloroplasty), zimnička (malárie).', 'Řasy: zelenivka (jednobuněčná), chaluhy (mořské).'] },
    houby: { t: 'Houby a lišejníky', d: 'Podhoubí, jedlé a jedovaté houby', items: HOUBY,
      h: 'Houby nemají chlorofyl. Podhoubí + plodnice, výtrusy. Muchomůrka zelená je smrtelně jedovatá. Lišejník = houba + řasa, bioindikátor čistoty vzduchu.',
      rules: ['Houby nemají chlorofyl – živí se rozkladem, cizopasně nebo v soužití s rostlinami (mykorhiza).', 'Stélka – podhoubí (mycelium). Plodnice – klobouk s lupeny nebo rourkami a třeň.', 'Jedlé: hřib smrkový, křemenáč, kozák, bedla vysoká, liška. Jedovaté: muchomůrka zelená (smrtelně), muchomůrka červená, hřib satan.', 'Kvasinky – kvašení (pečivo, pivo). Plísně – štětičkovec dává penicilin.', 'Lišejník je soužití houby a řasy (sinice). Roste jen v čistém vzduchu – bioindikátor.', 'Houby, které neznáš, nikdy nesbírej ani neochutnávej.'] },
    bezob: { t: 'Bezobratlí živočichové', d: 'Žahavci, ploštěnci, hlísti, měkkýši, kroužkovci', items: BEZOB,
      h: 'Žahavci – žahavé buňky (nezmar, medúzy, koráli). Ploštěnci – tasemnice. Hlísti – škrkavka, roup. Měkkýši – plži, mlži, hlavonožci. Kroužkovci – žížala.',
      rules: ['Žahavci: nezmar, medúzy, koráli – žahavé buňky.', 'Ploštěnci: ploštěnka, tasemnice (parazit), motolice. Hlísti: škrkavka, roup – parazité.', 'Měkkýši: plži (hlemýžď – ulita, plzák), mlži (škeble, perlorodka – lastury), hlavonožci (chobotnice 8 ramen, sépie 10).', 'Kroužkovci: žížala (článkované tělo, dýchá povrchem, tvoří humus), pijavka.'] },
    clen: { t: 'Členovci', d: 'Pavoukovci, korýši, hmyz', items: CLEN, img: [HMYZ.draw(null, true)],
      h: 'Hmyz: 6 nohou, hlava + hruď + zadeček, vzdušnice. Pavoukovci: 8 nohou, hlavohruď + zadeček (klíště!). Korýši: krunýř, žábry (rak, stínka).',
      rules: ['Členovci mají článkované tělo a končetiny a tvrdou pokožku – svlékají se.', 'Pavoukovci: 8 nohou, hlavohruď a zadeček – pavouci, klíště (borelióza, encefalitida), štíři.', 'Korýši: krunýř, dva páry tykadel, žábry – rak říční, stínka, perloočka.', 'Hmyz: 6 nohou, hlava, hruď, zadeček, tykadla, často křídla, dýchá vzdušnicemi.', 'Proměna dokonalá (vajíčko – larva – kukla – dospělec): motýli, brouci, včely, mouchy. Nedokonalá (bez kukly): kobylky, vážky, švábi.', 'Včely: královna, dělnice, trubci. Užitečné slunéčko, škodlivý kůrovec.'] },
    ekol: { t: 'Ekologie a potravní vztahy', d: 'Producenti, konzumenti, rozkladači', items: EKOL, img: [retezec()],
      h: 'Producenti (rostliny) → konzumenti (býložravci, masožravci) → rozkladači. Vztahy: symbióza, parazitismus, predace, konkurence.',
      rules: ['Ekosystém – organismy a jejich prostředí (les, rybník, louka).', 'Producenti – zelené rostliny. Konzumenti – býložravci a masožravci. Rozkladači – houby, bakterie, drobní živočichové.', 'Potravní řetězec: tráva → kobylka → žába → užovka → káně. V pyramidě ubývá energie směrem nahoru.', 'Vztahy: symbióza (lišejník, mykorhiza), parazitismus (klíště), predace (liška a zajíc), konkurence.', 'Podmínky: neživé (světlo, teplo, voda, vzduch, půda) a živé (ostatní organismy).'] },
    zvire: { t: 'Kam patří živočich?', d: 'Ryby, obojživelníci, plazi, ptáci, savci', gen: gZvire, pool: true, h: 'Šupiny a žábry – ryba. Holá vlhká kůže – obojživelník. Suchá šupinatá kůže – plaz. Peří – pták. Srst a kojení – savec. Pozor: slepýš je plaz, delfín savec.', rules: ['Ryby – žábry, šupiny, ploutve. Paryby – chrupavčitá kostra (žraloci). Kruhoústí – bez čelistí (mihule).', 'Obojživelníci – holá vlhká kůže, larvy ve vodě (žáby, mloci, čolci).', 'Plazi – suchá šupinatá kůže (ještěrky, slepýš, hadi, želvy, krokodýli).', 'Ptáci – peří a zobák (i tučňák a pštros, i když nelétají).', 'Savci – srst, kojení mláďat (i netopýr, delfín a velryba).'] },
    celed: { t: 'Do které čeledi patří?', d: 'Čeledi rostlin podle učebnice', gen: gCeled, pool: true, h: 'Kříž čtyř lístků – brukvovité. Motýlovitý květ a lusk – bobovité. Okolík – miříkovité. Čtyřhranná lodyha – hluchavkovité. Úbor – hvězdnicovité. Stéblo – lipnicovité.', rules: Object.entries(CEL_W).map(([c, w]) => `${c.charAt(0).toUpperCase() + c.slice(1)}: ${w}.`) },
    obrz: { t: 'Poznej z obrázku – živočichové', d: 'Ryba, pták, vejce, zobáky, nohy, srdce', gen: gObrZ, pool: true, img: [RYBA.draw(null, true), PTAK.draw(null, true)], h: 'Prohlédni si obrázek: tvar zobáku a nohy prozradí potravu, srdce počet oddílů, kůže skupinu živočicha.', rules: ['Ryba: hřbetní, ocasní a řitní ploutev (nepárové), prsní a břišní (párové), skřele, postranní čára.', 'Pták: zobák, křídlo, ocasní pera, běhák s prsty.', 'Vejce: skořápka, bílek, poutka, žloutek, zárodečný terčík, vzduchová komůrka.', 'Srdce: ryby 2 oddíly, obojživelníci 3, plazi 3 (neúplná přepážka), ptáci 4.'] },
    obrr: { t: 'Poznej z obrázku – rostliny', d: 'Květ, list, plody, jehličnany, květenství', gen: gObrR, pool: true, img: [KVETD.draw(null, true), ROSTL.draw(null, true)], h: 'Plody: pecka – peckovice, jádřinec – malvice, hodně semen – bobule. Jehličnany: šiška visí – smrk, stojí – jedle, po dvou – borovice, svazečky – modřín.', rules: ['Květ: kalich, koruna, tyčinky (prašník, nitka), pestík (blizna, čnělka, semeník), lůžko, stopka.', 'List: čepel, řapík, žilnatina. Mech: tobolka na štětu, lístky, lodyžka, příchytná vlákna.', 'Plody: bobule, peckovice, malvice, lusk, šešule, tobolka, nažka, obilka, oříšek.', 'Květenství: hrozen, klas, okolík, úbor, jehněda, hlávka, lata.'] }
  };
  const CHS = [
    { t: 'Strunatci a ryby', d: 'Struna hřbetní, kruhoústí, paryby, stavba a zástupci ryb', topics: ['strun', 'kruh', 'ryby', 'sladk', 'morsk'] },
    { t: 'Obojživelníci', d: 'Proměna, ocasatí a bezocasí', topics: ['obojz', 'ocas', 'bezoc'] },
    { t: 'Plazi', d: 'Stavba těla, želvy, krokodýli, ještěři a hadi', topics: ['plazi', 'zelvy', 'supin'] },
    { t: 'Ptáci', d: 'Stavba těla, chování, zobáky a nohy, zástupci', topics: ['ptaci', 'ptchov', 'ptzob', 'ptzast'] },
    { t: 'Výtrusné rostliny', d: 'Přechod na souš, mechy, plavuně, přesličky, kapradiny', topics: ['soush', 'kapr'] },
    { t: 'Části rostlinného těla', d: 'Kořen, stonek, list, květ, plody, rozmnožování', topics: ['stavba', 'koren', 'stonek', 'list', 'kvet', 'opyl', 'plody', 'rozm'] },
    { t: 'Semenné rostliny', d: 'Nahosemenné, les, stromy a keře, čeledi krytosemenných', topics: ['nahos', 'les', 'strom', 'dvou1', 'ruzov', 'bobmir', 'dvou2', 'jedno'] },
    { t: 'Rostliny a lidé', d: 'Užitkové a léčivé rostliny, ochrana přírody', topics: ['uzit', 'ochr'] },
    { t: 'Opakování a obrázky', d: 'Zařazování živočichů a rostlin, poznávání z obrázků', topics: ['zvire', 'celed', 'obrz', 'obrr'] },
    { t: 'Opakování ze 6. ročníku', d: 'Buňka, mikroorganismy, houby, bezobratlí, ekologie', topics: ['bunka', 'jednob', 'houby', 'bezob', 'clen', 'ekol'] }
  ];
  const KEYS = {
    strun: ['strunat', 'struna', 'obratlov', 'kopinat', 'pláštěn', 'sumk', 'páteř', 'obratl'], kruh: ['kruhoúst', 'mihul', 'paryb', 'žralok', 'rejnok', 'chrupav'],
    ryby: ['ryb', 'žábr', 'ploutv', 'skřel', 'postranní čár', 'plynový měchýř', 'jikr', 'mlíčí', 'tření', 'šupin'], sladk: ['kapr', 'štik', 'pstruh', 'úhoř', 'losos', 'sumec', 'candát', 'okoun', 'lín', 'amur', 'plotic', 'sladkovod', 'pásm'],
    morsk: ['mořsk', 'sleď', 'tresk', 'platýs', 'tuňák', 'rybník', 'rožmberk', 'krčín', 'výlov', 'hospodářský význam ryb'],
    obojz: ['obojživel', 'pulec', 'pulc', 'metamorf', 'proměn', 'snůšk'], ocas: ['ocasat', 'mlok', 'čol', 'axolotl', 'macarát'], bezoc: ['bezocas', 'žáb', 'skokan', 'ropuch', 'rosničk', 'kuňk', 'blatnic'],
    plazi: ['plaz', 'svlék', 'dinosaur'], zelvy: ['želv', 'krokod', 'aligát', 'gaviál', 'krunýř'], supin: ['šupinat', 'ještěr', 'slepýš', 'had', 'užov', 'zmij', 'chameleon', 'varan', 'krajt', 'hroznýš'],
    ptaci: ['pták', 'ptác', 'peří', 'pero', 'vejce', 'žloutek', 'křídl', 'vole'], ptchov: ['tažn', 'tah ptáků', 'stálí', 'hnízd', 'kroužkov', 'mláďat', 'zpěv', 'kukačk'], ptzob: ['zobák', 'nohy ptáků', 'noha', 'dravci', 'šplhav', 'brodiv', 'hrabav'], ptzast: ['pštros', 'tučňák', 'káně', 'sokol', 'sov', 'výr', 'ledňáček', 'čáp', 'datel', 'strakapoud', 'kos', 'přehled'],
    soush: ['mech', 'rašelin', 'ploník', 'játrov', 'přechod rostlin na souš'], kapr: ['kaprad', 'plavuň', 'přeslič', 'výtrus'],
    stavba: ['stavba rostlin', 'pletiv', 'fotosynt', 'orgán', 'chlorofyl'], koren: ['kořen'], stonek: ['stonek', 'stonk', 'lodyh', 'stvol', 'stébl', 'hlíz', 'oddenek', 'cibul', 'letokruh'], list: ['list', 'čepel', 'řapík', 'žilnat'],
    kvet: ['květ', 'kalich', 'korun', 'tyčin', 'pestík', 'blizn', 'semeník', 'květenstv', 'úbor', 'okolík'], opyl: ['opylen', 'oplozen', 'pyl', 'semen', 'klíčen', 'děloh'], plody: ['plod', 'bobul', 'peckov', 'malvic', 'lusk', 'šešul', 'tobolk', 'nažk', 'obilk', 'souplod'], rozm: ['rozmnožov', 'řízk', 'roubov', 'šlahoun'],
    nahos: ['nahosemen', 'jehličnan', 'smrk', 'jedl', 'borovic', 'modřín', 'tis', 'jalovec', 'šišk'], les: ['les', 'patra', 'monokult'], strom: ['strom', 'keř', 'dub', 'buk', 'lípa', 'bříz', 'javor', 'líska', 'jírovec', 'kaštan', 'olše', 'vrba'],
    dvou1: ['pryskyřník', 'mákovit', 'mák', 'brukvovit', 'brukev', 'řepk', 'blatouch', 'sasank'], ruzov: ['růžovit', 'jabloňovit', 'mandloňovit', 'jabloň', 'třešeň', 'jahodník', 'švestk', 'šípek'],
    bobmir: ['bobovit', 'miříkovit', 'hrách', 'jetel', 'fazol', 'mrkev', 'kopr', 'bolehlav', 'bolševník'], dvou2: ['hluchavkovit', 'lilkovit', 'hvězdnicovit', 'brutnákovit', 'máta', 'šalvěj', 'brambor', 'rajč', 'rulík', 'slunečnic', 'pampeliš', 'heřmánek', 'pomněn'],
    jedno: ['jednoděložn', 'lipnicovit', 'liliovit', 'amarylkovit', 'vstavačovit', 'orchid', 'obilí', 'obilnin', 'pšenic', 'kukuřic', 'tráv', 'tulipán', 'sněženk', 'bledul'],
    uzit: ['exotick', 'koření', 'léčiv', 'čaj', 'káva', 'kakao', 'skořic', 'pepř', 'rostliny a lidé'], ochr: ['ochran', 'národní park', 'chko', 'chráněn', 'herbář', 'klíč', 'invazn', 'krkonoš', 'šumav'],
    bunka: ['buňk', 'buněk', 'jádro', 'chloroplast', 'vakuol', 'mikroskop'], jednob: ['vir', 'bakteri', 'sinic', 'prvok', 'prvoc', 'měňavk', 'trepk', 'krásnoočk', 'řas'], houby: ['houb', 'hřib', 'muchomůrk', 'podhoubí', 'lišejník', 'plísn', 'kvasin'],
    bezob: ['bezobratl', 'žahavc', 'nezmar', 'medúz', 'ploštěn', 'tasemnic', 'hlíst', 'škrkavk', 'měkkýš', 'plž', 'mlž', 'hlemýžď', 'žížal', 'kroužkov'], clen: ['členov', 'hmyz', 'pavouk', 'klíště', 'korýš', 'rak', 'proměna dokonal', 'včel', 'brouk', 'motýl'], ekol: ['ekolog', 'ekosystém', 'potravní', 'producent', 'konzument', 'rozkladač', 'symbióz', 'parazit'],
    zvire: ['zařaď', 'skupin'], celed: ['čeleď', 'čeled'], obrz: ['obrázek'], obrr: ['obrázek']
  };

  function hero() {
    let b = '<defs><linearGradient id="prsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdeefd"/><stop offset="1" stop-color="#f1fbf4"/></linearGradient></defs><rect width="800" height="300" fill="url(#prsky)"/>';
    b += '<path d="M0 240Q220 190 420 226T800 210V300H0Z" fill="#8fcf7a"/><ellipse cx="560" cy="262" rx="190" ry="34" fill="#5fa8d3"/><ellipse cx="560" cy="256" rx="170" ry="24" fill="#7cc0e4"/>';
    b += '<path d="M700 236V96" stroke="#6d4c41" stroke-width="14"/><circle cx="700" cy="84" r="58" fill="#4caf50"/><circle cx="660" cy="110" r="36" fill="#66bb6a"/><circle cx="742" cy="108" r="38" fill="#43a047"/>';
    b += '<g transform="translate(682 40)"><ellipse cx="0" cy="12" rx="14" ry="9" fill="#c58b4f"/><circle cx="-11" cy="5" r="7" fill="#c58b4f"/><path d="M-18 4l-7 2 7 2z" fill="#f0b429"/><path d="M8 14l12 4" stroke="#6d4c30" stroke-width="4"/></g>';
    b += '<ellipse cx="500" cy="256" rx="34" ry="10" fill="#2e7d32"/><path d="M500 256L534 256" stroke="#7cc0e4" stroke-width="4"/><ellipse cx="500" cy="246" rx="15" ry="10" fill="#66bb6a"/><circle cx="493" cy="238" r="4.5" fill="#81c784" stroke="#2e7d32"/><circle cx="507" cy="238" r="4.5" fill="#81c784" stroke="#2e7d32"/><circle cx="493" cy="238" r="1.8" fill="#111"/><circle cx="507" cy="238" r="1.8" fill="#111"/>';
    b += '<g transform="translate(612 226) rotate(-28)"><path d="M28 0L44 -12L40 0L44 12Z" fill="#c99a3e"/><path d="M-20 0C-10 -14 20 -14 30 0C20 14 -10 14 -20 0Z" fill="#e0b860"/><circle cx="-12" cy="-2" r="2" fill="#111"/></g><path d="M596 246q10-14 22-6" stroke="#fff" stroke-width="2" fill="none"/>';
    for (const [x, y, c] of [[330, 236, '#f48fb1'], [372, 226, '#fff176'], [410, 238, '#ce93d8'], [300, 250, '#fff']]) { b += `<path d="M${x} ${y + 30}V${y}" stroke="#558b2f" stroke-width="3"/>`; for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; b += `<circle cx="${(x + 7 * Math.cos(a)).toFixed(1)}" cy="${(y + 7 * Math.sin(a)).toFixed(1)}" r="5" fill="${c}"/>`; } b += `<circle cx="${x}" cy="${y}" r="4" fill="#f9a825"/>`; }
    b += '<svg x="92" y="104" width="170" height="170" viewBox="0 0 120 120">' + mascotInner('happy') + '</svg>';
    return `<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Maskot u rybníka">${b}</svg>`;
  }
  /* tahák: přehled skupin obratlovců */
  function sheetTop() {
    const R = [['kruhoústí', 'chrupavka, bez čelistí', 'žábry', '–', 'proměnlivá', 'jikry ve vodě'], ['paryby', 'chrupavka', 'žábry bez skřelí', '2', 'proměnlivá', 'vnitřní oplození'], ['ryby', 'kost', 'žábry', '2', 'proměnlivá', 'jikry ve vodě'], ['obojživelníci', 'kost', 'plíce a kůže, larvy žábry', '3', 'proměnlivá', 'vajíčka ve vodě, proměna'], ['plazi', 'kost', 'plíce', '3 (krokodýl 4)', 'proměnlivá', 'vejce s kožovitou skořápkou na souši'], ['ptáci', 'kost (duté kosti)', 'plíce a vzdušné vaky', '4', 'stálá 40–42 °C', 'vejce s vápenitou skořápkou']];
    return `<section class="card"><h3>Obratlovci v přehledu</h3><div class="scroll"><table class="tbl prtab"><thead><tr><th>Skupina</th><th>Kostra</th><th>Dýchání</th><th>Oddíly srdce</th><th>Teplota těla</th><th>Rozmnožování</th></tr></thead><tbody>${R.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  }

  return build({
    id: 'pr', A: 'pr', TOP, CHS, KEYS, whyNot, hero, elim: true, retrySame: true, sheetTop, homeTop: p => (typeof Pz !== 'undefined' ? Pz.cardHTML(p) : ''), chapExtra: (c, p) => (typeof Pz !== 'undefined' && c.topics.includes('ptaci') ? Pz.topicHTML(p) : ''),
    tabs: ['phome', 'ptest', 'psheet'],
    badge: () => '<span class="mbadge prb" aria-hidden="true">P</span>',
    all: () => [].concat(STRUN, KRUH, RYBY, SLADK, MORSK, OBOJZ, OCAS, BEZOC, PLAZI, ZELVY, SUPIN, PTACI, PTCHOV, PTZOB, PTZAST, SOUSH, KAPR, STAVBA, KOREN, STONEK, LIST, KVET, OPYL, PLODY, ROZM, NAHOS, LES, STROM, DVOU1, RUZOV, BOBMIR, DVOU2, JEDNO, UZIT, OCHR, BUNKA, JEDNOB, HOUBY, BEZOB, CLEN, EKOL),
    gen: { gZvire, gCeled, gObrZ, gObrR },
    info: { sub: '7. ročník · obratlovci a rostliny', intro: 'témat podle učebnice Ekologický přírodopis 7', def: 'Ryby, žáby, ptáci, květ, plody…' },
    txt: { sign: '7. ročník', heroH: 'Přírodopis', heroP: 'Obratlovci a rostliny podle učebnice Ekologický přírodopis 7 – s obrázky, vysvětlením u každé otázky a opakováním ze 6. ročníku.', now: 'Teď ve škole: ', whereH: 'Kde teď v přírodopise jste?', whereP: 'Napiš, co právě berete (třeba „ryby“, „obojživelníci“, „květ“, „plody“), a aplikace to nabídne k procvičení.', ph: 'např. stavba těla ptáků', empty: 'Napiš, co právě berete.', found: 'Berete tohle? Klepni na téma:', testAll: 'Test z přírodopisu', testH: 'Test z přírodopisu', sheetH: 'Výpisky z přírodopisu', sheetTab: 'Výpisky', sheetP: 'Všechno učivo na jednom místě – přehled obratlovců a výpisky s obrázky ke každému tématu.', how: 'Učivo', hintH: 'Nápověda', fotoBtn: 'Vyfotit stránku nebo úlohu – poznám téma' }
  });
})();
