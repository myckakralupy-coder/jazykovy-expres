/* Jazykový expres – Čeština pro 7. ročník ZŠ
   Podle učebnice a pracovních sešitů Český jazyk 7 (Nová škola): tvarosloví, pravopis, skladba.
   U každé otázky je vysvětlení, proč se to tak píše. Vše funguje offline. */
'use strict';
const CZ_ALL = (() => {
  const P = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const MI = '–';

  /* ===================== banky otázek ===================== */
  /* řádek: otázka | možnosti oddělené / | správně | proč   (___ = místo k doplnění, [slovo] = zvýraznit) */
  function bank(topic, task, text) {
    return text.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [q, opts, a, w] = l.split('|').map(x => x.trim());
      return { t: topic, task, q, o: opts.split('/').map(x => x.trim()), a, w };
    });
  }
  /* řádek s pevnými možnostmi: otázka | správně | proč */
  function fixed(topic, task, opts, text) {
    return text.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [q, a, w] = l.split('|').map(x => x.trim());
      return { t: topic, task, q, o: opts, a, w };
    });
  }

  const PADY_O = ['1. pád', '2. pád', '3. pád', '4. pád', '5. pád', '6. pád', '7. pád'];
  const PADY = fixed('pady', 'Urči pád zvýrazněného slova.', PADY_O, `
Kreslím [psa]. | 4. pád | Kreslím koho, co? psa → 4. pád.
Bez [bratra] nepůjdu. | 2. pád | Bez koho, čeho? bez bratra → 2. pád. Předložka bez se pojí vždy s 2. pádem.
Dal dárek [mamince]. | 3. pád | Dal dárek komu, čemu? mamince → 3. pád.
Bydlíme v [domě] u lesa. | 6. pád | V kom, v čem? v domě → 6. pád (ptáme se o kom, o čem / v kom, v čem).
Do školy jezdím [vlakem]. | 7. pád | Jezdím kým, čím? vlakem → 7. pád.
[Petře], pojď sem! | 5. pád | Petra oslovujeme → 5. pád.
[Kočka] spí na gauči. | 1. pád | Kdo, co spí? kočka → 1. pád.
Mluvili jsme o [prázdninách]. | 6. pád | O kom, o čem? o prázdninách → 6. pád.
Šli jsme k [babičce]. | 3. pád | Ke komu, k čemu? k babičce → 3. pád.
Vidím vysoké [stromy]. | 4. pád | Vidím koho, co? stromy → 4. pád.
Píšu [perem]. | 7. pád | Píšu kým, čím? perem → 7. pád.
Je to dárek od [tety]. | 2. pád | Od koho, čeho? od tety → 2. pád.
Myslím na [kamaráda]. | 4. pád | Myslím na koho, na co? na kamaráda → 4. pád.
Kniha leží za [stolem]. | 7. pád | Za kým, za čím? za stolem → 7. pád.
Přijdu po [obědě]. | 6. pád | Po kom, po čem? po obědě → 6. pád.
Bez [čepice] je venku zima. | 2. pád | Bez koho, čeho? bez čepice → 2. pád.
[Mami], kde je můj sešit? | 5. pád | Maminku oslovujeme → 5. pád.
Půjčil jsem knihu [kamarádovi]. | 3. pád | Půjčil jsem komu, čemu? kamarádovi → 3. pád.
Na [stole] stojí váza. | 6. pád | Na kom, na čem? na stole → 6. pád.
Šel do obchodu s [maminkou]. | 7. pád | S kým, s čím? s maminkou → 7. pád.
Vrátil se ze [školy]. | 2. pád | Z koho, z čeho? ze školy → 2. pád.
[Slunce] svítí. | 1. pád | Kdo, co svítí? slunce → 1. pád.
Napsal dopis [dědovi]. | 3. pád | Napsal komu, čemu? dědovi → 3. pád.
Před [domem] parkuje auto. | 7. pád | Před kým, před čím? před domem → 7. pád.
Koupil jsem [rohlík]. | 4. pád | Koupil jsem koho, co? rohlík → 4. pád.
U [řeky] rostou vrby. | 2. pád | U koho, u čeho? u řeky → 2. pád.
Díval se z [okna]. | 2. pád | Z koho, z čeho? z okna → 2. pád.
Proti [větru] se jde těžko. | 3. pád | Proti komu, proti čemu? proti větru → 3. pád.
Kvůli [dešti] jsme zůstali doma. | 3. pád | Kvůli komu, kvůli čemu? kvůli dešti → 3. pád.
Jdu kolem [rybníka]. | 2. pád | Kolem koho, čeho? kolem rybníka → 2. pád.
[Pane učiteli], mám dotaz. | 5. pád | Učitele oslovujeme → 5. pád.
Psal o [psovi]. | 6. pád | O kom, o čem? o psovi → 6. pád.
Hraju si se [sestrou]. | 7. pád | S kým, s čím? se sestrou → 7. pád.
[Děti] běží ven. | 1. pád | Kdo, co běží? děti → 1. pád.
Těším se na [výlet]. | 4. pád | Těším se na koho, na co? na výlet → 4. pád.
Ke [škole] vede cesta. | 3. pád | Ke komu, k čemu? ke škole → 3. pád.`);

  const TELO = bank('telo', 'Vyber správný tvar.', `
Tleskal oběma ___. | rukama/rukami | rukama | Ruce jako část těla mají v 7. pádě množného čísla koncovku -ma: rukama.
Stůl s kovovými ___. | nohama/nohami | nohami | Noha stolu není část těla, proto 7. pád nohami (jako ženami).
Běžel svýma dlouhýma ___. | nohama/nohami | nohama | Nohy jako část těla: 7. pád nohama.
Klečel s odřenými ___. | koleny/kolenama/kolenami | koleny | Kolena a ramena mají v 7. pádě koncovku -y: koleny, rameny.
Pokrčil ___. | rameny/ramenama/ramenami | rameny | Ramena mají v 7. pádě tvar rameny.
Díval se modrýma ___. | očima/očimi/očami | očima | Oči jako část těla: 7. pád očima.
Mezi ___ držel míč. | koleny/kolenama | koleny | Mezi kým, čím? koleny – 7. pád od kolena je koleny.
Viděl jsem to na vlastní ___. | oči/očima | oči | Na vlastní co? oči – tady je 4. pád, ne 7. pád.
Mával na nás ___. | rukama/rukami | rukama | Ruce jako část těla: 7. pád rukama.
Židle s dřevěnými ___. | nohama/nohami | nohami | Nohy židle nejsou část těla, proto nohami.
Zajíc s dlouhýma ___. | ušima/ušimi | ušima | Uši jako část těla: 7. pád ušima.
Usmívala se ___ očima. | modrýma/modrými | modrýma | Přídavné jméno u slov oči, uši, ruce, nohy má v 7. pádě taky -ma: modrýma očima.
Chodil po trávě ___ nohama. | bosýma/bosými | bosýma | U nohou (část těla) má přídavné jméno v 7. pádě koncovku -ma: bosýma nohama.
Seděl s ___ koleny. | pokrčenýma/pokrčenými | pokrčenými | Kolena koncovku -ma nemají, proto ani přídavné jméno: s pokrčenými koleny.
Nesl batoh na ___. | zádech/zádama | zádech | Záda mají v 6. pádě tvar zádech. Tvar zádama je nespisovný.
Bez ___ bychom neviděli. | očí/očích | očí | Bez koho, čeho? bez očí – 2. pád.
Mluvil s rukama v ___. | kapsách/kapsama | kapsách | Kapsy nejsou část těla: 6. pád v kapsách. Koncovka -ma patří jen rukám, nohám, očím a uším.
Poslouchal napjatýma ___. | ušima/ušimi | ušima | Uši: 7. pád ušima a přídavné jméno taky -ma (napjatýma).
Psal levou ___. | rukou/rukama | rukou | Psal čím? levou rukou – jedna ruka, 7. pád jednotného čísla.
Stál před ní se ___ rukama. | sepjatýma/sepjatými | sepjatýma | Ruce jako část těla: přídavné jméno má v 7. pádě -ma (sepjatýma).
Skříň se čtyřmi ___. | nohama/nohami | nohami | Nohy skříně nejsou část těla, proto nohami.`);

  const ME = bank('me', 'Doplň mě, nebo mně.', `
Dej to ___. | mě/mně | mně | Dej to komu? mně – 3. pád. Mně píšeme ve 3. a 6. pádě.
Vidíš ___? | mě/mně | mě | Vidíš koho? mě – 4. pád. Dá se říct i „mne“, proto mě.
Bez ___ nikam nechoď. | mě/mně | mě | Bez koho? mě – 2. pád (jde říct „bez mne“, tedy mě).
Mluvili o ___. | mě/mně | mně | O kom? o mně – 6. pád.
Pomoz ___ s úkolem. | mě/mně | mně | Pomoz komu? mně – 3. pád.
Myslíš na ___? | mě/mně | mě | Na koho? na mě – 4. pád (na mne).
Pojď ke ___. | mě/mně | mně | Ke komu? ke mně – 3. pád.
Kromě ___ tam nikdo nebyl. | mě/mně | mě | Kromě koho? mě – 2. pád (kromě mne).
Je ___ zima. | mě/mně | mně | Komu je zima? mně – 3. pád.
Řekni ___ pravdu. | mě/mně | mně | Řekni komu? mně – 3. pád.
Pozvali ___ na oslavu. | mě/mně | mě | Pozvali koho? mě – 4. pád (pozvali mne).
Ptal se ___ na cestu. | mě/mně | mě | Ptal se koho? mě – 2. pád (ptal se mne).
Při ___ seděl kamarád. | mě/mně | mně | Při kom? při mně – 6. pád.
Na ___ se nezlob. | mě/mně | mě | Na koho? na mě – 4. pád (na mne).
Napiš ___ dopis. | mě/mně | mně | Napiš komu? mně – 3. pád.
Bolí ___ hlava. | mě/mně | mě | Koho bolí hlava? mě – 4. pád (bolí mne).
Líbí se ___ to. | mě/mně | mně | Komu se to líbí? mně – 3. pád.
Počkej na ___. | mě/mně | mě | Na koho? na mě – 4. pád (na mne).
Kvůli ___ jste přišli pozdě. | mě/mně | mně | Kvůli komu? mně – 3. pád.
Proti ___ hrál bratr. | mě/mně | mně | Proti komu? mně – 3. pád.
U ___ doma je vždycky veselo. | mě/mně | mě | U koho? u mě – 2. pád (u mne).
Nech ___ být. | mě/mně | mě | Nech koho? mě – 4. pád (nech mne).
To patří ___. | mě/mně | mně | Patří komu? mně – 3. pád.
Zdá se ___, že prší. | mě/mně | mně | Komu se zdá? mně – 3. pád.
Zapo___l jsem úkol. | mě/mně | mně | Zapomněl je od slova zapomenout. Ve slovech od zapomenout, vzpomenout, připomenout píšeme mně.
Na nám___stí stojí kašna. | mě/mně | mě | Náměstí – ve slovech píšeme mě (město, náměstí). Mně jen ve slovech od zapomenout, vzpomenout, připomenout.
Vzpo___la si na to. | mě/mně | mně | Vzpomněla je od vzpomenout, proto mně.
Bydlíme ve ___stě. | mě/mně | mě | Město → mě.
Polštář je ___kký. | mě/mně | mě | Měkký → mě.
Připo___l mi to. | mě/mně | mně | Připomněl je od připomenout, proto mně.
Hodně toho u___l. | mě/mně | mě | Uměl je od umět, proto mě.
Nerozu___la jsem tomu. | mě/mně | mě | Rozuměla je od rozumět, proto mě.`);

  const CAPS = bank('caps', 'Vyber správný zápis.', `
Hrad nad Vltavou: | Pražský hrad/pražský Hrad/Pražský Hrad | Pražský hrad | Názvy budov a staveb mají velké jen první slovo: Pražský hrad, Národní divadlo.
Divadlo v Praze: | Národní divadlo/národní divadlo/Národní Divadlo | Národní divadlo | Názvy budov a institucí mají velké jen první slovo: Národní divadlo.
Náš stát: | Česká republika/Česká Republika/česká republika | Česká republika | V názvu státu je velké první slovo (a vlastní jména): Česká republika.
Stát v Americe: | Spojené státy americké/Spojené Státy Americké/spojené státy americké | Spojené státy americké | V názvu státu je velké jen první slovo: Spojené státy americké.
Město na Labi: | Ústí nad Labem/Ústí Nad Labem/ústí nad Labem | Ústí nad Labem | Víceslovné názvy měst: všechna slova velká kromě předložek a spojek.
Město na Vysočině: | Nové Město na Moravě/Nové město na Moravě/Nové Město Na Moravě | Nové Město na Moravě | Víceslovné názvy měst: všechna slova velká kromě předložek a spojek.
Lázeňské město: | Karlovy Vary/Karlovy vary/karlovy Vary | Karlovy Vary | Víceslovné názvy měst: velká jsou všechna slova kromě předložek a spojek.
Ulice v Praze: | ulice Na Příkopě/Ulice na příkopě/ulice na Příkopě | ulice Na Příkopě | Slovo ulice je obecné, píšeme ho malým. Vlastní název ulice začíná velkým písmenem – i když je to předložka: Na Příkopě.
Náměstí: | náměstí Míru/Náměstí míru/náměstí míru | náměstí Míru | Slovo náměstí je obecné (malé), vlastní název Míru velký.
Náměstí v Praze: | Václavské náměstí/Václavské Náměstí/václavské náměstí | Václavské náměstí | Když název ulice nebo náměstí začíná přídavným jménem, je velké jen první slovo.
Svátky v prosinci: | Vánoce/vánoce | Vánoce | Názvy svátků píšeme velkým písmenem: Vánoce, Velikonoce.
24. prosinec: | Štědrý den/štědrý den/Štědrý Den | Štědrý den | U svátku je velké první slovo: Štědrý den.
Jarní svátky: | Velikonoce/velikonoce | Velikonoce | Názvy svátků velkým písmenem.
Můj soused je ___. | Čech/čech | Čech | Jména obyvatel států a měst (Čech, Pražan) píšeme velkým písmenem.
Mluví ___ jazykem. | českým/Českým | českým | Přídavná jména od názvů zemí a měst (český, pražský) píšeme malým písmenem.
Babička bydlí v Praze, je to ___. | Pražanka/pražanka | Pražanka | Obyvatele měst píšeme velkým písmenem: Pražanka.
Koupili jsme ___ šunku. | pražskou/Pražskou | pražskou | Přídavné jméno od názvu města píšeme malým: pražská šunka.
Pohoří na severu Čech: | Krkonoše/krkonoše | Krkonoše | Názvy pohoří a hor píšeme velkým písmenem: Krkonoše, Sněžka.
Řeka v Praze: | řeka Vltava/Řeka Vltava/řeka vltava | řeka Vltava | Slovo řeka je obecné (malé), název řeky velký: řeka Vltava.
Most v Praze: | Karlův most/karlův most/Karlův Most | Karlův most | Velké je první slovo názvu. Karlův je od jména Karel, takže i proto velké.
To je ___ batoh. (patří Petrovi) | Petrův/petrův | Petrův | Přivlastňovací přídavná jména od vlastních jmen (Petrův, Janin) píšeme velkým písmenem.
Kniha od Saint-Exupéryho: | Malý princ/Malý Princ/malý princ | Malý princ | V názvu knihy nebo filmu je velké jen první slovo.
Kniha Aloise Jiráska: | Staré pověsti české/Staré Pověsti České/staré pověsti české | Staré pověsti české | V názvu díla je velké jen první slovo.
Země obíhá kolem ___. | Slunce/slunce | Slunce | Slunce, Země a Měsíc jako vesmírná tělesa píšeme velkým písmenem.
Na zahradě jsme kopali v ___. | zemi/Zemi | zemi | Země jako planeta velkým, ale země jako půda malým.
Narodil jsem se v ___. | květnu/Květnu | květnu | Názvy měsíců a dnů v týdnu píšeme malým písmenem.
Sejdeme se v ___. | pondělí/Pondělí | pondělí | Dny v týdnu píšeme malým písmenem.
Muzeum v Praze: | Národní muzeum/národní muzeum/Národní Muzeum | Národní muzeum | V názvu instituce je velké první slovo.
Televize: | Česká televize/česká televize/Česká Televize | Česká televize | V názvu instituce je velké první slovo.
Náš pes se jmenuje ___. | Alík/alík | Alík | Jména zvířat píšeme velkým písmenem.
Lyžovat jsme jeli na ___. | Šumavu/šumavu | Šumavu | Názvy krajin a pohoří píšeme velkým písmenem: Šumava.
Na prázdniny jedeme do ___. | Itálie/itálie | Itálie | Názvy států píšeme velkým písmenem.
Rád jím ___ těstoviny. | italské/Italské | italské | Přídavná jména od názvů zemí píšeme malým: italské.
Hrad u Berouna: | hrad Karlštejn/Hrad Karlštejn/hrad karlštejn | hrad Karlštejn | Obecné slovo (hrad, zámek) malým, vlastní jméno velkým.`);

  const SZ = bank('sz', 'Doplň s, z, nebo vz.', `
Saně ___jely z kopce. | s/z/vz | s | Předpona s- znamená pohyb shora dolů: sjet, slézt.
Zuzka ___červenala studem. | s/z/vz | z | Předpona z- znamená změnu stavu: zčervenat = stát se červeným.
Orel ___létl k obloze. | s/z/vz | vz | Předpona vz- znamená pohyb vzhůru: vzlétnout, vztyčit.
Děti ___bíraly kaštany do košíku. | s/z/vz | s | Předpona s- znamená dohromady: sbírat, svázat.
Voda v louži ___mrzla. | s/z/vz | z | Změna stavu: zmrznout → z-.
Skauti ___tyčili vlajku. | s/z/vz | vz | Vzhůru, nahoru: vztyčit → vz-.
Učitel ___mazal tabuli. | s/z/vz | s | Z povrchu pryč: smazat → s-.
Jablko ___padlo ze stromu. | s/z/vz | s | Shora dolů: spadnout → s-.
Plamen ___planul. | s/z/vz | vz | Vzhůru: vzplanout → vz-.
Známky se mu ___lepšily. | s/z/vz | z | Změna stavu: zlepšit → z-.
Kamarádi se ___ešli na hřišti. | s/z/vz | s | Dohromady: sejít se → s-.
Mléko ___kyslo. | s/z/vz | z | Změna stavu: zkysnout → z-.
Babička ___nesla talíře ze stolu. | s/z/vz | s | Z povrchu (ze stolu) dolů: snést → s-.
Listy na podzim ___hnědly. | s/z/vz | z | Změna stavu: zhnědnout → z-.
Dědeček ___hlédl k nebi. | s/z/vz | vz | Vzhůru: vzhlédnout → vz-.
Táta ___hasl světlo. | s/z/vz | z | Změna stavu (světlo přestalo svítit): zhasnout → z-.
Lyžař ___jel prudký svah. | s/z/vz | s | Shora dolů: sjet → s-.
Dívky ___vázaly květiny do kytice. | s/z/vz | s | Dohromady: svázat → s-.
Ceny ___rostly. | s/z/vz | vz | Nahoru: vzrůst → vz-.
Kluk ___hodil vázu ze stolu. | s/z/vz | s | Z povrchu dolů: shodit → s-.
Obloha ___tmavla. | s/z/vz | z | Změna stavu: ztmavnout → z-.
Šla jsem do kina ___e sestrou. | s/z | s | S kým? se sestrou – předložka s se pojí se 7. pádem (spolu s někým).
Vrátil se ___e školy. | s/z | z | Odkud? ze školy – předložka z se pojí s 2. pádem (ven, pryč odněkud).
Mluvil jsem ___ učitelem. | s/z | s | S kým? s učitelem – 7. pád → s.
Vyšel ___ domu. | s/z | z | Odkud? z domu – 2. pád → z.
Rád jím chléb ___ máslem. | s/z | s | S čím? s máslem – 7. pád → s.
Půjčila si knihu ___ knihovny. | s/z | z | Odkud? z knihovny – 2. pád → z.
Jdu ___ tátou na ryby. | s/z | s | S kým? s tátou → s.
Napil se ___ hrnku. | s/z | z | Z čeho? z hrnku – 2. pád → z.
Upekla dort ___ jahodami. | s/z | s | S čím? s jahodami → s.
Přijel ___ Brna. | s/z | z | Odkud? z Brna → z.
Hrál si ___e psem. | s/z | s | S kým? se psem → s.
Vystoupil ___ autobusu. | s/z | z | Odkud? z autobusu → z.`);

  const SHODA = bank('shoda', 'Doplň i, y, nebo a v příčestí.', `
Psi štěkal___. | i/y/a | i | Podmět psi je rodu mužského životného (ti psi) → -i: psi štěkali.
Stromy kvetl___. | i/y/a | y | Stromy jsou rodu mužského neživotného (ty stromy) → -y: stromy kvetly.
Kočky spal___. | i/y/a | y | Kočky jsou rodu ženského (ty kočky) → -y.
Kuřata pípal___. | i/y/a | a | Kuřata jsou rodu středního (ta kuřata) → -a.
Děti si hrál___. | i/y/a | y | Děti jsou v množném čísle rodu ženského (ty děti) → -y: děti si hrály.
Chlapci a dívky běžel___ ke škole. | i/y/a | i | Je-li mezi podměty rod mužský životný (chlapci), píšeme -i.
Stoly a židle stál___ v kuchyni. | i/y/a | y | Mužský neživotný (stoly) a ženský (židle) → -y.
Rodiče odjel___ na dovolenou. | i/y/a | i | Rodiče jsou rodu mužského životného (ti rodiče) → -i.
Ptáci odlétl___ na jih. | i/y/a | i | Ptáci – rod mužský životný → -i.
Vlaky jezdil___ načas. | i/y/a | y | Vlaky – rod mužský neživotný → -y.
Auta stál___ v garáži. | i/y/a | a | Auta – rod střední → -a.
Holky zpíval___. | i/y/a | y | Holky – rod ženský → -y.
Muži pracoval___ na poli. | i/y/a | i | Muži – rod mužský životný → -i.
Hory se tyčil___ k nebi. | i/y/a | y | Hory – rod ženský → -y.
Koně se pásl___ na louce. | i/y/a | i | Koně – rod mužský životný (ti koně) → -i.
Housata se koupal___. | i/y/a | a | Housata – rod střední → -a.
Kamarádi mi pomáhal___. | i/y/a | i | Kamarádi – rod mužský životný → -i.
Lidé čekal___ na autobus. | i/y/a | i | Lidé – rod mužský životný (ti lidé) → -i.
Ryby plaval___ v rybníku. | i/y/a | y | Ryby – rod ženský → -y.
Okna byl___ otevřená. | i/y/a | a | Okna – rod střední → -a.
Hrady stál___ na kopcích. | i/y/a | y | Hrady – rod mužský neživotný → -y.
Učitelky přišl___ včas. | i/y/a | y | Učitelky – rod ženský → -y.
Hasiči hasil___ požár. | i/y/a | i | Hasiči – rod mužský životný → -i.
Lvi řval___. | i/y/a | i | Lvi – rod mužský životný → -i.
Kola se točil___. | i/y/a | a | Kola – rod střední → -a.
Telefony zvonil___. | i/y/a | y | Telefony – rod mužský neživotný → -y.
Sestra a bratr se smál___. | i/y/a | i | Mezi podměty je rod mužský životný (bratr) → -i.
Maminka a babička vařil___. | i/y/a | y | Oba podměty jsou rodu ženského → -y.
Jablka spadl___ ze stromu. | i/y/a | a | Jablka – rod střední → -a.
Žáci psal___ test. | i/y/a | i | Žáci – rod mužský životný → -i.
Myši utekl___. | i/y/a | y | Myši – rod ženský → -y.
Zvířata utíkal___. | i/y/a | a | Zvířata – rod střední → -a.`);

  const DRUHY_O = ['podstatné jméno', 'přídavné jméno', 'zájmeno', 'číslovka', 'sloveso', 'příslovce', 'předložka', 'spojka', 'částice', 'citoslovce'];
  const DRUHY = fixed('druhy', 'Urči slovní druh zvýrazněného slova.', DRUHY_O, `
[Pes] štěkal na pošťáka. | podstatné jméno | Pes je název živočicha (kdo, co?) → podstatné jméno.
Máme [modré] auto. | přídavné jméno | Jaké auto? modré → přídavné jméno.
[Ona] přišla pozdě. | zájmeno | Ona zastupuje podstatné jméno → zájmeno (osobní).
Mám [tři] sestry. | číslovka | Kolik? tři → číslovka.
Děti [běží] na hřiště. | sloveso | Co dělají? běží → sloveso.
Přišel [včera]. | příslovce | Kdy? včera – vyjadřuje okolnost děje → příslovce.
Kniha leží [na] stole. | předložka | Na stojí před podstatným jménem a vyjadřuje vztah → předložka.
Pršelo, [ale] šli jsme ven. | spojka | Ale spojuje dvě věty → spojka.
[Kéž] by už byly prázdniny! | částice | Kéž uvozuje přací větu → částice.
[Haf], ozval se pes. | citoslovce | Haf napodobuje zvuk → citoslovce.
Běžel [rychle]. | příslovce | Jak běžel? rychle → příslovce.
To je [můj] sešit. | zájmeno | Můj vyjadřuje, komu sešit patří → zájmeno přivlastňovací.
Přečetl jsem [první] kapitolu. | číslovka | Kolikátou? první → číslovka řadová.
Na [zahradě] kvetou tulipány. | podstatné jméno | Zahrada je název místa → podstatné jméno.
Šli jsme [do] kina. | předložka | Do stojí před podstatným jménem → předložka.
Jablko je [sladké]. | přídavné jméno | Jaké je jablko? sladké → přídavné jméno.
[Au], to bolí! | citoslovce | Au vyjadřuje bolest → citoslovce.
Chceš čaj, [nebo] kakao? | spojka | Nebo spojuje dvě slova → spojka.
Zítra [budeme] psát test. | sloveso | Budeme psát je tvar slovesa (budoucí čas) → sloveso.
Vrátil se [domů]. | příslovce | Kam? domů → příslovce.
[Kdo] to udělal? | zájmeno | Kdo je tázací zájmeno.
Koupil [pět] rohlíků. | číslovka | Kolik? pět → číslovka.
[Radost] z výhry byla velká. | podstatné jméno | Radost je název pocitu → podstatné jméno (abstraktní).
Venku bylo [chladno]. | příslovce | Jak bylo? chladno → příslovce.
Psal [dopis] babičce. | podstatné jméno | Co psal? dopis → podstatné jméno.
Vyšel [ze] školy. | předložka | Ze je předložka (z, ze).
[Ach], to je škoda. | citoslovce | Ach vyjadřuje pocit → citoslovce.
Nešel ven, [protože] pršelo. | spojka | Protože spojuje věty (uvádí důvod) → spojka.
Ten film byl [hezký]. | přídavné jméno | Jaký byl film? hezký → přídavné jméno.
[Ať] už je konec! | částice | Ať uvozuje přání → částice.`);

  const VETY_O = ['oznamovací', 'tázací', 'rozkazovací', 'přací', 'zvolací'];
  const VETY = fixed('vety', 'Jaká je to věta podle postoje mluvčího?', VETY_O, `
Venku prší. | oznamovací | Věta něco sděluje (oznamuje) a končí tečkou → oznamovací.
Kdy přijdeš? | tázací | Ptáme se, věta končí otazníkem → tázací.
Zavři okno! | rozkazovací | Někoho vyzýváme, aby něco udělal → rozkazovací.
Kéž by už bylo léto! | přací | Věta vyjadřuje přání (kéž, ať, aby, kdyby tak) → přací.
To je ale krásný den! | zvolací | Věta vyjadřuje silný pocit, údiv → zvolací.
Půjdeš s námi? | tázací | Otázka → tázací.
Ať se ti daří! | přací | Přání → přací.
Podej mi tu knihu, prosím. | rozkazovací | Žádost, výzva → rozkazovací.
Zítra pojedeme na výlet. | oznamovací | Sdělení → oznamovací.
Jak je to krásné! | zvolací | Silný pocit → zvolací.
Kdyby tak přestalo pršet! | přací | Přání (kdyby tak) → přací.
Proč pláčeš? | tázací | Otázka → tázací.
Nechoď tam! | rozkazovací | Zákaz je taky výzva → rozkazovací.
Babička peče buchty. | oznamovací | Sdělení → oznamovací.
To je ale překvapení! | zvolací | Údiv → zvolací.
Aby ses brzy uzdravil! | přací | Přání → přací.
Ukliď si pokoj! | rozkazovací | Výzva → rozkazovací.
Kolik je hodin? | tázací | Otázka → tázací.
Ty ale umíš krásně zpívat! | zvolací | Obdiv, silný pocit → zvolací.
Moje sestra chodí do první třídy. | oznamovací | Sdělení → oznamovací.`);

  const PODM = bank('podm', 'Vyber spisovný tvar.', `
Šli ___ do kina, kdyby nepršelo. (my) | bychom/bysme/by jsme | bychom | 1. osoba množného čísla: bychom. Tvary bysme a by jsme jsou nespisovné.
Udělali ___ to pro mě? (vy) | byste/by jste/bysťe | byste | 2. osoba množného čísla: byste.
Rád ___ si koupil kolo. (já) | bych/by jsem | bych | 1. osoba jednotného čísla: bych, ne by jsem.
Přišel ___ zítra? (ty) | bys/by jsi | bys | 2. osoba jednotného čísla: bys, ne by jsi.
Pomohli ___ nám rodiče? | by/bysme | by | 3. osoba (oni): by.
Kdy ___ měli čas? (vy) | byste/bysme | byste | 2. osoba množného čísla: byste.
Mohli ___ jít ven? (my) | bychom/bysme | bychom | 1. osoba množného čísla: bychom.
Zavolala ___ mi? (ty) | bys/by si | bys | 2. osoba jednotného čísla: bys.
Jeli ___ k moři. (my) | bychom/by jsme | bychom | 1. osoba množného čísla: bychom.
Vy ___ to zvládli. | byste/by ste | byste | 2. osoba množného čísla: byste.
Kdybychom měli čas, přišli ___. | bychom/bysme | bychom | My: bychom.
Koupil ___ si zmrzlinu? (on) | by/bys | by | 3. osoba jednotného čísla (on): by.`);

  const CLEN = bank('clen', 'Najdi větný člen.', `
Podmět ve větě: <i>Malý pes štěkal na kočku.</i> | pes/Malý/štěkal/kočku | pes | Kdo, co štěkal? pes → podmět. Malý je přívlastek.
Přísudek ve větě: <i>Malý pes štěkal na kočku.</i> | štěkal/pes/kočku/Malý | štěkal | Co dělal pes? štěkal → přísudek.
Podmět ve větě: <i>Ve škole zazvonil zvonek.</i> | zvonek/škole/zazvonil | zvonek | Kdo, co zazvonilo? zvonek → podmět.
Přísudek ve větě: <i>Ve škole zazvonil zvonek.</i> | zazvonil/zvonek/škole | zazvonil | Co udělal zvonek? zazvonil → přísudek.
Podmět ve větě: <i>Na stromě sedí pestrobarevný ptáček.</i> | ptáček/stromě/sedí/pestrobarevný | ptáček | Kdo, co sedí? ptáček → podmět.
Přísudek ve větě: <i>Moje sestra je lékařka.</i> | je lékařka/sestra/je/lékařka | je lékařka | Přísudek jmenný se sponou: sponové sloveso je + jméno lékařka.
Podmět ve větě: <i>Včera pršelo.</i> | věta nemá podmět/včera/pršelo | věta nemá podmět | Věta je jednočlenná – podmět nemá (pršelo).
Podmět ve větě: <i>Petr a Pavel hrají fotbal.</i> | Petr a Pavel/Petr/fotbal/hrají | Petr a Pavel | Podmět je několikanásobný: Petr a Pavel.
Přísudek ve větě: <i>Děti zpívaly a tancovaly.</i> | zpívaly a tancovaly/zpívaly/děti | zpívaly a tancovaly | Přísudek je několikanásobný: zpívaly a tancovaly.
Podmět ve větě: <i>Šli jsme do kina.</i> | nevyjádřený (my)/kina/šli jsme | nevyjádřený (my) | Podmět není vyjádřený, poznáme ho z tvaru slovesa: (my) šli jsme.
Přísudek ve větě: <i>Bratr bude zítra psát test.</i> | bude psát/bude/psát/test | bude psát | Přísudek je celý tvar slovesa: bude psát.
Podmět ve větě: <i>Ke zkoušce se připravují všichni žáci.</i> | žáci/všichni/zkoušce/připravují | žáci | Kdo se připravuje? žáci → podmět.`);

  /* ===================== generátory ===================== */
  /* vzory podstatných jmen */
  const VZ = {
    'mužský životný': { ukaz: 'ten', vz: { pán: ['kamarád', 'soused', 'student', 'sedlák', 'had', 'pes', 'kluk', 'dědeček', 'bratr', 'syn', 'tatínek', 'holub'], muž: ['učitel', 'lékař', 'malíř', 'rytíř', 'hráč', 'kovář', 'cestovatel', 'strýc', 'otec', 'chlapec'], předseda: ['hrdina', 'turista', 'sluha', 'cyklista', 'kolega', 'starosta', 'houslista', 'fotbalista'], soudce: ['vůdce', 'správce', 'zachránce', 'průvodce', 'dárce', 'poradce', 'ochránce', 'strážce'] } },
    'mužský neživotný': { ukaz: 'ten', vz: { hrad: ['strom', 'most', 'les', 'vlak', 'dům', 'stůl', 'plot', 'zvon', 'sešit', 'batoh', 'obchod', 'rybník'], stroj: ['pokoj', 'čaj', 'klíč', 'nůž', 'míč', 'koš', 'počítač', 'talíř', 'meč', 'kraj', 'olej'] } },
    'ženský': { ukaz: 'ta', vz: { žena: ['škola', 'kniha', 'voda', 'ryba', 'sestra', 'kočka', 'kráva', 'zahrada', 'lampa', 'hora'], růže: ['ulice', 'židle', 'chvíle', 'lavice', 'kytice', 'práce', 'duše', 'sklenice', 'košile'], píseň: ['báseň', 'dlaň', 'tvář', 'postel', 'kuchyň', 'daň', 'labuť'], kost: ['radost', 'věc', 'noc', 'starost', 'bolest', 'řeč', 'moc', 'sůl', 'paměť'] } },
    'střední': { ukaz: 'to', vz: { město: ['auto', 'kolo', 'okno', 'jablko', 'slovo', 'pero', 'divadlo', 'mýdlo', 'letadlo'], moře: ['pole', 'srdce', 'slunce', 'hřiště', 'letiště', 'vejce', 'parkoviště', 'ovoce'], kuře: ['kotě', 'štěně', 'tele', 'house', 'prase', 'kůzle', 'mládě', 'slůně'], stavení: ['náměstí', 'nádraží', 'psaní', 'údolí', 'pobřeží', 'zelí', 'cvičení', 'přání'] } }
  };
  const VZWHY = {
    pán: 'životné, v 1. pádě končí na tvrdou nebo obojetnou souhlásku', muž: 'životné, v 1. pádě končí na měkkou souhlásku', předseda: 'životné, v 1. pádě končí na -a', soudce: 'životné, v 1. pádě končí na -e',
    hrad: 'neživotné, končí na tvrdou nebo obojetnou souhlásku', stroj: 'neživotné, končí na měkkou souhlásku',
    žena: 'končí na -a', růže: 'končí na -e/-ě', píseň: 'končí na souhlásku a ve 2. pádě má -e/-ě (bez písně)', kost: 'končí na souhlásku a ve 2. pádě má -i (bez kosti)',
    město: 'končí na -o', moře: 'končí na -e/-ě a ve 2. pádě má -e (bez moře)', kuře: 'končí na -e/-ě a ve 2. pádě má -ete (bez kuřete)', stavení: 'končí na -í'
  };
  function gVzory() {
    const rod = P(Object.keys(VZ)), R = VZ[rod], vz = P(Object.keys(R.vz)), w = P(R.vz[vz]);
    return { t: 'vzory', task: 'Ke kterému vzoru patří slovo?', q: `${R.ukaz} [${w}]`, o: Object.keys(R.vz), a: vz, w: `${R.ukaz} ${w} – rod ${rod}, ${VZWHY[vz]} → vzor ${vz}.`, k: 'vz:' + w };
  }
  /* koncovky přídavných jmen */
  const AJ = {
    lid: ['mlad', 'mal', 'vesel', 'smutn', 'hodn', 'siln', 'rychl', 'piln', 'statečn', 'unaven', 'hladov', 'zvědav', 'šikovn', 'slavn'],
    vec: ['nov', 'mal', 'bíl', 'star', 'velk', 'krásn', 'červen', 'modr', 'zelen', 'tmav', 'dlouh'],
    mekke: ['jarn', 'letn', 'podzimn', 'zimn', 'ciz', 'domác', 'posledn', 'rann', 'večern', 'lesn', 'školn', 'modern', 'sousedn'],
    priv: [['otcov', 'otcův'], ['bratrov', 'bratrův'], ['sousedov', 'sousedův'], ['Petrov', 'Petrův'], ['matčin', 'matčin'], ['sestřin', 'sestřin'], ['babiččin', 'babiččin'], ['Janin', 'Janin']]
  };
  const NOUN = {
    MA: [['muž', 'muži'], ['hráč', 'hráči'], ['pes', 'psi'], ['žák', 'žáci'], ['chlapec', 'chlapci'], ['rybář', 'rybáři'], ['voják', 'vojáci'], ['pták', 'ptáci'], ['kamarád', 'kamarádi'], ['sportovec', 'sportovci'], ['lékař', 'lékaři'], ['kůň', 'koně'], ['student', 'studenti'], ['hasič', 'hasiči']],
    MI: [['dům', 'domy'], ['hrad', 'hrady'], ['strom', 'stromy'], ['vlak', 'vlaky'], ['most', 'mosty'], ['kopec', 'kopce'], ['stůl', 'stoly'], ['obchod', 'obchody'], ['les', 'lesy'], ['sešit', 'sešity'], ['batoh', 'batohy'], ['míč', 'míče']],
    F: [['kočka', 'kočky'], ['kniha', 'knihy'], ['taška', 'tašky'], ['cesta', 'cesty'], ['hora', 'hory'], ['řeka', 'řeky'], ['lampa', 'lampy'], ['louka', 'louky'], ['zahrada', 'zahrady'], ['bunda', 'bundy']],
    N: [['město', 'města'], ['auto', 'auta'], ['kolo', 'kola'], ['okno', 'okna'], ['jablko', 'jablka'], ['letadlo', 'letadla'], ['divadlo', 'divadla'], ['triko', 'trika'], ['jezero', 'jezera'], ['kuře', 'kuřata']]
  };
  const RODN = { MA: 'mužský životný', MI: 'mužský neživotný', F: 'ženský', N: 'střední' };
  const UKAZ = { MA: ['ten', 'ti'], MI: ['ten', 'ty'], F: ['ta', 'ty'], N: ['to', 'ta'] };
  function gAdj() {
    const r = Math.random();
    if (r < 0.5) { // tvrdá
      const g = P(['MA', 'MA', 'MI', 'F', 'N']), pl = Math.random() < 0.75, [sg, plw] = P(NOUN[g]), st = P(g === 'MA' ? AJ.lid : AJ.vec);
      let a, w;
      if (pl) { a = { MA: 'í', MI: 'é', F: 'é', N: 'á' }[g]; w = `Tvrdé přídavné jméno (vzor mladý). ${UKAZ[g][1]} ${plw} – rod ${RODN[g]}, množné číslo → 1. pád ${g === 'MA' ? '-í (mladí muži)' : g === 'N' ? '-á (mladá města)' : '-é (mladé ' + (g === 'F' ? 'ženy)' : 'hrady)')}.`; }
      else { a = { MA: 'ý', MI: 'ý', F: 'á', N: 'é' }[g]; w = `Tvrdé přídavné jméno (vzor mladý). ${UKAZ[g][0]} ${sg} – rod ${RODN[g]}, jednotné číslo → ${a === 'ý' ? '-ý (mladý muž)' : a === 'á' ? '-á (mladá žena)' : '-é (mladé město)'}.`; }
      if (pl && g === 'MA' && (st === 'mlad' || st === 'mal')) { /* ok */ }
      return { t: 'adj', task: 'Doplň koncovku přídavného jména.', q: `${st}___ ${pl ? plw : sg}`, o: ['í', 'ý', 'é', 'á'], a, w, k: 'aj:' + st + (pl ? plw : sg) };
    }
    if (r < 0.75) { // měkká
      const g = P(['MA', 'MI', 'F', 'N']), pl = Math.random() < 0.5, [sg, plw] = P(NOUN[g]), st = P(AJ.mekke);
      return { t: 'adj', task: 'Doplň koncovku přídavného jména.', q: `${st}___ ${pl ? plw : sg}`, o: ['í', 'ý'], a: 'í', w: `Měkké přídavné jméno (vzor jarní) má ve všech rodech i číslech koncovku -í: ${st}í ${pl ? plw : sg}.`, k: 'am:' + st + (pl ? plw : sg) };
    }
    // přivlastňovací – 1. pád množného čísla
    const g = P(['MA', 'MI', 'F', 'N']), [, plw] = P(NOUN[g]), [st, zakl] = P(AJ.priv);
    const a = { MA: 'i', MI: 'y', F: 'y', N: 'a' }[g];
    return { t: 'adj', task: 'Doplň koncovku přivlastňovacího přídavného jména.', q: `${st}___ ${plw}`, o: ['i', 'y', 'a'], a, w: `Přivlastňovací přídavné jméno (${zakl}). ${UKAZ[g][1]} ${plw} – rod ${RODN[g]} → ${a === 'i' ? '-i (otcovi bratři)' : a === 'y' ? '-y (otcovy ' + (g === 'F' ? 'knihy)' : 'domy)') : '-a (otcova auta)'}.`, k: 'ap:' + st + plw };
  }
  /* druhy podstatných jmen */
  const DPJ = {
    ka: { o: ['konkrétní', 'abstraktní'], q: 'konkrétní, nebo abstraktní?', w: { konkrétní: 'Konkrétní podstatná jména označují osoby, zvířata a věci, které můžeme vidět nebo osahat.', abstraktní: 'Abstraktní podstatná jména označují vlastnosti, pocity a děje – nemůžeme si je osahat.' },
      list: { konkrétní: ['stůl', 'pes', 'kniha', 'jablko', 'auto', 'strom', 'dům', 'dítě', 'tužka', 'kočka'], abstraktní: ['radost', 'strach', 'běh', 'štěstí', 'zpěv', 'přátelství', 'smutek', 'mládí', 'čtení', 'krása', 'chytrost', 'myšlenka'] } },
    ov: { o: ['obecné', 'vlastní'], q: 'obecné, nebo vlastní?', w: { obecné: 'Obecná podstatná jména pojmenovávají celý druh věcí nebo bytostí (řeka, město, pes) – píšeme je malým písmenem.', vlastní: 'Vlastní jména označují jednu konkrétní osobu, zvíře nebo místo (Vltava, Praha, Alík) – píšeme je velkým písmenem.' },
      list: { obecné: ['řeka', 'město', 'kluk', 'hora', 'pes', 'stát', 'ulice', 'škola'], vlastní: ['Vltava', 'Praha', 'Petr', 'Sněžka', 'Alík', 'Šumava', 'Česko', 'Labe'] } },
    phl: { o: ['pomnožné', 'hromadné', 'látkové'], q: 'jaký je to druh?', w: { pomnožné: 'Pomnožná podstatná jména mají jen množné číslo, i když označují jednu věc (jedny nůžky, jedny dveře).', hromadné: 'Hromadná podstatná jména označují skupinu stejných věcí nebo bytostí jako jeden celek (listí = mnoho listů).', látkové: 'Látková podstatná jména označují látku, hmotu – nepočítáme je na kusy (mouka, voda).' },
      list: { pomnožné: ['nůžky', 'kalhoty', 'dveře', 'housle', 'záda', 'brýle', 'prázdniny', 'kamna', 'ústa', 'sáně', 'narozeniny', 'Vánoce'], hromadné: ['listí', 'kamení', 'dříví', 'ptactvo', 'hmyz', 'lidstvo', 'nádobí', 'peří', 'mládež', 'křoví', 'rákosí'], látkové: ['mouka', 'cukr', 'voda', 'písek', 'mléko', 'sůl', 'železo', 'zlato', 'máslo', 'olej', 'med'] } }
  };
  function gDruhyPJ() {
    const kind = P(['ka', 'ka', 'ov', 'phl', 'phl']), D = DPJ[kind], ans = P(Object.keys(D.list)), w = P(D.list[ans]);
    return { t: 'druhypj', task: 'Urči druh podstatného jména.', q: `[${w}] – ${D.q}`, o: D.o, a: ans, w: `${w}: ${D.w[ans]}`, k: 'dpj:' + w };
  }

  /* ===================== čeština pro dospělé: další banky ===================== */
  const VYJM = bank('vyjm', 'Doplň i, nebo y.', `
Pes b___l celou noc venku. | i/y | y | Byl je tvar slovesa být – to je vyjmenované slovo, proto y.
Kluci se b___li na hřišti. | i/y | i | Bili se = prali se (od bít, tlouct). Bít není vyjmenované slovo, proto i.
Na věži b___la hodina. | i/y | i | Bila = odbíjela (od bít). Nejde o sloveso být, proto i.
Oba b___dlí v Brně. | i/y | y | Bydlet je vyjmenované slovo, proto y.
Ob___vatelé města slavili. | i/y | y | Obyvatel je vyjmenované slovo.
Koupili jsme nový náb___tek. | i/y | y | Nábytek je vyjmenované slovo.
Ve chlévě stál b___k. | í/ý | ý | Býk je vyjmenované slovo.
Kob___la se pásla na louce. | i/y | y | Kobyla je vyjmenované slovo.
Je to b___strý kluk. | i/y | y | Bystrý je vyjmenované slovo.
Sbíráme léčivé b___liny. | i/y | y | Bylina je vyjmenované slovo.
Tohle je u nás ob___čej. | i/y | y | Obyčej je vyjmenované slovo.
Dob___tek se vrátil z pastvy. | i/y | y | Dobytek je vyjmenované slovo.
Ten ubrus je b___lý. | í/ý | í | Bílý (barva) není vyjmenované slovo, proto í.
Za léto přib___l na váze. | i/y | y | Přibyl je od přibýt (být) – příbuzné s vyjmenovaným slovem, proto y.
Nab___dka platí do pátku. | í/ý | í | Nabídka (od nabídnout) není vyjmenované ani příbuzné slovo, proto í.
Sl___šel jsem zvonek. | i/y | y | Slyšet je vyjmenované slovo.
Ml___n stál u potoka. | í/ý | ý | Mlýn je vyjmenované slovo.
Venku se bl___ská. | í/ý | ý | Blýskat se je vyjmenované slovo.
Had pol___kal myš. | i/y | y | Polykat je vyjmenované slovo.
Čas rychle pl___ne. | i/y | y | Plynout je vyjmenované slovo.
Neměli bychom pl___tvat vodou. | í/ý | ý | Plýtvat je vyjmenované slovo.
Dítě vzl___kalo. | i/y | y | Vzlykat je vyjmenované slovo.
Děda je úplně l___sý. | i/y | y | Lysý je vyjmenované slovo.
Bolí mě l___tko. | í/ý | ý | Lýtko je vyjmenované slovo.
V zimě jezdíme na l___žích. | i/y | y | Lyže je vyjmenované slovo.
Pel___něk je hořká bylina. | i/y | y | Pelyněk je vyjmenované slovo.
Medvídek byl z pl___še. | i/y | y | Plyš je vyjmenované slovo.
Z potrubí unikal pl___n. | i/y | y | Plyn je příbuzné s plynout, proto y.
Je mi to l___to. | í/ý | í | Líto (lítost) není vyjmenované slovo, proto í.
Bl___zko školy je park. | í/ý | í | Blízko není vyjmenované slovo, proto í.
Kluk l___zal zmrzlinu. | í/ý | í | Lízat není vyjmenované slovo, proto í.
M___ jsme to nevěděli. | i/y | y | My (zájmeno: my, vy) je vyjmenované slovo.
Podej m___ tu knihu. | i/y | i | Mi = komu? (mně, od já). Není to zájmeno my, proto i.
Musím m___t nádobí. | í/ý | ý | Mýt (umývat) je vyjmenované slovo.
Chci m___t psa. | í/ý | í | Mít (vlastnit) není vyjmenované slovo, proto í.
M___slím na tebe. | i/y | y | Myslet je vyjmenované slovo.
Tady se m___líš. | í/ý | ý | Mýlit se je vyjmenované slovo.
Je to m___lý člověk. | i/y | i | Milý není vyjmenované slovo, proto i.
V trávě bzučí hm___z. | i/y | y | Hmyz je vyjmenované slovo.
Kočka chytila m___š. | i/y | y | Myš je vyjmenované slovo.
Hlem___žď leze pomalu. | í/ý | ý | Hlemýžď je vyjmenované slovo.
Nezapomeň zam___kat. | i/y | y | Zamykat je vyjmenované slovo.
Pampelišky mají chm___ří. | í/ý | ý | Chmýří je vyjmenované slovo.
Vítr dm___chal oheň. | í/ý | ý | Dmýchat je vyjmenované slovo.
Pochází z Litom___šle. | i/y | y | Litomyšl je vyjmenované slovo.
Vzpomínám na m___nulý rok. | i/y | i | Minulý není vyjmenované slovo, proto i.
P___cha předchází pád. | í/ý | ý | Pýcha je vyjmenované slovo.
Nesl p___tel brambor. | i/y | y | Pytel je vyjmenované slovo.
Kůň má měkký p___sk. | i/y | y | Pysk je vyjmenované slovo.
Za soumraku létají netop___ři. | í/ý | ý | Netopýr je vyjmenované slovo.
Slep___š není had. | í/ý | ý | Slepýš je vyjmenované slovo.
Včela sbírá p___l. | i/y | y | Pyl je vyjmenované slovo.
Kůň má tvrdá kop___ta. | i/y | y | Kopyto je vyjmenované slovo.
Klop___tl o kámen. | í/ý | ý | Klopýtat je vyjmenované slovo.
Hvězdy se třp___tí. | i/y | y | Třpytit se je vyjmenované slovo.
Za chybu musel p___kat. | i/y | y | Pykat je vyjmenované slovo.
Dívka se p___řila. | í/ý | ý | Pýřit se (červenat se) je vyjmenované slovo.
Táta pije p___vo. | i/y | i | Pivo není vyjmenované slovo, proto i.
Na pláži je jemný p___sek. | í/ý | í | Písek není vyjmenované slovo, proto í.
Vosa ho p___chla. | í/ý | í | Píchnout není vyjmenované slovo (pýcha je jiné slovo), proto í.
Mají malého s___na. | i/y | y | Syn je vyjmenované slovo.
Po obědě jsem s___tý. | i/y | y | Sytý je vyjmenované slovo.
Na chleba si dám s___r. | í/ý | ý | Sýr je vyjmenované slovo.
Maso je ještě s___rové. | i/y | y | Syrový je vyjmenované slovo.
Venku je s___chravo. | i/y | y | Sychravý je vyjmenované slovo.
Prádlo rychle us___chá. | i/y | y | Usychat je vyjmenované slovo.
Na krmítku je s___kora. | í/ý | ý | Sýkora je vyjmenované slovo.
V noci houkal s___ček. | í/ý | ý | Sýček je vyjmenované slovo.
S___sel si dělá zásoby. | i/y | y | Sysel je vyjmenované slovo.
Had s___čí. | i/y | y | Syčet je vyjmenované slovo.
S___pala mouku do mísy. | i/y | y | Sypat je vyjmenované slovo.
Má velkou s___lu. | í/ý | í | Síla není vyjmenované slovo, proto í.
Mouku prosej přes s___to. | í/ý | í | Síto není vyjmenované slovo, proto í.
Zapálil s___rku. | i/y | i | Sirka není vyjmenované slovo (sýr je jiné slovo), proto i.
V___ jste přišli první. | i/y | y | Vy (zájmeno: my, vy) je vyjmenované slovo.
Roste tam v___soký strom. | i/y | y | Vysoký je vyjmenované slovo.
Vlk v noci v___l. | i/y | y | Vyl je od výt – to je vyjmenované slovo.
Děti v___skaly radostí. | í/ý | ý | Výskat je vyjmenované slovo.
Zv___kl si na novou školu. | i/y | y | Zvykat je vyjmenované slovo.
Nežv___kej s otevřenou pusou. | í/ý | ý | Žvýkat je vyjmenované slovo.
Ve vodě plavala v___dra. | i/y | y | Vydra je vyjmenované slovo.
V lese houkal v___r. | í/ý | ý | Výr (sova) je vyjmenované slovo.
Voda dělala v___ry. | í/ý | í | Vír (ve vodě) není vyjmenované slovo – výr je sova. Proto í.
Ve třídě byl strašný pov___k. | i/y | y | Povyk je vyjmenované slovo.
V___děl jsem duhu. | i/y | i | Vidět není vyjmenované slovo, proto i.
Venku fouká v___tr. | í/ý | í | Vítr není vyjmenované slovo, proto í.
Musíme v___jít dřív. | i/y | y | Vyjít – předpona vy- se píše vždy s y.
V___tám vás u nás. | í/ý | í | Vítat není vyjmenované slovo, proto í.
Přijď br___. | i/y | y | Brzy je vyjmenované slovo.
Bolí mě jaz___k. | i/y | y | Jazyk je vyjmenované slovo.
Jak se to naz___vá? | í/ý | ý | Nazývat je vyjmenované slovo.
Letiště je v Ruz___ni. | i/y | y | Ruzyně je vyjmenované slovo.
Venku je z___ma. | i/y | i | Zima není vyjmenované slovo, proto i.
Uvidíme se z___tra. | í/ý | í | Zítra není vyjmenované slovo, proto í.`);

  const VZK = bank('vzk', 'Doplň koncovku podle vzoru.', `
Šli jsme s kamarád___ do kina. | i/y | y | Kamarád – vzor pán. V 7. pádě množného čísla má -y: s pány → s kamarády.
Ti kluc___ hrají fotbal. | i/y | i | Kluk – vzor pán. 1. pád množného čísla má -i: páni → kluci.
Mluvili jsme o učitel___ch. | í/ý | í | Učitel – vzor muž. 6. pád množného čísla: o mužích → o učitelích.
Na plotě sedí ptác___. | i/y | i | Pták – vzor pán. 1. pád množného čísla -i: ptáci.
Šel ven se ps___. | i/y | y | Pes – vzor pán. 7. pád množného čísla -y: s pány → se psy. (Pozor: psi štěkají – 1. pád.)
Ps___ štěkali. | i/y | i | 1. pád množného čísla vzoru pán má -i: psi.
Učitelé chválili žák___. | i/y | y | 4. pád množného čísla vzoru pán má -y: vidím pány → chválili žáky. (1. pád by byl žáci.)
Stál mezi strom___. | i/y | y | Strom – vzor hrad. 7. pád množného čísla -y: mezi hrady → mezi stromy.
Pracoval se stroj___. | i/y | i | Stroj – vzor stroj. 7. pád množného čísla -i: se stroji.
Na koních sedí jezdc___. | i/y | i | Jezdec – vzor muž. 1. pád množného čísla -i: jezdci.
Přišla s dětm___. | i/y | i | Děti mají v 7. pádě dětmi – koncovka -mi.
Ve vesnic___ch je klid. | í/ý | í | Vesnice – vzor růže. 6. pád množného čísla: ve vesnicích.
Na židl___ sedí kočka. | i/y | i | Židle – vzor růže. 6. pád jednotného čísla: na židli.
Na stěnách visí obraz___. | i/y | y | Obraz – vzor hrad. 1. pád množného čísla -y: obrazy.
Ti doktoř___ jsou šikovní. | i/y | i | Doktor – vzor pán. 1. pád množného čísla -i: doktoři.
Rozumí si s koleg___. | i/y | y | Kolega – vzor předseda. 7. pád množného čísla -y: s předsedy → s kolegy.
Ti sportovc___ vyhráli. | i/y | i | Sportovec – vzor muž. 1. pád množného čísla -i: sportovci.
Kočka si hraje s myš___. | í/ý | í | Myš – vzor kost. 7. pád jednotného čísla -í: s kostí → s myší.
Lidé čekali před obchod___. | i/y | y | Obchod – vzor hrad. 7. pád množného čísla -y: před obchody.
Muž___ pracovali na poli. | i/y | i | Muž – 1. pád množného čísla -i: muži.
Ty kamarádk___ se smály. | i/y | y | Kamarádka – vzor žena. 1. pád množného čísla -y: kamarádky.
V lavic___ch sedí žáci. | í/ý | í | Lavice – vzor růže. 6. pád množného čísla: v lavicích.
Pod oblak___ letí letadlo. | i/y | y | Oblak – vzor hrad. 7. pád množného čísla -y: pod oblaky.
Hrál si s vojáčk___. | i/y | y | Vojáček – vzor pán. 7. pád množného čísla -y: s vojáčky.
Mezi hráč___ byl i trenér. | i/y | i | Hráč – vzor muž. 7. pád množného čísla -i: mezi hráči.
Za humn___ začíná les. | i/y | y | Humno – vzor město. 7. pád množného čísla -y: za humny.
Jeli jsme vlak___. | i/y | y | Vlak – vzor hrad. 7. pád množného čísla -y: jeli vlaky.
Sedli si k ohn___. | i/y | i | Oheň – vzor stroj. 3. pád jednotného čísla -i: k ohni.`);

  const BJE = bank('bje', 'Doplň ě, nebo je.', `
Na ob___d bude polévka. | ě/je | ě | Oběd: nejde o předponu ob- před slovem na j, proto bě.
Ten ob___kt je chráněný. | ě/je | je | Objekt se píše s je (stejně jako projekt, subjekt).
Ob___m nádoby je pět litrů. | ě/je | je | Objem: předpona ob- + slovo na j (jem, jímat), proto je.
Ob___vil jsem chybu. | ě/je | je | Objevit: předpona ob- + jevit, proto je.
Musím ob___dnat lístky. | ě/je | je | Objednat: předpona ob- + jednat, proto je.
Přinesl velkou ob___ť. | ě/je | ě | Oběť: nejde o ob- + j, proto bě.
Auto ob___lo celé náměstí. | ě/je | je | Objelo: předpona ob- + jelo, proto je.
Před v___zdem je závora. | ě/je | je | Vjezd: předpona v- + jezd, proto je.
Ulomila se v___tev. | ě/je | ě | Větev: žádná předpona v- před slovem na j, proto vě.
Musíš to v___dět. | ě/je | ě | Vědět se píše s vě.
Na stole leží v___c. | ě/je | ě | Věc se píše s vě.
Auto v___lo do garáže. | ě/je | je | Vjelo: předpona v- + jelo, proto je.
Nev___sta měla bílé šaty. | ě/je | ě | Nevěsta se píše s vě.
Dostal p___tku z matiky. | ě/je | ě | Po p se vždy píše ě (pět, pěna). Skupina pje v češtině není.
Na moři byla bílá p___na. | ě/je | ě | Po p se píše ě: pěna.
Zatnul p___st. | ě/je | ě | Po p se píše ě: pěst.
B___žel do školy. | ě/je | ě | Běžet: žádná předpona ob- před slovem na j, proto bě.
Kluk ob___hl celé hřiště. | ě/je | ě | Oběhl = ob- + běhl (od běhat). B patří ke slovu běh, proto bě.
Zab___hl za roh. | ě/je | ě | Zaběhl je od běhat, proto bě.
Držel to ob___ma rukama. | ě/je | ě | Oběma (od oba) se píše s bě.
Byl to velký ob___v. | ě/je | je | Objev: předpona ob- + jev, proto je.
Přišly dv___ holky. | ě/je | ě | Dvě se píše s vě.`);

  const UU = bank('uu', 'Doplň ú, nebo ů.', `
Máme na zítra ___kol. | ú/ů | ú | Na začátku slova se píše ú: úkol.
Půjdeme dom___. | ú/ů | ů | Uprostřed a na konci slova se píše ů: domů.
Náš d___m je starý. | ú/ů | ů | Dům: ů uprostřed slova (dům – domy).
Pokus byl ne___spěšný. | ú/ů | ú | Ne- + úspěšný: ú zůstává i po předponě.
St___l je dřevěný. | ú/ů | ů | Stůl: ů uprostřed slova (stůl – stoly).
K___ň běží po louce. | ú/ů | ů | Kůň: ů uprostřed slova (kůň – koně).
Pr___vod šel městem. | ú/ů | ů | Průvod: ů uprostřed slova.
V ___terý máme trénink. | ú/ů | ú | Úterý: ú na začátku slova.
Vesnice leží v ___dolí. | ú/ů | ú | Údolí: ú na začátku slova.
Vyrazili na horskou t___ru. | ú/ů | ú | Túra je přejaté slovo – v nich se píše ú i uprostřed (túra, múza).
Ch___ze ho unavila. | ú/ů | ů | Chůze: ů uprostřed slova.
V polévce chybí s___l. | ú/ů | ů | Sůl: ů uprostřed slova (sůl – soli).
Na ___řadě je fronta. | ú/ů | ú | Úřad: ú na začátku slova.
Ten n___ž je ostrý. | ú/ů | ů | Nůž: ů uprostřed slova (nůž – nože).
Ukaž mi pr___kaz. | ú/ů | ů | Průkaz: ů uprostřed slova.
Zavři ___sta! | ú/ů | ú | Ústa: ú na začátku slova.
Chci se z___častnit závodu. | ú/ů | ú | Z- + účast: ú zůstává po předponě (zúčastnit).
Narýsuj troj___helník. | ú/ů | ú | Troj- + úhelník: ú je na začátku druhé části slova.
Jezdí na sk___tru. | ú/ů | ú | Skútr je přejaté slovo, proto ú.
Na r___ži sedí motýl. | ú/ů | ů | Růže: ů uprostřed slova.
Je to dobrý d___vod. | ú/ů | ů | Důvod: ů uprostřed slova.
Básník opěvoval m___zu. | ú/ů | ú | Múza je přejaté slovo, proto ú.`);

  const NN = bank('nn', 'Doplň jednu, nebo dvě souhlásky.', `
Jdeme na ran___í procházku. | n/nn | nn | Ráno → ran- + -ní: kmen končí na n a přípona začíná na n, proto nn (ranní).
Máme pevný den___í režim. | n/nn | nn | Den + -ní: denní – dvě n.
Je to velmi cen___ý obraz. | n/nn | nn | Cena → cen- + -ný: cenný.
Přes řeku vede kamen___ý most. | n/nn | nn | Kámen → kamen- + -ný: kamenný.
Byl to slun___ý den. | n/nn | nn | Slunce → slun- + -ný: slunný.
Dali jsme si poled___í pauzu. | n/nn | n | Poledne → poled- + -ní: kmen končí na d, proto jen jedno n (polední).
Večer___í zprávy začínají v sedm. | n/nn | n | Večer + -ní: kmen končí na r, proto jedno n (večerní).
Má na sobě zelen___ý svetr. | n/nn | n | Zelený: kmen zelen- + koncovka -ý (žádná přípona -ný), proto jedno n.
Cvičíme den___ě. | n/nn | nn | Den + -ně: denně.
Pokoj byl prostor___ý. | n/nn | n | Prostor + -ný: kmen končí na r, proto jedno n.
Soud ho uznal vin___ým. | n/nn | nn | Vina → vin- + -ný: vinný.
Vyšel nový cen___ík. | n/nn | n | Cena + -ík: přípona nezačíná na n, proto jedno n (ceník).
Hrad stál na kamen___itém kopci. | n/nn | n | Kamenitý: kamen- + -itý, přípona nezačíná na n, proto jedno n.
Polštář je mě___ý. | k/kk | kk | Měkký: kmen měk- + přípona -ký, proto kk.
Potřebuju si o___echnout. | d/dd | dd | Od- + dechnout: předpona končí na d a slovo začíná na d, proto dd.
Ten zvuk ho ro___lobil. | z/zz | zz | Roz- + zlobit: rozzlobil.
Je to ne___istější cesta. | j/jj | jj | Nej- + jistější: nejjistější.
Babička je be___ubá. | z/zz | zz | Bez- + zubá: bezzubá.
Pracuje na o___ělení chirurgie. | d/dd | dd | Od- + dělení: oddělení.`);

  const JSI = bank('jsi', 'Doplň jsi, nebo si.', `
Ty ___ ale šikovný! | jsi/si | jsi | Jsi je tvar slovesa být (ty jsi). Pomůcka: v 1. osobě by bylo já jsem.
Pes ___ lehl ke dveřím. | jsi/si | si | Si je zvratné zájmeno (lehnout si). Pomůcka: já si lehnu – si zůstane.
Kde ___ ty byl včera? | jsi/si | jsi | Ty jsi byl (já jsem byl) – sloveso být.
Maminka ___ uvařila čaj. | jsi/si | si | Uvařit si – zvratné zájmeno si.
Ty ___ to věděl? | jsi/si | jsi | Ty jsi věděl (já jsem věděl).
Babička ___ sedla do křesla. | jsi/si | si | Sednout si – zvratné zájmeno.
Proč ___ ty tak smutný? | jsi/si | jsi | Ty jsi smutný (já jsem smutný).
Kluci ___ hrají na zahradě. | jsi/si | si | Hrát si – zvratné zájmeno.
Ty ___ nepřišel včas. | jsi/si | jsi | Ty jsi nepřišel (já jsem nepřišel).
Dědeček ___ přečetl noviny. | jsi/si | si | Přečíst si – zvratné zájmeno.
Ty ___ můj nejlepší kamarád. | jsi/si | jsi | Ty jsi (já jsem) – sloveso být.
Sestra ___ koupila nové boty. | jsi/si | si | Koupit si – zvratné zájmeno.
Ty ___ dneska nějaká veselá. | jsi/si | jsi | Ty jsi veselá (já jsem veselá).
Kočka ___ myje tlapky. | jsi/si | si | Mýt si – zvratné zájmeno.
Ty ___ snědl celý dort? | jsi/si | jsi | Ty jsi snědl (já jsem snědl).
Táta ___ vzal deštník. | jsi/si | si | Vzít si – zvratné zájmeno.`);

  const JI = bank('ji', 'Doplň ji, nebo jí.', `
Viděl jsem ___ v obchodě. | ji/jí | ji | Viděl koho? ji – 4. pád. Ji se píše jen ve 4. pádě.
Dal jsem ___ dárek. | ji/jí | jí | Dal komu? jí – 3. pád.
Bojím se ___. | ji/jí | jí | Bojím se koho? jí – 2. pád.
Pomohl jsem ___ s taškou. | ji/jí | jí | Pomohl komu? jí – 3. pád.
Mám ___ moc rád. | ji/jí | ji | Mám rád koho? ji – 4. pád.
Zavolej ___ večer. | ji/jí | jí | Zavolej komu? jí – 3. pád.
Potkal jsem ___ ve škole. | ji/jí | ji | Potkal koho? ji – 4. pád.
Je ___ zima. | ji/jí | jí | Komu je zima? jí – 3. pád.
Řekni ___ pravdu. | ji/jí | jí | Řekni komu? jí – 3. pád.
Obdivuji ___. | ji/jí | ji | Obdivuji koho? ji – 4. pád.
Nevěřím ___ ani slovo. | ji/jí | jí | Nevěřím komu? jí – 3. pád.
Hledám ___ už hodinu. | ji/jí | ji | Hledám koho? ji – 4. pád.
Ptal se ___ na cestu. | ji/jí | jí | Ptal se koho? jí – 2. pád.
Babička ___ polévku. | ji/jí | jí | Tady jde o sloveso jíst: babička jí (co dělá?).
Kočka ___ granule. | ji/jí | jí | Sloveso jíst: kočka jí.
Pozvali ___ na oslavu. | ji/jí | ji | Pozvali koho? ji – 4. pád.`);

  const CISL = bank('cisl', 'Vyber spisovný tvar číslovky.', `
Přišel se ___ kamarády. | dvěma/dvěmi/dvouma | dvěma | 7. pád od dva, dvě je dvěma (se dvěma kamarády). Tvar dvěmi je nespisovný.
Držel to ___ rukama. | oběma/oběmi | oběma | 7. pád od oba je oběma.
Bavil se se ___ dětmi. | třemi/třema | třemi | 7. pád od tři je třemi. Třema je hovorové.
Jel na saních se ___ psy. | čtyřmi/čtyřma | čtyřmi | 7. pád od čtyři je čtyřmi.
Šli jsme s ___ kluky. | pěti/pěťma | pěti | 7. pád od pět je pěti.
Bez ___ korun to nekoupíš. | dvou/dvouch | dvou | 2. pád od dva, dvě je dvou.
Mluvili o ___ hodinách. | dvou/dvoch | dvou | 6. pád od dva, dvě je dvou.
Stálo to ___ korun. | dvě stě/dvě sta/dva sta | dvě stě | Správně je dvě stě (ale tři sta, pět set).
Na lavičce seděly ___ ženy. | dvě/dva | dvě | Ženy jsou rodu ženského, proto dvě.
Přišli ___ muži. | dva/dvě | dva | Muži jsou rodu mužského, proto dva.
Na parapetu jsou ___ okna. | dvě/dva | dvě | Okna jsou rodu středního, proto dvě (dvě okna, dvě města).
Mám ___ bratry. | dva/dvě | dva | Bratři jsou rodu mužského, proto dva.
Dal to ___ dětem. | oběma/obou | oběma | 3. pád od oba je oběma (komu? oběma dětem).
Od ___ dětí dostal dárek. | obou/oběma | obou | 2. pád od oba je obou (od koho? od obou dětí).`);

  const PRED = bank('pred', 'Vyber správný tvar po předložce.', `
Přišel jsem pozdě kvůli ___. (ty) | tobě/tebe | tobě | Kvůli se pojí se 3. pádem: kvůli komu? tobě.
Díky ___ jsme vyhráli. (ty) | tobě/tebe | tobě | Díky se pojí se 3. pádem: díky komu? tobě.
Kromě ___ nikdo nepřišel. (ty) | tebe/tobě | tebe | Kromě se pojí s 2. pádem: kromě koho? tebe.
Bydlíme naproti ___. (škola) | škole/školy | škole | Naproti se pojí se 3. pádem: naproti čemu? škole.
Během ___ jsme si povídali. (přestávka) | přestávky/přestávce/přestávku | přestávky | Během se pojí s 2. pádem: během čeho? přestávky.
Šli jsme podél ___. (řeka) | řeky/řece | řeky | Podél se pojí s 2. pádem: podél čeho? řeky.
Stál vedle ___. (dům) | domu/domem | domu | Vedle se pojí s 2. pádem: vedle čeho? domu.
Šel proti ___. (vítr) | větru/vítr | větru | Proti se pojí se 3. pádem: proti čemu? větru.
Bydlí mimo ___. (město) | město/města | město | Mimo se pojí se 4. pádem: mimo co? město.
Díval se skrz ___. (okno) | okno/okna/oknu | okno | Skrz se pojí se 4. pádem: skrz co? okno.
Mluvili jsme o ___. (prázdniny) | prázdninách/prázdniny | prázdninách | O se pojí s 6. pádem: o čem? o prázdninách.
Navzdory ___ dokončil závod. (bolest) | bolesti/bolest | bolesti | Navzdory se pojí se 3. pádem: navzdory čemu? bolesti.
Šel k ___. (doktorka) | doktorce/doktorky/doktorku | doktorce | K se pojí se 3. pádem: ke komu? k doktorce.
Vrátil se do ___. (Praha) | Prahy/Praze | Prahy | Do se pojí s 2. pádem: do čeho? do Prahy.
Bydlí v ___. (Praha) | Praze/Prahu | Praze | Kde? v Praze – 6. pád.
Jedeme na ___. (hory) | hory/horách | hory | Kam? na hory – 4. pád.
Byli jsme na ___. (hory) | horách/hory | horách | Kde? na horách – 6. pád.`);

  const SPIS = bank('spis', 'Vyber spisovný tvar.', `
___ to věděli, přišli bychom. | Kdybychom/Kdybysme | Kdybychom | Spisovně kdybychom. Kdybysme je hovorové.
Šli jsme ven s ___. (oni) | nimi/nima | nimi | 7. pád: s nimi. Tvar nima je nespisovný.
Přijdu s ___. (děti) | dětmi/dětma | dětmi | 7. pád: s dětmi. Dětma je hovorové.
Před domem stáli ___. | lidé/lidi | lidé | V 1. pádě je spisovně lidé (kdo stál? lidé). Lidi je 4. pád: vidím lidi.
Vidím tam nějaké ___. | lidi/lidé | lidi | 4. pád: vidím (koho?) lidi.
To je ___ nápad. | dobrý/dobrej | dobrý | Spisovná koncovka je -ý. Dobrej je obecná čeština.
Koupil jsem ___. | mléko/mlíko | mléko | Spisovně mléko.
Zavři ___. | okno/vokno | okno | Spisovně okno – v na začátku (vokno) je nespisovné.
Ty ___ unavený? | jsi/seš | jsi | Spisovně jsi. Seš je hovorové.
Hrajeme si s ___. (kamarádi) | kamarády/kamarádama | kamarády | 7. pád: s kamarády. Koncovka -ama je hovorová.
Bez ___ to nepůjde. (oni) | nich/nějich | nich | Bez + 2. pád: bez nich.
Dej to ___. (oni) | jim/jima | jim | 3. pád: jim.
Viděl jsem ___ psy. | velké/velký | velké | 4. pád množného čísla: (vidím ty) velké psy. Velký psy je hovorové.
Mám ___ děti. | malé/malý | malé | Ty malé děti – spisovně -é.
Přines ___ knihu. | tu/tý | tu | Spisovně tu knihu.`);

  const CARKY = bank('carky', 'Vyber větu, ve které jsou čárky správně.', `
Která věta má čárky správně? | Myslím, že zítra přijde./Myslím že, zítra přijde./Myslím že zítra přijde. | Myslím, že zítra přijde. | Před že začíná vedlejší věta – před ni píšeme čárku.
Která věta má čárky správně? | Kniha, kterou jsem četl, byla napínavá./Kniha, kterou jsem četl byla napínavá./Kniha kterou jsem četl, byla napínavá. | Kniha, kterou jsem četl, byla napínavá. | Vedlejší věta vložená do hlavní se odděluje čárkami z obou stran.
Která věta má čárky správně? | Byl unavený, ale šťastný./Byl unavený ale šťastný./Byl, unavený ale šťastný. | Byl unavený, ale šťastný. | Před spojkou ale píšeme čárku.
Která věta má čárky správně? | Petr a Pavel šli na výlet./Petr, a Pavel šli na výlet./Petr a, Pavel šli na výlet. | Petr a Pavel šli na výlet. | Před slučovacím a čárku nepíšeme.
Která věta má čárky správně? | Jano, pojď sem!/Jano pojď sem!/Jano pojď, sem! | Jano, pojď sem! | Oslovení se od zbytku věty odděluje čárkou.
Která věta má čárky správně? | Koupili jsme jablka, hrušky a švestky./Koupili jsme jablka, hrušky, a švestky./Koupili jsme jablka hrušky a švestky. | Koupili jsme jablka, hrušky a švestky. | Ve výčtu oddělujeme členy čárkou, před a ji nepíšeme.
Která věta má čárky správně? | Když prší, zůstaneme doma./Když prší zůstaneme doma./Když, prší zůstaneme doma. | Když prší, zůstaneme doma. | Vedlejší věta na začátku souvětí se od hlavní odděluje čárkou.
Která věta má čárky správně? | Nevím, jestli přijdu./Nevím jestli přijdu./Nevím jestli, přijdu. | Nevím, jestli přijdu. | Jestli uvádí vedlejší větu – před ní čárka.
Která věta má čárky správně? | Byl nemocný, a proto nepřišel./Byl nemocný a proto nepřišel./Byl nemocný a, proto nepřišel. | Byl nemocný, a proto nepřišel. | Před a proto (důsledek) píšeme čárku.
Která věta má čárky správně? | Učil se, a přesto neuspěl./Učil se a přesto neuspěl./Učil se a přesto, neuspěl. | Učil se, a přesto neuspěl. | Před a přesto (odporovací poměr) píšeme čárku.
Která věta má čárky správně? | Ano, rozumím./Ano rozumím./Ano rozumím, | Ano, rozumím. | Ano a ne na začátku odpovědi oddělujeme čárkou.
Která věta má čárky správně? | Hraje nejen v Praze, ale i v Brně./Hraje nejen v Praze ale i v Brně./Hraje nejen, v Praze ale i v Brně. | Hraje nejen v Praze, ale i v Brně. | Ve spojení nejen – ale i se píše čárka před ale.
Která věta má čárky správně? | Čím víc se učíš, tím víc umíš./Čím víc se učíš tím víc umíš./Čím víc, se učíš tím víc umíš. | Čím víc se učíš, tím víc umíš. | Mezi dvěma větami souvětí (čím – tím) píšeme čárku.
Která věta má čárky správně? | Přišel, viděl, zvítězil./Přišel viděl, zvítězil./Přišel, viděl zvítězil. | Přišel, viděl, zvítězil. | Věty řazené za sebou bez spojek oddělujeme čárkami.
Která věta má čárky správně? | Pes, který štěkal, utekl./Pes který štěkal, utekl./Pes, který štěkal utekl. | Pes, který štěkal, utekl. | Vložená vedlejší věta (který štěkal) má čárku z obou stran.
Která věta má čárky správně? | Řekl, abychom počkali./Řekl abychom počkali./Řekl abychom, počkali. | Řekl, abychom počkali. | Aby uvádí vedlejší větu – před ní čárka.
Která věta má čárky správně? | Zítra, pokud bude hezky, pojedeme na kole./Zítra pokud bude hezky, pojedeme na kole./Zítra, pokud bude hezky pojedeme na kole. | Zítra, pokud bude hezky, pojedeme na kole. | Vložená vedlejší věta (pokud bude hezky) má čárku z obou stran.`).map(it => Object.assign(it, { sh: true }));

  const CAPS_D = bank('caps', 'Vyber správný zápis.', `
Oficiální název úřadu: | Ministerstvo zdravotnictví/Ministerstvo Zdravotnictví/ministerstvo zdravotnictví | Ministerstvo zdravotnictví | V oficiálním názvu instituce je velké jen první slovo.
Nejstarší česká univerzita: | Univerzita Karlova/univerzita Karlova/Univerzita karlova | Univerzita Karlova | Název instituce začíná velkým písmenem; Karlova je od jména Karel, proto taky velké.
Společenství evropských států: | Evropská unie/Evropská Unie/evropská unie | Evropská unie | Velké je jen první slovo názvu.
Oceán mezi Evropou a Amerikou: | Atlantský oceán/Atlantský Oceán/atlantský oceán | Atlantský oceán | Zeměpisný název: velké první slovo, obecné slovo oceán malé.
Světadíl: | Severní Amerika/severní Amerika/Severní amerika | Severní Amerika | Název světadílu je vlastní jméno – obě slova velká.
Bydlí na ___ Moravě. (na jihu Moravy) | jižní/Jižní | jižní | Jižní Morava tu není vlastní název, jen popis části území – proto malé písmeno.
Svátek 1. ledna: | Nový rok/nový rok/Nový Rok | Nový rok | Název svátku: velké první slovo.
Přejeme vám šťastný ___ rok. | nový/Nový | nový | Tady jde o období (rok, který přijde), ne o svátek – proto malé písmeno.
Děkuji ___ za Váš dopis. (v dopise, uctivě) | Vám/vám | Vám | V dopise jednomu adresátovi se ze zdvořilosti píše Vy, Vám, Váš velkým písmenem.
Druhá květnová neděle: | Den matek/den matek/Den Matek | Den matek | Název významného dne: velké první slovo.
Svátek po Velikonoční neděli: | Velikonoční pondělí/velikonoční pondělí/Velikonoční Pondělí | Velikonoční pondělí | Název svátku: velké první slovo.
Centrální banka: | Česká národní banka/Česká Národní Banka/česká národní banka | Česká národní banka | Název instituce: velké první slovo (a vlastní jména).
Ulice v Praze: | Vodičkova ulice/vodičkova ulice/Vodičkova Ulice | Vodičkova ulice | Název ulice, který začíná přídavným jménem: velké první slovo.
Zámek na jižní Moravě: | zámek Lednice/Zámek Lednice/zámek lednice | zámek Lednice | Obecné slovo zámek malé, vlastní jméno Lednice velké.`);

  const SHODA_D = bank('shoda', 'Doplň i, y, nebo a v příčestí.', `
My ženy jsme šl___ napřed. | i/y/a | y | Podmět my ženy je rodu ženského, proto -y.
Děti a rodiče odešl___. | i/y/a | i | Mezi podměty je rod mužský životný (rodiče), proto -i.
Kočky a koťata se hrál___. | i/y/a | y | Ženský a střední rod (bez mužského životného) mají -y.
Kuřata a housata pípal___. | i/y/a | a | Všechny podměty jsou rodu středního, proto -a.
Města a vesnice se rozrůstal___. | i/y/a | y | Střední a ženský rod dohromady mají -y.
Dva psi a kočka spal___. | i/y/a | i | Mezi podměty je rod mužský životný (psi), proto -i.
Oči se mu zavíral___. | i/y/a | y | Oči jsou v množném čísle rodu ženského (ty oči), proto -y.
Uši ho bolel___. | i/y/a | y | Uši jsou rodu ženského (ty uši), proto -y.
Stroje se zastavil___. | i/y/a | y | Stroje jsou rodu mužského neživotného (ty stroje), proto -y.`);

  const PODM_D = bank('podm', 'Vyber spisovný tvar.', `
___ jsme to stihli, musíme si pospíšit. | Abychom/Abysme/Aby jsme | Abychom | Spisovně abychom (aby + -chom). Abysme a aby jsme jsou nespisovné.
___ jste přišli dřív, viděli byste to. | Kdybyste/Kdyby jste | Kdybyste | Spisovně kdybyste.
Řekl, ___ počkali. (vy) | abyste/aby jste | abyste | 2. osoba množného čísla: abyste.
___ mi zavolal, věděl bych to. (ty) | Kdybys/Kdyby jsi/Kdyby si | Kdybys | 2. osoba jednotného čísla: kdybys.`);

  /* ===================== proč ne tahle možnost ===================== */
  const PADQ = { '1. pád': 'kdo, co?', '2. pád': '(bez) koho, čeho?', '3. pád': '(ke) komu, čemu?', '4. pád': '(vidím) koho, co?', '5. pád': 'oslovení', '6. pád': '(o) kom, čem?', '7. pád': '(s) kým, čím?' };
  const DRUHW = { 'podstatné jméno': 'názvy osob, zvířat, věcí, vlastností a dějů (kdo, co?)', 'přídavné jméno': 'vlastnosti (jaký, který, čí?)', 'zájmeno': 'zastupuje jméno nebo na něj ukazuje (on, můj, kdo, ten)', 'číslovka': 'počet nebo pořadí (kolik, kolikátý?)', 'sloveso': 'děj nebo stav (co dělá, co se s ním děje?)', 'příslovce': 'okolnost děje (kde, kdy, jak, proč?)', 'předložka': 'stojí před podstatným jménem nebo zájmenem (na, do, z)', 'spojka': 'spojuje slova nebo věty (a, ale, nebo, protože)', 'částice': 'uvozuje věty, hlavně přací (kéž, ať)', 'citoslovce': 'zvuky a pocity (au, haf, ach)' };
  const VETW = { oznamovací: 'něco sděluje, končí tečkou', tázací: 'ptá se, končí otazníkem', rozkazovací: 'vyzývá, přikazuje nebo zakazuje', přací: 'vyjadřuje přání (kéž, ať, aby, kdyby tak)', zvolací: 'vyjadřuje silný pocit (to je ale…!)' };
  const ADJW = { ý: '-ý je v 1. pádě jednotného čísla mužského rodu (mladý muž, nový dům)', á: '-á je v ženském rodě jednotného čísla (mladá žena) a ve středním rodě množného čísla (mladá města)', é: '-é je ve středním rodě jednotného čísla (mladé město) a v množném čísle mužském neživotném a ženském (mladé hrady, mladé ženy)', í: '-í je v množném čísle mužském životném (mladí muži) a u měkkých přídavných jmen vždycky (jarní)' };
  const PRIVW = { i: '-i je jen u rodu mužského životného (otcovi bratři)', y: '-y je u rodu mužského neživotného a ženského (otcovy domy, otcovy knihy)', a: '-a je u rodu středního (otcova auta)' };
  const SHODW = { i: '-i patří k podmětu rodu mužského životného (ti psi štěkali)', y: '-y patří k podmětu rodu mužského neživotného nebo ženského (ty stromy, ty kočky)', a: '-a patří k podmětu rodu středního (ta kuřata pípala)' };
  const SZW = { s: 's- znamená dolů, pryč z povrchu nebo dohromady; předložka s se pojí se 7. pádem (s kým, s čím?)', z: 'z- znamená změnu stavu; předložka z se pojí s 2. pádem (odkud, z čeho?)', vz: 'vz- znamená vzhůru, nahoru' };
  function whyNot(it, v) {
    if (!v) return '';
    const t = it.t;
    if (t === 'pady') return `${v} odpovídá na otázku ${PADQ[v]}`;
    if (t === 'druhy') return `${v} označuje ${DRUHW[v]}`;
    if (t === 'vety') return `věta ${v} ${VETW[v]}`;
    if (t === 'adj') return it.o.length === 3 ? PRIVW[v] : it.o.length === 2 ? 'měkká přídavná jména (vzor jarní) mají koncovku -í ve všech tvarech' : ADJW[v];
    if (t === 'shoda') return SHODW[v];
    if (t === 'sz') return SZW[v];
    if (t === 'me') { const inw = /[a-záčďéěíňóřšťúůýž]___/i.test(it.q); if (inw) return v === 'mě' ? 'mě se ve slovech píše skoro vždycky (město, umět), ale tohle slovo je od zapomenout, vzpomenout nebo připomenout – tam je mně' : 'mně se ve slovech píše jen od zapomenout, vzpomenout a připomenout – tohle slovo od nich není'; return v === 'mě' ? 'mě je ve 2. a 4. pádě – když jde říct „mne“' : 'mně je ve 3. a 6. pádě (komu? o kom?)'; }
    if (t === 'vzory') { const R = Object.values(VZ).find(r => r.vz[v]); return R ? `vzor ${v}: ${VZWHY[v]} (${R.vz[v].slice(0, 3).join(', ')})` : ''; }
    if (t === 'druhypj') { for (const D of Object.values(DPJ)) if (D.w[v]) return D.w[v].charAt(0).toLowerCase() + D.w[v].slice(1).replace(/\.$/, ''); }
    if (t === 'telo') { if (/ama$/.test(v) && /^kolen|^ramen/.test(v)) return 'tvar s -ama je nespisovný'; if (/ami$/.test(v) && /^kolen|^ramen/.test(v)) return 'tvar s -ami se u kolen a ramen nepíše'; if (/ma$/.test(v)) return 'koncovka -ma patří jen k částem těla (ruce, nohy, oči, uši)'; if (/mi$/.test(v)) return 'koncovka -mi je u věcí, které nejsou části těla (nohy stolu)'; }
    if (t === 'podm' && /bysme|by jsme|by jsi|by si|by ste|bysťe|by jste/i.test(v)) return `tvar „${v}“ je nespisovný`;
    if (t === 'vyjm') return /^[yý]$/.test(v) ? 'y se po obojetné souhlásce píše jen ve vyjmenovaných slovech a ve slovech od nich odvozených' : 'i se píše ve slovech, která nejsou vyjmenovaná ani příbuzná s vyjmenovanými';
    if (t === 'bje') return v === 'je' ? 'je se píše jen tam, kde se potká předpona ob- nebo v- se slovem na j (ob-jet, v-jezd)' : 'ě se píše tam, kde před j není předpona ob- nebo v- (oběd, větev, pět)';
    if (t === 'uu') return v === 'ú' ? 'ú se píše na začátku slova, po předponě a v přejatých slovech' : 'ů se píše uprostřed a na konci českých slov (dům, domů)';
    if (t === 'nn') return v.length === 2 ? 'dvě stejné souhlásky se píšou jen na styku kmene a přípony (cen-ný) nebo předpony a slova (od-dech)' : 'jedna souhláska je tam, kde se dvě stejné souhlásky nepotkávají';
    if (t === 'jsi') return v === 'jsi' ? 'jsi je tvar slovesa být (ty jsi – já jsem)' : 'si je zvratné zájmeno (sednout si – já si sednu)';
    if (t === 'ji') return v === 'ji' ? 'ji je jen ve 4. pádě (koho, co? vidím ji)' : 'jí je ve 2., 3. a 7. pádě (komu? dám jí) a také od slovesa jíst';
    if (NESP.has(v)) return `tvar „${v}“ je nespisovný (hovorový)`;
    return '';
  }
  const NESP = new Set(['dvěmi', 'dvouma', 'třema', 'čtyřma', 'pěťma', 'dvouch', 'dvoch', 'dvě sta', 'dva sta', 'oběmi', 'Kdybysme', 'nima', 'dětma', 'dobrej', 'mlíko', 'vokno', 'seš', 'kamarádama', 'nějich', 'jima', 'tý', 'Abysme', 'Aby jsme', 'Kdyby jste', 'aby jste', 'Kdyby jsi', 'Kdyby si']);

  /* ===================== témata ===================== */
  const TOP7 = {
    pady: { t: 'Pády podstatných jmen', d: 'Kdo, co? Koho, čeho? …', items: PADY, h: 'Zeptej se pádovou otázkou i s předložkou: 1. kdo, co? 2. (bez) koho, čeho? 3. (ke) komu, čemu? 4. (vidím) koho, co? 5. oslovujeme 6. (o) kom, čem? 7. (s) kým, čím?', rules: ['1. pád – kdo? co?', '2. pád – (bez) koho? čeho?', '3. pád – (ke) komu? čemu?', '4. pád – (vidím) koho? co?', '5. pád – oslovujeme, voláme', '6. pád – (o) kom? (o) čem?', '7. pád – (s) kým? čím?', 'Pomůže předložka: bez, od, do, z, u, kolem → 2. pád; k, proti, kvůli → 3. pád; o, po, při → 6. pád; s (s kým?), před, za, nad, pod (kde?) → 7. pád.', 'Pozor na „na“ a „v“: kde? na stole (6. pád), ale kam? na stůl (4. pád).'] },
    vzory: { t: 'Vzory podstatných jmen', d: 'pán, hrad, žena, město…', gen: gVzory, h: 'Urči rod (ten, ta, to) a podívej se, jak slovo končí v 1. pádě. Když to nestačí, dej ho do 2. pádu: bez písně × bez kosti, bez moře × bez kuřete.', rules: ['Rod mužský životný: pán, muž, předseda, soudce.', 'Rod mužský neživotný: hrad, stroj.', 'Rod ženský: žena, růže, píseň, kost.', 'Rod střední: město, moře, kuře, stavení.', 'Jak na to: 1) urči rod – ten, ta, to; 2) podívej se, jak slovo končí v 1. pádě; 3) když to nestačí, pomůže 2. pád: bez písně (píseň) × bez kosti (kost), bez moře (moře) × bez kuřete (kuře).'] },
    druhypj: { t: 'Druhy podstatných jmen', d: 'Konkrétní, abstraktní, pomnožná…', gen: gDruhyPJ, h: 'Můžeš si to osahat (konkrétní), nebo je to pocit či vlastnost (abstraktní)? Je to jméno (vlastní)? Má jen množné číslo (pomnožné)? Je to skupina (hromadné), nebo látka (látkové)?', rules: ['Konkrétní – osoby, zvířata, věci, které můžeme vidět nebo osahat: stůl, pes.', 'Abstraktní – vlastnosti, pocity, děje: radost, krása, běh.', 'Obecná – pojmenovávají celý druh: řeka, město. Vlastní – jména: Vltava, Praha (velké písmeno).', 'Pomnožná – mají jen množné číslo: nůžky, kalhoty, dveře, housle, záda, Vánoce.', 'Hromadná – skupina jako celek: listí, kamení, ptactvo, hmyz.', 'Látková – látka, hmota: mouka, cukr, voda, písek, mléko.'] },
    telo: { t: 'Části těla: nohama, koleny', d: 'rukama × nohami stolu', items: TELO, h: 'Je to část těla? Ruce, nohy, oči, uši mají v 7. pádě -ma (rukama). Kolena a ramena mají -y (koleny). Věci, třeba nohy stolu, mají -mi.', rules: ['Ruce, nohy, oči, uši jako části těla mají v 7. pádě množného čísla koncovku -ma: rukama, nohama, očima, ušima.', 'Přídavné jméno u nich má v 7. pádě taky -ma: modrýma očima, dlouhýma nohama.', 'Kolena a ramena mají 7. pád koleny, rameny (s pokrčenými koleny).', 'Když noha nebo ruka není část těla (nohy stolu), píšeme nohami.', '2. pád: bez rukou, nohou, očí, uší.'] },
    adj: { t: 'Koncovky přídavných jmen', d: 'mladý, jarní, otcův', gen: gAdj, h: 'Najdi podstatné jméno a urči jeho rod a číslo: ten/ti, ta/ty, to/ta. Je přídavné jméno tvrdé (mladý), měkké (jarní), nebo přivlastňovací (otcův)?', rules: ['Tvrdá (vzor mladý): mladý muž, mladá žena, mladé město.', 'Množné číslo tvrdých: mladí muži (rod mužský životný – vždy -í), mladé hrady, mladé ženy, mladá města.', 'Měkká (vzor jarní): všude -í – jarní den, jarní noc, jarní ráno, jarní dny.', 'Přivlastňovací (otcův, matčin): otcovi bratři (mužský životný -i), otcovy domy a otcovy knihy (-y), otcova auta (-a).', 'Jak na to: najdi podstatné jméno, ke kterému přídavné jméno patří, a urči jeho rod a číslo (ten/ti, ta/ty, to/ta).'] },
    me: { t: 'Mě, nebo mně?', d: 'Dej to mně. Vidíš mě?', items: ME, h: 'Zkus místo toho říct „mne“. Když to jde (koho?), píšeš mě. Když ne (komu? o kom?), píšeš mně. Ve slovech: mně jen od zapomenout, vzpomenout, připomenout.', rules: ['mně – 3. a 6. pád (komu? o kom?): Dej to mně. Mluvili o mně.', 'mě – 2. a 4. pád (koho?): Vidíš mě? Bez mě.', 'Pomůcka: když můžeš říct „mne“, píšeš mě.', 'Ve slovech píšeme mě: město, náměstí, umět, rozumět.', 'mně ve slovech jen od zapomenout, vzpomenout, připomenout: zapomněl, vzpomněla, připomněl.'] },
    caps: { t: 'Velká písmena', d: 'Pražský hrad, Ústí nad Labem', items: CAPS, h: 'Je to vlastní jméno, nebo obecné slovo? Město: velká všechna slova kromě předložek. Stát, budova, instituce, kniha: velké jen první slovo. Ulice: slovo ulice malé, název velký.', rules: ['Jména osob a zvířat: Petr, Alík.', 'Města: všechna slova velká kromě předložek a spojek: Ústí nad Labem, Nové Město na Moravě.', 'Státy: velké první slovo: Česká republika, Spojené státy americké.', 'Ulice a náměstí: obecné slovo malé – ulice Na Příkopě, náměstí Míru; začíná-li název přídavným jménem, velké první slovo – Václavské náměstí.', 'Budovy, instituce, knihy: velké první slovo – Národní divadlo, Malý princ.', 'Obyvatelé velkým (Čech, Pražan), přídavná jména od míst malým (český, pražský).', 'Svátky velkým (Vánoce, Štědrý den), měsíce a dny malým (květen, pondělí).'] },
    shoda: { t: 'Shoda přísudku s podmětem', d: 'psi štěkali, kočky spaly', items: SHODA, h: 'Najdi podmět a urči jeho rod: ti (mužský životný) → -i, ty (mužský neživotný a ženský) → -y, ta (střední) → -a.', rules: ['Rod mužský životný (ti psi, muži) → -i: psi štěkali.', 'Rod mužský neživotný (ty stromy) → -y: stromy kvetly.', 'Rod ženský (ty kočky) → -y: kočky spaly.', 'Rod střední (ta kuřata) → -a: kuřata pípala.', 'Děti (ty děti) → -y: děti si hrály.', 'Více podmětů: je-li mezi nimi rod mužský životný → -i (chlapci a dívky běželi); mužský neživotný a ženský → -y.'] },
    sz: { t: 'S, z, vz – předpony a předložky', d: 'sjet, zčervenat, vzlétnout', items: SZ, h: 'Předpona: dolů, pryč nebo dohromady → s-; změna stavu → z-; nahoru → vz-. Předložka: s kým, s čím → s; odkud, z čeho → z.', rules: ['Předpona s- (se-): shora dolů, z povrchu pryč, dohromady – sjet, smazat, sbírat.', 'Předpona z- (ze-): změna stavu – zčervenat, zmrznout, zlepšit.', 'Předpona vz-: vzhůru, nahoru – vzlétnout, vztyčit, vzrůst.', 'Předložka s + 7. pád: s kým? s čím? – s kamarádem, se sestrou.', 'Předložka z + 2. pád: odkud? z čeho? – ze školy, z domu.'] },
    druhy: { t: 'Slovní druhy', d: 'Podstatné jméno, sloveso…', items: DRUHY, h: 'Zeptej se: kdo, co? (podstatné jméno), jaký? (přídavné jméno), kolik? (číslovka), co dělá? (sloveso), kde, kdy, jak? (příslovce). Neohebná slova: předložka stojí před jménem, spojka spojuje, částice uvozuje přání.', rules: ['Ohebné: 1. podstatná jména (pes, radost), 2. přídavná jména (modrý), 3. zájmena (on, můj, kdo), 4. číslovky (tři, první), 5. slovesa (běží, bude psát).', 'Neohebné: 6. příslovce (rychle, včera, domů), 7. předložky (na, do, z), 8. spojky (a, ale, nebo, protože), 9. částice (kéž, ať), 10. citoslovce (au, haf, ach).'] },
    vety: { t: 'Druhy vět podle postoje mluvčího', d: 'Oznamovací, tázací, rozkazovací…', items: VETY, h: 'Co chce mluvčí? Něco sdělit (oznamovací), zeptat se (tázací), přikázat (rozkazovací), přát si (přací), nebo vyjádřit silný pocit (zvolací)?', rules: ['Oznamovací – něco sděluje, končí tečkou: Venku prší.', 'Tázací – ptá se, končí otazníkem: Kdy přijdeš?', 'Rozkazovací – vyzývá, přikazuje, zakazuje: Zavři okno!', 'Přací – vyjadřuje přání (kéž, ať, aby, kdyby tak): Kéž by bylo léto!', 'Zvolací – vyjadřuje silný pocit: To je ale krásný den!'] },
    clen: { t: 'Podmět a přísudek', d: 'Základní větné členy', items: CLEN, h: 'Nejdřív najdi přísudek: co se děje, co kdo dělá? Pak podmět: kdo, co to dělá? Když ve větě podmět není, poznáš ho z tvaru slovesa (šli jsme → my).', rules: ['Podmět – kdo? co? (dělá…): Malý pes štěkal → pes.', 'Přísudek – co dělá podmět? Malý pes štěkal → štěkal.', 'Přísudek slovesný: štěkal, bude psát. Přísudek jmenný se sponou: je lékařka, byl unavený.', 'Podmět nevyjádřený poznáme z tvaru slovesa: Šli jsme → (my).', 'Věta jednočlenná nemá podmět: Prší. Včera pršelo.'] },
    podm: { t: 'Podmiňovací způsob: bychom, byste', d: 'Šli bychom, udělali byste', items: PODM, h: 'Časuj: já bych, ty bys, on by, my bychom, vy byste, oni by.', rules: ['já bych, ty bys, on by; my bychom, vy byste, oni by.', 'Nespisovné tvary: bysme, by jsme, by jsi, by si, by ste.'] }
  };
  const CHS7 = [
    { t: 'Podstatná jména', d: 'Pády, vzory, druhy a části těla', topics: ['pady', 'vzory', 'druhypj', 'telo'] },
    { t: 'Přídavná jména, zájmena, slovesa', d: 'Koncovky, mě/mně, bychom', topics: ['adj', 'me', 'podm', 'druhy'] },
    { t: 'Pravopis', d: 'Velká písmena, s/z/vz, shoda', topics: ['caps', 'sz', 'shoda'] },
    { t: 'Skladba', d: 'Věty a větné členy', topics: ['vety', 'clen'] }
  ];
  /* „Kde jste?“ – slova, podle kterých poznáme téma */
  const KEYS7 = {
    pady: ['pád', 'pady', 'pádov'], vzory: ['vzor', 'skloňov'], druhypj: ['druhy podstatn', 'konkrétn', 'abstraktn', 'pomnož', 'hromadn', 'látkov', 'obecn'],
    telo: ['část', 'těla', 'nohama', 'nohami', 'koleny', 'očima', 'rukama', 'rameny'], adj: ['přídavn', 'koncovk', 'mladý', 'jarní', 'otcův', 'matčin', 'přivlastňovac'],
    me: ['=mě', '=mně', '=mne', 'zájmen'], caps: ['velk', 'písmen', 'vlastní názv', 'názvy'], shoda: ['shod', 'příčest'], sz: ['s/z', 's a z', 'z a s', 's, z', 's,z', 'předpon', 'předlož', '=vz', '=sz'],
    druhy: ['slovní druh', 'druhy slov', 'ohebn', 'neohebn', 'slovní druhy'], vety: ['druhy vět', 'postoj', 'oznamovac', 'tázac', 'rozkazovac', 'přac', 'zvolac'],
    clen: ['podmět', 'přísud', 'větné člen', 'větný člen', 'skladb', 'jednočlen', 'dvojčlen'], podm: ['podmiňovac', 'bychom', 'byste', 'bysme']
  };

  /* ===================== čeština pro dospělé: témata ===================== */
  const TOPD = {
    vyjm: { t: 'Vyjmenovaná slova', d: 'i, nebo y po b, l, m, p, s, v, z', items: VYJM,
      h: 'Je slovo vyjmenované, nebo příbuzné s vyjmenovaným (být → obyvatel, přibyl)? Pak y. Pozor na slova, která jen podobně znějí: bít = tlouct, mít = vlastnit, vír ve vodě.',
      rules: ['B: být, bydlit, obyvatel, byt, příbytek, nábytek, dobytek, obyčej, bystrý, bylina, kobyla, býk, Přibyslav.', 'L: slyšet, mlýn, blýskat se, polykat, plynout, plýtvat, vzlykat, lysý, lýko, lýtko, lyže, pelyněk, plyš.', 'M: my, mýt, myslit, mýlit se, hmyz, myš, hlemýžď, mýtit, zamykat, smýkat, dmýchat, chmýří, nachomýtnout se, Litomyšl.', 'P: pýcha, pytel, pysk, netopýr, slepýš, pyl, kopyto, klopýtat, třpytit se, zpytovat, pykat, pýr, pýřit se, čepýřit se.', 'S: syn, sytý, sýr, syrový, sychravý, usychat, sýkora, sýček, sysel, syčet, sypat.', 'V: vy, vysoký, výt, výskat, zvykat, žvýkat, vydra, výr, vyžle, povyk, výheň; předpona vy-, vý-.', 'Z: brzy, jazyk, nazývat se, Ruzyně.', 'Stejně se píšou i slova příbuzná: bydlet → obydlí, slyšet → slýchat, plynout → plyn.', 'Pozor na dvojice: být × bít (tlouct), mýt × mít (vlastnit), výr (sova) × vír (ve vodě), mi (komu) × my.'] },
    vzk: { t: 'i/y v koncovkách podstatných jmen', d: 's kamarády, kluci, se stroji', items: VZK,
      h: 'Urči rod a vzor (ten pán, ten hrad, ten muž, ten stroj, ta žena…) a pád. Pak si dosaď tvar vzoru: s pány, s hrady, s muži, se stroji.',
      rules: ['Vzor pán: 1. pád mn. č. -i (páni → kluci), 4. a 7. pád mn. č. -y (vidím pány, s pány → s kamarády).', 'Vzor hrad: 1., 4. a 7. pád mn. č. -y (hrady, s hrady → mezi stromy).', 'Vzory muž a stroj (měkké): -i (muži, s muži, se stroji).', 'Vzor předseda: 7. pád mn. č. -y (s předsedy → s kolegy).', 'Vzor žena: 1. pád mn. č. -y (ženy); vzory růže, píseň, kost mají -i, -í (na židli, s myší).', 'Pozor: psi (1. pád) × se psy (7. pád); kluci (1. pád) × kluky (4. pád).'] },
    adj: TOP7.adj,
    shoda: Object.assign({}, TOP7.shoda, { items: SHODA.concat(SHODA_D), rules: TOP7.shoda.rules.concat(['Oči a uši jsou v množném čísle rodu ženského: oči se zavíraly, uši bolely.', 'Ženský a střední rod dohromady (bez mužského životného): -y – kočky a koťata se hrály.', 'Jen střední rod: -a – kuřata a housata pípala.']) }),
    me: TOP7.me,
    bje: { t: 'bě/bje, vě/vje, pě', d: 'oběd × objekt, větev × vjezd', items: BJE,
      h: 'Je tam předpona ob- nebo v- a za ní slovo začínající na j (ob-jet, v-jezd, ob-jev)? Pak je. Jinak bě, vě. Po p je vždycky ě.',
      rules: ['bje, vje se píše jen na styku předpony ob-, v- a slova na j: objet, objem, objev, objednat, vjezd, vjet.', 'Jinak píšeme bě, vě: oběd, oběť, běžet, větev, věc, vědět, dvě.', 'Pozor: oběhl (ob- + běhl) má bě – b patří ke slovu běh.', 'Po p se píše vždy ě: pět, pěna, pěst. Skupina pje v češtině není.', 'Objekt, projekt a subjekt se píšou s je.'] },
    uu: { t: 'ú, nebo ů', d: 'úkol, domů, neúspěch, túra', items: UU,
      h: 'Je hláska na začátku slova nebo hned po předponě (ne-úspěch, z-účastnit)? Pak ú. Uprostřed a na konci českých slov ů. Uprostřed ú jen v přejatých slovech (túra).',
      rules: ['ú na začátku slova: úkol, úterý, údolí, úřad, ústa.', 'ú po předponě a ve složeném slově: neúspěch, bezúčelný, zúčastnit se, trojúhelník.', 'ů uprostřed a na konci slova: dům, stůl, kůň, růže, domů.', 'ů se často střídá s o: dům – domy, stůl – stoly, kůň – koně, sůl – soli.', 'V přejatých slovech je ú i uprostřed: túra, múza, skútr.'] },
    sz: TOP7.sz,
    nn: { t: 'Zdvojené souhlásky', d: 'cenný, ranní × polední, oddech', items: NN,
      h: 'Odděl příponu nebo předponu: končí kmen na n a přípona začíná na n (cen-ný, ran-ní)? Potkají se dvě stejné souhlásky předpony a slova (od-dech, roz-zlobit)? Pak píšeš obě.',
      rules: ['nn: kmen končí na n a přípona začíná na n – cena → cenný, ráno → ranní, den → denní, kámen → kamenný.', 'Jedno n: polední (poled-ní), večerní (večer-ní), prostorný, zelený, ceník, kamenitý.', 'Na styku předpony a slova: od-dech, od-dělení, roz-zlobit, bez-zubý, nej-jistější.', 'Měkký: měk- + -ký → kk.'] },
    caps: Object.assign({}, TOP7.caps, { items: CAPS.concat(CAPS_D), rules: TOP7.caps.rules.concat(['Instituce a organizace: velké první slovo – Ministerstvo zdravotnictví, Česká národní banka, Evropská unie.', 'Světadíly a oceány: Severní Amerika, Atlantský oceán; ale jižní Morava (jen popis území).', 'Svátky a významné dny: Nový rok, Velikonoční pondělí, Den matek; ale šťastný nový rok (období).', 'V dopise jednomu adresátovi se ze zdvořilosti píše Vy, Vám, Váš.']) }),
    carky: { t: 'Čárky ve větě', d: 'že, který, ale, oslovení, výčet', items: CARKY,
      h: 'Kolik je ve větě sloves – kolik vět je v souvětí? Vedlejší věty (že, který, když, aby, jestli, pokud…) se oddělují čárkou. Před slučovacím a čárka není, před ale je.',
      rules: ['Vedlejší věta se odděluje čárkou: Myslím, že přijde. Nevím, jestli přijdu.', 'Vložená vedlejší věta má čárky z obou stran: Kniha, kterou jsem četl, byla napínavá.', 'Před ale, avšak, nýbrž píšeme čárku: Byl unavený, ale šťastný.', 'Před slučovacím a čárku nepíšeme: Petr a Pavel. Píšeme ji před a proto, a přesto, a tak, a to.', 'Oslovení a citoslovce, ano/ne na začátku: Jano, pojď sem! Ano, rozumím.', 'Výčet: jablka, hrušky a švestky – před a čárka není.'] },
    jsi: { t: 'jsi, nebo si', d: 'ty jsi × sedni si', items: JSI,
      h: 'Dosaď „já“: ty jsi → já jsem (sloveso být), proto jsi. On si sedl → já si sedl (zvratné zájmeno), proto si.',
      rules: ['jsi = tvar slovesa být ve 2. osobě: ty jsi (já jsem, on je).', 'si = zvratné zájmeno: sedni si, kup si, hrají si.', 'Pomůcka: dosaď já – když vyjde jsem, píšeš jsi; když zůstane si, píšeš si.'] },
    ji: { t: 'ji, nebo jí', d: 'vidím ji × dám jí', items: JI,
      h: 'Zeptej se pádovou otázkou: koho, co? (4. pád) → ji. Komu? Koho? (bez předložky) → jí. A pozor, jí je i od slovesa jíst.',
      rules: ['ji = jen 4. pád: vidím ji, mám ji rád, pozvali ji.', 'jí = 2. pád (bojím se jí), 3. pád (dám jí), 7. pád (jí – s ní).', 'jí je i tvar slovesa jíst: babička jí polévku.', 'Po předložce se píše ní, ni: bez ní, k ní, pro ni, s ní.'] },
    cisl: { t: 'Číslovky', d: 'dvěma, oběma, třemi, dvě stě', items: CISL,
      h: 'Urči pád a rod: s kým? → dvěma, oběma, třemi, čtyřmi; bez koho? o kom? → dvou, obou. Ženy a okna → dvě, muži → dva.',
      rules: ['7. pád: dvěma, oběma, třemi, čtyřmi, pěti (ne dvěmi, třema, čtyřma).', '2. a 6. pád: dvou, obou (bez dvou korun, o dvou hodinách).', '3. pád: dvěma, oběma (dal to oběma dětem).', 'Dva muži, ale dvě ženy, dvě okna.', 'Dvě stě, tři sta, čtyři sta, pět set.'] },
    pred: { t: 'Předložky a pády', d: 'kvůli tobě, kromě tebe, mimo město', items: PRED,
      h: 'Polož otázku i s předložkou: kvůli komu? (3. pád), kromě koho? (2. pád), mimo co? (4. pád), o čem? (6. pád).',
      rules: ['2. pád: bez, do, od, z, u, kolem, kromě, během, podél, vedle.', '3. pád: k, proti, kvůli, díky, naproti, navzdory.', '4. pád: pro, mimo, skrz; na a v, když se ptáme kam (na hory).', '6. pád: o, po, při; na a v, když se ptáme kde (na horách, v Praze).', '7. pád: s, za, nad, pod, před, mezi.'] },
    podm: Object.assign({}, TOP7.podm, { t: 'bychom, abychom, kdybyste', items: PODM.concat(PODM_D), rules: TOP7.podm.rules.concat(['Stejně se časuje aby a kdyby: abych, abys, aby, abychom, abyste; kdybych, kdybys, kdyby, kdybychom, kdybyste.']) }),
    telo: TOP7.telo,
    spis: { t: 'Spisovně, nebo hovorově?', d: 's dětmi, lidé, mléko, kdybychom', items: SPIS,
      h: 'Spisovná čeština má koncovky -ý, -é (dobrý, velké psy), é (mléko), bez v na začátku (okno), kdybychom a abychom, s nimi, s dětmi, s kamarády.',
      rules: ['Kdybychom, abychom – ne kdybysme, abysme.', '7. pád: s nimi, s dětmi, s kamarády – ne s nima, s dětma, s kamarádama.', 'Lidé (1. pád: lidé stáli) × lidi (4. pád: vidím lidi).', 'Dobrý, mléko, okno, jsi – ne dobrej, mlíko, vokno, seš.', 'Velké psy, malé děti – ne velký psy, malý děti.'] },
    pady: TOP7.pady, vzory: TOP7.vzory, druhy: TOP7.druhy, clen: TOP7.clen, vety: TOP7.vety
  };
  const CHSD = [
    { t: 'Pravopis: i, nebo y', d: 'Vyjmenovaná slova, koncovky, shoda', topics: ['vyjm', 'vzk', 'adj', 'shoda'] },
    { t: 'Pravopis: další jevy', d: 'mě/mně, ě/je, ú/ů, s/z, zdvojené souhlásky', topics: ['me', 'bje', 'uu', 'sz', 'nn'] },
    { t: 'Velká písmena a čárky', d: 'Názvy, svátky, instituce a interpunkce', topics: ['caps', 'carky'] },
    { t: 'Správné tvary', d: 'jsi/si, ji/jí, číslovky, předložky, spisovnost', topics: ['jsi', 'ji', 'cisl', 'pred', 'podm', 'telo', 'spis'] },
    { t: 'Mluvnice', d: 'Pády, vzory, slovní druhy a věty', topics: ['pady', 'vzory', 'druhy', 'clen', 'vety'] }
  ];
  const KEYSD = Object.assign({}, KEYS7, {
    vyjm: ['vyjmenovan', 'obojetn', 'i/y', 'i a y', 'i, y'], vzk: ['koncovk', 'podle vzor'], bje: ['bje', 'vje', 'objekt', '=bě', '=vě', '=pě'],
    uu: ['=ú', '=ů', 'kroužk', 'u s čárkou'], nn: ['=nn', 'zdvojen', 'dvě n', 'dvě stejné'], carky: ['čárk', 'interpunk', 'souvětí'],
    jsi: ['=jsi', '=si', 'jsi a si'], ji: ['=ji', '=jí', 'ji a jí'], cisl: ['číslov', 'dvěma', 'oběma', 'dvěmi'], pred: ['předložk', 'kvůli', 'díky'], spis: ['spisovn', 'hovorov', 'nespisovn']
  });

  const strip = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  /* klíč začínající „=“ musí být celé slovo (krátká slova jako mě, vz) */
  const hasWord = (t, w) => new RegExp('(^|[^a-z0-9áčďéěíňóřšťúůýž])' + w.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '($|[^a-z0-9áčďéěíňóřšťúůýž])').test(t);
  function build(C) {
  const TOP = C.TOP, CHS = C.CHS, KEYS = C.KEYS, A = C.A;
  function findTopics(text) {
    const t = text.toLowerCase(), ts = strip(text), sc = {};
    for (const [id, ks] of Object.entries(KEYS)) for (const k of ks) if (k[0] === '=' ? hasWord(t, k.slice(1)) : t.includes(k) || ts.includes(strip(k))) sc[id] = (sc[id] || 0) + k.length;
    for (const [id, T] of Object.entries(TOP)) if (ts.includes(strip(T.t).slice(0, 8))) sc[id] = (sc[id] || 0) + 10;
    return Object.entries(sc).filter(([id]) => TOP[id]).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 4);
  }
  function itemsFor(id, n) {
    const T = TOP[id], out = [], seen = new Set();
    const mk = it => (it.sh ? Object.assign({}, it, { o: shuffle(it.o) }) : it);
    if (T.items) { for (const it of shuffle(T.items)) { if (out.length >= n) break; out.push(mk(it)); } while (out.length < n) out.push(mk(P(T.items))); return out; }
    for (let i = 0; out.length < n && i < n * 20; i++) { const it = T.gen(); if (!seen.has(it.k)) { seen.add(it.k); out.push(it); } }
    while (out.length < n) out.push(T.gen());
    return out;
  }

  /* ===================== postup ===================== */
  function cp(pid) { const k = pid + '_' + C.id; if (!S.progress[k]) S.progress[k] = { pid, lang: C.id, topics: {}, tests: [], now: null, updatedAt: 0 }; const g = S.progress[k]; g.topics = g.topics || {}; g.tests = g.tests || []; return g; }
  function tst(g, id) { return g.topics[id] || (g.topics[id] = { n: 0, ok: 0, stars: 0, rec: [], last: 0 }); }
  const pct = t => (t && t.rec && t.rec.length ? Math.round(100 * t.rec.reduce((a, b) => a + b, 0) / t.rec.length) : 0);
  const count = p => roundN(p);

  /* ===================== přehrávač ===================== */
  let SE = null;
  const dot = t => (/[.?!]$/.test(t) ? t : t + '.');
  const qHTML = (it, fill, cls) => { const inw = /[a-záčďéěíňóřšťúůýž]___/i.test(it.q); return it.q.replace(/\[([^\]]+)\]/g, '<b class="hlw">$1</b>').replace('___', `<span class="gap${inw ? ' in' : ''}${cls ? ' ' + cls : ''}">${fill ? esc(fill) : inw ? '?' : '&nbsp;?&nbsp;'}</span>`); };
  function foot(cls, html) { const f = $('#czFoot'); if (!f) return; f.className = 'lx-foot' + (cls ? ' ' + cls : ''); $('#czFb').innerHTML = html; }
  function row(main, ghost, onGhost, mainDisabled) {
    $('#czRow').innerHTML = `${ghost ? `<button class="btn ghost" id="czGhost">${ghost}</button>` : ''}${main ? `<button class="btn" id="czBtn"${mainDisabled ? ' disabled' : ''}>${main}</button>` : ''}`;
    const b = $('#czBtn'); if (b) b.onclick = onMain; if (ghost) $('#czGhost').onclick = onGhost;
  }
  function keys(e) {
    if (!SE || $('#dlg').firstChild) return;
    if (e.key === 'Escape') { e.preventDefault(); quit(); return; }
    if (e.key === 'Enter') { const b = $('#czBtn'); if (b && !b.disabled) { e.preventDefault(); b.click(); } return; }
    if (/^[1-9]$/.test(e.key) && SE.phase === 'q') { const b = $$('#czBody .czo')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } }
  }
  function openSE(o) {
    if (!o.items.length) return;
    SE = Object.assign({ i: 0, res: [], xp: 0, req: 0, t0: Date.now() }, o);
    overlayShell(o.title, 'cz');
    $('#czClose').onclick = quit;
    document.addEventListener('keydown', keys);
    show();
  }
  function quit() {
    if (!SE) return;
    if (SE.kind === 'test' && !SE.done && SE.i > 0) { confirmDlg('Ukončit test?', 'Rozpracovaný test se neuloží.', 'Ukončit', closeSE, 'Pokračovat v testu'); return; }
    closeSE();
  }
  function closeSE() { document.removeEventListener('keydown', keys); SE = null; closeOverlay(); afterSession(); }
  function show() {
    const it = SE.items[SE.i], T = TOP[it.t], test = SE.kind === 'test';
    SE.phase = 'q'; SE.helped = false;
    $('#czBar').style.width = (100 * SE.i / SE.items.length) + '%';
    const many = it.o.length > 4;
    $('#czBody').innerHTML = `<div class="mwrap"><p class="mtask">${esc(T.t)} · ${SE.i + 1}/${SE.items.length}</p><p class="mtask2">${esc(it.task)}</p>
      <div class="czq" id="czQ">${qHTML(it)}</div>
      <div class="opts czopts${many ? ' many' : ''}">${it.o.map((o, k) => `<button type="button" class="opt czo" data-k="${k}" aria-pressed="false">${k < 9 ? `<kbd>${k + 1}</kbd>` : ''}<span>${esc(o)}</span></button>`).join('')}</div>
      ${test ? '' : `<div class="mtools"><button class="pill" id="czHint">${ic('spark')} Nápověda</button></div>`}</div>`;
    $$('#czBody .czo').forEach(b => { b.onclick = () => pick(+b.dataset.k); });
    if (!test) $('#czHint').onclick = hint;
    foot('', '');
    if (test) row('', SE.i > 0 ? '← Předchozí' : '', SE.i > 0 ? () => { SE.i--; show(); } : null); else row('', 'Nevím', () => pick(-1));
    if (test && SE.res[SE.i]) { const prev = it.o.indexOf(SE.res[SE.i].v); const b = $$('#czBody .czo')[prev]; if (b) b.setAttribute('aria-pressed', 'true'); }
  }
  function hint() {
    const it = SE.items[SE.i], T = TOP[it.t]; SE.helped = true;
    foot('hint', `<h3>${ic('spark')} Jak na to</h3><p class="note">${T.h}</p>`);
  }
  function record(it, first) {
    const p = CUR(), g = cp(p.id), t = tst(g, it.t);
    t.n++; if (first) t.ok++; t.rec.push(first ? 1 : 0); if (t.rec.length > 15) t.rec.shift(); t.last = Date.now();
    g.updatedAt = Date.now(); save();
  }
  function pick(k) {
    if (!SE || SE.phase !== 'q') return;
    const it = SE.items[SE.i], val = k >= 0 ? it.o[k] : null, ok = val === it.a;
    if (SE.kind === 'test') {
      SE.res[SE.i] = { v: val, ok };
      $$('#czBody .czo').forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
      setTimeout(() => { if (!SE) return; SE.i++; if (SE.i >= SE.items.length) finishTest(); else show(); }, 220);
      return;
    }
    SE.phase = 'fb';
    const first = ok && !SE.helped;
    record(it, first);
    SE.res.push({ ok, first, t: it.t });
    $$('#czBody .czo').forEach((b, j) => { b.disabled = true; if (it.o[j] === it.a) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
    $('#czQ').innerHTML = qHTML(it, it.a, ok ? 'ok' : 'fix');
    const tools = $('#czBody .mtools'); if (tools) tools.remove();
    if (ok) { SFX.play('ok'); if (typeof Fun !== 'undefined') Fun.ok(); SE.xp += SE.helped ? 1 : 2; foot('ok', `<h3>${mascot('happy', 40)} ${P(['Správně!', 'Výborně!', 'Přesně tak!', 'Paráda!'])}</h3><p class="note"><b>Proč:</b> ${it.w}</p>`); }
    else {
      SFX.play('bad'); if (typeof Fun !== 'undefined') Fun.bad();
      const wn = k >= 0 ? whyNot(it, val) : '';
      foot('bad', `<h3>${mascot('oops', 40)} ${k >= 0 ? 'Tohle není ono' : 'Takhle to je'}</h3><p class="ans">Správně: <b>${esc(it.a)}</b></p>${wn ? `<p class="note"><b>Proč ne „${esc(val)}“:</b> ${dot(wn)}</p>` : ''}<p class="note"><b>Proč „${esc(it.a)}“:</b> ${it.w}</p>`);
      if (SE.req < 4) { const T = TOP[it.t], again = T.gen ? T.gen() : P(T.items.filter(x => x !== it)) || it; SE.items.push(again); SE.req++; }
    }
    row(SE.i + 1 < SE.items.length ? 'Pokračovat' : 'Dokončit');
  }
  function onMain() {
    if (!SE) return;
    if (SE.phase === 'fb') { SE.i++; return SE.i >= SE.items.length ? finish() : show(); }
    if (SE.phase === 'end') return closeSE();
  }
  function finish() {
    const p = CUR(), g = cp(p.id), tot = SE.res.length, ok1 = SE.res.filter(r => r.first).length, acc = tot ? ok1 / tot : 0;
    const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.4 ? 1 : 0;
    if (SE.topic) { const t = tst(g, SE.topic); t.stars = Math.max(t.stars || 0, stars); }
    const xp = SE.xp + (stars === 3 ? 3 : 0);
    addXP(p, xp); p.stats = p.stats || {}; p.stats[C.id] = (p.stats[C.id] || 0) + 1; touch(p); g.updatedAt = Date.now(); save();
    SE.phase = 'end'; $('#czBar').style.width = '100%';
    const msg = acc >= 0.9 ? 'Skvělá práce, tohle už umíš.' : acc >= 0.7 ? 'Dobře! Ještě jedno kolo a bude to sedět.' : acc >= 0.4 ? 'Pravidla už znáš – procvič si to ještě jednou.' : 'Nevadí. Projdi si tahák a zkus to znovu.';
    $('#czBody').innerHTML = `<div class="mwrap"><div class="done-hero">${mascot(acc >= 0.7 ? 'cheer' : acc >= 0.4 ? 'happy' : 'wink', 132, 'hop')}</div><h2 style="text-align:center">${esc(SE.title)} – hotovo!</h2>${starsHTML(stars)}<p class="mut" style="text-align:center">${msg}</p><div class="kpis" style="margin-top:14px">${kpi(`${ok1} z ${tot}`, 'správně napoprvé')}${kpi('+' + xp, 'XP')}</div></div>`;
    foot('', ''); row('Hotovo', SE.topic ? 'Další kolo' : null, () => { const t = SE.topic; closeSE(); practice(t); });
    if (stars >= 2) confetti();
    if (typeof Fun !== 'undefined') setTimeout(() => Fun.big('round', stars), 300);
  }
  function finishTest() {
    SE.done = true;
    const p = CUR(), g = cp(p.id), max = SE.items.length, pts = SE.res.filter(r => r && r.ok).length, pc = Math.round(100 * pts / max);
    const grade = pc >= 90 ? 1 : pc >= 75 ? 2 : pc >= 50 ? 3 : pc >= 30 ? 4 : 5, sec = Math.round((Date.now() - SE.t0) / 1000);
    g.tests.push({ at: Date.now(), pts, max, grade, sec, topic: SE.topic || null }); if (g.tests.length > 30) g.tests.shift();
    SE.items.forEach((it, i) => { const r = SE.res[i], t = tst(g, it.t); t.n++; if (r && r.ok) t.ok++; t.rec.push(r && r.ok ? 1 : 0); if (t.rec.length > 15) t.rec.shift(); });
    addXP(p, pts * 2 + (grade === 1 ? 5 : 0)); touch(p); g.updatedAt = Date.now(); save();
    SE.phase = 'end'; $('#czBar').style.width = '100%';
    $('#czBody').innerHTML = `<div class="mwrap"><div class="tgrade"><div class="grade g${grade}">${grade}</div><div>${mascot(grade <= 2 ? 'cheer' : grade === 3 ? 'happy' : 'oops', 84, grade <= 2 ? 'hop' : '')}</div></div>
      <div class="kpis" style="margin:14px 0">${kpi(`${pts} z ${max}`, 'bodů')}${kpi(pc + ' %', 'úspěšnost')}${kpi(`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 'čas')}</div>
      <ol class="tres">${SE.items.map((it, i) => { const r = SE.res[i] || {}; return `<li class="${r.ok ? 'ok' : 'bad'}"><div class="czq sm">${qHTML(it, it.a, r.ok ? 'ok' : 'fix')}</div><p class="small">${r.ok ? '✓ správně' : `Tvoje odpověď: <b>${r.v ? esc(r.v) : '—'}</b> · správně: <b>${esc(it.a)}</b>`}</p>${!r.ok && r.v && whyNot(it, r.v) ? `<p class="small"><b>Proč ne „${esc(r.v)}“:</b> ${dot(whyNot(it, r.v))}</p>` : ''}<p class="small mut"><b>Proč „${esc(it.a)}“:</b> ${it.w}</p></li>`; }).join('')}</ol></div>`;
    const weak = [...new Set(SE.items.filter((it, i) => !(SE.res[i] || {}).ok).map(it => it.t))].filter(id => TOP[id]);
    if (weak.length) {
      $('#czBody .mwrap').insertAdjacentHTML('beforeend', `<div class="card" style="margin-top:14px"><h3>Co si procvičit</h3><p class="small mut">Tady byly chyby – každé téma má vysvětlení i procvičování.</p><div class="chips" style="margin-top:8px">${weak.map(id => `<button class="btn sm" data-wk="${id}">${esc(TOP[id].t)}</button>`).join('')}</div></div>`);
      $$('#czBody [data-wk]').forEach(b => { b.onclick = () => { const id = b.dataset.wk; closeSE(); practice(id); }; });
    }
    foot('', ''); row('Hotovo');
    if (grade <= 2) confetti();
    if (typeof Fun !== 'undefined') setTimeout(() => Fun.big('grade', grade), 300);
  }

  /* ===================== spouštění ===================== */
  function practice(id) { openSE({ kind: 'practice', topic: id, title: TOP[id].t, items: itemsFor(id, count(CUR())) }); }
  function mix(ids) {
    const n = count(CUR()), list = ids && ids.length ? ids : Object.keys(TOP), items = [];
    for (let i = 0; i < n; i++) items.push(itemsFor(list[i % list.length], 1)[0]);
    openSE({ kind: 'mix', title: 'Míchané procvičování', items: shuffle(items) });
  }
  function test(id) {
    const n = Math.max(10, count(CUR())), items = [];
    if (id) items.push(...itemsFor(id, n)); else { const ids = shuffle(Object.keys(TOP)); for (let i = 0; i < n; i++) items.push(itemsFor(ids[i % ids.length], 1)[0]); }
    openSE({ kind: 'test', topic: id || null, title: id ? 'Test: ' + TOP[id].t : C.txt.testAll, items });
  }
  function howTo(id) {
    const T = TOP[id], ex = itemsFor(id, 3);
    openDlg(`<h2>${esc(T.t)}</h2><ul class="mrules">${T.rules.map(r => `<li>${r}</li>`).join('')}</ul><h3 style="margin-top:12px">Příklady</h3><ul class="mrules">${ex.map(it => `<li>${qHTML(it, it.a, 'ok')} <span class="mut small">– ${it.w}</span></li>`).join('')}</ul><div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="czHowGo">Procvičit</button></div>`, d => { $('#czHowGo', d).onclick = () => { closeDlg(); practice(id); }; }, T.t);
  }

  /* ===================== obrazovky ===================== */
  const T3 = C.tabs, tabs = [[T3[0], 'book', 'Témata'], [T3[1], 'check', 'Test'], [T3[2], 'chat', 'Tahák'], ['family', 'people', 'Rodina'], ['me', 'user', 'Já']];
  const badge = C.badge;
  const nSeg = p => roundSeg(p);
  function heroArt() {
    return `<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Maskot u otevřeného sešitu"><defs><linearGradient id="czs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe9d8"/><stop offset="1" stop-color="#effaf5"/></linearGradient></defs>
      <rect width="800" height="300" fill="url(#czs)"/><rect x="300" y="40" width="440" height="200" rx="12" fill="#fffdf6" stroke="#d6cfb8" stroke-width="4"/>
      <line x1="520" y1="44" x2="520" y2="236" stroke="#d6cfb8" stroke-width="4"/>
      ${[80, 120, 160, 200].map(y => `<line x1="320" y1="${y}" x2="505" y2="${y}" stroke="#cfe3f5" stroke-width="2"/><line x1="535" y1="${y}" x2="720" y2="${y}" stroke="#cfe3f5" stroke-width="2"/>`).join('')}
      <g font-family="Lexend, sans-serif" font-weight="600" fill="#24403a"><text x="330" y="74" font-size="26">mě × mně</text><text x="330" y="114" font-size="26">i / y</text><text x="330" y="154" font-size="26">s · z · vz</text><text x="545" y="114" font-size="26">pán, hrad</text><text x="545" y="154" font-size="26">žena, město</text><text x="545" y="194" font-size="26">mladí muži</text></g>
      <rect x="0" y="262" width="800" height="38" fill="#9fd9c1"/>
      <svg x="92" y="104" width="170" height="170" viewBox="0 0 120 120">${mascotInner('happy')}</svg></svg>`;
  }
  const topicCard = (g, id) => {
    const T = TOP[id], t = g.topics[id], pc = pct(t);
    return `<div class="mtopic"><div class="grow"><b>${esc(T.t)}</b><span class="mut small">${esc(T.d)}</span><div class="mbar" role="img" aria-label="Zvládnuto ${pc} %"><i style="width:${pc}%"></i></div><span class="mut small">${t && t.n ? `Zvládnuto ${pc} % · ${starsHTML(t.stars || 0)}` : 'Zatím nezkoušeno'}</span></div><div class="row wrap mt-acts"><button class="pill" data-act="${A}How" data-id="${id}">${ic('book')} Jak na to</button><button class="btn sm" data-act="${A}Go" data-id="${id}">Procvičit</button></div></div>`;
  };
  function nowCard(p, g) {
    const now = g.now && TOP[g.now.id] ? g.now : null;
    if (now) return `<div class="card czwhere"><h3>${C.txt.now}${esc(TOP[now.id].t)}</h3>${now.note ? `<p class="small mut">${esc(now.note)}</p>` : ''}<div class="row wrap" style="margin-top:10px"><button class="btn" data-act="${A}Go" data-id="${now.id}">${ic('next')} Procvičit</button><button class="pill" data-act="${A}How" data-id="${now.id}">${ic('book')} Jak na to</button><button class="pill" data-act="${A}Test" data-id="${now.id}">${ic('check')} Test</button><button class="pill" data-act="${A}NowOff">Změnit</button>${typeof Foto !== 'undefined' ? Foto.btn(C.id, 'Vyfotit úlohu') : ''}</div></div>`;
    return `<div class="card czwhere"><h3>${C.txt.whereH}</h3><p class="small mut">${C.txt.whereP}</p>
      <div class="row" style="margin-top:10px;gap:8px"><input class="inp" id="czWhere" placeholder="${C.txt.ph}" autocomplete="off"><button class="btn" data-act="${A}Find">Najít</button></div><div id="czFound"></div>
      ${typeof Foto !== 'undefined' ? `<div style="margin-top:10px">${Foto.btn(C.id, 'Vyfotit úlohu ze sešitu – poznám téma')}</div>` : ''}
      <p class="small mut" style="margin-top:10px">Nebo vyber rovnou:</p><div class="chips cztops">${Object.keys(TOP).map(id => `<button class="pill" data-act="${A}Now" data-id="${id}">${esc(TOP[id].t)}</button>`).join('')}</div></div>`;
  }
  function vHome(p) {
    const g = cp(p.id), tx = todayXP(p), goal = p.goal || 20;
    let h = `<section class="today mhero czhero"><div class="today-art">${heroArt()}<span class="sign">${C.txt.sign}</span></div><div class="today-body"><div class="today-top"><div><h2>${C.txt.heroH} – ${esc(p.name)}</h2><p>${C.txt.heroP}</p></div>${ring(Math.min(1, tx / goal), tx, goal)}</div>
      <div class="acts"><button class="btn" data-act="${A}Mix">${ic('spark')} Míchané procvičování</button><button class="btn tr" data-act="tab" data-tab="${T3[1]}">${ic('check')} Test</button></div></div></section>`;
    h += nowCard(p, g);
    h += `<div style="margin-top:12px">${nSeg(p)}</div>`;
    CHS.forEach(c => { h += `<div class="mch"><h2>${esc(c.t)}</h2><p class="mut small">${esc(c.d)}</p></div><div class="mtopics">${c.topics.map(id => topicCard(g, id)).join('')}</div>`; });
    return h;
  }
  function vTest(p) {
    const g = cp(p.id), ts = g.tests.slice().reverse(), now = g.now && TOP[g.now.id] ? g.now.id : null;
    return `<h1 class="ph1">Test z češtiny</h1><div class="card"><p>Otázky bez nápovědy, výsledek se ukáže až na konci – se známkou a vysvětlením u každé odpovědi. Během testu se můžeš vracet zpět.</p>${nSeg(p)}
      <div class="row wrap" style="margin-top:12px">${now ? `<button class="btn" data-act="${A}Test" data-id="${now}">${ic('check')} Test: ${esc(TOP[now].t)}</button>` : ''}<button class="btn${now ? ' ghost' : ''}" data-act="${A}Test">${ic('check')} Test ze všeho</button></div>
      <p class="small mut" style="margin-top:10px">Test z jednoho tématu spustíš i u tématu na stránce Témata.</p></div>
      <h2 style="margin-top:20px">Moje testy</h2>${ts.length ? `<div class="thist">${ts.map(t => `<div class="trow"><span class="grade sm g${t.grade}">${t.grade}</span><span class="grow"><b>${t.pts} z ${t.max} bodů${t.topic && TOP[t.topic] ? ' · ' + esc(TOP[t.topic].t) : ''}</b><span class="mut small">${esc(ago(t.at))}</span></span></div>`).join('')}</div>` : '<p class="mut">Zatím žádný test.</p>'}`;
  }
  function vSheet() {
    return `<h1 class="ph1">Tahák z češtiny</h1><p class="mut">Pravidla na jednom místě. U každého tématu najdeš příklady a procvičování.</p><div class="sheet">${CHS.map(c => c.topics.map(id => `<section class="card"><h3>${esc(TOP[id].t)}</h3><ul class="mrules">${TOP[id].rules.map(r => `<li>${r}</li>`).join('')}</ul><button class="pill" data-act="${A}Go" data-id="${id}">${ic('next')} Procvičit</button></section>`).join('')).join('')}</div>`;
  }
  function setNow(id, note) { const p = CUR(), g = cp(p.id); g.now = id ? { id, note: note || '', at: Date.now() } : null; g.updatedAt = Date.now(); save(); renderTab(); }
  const acts = {
    [A + 'Go']: el => practice(el.dataset.id),
    [A + 'How']: el => howTo(el.dataset.id),
    [A + 'Mix']: () => mix(),
    [A + 'Test']: el => test(el.dataset.id || null),
    [A + 'Now']: el => setNow(el.dataset.id, ($('#czWhere') || {}).value || ''),
    [A + 'NowOff']: () => setNow(null),
    [A + 'Find']: () => {
      const v = ($('#czWhere') || {}).value || '', ids = findTopics(v), box = $('#czFound'); if (!box) return;
      box.innerHTML = !v.trim() ? `<p class="small mut">${C.txt.empty}</p>` : ids.length ? `<p class="small" style="margin-top:8px">${C.txt.found}</p><div class="chips">${ids.map(id => `<button class="btn sm" data-act="${A}Now" data-id="${id}">${esc(TOP[id].t)}</button>`).join('')}</div>` : `<p class="small mut" style="margin-top:8px">Tohle jsem nepoznal${/\d/.test(v) ? ' – čísla stránek neznám' : ''}. Vyber téma ze seznamu níže.</p>`;
    }
  };
  function summary(p) {
    const g = S.progress[p.id + '_' + C.id], ids = Object.keys(TOP);
    if (!g || !g.topics) return { started: false, pct: 0, done: 0, total: ids.length, now: null, test: null };
    const done = ids.filter(id => (g.topics[id] || {}).stars >= 2).length, lt = (g.tests || [])[(g.tests || []).length - 1];
    return { started: Object.keys(g.topics).length > 0, pct: Math.round(100 * done / ids.length), done, total: ids.length, now: g.now && TOP[g.now.id] ? TOP[g.now.id].t : null, test: lt ? lt.grade : null };
  }
  return {
    tabs, badge, acts, summary, views: { [T3[0]]: vHome, [T3[1]]: vTest, [T3[2]]: vSheet }, isTab: t => T3.includes(t), id: C.id,
    findTopics, TOP, practice, howTo, isOpen: () => !!SE, chapterOf: id => (CHS.find(c => c.topics.includes(id)) || {}).t || '',
    _: { TOP, itemsFor, findTopics, whyNot, se: () => SE, all: C.all, gen: { gVzory, gAdj, gDruhyPJ } }
  };
  }
  const seven = build({ id: 'cz', A: 'cz', TOP: TOP7, CHS: CHS7, KEYS: KEYS7, tabs: ['chome', 'ctest', 'csheet'],
    badge: () => '<span class="mbadge czb" aria-hidden="true">Č</span>',
    all: () => [].concat(PADY, TELO, ME, CAPS, SZ, SHODA, DRUHY, VETY, PODM, CLEN),
    txt: { sign: '7. ročník', heroH: 'Čeština', heroP: 'Pravopis, tvarosloví a skladba podle učebnice Český jazyk 7. U každé otázky se dozvíš, proč se to tak píše.', now: 'Teď ve škole: ', whereH: 'Kde teď v češtině jste?', whereP: 'Napiš, co právě berete (třeba „pády“, „vzory“, „mě, mně“), a aplikace to nabídne k procvičení.', ph: 'např. koncovky přídavných jmen', empty: 'Napiš, co právě berete.', found: 'Berete tohle? Klepni na téma:', testAll: 'Test z češtiny' } });
  const adult = build({ id: 'cd', A: 'cd', TOP: TOPD, CHS: CHSD, KEYS: KEYSD, tabs: ['dhome', 'dtest', 'dsheet'],
    badge: () => '<span class="mbadge cdb" aria-hidden="true">Č+</span>',
    all: () => [].concat(VYJM, VZK, BJE, UU, NN, JSI, JI, CISL, PRED, SPIS, CARKY, CAPS_D, SHODA_D, PODM_D, PADY, TELO, ME, CAPS, SZ, SHODA, DRUHY, VETY, PODM, CLEN),
    txt: { sign: 'pro dospělé', heroH: 'Čeština pro dospělé', heroP: 'Celkové opakování všeho podstatného: pravopis, správné tvary, čárky a mluvnice. U každé otázky vysvětlení, proč se to tak píše.', now: 'Teď opakuji: ', whereH: 'Co si chcete zopakovat?', whereP: 'Napište, s čím si nejste jistí (třeba „čárky“, „vyjmenovaná slova“, „jsi, nebo si“), a aplikace to nabídne k procvičení.', ph: 'např. čárky ve větě', empty: 'Napište, co chcete zopakovat.', found: 'Myslíte tohle? Klepněte na téma:', testAll: 'Velký test – celkové opakování' } });
  return { seven, adult };
})();
const CESTINA = CZ_ALL.seven, CESTINA_D = CZ_ALL.adult;

