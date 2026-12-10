/* Jazykový expres – Čeština pro 7. ročník ZŠ
   Podle učebnice a pracovních sešitů Český jazyk 7 (Nová škola): tvarosloví, pravopis, skladba.
   U každé otázky je vysvětlení, proč se to tak píše. Vše funguje offline. */
'use strict';
const CESTINA = (() => {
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
    if (t === 'podm' && /bysme|by jsme|by jsi|by si|by ste|bysťe|by jste/.test(v)) return `tvar „${v}“ je nespisovný`;
    return '';
  }

  /* ===================== témata ===================== */
  const TOP = {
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
  const CHS = [
    { t: 'Podstatná jména', d: 'Pády, vzory, druhy a části těla', topics: ['pady', 'vzory', 'druhypj', 'telo'] },
    { t: 'Přídavná jména, zájmena, slovesa', d: 'Koncovky, mě/mně, bychom', topics: ['adj', 'me', 'podm', 'druhy'] },
    { t: 'Pravopis', d: 'Velká písmena, s/z/vz, shoda', topics: ['caps', 'sz', 'shoda'] },
    { t: 'Skladba', d: 'Věty a větné členy', topics: ['vety', 'clen'] }
  ];
  /* „Kde jste?“ – slova, podle kterých poznáme téma */
  const KEYS = {
    pady: ['pád', 'pady', 'pádov'], vzory: ['vzor', 'skloňov'], druhypj: ['druhy podstatn', 'konkrétn', 'abstraktn', 'pomnož', 'hromadn', 'látkov', 'obecn'],
    telo: ['část', 'těla', 'nohama', 'nohami', 'koleny', 'očima', 'rukama', 'rameny'], adj: ['přídavn', 'koncovk', 'mladý', 'jarní', 'otcův', 'matčin', 'přivlastňovac'],
    me: ['=mě', '=mně', '=mne', 'zájmen'], caps: ['velk', 'písmen', 'vlastní názv', 'názvy'], shoda: ['shod', 'příčest'], sz: ['s/z', 's a z', 'z a s', 's, z', 's,z', 'předpon', 'předlož', '=vz', '=sz'],
    druhy: ['slovní druh', 'druhy slov', 'ohebn', 'neohebn', 'slovní druhy'], vety: ['druhy vět', 'postoj', 'oznamovac', 'tázac', 'rozkazovac', 'přac', 'zvolac'],
    clen: ['podmět', 'přísud', 'větné člen', 'větný člen', 'skladb', 'jednočlen', 'dvojčlen'], podm: ['podmiňovac', 'bychom', 'byste', 'bysme']
  };
  const strip = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  /* klíč začínající „=“ musí být celé slovo (krátká slova jako mě, vz) */
  const hasWord = (t, w) => new RegExp('(^|[^a-z0-9áčďéěíňóřšťúůýž])' + w.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '($|[^a-z0-9áčďéěíňóřšťúůýž])').test(t);
  function findTopics(text) {
    const t = text.toLowerCase(), ts = strip(text), sc = {};
    for (const [id, ks] of Object.entries(KEYS)) for (const k of ks) if (k[0] === '=' ? hasWord(t, k.slice(1)) : t.includes(k) || ts.includes(strip(k))) sc[id] = (sc[id] || 0) + k.length;
    for (const [id, T] of Object.entries(TOP)) if (ts.includes(strip(T.t).slice(0, 8))) sc[id] = (sc[id] || 0) + 10;
    return Object.entries(sc).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 4);
  }
  function itemsFor(id, n) {
    const T = TOP[id], out = [], seen = new Set();
    if (T.items) { for (const it of shuffle(T.items)) { if (out.length >= n) break; out.push(it); } while (out.length < n) out.push(P(T.items)); return out; }
    for (let i = 0; out.length < n && i < n * 20; i++) { const it = T.gen(); if (!seen.has(it.k)) { seen.add(it.k); out.push(it); } }
    while (out.length < n) out.push(T.gen());
    return out;
  }

  /* ===================== postup ===================== */
  function cp(pid) { const k = pid + '_cz'; if (!S.progress[k]) S.progress[k] = { pid, lang: 'cz', topics: {}, tests: [], now: null, updatedAt: 0 }; const g = S.progress[k]; g.topics = g.topics || {}; g.tests = g.tests || []; return g; }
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
    addXP(p, xp); p.stats = p.stats || {}; p.stats.cz = (p.stats.cz || 0) + 1; touch(p); g.updatedAt = Date.now(); save();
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
    openSE({ kind: 'test', topic: id || null, title: id ? 'Test: ' + TOP[id].t : 'Test z češtiny', items });
  }
  function howTo(id) {
    const T = TOP[id], ex = itemsFor(id, 3);
    openDlg(`<h2>${esc(T.t)}</h2><ul class="mrules">${T.rules.map(r => `<li>${r}</li>`).join('')}</ul><h3 style="margin-top:12px">Příklady</h3><ul class="mrules">${ex.map(it => `<li>${qHTML(it, it.a, 'ok')} <span class="mut small">– ${it.w}</span></li>`).join('')}</ul><div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="czHowGo">Procvičit</button></div>`, d => { $('#czHowGo', d).onclick = () => { closeDlg(); practice(id); }; }, T.t);
  }

  /* ===================== obrazovky ===================== */
  const tabs = [['chome', 'book', 'Témata'], ['ctest', 'check', 'Test'], ['csheet', 'chat', 'Tahák'], ['family', 'people', 'Rodina'], ['me', 'user', 'Já']];
  const badge = () => `<span class="mbadge czb" aria-hidden="true">Č</span>`;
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
    return `<div class="mtopic"><div class="grow"><b>${esc(T.t)}</b><span class="mut small">${esc(T.d)}</span><div class="mbar" role="img" aria-label="Zvládnuto ${pc} %"><i style="width:${pc}%"></i></div><span class="mut small">${t && t.n ? `Zvládnuto ${pc} % · ${starsHTML(t.stars || 0)}` : 'Zatím nezkoušeno'}</span></div><div class="row wrap mt-acts"><button class="pill" data-act="czHow" data-id="${id}">${ic('book')} Jak na to</button><button class="btn sm" data-act="czGo" data-id="${id}">Procvičit</button></div></div>`;
  };
  function nowCard(p, g) {
    const now = g.now && TOP[g.now.id] ? g.now : null;
    if (now) return `<div class="card czwhere"><h3>Teď ve škole: ${esc(TOP[now.id].t)}</h3>${now.note ? `<p class="small mut">${esc(now.note)}</p>` : ''}<div class="row wrap" style="margin-top:10px"><button class="btn" data-act="czGo" data-id="${now.id}">${ic('next')} Procvičit</button><button class="pill" data-act="czHow" data-id="${now.id}">${ic('book')} Jak na to</button><button class="pill" data-act="czTest" data-id="${now.id}">${ic('check')} Test</button><button class="pill" data-act="czNowOff">Změnit</button>${typeof Foto !== 'undefined' ? Foto.btn('cz', 'Vyfotit úlohu') : ''}</div></div>`;
    return `<div class="card czwhere"><h3>Kde teď v češtině jste?</h3><p class="small mut">Napiš, co právě berete (třeba „pády“, „vzory“, „mě, mně“), a aplikace to nabídne k procvičení.</p>
      <div class="row" style="margin-top:10px;gap:8px"><input class="inp" id="czWhere" placeholder="např. koncovky přídavných jmen" autocomplete="off"><button class="btn" data-act="czFind">Najít</button></div><div id="czFound"></div>
      ${typeof Foto !== 'undefined' ? `<div style="margin-top:10px">${Foto.btn('cz', 'Vyfotit úlohu ze sešitu – poznám téma')}</div>` : ''}
      <p class="small mut" style="margin-top:10px">Nebo vyber rovnou:</p><div class="chips cztops">${Object.keys(TOP).map(id => `<button class="pill" data-act="czNow" data-id="${id}">${esc(TOP[id].t)}</button>`).join('')}</div></div>`;
  }
  function vHome(p) {
    const g = cp(p.id), tx = todayXP(p), goal = p.goal || 20;
    let h = `<section class="today mhero czhero"><div class="today-art">${heroArt()}<span class="sign">7. ročník</span></div><div class="today-body"><div class="today-top"><div><h2>Čeština – ${esc(p.name)}</h2><p>Pravopis, tvarosloví a skladba podle učebnice Český jazyk 7. U každé otázky se dozvíš, proč se to tak píše.</p></div>${ring(Math.min(1, tx / goal), tx, goal)}</div>
      <div class="acts"><button class="btn" data-act="czMix">${ic('spark')} Míchané procvičování</button><button class="btn tr" data-act="tab" data-tab="ctest">${ic('check')} Test</button></div></div></section>`;
    h += nowCard(p, g);
    h += `<div style="margin-top:12px">${nSeg(p)}</div>`;
    CHS.forEach(c => { h += `<div class="mch"><h2>${esc(c.t)}</h2><p class="mut small">${esc(c.d)}</p></div><div class="mtopics">${c.topics.map(id => topicCard(g, id)).join('')}</div>`; });
    return h;
  }
  function vTest(p) {
    const g = cp(p.id), ts = g.tests.slice().reverse(), now = g.now && TOP[g.now.id] ? g.now.id : null;
    return `<h1 class="ph1">Test z češtiny</h1><div class="card"><p>Otázky bez nápovědy, výsledek se ukáže až na konci – se známkou a vysvětlením u každé odpovědi. Během testu se můžeš vracet zpět.</p>${nSeg(p)}
      <div class="row wrap" style="margin-top:12px">${now ? `<button class="btn" data-act="czTest" data-id="${now}">${ic('check')} Test: ${esc(TOP[now].t)}</button>` : ''}<button class="btn${now ? ' ghost' : ''}" data-act="czTest">${ic('check')} Test ze všeho</button></div>
      <p class="small mut" style="margin-top:10px">Test z jednoho tématu spustíš i u tématu na stránce Témata.</p></div>
      <h2 style="margin-top:20px">Moje testy</h2>${ts.length ? `<div class="thist">${ts.map(t => `<div class="trow"><span class="grade sm g${t.grade}">${t.grade}</span><span class="grow"><b>${t.pts} z ${t.max} bodů${t.topic && TOP[t.topic] ? ' · ' + esc(TOP[t.topic].t) : ''}</b><span class="mut small">${esc(ago(t.at))}</span></span></div>`).join('')}</div>` : '<p class="mut">Zatím žádný test.</p>'}`;
  }
  function vSheet() {
    return `<h1 class="ph1">Tahák z češtiny</h1><p class="mut">Pravidla na jednom místě. U každého tématu najdeš příklady a procvičování.</p><div class="sheet">${CHS.map(c => c.topics.map(id => `<section class="card"><h3>${esc(TOP[id].t)}</h3><ul class="mrules">${TOP[id].rules.map(r => `<li>${r}</li>`).join('')}</ul><button class="pill" data-act="czGo" data-id="${id}">${ic('next')} Procvičit</button></section>`).join('')).join('')}</div>`;
  }
  function setNow(id, note) { const p = CUR(), g = cp(p.id); g.now = id ? { id, note: note || '', at: Date.now() } : null; g.updatedAt = Date.now(); save(); renderTab(); }
  const acts = {
    czGo: el => practice(el.dataset.id),
    czHow: el => howTo(el.dataset.id),
    czMix: () => mix(),
    czTest: el => test(el.dataset.id || null),
    czNow: el => setNow(el.dataset.id, ($('#czWhere') || {}).value || ''),
    czNowOff: () => setNow(null),
    czFind: () => {
      const v = ($('#czWhere') || {}).value || '', ids = findTopics(v), box = $('#czFound'); if (!box) return;
      box.innerHTML = !v.trim() ? '<p class="small mut">Napiš, co právě berete.</p>' : ids.length ? `<p class="small" style="margin-top:8px">Berete tohle? Klepni na téma:</p><div class="chips">${ids.map(id => `<button class="btn sm" data-act="czNow" data-id="${id}">${esc(TOP[id].t)}</button>`).join('')}</div>` : `<p class="small mut" style="margin-top:8px">Tohle jsem nepoznal${/\d/.test(v) ? ' – čísla stránek neznám' : ''}. Vyber téma ze seznamu níže.</p>`;
    }
  };
  function summary(p) {
    const g = S.progress[p.id + '_cz'], ids = Object.keys(TOP);
    if (!g || !g.topics) return { started: false, pct: 0, done: 0, total: ids.length, now: null, test: null };
    const done = ids.filter(id => (g.topics[id] || {}).stars >= 2).length, lt = (g.tests || [])[(g.tests || []).length - 1];
    return { started: Object.keys(g.topics).length > 0, pct: Math.round(100 * done / ids.length), done, total: ids.length, now: g.now && TOP[g.now.id] ? TOP[g.now.id].t : null, test: lt ? lt.grade : null };
  }
  return {
    tabs, badge, acts, summary, views: { chome: vHome, ctest: vTest, csheet: vSheet }, isTab: t => ['chome', 'ctest', 'csheet'].includes(t),
    findTopics, TOP, practice, howTo, isOpen: () => !!SE, chapterOf: id => (CHS.find(c => c.topics.includes(id)) || {}).t || '',
    _: { TOP, itemsFor, findTopics, whyNot, se: () => SE, all: () => [].concat(PADY, TELO, ME, CAPS, SZ, SHODA, DRUHY, VETY, PODM, CLEN), gen: { gVzory, gAdj, gDruhyPJ } }
  };
})();
