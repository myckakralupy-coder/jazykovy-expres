/* Jazykový expres – Dějepis pro 7. ročník ZŠ: středověk a raný novověk
   Podle učebnice Dějepis 7 – Středověk a raný novověk (SPN) a jejího obsahu:
   úvod do středověku, raný středověk, vrcholný a pozdní středověk, raný novověk.
   U každé otázky je vysvětlení, u špatné odpovědi i to, kdo nebo co to doopravdy bylo. Vše funguje offline. */
'use strict';
const DEJEPIS = (() => {
  const { P, shuffle, bank, build } = QUIZ;
  const B = (t, task, text) => bank(t, task, text, { sh: true });
  const Q = 'Vyber správnou odpověď.', D = 'Doplň.';

  /* ===================== I. Úvod do středověku ===================== */
  const OBDOBI = B('obdobi', Q, `
Kterou událostí začíná středověk? | zánik Západořímské říše/narození Krista/dobytí Konstantinopole/objevení Ameriky | zánik Západořímské říše | Roku 476 sesadil germánský vojevůdce Odoakar posledního západořímského císaře. Tím končí starověk a začíná středověk.
Ve kterém roce zanikla Západořímská říše? | 375/476/800/1453 | 476 | Rok 476 je hranice mezi starověkem a středověkem.
Kterou událostí se nejčastěji ukončuje středověk? | objevení Ameriky/bitva na Bílé hoře/korunovace Karla Velikého/upálení Jana Husa | objevení Ameriky | Roku 1492 doplul Kolumbus do Ameriky a začíná novověk. Někdy se za konec středověku bere i dobytí Konstantinopole roku 1453.
Jak dlouho zhruba trval středověk? | asi 300 let/asi 500 let/asi 1000 let/asi 2000 let | asi 1000 let | Od roku 476 do roku 1492 uplynulo zhruba tisíc let.
Na jaká tři období dělíme středověk? | raný, vrcholný a pozdní/starý, střední a nový/pravěk, starověk a novověk/románský, gotický a renesanční | raný, vrcholný a pozdní | Raný středověk zhruba 5.–11. století, vrcholný 12.–13. století, pozdní 14.–15. století.
Kdy zhruba trval raný středověk? | 5.–11. století/12.–13. století/14.–15. století/16.–17. století | 5.–11. století | Raný středověk začíná pádem Západořímské říše (476). Některé učebnice ho končí už 10. stoletím.
Kdy zhruba trval pozdní středověk? | 5.–11. století/12.–13. století/14.–15. století/16.–17. století | 14.–15. století | Pozdní středověk je doba Lucemburků, husitů a Jagellonců – 14. a 15. století.
Co zkoumá heraldika? | erby/mince/rodokmeny/pečetě | erby | Heraldika je nauka o erbech – znacích šlechtických rodů, měst a zemí.
Co zkoumá numismatika? | mince/erby/listiny/staré písmo | mince | Numismatika zkoumá mince a platidla.
Co zkoumá genealogie? | rodokmeny/mince/pečetě/erby | rodokmeny | Genealogie zkoumá původ a příbuzenství rodů – rodokmeny.
Co zkoumá sfragistika? | pečetě/mince/erby/rodokmeny | pečetě | Sfragistika je nauka o pečetích, kterými se ověřovaly listiny.
Jak se nazývá věda, která zkoumá hmotné pozůstatky minulosti z vykopávek? | archeologie/heraldika/genealogie/numismatika | archeologie | Archeologové odkrývají a zkoumají to, co lidé zanechali v zemi – stavby, nástroje, hroby.
Co je kronika? | zápis událostí tak, jak šly po sobě/erb šlechtického rodu/listina s pečetí krále/kamenný náhrobek | zápis událostí tak, jak šly po sobě | Kronika je písemný pramen – kronikář zapisoval události v časovém pořadí, třeba Kosmas.
Který z těchto pramenů je hmotný? | meč nalezený při vykopávkách/kronika/listina/pověst | meč nalezený při vykopávkách | Hmotné prameny jsou věci – stavby, nástroje, zbraně, mince. Kronika a listina jsou prameny písemné, pověst je ústní tradice.
Co znamená zkratka n. l.? | našeho letopočtu/nového letopisu/nad lodí/nejnovější léta | našeho letopočtu | Letopočet počítáme od narození Krista: roky před ním jsou př. n. l., roky po něm n. l.
Jak se nazývá období od pádu Západořímské říše do objevení Ameriky? | středověk/starověk/novověk/pravěk | středověk | Středověk leží mezi starověkem a novověkem – odtud jeho název.
Kdy zhruba trval vrcholný středověk? | 12.–13. století/5.–11. století/14.–15. století/16.–17. století | 12.–13. století | Raný středověk je 5.–11. století, vrcholný 12.–13. století a pozdní 14.–15. století.
Co zkoumá diplomatika? | listiny/mince/erby/pečetě | listiny | Listiny jsou úřední písemnosti, třeba o darování půdy. Mince zkoumá numismatika, erby heraldika a pečetě sfragistika.
Ke kterým pramenům patří pověsti? | k ústním/k hmotným/k obrazovým/k úředním listinám | k ústním | Pověsti se dlouho vyprávěly z generace na generaci, než je někdo zapsal.
Od které události počítáme letopočet? | od narození Krista/od založení Říma/od zániku Západořímské říše/od objevení Ameriky | od narození Krista | Roky před ním označujeme př. n. l. (před naším letopočtem), roky po něm n. l. (našeho letopočtu).
`);

  const SPOL = B('spol', Q, `
Jak se nazývá půda, kterou panovník propůjčil šlechtici za věrnost a vojenskou službu? | léno/desátek/robota/úhor | léno | Léno (feudum) dostal vazal od svého pána. Od slova feudum je odvozen název feudalismus.
Kdo byl vazal? | šlechtic, který dostal léno a slíbil pánovi věrnost/poddaný, který pracoval na panském/kněz, který vybíral desátek/kupec, který obchodoval na trhu | šlechtic, který dostal léno a slíbil pánovi věrnost | Vazal přísahal svému pánovi (seniorovi) věrnost a pomoc ve válce, pán mu za to dal léno a ochranu.
Jak se nazýval pán, který léno propůjčoval? | senior/vazal/poddaný/tovaryš | senior | Senior (lenní pán) dával léno, vazal ho přijímal. Nejvyšším seniorem byl panovník.
Kdo patřil ke stavu „těch, kteří se modlí“? | duchovenstvo/šlechta/poddaní/měšťané | duchovenstvo | Středověká společnost měla tři stavy: modlící se (duchovenstvo), bojující (šlechta) a pracující (poddaní).
Kdo patřil ke stavu „těch, kteří bojují“? | šlechta/duchovenstvo/poddaní/měšťané | šlechta | Šlechta měla bránit zemi – bojovat. Za to vlastnila půdu.
Kdo patřil ke stavu „těch, kteří pracují“? | poddaní/šlechta/duchovenstvo/rytíři | poddaní | Poddaní – hlavně rolníci – živili ostatní stavy svou prací.
Jak se nazývala povinná práce poddaných na poli jejich pána? | robota/desátek/léno/clo | robota | Robota byla bezplatná práce na panském. Desátek se odváděl církvi.
Co byl desátek? | desetina úrody nebo výdělku odváděná církvi/daň z obchodu pro krále/práce na panském poli/pokuta za neposlušnost | desetina úrody nebo výdělku odváděná církvi | Desátek – jedna desetina – patřil církvi.
Jak se jmenuje způsob hospodaření, kdy se pole dělí na tři díly – ozim, jař a úhor? | trojpolní systém/lenní systém/cechovní systém/stavovský systém | trojpolní systém | Díly se každý rok střídaly. Půda si tak odpočinula a úroda byla větší.
Co byl úhor? | část pole, která rok odpočívala/obilí zasété na podzim/obilí zasété na jaře/pastvina v lese | část pole, která rok odpočívala | Úhor se neoséval, půda nabírala sílu. Ozim se seje na podzim, jař na jaře.
Čím se živila většina lidí ve středověku? | zemědělstvím/obchodem/řemeslem/hornictvím | zemědělstvím | Velká většina obyvatel žila na vesnicích a obdělávala půdu.
Jak se nazýval obřad, při kterém se mladý šlechtic stal rytířem? | pasování/korunovace/svěcení/křest | pasování | Při pasování dostal panoš od pána úder mečem naplocho na rameno – stal se rytířem.
Kdo byl panoš? | mladík, který sloužil rytíři a učil se na rytíře/sluha na faře/učeň v cechu/vrchní velitel vojska | mladík, který sloužil rytíři a učil se na rytíře | Panoš nosil rytíři zbroj, staral se o koně a učil se boji. Pak mohl být pasován.
Jak se nazývalo rytířské klání? | turnaj/jarmark/procesí/robota | turnaj | Na turnajích rytíři předváděli svou sílu a obratnost, třeba v souboji na koni s kopím.
Na čem byla založena moc šlechty? | na vlastnictví půdy/na obchodu s kořením/na znalosti písma/na řemeslné výrobě | na vlastnictví půdy | Kdo měl půdu, měl i poddané, kteří na ní pracovali a odváděli dávky.
Jak se nazývá znak šlechtického rodu? | erb/pečeť/korouhev/kronika | erb | Erb byl na štítu, praporu i na pečeti. Erby zkoumá heraldika.
Který stav přibyl ve vrcholném středověku k duchovenstvu, šlechtě a poddaným? | měšťané/rytíři/mniši/otroci | měšťané | S rozvojem měst se měšťané – obchodníci a řemeslníci – stali dalším stavem.
Co byla ozim? | obilí zaseté na podzim/obilí zaseté na jaře/pole, které rok odpočívá/dávka pro církev | obilí zaseté na podzim | Ozim přezimuje na poli. Jař se seje na jaře a úhor rok odpočívá.
`);

  const CIRKEV = B('cirkev', Q, `
Kdo stál v čele západní (katolické) církve? | papež/patriarcha/chalífa/císař | papež | Papež sídlí v Římě. V čele východní (pravoslavné) církve stál patriarcha.
Ve kterém roce se křesťanská církev rozdělila na západní a východní? | 1054/962/1095/1415 | 1054 | Roku 1054 došlo k velkému schizmatu (rozkolu): západní církev s papežem v Římě, východní s patriarchou v Konstantinopoli.
Jak se nazývá východní křesťanská církev? | pravoslavná/katolická/evangelická/husitská | pravoslavná | Pravoslavná církev měla centrum v Konstantinopoli. Patří k ní třeba Řekové, Srbové nebo Rusové.
Co znamená heslo benediktinů „Ora et labora“? | Modli se a pracuj/Bůh to chce/Čí panství, toho náboženství/Pravda vítězí | Modli se a pracuj | Benediktini – nejstarší řád na západě – se střídavě modlili a pracovali.
Kde se ve středověku opisovaly knihy? | v klášterech/v tiskárnách/na hradech/v cechovních dílnách | v klášterech | Mniši opisovali knihy ručně v klášterních písárnách – skriptoriích. Tiskárny vznikly až po roce 1450.
Jakým jazykem se na západě sloužily mše a psaly učené knihy? | latinou/řečtinou/staroslověnštinou/arabštinou | latinou | Latina byla jazykem západní církve, vzdělanců i úředních listin.
Kdo byl mnich? | muž, který žil v klášteře podle řádových pravidel/kněz, který vedl farnost/šlechtic sloužící králi/kupec z ciziny | muž, který žil v klášteře podle řádových pravidel | Mniši a jeptišky slibovali chudobu, čistotu a poslušnost. V čele kláštera stál opat.
Kdo stál v čele kláštera? | opat/biskup/papež/purkmistr | opat | Opat (u ženských klášterů abatyše) řídil klášter. Biskup spravoval celé biskupství.
Které řády jsou žebravé? | františkáni a dominikáni/benediktini a cisterciáci/templáři a johanité/jezuité | františkáni a dominikáni | Žebravé řády vznikly ve 13. století, žily v chudobě a kázaly hlavně ve městech.
Jak se nazýval člověk, který nesouhlasil s učením církve? | kacíř/vazal/poutník/mnich | kacíř | Kacíře pronásledovala církev; mnohé odsoudila k smrti upálením.
Jak se nazývá církevní soud, který stíhal kacíře? | inkvizice/koncil/konkordát/kapitula | inkvizice | Inkvizice vyšetřovala a soudila kacíře.
Co je koncil? | sněm nejvyšších církevních představitelů/klášterní knihovna/papežská listina/kostelní věž | sněm nejvyšších církevních představitelů | Na koncilu se rozhodovalo o učení církve – třeba v Kostnici 1414–1418.
Proč byly kláštery důležité pro vzdělanost? | mniši uměli číst a psát, opisovali knihy a učili/kláštery vyráběly zbraně/sídlili v nich králové/obchodovaly s kořením | mniši uměli číst a psát, opisovali knihy a učili | Klášterní školy a knihovny uchovávaly vzdělanost raného středověku.
Jak se nazývá cesta věřících na posvátné místo? | pouť/křížová výprava/procesí/robota | pouť | Poutníci putovali třeba do Říma, do Santiaga de Compostela nebo do Jeruzaléma.
Jaké je pořadí v řádu církve od nejvyššího? | papež – arcibiskup – biskup – kněz/biskup – papež – kněz – arcibiskup/kněz – biskup – arcibiskup – papež/arcibiskup – papež – kněz – biskup | papež – arcibiskup – biskup – kněz | Kněz (farář) se staral o věřící ve farnosti, biskup o celou diecézi.
Jak se nazývá rozdělení církve roku 1054? | schizma/reformace/inkvizice/koncil | schizma | Schizma znamená rozkol. Od té doby jsou katolická a pravoslavná církev oddělené.
`);

  /* ===================== II. Raný středověk ve světě ===================== */
  const STEH = B('steh', Q, `
Který kočovný národ z Asie dal do pohybu stěhování národů? | Hunové/Vikingové/Arabové/Maďaři | Hunové | Hunové vtrhli do Evropy roku 375 a vytlačili germánské kmeny – začalo stěhování národů.
Ve kterém roce vtrhli Hunové do Evropy? | 375/476/622/732 | 375 | Rok 375 je začátek stěhování národů.
Kdo byl nejznámější vládce Hunů? | Attila/Chlodvík/Theodorich/Odoakar | Attila | Attila vedl Huny do západní Evropy. Roku 451 byl poražen na Katalaunských polích.
Kdo sesadil posledního západořímského císaře? | Odoakar/Attila/Alarich/Karel Martel | Odoakar | Germánský vojevůdce Odoakar sesadil roku 476 císaře Romula Augusta.
Jak se jmenoval poslední západořímský císař? | Romulus Augustus/Justinián I./Konstantin Veliký/Theodosius | Romulus Augustus | Byl to ještě chlapec. Odoakar ho roku 476 sesadil.
Kteří Germáni vyplenili roku 410 Řím? | Vizigóti/Vandalové/Hunové/Frankové | Vizigóti | Vizigóti v čele s Alarichem vyplenili Řím roku 410. Vandalové ho vyplenili znovu roku 455.
Od kterého kmene pochází slovo „vandalismus“? | Vandalové/Vizigóti/Hunové/Avaři | Vandalové | Vandalové roku 455 vyplenili Řím. Dnes vandalismus znamená ničení věcí.
Které kmeny se během stěhování národů usadily v Británii? | Anglové a Sasové/Frankové/Vandalové/Langobardi | Anglové a Sasové | Podle Anglů dostala jméno Anglie.
Ve které bitvě byli roku 451 zastaveni Hunové? | na Katalaunských polích/u Poitiers/na řece Lech/u Hastingsu | na Katalaunských polích | Římané se spojenými Germány tam porazili Attilu.
Která část římské říše přečkala stěhování národů? | Východořímská (Byzantská) říše/Západořímská říše/Franská říše/Velkomoravská říše | Východořímská (Byzantská) říše | Východořímská říše vydržela až do roku 1453.
Kde vznikla říše Vandalů? | v severní Africe/v Galii/v Británii/v Čechách | v severní Africe | Vandalové prošli Galií a Hispánií až do severní Afriky, kde založili říši s centrem v Kartágu.
Kdo vládl Ostrogótské říši v Itálii? | Theodorich/Chlodvík/Alarich/Attila | Theodorich | Ostrogót Theodorich ovládl Itálii po Odoakarovi a sídlil v Ravenně.
Kde vznikla říše Vizigótů? | ve Španělsku/v Itálii/v severní Africe/v Británii | ve Španělsku | Vizigóti se usadili nejdřív v jižní Galii a pak na Pyrenejském poloostrově. V Itálii vládli Ostrogóti, v severní Africe Vandalové.
Kdo vedl Vizigóty, když roku 410 vyplenili Řím? | Alarich/Attila/Odoakar/Theodorich | Alarich | Attila byl vládce Hunů, Odoakar sesadil posledního císaře a Theodorich vládl Ostrogótům v Itálii.
Kde založili svou říši Frankové? | v Galii (dnešní Francie)/v Itálii/ve Španělsku/v severní Africe | v Galii (dnešní Francie) | Z Franské říše se později vyvinula Francie a Německo.
`);

  const FRANK = B('frank', Q, `
Kdo sjednotil Franky a přijal křesťanství? | Chlodvík/Karel Veliký/Pipin Krátký/Karel Martel | Chlodvík | Chlodvík se kolem roku 500 nechal pokřtít – získal tím podporu církve.
Z jakého rodu pocházel Chlodvík? | Merovejci/Karlovci/Přemyslovci/Kapetovci | Merovejci | Merovejci byli první franská královská dynastie, po nich vládli Karlovci.
Kdo porazil Araby v bitvě u Poitiers? | Karel Martel/Karel Veliký/Chlodvík/Ota I. Veliký | Karel Martel | Majordomus Karel Martel tím zastavil postup Arabů do Evropy.
Ve kterém roce byla bitva u Poitiers? | 732/800/843/955 | 732 | Roku 732 Frankové zastavili Araby, kteří přišli přes Pyreneje.
Kdo byl majordomus? | správce královského dvora/papežův vyslanec/velitel lodi/vrchní kněz | správce královského dvora | Majordomové měli u Franků větší moc než slabí merovejští králové.
Ve kterém roce byl Karel Veliký korunován císařem? | 800/732/843/962 | 800 | O Vánocích roku 800 ho v Římě korunoval papež Lev III.
Kdo korunoval Karla Velikého na císaře? | papež/byzantský císař/arcibiskup z Mohuče/franští šlechtici | papež | Korunovace v Římě ukázala spojenectví Franků s papežem.
Které město bylo hlavním sídlem Karla Velikého? | Cáchy/Paříž/Řím/Verdun | Cáchy | V Cáchách (dnes Aachen v Německu) postavil palác a kapli, kde je i pohřben.
Jak se nazývá rozkvět vzdělanosti za Karla Velikého? | karolinská renesance/humanismus/reformace/gotika | karolinská renesance | Karel zakládal školy a nechal opisovat knihy – vzniklo i nové, čitelné písmo.
Kterému národu zničil Karel Veliký říši na konci 8. století? | Avarům/Hunům/Arabům/Vikingům | Avarům | Avaři ohrožovali i Slovany. Po jejich porážce se Slované mohli volněji rozvíjet.
Co jsou marky? | pohraniční území říše chráněná vojskem/franské mince/daň z obchodu/královské hrady | pohraniční území říše chráněná vojskem | Marky chránily hranice Franské říše, v čele stál markrabě.
Co rozhodla smlouva ve Verdunu (843)? | rozdělení Franské říše na tři části/korunovaci Karla Velikého/porážku Arabů/vznik Svaté říše římské | rozdělení Franské říše na tři části | Vnuci Karla Velikého si říši rozdělili na západofranskou, středofranskou a východofranskou.
Z které části Franské říše později vzniklo Německo? | z východofranské/ze západofranské/ze středofranské/z Burgundska | z východofranské | Ze západofranské části vznikla Francie.
Z které části Franské říše vznikla Francie? | ze západofranské/z východofranské/ze středofranské/z Lombardie | ze západofranské | Z východofranské vzniklo Německo.
Jak se jmenoval rod Pipina Krátkého a Karla Velikého? | Karlovci/Merovejci/Kapetovci/Otonové | Karlovci | Pipin Krátký sesadil roku 751 posledního Merovejce a stal se králem. Rod dostal jméno podle Karla Martela a Karla Velikého.
Ve kterém roce se Pipin Krátký stal franským králem? | 751/732/800/843 | 751 | Byl majordomem a se souhlasem papeže se stal králem – začala vláda Karlovců. 732 Poitiers, 800 korunovace Karla Velikého, 843 Verdun.
Kdo stál v čele marky? | markrabě/majordomus/kagan/patriarcha | markrabě | Marka bylo pohraniční území, které markrabě se svým vojskem chránil.
`);

  const BYZ = B('byz', Q, `
Jak se jmenovalo hlavní město Byzantské říše? | Konstantinopol/Řím/Ravenna/Antiochie | Konstantinopol | Dříve řecké město Byzantion, dnes Istanbul v Turecku.
Jak se dnes jmenuje bývalá Konstantinopol? | Istanbul/Ankara/Athény/Soluň | Istanbul | Po dobytí Turky roku 1453 se z Konstantinopole stal Istanbul.
Který byzantský císař dal sepsat slavný zákoník? | Justinián I./Konstantin Veliký/Michal III./Karel Veliký | Justinián I. | Justiniánův zákoník shrnul římské právo a ovlivnil právo v celé Evropě.
Jak se nazývá slavný chrám v Konstantinopoli postavený za Justiniána? | chrám Boží moudrosti (Hagia Sofia)/bazilika sv. Petra/katedrála Notre-Dame/chrám sv. Víta | chrám Boží moudrosti (Hagia Sofia) | Chrám má obrovskou kopuli. Po roce 1453 ho Turci přeměnili na mešitu.
Jakým jazykem se v Byzantské říši převážně mluvilo a psalo? | řečtinou/latinou/arabštinou/staroslověnštinou | řečtinou | Úředním jazykem se postupně místo latiny stala řečtina.
Kdy zanikla Byzantská říše? | 1453/476/1054/1204 | 1453 | Roku 1453 dobyli Konstantinopol osmanští Turci.
Kdo dobyl Konstantinopol roku 1453? | osmanští Turci/Arabové/křižáci/Mongolové | osmanští Turci | Vedl je sultán Mehmed II.
Co je ikona? | malovaný obraz světce na dřevěné desce/kruhové okno v kostele/kniha zákonů/kamenná socha | malovaný obraz světce na dřevěné desce | Ikony jsou typické pro byzantské a pravoslavné umění.
Jaké umění je typické pro Byzanc? | mozaiky a ikony/vitráže a rozety/sgrafita/gotické madony | mozaiky a ikony | Mozaiky se skládaly z barevných kamínků a sklíček, často na zlatém pozadí.
Který byzantský císař poslal na Velkou Moravu Konstantina a Metoděje? | Michal III./Justinián I./Konstantin Veliký/Mehmed II. | Michal III. | Vyhověl tak prosbě velkomoravského knížete Rostislava.
Kdo stál v čele východní církve? | patriarcha/papež/chalífa/opat | patriarcha | Konstantinopolský patriarcha. Od roku 1054 se východní a západní církev rozešly.
Proč byla Byzantská říše bohatá? | ležela na obchodních cestách mezi Evropou a Asií/měla zlaté doly v Americe/vybírala desátky v celé Evropě/vyráběla střelný prach | ležela na obchodních cestách mezi Evropou a Asií | Přes Konstantinopol proudilo hedvábí, koření i drahé kovy.
Co chtěl obnovit císař Justinián I.? | římskou říši v jejích starých hranicích/Franskou říši/Sámovu říši/olympijské hry | římskou říši v jejích starých hranicích | Jeho vojska dobyla zpět Itálii, severní Afriku i část Španělska, ale natrvalo to říše neudržela.
Jak vypadají typické byzantské stavby? | mají kopule a uvnitř mozaiky/mají lomené oblouky a vitráže/jsou celé ze dřeva/mají arkády a sgrafita | mají kopule a uvnitř mozaiky | Nejslavnější je chrám Boží moudrosti (Hagia Sofia) s obrovskou kopulí. Lomené oblouky jsou gotika, sgrafita renesance.
`);

  const ARAB = B('arab', Q, `
Kdo založil islám? | Mohamed/Saladin/Harún ar-Rašíd/Sulejman I. Nádherný | Mohamed | Mohamed (asi 570–632) hlásal víru v jediného Boha – Alláha.
Ve kterém městě se Mohamed narodil? | v Mekce/v Medině/v Jeruzalémě/v Bagdádu | v Mekce | Mekka je nejposvátnější město islámu, muslimové do ní putují.
Jak se nazývá Mohamedův odchod z Mekky do Mediny? | hidžra/ramadán/džihád/minaret | hidžra | Hidžra roku 622 – od ní počítají muslimové svůj letopočet.
Od kterého roku počítají muslimové svůj letopočet? | 622/570/632/732 | 622 | Roku 622 odešel Mohamed z Mekky do Mediny (hidžra).
Jak se jmenuje posvátná kniha islámu? | Korán/Bible/Tóra/Talmud | Korán | Korán obsahuje zjevení, která podle muslimů dostal Mohamed od Boha.
Jak se nazývá muslimská modlitebna? | mešita/synagoga/katedrála/rotunda | mešita | Ke mešitě patří minaret – věž, odkud se svolává k modlitbě.
Co je minaret? | věž mešity, odkud se svolává k modlitbě/posvátná kniha muslimů/arabský vládce/postní měsíc | věž mešity, odkud se svolává k modlitbě | Z minaretu svolává muezzin věřící k modlitbě.
Jak se nazýval Mohamedův nástupce a vládce Arabů? | chalífa/sultán/car/patriarcha | chalífa | Chalífové vládli arabské říši po Mohamedově smrti. Sultán je titul tureckých vládců.
Jak se nazývá postní měsíc muslimů? | ramadán/hidžra/Korán/šaría | ramadán | Během ramadánu muslimové od východu do západu slunce nejedí a nepijí.
Kolikrát denně se má muslim modlit? | pětkrát/třikrát/jednou/sedmkrát | pětkrát | Modlitba pětkrát denně je jedním z pěti pilířů islámu.
Kam pronikli Arabové roku 711? | na Pyrenejský poloostrov/do Británie/do Čech/do Skandinávie | na Pyrenejský poloostrov | Ovládli většinu dnešního Španělska a Portugalska. Vytlačeni byli až roku 1492.
Kde Frankové zastavili postup Arabů do Evropy roku 732? | u Poitiers/u Vídně/u Hastingsu/na Lechu | u Poitiers | Arabské vojsko tam porazil Karel Martel.
Které číslice používáme díky Arabům? | arabské číslice 1, 2, 3…/římské číslice I, II, III…/řecká písmena/runy | arabské číslice 1, 2, 3… | Arabové je převzali z Indie i s nulou a předali Evropě.
Kterou dovednost převzali Arabové od Číňanů a přinesli do Evropy? | výrobu papíru/knihtisk/stavbu katedrál/hlaholici | výrobu papíru | Papír byl levnější než pergamen. Knihtisk vynalezl až Gutenberg kolem roku 1450.
Co je Mekka pro muslimy? | nejposvátnější město, cíl poutí/hlavní město Byzance/sídlo papeže/přístav na Sicílii | nejposvátnější město, cíl poutí | Pouť do Mekky má každý muslim podniknout aspoň jednou za život.
Kolik pilířů (hlavních povinností) má islám? | pět/tři/sedm/deset | pět | Vyznání víry, modlitba pětkrát denně, almužna, půst v ramadánu a pouť do Mekky.
Která území dobyli Arabové po Mohamedově smrti? | Blízký východ, severní Afriku a Pyrenejský poloostrov/Skandinávii/Britské ostrovy/celou Franskou říši | Blízký východ, severní Afriku a Pyrenejský poloostrov | Ve Franské říši je roku 732 zastavil Karel Martel u Poitiers.
Odkud převzali Arabové číslice s nulou? | z Indie/z Číny/z Říma/z Řecka | z Indie | Arabové je přinesli do Evropy, proto jim říkáme arabské. Římané nulu neznali.
`);

  const EVR10 = B('evr10', Q, `
Kdo porazil Maďary na řece Lech roku 955? | Ota I. Veliký/Karel Veliký/Štěpán I./Vilém Dobyvatel | Ota I. Veliký | Pomáhalo mu i české vojsko knížete Boleslava I. Maďaři pak přestali s nájezdy a usadili se.
Ve kterém roce byl Ota I. korunován císařem? | 962/800/955/1066 | 962 | Rokem 962 začíná Svatá říše římská.
Jak se nazývala říše, jejímž císařem se stal roku 962 Ota I.? | Svatá říše římská/Byzantská říše/Franská říše/Velkomoravská říše | Svatá říše římská | Později se jí říkalo Svatá říše římská národa německého. Patřily k ní i české země.
Kdo byl prvním uherským králem? | Štěpán I./Matyáš Korvín/Ludvík Jagellonský/Arpád | Štěpán I. | Štěpán přijal křesťanství a kolem roku 1000 byl korunován králem.
Odkud přišli Staří Maďaři do Panonie? | z východoevropských stepí/ze Skandinávie/z Arábie/z Itálie | z východoevropských stepí | Kočovní Maďaři se koncem 9. století usadili v Panonii (dnešní Maďarsko) a vyvrátili Velkou Moravu.
Jak se jmenoval první historicky známý polský panovník? | Měšek I./Boleslav Chrabrý/Kazimír Veliký/Vladislav Jagello | Měšek I. | Měšek z rodu Piastovců přijal roku 966 křest.
Která česká kněžna byla manželkou Měška I. a přispěla ke křtu Polska? | Doubravka/Ludmila/Drahomíra/Libuše | Doubravka | Doubravka byla dcerou knížete Boleslava I.
Který kyjevský kníže přijal roku 988 křesťanství z Byzance? | Vladimír I./Ivan IV. Hrozný/Rurik/Jaroslav Moudrý | Vladimír I. | Proto se na Rusi ujalo pravoslaví a písmo vzniklé z cyrilice.
Jak se jinak nazývali Vikingové? | Normané/Maďaři/Avaři/Frankové | Normané | Normané – „severští lidé“ – připluli ze Skandinávie.
Odkud pocházeli Vikingové? | ze Skandinávie/z Arábie/z Panonie/z Itálie | ze Skandinávie | Z dnešního Norska, Švédska a Dánska podnikali nájezdy i obchodní plavby.
Kdo podle ság doplul kolem roku 1000 k Severní Americe? | Leif Eriksson/Kryštof Kolumbus/Vasco da Gama/Vilém Dobyvatel | Leif Eriksson | Vikingové se dostali přes Island a Grónsko až do Ameriky – asi 500 let před Kolumbem.
Ve kterém roce porazil Vilém Dobyvatel Anglosasy u Hastingsu? | 1066/1054/962/1215 | 1066 | Normanský vévoda Vilém se pak stal anglickým králem.
Odkud pocházel Vilém Dobyvatel? | z Normandie/ze Skandinávie/z Burgundska/ze Skotska | z Normandie | Normandie je kraj na severu Francie, kde se usadili Normané.
Který rod začal roku 987 vládnout ve Francii? | Kapetovci/Karlovci/Merovejci/Tudorovci | Kapetovci | Prvním byl Hugo Kapet. Kapetovci vystřídali Karlovce.
Jaké písmo vzniklo z cyrilice a používá se v Rusku? | azbuka/hlaholice/latinka/runy | azbuka | Cyrilice vznikla v Bulharsku u žáků Konstantina a Metoděje, z ní vychází azbuka.`);

  /* ===================== III. Slované a český stát v raném středověku ===================== */
  const SLOV = B('slov', Q, `
Ve kterém století přišli Slované na naše území? | v 6. století/ve 4. století/v 9. století/v 10. století | v 6. století | Slované přišli v 6. století z oblasti mezi Vislou a Dněprem.
Do které skupiny Slovanů patří Češi? | k západním/k východním/k jižním/k severním | k západním | Západní Slované: Češi, Slováci, Poláci, Lužičtí Srbové.
Ke kterým Slovanům patří Rusové, Ukrajinci a Bělorusové? | k východním/k západním/k jižním/k severním | k východním | Západní jsou Češi, Slováci, Poláci a Lužičtí Srbové, jižní Slovinci, Chorvati, Srbové, Bulhaři.
Které národy patří k jižním Slovanům? | Slovinci, Chorvati, Srbové, Bulhaři/Rusové, Ukrajinci, Bělorusové/Češi, Slováci, Poláci/Maďaři, Rumuni, Albánci | Slovinci, Chorvati, Srbové, Bulhaři | Jižní Slované žijí na Balkáně. Maďaři a Rumuni nejsou Slované.
Který kočovný národ ohrožoval Slovany v 6. a 7. století? | Avaři/Vikingové/Arabové/osmanští Turci | Avaři | Avaři ovládali Panonii a vybírali od Slovanů dávky.
Kdo byl Sámo? | franský kupec, který vedl Slovany proti Avarům/první český kníže/velkomoravský kníže/avarský vládce | franský kupec, který vedl Slovany proti Avarům | Slované si ho zvolili za vůdce kvůli jeho schopnostem.
Kdy vznikla Sámova říše? | kolem roku 623/roku 863/roku 476/roku 935 | kolem roku 623 | Je to první známý státní útvar Slovanů. Po Sámově smrti zanikl.
U kterého hradiště porazil Sámo franské vojsko krále Dagoberta? | Wogastisburg/Mikulčice/Libice/Levý Hradec | Wogastisburg | Kde Wogastisburg ležel, nevíme dodnes.
Ze kterého pramene víme o Sámovi? | z Fredegarovy kroniky/z Kosmovy kroniky/z Dalimilovy kroniky/z Proglasu | z Fredegarovy kroniky | Fredegarova kronika je franský pramen ze 7. století.
Jak se jmenoval slovanský bůh hromu a blesku? | Perun/Thor/Zeus/Jupiter | Perun | Slované byli pohané a uctívali přírodní síly.
Čím se Slované hlavně živili? | zemědělstvím a chovem dobytka/obchodem s kořením/námořním rybolovem/těžbou stříbra | zemědělstvím a chovem dobytka | Pěstovali obilí a luštěniny, chovali dobytek, prasata a drůbež.
Co bylo hradiště? | opevněné sídliště chráněné valem a palisádou/kamenný gotický hrad/klášter mnichů/tržiště ve městě | opevněné sídliště chráněné valem a palisádou | Na hradištích sídlili knížata a byla útočištěm obyvatel v době nebezpečí.
Odkud přišli Slované na naše území? | z oblasti mezi Vislou, Dněprem a Karpaty/ze Skandinávie/ze Střední Asie/z Apeninského poloostrova | z oblasti mezi Vislou, Dněprem a Karpaty | Tam byla jejich pravlast – dnes je to území Polska, Běloruska a Ukrajiny.
Koho Slované na našem území vystřídali? | Germány, hlavně Langobardy, kteří odešli na jih/Kelty, kteří se sem vrátili/Římany, kteří tu měli provincii/Huny, kteří tu zůstali | Germány, hlavně Langobardy, kteří odešli na jih | Langobardi odtáhli do Panonie a potom do Itálie. Slované se usadili v krajích, které se uvolnily.
Kde se Slované u nás nejdřív usazovali? | v úrodných nížinách u řek/vysoko v horách/na mořském pobřeží/v hlubokých lesích na horách | v úrodných nížinách u řek | Hlavně v Polabí, Poohří a na Moravě u řeky Moravy, kde byla dobrá půda a voda.
Jak se nazývá jednoduchá keramika prvních Slovanů u nás? | keramika pražského typu/keramika šňůrová/porcelán/majolika | keramika pražského typu | Jsou to jednoduché nezdobené nádoby, které archeologové poprvé popsali u Prahy.
V jakých obydlích první Slované bydleli? | v polozemnicích – chatách zahloubených do země/v kamenných domech/na hradech/ve stanech z kůží | v polozemnicích – chatách zahloubených do země | Chata měla čtvercový půdorys, dřevěné stěny a střechu a v rohu kamennou pec.
Jak Slované zpočátku pohřbívali zemřelé? | spalovali je a popel ukládali do hrobů/mumifikovali je/stavěli jim pyramidy/ukládali je do katakomb | spalovali je a popel ukládali do hrobů | Těmto hrobům se říká žárové. Později, hlavně s příchodem křesťanství, se mrtví pochovávali do země.
Co byl u Slovanů rod? | skupina příbuzných rodin se společným předkem/svaz několika kmenů/sněm knížat/pohanský chrám | skupina příbuzných rodin se společným předkem | Několik rodů tvořilo kmen, v jehož čele stál kníže.
Kdo stál v čele slovanského kmene? | kníže/kagan/papež/císař | kníže | Kníže velel vojsku a rozhodoval spolu se sněmem svobodných mužů a se stařešiny rodů.
Jak Slované získávali novou půdu na pole? | vypalovali a káceli lesy (žďáření)/vysoušeli moře/kupovali ji od Římanů/dostávali ji od Avarů | vypalovali a káceli lesy (žďáření) | Popel z vypáleného lesa půdu pohnojil. Pole obdělávali dřevěným radlem.
Které plodiny Slované pěstovali? | proso, pšenici, ječmen, žito a luštěniny/brambory a kukuřici/rýži a čaj/cukrovou třtinu a bavlnu | proso, pšenici, ječmen, žito a luštěniny | Brambory a kukuřice přišly do Evropy až z Ameriky po roce 1492.
Který slovanský bůh ochraňoval dobytek? | Veles/Perun/Thor/Mars | Veles | Perun byl bůh hromu a blesku, Svarog bůh nebe a ohně, Mokoš bohyně plodnosti. Thor je germánský a Mars římský bůh.
Kde Slované uctívali své bohy? | v posvátných hájích, u pramenů a na obětištích/v kostelech/v mešitách/v klášterech | v posvátných hájích, u pramenů a na obětištích | Bohům přinášeli oběti. Kostely a kláštery se začaly stavět až s křesťanstvím.
Z jakého jazyka se vyvinula čeština? | z praslovanštiny/z latiny/z němčiny/z maďarštiny | z praslovanštiny | Slované mluvili společným jazykem – praslovanštinou. Z ní se postupně vyvinuly slovanské jazyky.
`);

  const SAMO = B('samo', Q, `
Kdy přišli Slované na naše území? | v 6. století/ve 4. století/v 9. století/v 10. století | v 6. století | Přišli z oblasti mezi Vislou a Dněprem a usadili se na místě, odkud odešli Germáni.
Kdo byli Avaři? | kočovníci z Asie, kteří ovládli Panonii/germánský kmen ze Skandinávie/slovanský kmen z Moravy/franští kupci | kočovníci z Asie, kteří ovládli Panonii | Avaři byli bojovní jezdci. Panonie je nížina v dnešním Maďarsku.
Jak se nazýval vládce Avarů? | kagan/kníže/sultán/papež | kagan | Kagan (chán) byl nejvyšší vládce kočovníků.
Jak Avaři Slovany utiskovali? | vybírali od nich dávky a ve válce je posílali do první řady/zakazovali jim zemědělství/nutili je přijmout křest/brali jim stříbrné doly | vybírali od nich dávky a ve válce je posílali do první řady | Podle Fredegarovy kroniky u Slovanů Avaři i přezimovali a brali jim ženy a dcery.
Kdo se podle Fredegarovy kroniky proti Avarům vzbouřil jako první? | synové Avarů a slovanských žen/franští kupci/byzantští vojáci/germánští Langobardi | synové Avarů a slovanských žen | Nechtěli dál snášet útlak a postavili se proti Avarům.
Kdo byl Sámo? | franský kupec/avarský kagan/český kníže/byzantský císař | franský kupec | Přišel ke Slovanům s dalšími kupci a pomohl jim v boji proti Avarům.
Proč si Slované zvolili Sáma za krále? | osvědčil se jako vůdce v boji proti Avarům/byl synem avarského kagana/poslal ho papež/koupil si trůn | osvědčil se jako vůdce v boji proti Avarům | Podle kroniky byl v boji velmi schopný a statečný.
Kdy vznikla Sámova říše? | kolem roku 623/kolem roku 863/kolem roku 476/kolem roku 935 | kolem roku 623 | Vznikla po vítězném povstání Slovanů proti Avarům.
Jak dlouho Sámo vládl? | asi 35 let/asi 5 let/asi 80 let/jen jeden rok | asi 35 let | Zemřel kolem roku 658.
Kolik měl Sámo podle Fredegarovy kroniky manželek? | 12/1/3/50 | 12 | Byly to Slovanky a měl s nimi 22 synů a 15 dcer.
Se kterým franským králem Sámo válčil? | s Dagobertem I./s Karlem Velikým/s Chlodvíkem/s Otou I. | s Dagobertem I. | Dagobert I. byl franský král z rodu Merovejců.
Co bylo příčinou války Franků se Sámem? | Slované přepadli a oloupili franské kupce/Sámo odmítl přijmout křest/Frankové chtěli dobýt Panonii/Sámo unesl franskou princeznu | Slované přepadli a oloupili franské kupce | Dagobert žádal náhradu a poslal k Sámovi posla.
Jak se jmenoval franský posel, který jednal se Sámem? | Sicharius/Odoakar/Fredegar/Dervan | Sicharius | Jednání skončilo urážkami: posel nazval Slovany psy a Sámo odpověděl, že psi Boží smějí služebníky Boží kousat.
Kde porazil Sámo franské vojsko? | u Wogastisburgu/u Moháče/na řece Lech/na Moravském poli | u Wogastisburgu | Bitva podle kroniky trvala tři dny. Kde Wogastisburg ležel, nevíme dodnes.
Ve kterém roce byla bitva u Wogastisburgu? | 631/623/863/955 | 631 | Frankové byli poraženi a Slované pak sami podnikali nájezdy do franské říše.
Který kníže se po vítězství u Wogastisburgu přidal k Sámovi? | Dervan, kníže Lužických Srbů/Rostislav, kníže Moravanů/Bořivoj, kníže Čechů/Pribina, kníže nitranský | Dervan, kníže Lužických Srbů | Lužičtí Srbové žili na území dnešního východního Německa.
Z jakého pramene víme o Sámově říši? | z Fredegarovy kroniky/z Kosmovy kroniky/z Dalimilovy kroniky/z Kristiánovy legendy | z Fredegarovy kroniky | Je to franská kronika ze 7. století a jediný pramen o Sámovi.
Jak nazývá Fredegarova kronika Slovany? | Vinidové (Venedové)/Germáni/Keltové/Avaři | Vinidové (Venedové) | Frankové Slovanům říkali Vinidové nebo Venedové.
Kde bylo centrum Sámovy říše? | přesně to nevíme, nejspíš v oblasti řeky Moravy/na Pražském hradě/v Krakově/v Konstantinopoli | přesně to nevíme, nejspíš v oblasti řeky Moravy | Historici uvažují o jižní Moravě, Dolním Rakousku nebo jihozápadním Slovensku.
Co se stalo se Sámovou říší po Sámově smrti? | rozpadla se/stala se z ní Velká Morava/připadla Frankům/ovládli ji Turci | rozpadla se | Byl to spíš svaz kmenů, který držel pohromadě hlavně Sámo.
Proč je Sámova říše v dějinách důležitá? | je to první známý státní útvar Slovanů/byla to první křesťanská říše/měla první slovanské písmo/byla největší říší Evropy | je to první známý státní útvar Slovanů | Další velký slovanský stát u nás vznikl až v 9. století – Velká Morava.
Ve které nížině měli Avaři své sídlo? | v Panonii (dnešní Maďarsko)/v Polabí/v Pomoraví/v Pádské nížině | v Panonii (dnešní Maďarsko) | Z Panonie podnikali Avaři nájezdy do okolních zemí a ovládali okolní Slovany.
Kdo byli Frankové? | germánský kmen, který vytvořil velkou říši na západě Evropy/slovanský kmen z Moravy/kočovníci z Asie/obyvatelé Byzance | germánský kmen, který vytvořil velkou říši na západě Evropy | Franská říše ležela na území dnešní Francie a západního Německa. Sámo pocházel od Franků.
Jaký titul dává Sámovi Fredegarova kronika? | král/kníže/císař/kagan | král | Slované si podle kroniky Sáma „zvolili za krále“. Kagan byl vládce Avarů.
Kdo napsal Fredegarovu kroniku? | neznámý franský kronikář, kterému se říká Fredegar/kníže Sámo/kronikář Kosmas/Konstantin a Metoděj | neznámý franský kronikář, kterému se říká Fredegar | Jméno Fredegar dostal autor kroniky až mnohem později. Kosmas psal svou kroniku až o pět set let později.
Jakým jazykem je napsaná Fredegarova kronika? | latinsky/staroslověnsky/česky/řecky | latinsky | Latina byla ve středověku jazykem vzdělanců a kronik v západní Evropě.
Ve kterém století vznikla Fredegarova kronika? | v 7. století/v 9. století/v 12. století/v 14. století | v 7. století | Vznikla ve Franské říši kolem poloviny 7. století, tedy v Sámově době. Kosmova kronika je z 12. století.
Jak dlouho podle kroniky trvala bitva u Wogastisburgu? | tři dny/jeden den/tři týdny/tři měsíce | tři dny | Po třech dnech bojů franské vojsko uteklo a v táboře nechalo zbraně i stany.
Jak dopadla bitva u Wogastisburgu? | Slované zvítězili a Frankové utekli/Frankové zvítězili a Sáma zajali/skončila smírem/obě vojska porazili Avaři | Slované zvítězili a Frankové utekli | Bylo to velké vítězství Sámových Slovanů nad mocnou Franskou říší.
Co podnikali Slované po vítězství u Wogastisburgu? | nájezdy do Franské říše, hlavně do Durynska/výpravy do Byzance/stavbu kamenných kostelů/obchod s Araby | nájezdy do Franské říše, hlavně do Durynska | Durynsko je kraj ve střední části dnešního Německa, tehdy patřilo Frankům.
Kdy zhruba Sámo zemřel? | kolem roku 658/roku 631/kolem roku 623/kolem roku 863 | kolem roku 658 | Králem byl zvolen kolem roku 623 a vládl asi 35 let: 623 + 35 = 658.
Kolik měl Sámo podle Fredegarovy kroniky dětí? | 22 synů a 15 dcer/jen jednoho syna/12 synů/žádné | 22 synů a 15 dcer | Měl je s dvanácti slovanskými manželkami.
Co odpověděl Sámo franskému poslovi, když nazval Slovany psy? | že psi Boží smějí kousat služebníky Boží, kteří jednají proti Bohu/že se Frankům podřídí/že zaplatí za oloupené kupce/že se dá pokřtít | že psi Boží smějí kousat služebníky Boží, kteří jednají proti Bohu | Posel řekl, že křesťané, služebníci Boží, se nemohou přátelit se psy. Po této hádce začala válka.
Kde žili Lužičtí Srbové? | na území dnešního východního Německa/na Balkáně/v Panonii/na Moravě | na území dnešního východního Německa | Jsou to západní Slované a žijí tam dodnes. Nepleť si je se Srby na Balkáně – to jsou jižní Slované.
Na kterém území se Sámova říše nejspíš rozkládala? | na Moravě, na Slovensku a v Dolním Rakousku, možná i v Čechách/v Polsku a v Rusku/ve Francii a v Německu/na Balkáně | na Moravě, na Slovensku a v Dolním Rakousku, možná i v Čechách | Přesné hranice neznáme, protože Fredegarova kronika je nepopisuje.
Jaký útvar byla Sámova říše? | volný svaz slovanských kmenů/pevný stát s úřady a daněmi/provincie Franské říše/část Avarské říše | volný svaz slovanských kmenů | Kmeny držel pohromadě hlavně Sámo a společný boj. Proto se po jeho smrti rozpadla.
Proti komu bojovali Slované v Sámově říši? | proti Avarům a proti Frankům/proti Turkům/proti Římanům/proti Maďarům | proti Avarům a proti Frankům | Nejdřív se ubránili Avarům, pak roku 631 porazili Franky. Turci a Maďaři přišli až mnohem později.
Kdo byl Dagobert I.? | franský král z rodu Merovejců/avarský kagan/kníže Lužických Srbů/byzantský císař | franský král z rodu Merovejců | Proti Sámovi poslal vojsko, které bylo poraženo u Wogastisburgu.
Jaké náboženství měli Slované v době Sámovy říše? | byli pohané a uctívali přírodní bohy/byli křesťané/byli muslimové/byli židé | byli pohané a uctívali přírodní bohy | Proto je franský posel nazval psy. Křesťanství k nám přišlo až v 9. století.
Co znamenalo pro Slovany vítězství u Wogastisburgu? | ubránili se Frankům a zůstali nezávislí/museli Frankům platit daň/stali se součástí Franské říše/museli přijmout křest | ubránili se Frankům a zůstali nezávislí | Frankové už proti Sámovi další výpravu nevedli a Slované naopak napadali franská území.
V jakých letech zhruba trvala Sámova říše? | asi 623–658/asi 833–906/476–1492/1306–1310 | asi 623–658 | Vznikla kolem roku 623 a po Sámově smrti kolem roku 658 se rozpadla. Roky 833–906 patří Velké Moravě.
Kdo nakonec Avary porazil a jejich říši zničil? | franský panovník Karel Veliký na konci 8. století/kníže Sámo/kníže Svatopluk/císař Ota I. | franský panovník Karel Veliký na konci 8. století | Sámo se Avarům ubránil, ale jejich říši zničil až Karel Veliký asi o 150 let později.
`);

  /* zkoušení – otázky bez možností (odpověď vlastními slovy) */
  const ASK_SAMO = QUIZ.askBank('samo', `
Kdo byli Avaři a jak se chovali ke Slovanům? | Avaři byli kočovní bojovníci z Asie, kteří sídlili v Panonii (dnešní Maďarsko); vládl jim kagan. Slovany utiskovali: vybírali od nich dávky, ve válce je posílali do první řady, přezimovali u nich a brali jim ženy a dcery. | kočovníci z Asie ~ kocov/asie/asij/nomad; sídlili v Panonii (dnešní Maďarsko) ~ panon/madar/uhr; vládce kagan ~ kagan/chan; vybírali od Slovanů dávky ~ davk/dane/dani/odvad/plat/tribut; ve válce je posílali do první řady ~ prvni rad/predvoj/vpred/v cele/stit/do boje/ve valce; brali jim ženy ~ zen/dcer
Kdo byl Sámo a jak se stal králem? | Sámo byl franský kupec, který přišel ke Slovanům obchodovat. Když se Slované vzbouřili proti Avarům, přidal se k nim a v boji se osvědčil. Slované si ho proto kolem roku 623 zvolili za krále. | franský ~ fransk/frank/francie; kupec (obchodník) ~ kupec/kupc/obchod; přidal se k povstání proti Avarům ~ povstan/vzbour/proti avar/avarum/avary/avaru; osvědčil se v boji ~ osvedc/statec/schopn/udatn/vitez/vedl/velel/hrdin; Slované ho zvolili za krále ~ zvol/kral/vladc; kolem roku 623 ~ 623
Kdy vznikla Sámova říše a proč je důležitá? | Sámova říše vznikla kolem roku 623 po vítězném povstání Slovanů proti Avarům. Je to první známý státní útvar Slovanů – svaz slovanských kmenů, který vedl Sámo. | kolem roku 623 ~ 623; po povstání proti Avarům ~ povstan/vzbour/avar; první ~ prvni; státní útvar (svaz kmenů) ~ statn/stat/svaz/kmen/utvar; Slovanů ~ slovan
Proč došlo k válce mezi Sámem a Franky? | Slované přepadli, oloupili a pobili franské kupce. Franský král Dagobert I. žádal náhradu a poslal k Sámovi posla Sicharia. Jednání skončilo hádkou a urážkami – posel nazval Slovany psy – a začala válka. | Slované přepadli franské kupce ~ kupc/kupec/kupce/obchodn; kupce oloupili a pobili ~ olou/prepad/okrad/zabil/pobil/napadl; král Dagobert žádal náhradu ~ dagobert/nahrad/odskodn; poslal posla Sicharia ~ posel/posl/sichari/vyslan; jednání skončilo urážkami ~ uraz/psi/pes/psy/hadk/nadav/pohad
Jak dopadla bitva u Wogastisburgu? | Roku 631 porazil Sámo franské vojsko krále Dagoberta I. v bitvě, která trvala tři dny. Frankové utekli a Slované pak sami podnikali nájezdy do Franské říše, hlavně do Durynska. | rok 631 ~ 631; Sámo zvítězil, Frankové prohráli ~ vyhral/zvitez/porazil/porazen/utekl/prohral/vitezstvi; Dagobert I. ~ dagobert; bitva trvala tři dny ~ tri dny/3 dny/tridenn/tri dni; Slované pak napadali Franskou říši (Durynsko) ~ najezd/utocil/napad/durynsk/plenil
Kdo byl Dervan a proč je v příběhu Sámovy říše důležitý? | Dervan byl kníže Lužických Srbů. Po Sámově vítězství u Wogastisburgu se odtrhl od Franků a přidal se k Sámovi. | kníže ~ knize/vladce/vudce/panovnik; Lužických Srbů ~ luzic/srb; přidal se k Sámovi ~ pridal/spojil/spojen/k samovi/ke samovi/na stranu; po vítězství u Wogastisburgu ~ vitez/wogast/bitv/631; odtrhl se od Franků ~ frank/odtrh/opustil
Odkud víme o Sámově říši? | Jediným pramenem je Fredegarova kronika – franská kronika ze 7. století psaná latinsky. Slovany v ní kronikář nazývá Vinidové (Venedové) a Sáma králem. | Fredegarova kronika ~ fredegar; je to jediný pramen ~ jedin/pramen/zdroj; franská ~ fransk/frank; ze 7. století ~ 7/sedm; psaná latinsky ~ latin; Slované = Vinidové (Venedové) ~ vinid/vened
Jak velká byla Sámova říše a kde ležela? | Přesné hranice ani centrum neznáme. Říše se nejspíš rozkládala na Moravě, na Slovensku a v Dolním Rakousku, možná i v Čechách. Centrum bylo asi v oblasti řeky Moravy. Nevíme ani, kde ležel Wogastisburg. | přesně to nevíme ~ nevi/nezna/presne/nejspis/asi/mozna/nejist; Morava ~ morav; Slovensko ~ slovens; Dolní Rakousko ~ rakous; možná i Čechy ~ cech
Jaký útvar byla Sámova říše a co se s ní stalo po Sámově smrti? | Byl to volný svaz slovanských kmenů, který držel pohromadě hlavně Sámo. Sámo zemřel kolem roku 658 a říše se pak rozpadla. | volný svaz kmenů ~ svaz/kmen/spolek/spojen; držel ji pohromadě Sámo ~ drzel/osobn/vudce/vedl/diky samovi; Sámo zemřel kolem roku 658 ~ 658/smrt/zemrel/umrel; říše se rozpadla ~ rozpad/zanik/rozdel/skoncil
Jak dlouho Sámo vládl a co víme o jeho rodině? | Sámo vládl asi 35 let (asi 623–658). Podle Fredegarovy kroniky měl 12 manželek ze slovanského rodu a s nimi 22 synů a 15 dcer. | vládl asi 35 let ~ 35; 12 manželek ~ 12/dvanact; 22 synů ~ 22; 15 dcer ~ 15
Co si řekli franský posel a Sámo? | Posel Sicharius řekl, že křesťané, služebníci Boží, se nemohou přátelit se psy. Sámo odpověděl: jsou-li Frankové služebníci Boží a Slované psi Boží, smějí psi kousat ty, kdo jednají proti Bohu. Po této hádce začala válka. | posel Sicharius ~ sichari/posel/posl; křesťané se nebudou přátelit se psy ~ krest/sluzebn/psi/psy/pes/psum; Sámo: psi Boží smějí kousat ~ kous/pokous/rvat/trhat/rozsap; pak začala válka ~ valk/bitv/boj
Odkud a kdy přišli Slované na naše území? | Slované přišli v 6. století z pravlasti mezi Vislou, Dněprem a Karpaty. Usadili se v úrodných nížinách u řek, odkud předtím odešli Germáni (Langobardi). | v 6. století ~ 6/sest/500; z oblasti mezi Vislou a Dněprem ~ visl/dnepr/karpat/vychod/ukrajin/polsk; usadili se v úrodných nížinách u řek ~ niz/reky/u rek/polab/morav/urodn; po Germánech (Langobardech) ~ german/langobard
Co se dělo po Sámově smrti a co přišlo potom? | Po rozpadu Sámovy říše se Slované na Moravě a na Slovensku znovu dostali pod vliv Avarů. Avarskou říši zničil až franský panovník Karel Veliký na konci 8. století. Další velký slovanský stát u nás – Velká Morava – vznikl v 9. století. | Slované se znovu dostali pod vliv Avarů ~ avar; Avary porazil Karel Veliký ~ karel/velik; na konci 8. století ~ 8/osm/osmeho/796/791; Velká Morava ~ velka morav/velkou morav/velke morav/velkomorav; vznikla v 9. století ~ 9/devat/833`);
  const ASK_SLOV = QUIZ.askBank('slov', `
Odkud a kdy přišli Slované na naše území a kde se usadili? | Slované přišli v 6. století z pravlasti mezi Vislou, Dněprem a Karpaty. Usadili se v úrodných nížinách u řek (Polabí, Poohří, Pomoraví), odkud předtím odešli Germáni (Langobardi). | v 6. století ~ 6/sest/500; z oblasti mezi Vislou a Dněprem ~ visl/dnepr/karpat/vychod/ukrajin/polsk; v úrodných nížinách u řek ~ niz/reky/u rek/polab/poohr/pomorav/urodn; po Germánech (Langobardech) ~ german/langobard
Jak žili první Slované na našem území? | Bydleli v polozemnicích – chatách zahloubených do země s kamennou pecí v rohu. Žili v rodech, rody tvořily kmeny v čele s knížetem. Sídlili ve vesnicích a na opevněných hradištích. | polozemnice (chaty zahloubené do země) ~ polozem/zahloub/chat/chys/obydl; kamenná pec ~ pec/kamna/ohnist; rody a kmeny ~ rod/kmen; v čele kmene kníže ~ knize; opevněná hradiště ~ hradist/val/palisad
Čím se Slované živili? | Hlavně zemědělstvím a chovem dobytka. Novou půdu získávali vypalováním lesů (žďáření), pole obdělávali radlem. Pěstovali proso, pšenici, ječmen, žito a luštěniny. Věnovali se i řemeslům – hrnčířství, tkaní a kovářství. | zemědělství ~ zemedel/pole/obdel/pestov; chov dobytka ~ dobyt/chov/zvir/skot/prasat; vypalování lesů (žďáření) ~ zdar/vypal/palil/kacel/kacen; proso, pšenice, žito, luštěniny ~ proso/psenic/zito/jecmen/obil/lusten; řemesla ~ remesl/hrnc/hrnic/tkan/kovar
V co Slované věřili? | Byli pohané – uctívali přírodní síly a bohy, například Peruna (hrom a blesk), Velese (dobytek), Svaroga (oheň) a Mokoš (plodnost). Bohy uctívali v posvátných hájích, u pramenů a na obětištích a přinášeli jim oběti. | byli pohané ~ pohan; uctívali přírodní síly ~ prirod/slunc/hrom/ohen/blesk; Perun ~ perun; další bohové (Veles, Svarog, Mokoš) ~ veles/svarog/mokos/svantov; posvátné háje a obětiště ~ haj/obet/pramen/posvat
Jak se Slované dělí? Uveď i národy. | Na západní Slovany (Češi, Slováci, Poláci, Lužičtí Srbové), východní (Rusové, Ukrajinci, Bělorusové) a jižní (Slovinci, Chorvati, Srbové, Bulhaři). | západní ~ zapad; Češi, Slováci, Poláci ~ cesi/cech/slovac/polac/polsk; východní ~ vychod; Rusové, Ukrajinci, Bělorusové ~ rusov/rusk/ukrajin/belorus; jižní ~ jizn; Slovinci, Chorvati, Srbové, Bulhaři ~ slovin/chorvat/srb/bulhar`);

  const VMOR = B('vmor', Q, `
Kdo byl první známý velkomoravský kníže? | Mojmír I./Rostislav/Svatopluk/Bořivoj I. | Mojmír I. | Mojmír I. sjednotil Moravany a roku 833 připojil Nitransko.
Které knížectví připojil Mojmír I. k Moravě? | Nitransko/Čechy/Panonii/Slezsko | Nitransko | Vyhnal nitranského knížete Pribinu – vznikla Velká Morava.
Který kníže si vyžádal z Byzance věrozvěsty Konstantina a Metoděje? | Rostislav/Svatopluk/Mojmír I./Bořivoj I. | Rostislav | Chtěl kněze, kteří budou kázat srozumitelně, a nebudou závislí na Francích.
Ve kterém roce přišli Konstantin a Metoděj na Velkou Moravu? | 863/833/885/935 | 863 | Přišli na pozvání knížete Rostislava.
Odkud pocházeli Konstantin a Metoděj? | ze Soluně/z Říma/z Cách/z Kyjeva | ze Soluně | Soluň byla řecké město Byzantské říše. Bratři znali jazyk tamních Slovanů.
Jak se jmenuje písmo, které sestavil Konstantin? | hlaholice/cyrilice/latinka/azbuka | hlaholice | Hlaholice je nejstarší slovanské písmo. Cyrilice vznikla později v Bulharsku.
Jakým jazykem sloužili věrozvěsti bohoslužby? | staroslověnštinou/latinou/řečtinou/češtinou | staroslověnštinou | Staroslověnština byla první spisovný slovanský jazyk. Papež ji uznal jako bohoslužebný jazyk.
Jaké jméno přijal Konstantin, když vstoupil do kláštera? | Cyril/Metoděj/Gorazd/Kliment | Cyril | Krátce před smrtí v Římě (869) se stal mnichem a přijal jméno Cyril.
Kdo se stal na Velké Moravě arcibiskupem? | Metoděj/Gorazd/Vojtěch/Konstantin (Cyril) | Metoděj | Po bratrově smrti se Metoděj vrátil jako arcibiskup.
Za kterého knížete dosáhla Velká Morava největšího rozsahu? | Svatopluk/Rostislav/Mojmír I./Mojmír II. | Svatopluk | Svatopluk ovládl i Čechy, Slezsko, část Polska a Panonii.
S jakou pověstí je spojen kníže Svatopluk? | o třech prutech/o Libuši/o Bruncvíkovi/o praotci Čechovi | o třech prutech | Synům ukázal, že tři pruty spolu nezlomí, každý zvlášť snadno – svornost je síla.
Kam odešli Metodějovi žáci po vyhnání z Velké Moravy? | do Bulharska/do Čech/do Říma/do Polska | do Bulharska | Po Metodějově smrti (885) byli vyhnáni. V Bulharsku pak vznikla cyrilice.
Co způsobilo zánik Velké Moravy počátkem 10. století? | nájezdy Starých Maďarů/morová epidemie/útok Arabů/vpád Vikingů | nájezdy Starých Maďarů | Kočovní Maďaři vyvrátili velkomoravská hradiště kolem roku 906.
Která jsou nejznámější velkomoravská hradiště? | Mikulčice, Staré Město, Pohansko/Vyšehrad, Levý Hradec, Tetín/Tábor, Kutná Hora, Jihlava/Karlštejn, Křivoklát, Bezděz | Mikulčice, Staré Město, Pohansko | Leží na jižní Moravě, na řece Moravě a Dyji. Archeologové tam našli kostely, hroby i šperky.
Jak se jmenuje předmluva k evangeliu připisovaná Konstantinovi? | Proglas/Hospodine, pomiluj ny/Ktož jsú boží bojovníci/Kronika Čechů | Proglas | Proglas je nejstarší dochovaná slovanská báseň.`);

  const PREM1 = B('prem1', Q, `
Kdo je první historicky doložený Přemyslovec? | Bořivoj I./Přemysl Oráč/svatý Václav/Krok | Bořivoj I. | Přemysl Oráč a Krok jsou postavy z pověstí. Bořivoj I. žil skutečně – v 9. století.
Kdo pokřtil knížete Bořivoje I.? | Metoděj/svatý Vojtěch/Konstantin (Cyril)/svatý Prokop | Metoděj | Bořivoj byl pokřtěn na Velké Moravě – tak se křesťanství dostalo k Přemyslovcům.
Kde měli Přemyslovci první sídlo, než založili Pražský hrad? | na Levém Hradci/na Karlštejně/v Olomouci/v Kutné Hoře | na Levém Hradci | Bořivoj I. tam postavil první kostel v Čechách, pak založil Pražský hrad.
Jak se jmenovala Bořivojova manželka, první česká světice? | Ludmila/Drahomíra/Libuše/Doubravka | Ludmila | Ludmila vychovávala vnuka Václava. Na Tetíně ji dala zavraždit snacha Drahomíra.
Kde byla zavražděna kněžna Ludmila? | na Tetíně/ve Staré Boleslavi/v Libici/na Vyšehradě | na Tetíně | Roku 921 ji tam zardousili vrazi poslaní Drahomírou.
Kdo nechal zavraždit knížete Václava? | jeho bratr Boleslav/jeho matka Drahomíra/Ota I. Veliký/Slavníkovci | jeho bratr Boleslav | Boleslav I. chtěl vládnout sám.
Kde byl kníže Václav zavražděn? | ve Staré Boleslavi/na Pražském hradě/na Tetíně/v Libici | ve Staré Boleslavi | Zavražděn byl ráno před kostelem.
Ve kterém roce byl podle tradice zavražděn kníže Václav? | 935/863/995/1085 | 935 | Podle tradice 28. září 935, některé prameny uvádějí rok 929. Svatý Václav je patronem české země.
Který kníže začal razit první české mince – denáry? | Boleslav I./svatý Václav/Bořivoj I./Břetislav I. | Boleslav I. | Boleslav I. dal razit stříbrné denáry – první české mince.
Ve které bitvě pomohl Boleslav I. Otovi I. porazit Maďary (955)? | na řece Lech/na Moravském poli/u Lipan/na Bílé hoře | na řece Lech | Po porážce na Lechu Maďaři ukončili nájezdy do střední Evropy.
Kdy bylo založeno pražské biskupství? | 973/935/1085/1344 | 973 | Za Boleslava II. Na arcibiskupství bylo povýšeno roku 1344.
Který rod dal Boleslav II. vyvraždit v Libici roku 995? | Slavníkovce/Vršovce/Lucemburky/Rožmberky | Slavníkovce | Slavníkovci vládli ve východních Čechách. Po jejich vyvraždění ovládli celé Čechy Přemyslovci.
Kdo byl druhým pražským biskupem a pocházel ze Slavníkovců? | svatý Vojtěch/svatý Prokop/Kosmas/Arnošt z Pardubic | svatý Vojtěch | Vojtěch zahynul roku 997 na misii u pohanských Prusů.
Který klášter založil biskup Vojtěch s Boleslavem II. roku 993? | Břevnovský/Sázavský/Zlatokorunský/Strahovský | Břevnovský | Břevnovský klášter v Praze je nejstarší mužský klášter v Čechách.
Za vlády kterého knížete byla Morava natrvalo připojena k Čechám? | Oldřich/Bořivoj I./Boleslav II./Vladislav II. | Oldřich | Morava byla připojena za Oldřicha kolem roku 1019–1029. Dobyl ji jeho syn Břetislav.
Který kníže přivezl roku 1039 z Polska ostatky svatého Vojtěcha? | Břetislav I./Boleslav II./Oldřich/Vratislav II. | Břetislav I. | Břetislav I. vytáhl na Hnězdno a odvezl Vojtěchovy ostatky do Prahy.
Co stanovil stařešinský zákon Břetislava I.? | vládnout má nejstarší člen rodu Přemyslovců/vládnout má vždy nejstarší syn krále/kníže musí být zvolen papežem/Morava připadne Polsku | vládnout má nejstarší člen rodu Přemyslovců | Stařešinský zákon (seniorát) měl zabránit sporům o trůn. Nástupnictví od otce na syna zavedla až Zlatá bula sicilská.
Kdo byl prvním českým králem? | Vratislav II./Vladislav II./Přemysl Otakar I./Václav II. | Vratislav II. | Roku 1085 získal královskou korunu, ale jen pro sebe – titul nebyl dědičný.
Ve kterém roce získal Vratislav II. královskou korunu? | 1085/1158/1212/973 | 1085 | Na památku vznikl Kodex vyšehradský.
Kdo byl druhým českým králem (1158)? | Vladislav II./Vratislav II./Přemysl Otakar I./Soběslav I. | Vladislav II. | Korunu dostal od císaře Fridricha Barbarossy za pomoc ve válce v Itálii. Ani jeho titul nebyl dědičný.
Kdo napsal nejstarší českou kroniku – Kroniku Čechů? | Kosmas/Dalimil/Václav Hájek z Libočan/Fredegar | Kosmas | Kosmas byl děkanem pražské kapituly. Kroniku dokončil roku 1125.
Jakým jazykem psal Kosmas svou kroniku? | latinsky/česky/staroslověnsky/německy | latinsky | Latina byla jazykem vzdělanců. První česky psaná kronika je až Dalimilova.
Kde se ještě v 11. století sloužila staroslověnská bohoslužba? | v Sázavském klášteře/v Břevnovském klášteře/v katedrále sv. Víta/v Betlémské kapli | v Sázavském klášteře | Klášter na Sázavě založil svatý Prokop. Staroslověnští mniši odtud museli roku 1096 odejít.
Kdo byla podle pověsti kněžna, která si vzala Přemysla Oráče? | Libuše/Ludmila/Drahomíra/Eliška | Libuše | Podle pověsti pro něj Libuše poslala posly do Stadic. Ludmila byla skutečná kněžna, manželka Bořivoje I.
Na čí straně bojovali Čechové Boleslava I. roku 955 na řece Lech? | na straně krále Oty I. proti Maďarům/na straně Maďarů proti Otovi I./na straně Avarů proti Frankům/na straně Mongolů | na straně krále Oty I. proti Maďarům | Po porážce na Lechu Maďaři přestali s nájezdy do střední Evropy. Ota I. se roku 962 stal císařem.
Který panovník dal postavit Juditin most? | Vladislav II./Karel IV./Vratislav II./Boleslav I. | Vladislav II. | Most se jmenoval podle jeho manželky Judity. Byl to první kamenný most v Praze, předchůdce Karlova mostu.
`);

  const ROMAN = B('roman', Q, `
Jaký oblouk je typický pro románský sloh? | půlkruhový/lomený/rovný/vlnitý | půlkruhový | Lomený oblouk je znakem gotiky.
Jaká okna mají románské stavby? | malá a úzká/velká s barevnými vitrážemi/kruhové rozety v každé zdi/žádná | malá a úzká | Silné zdi a malá okna – stavba byla zároveň útočištěm.
Jak se nazývá malá kruhová románská stavba? | rotunda/bazilika/katedrála/arkáda | rotunda | Rotunda je kruhový kostelík s půlkruhovým výklenkem – apsidou.
Která z těchto staveb je románská? | rotunda sv. Martina na Vyšehradě/katedrála sv. Víta/Karlův most/chrám sv. Barbory | rotunda sv. Martina na Vyšehradě | Je to nejstarší zachovaná rotunda v Praze (11. století). Ostatní stavby jsou gotické.
Jak se jmenuje nejstarší kamenný most v Praze? | Juditin most/Karlův most/Mánesův most/Nuselský most | Juditin most | Postaven byl za Vladislava II. kolem roku 1172. Zničila ho povodeň roku 1342, pak vznikl Karlův most.
Po kom dostal Juditin most jméno? | po manželce krále Vladislava II./po svaté Ludmile/po dceři Karla IV./po matce Václava II. | po manželce krále Vladislava II. | Královna Judita Durynská prý stavbu podporovala.
Jak se nazývá korunovační evangeliář krále Vratislava II.? | Kodex vyšehradský/Bible kralická/Orbis pictus/Kronika Čechů | Kodex vyšehradský | Nejcennější česká iluminovaná (malovaná) kniha z roku 1085.
Ve které rotundě jsou malby přemyslovských knížat? | ve Znojmě/na Řípu/na Vyšehradě/v Praze na Starém Městě | ve Znojmě | Rotunda sv. Kateřiny ve Znojmě má nejstarší obrazy Přemyslovců.
Co je bazilika? | podélný kostel s vyšší hlavní lodí a nižšími bočními loděmi/kruhový kostelík/hrad na kopci/klášterní knihovna | podélný kostel s vyšší hlavní lodí a nižšími bočními loděmi | Románská bazilika sv. Jiří stojí na Pražském hradě.
Jaké klenby se stavěly v románském slohu? | valená a křížová/žebrová/hvězdicová a síťová/žádné | valená a křížová | Žebrová klenba patří gotice.
Kterou románskou stavbu najdeš na Pražském hradě? | baziliku sv. Jiří/katedrálu sv. Víta/Vladislavský sál/letohrádek královny Anny | baziliku sv. Jiří | Katedrála sv. Víta a Vladislavský sál jsou gotické, letohrádek je renesanční.
Kdy se u nás stavělo v románském slohu? | v 10.–13. století/v 14.–15. století/v 16. století/v 17.–18. století | v 10.–13. století | Románský sloh vystřídala ve 13. století gotika.`);

  /* ===================== IV. Vrcholný a pozdní středověk ve světě ===================== */
  const ZIVOT = B('zivot', Q, `
Co je kolonizace? | osídlování dosud neobydlených krajů/stavba klášterů/válka o zámořské kolonie/zakládání cechů | osídlování dosud neobydlených krajů | Ve 12.–13. století lidé kácejí lesy a zakládají nové vesnice a města. Přicházejí i němečtí kolonisté.
Kdo vyměřoval nově zakládaná města a vesnice? | lokátor/tovaryš/biskup/opat | lokátor | Lokátor (zakladatel) sehnal osadníky a vyměřil pozemky. Často se pak stal rychtářem.
Kdo ve 13. století přicházel do Čech jako noví osadníci? | němečtí kolonisté/Arabové/Vikingové/Mongolové | němečtí kolonisté | Zvali je panovníci a šlechta. Osidlovali hlavně pohraničí.
Jak se nazývala výsada, podle které v okolí města nesměl nikdo provozovat řemeslo? | mílové právo/várečné právo/hrdelní právo/právo trhu | mílové právo | V okruhu jedné míle (asi 11 km) kolem města nesměl nikdo dělat stejné řemeslo jako měšťané.
Co bylo právo várečné? | právo vařit pivo/právo trestat smrtí/právo pořádat trhy/právo stavět hradby | právo vařit pivo | Pivo směli vařit jen měšťané s tímto právem.
Co znamenalo hrdelní právo? | město smělo soudit a trestat i smrtí/město smělo vařit pivo/město smělo razit mince/město smělo volit krále | město smělo soudit a trestat i smrtí | Hrdlo = krk. Město mělo vlastního kata.
Jak se nazývalo sdružení řemeslníků stejného oboru? | cech/hanza/léno/kapitula | cech | Cech určoval ceny, kvalitu výrobků i počet dílen. Hanza byl spolek obchodních měst.
V jakém pořadí postupoval řemeslník v cechu? | učeň, tovaryš, mistr/tovaryš, učeň, mistr/mistr, tovaryš, učeň/učeň, mistr, tovaryš | učeň, tovaryš, mistr | Učeň se učil, tovaryš už pracoval a chodil na zkušenou (vandr), mistr vedl dílnu.
Kdo vedl dílnu a mohl mít učně? | mistr/tovaryš/učeň/lokátor | mistr | Mistrem se stal tovaryš, který vyrobil mistrovský kus a byl přijat do cechu.
Co byla hanza? | spolek severoněmeckých obchodních měst/cech kovářů/rytířský řád/pražský trh | spolek severoněmeckých obchodních měst | Hanzovní města (třeba Lübeck, Hamburk) ovládala obchod v Severním a Baltském moři.
Kdo stál v čele městské rady? | purkmistr/opat/vazal/majordomus | purkmistr | Městská rada (konšelé) s purkmistrem spravovala město.
Kdo zakládal královská města? | král/šlechta/církev/cechy | král | Poddanská města zakládala šlechta nebo církev.
Co tvořilo střed středověkého města? | náměstí s radnicí a kostelem/hrad/klášter/hřbitov | náměstí s radnicí a kostelem | Náměstí bylo i tržištěm. Kolem města stály hradby.
Která univerzita je nejstarší v Evropě? | v Bologni/v Praze/v Oxfordu/v Paříži | v Bologni | Univerzita v Bologni vznikla na konci 11. století. Pražská (1348) je nejstarší ve střední Evropě.
Jak se nazývala hlavní věž hradu, poslední útočiště obránců? | bergfrit/barbakán/arkýř/padací most | bergfrit | Bergfrit byla nejvyšší a nejsilnější věž. Barbakán chránil bránu.
Co byl jarmark? | velký výroční trh/cechovní slavnost/rytířský turnaj/městská daň | velký výroční trh | Na jarmark se sjížděli kupci z daleka.`);

  const KRIZ = B('kriz', Q, `
Který papež vyhlásil první křížovou výpravu? | Urban II./Lev III./Jan XXIII./Řehoř VII. | Urban II. | Vyzval k ní roku 1095 na sněmu v Clermontu ve Francii.
Ve kterém roce byla vyhlášena první křížová výprava? | 1095/1066/1204/1291 | 1095 | Výprava vyrazila roku 1096 a roku 1099 dobyla Jeruzalém.
Jaké heslo provolávali křižáci? | Bůh to chce!/Pravda vítězí!/Modli se a pracuj!/Ktož jsú boží bojovníci! | Bůh to chce! | Na oděvu nosili kříž – odtud název křížové výpravy.
Co bylo cílem křížových výprav? | osvobodit Jeruzalém a Svatou zemi od muslimů/objevit cestu do Indie/pokřtít Slovany/porazit Mongoly | osvobodit Jeruzalém a Svatou zemi od muslimů | Svatá země (Palestina) je místo, kde žil Ježíš.
Které město dobyli křižáci roku 1099? | Jeruzalém/Konstantinopol/Mekku/Akkon | Jeruzalém | Vzniklo Jeruzalémské království a další křižácké státy.
Kdo dobyl Jeruzalém zpět roku 1187? | sultán Saladin/Čingischán/Mehmed II./Mohamed | sultán Saladin | Saladinův úspěch vyvolal třetí křížovou výpravu.
Který anglický král vedl třetí křížovou výpravu? | Richard Lví srdce/Vilém Dobyvatel/Jindřich VIII./Jan Bezzemek | Richard Lví srdce | Richard byl slavný rytíř, ale Jeruzalém zpět nedobyl.
Které město vyplenili křižáci roku 1204? | Konstantinopol/Jeruzalém/Řím/Benátky | Konstantinopol | Čtvrtá křížová výprava napadla křesťanskou Byzanc – kvůli bohatství a sporům.
Jak se jmenovala poslední křižácká pevnost ve Svaté zemi, dobytá roku 1291? | Akkon/Jeruzalém/Antiochie/Soluň | Akkon | Pádem Akkonu křížové výpravy do Svaté země skončily.
Které rytířské řády vznikly v době křížových výprav? | templáři, johanité a němečtí rytíři/františkáni a dominikáni/benediktini a cisterciáci/jezuité | templáři, johanité a němečtí rytíři | Rytířské řády spojovaly mnišský život s bojem a chránily poutníky.
Která italská města na křížových výpravách nejvíc zbohatla? | Benátky a Janov/Řím a Neapol/Florencie a Milán/Pisa a Ravenna | Benátky a Janov | Jejich lodě vozily křižáky i zboží z Východu.
Co se díky křížovým výpravám rozšířilo v Evropě? | koření, hedvábí a arabská vzdělanost/brambory a kukuřice/knihtisk/střelné zbraně | koření, hedvábí a arabská vzdělanost | Brambory a kukuřici přivezli Evropané až z Ameriky po roce 1492.
Ve kterém roce se konala takzvaná dětská křížová výprava? | 1212/1095/1099/1291 | 1212 | Tisíce dětí se vydaly do Svaté země. Většina zahynula nebo byla prodána do otroctví.`);

  const VYCH = B('vych', Q, `
Kdo sjednotil mongolské kmeny a vytvořil obrovskou říši? | Čingischán/Attila/Saladin/Mehmed II. | Čingischán | Čingischán (Temüdžin) vytvořil říši od Číny až po Kaspické moře.
Ve kterém roce vpadli Mongolové do střední Evropy? | 1241/1212/1278/1389 | 1241 | Roku 1241 porazili spojená vojska u Lehnice ve Slezsku a zpustošili Uhry.
Jak se Mongolům v Evropě také říkalo? | Tataři/Turci/Hunové/Avaři | Tataři | Mongolská vojska se v Evropě nazývala Tataři.
Jak Mongolové bojovali? | jako rychlá jízda s luky/jako obrněná pěchota s meči/z vozové hradby/z lodí | jako rychlá jízda s luky | Mongolští jezdci byli rychlí, vytrvalí a skvěle stříleli z luku.
Proč se Mongolové roku 1242 stáhli z Evropy? | zemřel jejich velký chán/porazil je český král/zasáhla je morová epidemie/došlo jim jídlo | zemřel jejich velký chán | Vojevůdci se vraceli do Mongolska, aby se zúčastnili volby nového chána.
Jak se jmenovala mongolská říše, která na dlouho ovládla Rus? | Zlatá horda/Osmanská říše/Kyjevská Rus/Svatá říše římská | Zlatá horda | Nadvládu Zlaté hordy setřásl až Ivan III. roku 1480.
Odkud pocházeli osmanští Turci? | z Malé Asie/ze Skandinávie/z Mongolska/z Arabského poloostrova | z Malé Asie | Malá Asie je dnešní Turecko. Jméno mají podle sultána Osmana.
Ve které bitvě porazili Turci roku 1389 Srby? | na Kosově poli/u Moháče/u Lipan/u Lehnice | na Kosově poli | Srbsko se pak dostalo pod tureckou nadvládu.
Který sultán dobyl roku 1453 Konstantinopol? | Mehmed II./Sulejman I. Nádherný/Saladin/Čingischán | Mehmed II. | Mehmed II. Dobyvatel ukončil existenci Byzantské říše.
Co se stalo s Konstantinopolí po dobytí Turky? | stala se hlavním městem Osmanské říše/byla zničena a opuštěna/připadla Benátkám/stala se sídlem papeže | stala se hlavním městem Osmanské říše | Konstantinopol – Istanbul – byla hlavním městem Osmanské říše.
Ve které bitvě zahynul roku 1526 český a uherský král Ludvík Jagellonský? | u Moháče/na Kosově poli/u Lipan/na Bílé hoře | u Moháče | Turci tam porazili uherské vojsko. Českým králem se pak stal Ferdinand I. Habsburský.
Které město Turci poprvé obléhali roku 1529? | Vídeň/Prahu/Benátky/Krakov | Vídeň | Vídeň odolala. Znovu ji Turci obléhali roku 1683.
Kterou bitvu prohrál Zikmund Lucemburský s Turky roku 1396? | u Nikopole/u Moháče/u Kresčaku/u Lipan | u Nikopole | Zikmund tam vedl křižáckou výpravu proti Turkům a sotva vyvázl.`);

  const OSMAN = B('osman', Q, `
Podle koho dostala Osmanská říše jméno? | podle prvního vládce Osmana I./podle města Osmanie/podle řeky Osmy/podle proroka Mohameda | podle prvního vládce Osmana I. | Osman I. vládl kolem roku 1300 malému knížectví v Malé Asii; jeho potomkům se říká Osmanové.
Kde vznikla Osmanská říše? | v Malé Asii (dnešní Turecko)/na Arabském poloostrově/v Mongolsku/v Egyptě | v Malé Asii (dnešní Turecko) | Malé Asii se říká také Anatolie. Turci odtud dobývali Byzanc a Balkán.
Kdy zhruba vznikla Osmanská říše? | kolem roku 1300/kolem roku 1000/kolem roku 1500/kolem roku 800 | kolem roku 1300 | Za Osmana I. na přelomu 13. a 14. století.
Jaké náboženství vyznávali osmanští Turci? | islám/pravoslaví/katolictví/judaismus | islám | Turci byli muslimové. Od 16. století se sultáni považovali i za chalífy – hlavy všech muslimů.
Jak se nazýval panovník Osmanské říše? | sultán/chán/car/papež | sultán | Sultán měl neomezenou moc, vládu za něj řídil velkovezír.
Kdo byl velkovezír? | nejvyšší úředník, zástupce sultána/velitel loďstva/náboženský vůdce/sultánův syn | nejvyšší úředník, zástupce sultána | Velkovezír řídil vládu a často velel i armádě.
Jak se nazývala sultánova rada? | díván/sněm/parlament/koncil | díván | Zasedali v ní velkovezír a vezíři. Podle ní se dnes jmenuje i pohovka – divan.
Kdo byli janičáři? | elitní pěchota sultána/mongolští jízdní lukostřelci/křižáčtí rytíři/turečtí obchodníci | elitní pěchota sultána | Janičáři byli nejlepší turečtí vojáci, vycvičení od dětství.
Jak Turci získávali janičáře? | odváděli křesťanské chlapce z dobytých zemí/najímali žoldnéře z Evropy/kupovali otroky v Africe/brali syny šlechticů z Malé Asie | odváděli křesťanské chlapce z dobytých zemí | Chlapce z Balkánu vychovali jako muslimy a vycvičili na vojáky – tzv. daň z krve.
Ve které bitvě porazili Turci roku 1389 Srby? | na Kosově poli/u Moháče/u Lepanta/u Nikopole | na Kosově poli | Srbsko se dostalo pod tureckou nadvládu. V bitvě padl i sultán Murad I.
Kterou bitvu prohrál roku 1396 Zikmund Lucemburský s Turky? | u Nikopole/u Moháče/na Kosově poli/u Lepanta | u Nikopole | Zikmund, tehdy uherský král, vedl proti Turkům křížovou výpravu a sotva vyvázl.
Který sultán dobyl roku 1453 Konstantinopol? | Mehmed II./Sulejman I. Nádherný/Osman I./Murad I. | Mehmed II. | Mehmed II. Dobyvatel tím ukončil existenci Byzantské říše.
Ve kterém roce dobyli Turci Konstantinopol? | 1453/1389/1526/1683 | 1453 | Stalo se to v květnu 1453. Tímto rokem se někdy končí i středověk.
Jak se dnes jmenuje bývalá Konstantinopol? | Istanbul/Ankara/Izmir/Bagdád | Istanbul | Po roce 1453 byla hlavním městem Osmanské říše. Hlavním městem dnešního Turecka je ale Ankara.
Co Turci udělali s chrámem Boží moudrosti (Hagia Sofia)? | přeměnili ho na mešitu/zbořili ho/udělali z něj palác/předali ho papeži | přeměnili ho na mešitu | Přistavěli k němu minarety – věže, ze kterých se svolává k modlitbě.
Za kterého sultána měla Osmanská říše největší moc? | Sulejmana I. Nádherného/Mehmeda II./Osmana I./Murada I. | Sulejmana I. Nádherného | Vládl v letech 1520–1566, porazil Uhry u Moháče a obléhal Vídeň.
Ve které bitvě zahynul roku 1526 český a uherský král Ludvík Jagellonský? | u Moháče/u Nikopole/na Kosově poli/u Vídně | u Moháče | Turci porazili uherské vojsko a Ludvík se při útěku utopil v rozvodněném potoce.
Co znamenala bitva u Moháče pro české země? | českým králem se stal Ferdinand I. Habsburský/Čechy obsadili Turci/trůn získal Jiří z Poděbrad/zanikl Pražský hrad | českým králem se stal Ferdinand I. Habsburský | Ludvík neměl dědice. Čeští stavové zvolili roku 1526 Ferdinanda I. – začala vláda Habsburků.
Kterou část Evropy Turci po bitvě u Moháče ovládli? | velkou část Uher/Čechy/Polsko/Benátky | velkou část Uher | Roku 1541 obsadili Budín. Střed Uher byl tureckou provincií asi 150 let.
Které město Turci neúspěšně obléhali roku 1529? | Vídeň/Prahu/Krakov/Benátky | Vídeň | Obléhání vedl Sulejman I. Nádherný, Vídeň odolala.
Kdy Turci podruhé obléhali Vídeň a byli poraženi? | 1683/1529/1571/1620 | 1683 | Od té doby Turci v Evropě ustupovali.
Kdo porazil Turky u Vídně roku 1683? | polský král Jan III. Sobieski/Ferdinand I. Habsburský/Zikmund Lucemburský/Mehmed II. | polský král Jan III. Sobieski | Vídeň zachránila spojená vojska; rozhodl útok polské jízdy.
Ve které námořní bitvě porazilo roku 1571 křesťanské loďstvo Turky? | u Lepanta/u Trafalgaru/u Salamíny/u Moháče | u Lepanta | Spojené loďstvo Španělska, Benátek a papeže zničilo tureckou flotilu u břehů Řecka.
Co znamenalo turecké nebezpečí pro české země? | vysoké daně a vojáky na obranu Uher a Rakouska/obsazení Prahy Turky/zákaz obchodu s Orientem/povinnost přijmout islám | vysoké daně a vojáky na obranu Uher a Rakouska | Habsburkové žádali po českých stavech peníze a vojsko na války s Turky.
Proč hledali Evropané koncem 15. století cestu do Indie po moři? | Turci ovládli obchodní cesty na Východ/Indie zakázala obchod po souši/papež zakázal cestovat po souši/v Evropě došlo dřevo na vozy | Turci ovládli obchodní cesty na Východ | Koření a hedvábí zdražilo, proto Portugalci a Španělé hledali cestu po moři.
Kdy zanikla Osmanská říše? | 1922, po první světové válce/1683, po porážce u Vídně/1526, po bitvě u Moháče/1453, po dobytí Konstantinopole | 1922, po první světové válce | Roku 1923 vznikla Turecká republika s hlavním městem Ankarou.
Ve kterém roce porazili Turci u Nikopole křižáky Zikmunda Lucemburského? | 1396/1389/1453/1526 | 1396 | Roku 1389 bylo Kosovo pole, 1453 pád Konstantinopole a 1526 Moháč.
`);
  const ZAP = B('zap', Q, `
Jak dlouho trvala stoletá válka? | 1337–1453/1618–1648/1419–1436/1455–1485 | 1337–1453 | Trvala vlastně 116 let, s přestávkami.
Mezi kterými státy se vedla stoletá válka? | mezi Anglií a Francií/mezi Francií a Španělskem/mezi Anglií a Skotskem/mezi Čechami a Uhrami | mezi Anglií a Francií | Anglický král si nárokoval francouzský trůn a území ve Francii.
Který český král padl roku 1346 v bitvě u Kresčaku? | Jan Lucemburský/Přemysl Otakar II./Karel IV./Václav IV. | Jan Lucemburský | Slepý král bojoval na straně Francie a padl. Zraněn byl i jeho syn Karel.
Kdo osvobodil roku 1429 obležený Orléans? | Johanka z Arku/Richard Lví srdce/Vilém Dobyvatel/Karel V. | Johanka z Arku | Prostá venkovská dívka vedla francouzské vojsko a obrátila průběh války.
Jak skončila Johanka z Arku? | byla upálena jako kacířka/stala se francouzskou královnou/padla u Kresčaku/odešla do kláštera | byla upálena jako kacířka | Zajali ji Burgunďané, vydali Angličanům a roku 1431 byla v Rouenu upálena.
Jak se nazývá listina, kterou roku 1215 musel přijmout anglický král Jan Bezzemek? | Magna charta libertatum/Zlatá bula sicilská/Zlatá bula Karla IV./Rudolfův majestát | Magna charta libertatum | Velká listina svobod omezila moc krále a zaručila práva šlechty.
Co omezila Magna charta libertatum? | moc krále/moc papeže/práva měst/obchod s Francií | moc krále | Král nesměl například vybírat daně bez souhlasu šlechty. Je to začátek anglického parlamentu.
Kdo spolu bojoval ve válce růží (1455–1485)? | rody Lancasterů a Yorků/Anglie a Francie/Španělé a Arabové/Tudorovci a Habsburkové | rody Lancasterů a Yorků | Erbem Lancasterů byla červená růže, Yorků bílá. Vítězem se stal Jindřich VII. Tudor.
Jak se nazývá vytlačování Arabů z Pyrenejského poloostrova? | reconquista/kolonizace/reformace/defenestrace | reconquista | Reconquista znamená znovudobytí. Skončila roku 1492 pádem Granady.
Které poslední arabské město na Pyrenejském poloostrově padlo roku 1492? | Granada/Córdoba/Toledo/Lisabon | Granada | Dobyli ji Isabela Kastilská a Ferdinand Aragonský.
Kde sídlili papežové v letech 1309–1377? | v Avignonu/v Římě/v Kostnici/v Paříži | v Avignonu | Papežové byli pod vlivem francouzských králů – mluví se o avignonském zajetí papežů.
Co bylo papežské schizma (1378–1417)? | období, kdy vládli zároveň dva nebo tři papežové/rozdělení církve na katolickou a pravoslavnou/zákaz přijímání pod obojí/válka papeže s Turky | období, kdy vládli zároveň dva nebo tři papežové | Papežové se navzájem prokleli a Evropa se rozdělila. Rozdělení církve na západní a východní (1054) je jiné schizma.
Který koncil ukončil papežské schizma? | kostnický/tridentský/basilejský/clermontský | kostnický | Kostnický koncil (1414–1418) zvolil papeže Martina V. Odsoudil také Jana Husa.
Jak se nazývala morová epidemie v polovině 14. století? | černá smrt/španělská chřipka/lepra/neštovice | černá smrt | Mor řádil v Evropě v letech 1347–1352.
Kolik obyvatel Evropy zhruba zahubila černá smrt? | asi třetinu/asi desetinu/skoro všechny/jen pár tisíc | asi třetinu | V některých krajích zemřela i polovina lidí. České země zasáhl mor méně.
Kdo zvítězil ve stoleté válce? | Francie/Anglie/Španělsko/Svatá říše římská | Francie | Angličané ve Francii nakonec udrželi jen přístav Calais.
Který rod nakonec zvítězil ve válce růží? | Tudorovci/Yorkové/Stuartovci/Habsburkové | Tudorovci | Jindřich VII. Tudor porazil roku 1485 Richarda III. z rodu Yorků a stal se anglickým králem.
`);

  /* ===================== V. Český stát ve vrcholném a pozdním středověku ===================== */
  const PREM2 = B('prem2', Q, `
Který panovník získal Zlatou bulu sicilskou? | Přemysl Otakar I./Přemysl Otakar II./Václav II./Vratislav II. | Přemysl Otakar I. | Zlatou bulu sicilskou vydal roku 1212 římský král Fridrich II. Sicilský.
Ve kterém roce byla vydána Zlatá bula sicilská? | 1212/1158/1278/1356 | 1212 | Pečeť listiny byla zlatá a vydal ji Fridrich II. Sicilský – odtud název.
Kdo vydal Zlatou bulu sicilskou? | Fridrich II./papež Urban II./Karel IV./Rudolf Habsburský | Fridrich II. | Fridrich II. byl sicilský král a později římský císař. Odměnil tak Přemysla Otakara I. za podporu.
Co zaručila Zlatá bula sicilská českým panovníkům? | dědičný královský titul/založení univerzity/náboženskou svobodu/polskou korunu | dědičný královský titul | Od roku 1212 jsou čeští panovníci králi trvale. Dřívější královské tituly (1085, 1158) dědičné nebyly.
Kterého českého krále nazývali „král železný a zlatý“? | Přemysl Otakar II./Karel IV./Václav II./Jan Lucemburský | Přemysl Otakar II. | Železný kvůli vojenským úspěchům, zlatý kvůli bohatství ze stříbrných dolů.
Kam až sahala říše Přemysla Otakara II.? | k Jaderskému moři/k Baltskému moři/k Černému moři/k Atlantskému oceánu | k Jaderskému moři | Vládl i Rakousům, Štýrsku, Korutanům a Kraňsku – „od Krkonoš k Jadranu“.
Kde padl roku 1278 Přemysl Otakar II.? | na Moravském poli/u Kresčaku/na Bílé hoře/u Lipan | na Moravském poli | Moravské pole leží v Rakousku, u řeky Moravy.
Kdo porazil Přemysla Otakara II. na Moravském poli? | Rudolf Habsburský/Ota Braniborský/Fridrich II./Matyáš Korvín | Rudolf Habsburský | Rudolf Habsburský získal rakouské země – začala moc Habsburků.
Kdo vládl v Čechách za nezletilého Václava II. a odvezl ho do Braniborska? | Ota Braniborský/Rudolf Habsburský/Záviš z Falkenštejna/Jan Lucemburský | Ota Braniborský | Ota Braniborský byl poručníkem Václava II. Země trpěla hladem a válkami.
Který panovník začal razit pražský groš? | Václav II./Karel IV./Boleslav I./Přemysl Otakar II. | Václav II. | Pražský groš byla velká stříbrná mince, platilo se jím v celé střední Evropě.
Ve kterém roce se začal razit pražský groš? | 1300/1212/1348/1085 | 1300 | Mince se razila v Kutné Hoře ze stříbra z tamních dolů.
Ve kterém městě se razil pražský groš? | v Kutné Hoře/v Praze/v Jihlavě/v Brně | v Kutné Hoře | Kutná Hora měla v té době nejbohatší stříbrné doly v Evropě.
Jak se jmenuje horní zákoník Václava II.? | Ius regale montanum/Maiestas Carolina/Zlatá bula sicilská/Magna charta libertatum | Ius regale montanum | Zákoník určoval pravidla těžby stříbra. Příjmy z dolů patřily králi.
Kterou další korunu získal Václav II. roku 1300? | polskou/uherskou/římskou/rakouskou | polskou | Václav II. byl i polským králem. Uherskou korunu získal pro syna Václava III.
Kde byl roku 1306 zavražděn Václav III.? | v Olomouci/v Praze/v Kutné Hoře/ve Staré Boleslavi | v Olomouci | Šestnáctiletý král tam chystal výpravu do Polska. Vrah nebyl nikdy zjištěn.
Ve kterém roce vymřeli Přemyslovci po meči? | 1306/1278/1310/1346 | 1306 | Po meči = po mužské linii. Václav III. neměl syna.
Kdo byl posledním Přemyslovcem na českém trůně? | Václav III./Václav II./Přemysl Otakar II./Jan Lucemburský | Václav III. | Po něm vládli krátce Habsburk a Korutanský, roku 1310 nastoupili Lucemburkové.
Která přemyslovská princezna založila klášter a špitál a byla prohlášena za svatou? | Anežka Česká/Ludmila/Eliška Přemyslovna/Doubravka | Anežka Česká | Anežka byla dcerou Přemysla Otakara I. Svatořečena byla roku 1989.
Proti komu bránil Václav I. české země roku 1241? | proti Mongolům/proti Avarům/proti Turkům/proti Švédům | proti Mongolům | Mongolové tehdy vpadli do Polska a Uher. Do Čech nevtrhli.
`);

  const LUCEMB = B('lucemb', Q, `
Jak se stal Jan Lucemburský českým králem? | oženil se s Eliškou Přemyslovnou/zvítězil na Moravském poli/zdědil korunu po otci/zvolil ho papež | oženil se s Eliškou Přemyslovnou | Eliška byla dcera Václava II. Sňatek roku 1310 přivedl Lucemburky na český trůn.
Ve kterém roce nastoupili na český trůn Lucemburkové? | 1310/1306/1346/1278 | 1310 | Lucemburkové vládli od roku 1310 do roku 1437.
Proč se Janu Lucemburskému říkalo „král cizinec“? | většinu času trávil mimo Čechy/neuměl číst a psát/byl turecký princ/nikdy nebyl korunován | většinu času trávil mimo Čechy | Jezdil po turnajích a válkách v Evropě. Přesto připojil Chebsko, Horní Lužici a většinu Slezska.
Jaké bylo křestní jméno Karla IV.? | Václav/Jan/Zikmund/Karel | Václav | Jméno Karel přijal při biřmování ve Francii podle svého strýce, francouzského krále.
Kde byl Karel IV. vychováván? | ve Francii/v Itálii/v Polsku/v Uhrách | ve Francii | Na francouzském královském dvoře se naučil pět jazyků a získal vzdělání.
Ve kterém roce založil Karel IV. univerzitu v Praze? | 1348/1344/1355/1357 | 1348 | Je to nejstarší univerzita ve střední Evropě – dnes Univerzita Karlova.
Kdy bylo pražské biskupství povýšeno na arcibiskupství? | 1344/973/1348/1415 | 1344 | Téhož roku začala stavba katedrály sv. Víta.
Kdo byl prvním pražským arcibiskupem? | Arnošt z Pardubic/Jan Nepomucký/svatý Vojtěch/Jan Rokycana | Arnošt z Pardubic | Arnošt z Pardubic byl vzdělaný rádce Karla IV.
Ve kterém roce byl Karel IV. korunován římským císařem? | 1355/1346/1348/1378 | 1355 | Korunovace proběhla v Římě. Českým králem byl už od roku 1346.
Jaký hrad nechal Karel IV. postavit pro uložení korunovačních klenotů a relikvií? | Karlštejn/Křivoklát/Kokořín/Bezděz | Karlštejn | Karlštejn byl založen roku 1348. Kaple sv. Kříže je vyzdobena obrazy Mistra Theodorika.
Který stavitel dokončoval katedrálu sv. Víta a postavil Karlův most? | Petr Parléř/Matyáš z Arrasu/Benedikt Rejt/Mistr Theodorik | Petr Parléř | Mladý stavitel z Gmündu převzal stavbu katedrály po Matyáši z Arrasu.
Kdo začal stavět katedrálu sv. Víta? | Matyáš z Arrasu/Petr Parléř/Benedikt Rejt/Mistr Theodorik | Matyáš z Arrasu | Francouzský stavitel začal roku 1344, po jeho smrti pokračoval Petr Parléř.
Co stanovila Zlatá bula Karla IV. (1356)? | pravidla volby římského krále sedmi kurfiřty/dědičný královský titul Přemyslovců/náboženskou svobodu/hlasování na univerzitě | pravidla volby římského krále sedmi kurfiřty | Český král patřil mezi sedm kurfiřtů (volitelů) a byl prvním ze světských kurfiřtů.
Jak se nazývá vlastní životopis Karla IV.? | Vita Caroli/Maiestas Carolina/Kronika Čechů/Orbis pictus | Vita Caroli | Karel v něm popsal své mládí a radil svým nástupcům.
Jak se nazývá zákoník, který Karel IV. navrhl, ale šlechta ho odmítla? | Maiestas Carolina/Zlatá bula Karla IV./Vita Caroli/Ius regale montanum | Maiestas Carolina | Zákoník by posílil moc krále, proto ho šlechta odmítla.
Jaká část Prahy vznikla roku 1348 na příkaz Karla IV.? | Nové Město/Malá Strana/Hradčany/Josefov | Nové Město | Nové Město pražské mělo široké ulice a velká náměstí – třeba dnešní Karlovo a Václavské.
Kdy začala stavba Karlova mostu? | 1357/1348/1172/1415 | 1357 | Most nahradil Juditin most, který zničila povodeň roku 1342.
Jaký přídomek dostal Karel IV.? | Otec vlasti/král železný a zlatý/liška ryšavá/král cizinec | Otec vlasti | Tak ho nazval už na pohřbu roku 1378 Vojtěch Raňkův z Ježova.
Kdo vydal roku 1409 Dekret kutnohorský? | Václav IV./Karel IV./Zikmund/Jiří z Poděbrad | Václav IV. | Václav IV. byl syn Karla IV. Měl spory se šlechtou i s církví.
Co změnil Dekret kutnohorský? | hlasování na pražské univerzitě – Češi získali tři hlasy/dědičnost královského titulu/pravidla těžby stříbra/volbu krále kurfiřty | hlasování na pražské univerzitě – Češi získali tři hlasy | Cizí „národy“ měly dohromady jen jeden hlas. Mnoho německých mistrů pak odešlo z Prahy.
Který kněz byl roku 1393 umučen a svržen z Karlova mostu? | Jan Nepomucký/Jan Hus/Jeroným Pražský/Jan Želivský | Jan Nepomucký | Generální vikář Jan z Pomuku zemřel ve sporu krále Václava IV. s arcibiskupem. Později byl prohlášen za svatého.
Kterého Lucemburka nazývali „liška ryšavá“? | Zikmund/Václav IV./Jan Lucemburský/Karel IV. | Zikmund | Husité ho nenáviděli, protože dal Husovi glejt, a přesto ho nechal upálit.
Kdy vymřeli Lucemburkové po meči? | 1437/1378/1419/1306 | 1437 | Roku 1437 zemřel Zikmund Lucemburský, poslední muž rodu.
Co dal Zikmund Janu Husovi před cestou do Kostnice? | glejt – slib bezpečného průchodu/korunu/biskupský úřad/odpustky | glejt – slib bezpečného průchodu | Slib nedodržel a Hus byl v Kostnici upálen. Husité pak Zikmunda nenáviděli.
Od kterého roku byl Zikmund uznán za českého krále? | od roku 1436/od roku 1419/od roku 1310/od roku 1415 | od roku 1436 | Husité ho dlouho nepřijali. Uznali ho až po kompaktátech roku 1436 a o rok později zemřel.
`);

  const HUSIT = B('husit', Q, `
Kde kázal mistr Jan Hus? | v Betlémské kapli/v katedrále sv. Víta/v Týnském chrámu/na Vyšehradě | v Betlémské kapli | V Betlémské kapli na Starém Městě se kázalo česky.
Co Jan Hus kritizoval? | prodej odpustků a bohatství církve/stavbu katedrál/vládu Karla IV./univerzitu | prodej odpustků a bohatství církve | Odpustky měly za peníze zbavit trestu za hříchy. Hus to považoval za podvod.
Kterým anglickým učencem se Hus inspiroval? | Janem Viklefem/Martinem Lutherem/Erasmem Rotterdamským/Janem Kalvínem | Janem Viklefem | Viklef kritizoval bohatství církve už ve 14. století. Luther a Kalvín žili až po Husovi.
Kam odjel Hus roku 1414 obhajovat své učení? | na koncil do Kostnice/do Říma k papeži/do Basileje/na univerzitu do Paříže | na koncil do Kostnice | Kostnice leží u Bodamského jezera v Německu.
Kdo dal Husovi ochranný glejt na cestu do Kostnice? | král Zikmund/Václav IV./papež Jan XXIII./Jan Žižka | král Zikmund | Glejt měl Husovi zaručit bezpečí. Zikmund ho nedodržel.
Kdy byl Jan Hus upálen? | 6. července 1415/30. července 1419/28. září 935/8. listopadu 1620 | 6. července 1415 | Hus odmítl odvolat své učení. Proto je 6. červenec státním svátkem.
Který Husův přítel byl upálen v Kostnici o rok později? | Jeroným Pražský/Jan Želivský/Jakoubek ze Stříbra/Prokop Holý | Jeroným Pražský | Jeroným Pražský byl upálen roku 1416.
Co je symbolem husitů? | kalich/kříž s mečem/lev/orlice | kalich | Kalich znamená přijímání pod obojí – i z kalicha s vínem. Husitům se říkalo kališníci.
Co znamená přijímání pod obojí? | věřící přijímají chléb i víno/kázání česky i latinsky/modlitba ráno i večer/půst v pátek i ve středu | věřící přijímají chléb i víno | Dřív dostávali víno při mši jen kněží, věřící jen chléb.
Ve kterém roce byla první pražská defenestrace? | 1419/1415/1618/1434 | 1419 | Defenestrace = vyhození z okna. Roku 1419 začala husitská revoluce.
Kdo vedl průvod, který svrhl konšely z oken Novoměstské radnice? | Jan Želivský/Jan Žižka/Jan Hus/Prokop Holý | Jan Želivský | Radikální kazatel Jan Želivský vedl průvod 30. července 1419.
Který husitský hejtman nikdy neprohrál bitvu? | Jan Žižka/Prokop Holý/Jan Želivský/Jiří z Poděbrad | Jan Žižka | Jan Žižka z Trocnova byl jednooký, později úplně oslepl, a přesto vítězil.
Kde porazil Žižka roku 1420 první křížovou výpravu? | na Vítkově/u Lipan/u Domažlic/na Bílé hoře | na Vítkově | Vítkov je vrch v Praze. Čtvrť pod ním se dnes jmenuje Žižkov.
Jak se nazývalo husitské opevnění z vozů? | vozová hradba/palisáda/barbakán/bergfrit | vozová hradba | Spojené vozy tvořily pohyblivou pevnost. Z vozů se střílelo z píšťal a kuší.
Které město založili radikální husité roku 1420? | Tábor/Kutnou Horu/Jihlavu/České Budějovice | Tábor | Jméno má podle biblické hory Tábor. Radikálním husitům se říkalo táborité.
Kde zemřel roku 1424 Jan Žižka? | u Přibyslavi/u Lipan/na Vítkově/u Sudoměře | u Přibyslavi | Zemřel na nemoc (snad mor) při obléhání hradu Přibyslav.
Jak se nazvali Žižkovi bojovníci po jeho smrti? | sirotci/táborité/orebité/jezuité | sirotci | Cítili se jako sirotci, protože ztratili svého otce Žižku.
Jak se nazývají hlavní požadavky husitů? | Čtyři artikuly pražské/Dekret kutnohorský/Basilejská kompaktáta/Rudolfův majestát | Čtyři artikuly pražské | Svobodné kázání, přijímání pod obojí, chudá církev a trestání hříchů.
Kdo vedl husity po Žižkově smrti a podnikal spanilé jízdy? | Prokop Holý/Jan Želivský/Jiří z Poděbrad/Jan Rokycana | Prokop Holý | Spanilé jízdy byly výpravy husitů do sousedních zemí.
Kde se dala na útěk poslední křížová výprava proti husitům roku 1431? | u Domažlic/na Vítkově/u Lipan/u Kutné Hory | u Domažlic | Prý stačilo, že křižáci uslyšeli píseň Ktož jsú boží bojovníci.
Ve které bitvě porazili roku 1434 umírnění husité a katolíci radikální husity? | u Lipan/u Domažlic/na Vítkově/u Sudoměře | u Lipan | Padl v ní Prokop Holý. Husitské války skončily.
Co povolovala Basilejská kompaktáta (1436)? | přijímání pod obojí v Čechách/svobodu všech náboženství/návrat cizích mistrů na univerzitu/zrušení desátků | přijímání pod obojí v Čechách | Kompaktáta byla vyhlášena roku 1436 v Jihlavě. Zikmund byl pak přijat za krále.
Jak začíná slavná husitská válečná píseň? | Ktož jsú boží bojovníci/Hospodine, pomiluj ny/Svatý Václave/Kde domov můj | Ktož jsú boží bojovníci | Píseň sloužila i jako vojenský řád.
Kterým anglickým kazatelem se Jan Hus inspiroval? | Janem Viklefem/Martinem Lutherem/Janem Kalvínem/Erasmem Rotterdamským | Janem Viklefem | Viklef kritizoval bohatství církve už ve 14. století. Luther a Kalvín působili až v 16. století.
`);

  const PODEBR = B('podebr', Q, `
Kdo byl roku 1458 zvolen českým králem? | Jiří z Poděbrad/Vladislav II. Jagellonský/Ladislav Pohrobek/Matyáš Korvín | Jiří z Poděbrad | Jiří byl český šlechtic, ne člen královského rodu. Zvolili ho stavové.
Jak se přezdívá Jiřímu z Poděbrad? | husitský král/král Bene/Otec vlasti/zimní král | husitský král | Jiří byl kališník a hájil kompaktáta.
Jaký mírový návrh poslal Jiří z Poděbrad evropským panovníkům? | svaz panovníků, kteří budou spory řešit mírně/plán křížové výpravy do Ameriky/sjednocení všech církví pod papežem/zákaz turnajů | svaz panovníků, kteří budou spory řešit mírně | Svaz měl také společně bránit Evropu proti Turkům. Je to předchůdce dnešních mezinárodních organizací.
S kým vedl Jiří z Poděbrad válku? | s uherským králem Matyášem Korvínem/s Rudolfem Habsburským/s Otou Braniborským/s osmanskými Turky | s uherským králem Matyášem Korvínem | Matyáš Korvín bojoval proti husitskému králi s podporou papeže.
Který mladý král zemřel roku 1457 v 17 letech? | Ladislav Pohrobek/Ludvík Jagellonský/Václav III./Zikmund | Ladislav Pohrobek | Narodil se až po smrti svého otce Albrechta – odtud jméno Pohrobek.
Jak se jmenovala náboženská společnost, která vznikla roku 1457? | Jednota bratrská/jezuité/templáři/kališníci | Jednota bratrská | Bratři žili skromně, odmítali násilí a později se proslavili vzděláním a Biblí kralickou.
Z jehož učení vycházela Jednota bratrská? | z učení Petra Chelčického/z učení Martina Luthera/z učení Jana Kalvína/z učení Jana Amose Komenského | z učení Petra Chelčického | Chelčický odmítal válku a násilí. Komenský byl až mnohem později biskupem Jednoty.
Proč se Vladislavu II. Jagellonskému říkalo „král Bene“? | na všechno odpovídal „dobře“/byl výborný válečník/stavěl mnoho kostelů/pocházel z Itálie | na všechno odpovídal „dobře“ | Bene latinsky znamená dobře. Král byl slabý a vyhovoval šlechtě.
Co zaručil Kutnohorský náboženský mír (1485)? | rovnoprávnost katolíků a kališníků/zákaz Jednoty bratrské/dědičnost trůnu Habsburků/vyhnání všech nekatolíků | rovnoprávnost katolíků a kališníků | Katolíci a kališníci se měli navzájem snášet a nikoho nesměli k víře nutit.
Jak se jmenuje sál na Pražském hradě postavený za Vladislava II.? | Vladislavský sál/Rytířský sál/Španělský sál/Valdštejnský palác | Vladislavský sál | Má krásnou klenbu a byl největším sálem ve střední Evropě. Konaly se v něm i turnaje.
Kdo postavil Vladislavský sál? | Benedikt Rejt/Petr Parléř/Matyáš z Arrasu/Mistr Theodorik | Benedikt Rejt | Stavitel Benedikt Rejt postavil i klenbu chrámu sv. Barbory v Kutné Hoře.
Komu dalo více moci Vladislavské zřízení zemské (1500)? | šlechtě/králi/měšťanům/poddaným | šlechtě | Zemské zřízení posílilo moc pánů a rytířů na úkor měst i krále.
Kde zahynul roku 1526 Ludvík Jagellonský? | u Moháče/u Lipan/na Bílé hoře/u Kresčaku | u Moháče | Mladý král se utopil při útěku z bitvy s Turky.
Který rod vládl v Čechách po Jagelloncích? | Habsburkové/Lucemburkové/Přemyslovci/Piastovci | Habsburkové | Roku 1526 byl zvolen Ferdinand I. Habsburský. Habsburkové vládli až do roku 1918.`);

  const GOT = B('got', Q, `
Jaký oblouk je typický pro gotiku? | lomený/půlkruhový/rovný/podkovovitý | lomený | Lomený oblouk umožnil stavět vysoko a otevřít zdi velkým oknům.
Jak se nazývají barevná okna v gotických chrámech? | vitráže/fresky/sgrafita/mozaiky | vitráže | Vitráže se skládají z barevných skel spojených olovem a zobrazují biblické příběhy.
Jak se nazývá kruhové okno v průčelí gotického chrámu? | rozeta/arkýř/apsida/kopule | rozeta | Rozeta připomíná rozkvetlou růži.
Jaká klenba je typická pro gotiku? | žebrová/valená/kopulová/žádná | žebrová | Váhu klenby nesou kamenná žebra a vedou ji do pilířů.
Co drží gotickou stavbu zvenku, aby se zdi nerozjely? | opěrný systém z pilířů a oblouků/silné zdi bez oken/dřevěné trámy/podzemní sklepy | opěrný systém z pilířů a oblouků | Opěrné pilíře a oblouky přebírají tlak klenby, proto mohou mít zdi velká okna.
Která z těchto staveb je gotická? | katedrála sv. Víta/rotunda sv. Martina/bazilika sv. Jiří/letohrádek královny Anny | katedrála sv. Víta | Rotunda a bazilika jsou románské, letohrádek je renesanční.
Ve které zemi gotika vznikla? | ve Francii/v Itálii/v Čechách/v Anglii | ve Francii | Gotika vznikla ve 12. století v okolí Paříže.
Kdy se v Čechách stavělo gotickým slohem? | od 13. do počátku 16. století/v 10.–12. století/v 17. století/v 19. století | od 13. do počátku 16. století | Nejslavnější je gotika doby Karla IV. Pak ji vystřídala renesance.
Jaké jsou gotické stavby ve srovnání s románskými? | vysoké, štíhlé a s velkými okny/nízké, masivní a s malými okny/kruhové a bez věží/dřevěné | vysoké, štíhlé a s velkými okny | Gotické stavby jako by se tyčily k nebi.
Kdo vymaloval obrazy v kapli sv. Kříže na Karlštejně? | Mistr Theodorik/Petr Parléř/Leonardo da Vinci/Albrecht Dürer | Mistr Theodorik | Theodorik byl dvorním malířem Karla IV.
Jak se jmenuje první česky psaná veršovaná kronika? | Dalimilova kronika/Kosmova kronika/Fredegarova kronika/Vita Caroli | Dalimilova kronika | Vznikla na počátku 14. století a je psaná česky.
Kde stojí gotický chrám sv. Barbory? | v Kutné Hoře/v Praze/v Brně/v Táboře | v Kutné Hoře | Patronkou horníků je svatá Barbora – Kutná Hora byla město stříbra.
Jak se jmenuje slavná gotická katedrála v Paříži? | Notre-Dame/Hagia Sofia/Svatý Petr/Westminster | Notre-Dame | Notre-Dame znamená Naše Paní – Panna Maria.
Jaká gotická stavba vede přes Vltavu? | Karlův most/Juditin most/Mánesův most/Nuselský most | Karlův most | Karlův most stavěl Petr Parléř od roku 1357.
Který gotický chrám stojí na Staroměstském náměstí v Praze? | Týnský chrám/katedrála sv. Víta/chrám sv. Barbory/Notre-Dame | Týnský chrám | Katedrála sv. Víta je na Pražském hradě, chrám sv. Barbory v Kutné Hoře a Notre-Dame v Paříži.
`);

  /* ===================== VI. Raný novověk ===================== */
  const OBJEV = B('objev', Q, `
Proč hledali Evropané v 15. století novou cestu do Indie? | Turci ovládli obchodní cesty na Východ/chtěli najít Ameriku/v Indii žili křesťané/Evropě došlo obilí | Turci ovládli obchodní cesty na Východ | Koření, hedvábí a drahé kameny z Asie byly v Evropě velmi drahé, cesta přes Turky byla zavřená.
Kdo jako první obeplul jižní cíp Afriky – mys Dobré naděje? | Bartolomeu Dias/Vasco da Gama/Kryštof Kolumbus/Fernão de Magalhães | Bartolomeu Dias | Portugalec Dias tam doplul roku 1488.
Ve kterém roce doplul Kolumbus do Ameriky? | 1492/1488/1498/1519 | 1492 | Dne 12. října 1492 přistál na ostrově v Bahamách.
Pro kterou zemi plul Kryštof Kolumbus? | pro Španělsko/pro Portugalsko/pro Anglii/pro Benátky | pro Španělsko | Kolumbus pocházel z Janova, ale plavbu mu zaplatili španělští panovníci Isabela a Ferdinand.
Kam si Kolumbus myslel, že doplul? | do Indie/do Číny/do Afriky/na nový kontinent | do Indie | Proto původní obyvatele Ameriky nazval Indiány.
Kdo jako první doplul po moři kolem Afriky do Indie? | Vasco da Gama/Kryštof Kolumbus/Bartolomeu Dias/Fernão de Magalhães | Vasco da Gama | Roku 1498 doplul do indického přístavu Kalikat.
Po kom dostala Amerika jméno? | po Amerigu Vespuccim/po Kryštofu Kolumbovi/po Fernãu de Magalhãesovi/po Hernánu Cortésovi | po Amerigu Vespuccim | Amerigo Vespucci poznal, že objevená země není Indie, ale nový kontinent.
Kdo vedl první plavbu kolem světa (1519–1522)? | Fernão de Magalhães/Vasco da Gama/Kryštof Kolumbus/Hernán Cortés | Fernão de Magalhães | Magalhães zahynul na Filipínách, plavbu dokončil Juan Sebastián Elcano.
Co dokázala první plavba kolem světa? | že Země je kulatá/že Amerika je Indie/že Afrika je ostrov/že se nedá plout na západ | že Země je kulatá | Loď plula stále na západ a vrátila se z východu.
Kdo dobyl a zničil říši Aztéků v Mexiku? | Hernán Cortés/Francisco Pizarro/Kryštof Kolumbus/Amerigo Vespucci | Hernán Cortés | Cortés dobyl hlavní město Aztéků Tenochtitlán v letech 1519–1521.
Kdo dobyl říši Inků v Jižní Americe? | Francisco Pizarro/Hernán Cortés/Vasco da Gama/Bartolomeu Dias | Francisco Pizarro | Inkové žili v Andách, v dnešním Peru.
Jak se nazývali španělští dobyvatelé Ameriky? | conquistadoři/křižáci/templáři/hugenoti | conquistadoři | Conquistador španělsky znamená dobyvatel.
Které indiánské civilizace žily v Americe před příchodem Evropanů? | Aztékové, Mayové a Inkové/Avaři, Hunové a Maďaři/Frankové a Vandalové/Arabové a Turci | Aztékové, Mayové a Inkové | Měly velká města, chrámy-pyramidy a vlastní písmo nebo uzlové záznamy.
Jak se nazývala lehká plachetnice zámořských objevitelů? | karavela/drakkar/galéra/trireme | karavela | Karavela byla rychlá a dokázala plout i proti větru.
Jaký přístroj pomáhal námořníkům určit směr? | kompas/dalekohled/teploměr/parní stroj | kompas | Střelka kompasu ukazuje na sever. Dalekohled vznikl až kolem roku 1608.
Která plodina pochází z Ameriky? | brambory/pšenice/žito/ječmen | brambory | Z Ameriky jsou i kukuřice, rajčata, kakao, tabák, fazole a paprika.
Která plodina pochází z Ameriky? | kukuřice/rýže/oves/hrách | kukuřice | Kukuřici pěstovali už Mayové a Aztékové.
Co přinesly zámořské objevy původním obyvatelům Ameriky? | zánik jejich říší a nemoci/obchod s kořením/vzdělání a univerzity/ochranu před Turky | zánik jejich říší a nemoci | Mnoho Indiánů zemřelo na nemoci z Evropy. Do Ameriky se pak dováželi otroci z Afriky.
Kam se po zámořských objevech přesunul hlavní obchod? | k Atlantiku – do přístavů Španělska, Portugalska, Nizozemí a Anglie/do Středomoří k Benátkám/na Hedvábnou stezku/do Kutné Hory | k Atlantiku – do přístavů Španělska, Portugalska, Nizozemí a Anglie | Benátky a Janov přestaly být hlavními obchodními městy Evropy.
`);

  const HUMAN = B('human', Q, `
Kde vznikl humanismus a renesance? | v Itálii/ve Francii/v Čechách/v Anglii | v Itálii | Hlavně ve Florencii, ve 14. a 15. století.
Co znamená slovo renesance? | znovuzrození/nové náboženství/velká stavba/obrana víry | znovuzrození | Znovu se rodí zájem o antiku – starověké Řecko a Řím.
K čemu se renesance vracela? | k antice/k románskému slohu/k pravěku/k byzantskému umění | k antice | Renesanční umělci obdivovali antické sochy, stavby a myslitele.
Co postavil humanismus do středu pozornosti? | člověka a jeho schopnosti/papeže a církev/krále a šlechtu/válku a boj | člověka a jeho schopnosti | Humanus latinsky znamená lidský.
Kdo namaloval Monu Lisu? | Leonardo da Vinci/Michelangelo/Raffael/Mistr Theodorik | Leonardo da Vinci | Leonardo byl malíř, vynálezce i přírodovědec.
Kdo vytvořil sochu Davida a vymaloval strop Sixtinské kaple? | Michelangelo/Leonardo da Vinci/Raffael/Albrecht Dürer | Michelangelo | Michelangelo Buonarroti byl sochař, malíř i architekt.
Kdo vynalezl knihtisk s pohyblivými literami? | Johannes Gutenberg/Erasmus Rotterdamský/Mikuláš Koperník/Martin Luther | Johannes Gutenberg | Knihy se mohly tisknout rychle a levně – vzdělání se šířilo.
Kdy přibližně vznikl Gutenbergův knihtisk? | kolem roku 1450/kolem roku 1348/kolem roku 1600/kolem roku 1200 | kolem roku 1450 | Gutenberg tiskl v Mohuči. Jeho nejslavnější tisk je Bible.
Kdo přišel s myšlenkou, že Země obíhá kolem Slunce? | Mikuláš Koperník/Galileo Galilei/Tycho Brahe/Johannes Kepler | Mikuláš Koperník | Polský astronom. Galileo jeho myšlenku později potvrdil dalekohledem.
Jak se nazývá názor, že ve středu je Slunce a planety obíhají kolem něj? | heliocentrismus/geocentrismus/humanismus/reformace | heliocentrismus | Helios řecky znamená Slunce. Dřív platil geocentrismus – Země ve středu.
Kdo napsal Dekameron? | Giovanni Boccaccio/Dante Alighieri/Francesco Petrarca/Erasmus Rotterdamský | Giovanni Boccaccio | Dekameron je sbírka sta povídek, které si vyprávějí mladí lidé ukrytí před morem.
Kdo napsal Božskou komedii? | Dante Alighieri/Giovanni Boccaccio/Francesco Petrarca/William Shakespeare | Dante Alighieri | Dante v ní popisuje putování peklem, očistcem a rájem.
Kdo byl nejslavnější humanista, autor Chvály bláznivosti? | Erasmus Rotterdamský/Martin Luther/Mikuláš Koperník/Daniel Adam z Veleslavína | Erasmus Rotterdamský | Erasmus pocházel z Rotterdamu v Nizozemí.
Jak se nazývali bohatí podporovatelé umění, třeba Medicejové? | mecenáši/kurfiřti/vazalové/conquistadoři | mecenáši | Medicejové byla bankéřská rodina ve Florencii.
Jak se nazývá renesanční výzdoba fasád vyškrabáváním do omítky? | sgrafito/vitráž/freska/mozaika | sgrafito | Do tmavé omítky se natře světlá a vyškrábe vzor – třeba na zámku v Litomyšli.
Která stavba je renesanční? | letohrádek královny Anny/katedrála sv. Víta/bazilika sv. Jiří/Karlův most | letohrádek královny Anny | Letohrádek na Pražském hradě dal postavit Ferdinand I. pro svou manželku.
Který zámek je typickou renesanční stavbou se sgrafity? | Litomyšl/Karlštejn/Bouzov/Hluboká | Litomyšl | Zámek Litomyšl je zapsán na seznamu UNESCO.
Jak se nazývá bible přeložená Jednotou bratrskou? | Bible kralická/Bible Gutenbergova/Kodex vyšehradský/Dalimilova kronika | Bible kralická | Vytiskli ji v Kralicích nad Oslavou v letech 1579–1593. Její čeština se stala vzorem.
Kdo byl slavný český vydavatel doby humanismu? | Daniel Adam z Veleslavína/Václav Hájek z Libočan/Petr Chelčický/Kosmas | Daniel Adam z Veleslavína | Konec 16. století se podle něj nazývá doba veleslavínská.
Kdo napsal Kroniku českou plnou pověstí (1541)? | Václav Hájek z Libočan/Kosmas/Dalimil/Daniel Adam z Veleslavína | Václav Hájek z Libočan | Hájkova kronika byla oblíbená, ale mnohé si vymyslel.
Který italský básník psal sonety o Lauře? | Francesco Petrarca/Dante Alighieri/Giovanni Boccaccio/Erasmus Rotterdamský | Francesco Petrarca | Dante napsal Božskou komedii, Boccaccio Dekameron. Erasmus byl nizozemský humanista.
Který renesanční malíř proslul obrazy madon a freskou Athénská škola? | Raffael/Leonardo da Vinci/Michelangelo/Mistr Theodorik | Raffael | Leonardo namaloval Monu Lisu, Michelangelo strop Sixtinské kaple. Theodorik byl gotický malíř z Karlštejna.
Které české město má renesanční náměstí a zámek zapsané na seznamu UNESCO? | Telč/Kutná Hora/Tábor/Cheb | Telč | Domy na náměstí mají arkády a štíty. Renesanční jsou i letohrádek královny Anny a zámek Litomyšl.
`);

  const REFOR = B('refor', Q, `
Kdo zahájil roku 1517 reformaci? | Martin Luther/Jan Kalvín/Jan Hus/Ignác z Loyoly | Martin Luther | Luther byl německý kněz a profesor ve Wittenbergu.
Kde zveřejnil Luther svých 95 tezí? | ve Wittenbergu/v Ženevě/v Římě/v Kostnici | ve Wittenbergu | Wittenberg je město v Sasku.
Proti čemu Luther hlavně vystoupil? | proti prodeji odpustků/proti Turkům/proti knihtisku/proti zámořským objevům | proti prodeji odpustků | Peníze z odpustků šly i na stavbu chrámu sv. Petra v Římě – stejně to kritizoval už Hus.
Do jakého jazyka přeložil Luther bibli? | do němčiny/do češtiny/do latiny/do angličtiny | do němčiny | Každý měl moci číst bibli ve svém jazyce.
Jak se nazývají Lutherovi stoupenci? | luteráni (evangelíci)/kalvinisté/jezuité/anglikáni | luteráni (evangelíci) | Luteráni uznávají jako zdroj víry hlavně bibli.
Ve kterém městě působil Jan Kalvín? | v Ženevě/ve Wittenbergu/v Londýně/v Paříži | v Ženevě | Ženeva ve Švýcarsku se stala centrem kalvinismu.
Jak se nazývá Kalvínovo učení, že Bůh předem určil, kdo bude spasen? | předurčení/kompaktáta/odpustky/schizma | předurčení | Kalvinisté žili přísně, pracovitě a skromně.
Jak se nazývali kalvinisté ve Francii? | hugenoti/puritáni/luteráni/jezuité | hugenoti | V Anglii se přísným kalvinistům říkalo puritáni.
Proč se anglický král Jindřich VIII. rozešel s papežem? | papež mu nepovolil rozvod/papež mu zakázal válku s Francií/papež podporoval Turky/papež odmítl jeho korunovaci | papež mu nepovolil rozvod | Jindřich VIII. se roku 1534 sám prohlásil hlavou anglické církve – vznikla anglikánská církev.
Jak se nazývá snaha katolické církve zastavit reformaci a obnovit se? | protireformace/renesance/reconquista/husitství | protireformace | Říká se jí i katolická reformace.
Kdo založil jezuitský řád? | Ignác z Loyoly/Martin Luther/Jan Kalvín/František z Assisi | Ignác z Loyoly | Jezuité (Tovaryšstvo Ježíšovo) zakládali školy a šířili katolickou víru.
Který koncil (1545–1563) obnovil katolickou církev? | tridentský/kostnický/basilejský/clermontský | tridentský | Koncil se konal v Tridentu v severní Itálii.
Co znamenala zásada „Čí panství, toho náboženství“? | poddaní musí mít víru svého pána/každý si smí zvolit víru/všichni musí být katolíci/náboženství se zakazuje | poddaní musí mít víru svého pána | Zásadu přijal roku 1555 augšpurský náboženský mír.
Kterým mírem byla roku 1555 přijata zásada „Čí panství, toho náboženství“? | augšpurským/vestfálským/kutnohorským/nantským | augšpurským | Augšpurský mír ukončil náboženské boje v Německu.
Co se stalo o Bartolomějské noci roku 1572? | v Paříži byli povražděni hugenoti/v Kostnici byl upálen Hus/v Praze vypukla defenestrace/Turci dobyli Vídeň | v Paříži byli povražděni hugenoti | Katolíci zabili tisíce francouzských kalvinistů.
Který edikt zaručil roku 1598 hugenotům náboženskou svobodu? | edikt nantský/Rudolfův majestát/Dekret kutnohorský/Zlatá bula | edikt nantský | Vydal ho francouzský král Jindřich IV.`);

  const EVR16 = B('evr16', Q, `
Čí sňatek sjednotil Španělsko? | Isabely Kastilské a Ferdinanda Aragonského/Jindřicha VIII. a Kateřiny Aragonské/Karla V. a Isabely Portugalské/Filipa II. a Marie Tudorovny | Isabely Kastilské a Ferdinanda Aragonského | Sňatkem roku 1469 se spojila Kastilie s Aragonií.
O kterém panovníkovi se říkalo, že nad jeho říší „slunce nezapadá“? | Karel V./Ivan IV. Hrozný/Alžběta I./Sulejman I. Nádherný | Karel V. | Habsburk Karel V. vládl Španělsku, Nizozemí, Svaté říši římské i americkým koloniím.
Proti komu povstali v 16. století Nizozemci? | proti Španělsku/proti Anglii/proti Francii/proti Turkům | proti Španělsku | Nizozemí patřilo španělským Habsburkům. Povstání vedl Vilém Oranžský.
Kdo vedl povstání Nizozemců? | Vilém Oranžský/Filip II./Karel V./Jindřich IV. | Vilém Oranžský | Severní Nizozemí se osvobodilo a stalo se republikou.
Jak se nazývalo španělské loďstvo poražené Anglií roku 1588? | Neporazitelná armada/Zlatá horda/hanza/Svatá liga | Neporazitelná armada | Armada byla poražena u břehů Anglie. Anglie se pak stala námořní velmocí.
Ve kterém roce byla poražena španělská Armada? | 1588/1492/1618/1415 | 1588 | Za vlády anglické královny Alžběty I.
Která anglická královna porazila španělskou Armadu? | Alžběta I./Marie Stuartovna/Isabela Kastilská/Marie Tudorovna | Alžběta I. | Doba Alžběty I. je zlatým věkem Anglie.
Který slavný dramatik žil za vlády Alžběty I.? | William Shakespeare/Dante Alighieri/Giovanni Boccaccio/Francesco Petrarca | William Shakespeare | Shakespeare napsal Romea a Julii nebo Hamleta.
Který rod vládl v Anglii v 16. století? | Tudorovci/Habsburkové/Bourboni/Kapetovci | Tudorovci | K Tudorovcům patřili Jindřich VIII. i Alžběta I.
Který francouzský král vydal edikt nantský? | Jindřich IV./Ludvík XIV./Karel VII./František I. | Jindřich IV. | Jindřich IV. byl dřív hugenot, kvůli trůnu přestoupil ke katolíkům.
Kdo byl prvním ruským carem (1547)? | Ivan IV. Hrozný/Vladimír I./Petr Veliký/Ivan III. | Ivan IV. Hrozný | Car je ruský titul odvozený od slova caesar – císař.
Kdo v Rusku setřásl roku 1480 nadvládu Zlaté hordy? | Ivan III./Ivan IV. Hrozný/Vladimír I./Rurik | Ivan III. | Ivan III. sjednotil ruské země kolem Moskvy.
Který sultán vedl Osmanskou říši na vrcholu její moci? | Sulejman I. Nádherný/Mehmed II./Saladin/Čingischán | Sulejman I. Nádherný | Za něj Turci zvítězili u Moháče (1526) a obléhali Vídeň (1529).
Co povolil edikt nantský (1598)? | svobodu vyznání hugenotům/prodej odpustků/vyhnání jezuitů/volbu krále | svobodu vyznání hugenotům | Vydal ho francouzský král Jindřich IV. a ukončil tak náboženské války ve Francii.
`);

  const HABSB = B('habsb', Q, `
Kdy nastoupili Habsburkové na český trůn? | 1526/1471/1620/1437 | 1526 | Po smrti Ludvíka Jagellonského u Moháče zvolili stavové Ferdinanda I. Habsburského.
Který Habsburk byl roku 1526 zvolen českým králem? | Ferdinand I./Rudolf II./Ferdinand II./Matyáš | Ferdinand I. | Ferdinand I. byl zároveň uherským králem.
Proti kterému panovníkovi povstali čeští stavové roku 1547? | proti Ferdinandovi I./proti Rudolfovi II./proti Jiřímu z Poděbrad/proti Fridrichu Falckému | proti Ferdinandovi I. | Povstání se nepovedlo a Ferdinand potrestal hlavně města.
Kam povolal Ferdinand I. roku 1556 jezuity? | do Prahy, do Klementina/do Kutné Hory, do Vlašského dvora/do Tábora/do Kostnice | do Prahy, do Klementina | Jezuité tam založili kolej a školu.
Který Habsburk přenesl na konci 16. století svůj císařský dvůr do Prahy? | Rudolf II./Ferdinand I./Matyáš/Ferdinand II. | Rudolf II. | Praha se za Rudolfa II. stala centrem umění a vědy.
Kteří slavní astronomové působili na dvoře Rudolfa II.? | Tycho Brahe a Johannes Kepler/Mikuláš Koperník a Galileo Galilei/Leonardo da Vinci a Michelangelo/Jan Hus a Jan Viklef | Tycho Brahe a Johannes Kepler | Tycho Brahe je pohřben v Týnském chrámu. Kepler v Praze objevil zákony pohybu planet.
Který malíř skládal portréty z ovoce, zeleniny a květin? | Giuseppe Arcimboldo/Leonardo da Vinci/Mistr Theodorik/Michelangelo | Giuseppe Arcimboldo | Arcimboldo vytvořil i portrét Rudolfa II. jako boha Vertumna.
Co zaručoval Rudolfův majestát (1609)? | náboženskou svobodu/dědičné právo Habsburků/jediné katolické náboženství/rovnoprávnost němčiny | náboženskou svobodu | Rudolf II. ho vydal pod tlakem nekatolických stavů.
Kdy byla druhá pražská defenestrace? | 23. května 1618/30. července 1419/8. listopadu 1620/21. června 1621 | 23. května 1618 | Stavové vyhodili z okna místodržící a písaře. Začalo stavovské povstání a třicetiletá válka.
Koho vyhodili stavové roku 1618 z okna Pražského hradu? | místodržící Slavatu a Martinice a písaře Fabricia/novoměstské konšely/jezuity z Klementina/krále Matyáše | místodržící Slavatu a Martinice a písaře Fabricia | Všichni tři pád přežili – spadli do příkopu.
Kdo byl zvolen stavy za krále a přezdívá se „zimní král“? | Fridrich Falcký/Ferdinand II./Matyáš/Albrecht z Valdštejna | Fridrich Falcký | Vládl jen jednu zimu (1619–1620). Po Bílé hoře uprchl.
Kdy byla bitva na Bílé hoře? | 8. listopadu 1620/23. května 1618/21. června 1621/24. října 1648 | 8. listopadu 1620 | Bitva trvala jen asi dvě hodiny.
Kdo zvítězil v bitvě na Bílé hoře? | vojsko Ferdinanda II. a Katolické ligy/české stavovské vojsko/Švédové/Turci | vojsko Ferdinanda II. a Katolické ligy | Stavovské vojsko bylo poraženo a povstání skončilo.
Kolik vůdců povstání bylo popraveno roku 1621 na Staroměstském náměstí? | 27/12/100/3 | 27 | Na dlažbě náměstí je připomíná 27 křížů.
Který slavný lékař a rektor univerzity byl mezi popravenými? | Jan Jesenius/Jan Hus/Jan Amos Komenský/Tycho Brahe | Jan Jesenius | Jesenius provedl v Praze první veřejnou pitvu.
Co stanovilo Obnovené zřízení zemské (1627)? | dědičné právo Habsburků a katolictví jako jediné náboženství/svobodu vyznání pro všechny/volbu krále stavy/vládu šlechty | dědičné právo Habsburků a katolictví jako jediné náboženství | Nekatolíci museli přestoupit, nebo odejít ze země.
Který jazyk se podle Obnoveného zřízení zemského stal rovnoprávným s češtinou? | němčina/latina/francouzština/španělština | němčina | Němčina pak postupně v úřadech převládla.
Proč musel Jan Amos Komenský odejít do exilu? | nebyl katolík – byl členem Jednoty bratrské/byl odsouzen za čarodějnictví/zradil krále/utekl před morem | nebyl katolík – byl členem Jednoty bratrské | Komenský byl biskupem Jednoty bratrské. Do Čech se už nikdy nevrátil.
Jak se přezdívá Janu Amosi Komenskému? | učitel národů/Otec vlasti/král Bene/husitský král | učitel národů | Jeho myšlenky o škole ovlivnily celou Evropu.
Která Komenského kniha je první obrázková učebnice? | Orbis pictus/Labyrint světa a ráj srdce/Didaktika/Kronika česká | Orbis pictus | Orbis pictus znamená Svět v obrazech.
Kde zemřel Jan Amos Komenský? | v Amsterdamu/v Praze/v Ženevě/v Kostnici | v Amsterdamu | Zemřel roku 1670 a je pohřben v nedalekém Naardenu.
Co znamená Komenského myšlenka „škola hrou“? | učit názorně, zajímavě a s radostí/ve škole si jen hrát/zrušit školy/učit jen hry | učit názorně, zajímavě a s radostí | Komenský chtěl, aby se děti učily rády a pochopily, co se učí.
Kterou knihu napsal Komenský jako alegorii o putování poutníka světem? | Labyrint světa a ráj srdce/Orbis pictus/Kronika česká/Bible kralická | Labyrint světa a ráj srdce | Orbis pictus je obrázková učebnice. Kroniku českou napsal Václav Hájek z Libočan, Bibli kralickou přeložila Jednota bratrská.
`);

  const VALKA = B('valka', Q, `
Jak dlouho trvala třicetiletá válka? | 1618–1648/1337–1453/1419–1436/1455–1485 | 1618–1648 | Válka trvala třicet let, odtud název.
Čím začala třicetiletá válka? | stavovským povstáním v Čechách/vpádem Turků do Uher/smrtí Rudolfa II./objevením Ameriky | stavovským povstáním v Čechách | Začátkem byla druhá pražská defenestrace roku 1618.
Kdo proti sobě bojoval ve třicetileté válce? | katolíci (Habsburkové) a protestanti/Anglie a Francie/husité a křižáci/Turci a Mongolové | katolíci (Habsburkové) a protestanti | Šlo o víru i o moc. Postupně se zapojila většina Evropy.
Který vojevůdce vedl císařská vojska a byl roku 1634 zavražděn v Chebu? | Albrecht z Valdštejna/Gustav II. Adolf/Jan Žižka/Fridrich Falcký | Albrecht z Valdštejna | Císař ho podezíral ze zrady a nechal ho zabít.
Které vévodství vytvořil Albrecht z Valdštejna na severu Čech? | Frýdlantské/Krumlovské/Opavské/Těšínské | Frýdlantské | Valdštejn z něj udělal zásobárnu pro svou armádu. Sídlil v Jičíně.
Jaký palác si nechal Valdštejn postavit v Praze? | Valdštejnský palác/Vladislavský sál/Klementinum/Karolinum | Valdštejnský palác | Dnes v něm sídlí Senát Parlamentu ČR.
Který švédský král padl roku 1632 u Lützenu? | Gustav II. Adolf/Karel XII./Kristián IV./Fridrich Falcký | Gustav II. Adolf | Švédové bojovali na straně protestantů.
Kdo bránil roku 1648 Karlův most a Staré Město proti Švédům? | pražští studenti a měšťané/jezuité z Klementina/francouzské vojsko/Valdštejnovi vojáci | pražští studenti a měšťané | Švédové obsadili Hradčany a Malou Stranu, ale přes most se nedostali.
Které cenné sbírky odvezli Švédové roku 1648 z Prahy? | rudolfínské sbírky/korunovační klenoty/Bibli kralickou/katedrálu sv. Víta | rudolfínské sbírky | Obrazy, sochy i knihy Rudolfa II. jsou dodnes ve Švédsku.
Jak se jmenuje mír, který ukončil třicetiletou válku? | vestfálský/augšpurský/kutnohorský/nantský | vestfálský | Uzavřen byl roku 1648 ve Vestfálsku.
Ve kterých městech se vyjednával vestfálský mír? | v Münsteru a Osnabrücku/ve Vídni a v Praze/v Paříži a Londýně/v Kostnici a Basileji | v Münsteru a Osnabrücku | Obě města leží ve Vestfálsku v Německu.
Které země získaly ve vestfálském míru nezávislost? | Nizozemí a Švýcarsko/Čechy a Morava/Polsko a Uhry/Švédsko a Dánsko | Nizozemí a Švýcarsko | České země zůstaly pod vládou Habsburků a katolické.
Jak dopadly české země po třicetileté válce? | byly zpustošené a ubyla asi třetina obyvatel/zbohatly z kořisti/získaly nezávislost/nebyly válkou zasaženy | byly zpustošené a ubyla asi třetina obyvatel | Válka, hlad a mor vylidnily celé kraje.`);

  /* ===================== obrázky – vlastní kresby (fungují offline) ===================== */
  const HL = '#ffb000', HLS = '#d1001f';
  const SV = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" class="ill" role="img" aria-label="${label}">${body}</svg>`;
  const on = (hl, k) => hl === k;
  const fill = (hl, k, f) => (on(hl, k) ? HL : f), stroke = (hl, k, s) => (on(hl, k) ? HLS : s);
  const ringAt = (hl, k, x, y, r) => (on(hl, k) ? `<circle class="hlp" cx="${x}" cy="${y}" r="${r || 18}" fill="none" stroke="${HLS}" stroke-width="3" stroke-dasharray="6 4"/>` : '');
  const T_ = (x, y, t, a, s) => `<text x="${x}" y="${y}" font-size="${s || 12}" text-anchor="${a || 'middle'}" fill="#2b2b2b" font-family="Figtree, sans-serif" font-weight="600">${t}</text>`;
  /* popisky v obrázcích: očíslované značky a legenda pod obrázkem (nic se nepřekrývá) */
  const LEG = [];
  const lab = (x1, y1, x2, y2, t) => { LEG.push(t); const n = LEG.length; return `<g><circle cx="${x1}" cy="${y1}" r="9" fill="#1d3557" stroke="#fff" stroke-width="2"/><text x="${x1}" y="${y1 + 4}" font-size="11" text-anchor="middle" fill="#fff" font-family="Figtree, sans-serif" font-weight="700">${n}</text></g>`; };
  const fin = (w, h, b, l) => { const leg = LEG.splice(0); return SV(w, h, b, l) + (leg.length ? `<figcaption class="leg">${leg.map((t, i) => `<span><b>${i + 1}</b>${t}</span>`).join('')}</figcaption>` : ''); };
  const ST = '#d9ceb8', STL = '#6b5d4a', ROOF = '#b5543c', SKY = '#e3eef9';
  function wall(w, h, c1, c2) { let b = `<rect width="${w}" height="${h}" fill="${c1}"/>`; for (let y = 18, r = 0; y <= h; y += 18, r++) { b += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${c2}"/>`; for (let x = r % 2 ? 0 : 22; x < w; x += 44) b += `<line x1="${x}" y1="${y - 18}" x2="${x}" y2="${y}" stroke="${c2}"/>`; } return b; }
  /* okno: románské, gotické, renesanční */
  function okno(t) {
    let b = '';
    if (t === 'ren') {
      b += '<rect width="240" height="200" fill="#6d5b47"/>';
      for (let y = 0, r = 0; y < 200; y += 16, r++) for (let x = r % 2 ? 12 : 0; x < 252; x += 24) b += `<path d="M${x} ${y + 1}l10 7-10 7-10-7z" fill="#efe4cc"/>`;
      b += '<rect x="70" y="44" width="100" height="128" fill="#efe4cc" stroke="#5a4a3a" stroke-width="3"/><path d="M62 44L120 16L178 44Z" fill="#efe4cc" stroke="#5a4a3a" stroke-width="3"/><rect x="82" y="56" width="76" height="106" fill="#9cc3e6" stroke="#5a4a3a" stroke-width="3"/><path d="M120 56V162M82 100H158" stroke="#5a4a3a" stroke-width="4"/><rect x="62" y="170" width="116" height="10" fill="#efe4cc" stroke="#5a4a3a" stroke-width="3"/>';
      return SV(240, 200, b, 'Okno');
    }
    b += wall(240, 200, '#e6d9bf', '#c4b28f');
    if (t === 'rom') {
      b += '<path d="M62 186V92A58 58 0 0 1 178 92V186Z" fill="#d3c19d" stroke="#8a7656" stroke-width="3"/><path d="M80 176V108A18 18 0 0 1 116 108V176Z" fill="#33475e"/><path d="M124 176V108A18 18 0 0 1 160 108V176Z" fill="#33475e"/><rect x="115" y="106" width="10" height="70" fill="#e6d9bf" stroke="#8a7656" stroke-width="2"/><rect x="110" y="100" width="20" height="8" rx="2" fill="#e6d9bf" stroke="#8a7656" stroke-width="2"/>';
      return SV(240, 200, b, 'Okno');
    }
    const pane = ['#d63031', '#fdcb6e', '#00b894', '#74b9ff', '#a29bfe', '#e17055'];
    b += '<path d="M68 194V96A104 104 0 0 1 120 5.9A104 104 0 0 1 172 96V194Z" fill="#d3c19d" stroke="#8a7656" stroke-width="3"/><path d="M80 188V100A80 80 0 0 1 120 30.7A80 80 0 0 1 160 100V188Z" fill="#1f3a6e"/>';
    for (const x0 of [86, 122]) { b += `<path d="M${x0} 184V112A32 32 0 0 1 ${x0 + 16} 84.3A32 32 0 0 1 ${x0 + 32} 112V184Z" fill="#2f6fd1"/>`; for (let y = 114, i = 0; y < 182; y += 12) for (let x = x0 + 2; x < x0 + 30; x += 10, i++) b += `<rect x="${x}" y="${y}" width="8" height="10" fill="${pane[(i + x0) % pane.length]}"/>`; }
    b += '<rect x="117" y="98" width="6" height="90" fill="#d3c19d"/><circle cx="120" cy="60" r="17" fill="#d63031" stroke="#d3c19d" stroke-width="3"/>';
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; b += `<line x1="120" y1="60" x2="${(120 + 17 * Math.cos(a)).toFixed(1)}" y2="${(60 + 17 * Math.sin(a)).toFixed(1)}" stroke="#d3c19d" stroke-width="2.5"/>`; }
    b += '<circle cx="120" cy="60" r="5" fill="#fdcb6e"/>';
    return SV(240, 200, b, 'Okno');
  }
  /* stavby: rotunda, bazilika, gotická katedrála, renesanční zámek */
  function stavba(t) {
    let b = `<rect width="260" height="190" fill="${SKY}"/><rect y="168" width="260" height="22" fill="#bcd9a0"/>`;
    const W = '#f1e6d2', E = '#8a7a63', win = (x, y, w, h) => `<path d="M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z" fill="#33475e"/>`;
    if (t === 'rot') {
      b += `<rect x="70" y="122" width="34" height="46" fill="${W}" stroke="${E}" stroke-width="2"/><path d="M66 124Q86 102 104 104V124Z" fill="${ROOF}"/><rect x="100" y="100" width="76" height="68" fill="${W}" stroke="${E}" stroke-width="2"/><path d="M94 102L138 50L182 102Z" fill="${ROOF}" stroke="#7a3e22" stroke-width="2"/><rect x="132" y="38" width="12" height="14" fill="${W}" stroke="${E}"/><path d="M129 39L138 26L147 39Z" fill="${ROOF}"/><path d="M138 26V16M134 20H142" stroke="#5a4a3a" stroke-width="2"/>${win(128, 118, 12, 16)}${win(82, 136, 8, 12)}<path d="M150 168V148A9 9 0 0 1 168 148V168Z" fill="#5b3b25"/>`;
      return SV(260, 190, b, 'Stavba');
    }
    if (t === 'baz') {
      b += `<rect x="22" y="126" width="22" height="42" fill="${W}" stroke="${E}" stroke-width="2"/><path d="M18 128Q33 112 44 114V128Z" fill="${ROOF}"/><rect x="42" y="118" width="168" height="50" fill="${W}" stroke="${E}" stroke-width="2"/><path d="M38 120L54 104H210V120Z" fill="${ROOF}"/><rect x="54" y="80" width="156" height="26" fill="${W}" stroke="${E}" stroke-width="2"/><path d="M50 82L62 64H210V82Z" fill="${ROOF}"/>`;
      for (let x = 64; x < 200; x += 24) b += win(x, 84, 8, 16) + win(x + 4, 128, 10, 22);
      b += `<rect x="226" y="46" width="22" height="122" fill="#f7f1e6" stroke="${E}" stroke-width="2"/><path d="M224 48L237 26L250 48Z" fill="${ROOF}"/><rect x="206" y="40" width="24" height="128" fill="#f7f1e6" stroke="${E}" stroke-width="2"/><path d="M203 42L218 16L233 42Z" fill="${ROOF}"/>${win(213, 60, 10, 18)}${win(213, 96, 10, 18)}${win(232, 70, 10, 18)}`;
      return SV(260, 190, b, 'Stavba');
    }
    if (t === 'got') {
      const G = '#e2d7c3', SP = '#6f7f8f', lan = (x, y, w, h) => `<path d="M${x} ${y + h}V${y + w}A${w} ${w} 0 0 1 ${x + w / 2} ${(y + w - Math.sqrt(0.75) * w).toFixed(1)}A${w} ${w} 0 0 1 ${x + w} ${y + w}V${y + h}Z" fill="#2f5aa8"/>`;
      b += `<rect x="150" y="96" width="96" height="72" fill="${G}" stroke="${E}" stroke-width="2"/><path d="M150 98L160 80H246V98Z" fill="${SP}"/>`;
      for (const x of [166, 198, 230]) b += `<rect x="${x}" y="106" width="10" height="62" fill="${G}" stroke="${E}"/><path d="M${x - 1} 108L${x + 5} 92L${x + 11} 108Z" fill="${SP}"/><path d="M${x + 10} 112Q${x + 16} 102 ${x + 24} 100" fill="none" stroke="${E}" stroke-width="4"/>`;
      b += lan(178, 112, 14, 48) + lan(210, 112, 14, 48);
      b += `<rect x="40" y="52" width="34" height="116" fill="${G}" stroke="${E}" stroke-width="2"/><rect x="116" y="52" width="34" height="116" fill="${G}" stroke="${E}" stroke-width="2"/><path d="M36 54L57 6L78 54Z" fill="${SP}"/><path d="M112 54L133 6L154 54Z" fill="${SP}"/><rect x="74" y="80" width="42" height="88" fill="${G}" stroke="${E}" stroke-width="2"/><path d="M70 82L95 54L120 82Z" fill="${G}" stroke="${E}" stroke-width="2"/><circle cx="95" cy="100" r="12" fill="#3a5fcd" stroke="${E}" stroke-width="2"/><path d="M83 100H107M95 88V112M87 92L103 108M103 92L87 108" stroke="${G}" stroke-width="2"/><path d="M82 168V146A26 26 0 0 1 95 123.5A26 26 0 0 1 108 146V168Z" fill="#5b3b25"/>${lan(49, 70, 16, 40)}${lan(125, 70, 16, 40)}`;
      return SV(260, 190, b, 'Stavba');
    }
    b += `<rect x="40" y="72" width="180" height="96" fill="#f3ead7" stroke="${E}" stroke-width="2"/>`;
    for (let x = 40; x < 220; x += 20) b += `<path d="M${x} 58A10 10 0 0 1 ${x + 20} 58V72H${x}Z" fill="#f3ead7" stroke="${E}" stroke-width="1.5"/>`;
    for (let x = 44; x < 216; x += 12) b += `<path d="M${x + 6} 74l6 5-6 5-6-5z" fill="#8a7a63"/>`;
    for (let i = 0; i < 5; i++) { const x = 52 + i * 34; b += `<path d="M${x - 3} 98L${x + 9} 90L${x + 21} 98Z" fill="#f3ead7" stroke="${E}"/><rect x="${x}" y="98" width="18" height="22" fill="#9cc3e6" stroke="${E}"/>`; }
    for (let i = 0; i < 7; i++) { const x = 46 + i * 24; b += `<path d="M${x} 168V140A10 10 0 0 1 ${x + 20} 140V168Z" fill="#7a6a55"/>`; }
    return SV(260, 190, b, 'Stavba');
  }
  /* hrad – části */
  const HRAD = { id: 'h', task: 'Části hradu', q: 'Jak se nazývá zvýrazněná část hradu?', parts: [
    ['vez', 'věž (bergfrit)', 'Bergfrit je nejvyšší a nejpevnější věž hradu – poslední útočiště obránců.'],
    ['palac', 'palác', 'V paláci bydlel pán hradu s rodinou – byly v něm síně, komnaty i kaple.'],
    ['hradby', 'hradby', 'Hradby s cimbuřím obíhaly hrad. Za zuby cimbuří se kryli obránci.'],
    ['brana', 'brána', 'Brána byla nejslabší místo hradu, proto ji chránila věž, mříž a padací most.'],
    ['most', 'padací most', 'Padací most se vytahoval na řetězech – nepřítel se pak přes příkop nedostal.'],
    ['prikop', 'příkop', 'Příkop, někdy napuštěný vodou, ztěžoval útočníkům přístup k hradbám.']],
    draw: (hl, lb) => {
      let b = `<rect width="300" height="200" fill="${SKY}"/><path d="M0 168Q150 150 300 166V200H0Z" fill="#a9cf8a"/>`;
      b += `<rect x="170" y="66" width="70" height="56" fill="${fill(hl, 'palac', '#efe6d4')}" stroke="${stroke(hl, 'palac', STL)}" stroke-width="2"/><path d="M164 68L205 36L246 68Z" fill="${fill(hl, 'palac', ROOF)}" stroke="${stroke(hl, 'palac', '#7a3e22')}" stroke-width="2"/><rect x="182" y="80" width="10" height="14" fill="#33475e"/><rect x="218" y="80" width="10" height="14" fill="#33475e"/>`;
      const vz = fill(hl, 'vez', ST), vs = stroke(hl, 'vez', STL);
      b += `<rect x="246" y="30" width="40" height="138" fill="${vz}" stroke="${vs}" stroke-width="2"/>${[246, 257, 268, 279].map(x => `<rect x="${x}" y="20" width="7" height="11" fill="${vz}" stroke="${vs}"/>`).join('')}<path d="M266 20V2" stroke="#5a4a3a" stroke-width="2"/><path d="M266 3L282 8L266 13Z" fill="#d1001f"/><rect x="263" y="60" width="5" height="14" fill="#33475e"/><rect x="263" y="104" width="5" height="14" fill="#33475e"/>`;
      const hz = fill(hl, 'hradby', ST), hs = stroke(hl, 'hradby', STL);
      b += `<rect x="142" y="118" width="104" height="50" fill="${hz}" stroke="${hs}" stroke-width="2"/>${[142, 154, 166, 178, 190, 202, 214, 226, 238].map(x => `<rect x="${x}" y="108" width="8" height="11" fill="${hz}" stroke="${hs}"/>`).join('')}`;
      const bz = fill(hl, 'brana', ST), bs = stroke(hl, 'brana', STL);
      b += `<rect x="96" y="88" width="46" height="80" fill="${bz}" stroke="${bs}" stroke-width="2"/>${[96, 108, 120, 132].map(x => `<rect x="${x}" y="78" width="9" height="11" fill="${bz}" stroke="${bs}"/>`).join('')}<path d="M106 168V138A13 13 0 0 1 132 138V168Z" fill="#3b2f25"/><path d="M110 168V136M116 168V128M122 168V128M128 168V136M107 146H131M107 156H131" stroke="#8d8d8d" stroke-width="1.5"/>`;
      b += `<path d="M14 168H84L72 194H28Z" fill="${fill(hl, 'prikop', '#5f86ad')}" stroke="${stroke(hl, 'prikop', '#3e5f80')}" stroke-width="2"/>`;
      b += `<path d="M10 160H98V168H10Z" fill="${fill(hl, 'most', '#8b5a2b')}" stroke="${stroke(hl, 'most', '#5b3b1b')}" stroke-width="2"/><path d="M100 118L14 160M104 118L30 160" stroke="#444" stroke-width="1.5" stroke-dasharray="3 2"/>`;
      b += ringAt(hl, 'prikop', 50, 182, 20) + ringAt(hl, 'most', 54, 164, 22) + ringAt(hl, 'brana', 119, 110, 30) + ringAt(hl, 'hradby', 194, 140, 34) + ringAt(hl, 'palac', 205, 70, 36) + ringAt(hl, 'vez', 266, 90, 34);
      if (lb) b += lab(266, 50, 226, 14, 'věž (bergfrit)', 'end') + lab(205, 56, 160, 30, 'palác', 'end') + lab(200, 145, 200, 190, 'hradby') + lab(119, 100, 70, 70, 'brána', 'end') + lab(40, 164, 20, 140, 'padací most', 'start') + lab(50, 186, 110, 192, 'příkop', 'start');
      return fin(300, 200, b, 'Hrad');
    } };
  /* gotická katedrála – průčelí */
  const FAS = { id: 'f', task: 'Gotická katedrála', q: 'Jak se nazývá zvýrazněná část gotického chrámu?', parts: [
    ['vez', 'věž', 'Gotické věže jsou vysoké a štíhlé a končí špičatou střechou.'],
    ['rozeta', 'rozeta', 'Rozeta je velké kruhové okno s barevnými skly – připomíná rozkvetlou růži.'],
    ['portal', 'portál', 'Portál je zdobený hlavní vchod chrámu, nahoře zakončený lomeným obloukem.'],
    ['okno', 'lomené okno', 'Vysoká okna zakončená lomeným obloukem jsou vyplněná vitrážemi.']],
    draw: (hl, lb) => {
      const G = '#e2d7c3', E = '#8a7a63', SP = '#6f7f8f';
      let b = `<rect width="240" height="220" fill="${SKY}"/><rect y="210" width="240" height="10" fill="#bcd9a0"/>`;
      const vz = fill(hl, 'vez', G), vs = stroke(hl, 'vez', E), sp = fill(hl, 'vez', SP);
      b += `<rect x="20" y="60" width="52" height="150" fill="${vz}" stroke="${vs}" stroke-width="2"/><rect x="168" y="60" width="52" height="150" fill="${vz}" stroke="${vs}" stroke-width="2"/><path d="M16 62L46 4L76 62Z" fill="${sp}" stroke="${vs}"/><path d="M164 62L194 4L224 62Z" fill="${sp}" stroke="${vs}"/>`;
      b += `<rect x="72" y="92" width="96" height="118" fill="${G}" stroke="${E}" stroke-width="2"/><path d="M66 94L120 40L174 94Z" fill="${G}" stroke="${E}" stroke-width="2"/>`;
      const ok = fill(hl, 'okno', '#2f5aa8'), os = stroke(hl, 'okno', '#2f5aa8');
      for (const x of [36, 184]) b += `<path d="M${x} 168V110A20 20 0 0 1 ${x + 10} 92.7A20 20 0 0 1 ${x + 20} 110V168Z" fill="${ok}" stroke="${os}" stroke-width="2"/>`;
      const rz = fill(hl, 'rozeta', '#3a5fcd');
      b += `<circle cx="120" cy="110" r="24" fill="${rz}" stroke="${stroke(hl, 'rozeta', E)}" stroke-width="3"/>`;
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; b += `<line x1="120" y1="110" x2="${(120 + 24 * Math.cos(a)).toFixed(1)}" y2="${(110 + 24 * Math.sin(a)).toFixed(1)}" stroke="${G}" stroke-width="2.5"/>`; }
      b += `<circle cx="120" cy="110" r="7" fill="#fdcb6e" stroke="${G}" stroke-width="2"/>`;
      b += `<path d="M90 210V176A60 60 0 0 1 120 124A60 60 0 0 1 150 176V210Z" fill="${fill(hl, 'portal', '#c9bca4')}" stroke="${stroke(hl, 'portal', E)}" stroke-width="2"/><path d="M100 210V178A40 40 0 0 1 120 143.4A40 40 0 0 1 140 178V210Z" fill="#5b3b25"/>`;
      b += ringAt(hl, 'vez', 46, 60, 40) + ringAt(hl, 'rozeta', 120, 110, 32) + ringAt(hl, 'portal', 120, 178, 38) + ringAt(hl, 'okno', 46, 130, 30);
      if (lb) b += lab(46, 30, 92, 18, 'věž', 'start') + lab(138, 104, 200, 44, 'rozeta', 'start') + lab(134, 186, 196, 196, 'portál', 'start') + lab(190, 140, 232, 122, 'okno', 'end');
      return fin(240, 220, b, 'Gotický chrám');
    } };
  /* gotická katedrála – řez a opěrný systém */
  const OPER = { id: 'o', task: 'Opěrný systém gotiky', q: 'Jak se nazývá zvýrazněná část gotického chrámu (v řezu)?', parts: [
    ['hlavni', 'hlavní loď', 'Hlavní loď je nejvyšší a nejširší prostor uprostřed chrámu.'],
    ['bocni', 'boční loď', 'Boční lodě jsou nižší a lemují hlavní loď z obou stran.'],
    ['pilir', 'opěrný pilíř', 'Opěrný pilíř stojí venku a přebírá tlak klenby a střechy.'],
    ['oblouk', 'opěrný oblouk', 'Opěrný oblouk vede tlak klenby hlavní lodi přes boční loď na opěrný pilíř.'],
    ['klenba', 'žebrová klenba', 'Žebrová klenba – kamenná žebra nesou strop a svádějí jeho váhu do pilířů.'],
    ['fiala', 'fiála', 'Fiála je ozdobná věžička na pilíři. Svou vahou ho zatěžuje, aby byl pevnější.']],
    draw: (hl, lb) => {
      const G = '#e2d7c3', E = '#8a7a63', IN = '#fbf6ec';
      let b = `<rect width="300" height="215" fill="${SKY}"/><rect y="195" width="300" height="20" fill="#bcd9a0"/>`;
      b += `<path d="M106 82L150 22L194 82Z" fill="${ROOF}" stroke="#7a3e22" stroke-width="2"/>`;
      const hi = fill(hl, 'hlavni', IN), bi = fill(hl, 'bocni', IN);
      b += `<rect x="117" y="82" width="66" height="113" fill="${hi}"/><rect x="62" y="122" width="48" height="73" fill="${bi}"/><rect x="190" y="122" width="48" height="73" fill="${bi}"/>`;
      b += `<path d="M117 100A66 66 0 0 1 150 42.8A66 66 0 0 1 183 100Z" fill="${fill(hl, 'klenba', '#efe4cf')}" stroke="${stroke(hl, 'klenba', E)}" stroke-width="2"/><path d="M128 100Q150 60 172 100M150 44V100" fill="none" stroke="${stroke(hl, 'klenba', E)}" stroke-width="2"/>`;
      b += `<rect x="110" y="82" width="7" height="113" fill="${G}" stroke="${E}"/><rect x="183" y="82" width="7" height="113" fill="${G}" stroke="${E}"/><rect x="55" y="122" width="7" height="73" fill="${G}" stroke="${E}"/><rect x="238" y="122" width="7" height="73" fill="${G}" stroke="${E}"/>`;
      b += `<path d="M48 126L112 96V104L56 130Z" fill="${ROOF}"/><path d="M252 126L188 96V104L244 130Z" fill="${ROOF}"/>`;
      const pz = fill(hl, 'pilir', G), ps = stroke(hl, 'pilir', E);
      b += `<rect x="18" y="84" width="22" height="111" fill="${pz}" stroke="${ps}" stroke-width="2"/><rect x="260" y="84" width="22" height="111" fill="${pz}" stroke="${ps}" stroke-width="2"/>`;
      const fz = fill(hl, 'fiala', '#cfc2a8'), fs = stroke(hl, 'fiala', E);
      b += `<path d="M16 86L29 52L42 86Z" fill="${fz}" stroke="${fs}" stroke-width="2"/><path d="M258 86L271 52L284 86Z" fill="${fz}" stroke="${fs}" stroke-width="2"/>`;
      const oc = on(hl, 'oblouk') ? HL : '#cbbd9f';
      b += `<path d="M40 104Q76 58 110 92" fill="none" stroke="${oc}" stroke-width="8"/><path d="M260 104Q224 58 190 92" fill="none" stroke="${oc}" stroke-width="8"/>`;
      if (on(hl, 'oblouk')) b += '<path d="M40 104Q76 58 110 92M260 104Q224 58 190 92" fill="none" stroke="#d1001f" stroke-width="2"/>';
      b += ringAt(hl, 'hlavni', 150, 150, 30) + ringAt(hl, 'bocni', 86, 165, 26) + ringAt(hl, 'pilir', 29, 150, 24) + ringAt(hl, 'oblouk', 76, 78, 24) + ringAt(hl, 'klenba', 150, 72, 26) + ringAt(hl, 'fiala', 29, 70, 20);
      if (lb) b += lab(29, 64, 58, 26, 'fiála', 'start') + lab(76, 80, 96, 48, 'opěrný oblouk', 'start') + lab(150, 60, 214, 30, 'žebrová klenba', 'start') + lab(150, 160, 150, 160, 'hlavní loď') + lab(214, 175, 214, 175, 'boční loď') + lab(29, 140, 70, 208, 'opěrný pilíř', 'start');
      return fin(300, 215, b, 'Řez gotickým chrámem');
    } };
  function stavy() {
    let b = '<rect width="300" height="200" fill="#fff"/>';
    b += '<path d="M150 8L190 58H110Z" fill="#f6c945" stroke="#8a6d00" stroke-width="2"/><path d="M110 58H150V118H62Z" fill="#c5b3e6" stroke="#5e4b8b" stroke-width="2"/><path d="M150 58H190L238 118H150Z" fill="#f2a7a7" stroke="#8b3b3b" stroke-width="2"/><path d="M62 118H238L288 186H12Z" fill="#a8d8a8" stroke="#3b7a3b" stroke-width="2"/>';
    b += T_(150, 50, 'panovník', 'middle', 10) + T_(116, 98, 'duchovenstvo', 'middle', 9.5) + T_(184, 98, 'šlechta', 'middle', 10.5) + T_(150, 160, 'poddaní (rolníci)', 'middle', 12);
    b += T_(4, 92, 'modlí se', 'start', 10) + T_(296, 92, 'bojují', 'end', 10) + T_(150, 198, 'pracují – živí ostatní stavy', 'middle', 10);
    return SV(300, 200, b, 'Středověká společnost');
  }
  function leno() {
    const box = (y, t, s, c) => `<rect x="80" y="${y}" width="140" height="38" rx="8" fill="${c}" stroke="#555" stroke-width="1.5"/>${T_(150, y + 17, t, 'middle', 12)}${T_(150, y + 31, s, 'middle', 10)}`;
    let b = '<rect width="300" height="220" fill="#fff"/><defs><marker id="djar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#555"/></marker></defs>';
    b += box(8, 'PANOVNÍK', 'senior, lenní pán', '#f6c945') + box(90, 'ŠLECHTIC', 'vazal', '#f2a7a7') + box(172, 'PODDANÍ', 'rolníci', '#a8d8a8');
    b += '<path d="M100 48V88M100 130V170" stroke="#555" stroke-width="2" marker-end="url(#djar)"/><path d="M200 88V48M200 170V130" stroke="#555" stroke-width="2" marker-end="url(#djar)"/>';
    b += T_(94, 70, 'léno (půda)', 'end', 10) + T_(94, 152, 'ochrana', 'end', 10) + T_(206, 66, 'věrnost,', 'start', 10) + T_(206, 79, 'vojenská služba', 'start', 10) + T_(206, 152, 'práce, dávky', 'start', 10);
    return SV(300, 220, b, 'Lenní systém');
  }
  function trojpole() {
    const C = { ozim: '#e9c46a', jař: '#90be6d', úhor: '#b08968' }, R = [['ozim', 'jař', 'úhor'], ['úhor', 'ozim', 'jař'], ['jař', 'úhor', 'ozim']];
    let b = '<rect width="300" height="150" fill="#fff"/>';
    R.forEach((r, i) => { b += T_(30, 32 + i * 42, `${i + 1}. rok`, 'middle', 11); r.forEach((f, j) => { b += `<rect x="${62 + j * 78}" y="${12 + i * 42}" width="74" height="36" rx="5" fill="${C[f]}" stroke="#555"/>${T_(99 + j * 78, 35 + i * 42, f, 'middle', 12)}`; }); });
    b += T_(150, 146, 'ozim – na podzim · jař – na jaře · úhor – odpočívá', 'middle', 10);
    return SV(300, 150, b, 'Trojpolní systém');
  }
  function cech() {
    let b = '<rect width="300" height="150" fill="#fff"/>';
    [['učeň', 'učí se řemeslu'], ['tovaryš', 'pracuje, jde na vandr'], ['mistr', 'vede dílnu, je v cechu']].forEach(([t, s], i) => { const x = 14 + i * 94, h = 40 + i * 34; b += `<rect x="${x}" y="${140 - h}" width="88" height="${h}" fill="${['#cfe3f5', '#a9cbe8', '#6fa3d1'][i]}" stroke="#3b5f80"/>${T_(x + 44, 132 - h + 26, t, 'middle', 13)}${T_(x + 44, 148 - h + 30, s, 'middle', 8)}`; });
    return SV(300, 150, b, 'Postup v cechu');
  }
  function mesto() {
    let b = '<rect width="300" height="220" fill="#dfe9cf"/><ellipse cx="150" cy="110" rx="128" ry="92" fill="#f1e8d6" stroke="#7a6a55" stroke-width="7"/>';
    b += '<path d="M150 18V202M22 110H278" stroke="#d6c8ad" stroke-width="12"/>';
    for (const [x, y] of [[60, 60], [200, 50], [70, 150], [210, 160], [100, 40], [240, 110], [52, 110], [150, 175]]) b += `<rect x="${x}" y="${y}" width="26" height="18" fill="#c97b5a" stroke="#7a3e22"/>`;
    b += '<rect x="110" y="80" width="80" height="60" fill="#f6e3b4" stroke="#8a7656" stroke-width="2"/><rect x="134" y="98" width="28" height="22" fill="#b5543c" stroke="#7a3e22"/><rect x="143" y="88" width="10" height="12" fill="#b5543c" stroke="#7a3e22"/><path d="M196 70h26v10h-26zM205 60h8v30h-8z" fill="#efe6d4" stroke="#6b5d4a"/>';
    for (const [x, y] of [[145, 12], [145, 196], [16, 104], [272, 104]]) b += `<rect x="${x}" y="${y}" width="12" height="12" fill="#6b5d4a"/>`;
    b += T_(150, 76, 'náměstí', 'middle', 11) + T_(148, 134, 'radnice', 'middle', 10) + T_(209, 104, 'kostel', 'middle', 10) + T_(258, 40, 'hradby', 'middle', 11) + T_(170, 14, 'brána', 'start', 10);
    return SV(300, 220, b, 'Středověké město');
  }
  function vozy() {
    let b = '<rect width="300" height="200" fill="#cfe3b5"/>';
    for (let i = 0; i < 14; i++) { const a = i * 2 * Math.PI / 14, x = 150 + 110 * Math.cos(a), y = 100 + 70 * Math.sin(a), r = (a * 180 / Math.PI + 90).toFixed(0); b += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r})"><rect x="-20" y="-7" width="40" height="14" rx="2" fill="#8b5a2b" stroke="#5b3b1b"/><path d="M-20 -7L20 7M-20 7L20 -7" stroke="#5b3b1b"/></g>`; }
    for (const [x, y] of [[120, 80], [180, 120], [150, 60], [110, 120], [190, 78]]) b += `<circle cx="${x}" cy="${y}" r="6" fill="#d1001f"/><circle cx="${x + 14}" cy="${y + 6}" r="6" fill="#1d3557"/>`;
    b += `<rect x="138" y="94" width="24" height="10" fill="#444"/><circle cx="142" cy="106" r="4" fill="#5b3b1b"/><circle cx="158" cy="106" r="4" fill="#5b3b1b"/>${T_(150, 196, 'vozová hradba – pohled shora', 'middle', 11)}`;
    return SV(300, 200, b, 'Vozová hradba');
  }
  function kalich() {
    return SV(120, 130, '<rect width="120" height="130" rx="12" fill="#1b1b1b"/><path d="M30 22H90Q90 62 64 70V96H80V106H40V96H56V70Q30 62 30 22Z" fill="#d1001f"/>', 'Kalich – symbol husitů');
  }
  function karavela() {
    let b = '<rect width="260" height="200" fill="#e3eef9"/><path d="M0 160Q20 150 40 160T80 160T120 160T160 160T200 160T240 160T280 160V200H0Z" fill="#4f86c6"/>';
    b += '<path d="M40 128Q130 150 222 126L206 152Q130 170 56 152Z" fill="#8b5a2b" stroke="#5b3b1b" stroke-width="2"/><path d="M196 128L222 112L226 126Z" fill="#8b5a2b"/><path d="M90 136V36M138 140V24M186 132V54" stroke="#5b3b1b" stroke-width="4"/>';
    b += '<path d="M66 44Q90 52 114 44V98Q90 106 66 98Z" fill="#fbf8ef" stroke="#999"/><path d="M114 34Q138 42 162 34V104Q138 112 114 104Z" fill="#fbf8ef" stroke="#999"/><path d="M90 58V88M76 72H104M138 48V96M122 70H154" stroke="#d1001f" stroke-width="5"/><path d="M170 52L214 116L174 114Z" fill="#fbf8ef" stroke="#999"/><path d="M138 24L156 29L138 34Z" fill="#d1001f"/>';
    return SV(260, 200, b, 'Karavela');
  }
  function sofia() {
    let b = `<rect width="260" height="180" fill="${SKY}"/><rect y="160" width="260" height="20" fill="#d9c9a3"/>`;
    for (const x of [30, 222]) b += `<rect x="${x}" y="34" width="8" height="126" fill="#efe4d6" stroke="#9a8a76"/><path d="M${x - 2} 36L${x + 4} 12L${x + 10} 36Z" fill="#7f95ab"/>`;
    for (const x of [52, 200]) b += `<rect x="${x}" y="64" width="7" height="96" fill="#efe4d6" stroke="#9a8a76"/><path d="M${x - 2} 66L${x + 3.5} 46L${x + 9} 66Z" fill="#7f95ab"/>`;
    b += '<rect x="66" y="98" width="128" height="62" fill="#e8b9a0" stroke="#9a6a50" stroke-width="2"/><path d="M66 102A26 20 0 0 1 118 102Z" fill="#9fb3c8" stroke="#6f8399"/><path d="M142 102A26 20 0 0 1 194 102Z" fill="#9fb3c8" stroke="#6f8399"/><rect x="86" y="90" width="88" height="12" fill="#e8b9a0" stroke="#9a6a50"/><path d="M84 92A46 40 0 0 1 176 92Z" fill="#9fb3c8" stroke="#6f8399" stroke-width="2"/><path d="M130 52V40" stroke="#6f8399" stroke-width="2"/>';
    for (let x = 76; x < 190; x += 16) b += `<path d="M${x} 140V128A4 4 0 0 1 ${x + 8} 128V140Z" fill="#5b4a3a"/>`;
    return SV(260, 180, b, 'Chrám Boží moudrosti (Hagia Sofia)');
  }
  function hradiste() {
    let b = '<rect width="260" height="170" fill="#e3eef9"/><path d="M0 150Q130 70 260 150V170H0Z" fill="#9cc27a"/>';
    for (const [x, y] of [[100, 108], [140, 102], [170, 112]]) b += `<rect x="${x}" y="${y}" width="22" height="16" fill="#a0703c" stroke="#6b4a24"/><path d="M${x - 4} ${y + 1}L${x + 11} ${y - 12}L${x + 26} ${y + 1}Z" fill="#d8b45c" stroke="#8a6d2a"/>`;
    b += '<path d="M40 136Q130 84 220 136L220 146Q130 96 40 146Z" fill="#8d6e4f"/>';
    for (let x = 44; x <= 216; x += 7) { const t = (x - 130) / 90, y = 110 + 26 * t * t; b += `<path d="M${x} ${(y + 22).toFixed(1)}V${(y + 2).toFixed(1)}L${x + 2.5} ${(y - 3).toFixed(1)}L${x + 5} ${(y + 2).toFixed(1)}V${(y + 22).toFixed(1)}Z" fill="#a0703c" stroke="#6b4a24" stroke-width=".8"/>`; }
    b += T_(130, 164, 'val s palisádou chrání hradiště', 'middle', 11);
    return SV(260, 170, b, 'Slovanské hradiště');
  }
  function obdobiBar() {
    const PER = [[0, 70, '#bdbdbd', 'starověk'], [70, 150, '#9ad0c2', 'raný'], [150, 200, '#f6c945', 'vrcholný'], [200, 250, '#f4a261', 'pozdní'], [250, 300, '#8fb3d9', 'novověk']];
    let b = '<rect width="300" height="86" fill="#fff"/>' + PER.map(([a, z, c, t]) => `<rect x="${a}" y="24" width="${z - a}" height="28" fill="${c}"/>${T_((a + z) / 2, 43, t, 'middle', 10)}`).join('');
    b += T_(185, 16, 'STŘEDOVĚK', 'middle', 11) + '<path d="M70 20H250" stroke="#555"/>' + T_(70, 68, '476', 'middle', 11) + T_(250, 68, '1492', 'middle', 11) + T_(150, 82, '5.–11. st. · 12.–13. st. · 14.–15. st.', 'middle', 9);
    return SV(300, 86, b, 'Dělení středověku');
  }
  const OKNA = [['rom', 'románský sloh', 'Půlkruhové oblouky, silná zeď a malá sdružená okna se sloupkem – to je románský sloh.'], ['got', 'gotika', 'Lomený oblouk, vysoké okno s barevnými vitrážemi a kruhovou rozetou – to je gotika.'], ['ren', 'renesance', 'Pravoúhlé okno se štítem nad ním a zeď zdobená sgrafitem – to je renesance.']];
  const STAVBY = [['rot', 'rotunda', 'Malá kruhová stavba s kuželovou střechou a půlkruhovou apsidou – románská rotunda.'], ['baz', 'románská bazilika', 'Podélná stavba s vyšší hlavní lodí, nižšími bočními loděmi, půlkruhovými okny a dvěma věžemi – románská bazilika (jako sv. Jiří na Hradě).'], ['got', 'gotická katedrála', 'Vysoké špičaté věže, rozeta, lomená okna a opěrný systém – gotická katedrála.'], ['ren', 'renesanční zámek', 'Arkády v přízemí, okna se štítky, ozdobná atika nahoře a sgrafito – renesanční zámek.']];

  /* ===================== data pro časovou osu a generátory ===================== */
  /* [rok, co (pro otázky), věta (pro vysvětlení), přibližně?] */
  const DATES = [
    [375, 'vpád Hunů do Evropy', 'Hunové vpadli do Evropy a začalo stěhování národů'],
    [476, 'zánik Západořímské říše', 'Odoakar sesadil posledního západořímského císaře – začíná středověk'],
    [570, 'narození Mohameda', 'se v Mekce narodil Mohamed', 1],
    [622, 'Mohamedův odchod do Mediny (hidžra)', 'Mohamed odešel z Mekky do Mediny – od toho roku počítají muslimové letopočet'],
    [623, 'vznik Sámovy říše', 'Slované v čele se Sámem povstali proti Avarům – vznikla Sámova říše', 1],
    [632, 'smrt Mohameda', 'zemřel Mohamed, zakladatel islámu'],
    [732, 'bitva u Poitiers', 'Karel Martel porazil u Poitiers Araby a zastavil jejich postup do Evropy'],
    [800, 'korunovace Karla Velikého císařem', 'papež korunoval v Římě Karla Velikého na císaře'],
    [833, 'vznik Velké Moravy', 'Mojmír I. připojil Nitransko – vznikla Velká Morava'],
    [843, 'rozdělení Franské říše ve Verdunu', 'vnuci Karla Velikého si ve Verdunu rozdělili říši na tři části'],
    [863, 'příchod Konstantina a Metoděje na Velkou Moravu', 'na Velkou Moravu přišli věrozvěsti Konstantin a Metoděj'],
    [885, 'smrt Metoděje', 'zemřel arcibiskup Metoděj a jeho žáci byli vyhnáni z Velké Moravy'],
    [935, 'zavraždění knížete Václava', 've Staré Boleslavi byl zavražděn kníže Václav (podle jiných pramenů roku 929)'],
    [955, 'bitva na řece Lech', 'Ota I. s pomocí českého vojska porazil Maďary na řece Lech'],
    [962, 'vznik Svaté říše římské', 'Ota I. byl korunován císařem – vznikla Svatá říše římská'],
    [973, 'založení pražského biskupství', 'v Praze bylo založeno biskupství'],
    [995, 'vyvraždění Slavníkovců v Libici', 'Boleslav II. nechal vyvraždit Slavníkovce v Libici – Čechy byly sjednoceny'],
    [1054, 'rozdělení církve na západní a východní', 'křesťanská církev se rozdělila na západní (katolickou) a východní (pravoslavnou)'],
    [1066, 'bitva u Hastingsu', 'Vilém Dobyvatel porazil u Hastingsu Anglosasy a stal se anglickým králem'],
    [1085, 'královská koruna pro Vratislava II.', 'Vratislav II. se stal prvním českým králem (titul nebyl dědičný)'],
    [1095, 'vyhlášení první křížové výpravy', 'papež Urban II. vyzval v Clermontu k první křížové výpravě'],
    [1099, 'dobytí Jeruzaléma křižáky', 'křižáci dobyli Jeruzalém'],
    [1158, 'královská koruna pro Vladislava II.', 'Vladislav II. se stal druhým českým králem'],
    [1172, 'dostavění Juditina mostu', 'byl dostavěn Juditin most – první kamenný most v Praze', 1],
    [1204, 'vyplenění Konstantinopole křižáky', 'křižáci čtvrté výpravy vyplenili Konstantinopol'],
    [1212, 'Zlatá bula sicilská', 'Fridrich II. vydal Zlatou bulu sicilskou – Přemyslovci mají dědičný královský titul'],
    [1215, 'Magna charta libertatum', 'anglický král Jan Bezzemek musel přijmout Velkou listinu svobod'],
    [1241, 'vpád Mongolů do Evropy', 'Mongolové vpadli do střední Evropy a zvítězili u Lehnice'],
    [1278, 'bitva na Moravském poli', 'Přemysl Otakar II. padl na Moravském poli v bitvě s Rudolfem Habsburským'],
    [1291, 'pád Akkonu', 'padla poslední křižácká pevnost Akkon'],
    [1300, 'zavedení pražského groše', 'Václav II. začal razit v Kutné Hoře pražský groš a získal polskou korunu'],
    [1306, 'vymření Přemyslovců po meči', 'v Olomouci byl zavražděn Václav III. – Přemyslovci vymřeli po meči'],
    [1310, 'nástup Lucemburků', 'Jan Lucemburský se oženil s Eliškou Přemyslovnou a stal se českým králem'],
    [1337, 'začátek stoleté války', 'začala stoletá válka mezi Anglií a Francií'],
    [1344, 'pražské arcibiskupství', 'pražské biskupství bylo povýšeno na arcibiskupství a začala stavba katedrály sv. Víta'],
    [1346, 'bitva u Kresčaku', 'u Kresčaku padl Jan Lucemburský, českým králem se stal Karel IV.'],
    [1348, 'založení univerzity v Praze', 'Karel IV. založil v Praze univerzitu a Nové Město pražské'],
    [1355, 'korunovace Karla IV. císařem', 'Karel IV. byl v Římě korunován na císaře'],
    [1356, 'Zlatá bula Karla IV.', 'Karel IV. vydal Zlatou bulu – pravidla volby římského krále'],
    [1357, 'začátek stavby Karlova mostu', 'začala stavba Karlova mostu'],
    [1378, 'smrt Karla IV.', 'zemřel Karel IV. a začalo papežské schizma'],
    [1389, 'bitva na Kosově poli', 'osmanští Turci porazili Srby na Kosově poli'],
    [1393, 'umučení Jana Nepomuckého', 'Jan Nepomucký byl umučen a svržen z Karlova mostu'],
    [1409, 'Dekret kutnohorský', 'Václav IV. vydal Dekret kutnohorský – Češi získali na univerzitě tři hlasy'],
    [1415, 'upálení Jana Husa', 'mistr Jan Hus byl upálen v Kostnici'],
    [1419, 'první pražská defenestrace', 'husité vyházeli konšely z oken Novoměstské radnice – začala husitská revoluce'],
    [1420, 'bitva na Vítkově', 'Jan Žižka porazil na Vítkově první křížovou výpravu a byl založen Tábor'],
    [1424, 'smrt Jana Žižky', 'u Přibyslavi zemřel Jan Žižka'],
    [1431, 'bitva u Domažlic', 'u Domažlic utekla před husity pátá křížová výprava'],
    [1434, 'bitva u Lipan', 'u Lipan byli poraženi radikální husité'],
    [1436, 'vyhlášení kompaktát v Jihlavě', 'v Jihlavě byla vyhlášena Basilejská kompaktáta a Zikmund přijat za krále'],
    [1437, 'smrt Zikmunda Lucemburského', 'zemřel Zikmund – Lucemburkové vymřeli po meči'],
    [1453, 'dobytí Konstantinopole Turky', 'osmanští Turci dobyli Konstantinopol – zanikla Byzantská říše a skončila stoletá válka'],
    [1458, 'zvolení Jiřího z Poděbrad králem', 'Jiří z Poděbrad byl zvolen českým králem'],
    [1471, 'nástup Jagellonců', 'českým králem se stal Vladislav II. Jagellonský'],
    [1485, 'Kutnohorský náboženský mír', 'Kutnohorský mír zrovnoprávnil katolíky a kališníky'],
    [1488, 'Diasovo obeplutí mysu Dobré naděje', 'Bartolomeu Dias obeplul jižní cíp Afriky'],
    [1492, 'objevení Ameriky', 'Kryštof Kolumbus doplul k Americe – začíná novověk'],
    [1498, 'plavba Vasca da Gamy do Indie', 'Vasco da Gama doplul kolem Afriky do Indie'],
    [1500, 'Vladislavské zřízení zemské', 'Vladislavské zřízení zemské posílilo moc šlechty'],
    [1517, 'Lutherových 95 tezí', 'Martin Luther zveřejnil ve Wittenbergu 95 tezí – začala reformace'],
    [1519, 'začátek první plavby kolem světa', 'Fernão de Magalhães vyplul na první plavbu kolem světa'],
    [1526, 'nástup Habsburků na český trůn', 'Ludvík Jagellonský padl u Moháče a českým králem byl zvolen Ferdinand I. Habsburský'],
    [1529, 'první turecké obléhání Vídně', 'Turci poprvé obléhali Vídeň'],
    [1547, 'první stavovské povstání', 'čeští stavové neúspěšně povstali proti Ferdinandovi I. a Ivan IV. se stal ruským carem'],
    [1555, 'augšpurský náboženský mír', 'augšpurský mír přijal zásadu „Čí panství, toho náboženství“'],
    [1572, 'Bartolomějská noc', 'v Paříži byli o Bartolomějské noci povražděni hugenoti'],
    [1588, 'porážka španělské Armady', 'Anglie porazila španělskou Armadu'],
    [1598, 'edikt nantský', 'Jindřich IV. vydal edikt nantský – náboženská svoboda pro hugenoty'],
    [1609, 'Rudolfův majestát', 'Rudolf II. vydal majestát o náboženské svobodě'],
    [1618, 'druhá pražská defenestrace', 'stavové vyhodili místodržící z oken Pražského hradu – začala třicetiletá válka'],
    [1620, 'bitva na Bílé hoře', 'na Bílé hoře bylo poraženo české stavovské vojsko'],
    [1621, 'poprava 27 vůdců povstání', 'na Staroměstském náměstí bylo popraveno 27 vůdců stavovského povstání'],
    [1627, 'Obnovené zřízení zemské', 'Obnovené zřízení zemské zavedlo dědičnost trůnu pro Habsburky a jen katolickou víru'],
    [1632, 'smrt Gustava II. Adolfa', 'švédský král Gustav II. Adolf padl u Lützenu'],
    [1634, 'zavraždění Valdštejna', 'v Chebu byl zavražděn Albrecht z Valdštejna'],
    [1648, 'vestfálský mír', 'vestfálský mír ukončil třicetiletou válku']
  ];
  const DAYS = { '6. července 1415': 'den, kdy byl v Kostnici upálen Jan Hus', '30. července 1419': 'den první pražské defenestrace', '28. září 935': 'den, kdy byl ve Staré Boleslavi zavražděn kníže Václav', '8. listopadu 1620': 'den bitvy na Bílé hoře', '23. května 1618': 'den druhé pražské defenestrace', '21. června 1621': 'den popravy 27 vůdců povstání na Staroměstském náměstí', '24. října 1648': 'den, kdy byl podepsán vestfálský mír' };
  const SPANS = { '1618–1648': 'třicetiletá válka', '1337–1453': 'stoletá válka mezi Anglií a Francií', '1419–1436': 'husitská revoluce (od defenestrace po kompaktáta)', '1455–1485': 'válka růží v Anglii' };
  /* [jméno, kdo to byl, skupina] – popis neprozrazuje jméno */
  const PEOPLE = [
    ['Sámo', 'Franský kupec, který v 7. století vedl Slovany proti Avarům a stál v čele první známé slovanské říše.', 'cz'],
    ['Mojmír I.', 'První známý velkomoravský kníže, připojil k Moravě Nitransko.', 'cz'],
    ['Rostislav', 'Velkomoravský kníže, který si vyžádal z Byzance učitele a kněze pro Slovany.', 'cz'],
    ['Svatopluk', 'Velkomoravský kníže, za něhož měla říše největší rozsah; váže se k němu pověst o třech prutech.', 'cz'],
    ['Konstantin (Cyril)', 'Učenec ze Soluně, sestavil první slovanské písmo – hlaholici.', 'cz'],
    ['Metoděj', 'Věrozvěst ze Soluně, první arcibiskup na Velké Moravě; pokřtil Bořivoje I.', 'cz'],
    ['Bořivoj I.', 'První historicky doložený Přemyslovec, založil Pražský hrad.', 'cz'],
    ['Ludmila', 'První česká světice, babička knížete Václava; zavražděna na Tetíně.', 'cz'],
    ['svatý Václav', 'Přemyslovský kníže zavražděný ve Staré Boleslavi, patron české země.', 'cz'],
    ['Boleslav I.', 'Kníže, který dal zabít svého bratra, bojoval na Lechu a razil první české denáry.', 'cz'],
    ['Boleslav II.', 'Kníže, za něhož vzniklo pražské biskupství (973) a byli vyvražděni Slavníkovci (995).', 'cz'],
    ['svatý Vojtěch', 'Druhý pražský biskup ze slavníkovského rodu, zahynul na misii u Prusů.', 'cz'],
    ['Břetislav I.', 'Kníže, který přivezl z Polska ostatky svatého Vojtěcha a vydal stařešinský zákon.', 'cz'],
    ['Vratislav II.', 'První český král (1085); jeho královský titul nebyl dědičný.', 'cz'],
    ['Kosmas', 'Děkan pražské kapituly, autor nejstarší české kroniky psané latinsky.', 'cz'],
    ['Přemysl Otakar I.', 'Král, který získal Zlatou bulu sicilskou a dědičný královský titul.', 'cz'],
    ['Přemysl Otakar II.', 'Král železný a zlatý; padl roku 1278 na Moravském poli.', 'cz'],
    ['Václav II.', 'Král, který zavedl pražský groš a získal polskou korunu.', 'cz'],
    ['Václav III.', 'Poslední Přemyslovec, zavražděn roku 1306 v Olomouci.', 'cz'],
    ['Anežka Česká', 'Přemyslovská princezna, založila klášter a špitál a byla prohlášena za svatou.', 'cz'],
    ['Jan Lucemburský', 'Král cizinec; českým králem se stal sňatkem s Eliškou Přemyslovnou a padl u Kresčaku.', 'cz'],
    ['Karel IV.', 'Otec vlasti, český král a římský císař; založil univerzitu, Nové Město pražské a Karlštejn.', 'cz'],
    ['Václav IV.', 'Lucemburský král, který vydal Dekret kutnohorský; za jeho vlády začala husitská revoluce.', 'cz'],
    ['Zikmund', 'Lucemburk zvaný liška ryšavá; dal Husovi ochranný glejt, českým králem byl uznán až roku 1436.', 'cz'],
    ['Jan Hus', 'Kazatel z Betlémské kaple, kritizoval prodej odpustků; upálen v Kostnici roku 1415.', 'cz'],
    ['Jan Žižka', 'Husitský hejtman, který nikdy neprohrál bitvu; používal vozovou hradbu.', 'cz'],
    ['Jan Želivský', 'Radikální kazatel, který vedl první pražskou defenestraci (1419).', 'cz'],
    ['Prokop Holý', 'Kněz a husitský vojevůdce, vedl spanilé jízdy; padl u Lipan.', 'cz'],
    ['Jiří z Poděbrad', 'Husitský král zvolený roku 1458, navrhl mírový svaz panovníků.', 'cz'],
    ['Vladislav II. Jagellonský', 'Král Bene; za něj vznikl Vladislavský sál a Kutnohorský náboženský mír.', 'cz'],
    ['Ludvík Jagellonský', 'Mladý český a uherský král, zahynul roku 1526 u Moháče.', 'cz'],
    ['Petr Chelčický', 'Jihočeský myslitel, který odmítal násilí a válku; z jeho učení vyšla Jednota bratrská.', 'cz'],
    ['Ferdinand I.', 'Habsburk zvolený roku 1526 českým králem, povolal do Prahy jezuity.', 'cz'],
    ['Rudolf II.', 'Císař, který sídlil v Praze, sbíral umění a podporoval vědce; vydal majestát o náboženské svobodě.', 'cz'],
    ['Fridrich Falcký', 'Zimní král zvolený českými stavy, vládl jen jednu zimu.', 'cz'],
    ['Ferdinand II.', 'Habsburský císař, jehož vojsko zvítězilo na Bílé hoře; vydal Obnovené zřízení zemské.', 'cz'],
    ['Albrecht z Valdštejna', 'Vrchní velitel císařských vojsk ve třicetileté válce, zavražděn roku 1634 v Chebu.', 'cz'],
    ['Jan Amos Komenský', 'Učitel národů, biskup Jednoty bratrské, autor Orbis pictus; zemřel v exilu.', 'cz'],
    ['Jan Jesenius', 'Lékař a rektor pražské univerzity, popraven roku 1621 na Staroměstském náměstí.', 'cz'],
    ['Petr Parléř', 'Stavitel, který dokončoval katedrálu sv. Víta a postavil Karlův most.', 'cz'],
    ['Matyáš z Arrasu', 'Francouzský stavitel, který začal stavět katedrálu sv. Víta.', 'cz'],
    ['Mistr Theodorik', 'Malíř obrazů v kapli sv. Kříže na Karlštejně.', 'cz'],
    ['Arnošt z Pardubic', 'První pražský arcibiskup, rádce Karla IV.', 'cz'],
    ['Daniel Adam z Veleslavína', 'Vydavatel a tiskař doby humanismu; konec 16. století nese jeho jméno.', 'cz'],
    ['Václav Hájek z Libočan', 'Autor Kroniky české plné pověstí (1541).', 'cz'],
    ['Tycho Brahe', 'Dánský astronom na dvoře Rudolfa II., pohřbený v Týnském chrámu.', 'cz'],
    ['Johannes Kepler', 'Německý astronom, v Praze objevil zákony pohybu planet.', 'cz'],
    ['Odoakar', 'Germánský vojevůdce, který roku 476 sesadil posledního západořímského císaře.', 'svet'],
    ['Attila', 'Vládce Hunů, poražený roku 451 na Katalaunských polích.', 'svet'],
    ['Chlodvík', 'Franský král z rodu Merovejců, který přijal křesťanství.', 'svet'],
    ['Karel Martel', 'Franský majordomus, porazil Araby u Poitiers (732).', 'svet'],
    ['Karel Veliký', 'Franský panovník korunovaný roku 800 na císaře, sídlil v Cáchách.', 'svet'],
    ['Justinián I.', 'Byzantský císař, dal sepsat zákoník a postavit chrám Boží moudrosti.', 'svet'],
    ['Mohamed', 'Zakladatel islámu, narodil se v Mekce.', 'svet'],
    ['Ota I. Veliký', 'Panovník, který porazil Maďary na Lechu (955) a roku 962 se stal císařem.', 'svet'],
    ['Štěpán I.', 'První uherský král, korunovaný kolem roku 1000.', 'svet'],
    ['Vladimír I.', 'Kyjevský kníže, který roku 988 přijal křesťanství z Byzance.', 'svet'],
    ['Vilém Dobyvatel', 'Normanský vévoda, porazil roku 1066 Anglosasy u Hastingsu.', 'svet'],
    ['Urban II.', 'Papež, který roku 1095 vyhlásil první křížovou výpravu.', 'svet'],
    ['Saladin', 'Sultán, který roku 1187 dobyl Jeruzalém zpět od křižáků.', 'svet'],
    ['Richard Lví srdce', 'Anglický král, vedl třetí křížovou výpravu.', 'svet'],
    ['Čingischán', 'Sjednotitel Mongolů a zakladatel obrovské mongolské říše.', 'svet'],
    ['Mehmed II.', 'Turecký sultán, který roku 1453 dobyl Konstantinopol.', 'svet'],
    ['Sulejman I. Nádherný', 'Turecký sultán, za něhož Turci zvítězili u Moháče a obléhali Vídeň.', 'svet'],
    ['Johanka z Arku', 'Francouzská dívka, která osvobodila Orléans a byla upálena.', 'svet'],
    ['Jan Viklef', 'Anglický učenec, kritik bohatství církve, jehož učení ovlivnilo Husa.', 'svet'],
    ['Kryštof Kolumbus', 'Janovský mořeplavec ve službách Španělska, roku 1492 doplul do Ameriky.', 'svet'],
    ['Vasco da Gama', 'Portugalský mořeplavec, roku 1498 doplul kolem Afriky do Indie.', 'svet'],
    ['Bartolomeu Dias', 'Portugalský mořeplavec, roku 1488 obeplul mys Dobré naděje.', 'svet'],
    ['Fernão de Magalhães', 'Portugalský mořeplavec ve službách Španělska, vedl první plavbu kolem světa.', 'svet'],
    ['Amerigo Vespucci', 'Mořeplavec, který poznal, že objevená země je nový kontinent – dostal po něm jméno.', 'svet'],
    ['Hernán Cortés', 'Španělský dobyvatel, který zničil říši Aztéků.', 'svet'],
    ['Francisco Pizarro', 'Španělský dobyvatel, který zničil říši Inků.', 'svet'],
    ['Johannes Gutenberg', 'Vynálezce knihtisku s pohyblivými literami (kolem 1450).', 'svet'],
    ['Leonardo da Vinci', 'Italský malíř a vynálezce, autor Mony Lisy a Poslední večeře.', 'svet'],
    ['Michelangelo', 'Italský sochař a malíř, autor sochy Davida a výzdoby Sixtinské kaple.', 'svet'],
    ['Mikuláš Koperník', 'Polský astronom, podle něhož Země obíhá kolem Slunce.', 'svet'],
    ['Galileo Galilei', 'Italský vědec, pozoroval vesmír dalekohledem a podpořil myšlenku, že Země obíhá kolem Slunce.', 'svet'],
    ['Erasmus Rotterdamský', 'Nejslavnější humanista, autor Chvály bláznivosti.', 'svet'],
    ['Dante Alighieri', 'Italský básník, autor Božské komedie.', 'svet'],
    ['Martin Luther', 'Německý kněz, který roku 1517 zveřejnil 95 tezí a zahájil reformaci.', 'svet'],
    ['Jan Kalvín', 'Reformátor v Ženevě, hlásal učení o předurčení.', 'svet'],
    ['Jindřich VIII.', 'Anglický král, který se rozešel s papežem a založil anglikánskou církev.', 'svet'],
    ['Ignác z Loyoly', 'Zakladatel jezuitského řádu.', 'svet'],
    ['Alžběta I.', 'Anglická královna, za jejíž vlády byla poražena španělská Armada.', 'svet'],
    ['Karel V.', 'Habsburský císař a španělský král, nad jehož říší „slunce nezapadalo“.', 'svet'],
    ['Ivan IV. Hrozný', 'První ruský car (1547).', 'svet'],
    ['Jindřich IV.', 'Francouzský král, který vydal edikt nantský.', 'svet'],
    ['Gustav II. Adolf', 'Švédský král, padl roku 1632 u Lützenu.', 'svet'],
    ['William Shakespeare', 'Anglický dramatik doby Alžběty I., autor Romea a Julie a Hamleta.', 'svet'],
    ['Vilém Oranžský', 'Vůdce povstání Nizozemců proti Španělsku.', 'svet']
  ];
  /* slovníček: co to doopravdy bylo – pro vysvětlení „Proč ne…“ (synonyma odděluje |) */
  const LEX_SRC = [
    ['Hunové', 'kočovníci z Asie, roku 375 vtrhli do Evropy a zahájili stěhování národů'],
    ['Vikingové|Normané', 'mořeplavci a válečníci ze Skandinávie, v 8.–11. století podnikali nájezdy'],
    ['Arabové', 'v 7.–8. století šířili islám a vytvořili velkou říši od Španělska po Indii'],
    ['Maďaři|Staří Maďaři', 'kočovníci, kteří na konci 9. století přišli do Panonie a vyvrátili Velkou Moravu'],
    ['Avaři', 'kočovníci, kteří v 6.–8. století ovládali Panonii a ohrožovali Slovany'],
    ['Mongolové|Tataři', 've 13. století vytvořili obrovskou říši, roku 1241 vpadli do Evropy'],
    ['osmanští Turci|Turci', 'od 14. století dobývali Balkán, roku 1453 dobyli Konstantinopol'],
    ['křižáci', 'účastníci křížových výprav do Svaté země (1096–1291); roku 1204 vyplenili Konstantinopol'],
    ['Frankové', 'germánský kmen, který se usadil v Galii a vytvořil Franskou říši'],
    ['Vizigóti', 'západní Gótové; roku 410 vyplenili Řím a usadili se ve Španělsku'],
    ['Vandalové', 'germánský kmen, založil říši v severní Africe a roku 455 vyplenil Řím'],
    ['Langobardi', 'germánský kmen, který se usadil v severní Itálii (Lombardie)'],
    ['Anglové a Sasové', 'germánské kmeny, které se usadily v Británii'],
    ['Slavníkovci', 'mocný rod ve východních Čechách se sídlem v Libici, vyvražděný roku 995'],
    ['Vršovci', 'český šlechtický rod, soupeř Přemyslovců v 11.–12. století'],
    ['Lucemburkové', 'rod, který vládl v Čechách v letech 1310–1437'],
    ['Rožmberkové', 'nejmocnější jihočeský šlechtický rod, v erbu měl růži'],
    ['Přemyslovci', 'první český panovnický rod, vymřel po meči roku 1306'],
    ['Habsburkové', 'rod, který vládl v Čechách od roku 1526 do roku 1918'],
    ['Merovejci', 'první franský královský rod (Chlodvík)'],
    ['Karlovci', 'franský rod Pipina Krátkého a Karla Velikého'],
    ['Kapetovci', 'francouzský královský rod od roku 987'],
    ['Piastovci', 'první polský panovnický rod (Měšek I.)'],
    ['Tudorovci', 'anglický královský rod 1485–1603 (Jindřich VIII., Alžběta I.)'],
    ['Bourboni', 'francouzský královský rod od konce 16. století (Jindřich IV.)'],
    ['Otonové', 'rod Oty I. Velikého, vládl ve Svaté říši římské v 10. století'],
    ['Jagellonci', 'polský rod, v Čechách vládl v letech 1471–1526'],
    ['jezuité', 'katolický řád, který založil Ignác z Loyoly (1540); zakládali školy'],
    ['hugenoti', 'francouzští kalvinisté'],
    ['puritáni', 'přísní angličtí kalvinisté'],
    ['luteráni (evangelíci)|luteráni', 'stoupenci Martina Luthera'],
    ['kalvinisté', 'stoupenci Jana Kalvína'],
    ['anglikáni', 'členové anglikánské církve, kterou založil Jindřich VIII.'],
    ['táborité', 'radikální husité z Tábora'],
    ['orebité', 'východočeští husité, k nimž se přidal Žižka'],
    ['kališníci', 'husité, kteří přijímali pod obojí – i z kalicha'],
    ['templáři', 'rytířský řád z doby křížových výprav'],
    ['benediktini a cisterciáci', 'starší mnišské řády, žily v klášterech mimo města'],
    ['františkáni a dominikáni', 'žebravé řády ze 13. století'],
    ['templáři, johanité a němečtí rytíři', 'rytířské řády z doby křížových výprav'],
    ['conquistadoři', 'španělští dobyvatelé Ameriky'],
    ['Mekka|v Mekce', 'Mohamedovo rodné město, nejposvátnější místo islámu'],
    ['Medina|v Medině', 'město, kam Mohamed odešel roku 622'],
    ['Jeruzalém|v Jeruzalémě', 'svaté město křesťanů, židů i muslimů, cíl křížových výprav'],
    ['Bagdád|v Bagdádu', 'hlavní město arabské říše za chalífů'],
    ['Konstantinopol', 'hlavní město Byzantské říše, dnes Istanbul'],
    ['Řím|v Římě|do Říma k papeži', 'sídlo papeže'],
    ['Ravenna', 'sídlo ostrogótského krále Theodoricha'],
    ['Antiochie', 'město v Sýrii, křižáci ho dobyli roku 1098'],
    ['Akkon', 'poslední křižácká pevnost ve Svaté zemi, padla roku 1291'],
    ['Soluň|ze Soluně', 'byzantské město, odkud pocházeli Konstantin a Metoděj'],
    ['Cáchy|z Cách', 'sídlo Karla Velikého'],
    ['Paříž|v Paříži', 'hlavní město Francie se slavnou univerzitou'],
    ['Verdun', 'město, kde se roku 843 dělila Franská říše'],
    ['Kostnice|v Kostnici|na koncil do Kostnice', 'město, kde zasedal koncil a byl upálen Jan Hus'],
    ['Basilej|do Basileje', 'město, kde koncil vyjednal s husity kompaktáta'],
    ['Wittenberg|ve Wittenbergu', 'město, kde Luther zveřejnil 95 tezí'],
    ['Ženeva|v Ženevě', 'centrum Kalvínovy reformace'],
    ['Londýn|v Londýně', 'hlavní město Anglie'],
    ['Ankara', 'dnešní hlavní město Turecka'],
    ['Athény', 'hlavní město Řecka'],
    ['Tábor', 'město založené radikálními husity roku 1420'],
    ['Kutná Hora|v Kutné Hoře|Kutnou Horu|u Kutné Hory', 'město stříbrných dolů a pražského groše'],
    ['Jihlava|v Jihlavě|Jihlavu', 'město stříbrných dolů ve 13. století; roku 1436 tu byla vyhlášena kompaktáta'],
    ['Brno|v Brně', 'hlavní město Moravy'],
    ['Olomouc|v Olomouci', 'moravské biskupské město, roku 1306 tu zavraždili Václava III.'],
    ['Praha|v Praze|Prahu', 'sídelní město českých panovníků'],
    ['České Budějovice', 'královské město, které za husitských válek zůstalo katolické'],
    ['Tetín|na Tetíně', 'hradiště, kde byla roku 921 zavražděna kněžna Ludmila'],
    ['Stará Boleslav|ve Staré Boleslavi', 'místo, kde byl zavražděn kníže Václav'],
    ['Libice|v Libici', 'sídlo Slavníkovců, vyvrácené roku 995'],
    ['Vyšehrad|na Vyšehradě', 'pražský hrad nad Vltavou, sídlo krále Vratislava II.'],
    ['Levý Hradec|na Levém Hradci', 'první sídlo Přemyslovců, Bořivoj tu postavil první kostel v Čechách'],
    ['Mikulčice', 'velkomoravské hradiště'],
    ['Wogastisburg', 'neznámé místo, kde Sámo porazil Franky'],
    ['Karlštejn|na Karlštejně', 'hrad Karla IV. pro korunovační klenoty'],
    ['Křivoklát', 'královský hrad v lesích, oblíbený u Přemyslovců'],
    ['Kokořín', 'gotický hrad na Mělnicku'],
    ['Bezděz', 'královský hrad Přemysla Otakara II.'],
    ['Bouzov', 'hrad přestavěný na počátku 20. století v novogotickém slohu'],
    ['Hluboká', 'zámek přestavěný v 19. století v novogotickém slohu'],
    ['Moravské pole|na Moravském poli', 'bitva roku 1278, padl Přemysl Otakar II.'],
    ['Kresčak|u Kresčaku', 'bitva stoleté války roku 1346, padl Jan Lucemburský'],
    ['Bílá hora|na Bílé hoře', 'bitva 8. listopadu 1620, porážka českých stavů'],
    ['Lipany|u Lipan', 'bitva roku 1434, porážka radikálních husitů'],
    ['Vítkov|na Vítkově', 'bitva roku 1420, Žižka porazil křižáky'],
    ['Domažlice|u Domažlic', 'roku 1431 tu utekla poslední křížová výprava proti husitům'],
    ['Sudoměř|u Sudoměře', 'první velké Žižkovo vítězství (1420)'],
    ['Přibyslav|u Přibyslavi', 'místo, kde roku 1424 zemřel Žižka'],
    ['Moháč|u Moháče', 'bitva roku 1526, zahynul Ludvík Jagellonský'],
    ['Kosovo pole|na Kosově poli', 'bitva roku 1389, Turci porazili Srby'],
    ['Lehnice|u Lehnice', 'bitva roku 1241, Mongolové porazili křesťanská vojska'],
    ['Nikopol|u Nikopole', 'roku 1396 tu Turci porazili křižáky krále Zikmunda'],
    ['Poitiers|u Poitiers', 'roku 732 tu Karel Martel porazil Araby'],
    ['Hastings|u Hastingsu', 'roku 1066 tu Vilém Dobyvatel porazil Anglosasy'],
    ['na řece Lech|na Lechu', 'roku 955 tu Ota I. porazil Maďary'],
    ['na Katalaunských polích', 'bitva roku 451, poražen Attila'],
    ['Vídeň|u Vídně', 'Turci ji obléhali v letech 1529 a 1683'],
    ['Benátky', 'bohatá italská obchodní republika'],
    ['Krakov', 'sídlo polských králů'],
    ['Granada', 'poslední arabské město ve Španělsku, padlo roku 1492'],
    ['Córdoba', 'centrum arabské vzdělanosti ve Španělsku, křesťané ji dobyli už roku 1236'],
    ['Toledo', 'křesťané ho dobyli už roku 1085'],
    ['Lisabon', 'hlavní město Portugalska'],
    ['Avignon|v Avignonu', 'město, kde sídlili papežové v letech 1309–1377'],
    ['Zlatá bula sicilská', 'listina z roku 1212 – dědičný královský titul pro Přemyslovce'],
    ['Zlatá bula Karla IV.|Zlatá bula', 'listina z roku 1356 – pravidla volby římského krále'],
    ['Magna charta libertatum', 'Velká listina svobod z roku 1215, omezila moc anglického krále'],
    ['Maiestas Carolina', 'návrh zákoníku Karla IV., který šlechta odmítla'],
    ['Vita Caroli', 'vlastní životopis Karla IV.'],
    ['Dekret kutnohorský', 'listina Václava IV. z roku 1409 o hlasování na univerzitě'],
    ['Basilejská kompaktáta', 'dohoda z roku 1436, povolila v Čechách přijímání pod obojí'],
    ['Čtyři artikuly pražské', 'hlavní požadavky husitů'],
    ['Rudolfův majestát', 'listina z roku 1609 o náboženské svobodě'],
    ['Obnovené zřízení zemské', 'zákon z roku 1627: dědičný trůn pro Habsburky a jen katolická víra'],
    ['Vladislavské zřízení zemské', 'zákon z roku 1500, posílil moc šlechty'],
    ['Ius regale montanum', 'horní zákoník Václava II. o těžbě stříbra'],
    ['Kronika Čechů|Kosmova kronika|z Kosmovy kroniky', 'nejstarší česká kronika, latinsky ji napsal Kosmas'],
    ['Dalimilova kronika|z Dalimilovy kroniky', 'první česky psaná kronika (počátek 14. století)'],
    ['Fredegarova kronika|z Fredegarovy kroniky', 'franská kronika ze 7. století, píše o Sámovi'],
    ['Kodex vyšehradský', 'korunovační evangeliář Vratislava II. z roku 1085'],
    ['Bible kralická', 'překlad bible Jednoty bratrské (1579–1593)'],
    ['Bible Gutenbergova', 'první velká kniha tištěná Gutenbergem (kolem 1455)'],
    ['Orbis pictus', 'Komenského obrázková učebnice'],
    ['Labyrint světa a ráj srdce', 'Komenského kniha o putování poutníka světem'],
    ['Didaktika', 'Komenského kniha o tom, jak učit'],
    ['Kronika česká', 'kronika Václava Hájka z Libočan (1541)'],
    ['Proglas|z Proglasu', 'předmluva k evangeliu, nejstarší slovanská báseň'],
    ['Hospodine, pomiluj ny', 'nejstarší česká duchovní píseň'],
    ['Svatý Václave', 'svatováclavský chorál – prosba k patronovi země'],
    ['Ktož jsú boží bojovníci|Ktož jsú boží bojovníci!', 'husitská válečná píseň'],
    ['Kde domov můj', 'česká hymna z 19. století'],
    ['edikt nantský|nantským', 'edikt z roku 1598 o náboženské svobodě hugenotů'],
    ['augšpurským', 'augšpurský mír (1555) – „Čí panství, toho náboženství“'],
    ['vestfálský|vestfálským', 'vestfálský mír (1648) ukončil třicetiletou válku'],
    ['kutnohorský|kutnohorským', 'Kutnohorský náboženský mír (1485) zrovnoprávnil katolíky a kališníky'],
    ['kostnický', 'kostnický koncil (1414–1418) ukončil papežské schizma a odsoudil Husa'],
    ['tridentský', 'tridentský koncil (1545–1563) obnovil katolickou církev'],
    ['basilejský', 'basilejský koncil vyjednal s husity kompaktáta'],
    ['clermontský', 'na sněmu v Clermontu vyhlásil Urban II. roku 1095 první křížovou výpravu'],
    ['reconquista', 'vytlačování Arabů z Pyrenejského poloostrova (skončila 1492)'],
    ['kolonizace', 'osídlování dosud neobydlených krajů'],
    ['reformace', 'snaha o nápravu církve od roku 1517 (Luther)'],
    ['protireformace', 'obnova a obrana katolické církve proti reformaci'],
    ['defenestrace', 'vyhození z okna (1419, 1618)'],
    ['renesance', 'umělecký sloh 15.–16. století, který se vracel k antice'],
    ['humanismus', 'myšlenkový směr, který staví do středu člověka'],
    ['husitství', 'hnutí za nápravu církve podle učení Jana Husa'],
    ['geocentrismus', 'starý názor, že ve středu vesmíru je Země'],
    ['heliocentrismus', 'názor, že ve středu je Slunce a Země obíhá kolem něj'],
    ['gotika', 'sloh 12.–16. století: lomený oblouk, vitráže, žebrová klenba'],
    ['románský sloh', 'sloh 10.–13. století: půlkruhové oblouky, silné zdi, malá okna'],
    ['léno', 'půda propůjčená pánem vazalovi'],
    ['desátek', 'desetina úrody odváděná církvi'],
    ['robota', 'povinná práce poddaných na panském'],
    ['úhor', 'díl pole, který rok odpočívá'],
    ['clo', 'poplatek za převoz zboží'],
    ['cech', 'sdružení řemeslníků stejného oboru'],
    ['hanza', 'spolek severoněmeckých obchodních měst'],
    ['kapitula', 'sbor kněží (kanovníků) při katedrále'],
    ['mílové právo', 'v okolí města nesměl nikdo provozovat stejné řemeslo'],
    ['várečné právo', 'právo vařit pivo'],
    ['hrdelní právo', 'právo soudit a trestat i smrtí'],
    ['právo trhu', 'právo pořádat trhy'],
    ['lokátor', 'zakladatel, který vyměřoval nové vesnice a města'],
    ['tovaryš', 'vyučený řemeslník, který ještě nemá vlastní dílnu'],
    ['učeň', 'chlapec, který se teprve učí řemeslu'],
    ['mistr', 'řemeslník s vlastní dílnou a členstvím v cechu'],
    ['purkmistr', 'hlava městské rady'],
    ['opat', 'představený kláštera'],
    ['biskup', 'představený biskupství'],
    ['papež', 'hlava katolické církve v Římě'],
    ['patriarcha', 'hlava pravoslavné (východní) církve'],
    ['chalífa', 'nástupce Mohameda, vládce Arabů'],
    ['sultán', 'titul tureckých vládců'],
    ['car', 'titul ruských panovníků od roku 1547'],
    ['císař', 'nejvyšší panovník, třeba římský nebo byzantský'],
    ['vazal', 'šlechtic, který dostal léno a slíbil věrnost'],
    ['senior', 'lenní pán, který léno propůjčoval'],
    ['majordomus', 'správce královského dvora u Franků'],
    ['poddaní', 'rolníci – stav těch, kteří pracují'],
    ['šlechta', 'stav těch, kteří bojují'],
    ['duchovenstvo', 'stav těch, kteří se modlí'],
    ['měšťané', 'obyvatelé měst – obchodníci a řemeslníci'],
    ['rytíři', 'urození bojovníci na koních'],
    ['kacíř', 'člověk, který nesouhlasí s učením církve'],
    ['poutník', 'člověk, který putuje na posvátné místo'],
    ['mnich', 'muž žijící v klášteře podle řádových pravidel'],
    ['inkvizice', 'církevní soud nad kacíři'],
    ['koncil', 'sněm nejvyšších církevních představitelů'],
    ['konkordát', 'smlouva papeže s panovníkem'],
    ['pouť', 'cesta věřících na posvátné místo'],
    ['procesí', 'slavnostní průvod věřících'],
    ['turnaj', 'rytířské klání'],
    ['jarmark', 'velký výroční trh'],
    ['erb', 'znak rodu, města nebo země'],
    ['pečeť', 'otisk znaku do vosku, kterým se ověřovaly listiny'],
    ['korouhev', 'prapor'],
    ['kronika', 'zápis událostí v pořadí, jak šly za sebou'],
    ['hlaholice', 'nejstarší slovanské písmo, sestavil ho Konstantin'],
    ['cyrilice', 'písmo vzniklé v Bulharsku, předchůdce azbuky'],
    ['latinka', 'latinské písmo, kterým píšeme i my'],
    ['azbuka', 'písmo vzniklé z cyrilice, používá se v Rusku'],
    ['runy', 'písmo Germánů a Vikingů'],
    ['staroslověnštinou|staroslověnsky|staroslověnština', 'staroslověnština – první spisovný slovanský jazyk'],
    ['latinou|latinsky|latina|do latiny', 'latina – jazyk západní církve a vzdělanců'],
    ['řečtinou|řečtina', 'řečtina – jazyk Byzance'],
    ['arabštinou', 'arabština – jazyk Koránu'],
    ['češtinou|česky|do češtiny', 'čeština'],
    ['němčina|německy|do němčiny', 'němčina'],
    ['rotunda', 'malá kruhová románská stavba'],
    ['bazilika', 'podélný kostel s vyšší hlavní lodí'],
    ['katedrála', 'hlavní kostel biskupství'],
    ['arkáda', 'řada oblouků na sloupech'],
    ['vitráže|vitráž', 'barevná okna gotických chrámů'],
    ['fresky|freska', 'malby do vlhké omítky'],
    ['sgrafito|sgrafita', 'renesanční výzdoba vyškrabávaná do omítky'],
    ['mozaiky|mozaika', 'obrazy z barevných kamínků a sklíček, typické pro Byzanc'],
    ['rozeta', 'kruhové gotické okno'],
    ['arkýř', 'výstupek ve zdi s okny'],
    ['apsida', 'půlkruhový výklenek kostela'],
    ['kopule', 'polokulovitá střecha (kupole)'],
    ['barbakán', 'předsunuté opevnění, které chránilo bránu'],
    ['bergfrit', 'hlavní, nejvyšší věž hradu'],
    ['padací most', 'most přes příkop, který se vytahoval na řetězech'],
    ['palisáda', 'hradba z kůlů'],
    ['vozová hradba', 'husitské opevnění ze spojených vozů'],
    ['karavela', 'lehká plachetnice objevitelů'],
    ['drakkar', 'loď Vikingů'],
    ['galéra', 'válečná loď poháněná vesly'],
    ['trireme', 'starověká loď se třemi řadami vesel'],
    ['dalekohled', 'vznikl až kolem roku 1608'],
    ['teploměr', 'vznikl až v 17. století'],
    ['parní stroj', 'vznikl až v 18. století'],
    ['ramadán', 'postní měsíc muslimů'],
    ['hidžra', 'Mohamedův odchod z Mekky do Mediny roku 622'],
    ['džihád', 'úsilí za víru, někdy i svatá válka'],
    ['šaría', 'islámské právo'],
    ['minaret', 'věž mešity'],
    ['Korán', 'posvátná kniha islámu'],
    ['Bible', 'posvátná kniha křesťanů'],
    ['Tóra', 'posvátná kniha židů (pět knih Mojžíšových)'],
    ['Talmud', 'kniha židovského práva a výkladů'],
    ['mešita', 'muslimská modlitebna'],
    ['synagoga', 'židovská modlitebna'],
    ['Perun', 'slovanský bůh hromu'],
    ['Thor', 'severský (germánský) bůh hromu'],
    ['Zeus', 'nejvyšší řecký bůh'],
    ['Jupiter', 'nejvyšší římský bůh'],
    ['katedrála sv. Víta|katedrálu sv. Víta|v katedrále sv. Víta|chrám sv. Víta', 'gotická katedrála na Pražském hradě (od roku 1344)'],
    ['rotunda sv. Martina na Vyšehradě', 'románská rotunda z 11. století'],
    ['bazilika sv. Jiří|baziliku sv. Jiří', 'románská bazilika na Pražském hradě'],
    ['Karlův most', 'gotický most Karla IV. (od roku 1357)'],
    ['Juditin most', 'románský kamenný most z 12. století'],
    ['Mánesův most', 'most z 20. století'],
    ['Nuselský most', 'most z 20. století'],
    ['chrám sv. Barbory', 'gotický chrám v Kutné Hoře'],
    ['letohrádek královny Anny', 'renesanční stavba na Pražském hradě'],
    ['Vladislavský sál', 'pozdně gotický sál Pražského hradu'],
    ['Španělský sál', 'sál Pražského hradu z doby Rudolfa II.'],
    ['Rytířský sál', 'sál pro slavnosti a hostiny na hradech a zámcích'],
    ['Valdštejnský palác', 'raně barokní palác Albrechta z Valdštejna'],
    ['Klementinum', 'jezuitská kolej v Praze'],
    ['Karolinum', 'nejstarší budova Karlovy univerzity'],
    ['Strahovský', 'Strahovský klášter premonstrátů v Praze'],
    ['Zlatokorunský', 'cisterciácký klášter Zlatá Koruna na jihu Čech'],
    ['Sázavský|v Sázavském klášteře', 'klášter sv. Prokopa se staroslověnskou bohoslužbou'],
    ['Břevnovský|v Břevnovském klášteře', 'nejstarší mužský klášter v Čechách (993)'],
    ['v Týnském chrámu|Týnský chrám', 'kostel Panny Marie před Týnem na Staroměstském náměstí'],
    ['v Betlémské kapli|Betlémská kaple', 'kaple, kde kázal Jan Hus'],
    ['Hagia Sofia|chrám Boží moudrosti (Hagia Sofia)', 'chrám Boží moudrosti v Konstantinopoli'],
    ['Notre-Dame|katedrála Notre-Dame', 'gotická katedrála v Paříži'],
    ['Westminster', 'opatství v Londýně, korunovační chrám anglických králů'],
    ['Svatý Petr|bazilika sv. Petra', 'hlavní chrám v Římě'],
    ['Vlašský dvůr', 'královská mincovna v Kutné Hoře'],
    ['Vítkov', 'vrch v Praze, roku 1420 tu Žižka porazil křižáky']
  ];
  const LEX_MORE = [
    ['Hunům', 'kočovníci z Asie, roku 375 vtrhli do Evropy'], ['Arabům', 'Arabové – v 7.–8. století šířili islám a vytvořili velkou říši'], ['Vikingům', 'mořeplavci a válečníci ze Skandinávie'],
    ['Vršovce', 'Vršovci – soupeři Přemyslovců v 11.–12. století'], ['Lucemburky', 'Lucemburkové vládli až v letech 1310–1437'], ['Rožmberky', 'Rožmberkové – jihočeský rod s růží v erbu'], ['Mekku', 'Mekka – Mohamedovo rodné město'],
    ['Franská říše', 'říše Franků v Galii (Chlodvík, Karel Veliký)'], ['Velkomoravská říše|Velká Morava', 'slovanský stát 9. století na Moravě'], ['Západořímská říše', 'zanikla roku 476'], ['Byzantská říše', 'Východořímská říše s hlavním městem Konstantinopolí, zanikla 1453'], ['Osmanská říše', 'říše tureckých sultánů'], ['Kyjevská Rus', 'stát východních Slovanů s centrem v Kyjevě'], ['Svatá říše římská', 'říše, která vznikla roku 962 korunovací Oty I.'], ['Zlatá horda', 'mongolská říše, která ovládala Rus'], ['Svatá liga', 'spojenectví křesťanských států proti Turkům'],
    ['mince', 'zkoumá je numismatika'], ['erby', 'zkoumá je heraldika'], ['rodokmeny', 'zkoumá je genealogie'], ['pečetě', 'zkoumá je sfragistika'], ['listiny', 'zkoumá je diplomatika'], ['staré písmo', 'zkoumá ho paleografie'],
    ['heraldika', 'zkoumá erby'], ['genealogie', 'zkoumá rodokmeny'], ['numismatika', 'zkoumá mince'], ['archeologie', 'zkoumá vykopávky'],
    ['starověk', 'skončil roku 476'], ['novověk', 'začíná kolem roku 1492'], ['pravěk', 'doba před vznikem písma'],
    ['5.–11. století', 'to je raný středověk'], ['12.–13. století', 'to je vrcholný středověk'], ['14.–15. století', 'to je pozdní středověk'], ['16.–17. století', 'to je raný novověk'],
    ['knihtisk', 'vynalezl ho Gutenberg až kolem roku 1450'], ['Bůh to chce', 'heslo křižáků'], ['Pravda vítězí', 'heslo odvozené od Husových slov, dnes je na standartě prezidenta'], ['Čí panství, toho náboženství', 'zásada augšpurského míru (1555)'], ['Modli se a pracuj', 'heslo benediktinů'],
    ['katolická', 'západní církev s papežem v čele'], ['evangelická', 'evangelické (protestantské) církve vznikly z reformace v 16. století'], ['husitská', 'husité vznikli až v 15. století'],
    ['templáři a johanité', 'rytířské řády z doby křížových výprav'], ['křížová výprava', 'válečná výprava křesťanů do Svaté země'],
    ['lomený', 'ten je znakem gotiky'], ['půlkruhový', 'ten je znakem románského slohu'], ['žebrová', 'ta je typická pro gotiku'], ['valená', 'ta je typická pro románský sloh'], ['podkovovitý', 'ten je typický pro arabské stavby'], ['kopulová', 'kopule je typická pro Byzanc'],
    ['Konstantin Veliký', 'římský císař 4. století, povolil křesťanství a založil Konstantinopol'], ['Matyáš Korvín', 'uherský král, válčil s Jiřím z Poděbrad'], ['Matyáš', 'Habsburk, bratr Rudolfa II., český král od roku 1611'], ['Alarich', 'vizigótský král, roku 410 vyplenil Řím'],
    ['Libuše', 'kněžna z pověsti, která si vzala Přemysla Oráče'], ['Přemysl Oráč', 'bájný zakladatel Přemyslovců z pověsti'], ['Krok', 'bájný otec Libuše z pověsti'], ['Rurik', 'varjažský kníže, podle pověsti zakladatel Rusi'],
    ['Gorazd', 'Metodějův žák a nástupce'], ['svatý Prokop', 'zakladatel Sázavského kláštera'], ['Kliment', 'Metodějův žák, působil v Bulharsku'], ['Mojmír II.', 'poslední velkomoravský kníže'], ['Soběslav I.', 'přemyslovský kníže 12. století'], ['Oldřich', 'kníže, za něhož byla natrvalo připojena Morava'], ['Vladislav II.', 'druhý český král (1158)'], ['Vojtěch', 'svatý Vojtěch – druhý pražský biskup'],
    ['Doubravka', 'dcera Boleslava I., manželka polského knížete Měška I.'], ['Drahomíra|jeho matka Drahomíra', 'matka knížete Václava, dala zavraždit kněžnu Ludmilu'], ['jeho bratr Boleslav', 'Boleslav I. dal zavraždit bratra Václava'],
    ['Fredegar', 'franský kronikář, psal o Sámovi'], ['Dalimil', 'autor první česky psané kroniky'], ['Lev III.', 'papež, který roku 800 korunoval Karla Velikého'], ['Jan XXIII.|papež Jan XXIII.', 'papež z doby schizmatu, kostnický koncil ho sesadil'], ['Řehoř VII.', 'papež, který se přel s císařem o dosazování biskupů'], ['papež Urban II.', 'papež, který vyhlásil první křížovou výpravu'],
    ['Jan Bezzemek', 'anglický král, roku 1215 musel přijmout Magnu chartu'], ['Harún ar-Rašíd', 'chalífa v Bagdádu z doby Karla Velikého'], ['Arpád', 'vůdce Starých Maďarů při příchodu do Panonie'], ['Boleslav Chrabrý', 'první polský král (1025)'], ['Kazimír Veliký', 'polský král 14. století'], ['Vladislav Jagello', 'litevský kníže a polský král, předek Jagellonců'], ['Jaroslav Moudrý', 'kyjevský kníže 11. století'],
    ['Theodorich', 'ostrogótský král v Itálii'], ['Theodosius', 'římský císař, po jeho smrti roku 395 se říše rozdělila'], ['Pipin Krátký', 'franský král od roku 751, otec Karla Velikého'], ['Michal III.', 'byzantský císař, poslal na Moravu Konstantina a Metoděje'],
    ['Rudolf Habsburský', 'římský král, roku 1278 porazil Přemysla Otakara II.'], ['Ota Braniborský', 'poručník malého Václava II.'], ['Záviš z Falkenštejna', 'šlechtic, nevlastní otec Václava II.'], ['Eliška Přemyslovna', 'dcera Václava II., manželka Jana Lucemburského a matka Karla IV.'], ['Fridrich II.', 'římský a sicilský král, roku 1212 vydal Zlatou bulu sicilskou'],
    ['Jan Nepomucký', 'kněz umučený roku 1393 za Václava IV.'], ['Jeroným Pražský', 'Husův přítel, upálen roku 1416'], ['Jakoubek ze Stříbra', 'husitský kněz, zavedl přijímání pod obojí'], ['Ladislav Pohrobek', 'mladý král, zemřel roku 1457'], ['Jan Rokycana', 'husitský arcibiskup zvolený sněmem'], ['Benedikt Rejt', 'stavitel Vladislavského sálu'],
    ['Albrecht Dürer', 'německý renesanční malíř a grafik'], ['Raffael', 'italský renesanční malíř'], ['Giovanni Boccaccio', 'italský spisovatel, autor Dekameronu'], ['Francesco Petrarca', 'italský básník, autor sonetů'], ['František z Assisi', 'zakladatel františkánského řádu (13. století)'],
    ['Filip II.', 'španělský král, poslal na Anglii Armadu'], ['Marie Stuartovna', 'skotská královna, popravena za vlády Alžběty I.'], ['Marie Tudorovna', 'anglická královna před Alžbětou I.'], ['Isabela Kastilská', 'španělská královna, podpořila Kolumbovu plavbu'], ['Ludvík XIV.', 'francouzský Král Slunce (17.–18. století)'], ['Karel VII.', 'francouzský král z doby Johanky z Arku'], ['František I.', 'francouzský král 16. století'], ['Petr Veliký', 'ruský car na přelomu 17. a 18. století'], ['Ivan III.', 'velkokníže, roku 1480 setřásl nadvládu Zlaté hordy'], ['Karel XII.', 'švédský král 18. století'], ['Kristián IV.', 'dánský král, bojoval ve třicetileté válce'],
    ['král Bene', 'přezdívka Vladislava II. Jagellonského'], ['Otec vlasti', 'přídomek Karla IV.'], ['král železný a zlatý', 'přídomek Přemysla Otakara II.'], ['liška ryšavá', 'přezdívka Zikmunda Lucemburského'], ['král cizinec', 'přezdívka Jana Lucemburského'], ['husitský král', 'přezdívka Jiřího z Poděbrad'], ['zimní král', 'přezdívka Fridricha Falckého'],
    ['ze Skandinávie', 'odtud pocházeli Vikingové'], ['z Arábie|z Arabského poloostrova', 'odtud pocházeli Arabové'], ['z Panonie', 'v Panonii se usadili Avaři a později Maďaři'], ['z Mongolska', 'odtud pocházeli Mongolové'],
    ['Malá Strana', 'založil ji už roku 1257 Přemysl Otakar II.'], ['Hradčany', 'město pod Pražským hradem ze 14. století'], ['Josefov', 'bývalé židovské město v Praze']
  ];
  const LEX = {};
  const lk = s => String(s).toLowerCase().replace(/[„“"!?.]/g, '').trim();
  for (const [ks, t] of LEX_SRC.concat(LEX_MORE)) for (const k of ks.split('|')) LEX[lk(k)] = t;
  const lc1 = d => (/^(Otec vlasti|Lucemburk|Habsburk)/.test(d) ? d : d.charAt(0).toLowerCase() + d.slice(1));
  for (const [n, d] of PEOPLE) { const t = lc1(d).replace(/\.$/, ''); LEX[lk(n)] = LEX[lk(n)] || t; }
  const ALIAS = { 'sultán saladin': 'saladin', 'král zikmund': 'zikmund', 'janem viklefem': 'jan viklef', 'martinem lutherem': 'martin luther', 'erasmem rotterdamským': 'erasmus rotterdamský', 'janem kalvínem': 'jan kalvín' };
  const DLAB = {};
  for (const d of DATES) DLAB[lk(d[1])] = d[0];
  const byYear = y => DATES.filter(d => d[0] === y).map(d => d[2]);
  function whyNot(it, v) {
    if (!v) return '';
    const k = lk(v);
    if (it.t === 'obr') { for (const D of [HRAD, FAS, OPER]) { const p = D.parts.find(x => x[1] === v); if (p && it.k && it.k[0] === D.id) return p[2]; } }
    if (LEX[k]) return `${v} – ${LEX[k]}`;
    if (ALIAS[k] && LEX[lk(ALIAS[k])]) return `${v} – ${LEX[lk(ALIAS[k])]}`;
    if (DLAB[k] != null) return `to bylo v roce ${DLAB[k]}`;
    if (DAYS[v]) return `${v} je ${DAYS[v]}`;
    if (SPANS[v]) return `${v} je ${SPANS[v]}`;
    const y = (v.match(/^(?:kolem roku |roku )?(\d{3,4})$/) || [])[1];
    if (y) { const ev = byYear(+y); if (ev.length) return `v roce ${y}: ${ev.join('; ')}`; }
    return '';
  }

  /* ===================== generátory ===================== */
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const CENT = n => `${n}. století`, centOf = y => Math.floor((y - 1) / 100) + 1;
  function gStoleti() {
    if (Math.random() < 0.7) {
      const ev = P(DATES), y = ev[0], c = centOf(y), r00 = y % 100 === 0;
      return { t: 'stoleti', task: 'Urči století.', q: `Rok [${y}] – ${ev[1]}. Do kterého století patří?`, o: [c - 1, c, c + 1].map(CENT), a: CENT(c), k: 's' + y,
        w: r00 ? `Rok ${y} je ještě v ${c}. století – je to jeho poslední rok (${c}. století = ${(c - 1) * 100 + 1}–${c * 100}).` : `Roky ${(c - 1) * 100 + 1}–${c * 100} patří do ${c}. století. Pomůcka: vezmi číslo před posledními dvěma číslicemi (${Math.floor(y / 100)}) a přičti 1.` };
    }
    const c = 5 + Math.floor(Math.random() * 13), o = [c - 1, c, c + 1].map(x => `${(x - 1) * 100 + 1}–${x * 100}`);
    return { t: 'stoleti', task: 'Urči roky.', q: `Které roky patří do [${c}. století]?`, o, a: o[1], k: 'r' + c, w: `${c}. století začíná rokem ${(c - 1) * 100 + 1} a končí rokem ${c * 100}. Třeba rok ${(c - 1) * 100 + 48} je v ${c}. století.` };
  }
  const DX = DATES.filter(d => !d[3]);
  function gKdy() {
    const ev = P(DX), y = ev[0], ys = [...new Set(DX.map(d => d[0]).filter(x => x !== y))];
    const near = shuffle(ys.filter(x => Math.abs(x - y) <= 150)), far = shuffle(ys.filter(x => Math.abs(x - y) > 150));
    const o = [y, ...near.concat(far).slice(0, 3)].sort((a, b) => a - b).map(String);
    return { t: 'kdy', task: 'Kdy se to stalo?', q: `${cap(ev[1])} – ve kterém roce?`, o, a: String(y), k: 'k' + ev[1], w: `V roce ${y} ${ev[2]}.` };
  }
  function gDriv() {
    let a = [];
    for (let i = 0; i < 40; i++) { a = shuffle(DATES).slice(0, 3); const ys = a.map(d => d[0]).sort((x, y) => x - y); if (ys[1] - ys[0] >= 8 && ys[2] - ys[1] >= 8) break; }
    const s = a.slice().sort((x, y) => x[0] - y[0]), last = Math.random() < 0.35, ans = last ? s[2] : s[0];
    return { t: 'driv', task: 'Seřaď v duchu podle času.', q: `Co se stalo [${last ? 'nejpozději' : 'nejdřív'}]?`, o: a.map(d => cap(d[1])), a: cap(ans[1]), k: 'd' + a.map(d => d[0]).join('-') + last,
      w: 'Popořadě: ' + s.map(d => `${d[0]} – ${d[1]}`).join(', ') + '.' };
  }
  function gKdo() {
    const p = P(PEOPLE), same = shuffle(PEOPLE.filter(x => x !== p && x[2] === p[2])).slice(0, 3);
    return { t: 'kdo', task: 'Kdo to byl?', q: p[1], o: shuffle([p[0], ...same.map(x => x[0])]), a: p[0], k: 'p' + p[0], w: `${p[0]} – ${lc1(p[1])}` };
  }
  function gObr() {
    const r = Math.random();
    if (r < 0.22) { const o = P(OKNA); return { t: 'obr', task: 'Poznej sloh podle obrázku.', q: 'Kterému slohu patří okno na obrázku?', o: OKNA.map(x => x[1]), a: o[1], w: o[2], img: okno(o[0]), k: 'w' + o[0] }; }
    if (r < 0.44) { const s = P(STAVBY); return { t: 'obr', task: 'Poznej stavbu podle obrázku.', q: 'Co je na obrázku?', o: STAVBY.map(x => x[1]), a: s[1], w: s[2], img: stavba(s[0]), k: 'b' + s[0] }; }
    const D = P([HRAD, FAS, OPER]), part = P(D.parts), others = shuffle(D.parts.filter(x => x !== part)).slice(0, 3);
    return { t: 'obr', task: D.task, q: D.q, o: shuffle([part, ...others]).map(x => x[1]), a: part[1], w: part[2], img: D.draw(part[0]), k: D.id + part[0] };
  }
  LEX['románská bazilika'] = 'podélná románská stavba s vyšší hlavní lodí a půlkruhovými okny';
  LEX['gotická katedrála'] = 'vysoká stavba se špičatými věžemi, rozetou, lomenými okny a opěrným systémem';
  LEX['renesanční zámek'] = 'zámek s arkádami, okny se štítky, atikou a sgrafity';

  /* ===================== témata ===================== */
  const TOP = {
    obdobi: { t: 'Středověk a jak ho zkoumáme', d: 'Kdy byl středověk, prameny, pomocné vědy', items: OBDOBI, img: [obdobiBar()],
      h: 'Středověk: od roku 476 (zánik Západořímské říše) do roku 1492 (objevení Ameriky). Heraldika = erby, numismatika = mince, genealogie = rodokmeny, sfragistika = pečetě.',
      rules: ['Středověk trval zhruba tisíc let: od zániku Západořímské říše (476) do objevení Ameriky (1492).', 'Dělíme ho na raný (5.–11. století), vrcholný (12.–13. století) a pozdní středověk (14.–15. století).', 'Prameny: hmotné (stavby, nástroje, zbraně, mince), písemné (listiny, kroniky), obrazové a ústní (pověsti).', 'Archeologie zkoumá vykopávky. Pomocné vědy: heraldika – erby, numismatika – mince, genealogie – rodokmeny, sfragistika – pečetě, diplomatika – listiny.', 'Letopočet počítáme od narození Krista: př. n. l. a n. l. (našeho letopočtu).', 'Století: roky 1301–1400 jsou 14. století. Pomůcka: číslo před posledními dvěma číslicemi + 1 (1348 → 13 + 1 = 14. století).'] },
    spol: { t: 'Středověká společnost', d: 'Stavy, léno, poddaní, rytíři', items: SPOL, img: [stavy(), leno(), trojpole()],
      h: 'Tři stavy: modlí se (duchovenstvo), bojují (šlechta), pracují (poddaní). Pán (senior) dal vazalovi léno, vazal mu slíbil věrnost a vojenskou službu.',
      rules: ['Společnost se dělila na tři stavy: duchovenstvo (modlí se), šlechta (bojuje) a poddaní (pracují). Později přibyli měšťané.', 'Feudalismus: půda patřila panovníkovi, šlechtě a církvi, poddaní na ní pracovali.', 'Lenní systém: senior (pán) propůjčil vazalovi léno – půdu. Vazal slíbil věrnost a vojenskou službu.', 'Poddaní odváděli pánovi dávky, pracovali na panském (robota) a církvi dávali desátek – desetinu úrody.', 'Trojpolní systém: pole se dělilo na ozim (seje se na podzim), jař (seje se na jaře) a úhor (odpočívá). Díly se každý rok střídaly.', 'Rytíř: jako panoš sloužil rytíři, pak byl pasován. Rytíři se utkávali na turnajích. Znakem rodu byl erb.'] },
    cirkev: { t: 'Křesťanství a církev', d: 'Papež, kláštery, mniši, rozkol 1054', items: CIRKEV,
      h: 'Západní církev – papež v Římě, latina. Východní (pravoslavná) – patriarcha v Konstantinopoli. Rozdělení roku 1054. Kláštery = vzdělanost.',
      rules: ['Křesťanství bylo hlavním náboženstvím středověké Evropy. Hlavou západní (katolické) církve je papež v Římě.', 'Řád církve: papež – arcibiskupové – biskupové – kněží (faráři).', 'Roku 1054 se církev rozdělila (schizma): západní – katolická (papež, latina) a východní – pravoslavná (patriarcha, řečtina).', 'Mniši a jeptišky žili v klášterech podle řádových pravidel, v čele kláštera byl opat. Benediktini: „Modli se a pracuj“.', 'Ve 13. století vznikly žebravé řády – františkáni a dominikáni.', 'Kláštery byly střediskem vzdělanosti: mniši opisovali knihy, učili, latina byla jazykem vzdělanců.', 'Kdo nesouhlasil s učením církve, byl kacíř. Kacíře soudila inkvizice. O víře rozhodovaly koncily.'] },
    steh: { t: 'Stěhování národů', d: 'Hunové, Germáni, zánik Západořímské říše', items: STEH,
      h: 'Hunové (375) → Germáni se dali do pohybu. Vizigóti vyplenili Řím 410, Attila poražen 451, Odoakar sesadil císaře 476.',
      rules: ['Roku 375 vtrhli z Asie do Evropy kočovní Hunové – začalo stěhování národů.', 'Hunové vytlačili germánské kmeny: Góty (Vizigóty a Ostrogóty), Vandaly, Franky, Langobardy, Angly a Sasy.', 'Roku 410 Vizigóti (Alarich) vyplenili Řím, roku 455 ho vyplenili Vandalové.', 'Hunský vládce Attila byl poražen roku 451 na Katalaunských polích.', 'Roku 476 sesadil Odoakar posledního západořímského císaře Romula Augusta – konec Západořímské říše, začátek středověku.', 'Vznikly germánské říše: Ostrogótská v Itálii (Theodorich), Vizigótská ve Španělsku, Vandalská v severní Africe, Franská v Galii. Anglové a Sasové se usadili v Británii.', 'Východořímská (Byzantská) říše přetrvala až do roku 1453.'] },
    frank: { t: 'Franská říše', d: 'Chlodvík, Karel Martel, Karel Veliký', items: FRANK,
      h: 'Chlodvík – křest. Karel Martel – Poitiers 732. Karel Veliký – císař 800, Cáchy. Verdun 843 – rozdělení na tři části.',
      rules: ['Frankové se usadili v Galii. Chlodvík z rodu Merovejců je sjednotil a kolem roku 500 přijal křesťanství.', 'Skutečnou moc měli majordomové (správci dvora). Karel Martel porazil roku 732 u Poitiers Araby.', 'Pipin Krátký se roku 751 stal králem – začal rod Karlovců.', 'Karel Veliký rozšířil říši, porazil Avary a roku 800 ho papež v Římě korunoval na císaře. Sídlil v Cáchách.', 'Karolinská renesance: školy, opisování knih, nové čitelné písmo.', 'Hranice chránily marky v čele s markrabaty.', 'Smlouva ve Verdunu (843): říše se rozdělila na západofranskou (základ Francie), středofranskou a východofranskou (základ Německa).'] },
    byz: { t: 'Byzantská říše', d: 'Konstantinopol, Justinián, ikony', items: BYZ, img: [sofia()],
      h: 'Východořímská = Byzantská říše, hlavní město Konstantinopol, řečtina. Justinián: zákoník a chrám Boží moudrosti. Konec 1453 – Turci.',
      rules: ['Východořímská (Byzantská) říše přežila stěhování národů. Hlavním městem byla Konstantinopol (dnes Istanbul).', 'Císař Justinián I. (6. století) chtěl obnovit římskou říši, dal sepsat zákoník a postavit chrám Boží moudrosti (Hagia Sofia).', 'Úředním jazykem byla řečtina. Říše bohatla z obchodu mezi Evropou a Asií.', 'Východní (pravoslavná) církev s patriarchou v čele se roku 1054 oddělila od západní.', 'Byzantské umění: mozaiky, ikony, stavby s kopulemi.', 'Roku 863 poslal císař Michal III. na Velkou Moravu Konstantina a Metoděje.', 'Roku 1453 dobyli Konstantinopol osmanští Turci (Mehmed II.) – Byzantská říše zanikla.'] },
    arab: { t: 'Arabové a islám', d: 'Mohamed, Korán, chalífové', items: ARAB,
      h: 'Mohamed z Mekky založil islám. Roku 622 odešel do Mediny (hidžra). Korán, mešita, minaret, ramadán. Arabové: arabské číslice, papír.',
      rules: ['Na Arabském poloostrově založil Mohamed (asi 570–632) islám – víru v jediného Boha (Alláha).', 'Roku 622 odešel Mohamed z Mekky do Mediny – hidžra. Od ní počítají muslimové letopočet.', 'Posvátná kniha je Korán, modlitebna mešita, z minaretu se svolává k modlitbě.', 'Pět pilířů islámu: vyznání víry, modlitba pětkrát denně, almužna, půst v měsíci ramadánu a pouť do Mekky.', 'Po Mohamedovi vládli chalífové. Arabové dobyli Blízký východ, severní Afriku a roku 711 Pyrenejský poloostrov. Roku 732 je zastavili Frankové u Poitiers.', 'Arabská vzdělanost: arabské číslice s nulou (z Indie), algebra, astronomie, lékařství; od Číňanů převzali výrobu papíru.'] },
    evr10: { t: 'Evropa kolem roku 1000', d: 'Svatá říše římská, Uhry, Polsko, Rus, Vikingové', items: EVR10,
      h: 'Ota I.: Lech 955 a císař 962. Štěpán I. – Uhry. Měšek I. – Polsko. Vladimír I. – Rus, křest 988. Vikingové = Normané. Hastings 1066.',
      rules: ['Ota I. Veliký porazil roku 955 Maďary na řece Lech a roku 962 se stal císařem – vznikla Svatá říše římská (patřily k ní i české země).', 'Staří Maďaři se usadili v Panonii. Štěpán I. přijal křesťanství a kolem roku 1000 se stal prvním uherským králem.', 'Polsko: Měšek I. z rodu Piastovců přijal roku 966 křest; jeho manželkou byla Doubravka, dcera Boleslava I.', 'Kyjevská Rus: kníže Vladimír I. přijal roku 988 křesťanství z Byzance (pravoslaví, písmo z cyrilice).', 'Vikingové (Normané) ze Skandinávie podnikali nájezdy a plavby – až na Island, do Grónska a k Americe (Leif Eriksson, kolem roku 1000).', 'Roku 1066 porazil normanský vévoda Vilém Dobyvatel u Hastingsu Anglosasy a stal se anglickým králem.', 'Ve Francii vládli od roku 987 Kapetovci.'] },
    slov: { t: 'Slované a Sámova říše', d: 'Příchod Slovanů, život, víra, Avaři, Sámo', items: SLOV, ask: ASK_SLOV, img: [hradiste()],
      h: 'Slované přišli v 6. století. Češi = západní Slované. Bydleli v polozemnicích, byli pohané (Perun). Avaři je ohrožovali. Sámo – franský kupec, říše kolem roku 623, Wogastisburg, Fredegarova kronika.',
      rules: ['Slované přišli na naše území v 6. století z pravlasti mezi Vislou, Dněprem a Karpaty. Usadili se v úrodných nížinách u řek (Polabí, Poohří, Pomoraví), odkud odešli Germáni (Langobardi).', 'Západní Slované: Češi, Slováci, Poláci, Lužičtí Srbové. Východní: Rusové, Ukrajinci, Bělorusové. Jižní: Slovinci, Chorvati, Srbové, Bulhaři. Mluvili praslovanštinou – z ní se vyvinula i čeština.', 'Bydleli v polozemnicích (chatách zahloubených do země s kamennou pecí v rohu) a vyráběli jednoduchou keramiku pražského typu. Mrtvé zpočátku spalovali (žárové hroby).', 'Živili se zemědělstvím a chovem dobytka. Novou půdu získávali vypalováním lesů (žďáření), pěstovali proso, pšenici, ječmen, žito a luštěniny. Řemesla: hrnčířství, tkaní, kovářství.', 'Žili v rodech (příbuzné rodiny se společným předkem), rody tvořily kmeny v čele s knížetem. Sídlili na opevněných hradištích (val, palisáda, příkop).', 'Byli pohané: Perun – bůh hromu a blesku, Veles – ochránce dobytka, Svarog – bůh nebe a ohně, Mokoš – bohyně plodnosti. Bohy uctívali v posvátných hájích, u pramenů a na obětištích.', 'Slovany ohrožovali kočovní Avaři. Franský kupec Sámo vedl Slovany proti Avarům. Kolem roku 623 vznikla Sámova říše – první známý státní útvar Slovanů.', 'Sámo porazil Franky krále Dagoberta u Wogastisburgu (631). O Sámovi píše Fredegarova kronika. Po jeho smrti říše zanikla.'] },
    samo: { t: 'Sámova říše', d: 'Avaři, kupec Sámo, Wogastisburg 631, Fredegar', items: SAMO, ask: ASK_SAMO,
      h: 'Avaři (kočovníci z Asie, vládce kagan) utiskovali Slovany. Franský kupec Sámo vedl povstání a kolem roku 623 se stal králem (vládl asi 35 let). Roku 631 porazil franského krále Dagoberta I. u Wogastisburgu, přidal se Dervan (Lužičtí Srbové). Pramen: Fredegarova kronika. Po Sámově smrti (kolem 658) se říše rozpadla.',
      rules: ['Slované přišli na naše území v 6. století. Ohrožovali je kočovní Avaři z Asie, kteří sídlili v Panonii (dnešní Maďarsko); jejich vládcem byl kagan.', 'Avaři od Slovanů vybírali dávky, ve válce je posílali do první řady, přezimovali u nich a brali jim ženy a dcery. Jako první se vzbouřili synové Avarů a slovanských žen.', 'V čele povstání stál Sámo, franský kupec (Frankové byli germánský kmen s velkou říší na západě Evropy). V boji se osvědčil a Slované si ho kolem roku 623 zvolili za krále – vznikla Sámova říše, první známý státní útvar Slovanů.', 'Byl to volný svaz slovanských kmenů, který držel pohromadě hlavně Sámo. Rozkládal se nejspíš na Moravě, na Slovensku a v Dolním Rakousku, možná i v Čechách. Kde bylo centrum a kde ležel Wogastisburg, nevíme – nejspíš v oblasti řeky Moravy.', 'Sámo vládl asi 35 let (asi 623–658), měl 12 manželek, 22 synů a 15 dcer. Slované byli pohané.', 'Slované přepadli a oloupili franské kupce. Franský král Dagobert I. (z rodu Merovejců) poslal posla Sicharia. Ten nazval Slovany psy a Sámo odpověděl, že psi Boží smějí kousat služebníky Boží, kteří jednají proti Bohu – začala válka.', 'Roku 631 porazil Sámo Franky v třídenní bitvě u Wogastisburgu. Slované se ubránili a zůstali nezávislí, pak sami podnikali nájezdy do Franské říše (Durynsko). Přidal se k nim Dervan, kníže Lužických Srbů (dnešní východní Německo).', 'Jediným pramenem je Fredegarova kronika – franská kronika ze 7. století psaná latinsky; jejímu neznámému autorovi říkáme Fredegar. Slovany nazývá Vinidové (Venedové) a Sáma králem.', 'Po Sámově smrti (kolem roku 658) se říše rozpadla a Slované se znovu dostali pod vliv Avarů. Avary porazil až Karel Veliký na konci 8. století. Další velký slovanský stát u nás vznikl v 9. století: Velká Morava.'] },
    vmor: { t: 'Velká Morava', d: 'Mojmír, Rostislav, Svatopluk, Cyril a Metoděj', items: VMOR,
      h: 'Mojmír I. → Rostislav (863 Konstantin a Metoděj, hlaholice, staroslověnština) → Svatopluk (největší rozsah, tři pruty). Zánik – Staří Maďaři.',
      rules: ['Velká Morava (9. století) byla prvním velkým státem Slovanů u nás. Hradiště: Mikulčice, Staré Město, Pohansko.', 'Mojmír I. – první známý kníže, připojil Nitransko.', 'Rostislav si vyžádal z Byzance učitele: roku 863 přišli ze Soluně Konstantin a Metoděj.', 'Konstantin sestavil písmo hlaholici a s Metodějem přeložili knihy do staroslověnštiny. Papež staroslověnštinu uznal jako bohoslužebný jazyk.', 'Konstantin přijal v Římě jméno Cyril a zemřel tam (869). Metoděj se stal arcibiskupem.', 'Svatopluk – největší rozsah říše, pověst o třech prutech. Po Metodějově smrti (885) byli jeho žáci vyhnáni do Bulharska (tam vznikla cyrilice).', 'Počátkem 10. století Velkou Moravu vyvrátili Staří Maďaři.'] },
    prem1: { t: 'První Přemyslovci', d: 'Bořivoj, Václav, Boleslav, první králové', items: PREM1,
      h: 'Bořivoj I. (pokřtil Metoděj) – Ludmila – Václav (935) – Boleslav I. (denáry) – Boleslav II. (973 biskupství, 995 Libice) – Břetislav I. – Vratislav II. (1085 první král).',
      rules: ['Podle pověstí: praotec Čech, Krok, Libuše a Přemysl Oráč. Prvním doloženým Přemyslovcem je Bořivoj I. – pokřtil ho Metoděj, založil Pražský hrad.', 'Kněžna Ludmila (první česká světice) byla zavražděna na Tetíně, kníže Václav roku 935 (podle jiných pramenů 929) ve Staré Boleslavi – dal ho zabít bratr Boleslav.', 'Boleslav I. – bojoval s Otou I. na Lechu (955), razil první české mince – denáry.', 'Boleslav II. – roku 973 vzniklo pražské biskupství, roku 995 dal vyvraždit Slavníkovce v Libici. Biskup Vojtěch založil Břevnovský klášter (993).', 'Za Oldřicha byla natrvalo připojena Morava. Břetislav I. přivezl z Polska ostatky sv. Vojtěcha (1039) a vydal stařešinský zákon – vládne nejstarší z rodu.', 'Vratislav II. – první český král (1085), Kodex vyšehradský. Vladislav II. – druhý král (1158), Juditin most. Jejich tituly nebyly dědičné.', 'Kosmas napsal latinsky Kroniku Čechů – nejstarší českou kroniku. Na Sázavě se sloužila staroslověnská bohoslužba.'] },
    roman: { t: 'Románská kultura', d: 'Rotundy, baziliky, půlkruhový oblouk', items: ROMAN, img: [okno('rom'), stavba('rot'), stavba('baz')],
      h: 'Románský sloh: půlkruhový oblouk, silné zdi, malá okna, valená klenba. Rotunda sv. Martina, bazilika sv. Jiří, Juditin most, Kodex vyšehradský.',
      rules: ['Románský sloh se u nás uplatňoval v 10.–13. století.', 'Znaky: silné zdi z kamenných kvádrů, malá úzká okna, půlkruhový oblouk, valená a křížová klenba.', 'Rotunda – malá kruhová stavba s apsidou: rotunda sv. Martina na Vyšehradě, rotunda sv. Kateřiny ve Znojmě (malby Přemyslovců).', 'Bazilika – podélná stavba s vyšší hlavní lodí: bazilika sv. Jiří na Pražském hradě.', 'Juditin most (12. století) – první kamenný most v Praze.', 'Knižní malba (iluminace): Kodex vyšehradský z roku 1085.'] },
    zivot: { t: 'Život ve vrcholném středověku', d: 'Kolonizace, města, cechy, hrady', items: ZIVOT, img: [HRAD.draw(null, true), mesto(), cech()],
      h: 'Kolonizace, lokátor, městská práva (mílové, várečné, hrdelní), cech: učeň – tovaryš – mistr, hanza. Hrad: bergfrit, palác, hradby, příkop.',
      rules: ['Ve 12.–13. století rostl počet obyvatel. Kolonizace: kácení lesů, nové vesnice a města, přicházeli i němečtí kolonisté.', 'Města zakládal král (královská města) nebo šlechta a církev (poddanská města). Lokátor město vyměřil.', 'Městská práva (výsady): právo trhu, mílové právo, várečné právo (pivo), hrdelní právo (soudit i trestem smrti), právo stavět hradby.', 'Uprostřed bylo náměstí s radnicí a kostelem. Město řídila rada s purkmistrem.', 'Řemeslníci se sdružovali v cechy. Postup: učeň → tovaryš (vandr) → mistr. Obchodní města na severu tvořila hanzu.', 'Šlechta stavěla kamenné hrady: věž (bergfrit), palác, hradby s cimbuřím, brána, příkop a padací most.', 'Vznikaly univerzity: Bologna (nejstarší), Paříž, Oxford, Praha (1348).'] },
    kriz: { t: 'Křížové výpravy', d: 'Jeruzalém, křižáci, rytířské řády', items: KRIZ,
      h: 'Urban II. vyhlásil roku 1095 („Bůh to chce!“). 1099 dobyt Jeruzalém, 1187 Saladin, 1204 Konstantinopol, 1291 Akkon – konec.',
      rules: ['Cíl: osvobodit Jeruzalém a Svatou zemi od muslimů.', 'Roku 1095 vyzval papež Urban II. v Clermontu ke křížové výpravě – „Bůh to chce!“', 'První výprava dobyla roku 1099 Jeruzalém – vznikly křižácké státy.', 'Rytířské řády: templáři, johanité, němečtí rytíři.', 'Roku 1187 dobyl Jeruzalém zpět sultán Saladin. Třetí výpravu vedl i Richard Lví srdce.', 'Čtvrtá výprava vyplenila roku 1204 křesťanskou Konstantinopol. Roku 1212 se konala dětská křížová výprava.', 'Roku 1291 padl Akkon – konec křížových výprav. Důsledky: obchod s Východem (koření, hedvábí), poznání arabské vzdělanosti, bohatnutí Benátek a Janova.'] },
    vych: { t: 'Hrozba z východu', d: 'Mongolové a osmanští Turci', items: VYCH,
      h: 'Mongolové (Tataři): Čingischán, 1241 Lehnice, Zlatá horda. Turci: Kosovo pole 1389, Konstantinopol 1453 (Mehmed II.), Moháč 1526, Vídeň 1529.',
      rules: ['Mongolové (Tataři) – Čingischán vytvořil obrovskou říši. Bojovali jako rychlá jízda s luky.', 'Roku 1241 vpadli Mongolové do střední Evropy (Lehnice, Uhry). Roku 1242 se stáhli po smrti velkého chána.', 'Mongolská Zlatá horda ovládala Rus až do roku 1480.', 'Osmanští Turci z Malé Asie dobývali Balkán: roku 1389 porazili Srby na Kosově poli, 1396 Zikmundovy křižáky u Nikopole.', 'Roku 1453 dobyl sultán Mehmed II. Konstantinopol – konec Byzance, město se stalo Istanbulem.', 'Roku 1526 zvítězili Turci u Moháče (zahynul Ludvík Jagellonský), roku 1529 poprvé obléhali Vídeň.'] },
    osman: { t: 'Osmanská říše', d: 'Sultán, janičáři, 1453, Moháč, obléhání Vídně', items: OSMAN,
      h: 'Osman I. (kolem 1300, Malá Asie) – Kosovo pole 1389 – Nikopol 1396 – Konstantinopol 1453 (Mehmed II.) – Sulejman I. Nádherný: Moháč 1526, Vídeň 1529 – Lepanto 1571 – Vídeň 1683 (Jan III. Sobieski). Sultán, velkovezír, díván, janičáři.',
      rules: ['Osmanská říše vznikla kolem roku 1300 v Malé Asii (dnešní Turecko). Jméno má podle prvního vládce Osmana I.', 'Vládl jí sultán s neomezenou mocí, vládu řídil velkovezír a rada – díván. Turci byli muslimové.', 'Janičáři byli elitní pěchota: křesťanští chlapci odvedení z Balkánu („daň z krve“), vychovaní jako muslimové.', 'Turci dobývali Balkán: roku 1389 porazili Srby na Kosově poli, roku 1396 Zikmunda Lucemburského u Nikopole.', 'Roku 1453 dobyl sultán Mehmed II. Konstantinopol – konec Byzantské říše. Město (Istanbul) se stalo hlavním městem Turků a chrám Hagia Sofia mešitou.', 'Největší moc měla říše za Sulejmana I. Nádherného (1520–1566).', 'Roku 1526 porazili Turci Uhry u Moháče, zahynul Ludvík Jagellonský. Českým králem se stal Ferdinand I. Habsburský. Roku 1541 Turci obsadili Budín a velkou část Uher.', 'Vídeň obléhali roku 1529 (neúspěšně) a roku 1683 – tehdy je porazil polský král Jan III. Sobieski a Turci pak z Evropy ustupovali.', 'Roku 1571 porazilo křesťanské loďstvo Turky v námořní bitvě u Lepanta.', 'Pro české země znamenalo turecké nebezpečí hlavně vysoké daně a vojáky na obranu Uher a Rakouska.', 'Turci ovládli obchodní cesty na Východ – i proto hledali Evropané cestu do Indie po moři.', 'Osmanská říše zanikla roku 1922, roku 1923 vznikla Turecká republika.'] },
    zap: { t: 'Západní Evropa a papežství', d: 'Stoletá válka, Magna charta, schizma, mor', items: ZAP,
      h: 'Magna charta 1215. Stoletá válka 1337–1453 (Kresčak 1346, Johanka z Arku). Válka růží. Reconquista do 1492. Avignon, schizma 1378–1417, Kostnice. Černá smrt.',
      rules: ['Anglie: roku 1215 musel Jan Bezzemek přijmout Magnu chartu libertatum – omezení moci krále, počátek parlamentu.', 'Stoletá válka (1337–1453) mezi Anglií a Francií: u Kresčaku (1346) padl Jan Lucemburský, Johanka z Arku osvobodila Orléans (1429). Zvítězila Francie.', 'Válka růží (1455–1485) – Lancasterové proti Yorkům, vyhráli Tudorovci.', 'Reconquista – vytlačování Arabů ze Španělska, skončila roku 1492 dobytím Granady.', 'Papežové sídlili v letech 1309–1377 v Avignonu. Pak nastalo papežské schizma (1378–1417) – dva i tři papežové. Ukončil ho kostnický koncil.', 'Mor (černá smrt) zahubil v letech 1347–1352 asi třetinu obyvatel Evropy.'] },
    prem2: { t: 'Poslední Přemyslovci', d: 'Zlatá bula sicilská, král železný a zlatý, groš', items: PREM2,
      h: 'Přemysl Otakar I. – Zlatá bula sicilská 1212. Přemysl Otakar II. – král železný a zlatý, Moravské pole 1278. Václav II. – groš 1300. Václav III. – 1306 Olomouc.',
      rules: ['Přemysl Otakar I. získal roku 1212 od Fridricha II. Zlatou bulu sicilskou – dědičný královský titul.', 'Václav I. bránil zemi proti Mongolům (1241). Jeho sestra Anežka Česká založila klášter a špitál.', 'Přemysl Otakar II. – „král železný a zlatý“, vládl až k Jadranu, zakládal města. Padl roku 1278 na Moravském poli proti Rudolfu Habsburskému.', 'Za malého Václava II. vládl Ota Braniborský – zlá léta.', 'Václav II. – stříbro z Kutné Hory, horní zákoník, od roku 1300 pražský groš a polská koruna.', 'Václav III. byl zavražděn roku 1306 v Olomouci – Přemyslovci vymřeli po meči.'] },
    lucemb: { t: 'Lucemburkové', d: 'Jan Lucemburský, Karel IV., Václav IV., Zikmund', items: LUCEMB,
      h: 'Jan (1310, Eliška, Kresčak 1346) – Karel IV. (1344 arcibiskupství, 1348 univerzita, 1355 císař, 1356 Zlatá bula) – Václav IV. (1409 Dekret) – Zikmund († 1437).',
      rules: ['Roku 1310 se Jan Lucemburský oženil s Eliškou Přemyslovnou a stal se králem. „Král cizinec“ – připojil Chebsko, Horní Lužici a Slezsko, padl u Kresčaku (1346).', 'Karel IV. (pokřtěn jako Václav, vychován ve Francii) – český král od 1346, římský císař od 1355, Otec vlasti.', '1344 arcibiskupství (Arnošt z Pardubic) a začátek stavby katedrály sv. Víta (Matyáš z Arrasu, Petr Parléř).', '1348 univerzita, Nové Město pražské a Karlštejn; 1357 Karlův most.', 'Zlatá bula Karla IV. (1356) – volba římského krále sedmi kurfiřty. Maiestas Carolina – zákoník, šlechta ho odmítla. Vita Caroli – životopis.', 'Václav IV. – spory se šlechtou a církví (Jan Nepomucký 1393), Dekret kutnohorský (1409).', 'Zikmund – „liška ryšavá“, Husův glejt, českým králem až 1436. Zemřel roku 1437 – konec Lucemburků.'] },
    husit: { t: 'Husitství', d: 'Jan Hus, Žižka, husitské války', items: HUSIT, img: [kalich(), vozy()],
      h: 'Hus upálen 6. 7. 1415 v Kostnici. Defenestrace 1419 (Želivský). Žižka: Vítkov 1420, vozová hradba, † 1424. Domažlice 1431, Lipany 1434, kompaktáta 1436.',
      rules: ['Kritika církve: prodej odpustků, bohatství. Inspirace Janem Viklefem.', 'Mistr Jan Hus kázal česky v Betlémské kapli. Na koncilu v Kostnici odmítl odvolat a byl 6. července 1415 upálen. Roku 1416 i Jeroným Pražský.', 'Symbol husitů je kalich – přijímání pod obojí (chléb i víno).', 'Roku 1419 vedl Jan Želivský první pražskou defenestraci – začala husitská revoluce. Radikální husité založili Tábor.', 'Jan Žižka – vozová hradba, vítězství na Vítkově (1420), zemřel u Přibyslavi (1424); jeho vojáci se nazvali sirotci.', 'Čtyři artikuly pražské: svobodné kázání, přijímání pod obojí, chudá církev, trestání hříchů.', 'Prokop Holý vedl spanilé jízdy. 1431 Domažlice – útěk poslední křížové výpravy. 1434 Lipany – porážka radikálů. 1436 kompaktáta v Jihlavě.'] },
    podebr: { t: 'Jiří z Poděbrad a Jagellonci', d: 'Husitský král, Jednota bratrská, král Bene', items: PODEBR,
      h: 'Jiří z Poděbrad – zvolen 1458, husitský král, mírový svaz. Jednota bratrská – Chelčický. Vladislav II. – král Bene, Kutnohorský mír 1485, Vladislavský sál. Moháč 1526.',
      rules: ['Ladislav Pohrobek zemřel roku 1457 v 17 letech.', 'Roku 1458 zvolili stavové králem Jiřího z Poděbrad – „husitského krále“. Papež ho prohlásil za kacíře, válčil s Matyášem Korvínem.', 'Jiří navrhl mírový svaz evropských panovníků.', 'Jednota bratrská (1457) vycházela z učení Petra Chelčického – odmítala násilí.', 'Vladislav II. Jagellonský – „král Bene“. Kutnohorský náboženský mír (1485) zrovnoprávnil katolíky a kališníky, Vladislavské zřízení zemské (1500) posílilo šlechtu. Benedikt Rejt postavil Vladislavský sál.', 'Ludvík Jagellonský zahynul roku 1526 u Moháče – na trůn nastoupili Habsburkové.'] },
    got: { t: 'Gotika', d: 'Lomený oblouk, vitráže, katedrála sv. Víta', items: GOT, img: [okno('got'), FAS.draw(null, true), OPER.draw(null, true)],
      h: 'Gotika: lomený oblouk, žebrová klenba, opěrný systém, vysoká okna s vitrážemi, rozeta. U nás 13.–16. století: katedrála sv. Víta, Karlův most, Karlštejn.',
      rules: ['Gotika vznikla ve 12. století ve Francii. U nás se stavělo goticky od 13. do počátku 16. století.', 'Znaky: lomený oblouk, žebrová klenba, opěrný systém (pilíře a oblouky), vysoké štíhlé stavby, velká okna s vitrážemi, rozeta.', 'Stavby: katedrála sv. Víta, Karlův most, Karlštejn, chrám sv. Barbory v Kutné Hoře, Týnský chrám; v Paříži Notre-Dame.', 'Malířství: Mistr Theodorik (Karlštejn), deskové obrazy, krásné madony.', 'Literatura: Dalimilova kronika – první česky psaná kronika (počátek 14. století).'] },
    objev: { t: 'Zámořské objevy', d: 'Kolumbus, da Gama, Magalhães, Aztékové a Inkové', items: OBJEV, img: [karavela()],
      h: 'Dias 1488 (mys Dobré naděje), Kolumbus 1492 (Amerika, pro Španělsko), da Gama 1498 (Indie), Magalhães 1519–1522 (kolem světa). Cortés – Aztékové, Pizarro – Inkové.',
      rules: ['Příčiny: Turci ovládli cesty na Východ, Evropa chtěla koření, zlato a hedvábí. Pomohly karavely, kompas a lepší mapy.', 'Portugalci obepluli Afriku: Bartolomeu Dias – mys Dobré naděje (1488), Vasco da Gama – Indie (1498).', 'Kryštof Kolumbus (Janovan ve službách Španělska) doplul roku 1492 do Ameriky. Myslel, že je v Indii – odtud Indiáni.', 'Amerigo Vespucci poznal, že jde o nový kontinent – Amerika.', 'Fernão de Magalhães vedl první plavbu kolem světa (1519–1522) – důkaz, že Země je kulatá.', 'Conquistadoři: Hernán Cortés zničil říši Aztéků, Francisco Pizarro říši Inků.', 'Důsledky: z Ameriky brambory, kukuřice, rajčata, kakao, tabák; zánik indiánských říší, otroctví; obchod se přesunul k Atlantiku.'] },
    human: { t: 'Humanismus a renesance', d: 'Itálie, Leonardo, Gutenberg, Koperník', items: HUMAN, img: [okno('ren'), stavba('ren')],
      h: 'Renesance = znovuzrození antiky, Itálie. Leonardo, Michelangelo, Gutenberg (knihtisk 1450), Koperník (Slunce ve středu). U nás: letohrádek královny Anny, Litomyšl, Bible kralická.',
      rules: ['Humanismus staví do středu člověka a jeho schopnosti, renesance (znovuzrození) se vrací k antice. Vznikly v Itálii (Florencie, mecenáši Medicejové).', 'Básníci: Dante (Božská komedie), Petrarca, Boccaccio (Dekameron). Humanista Erasmus Rotterdamský.', 'Umělci: Leonardo da Vinci (Mona Lisa), Michelangelo (David, Sixtinská kaple), Raffael.', 'Johannes Gutenberg – knihtisk s pohyblivými literami (kolem 1450).', 'Mikuláš Koperník – Slunce ve středu (heliocentrismus); Galileo Galilei, Tycho Brahe a Johannes Kepler.', 'Renesanční stavby: arkády, sgrafito, atika – letohrádek královny Anny, zámek Litomyšl, Telč.', 'Čeští humanisté: Václav Hájek z Libočan (Kronika česká), Daniel Adam z Veleslavína; Bible kralická (1579–1593).'] },
    refor: { t: 'Reformace', d: 'Luther, Kalvín, jezuité, augšpurský mír', items: REFOR,
      h: 'Luther 1517 (95 tezí, Wittenberg, odpustky). Kalvín – Ženeva, předurčení, hugenoti. Jindřich VIII. – anglikánská církev. Protireformace: jezuité, tridentský koncil. 1555 „Čí panství…“',
      rules: ['Roku 1517 zveřejnil Martin Luther ve Wittenbergu 95 tezí proti prodeji odpustků – začala reformace. Přeložil bibli do němčiny.', 'Jan Kalvín v Ženevě – učení o předurčení, přísný život. Kalvinisté ve Francii = hugenoti.', 'Anglický král Jindřich VIII. se rozešel s papežem (1534) – anglikánská církev.', 'Protireformace: tridentský koncil (1545–1563), jezuité (Ignác z Loyoly), inkvizice.', 'Augšpurský mír (1555): „Čí panství, toho náboženství“ – poddaní mají víru svého pána.', 'Ve Francii: Bartolomějská noc (1572), edikt nantský (1598) – náboženská svoboda.'] },
    evr16: { t: 'Evropa v 16. století', d: 'Španělsko, Nizozemí, Anglie, Rusko, Turci', items: EVR16,
      h: 'Španělsko: Isabela a Ferdinand, Karel V. Nizozemí: Vilém Oranžský. Anglie: Alžběta I., Armada 1588, Shakespeare. Rusko: Ivan IV. car 1547. Turci: Sulejman.',
      rules: ['Španělsko: sňatek Isabely Kastilské a Ferdinanda Aragonského, 1492 Granada. Karel V. – říše, nad níž „slunce nezapadá“.', 'Nizozemí povstalo proti Španělsku (Vilém Oranžský) a vznikla republika.', 'Anglie: Tudorovci – Jindřich VIII., Alžběta I.; roku 1588 porážka španělské Armady; William Shakespeare.', 'Francie: boje katolíků s hugenoty, Jindřich IV. a edikt nantský (1598).', 'Rusko: Ivan III. setřásl roku 1480 nadvládu Zlaté hordy, Ivan IV. Hrozný se roku 1547 stal prvním carem.', 'Osmanská říše za Sulejmana I. Nádherného: Moháč (1526), obléhání Vídně (1529).'] },
    habsb: { t: 'Habsburkové na českém trůně', d: 'Rudolf II., Bílá hora, Komenský', items: HABSB,
      h: '1526 Ferdinand I. – Rudolf II. (Praha, majestát 1609) – defenestrace 1618 – Bílá hora 8. 11. 1620 – poprava 27 pánů 1621 – Obnovené zřízení zemské 1627. Komenský – učitel národů.',
      rules: ['Roku 1526 byl zvolen Ferdinand I. Habsburský. Roku 1547 potlačil první stavovské povstání, roku 1556 povolal jezuity (Klementinum).', 'Rudolf II. sídlil v Praze: umění a věda – Tycho Brahe, Johannes Kepler, malíř Arcimboldo. Rudolfův majestát (1609) – náboženská svoboda.', 'Roku 1618 vyhodili stavové místodržící Slavatu a Martinice a písaře Fabricia z okna – druhá defenestrace, stavovské povstání.', 'Stavové zvolili Fridricha Falckého – „zimního krále“.', 'Bitva na Bílé hoře 8. listopadu 1620 – porážka stavů. Roku 1621 bylo popraveno 27 vůdců povstání (i Jan Jesenius).', 'Obnovené zřízení zemské (1627): dědičný trůn pro Habsburky, jen katolická víra, němčina rovnoprávná s češtinou. Nekatolíci odešli do exilu.', 'Jan Amos Komenský – učitel národů, biskup Jednoty bratrské; Orbis pictus, Labyrint světa a ráj srdce, „škola hrou“. Zemřel v Amsterdamu.'] },
    valka: { t: 'Třicetiletá válka', d: '1618–1648, Valdštejn, vestfálský mír', items: VALKA,
      h: 'Válka 1618–1648: katolíci (Habsburkové) proti protestantům. Valdštejn († 1634 Cheb), Gustav II. Adolf († 1632). Švédové v Praze 1648. Vestfálský mír 1648.',
      rules: ['Začala stavovským povstáním v Čechách (1618) a rozšířila se po celé Evropě.', 'Bojovali katolíci (Habsburkové, Katolická liga) proti protestantům – o víru i o moc.', 'Albrecht z Valdštejna – vrchní velitel císařských vojsk, Frýdlantské vévodství, palác v Praze; zavražděn v Chebu (1634).', 'Švédský král Gustav II. Adolf padl roku 1632 u Lützenu.', 'Roku 1648 Švédové obsadili Hradčany a Malou Stranu, odvezli rudolfínské sbírky; Staré Město ubránili studenti a měšťané.', 'Vestfálský mír (1648, Münster a Osnabrück) – nezávislost Nizozemí a Švýcarska. České země zůstaly Habsburkům a katolické, zpustošené a vylidněné.'] },
    stoleti: { t: 'Kolikáté je to století?', d: 'Letopočty a století', gen: gStoleti, h: 'Století počítáme od jedničky: 1301–1400 je 14. století. Vezmi číslo před posledními dvěma číslicemi a přičti 1. Rok s 00 na konci je poslední rok století (1400 → 14. století).', rules: ['1.–100. rok = 1. století, 101.–200. = 2. století…', 'Rok 1348: 13 + 1 = 14. století. Rok 476: 4 + 1 = 5. století.', 'Pozor na roky s nulami: rok 1400 je ještě 14. století, rok 1401 už 15. století.', '15. století = roky 1401–1500.'] },
    kdy: { t: 'Kdy se to stalo?', d: 'Nejdůležitější letopočty', gen: gKdy, pool: true, h: 'Vybav si, co se dělo kolem: kdo tehdy vládl, co bylo předtím a co potom. Pomůže časová osa ve výpiscích.', rules: ['476 zánik Západořímské říše · 800 Karel Veliký císařem · 863 Konstantin a Metoděj', '935 zavraždění Václava · 973 pražské biskupství · 1085 první král', '1212 Zlatá bula sicilská · 1278 Moravské pole · 1306 konec Přemyslovců · 1310 Lucemburkové', '1348 univerzita · 1415 upálení Husa · 1419 defenestrace · 1434 Lipany', '1458 Jiří z Poděbrad · 1492 Amerika · 1517 Luther · 1526 Habsburkové', '1618 defenestrace · 1620 Bílá hora · 1648 vestfálský mír'] },
    driv: { t: 'Co bylo dřív?', d: 'Události ve správném pořadí', gen: gDriv, h: 'Zkus ke každé události přiřadit století nebo panovníka. Raný středověk → Přemyslovci → Lucemburkové → husité → Jagellonci → Habsburkové.', rules: ['Pořadí českých rodů: Přemyslovci (do 1306) → Lucemburkové (1310–1437) → Jiří z Poděbrad (1458) → Jagellonci (1471–1526) → Habsburkové (od 1526).', 'Ve světě: stěhování národů → Franská říše → křížové výpravy → stoletá válka → objevy → reformace → třicetiletá válka.'] },
    kdo: { t: 'Kdo to byl?', d: 'Osobnosti středověku a raného novověku', gen: gKdo, pool: true, h: 'Všímej si klíčových slov v popisu: století, místo, čím se proslavil. Pak vybírej mezi postavami ze stejné doby.', rules: ['Panovníci: Karel IV. (Otec vlasti), Přemysl Otakar II. (král železný a zlatý), Jiří z Poděbrad (husitský král), Vladislav II. (král Bene), Rudolf II. (Praha – umění a věda).', 'Církev a víra: Jan Hus, Martin Luther, Jan Kalvín, Ignác z Loyoly, Petr Chelčický, Jan Amos Komenský.', 'Objevitelé: Kolumbus, da Gama, Dias, Magalhães, Vespucci; dobyvatelé Cortés a Pizarro.'] },
    obr: { t: 'Poznej z obrázku', d: 'Slohy, stavby, části hradu a chrámu', gen: gObr, pool: true, img: [OPER.draw(null, true)], h: 'Románský = půlkruhový oblouk a malá okna. Gotika = lomený oblouk, vysoká okna s vitrážemi, rozeta, opěrný systém. Renesance = pravoúhlá okna se štítem, arkády, sgrafito.', rules: ['Románský sloh: půlkruhový oblouk, silné zdi, malá okna, rotundy a baziliky.', 'Gotika: lomený oblouk, žebrová klenba, opěrný pilíř a opěrný oblouk, fiály, rozeta, vitráže.', 'Renesance: arkády, okna se štítky, atika, sgrafito.', 'Hrad: věž (bergfrit), palác, hradby s cimbuřím, brána, padací most, příkop.'] }
  };
  const CHS = [
    { t: 'Úvod do středověku', d: 'Kdy byl středověk, jak žili lidé a jakou roli měla církev', topics: ['obdobi', 'spol', 'cirkev'] },
    { t: 'Raný středověk ve světě', d: 'Stěhování národů, Frankové, Byzanc, Arabové, Evropa kolem roku 1000', topics: ['steh', 'frank', 'byz', 'arab', 'evr10'] },
    { t: 'Slované a raný český stát', d: 'Sámo, Velká Morava, první Přemyslovci, románská kultura', topics: ['slov', 'samo', 'vmor', 'prem1', 'roman'] },
    { t: 'Vrcholný a pozdní středověk v Evropě', d: 'Města a hrady, křížové výpravy, Mongolové a Turci, stoletá válka', topics: ['zivot', 'kriz', 'vych', 'osman', 'zap'] },
    { t: 'Český stát ve vrcholném a pozdním středověku', d: 'Poslední Přemyslovci, Lucemburkové, husité, Jagellonci, gotika', topics: ['prem2', 'lucemb', 'husit', 'podebr', 'got'] },
    { t: 'Raný novověk', d: 'Objevy, renesance, reformace, Habsburkové, třicetiletá válka', topics: ['objev', 'human', 'refor', 'evr16', 'habsb', 'valka'] },
    { t: 'Opakování napříč dějinami', d: 'Letopočty, století, pořadí událostí, osobnosti a obrázky', topics: ['kdy', 'stoleti', 'driv', 'kdo', 'obr'] }
  ];
  /* „Kde jste?“ – slova, podle kterých poznáme téma (i z fotky) */
  const KEYS = {
    obdobi: ['středověk', 'pramen', 'heraldik', 'numismat', 'genealog', 'sfragist', 'archeolog', 'letopoč', 'dělení', 'pomocné vědy', 'kronika'],
    spol: ['feudal', 'léno', 'lenní', 'vazal', 'senior', 'stav', 'poddan', 'robot', 'desát', 'trojpol', 'úhor', 'rytíř', 'panoš', 'turnaj', 'šlecht', 'erb'],
    cirkev: ['církev', 'papež', 'klášter', 'mnich', 'benedikt', 'františk', 'dominik', 'řád', 'kacíř', 'inkvizic', 'koncil', 'biskup', 'schizma', '1054', 'pravoslav'],
    steh: ['stěhování', 'huno', 'hunov', 'attila', 'germán', 'gót', 'vandal', 'odoakar', 'romulus', '476', '375', 'katalaun'],
    frank: ['frank', 'franská', 'chlodvík', 'merovej', 'karlovc', 'karel martel', 'karel veliký', 'karla velikého', 'poitiers', 'verdun', 'cáchy', 'majordom', 'pipin'],
    byz: ['byzan', 'byzanc', 'konstantinopol', 'justinián', 'hagia', 'boží moudrosti', 'ikon', 'mozaik', 'východořím'],
    arab: ['arab', 'islám', 'mohamed', 'mekk', 'medin', 'korán', 'mešit', 'chalíf', 'hidžr', 'muslim', 'ramadán'],
    evr10: ['svatá říše', 'ota i', 'oto i', 'lech', 'uhers', 'štěpán', 'maďar', 'polsk', 'měšek', 'kyjev', 'vladimír', 'viking', 'norman', 'hastings', 'kapet'],
    slov: ['slovan', 'hradišt', 'perun', 'pohan', 'polozemnic', 'pražského typu', 'žďář', 'veles', 'mokoš', 'svarog', 'langobard', 'praslovan', 'pravlast'],
    samo: ['sámo', 'sámov', 'avař', 'avar', 'kagan', 'wogastisburg', 'fredegar', 'dagobert', 'dervan', 'sichari', 'vinid', 'durynsk'],
    vmor: ['velká morava', 'velkomorav', 'mojmír', 'rostislav', 'svatopluk', 'cyril', 'metoděj', 'konstantin', 'hlaholic', 'staroslověn', 'mikulčic', 'proglas', '863'],
    prem1: ['přemysl', 'bořivoj', 'ludmil', 'václav', 'boleslav', 'slavník', 'libice', 'vojtěch', 'břetislav', 'oldřich', 'vratislav', 'kosmas', 'stará boleslav', 'denár', 'biskupství', 'sázav'],
    roman: ['románsk', 'rotund', 'bazilik', 'juditin', 'kodex vyšehrad', 'půlkruh'],
    zivot: ['kolonizac', 'lokátor', 'měst', 'cech', 'tovaryš', 'učeň', 'mistr', 'hanza', 'hrad', 'mílové', 'várečné', 'hrdelní', 'trh', 'jarmark', 'univerzit', 'bergfrit'],
    kriz: ['křížov', 'křižá', 'jeruzalém', 'urban', 'saladin', 'templář', 'johanit', 'akkon', 'svatá země', 'lví srdce'],
    vych: ['mongol', 'tatar', 'čingis', 'zlatá horda', 'lehnic'],
    osman: ['osman', 'turk', 'turc', 'sultán', 'janičá', 'vezír', 'díván', 'sulejman', 'mehmed', 'moháč', 'kosov', 'nikopol', 'konstantinop', 'istanbul', 'lepant', 'sobiesk', 'obléhání vídně'],
    zap: ['stoletá', 'magna charta', 'kresčak', 'johanka', 'orléans', 'válka růží', 'reconquist', 'avignon', 'schizma', 'černá smrt', 'mor '],
    prem2: ['zlatá bula sicil', 'přemysl otakar', 'železný a zlatý', 'moravské pole', 'václav ii', 'václav iii', 'groš', 'kutná hora', 'anežka', 'ota branibor', 'ius regale'],
    lucemb: ['lucembur', 'karel iv', 'jan lucembursk', 'eliška', 'otec vlasti', 'karlštejn', 'karlův most', 'univerzit', 'václav iv', 'zikmund', 'nepomuck', 'dekret kutnohor', 'zlatá bula karla', 'maiestas', 'vita caroli', 'nové město'],
    husit: ['hus', 'husit', 'žižka', 'želivsk', 'defenestrac', 'kalich', 'pod obojí', 'tábor', 'vítkov', 'lipan', 'domažlic', 'prokop', 'kompaktát', 'artikul', 'kostnic', 'vozová hradba', 'sirotci'],
    podebr: ['poděbrad', 'jagellon', 'vladislav', 'jednota bratrsk', 'chelčick', 'král bene', 'ludvík', 'pohrobek', 'matyáš korvín', 'zemské zřízení'],
    got: ['gotik', 'gotick', 'lomený', 'vitráž', 'rozet', 'katedrál', 'parléř', 'arras', 'theodorik', 'dalimil', 'žebrov', 'opěrn'],
    objev: ['objev', 'zámořsk', 'kolumb', 'gama', 'dias', 'magalh', 'magellan', 'vespucci', 'amerik', 'indián', 'azték', 'inko', 'cortés', 'pizarro', 'karavel', 'mořeplav'],
    human: ['humanism', 'renesan', 'leonardo', 'michelangel', 'gutenberg', 'knihtisk', 'koperník', 'galile', 'erasmus', 'dante', 'boccaccio', 'sgrafit', 'veleslavín', 'kralick'],
    refor: ['reformac', 'luther', 'kalvín', 'kalvin', 'odpustk', 'jezuit', 'protireform', 'tridentsk', 'hugenot', 'anglikán', 'augšpur', 'bartoloměj'],
    evr16: ['španěl', 'nizozem', 'alžběta', 'armada', 'shakespeare', 'ivan', 'car ', 'sulejman', 'karel v', 'oranžsk', 'tudor'],
    habsb: ['habsbur', 'ferdinand', 'rudolf ii', 'rudolfín', 'majestát', 'bílá hora', 'bílé hoře', 'stavovsk', 'fridrich falck', 'zimní král', 'poprava', 'obnovené zřízení', 'komensk', 'jesenius', 'kepler', 'tycho'],
    valka: ['třicetilet', 'valdštejn', 'gustav', 'švéd', 'vestfál', '1648'],
    stoleti: ['století', 'stoleti'], kdy: ['letopoč', 'datum', 'data'], driv: ['pořadí', 'časová osa'], kdo: ['osobnost'], obr: ['obrázek', 'sloh']
  };

  /* ===================== titulní obrázek a časová osa ===================== */
  function hero() {
    let b = '<defs><linearGradient id="djsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9b0"/><stop offset="1" stop-color="#fdf3e4"/></linearGradient></defs><rect width="800" height="300" fill="url(#djsky)"/>';
    b += '<path d="M0 262Q200 200 420 236T800 214V300H0Z" fill="#c9b27c"/><path d="M360 250Q560 150 800 190V300H330Z" fill="#a8925c"/>';
    const st = '#e8dcc2', sl = '#7a6a55';
    b += `<rect x="560" y="120" width="150" height="90" fill="${st}" stroke="${sl}" stroke-width="3"/>${[560, 578, 596, 614, 632, 650, 668, 686].map(x => `<rect x="${x}" y="106" width="12" height="15" fill="${st}" stroke="${sl}" stroke-width="2"/>`).join('')}<path d="M590 120L630 72L670 120Z" fill="${ROOF}" stroke="#7a3e22" stroke-width="3"/>`;
    b += `<rect x="700" y="58" width="56" height="152" fill="${st}" stroke="${sl}" stroke-width="3"/>${[700, 716, 732, 748].map(x => `<rect x="${x}" y="44" width="10" height="15" fill="${st}" stroke="${sl}" stroke-width="2"/>`).join('')}<path d="M728 44V14" stroke="#5a4a3a" stroke-width="3"/><path d="M728 15L756 24L728 33Z" fill="#d1001f"/><path d="M612 210V182A13 13 0 0 1 638 182V210Z" fill="#4a3a2a"/><rect x="722" y="96" width="8" height="20" fill="#4a3a2a"/><rect x="722" y="140" width="8" height="20" fill="#4a3a2a"/>`;
    b += '<g font-family="Figtree, sans-serif" font-weight="700" fill="#7a3e22"><text x="330" y="92" font-size="30">476</text><text x="420" y="132" font-size="30">1348</text><text x="330" y="172" font-size="30">1415</text><text x="430" y="212" font-size="30">1620</text></g>';
    b += '<svg x="92" y="104" width="170" height="170" viewBox="0 0 120 120">' + mascotInner('happy') + '</svg>';
    return `<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Maskot před hradem">${b}</svg>`;
  }
  const PERIODS = [[0, 1100, 'Raný středověk', 'p1'], [1100, 1300, 'Vrcholný středověk', 'p2'], [1300, 1492, 'Pozdní středověk', 'p3'], [1492, 2000, 'Raný novověk', 'p4']];
  function timeline() {
    return `<section class="card djosa"><h3>Časová osa</h3><p class="small mut">Nejdůležitější letopočty od zániku Západořímské říše po vestfálský mír.</p>${PERIODS.map(([a, z, t, c]) => `<div class="osa ${c}"><h4>${t}</h4><ol>${DATES.filter(d => d[0] >= a && d[0] < z).map(d => `<li><b>${d[3] ? 'asi ' : ''}${d[0]}</b><span>${cap(d[1])}</span></li>`).join('')}</ol></div>`).join('')}</section>`;
  }

  return build({
    id: 'dj', A: 'dj', TOP, CHS, KEYS, whyNot, hero, elim: true, retrySame: true, sheetTop: timeline,
    /* časová osa v „Naučit se“: letopočty, které jsou v učivu tématu a zároveň mají s tématem společné slovo */
    events: id => {
      const T = TOP[id]; if (!T || !T.rules) return [];
      const tx = T.rules.join(' ') + ' ' + (T.h || ''), st = new Set(QUIZ.stems(tx + ' ' + T.t));
      return DATES.filter(d => new RegExp('(^|[^\\d])' + d[0] + '(?!\\d)').test(tx) && QUIZ.stems(d[1] + ' ' + d[2]).some(x => !/^\d/.test(x) && st.has(x)))
        .map(d => ({ y: d[0], t: d[1], lab: (d[3] ? 'asi ' : '') + d[0] }));
    },
    tabs: ['jhome', 'jtest', 'jsheet'],
    badge: () => '<span class="mbadge djb" aria-hidden="true">D</span>',
    all: () => [].concat(OBDOBI, SPOL, CIRKEV, STEH, FRANK, BYZ, ARAB, EVR10, SLOV, VMOR, PREM1, ROMAN, ZIVOT, KRIZ, VYCH, ZAP, PREM2, LUCEMB, HUSIT, PODEBR, GOT, OBJEV, HUMAN, REFOR, EVR16, HABSB, VALKA),
    gen: { gStoleti, gKdy, gDriv, gKdo, gObr },
    info: { sub: '7. ročník · středověk a raný novověk', intro: 'témat podle učebnice Dějepis 7 – středověk a raný novověk', def: 'Přemyslovci, Karel IV., husité, objevy…' },
    txt: { sign: '7. ročník', heroH: 'Dějepis', heroP: 'Středověk a raný novověk podle učebnice Dějepis 7. U každé otázky se dozvíš, proč je to tak – a u chyby i to, kdo nebo co to doopravdy bylo.', now: 'Teď ve škole: ', whereH: 'Kde teď v dějepise jste?', whereP: 'Napiš, co právě berete (třeba „Karel IV.“, „husité“, „Velká Morava“), a aplikace to nabídne k procvičení.', ph: 'např. Lucemburkové', empty: 'Napiš, co právě berete.', found: 'Berete tohle? Klepni na téma:', testAll: 'Test z dějepisu', testH: 'Test z dějepisu', sheetH: 'Výpisky z dějepisu', sheetTab: 'Výpisky', sheetP: 'Všechno učivo na jednom místě: časová osa a výpisky ke každému tématu.', how: 'Učivo', hintH: 'Nápověda', fotoBtn: 'Vyfotit stránku nebo úlohu – poznám téma' }
  });
})();
