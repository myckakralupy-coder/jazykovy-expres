/* Rodinný expres – Být v obraze: vzdělávání pro dospělé (vedle Češtiny pro dospělé).
   Moderní témata (jak zůstat v obraze, digitální svět, peníze, stát) a všeobecný přehled
   (zeměpis, dějiny, věda, kultura, rčení, zdraví, slušné chování).
   Údaje, které se mění (kdo je ve funkci, ceny, sazby, zákony), jsou ověřené k 12. 12. 2026;
   téma „Česko a svět dnes“ to má i v názvu. U každé otázky je krátké vysvětlení. Vše funguje offline. */
'use strict';
const OBRAZ = (() => {
  const { P, shuffle, bank, build } = QUIZ;
  const B = (t, task, text) => bank(t, task, text, { sh: true });
  const Q = 'Vyberte správnou odpověď.';

  /* ===================== 1. Jak zůstat v obraze ===================== */
  const ZPRAVY = B('zpravy', Q, `
Jaký je hlavní rozdíl mezi zprávou a komentářem? | Zpráva popisuje, co se stalo, komentář je názor autora/Komentář je vždy kratší než zpráva/Zpráva je jen v televizi, komentář v novinách/Komentář smí psát jen politik | Zpráva popisuje, co se stalo, komentář je názor autora | Zpráva přináší fakta a říká, odkud je autor má. Komentář, sloupek nebo glosa jsou pohled autora – užitečné čtení, ale ne fakta.
Co je ČTK? | česká tisková agentura, která dodává zprávy dalším médiím/soukromá televize/úřad, který kontroluje média/sociální síť | česká tisková agentura, která dodává zprávy dalším médiím | Česká tisková kancelář sbírá a rozesílá zprávy redakcím. Mnoho článků v různých denících vychází právě z jejích zpráv.
Která média jsou v Česku veřejnoprávní? | Česká televize a Český rozhlas/Nova a Prima/Blesk a iDNES/Seznam Zprávy a Novinky | Česká televize a Český rozhlas | Veřejnoprávní média platí lidé poplatky a zákon jim ukládá informovat vyváženě. Nova, Prima i velké zpravodajské weby jsou soukromé.
Známý vám pošle šokující zprávu bez uvedení zdroje. Co uděláte nejdřív? | Zkusím ji najít u seriózního média nebo v původním zdroji/Hned ji pošlu dál, ať to lidi vědí/Věřím jí, když ji sdílelo hodně lidí/Zeptám se v diskusi, jestli je to pravda | Zkusím ji najít u seriózního média nebo v původním zdroji | Počet sdílení nic nedokazuje. Když o něčem závažném nepíše žádné seriózní médium, je to varovný signál.
Proč je dobré u zprávy zkontrolovat datum? | Staré zprávy se často znovu šíří, jako by byly nové/Starší zprávy jsou vždy nepravdivé/Kvůli autorským právům/Datum ukazuje, kolik lidí článek četlo | Staré zprávy se často znovu šíří, jako by byly nové | Fotky z dávných povodní nebo staré výroky politiků se rády vracejí v nové souvislosti. Vždy se podívejte, kdy se to stalo.
Co znamená „clickbait“? | titulek, který láká ke kliknutí a často přehání/placená reklama v televizi/tlačítko pro sdílení/zpráva z tiskové agentury | titulek, který láká ke kliknutí a často přehání | „Nebudete věřit, co se stalo…“ – takové titulky chtějí hlavně kliknutí. Obsah bývá mnohem méně dramatický.
Kde ověříte, jestli politik ve svém výroku mluvil pravdu? | na Demagog.cz/v diskusi pod článkem/na profilu toho politika/v řetězovém e-mailu | na Demagog.cz | Demagog.cz ověřuje výroky politiků a uvádí zdroje. Diskuse ani profil samotného politika nezávislé ověření nejsou.
Co znamená „zdroj“ informace? | odkud ji autor má – dokument, svědek, statistika, úřad/web, na kterém článek vyšel/počet lidí, kteří článek četli/název rubriky | odkud ji autor má – dokument, svědek, statistika, úřad | Dobrý článek říká, odkud to ví: „podle ČSÚ“, „uvedla mluvčí policie“, „ukázal dokument, který má redakce k dispozici“.
Co je „bublina“ na sociálních sítích? | když vám síť ukazuje hlavně to, s čím souhlasíte/chyba v aplikaci/soukromá skupina přátel/reklama, která nejde zavřít | když vám síť ukazuje hlavně to, s čím souhlasíte | Sítě nabízejí to, na co klikáte. Snadno pak vypadá, že si „všichni“ myslí totéž co vy. Pomáhá číst i zdroje mimo bublinu.
Jak nejlépe zjistit, jestli fotka ze sítí není stará nebo z jiného místa? | vyhledat ji podle obrázku (třeba Google Lens)/podle počtu lajků/podle toho, kdo ji sdílel/fotku si zvětšit | vyhledat ji podle obrázku (třeba Google Lens) | Vyhledávání podle obrázku ukáže, kde a kdy se fotka objevila poprvé. Často se tak ukáže, že je z úplně jiné události.
Co je „editorial“ nebo „sloupek“? | názorový text redakce nebo autora/zpráva z tiskové agentury/oprava chyby v článku/reklama | názorový text redakce nebo autora | Editorial, sloupek, komentář a glosa jsou názorové žánry. Bývají označené – podle toho poznáte, že nejde o zpravodajství.
Článek uvádí „podle zdroje blízkého vládě“. Co to znamená? | Novinář zdroj zná, ale nechce ho jmenovat/Je to oficiální vyjádření vlády/Je to určitě vymyšlené/Je to tisková zpráva | Novinář zdroj zná, ale nechce ho jmenovat | Anonymní zdroje jsou v novinařině běžné. Je ale dobré brát je opatrněji a sledovat, jestli to potvrdí i další média.`);

  const DEZINFO = B('dezinfo', Q, `
Jaký je rozdíl mezi dezinformací a misinformací? | Dezinformace se šíří úmyslně, misinformace omylem/Není mezi nimi žádný rozdíl/Misinformace je vždy pravdivá/Dezinformace je jen v televizi | Dezinformace se šíří úmyslně, misinformace omylem | Kdo vědomě lže, šíří dezinformaci. Kdo omylem přepošle nepravdu, šíří misinformaci – i ta ale škodí.
Co je hoax? | poplašná nepravdivá zpráva, která se šíří dál/vtipná reklama/počítačový virus/zpravodajský pořad | poplašná nepravdivá zpráva, která se šíří dál | Typický hoax straší (jedy v potravinách, nové zákazy) a vyzývá: „Pošlete to všem známým.“
Zpráva končí větou „Sdílejte, než to smažou!“ Co to nejspíš znamená? | Je to varovný signál manipulace/Je to zaručeně pravda/Je to oficiální varování státu/Ze zákona ji musím sdílet | Je to varovný signál manipulace | Tlak na rychlé sdílení a tvrzení, že „to někdo tají“, jsou klasické triky. Seriózní zprávy nikdo nemaže.
Co je deepfake? | falešné video, fotka nebo hlas vytvořené umělou inteligencí/rychlé připojení k internetu/hluboký rozbor zprávy/podvodná SMS | falešné video, fotka nebo hlas vytvořené umělou inteligencí | AI dnes umí přesvědčivě napodobit obličej i hlas. Ani video se známou osobou samo o sobě nedokazuje, že to opravdu řekla.
Na videu známý moderátor doporučuje „zaručenou investici“. Co je nejpravděpodobnější? | Je to podvod s falešným videem/Moderátor si přivydělává/Je to investice schválená ČNB/Je to bezpečné, když je to na YouTube | Je to podvod s falešným videem | Podvodníci zneužívají tváře známých lidí, politiků i moderátorů. Seriózní investice se přes reklamy se slavnými tvářemi nenabízejí.
Co je „laterální čtení“? | ověřit zdroj tak, že zjistím, co o něm píší jinde/číst článek odspodu/číst jen titulky/číst rychle ve dvou oknech | ověřit zdroj tak, že zjistím, co o něm píší jinde | Ověřovatelé nezkoumají jen samotný web. Hned otevřou další záložky a hledají, kdo za zdrojem stojí a co o tématu píší jiní.
Co je satira? | vtipný smyšlený text, který zesměšňuje skutečnost/oficiální zpráva vlády/druh dezinformace, kterou šíří stát/opravený článek | vtipný smyšlený text, který zesměšňuje skutečnost | Satirické weby píší vymyšlené zprávy pro pobavení. Problém nastane, když je někdo přepošle jako pravdu.
Co jsou „boti“ na sociálních sítích? | automatické účty, které hromadně sdílejí a lajkují/zaměstnanci sociální sítě/zablokované účty/účty slavných lidí | automatické účty, které hromadně sdílejí a lajkují | Boti a organizovaní „trollové“ vytvářejí dojem, že nějaký názor má obrovskou podporu. Velký počet reakcí nic nedokazuje.
Proč dezinformace často vyvolávají strach nebo vztek? | Silná emoce oslabuje kritické myšlení a láká ke sdílení/Protože jsou pravdivé/Protože to vyžaduje zákon/Kvůli lepšímu zobrazení na mobilu | Silná emoce oslabuje kritické myšlení a láká ke sdílení | Rozrušený člověk méně přemýšlí a víc sdílí. Když vás zpráva rozzlobí, je to dobrý důvod zpomalit.
Co dnes AI dokáže napodobit už z krátké nahrávky? | hlas blízkého člověka/otisky prstů/podpis na úřadě/plastový občanský průkaz | hlas blízkého člověka | Podvodníci tak volají „jménem“ dětí či vnoučat. Pomáhá domluvit si v rodině heslo pro ověření a zavolat zpátky na známé číslo.
Co pomáhá proti řetězovým zprávám v rodinné skupině? | v klidu napsat, kde je to vyvrácené, a poslat odkaz/vyhodit dotyčného ze skupiny/poslat zprávu dál, ať je klid/nic, nedá se to ověřit | v klidu napsat, kde je to vyvrácené, a poslat odkaz | Přátelské „podívej, tady to vyvrátili“ s odkazem funguje lépe než výsměch. Hoaxy rozebírají třeba Manipulátoři.cz.
Co znamená „vytrhnout z kontextu“? | použít jen část výroku nebo údajů, aby vyzněly jinak/přeložit text do cizího jazyka/zkrátit dlouhý článek/opravit chybu | použít jen část výroku nebo údajů, aby vyzněly jinak | I pravdivá věta nebo číslo může klamat, když chybí, co bylo kolem. Ptejte se: co v tom chybí?`);

  const CISLA = B('cisla', Q, `
Úroková sazba vzrostla ze 4 % na 5 %. O kolik? | o 1 procentní bod, tedy o 25 %/o 1 %/o 5 procentních bodů/o 20 % | o 1 procentní bod, tedy o 25 % | Rozdíl dvou procent se udává v procentních bodech. Ze 4 na 5 je to +1 bod, ale v poměru o čtvrtinu, tedy o 25 %.
Inflace klesla z 5 % na 2 %. Co to znamená pro ceny? | Ceny dál rostou, jen pomaleji/Ceny začaly klesat/Ceny jsou o 3 % nižší/Ceny se vrátily na loňskou úroveň | Ceny dál rostou, jen pomaleji | Inflace říká, o kolik jsou ceny vyšší než před rokem. Nižší inflace = pomalejší zdražování. Ceny by klesaly jen při deflaci.
Co je medián mzdy? | mzda, kterou polovina lidí převyšuje a polovina nedosahuje/průměr všech mezd/nejčastější mzda/minimální mzda | mzda, kterou polovina lidí převyšuje a polovina nedosahuje | Medián je prostřední hodnota. Průměrnou mzdu zvedají vysoké platy, a tak má většina lidí méně, než je průměr.
Kolik je jedna miliarda? | tisíc milionů/milion milionů/sto milionů/sto tisíc | tisíc milionů | Miliarda = 1 000 000 000. Anglické „billion“ je naše miliarda, ne bilion – na tom se často chybuje v překladech.
Jak se řekne anglické „billion“ česky? | miliarda/bilion/milion/trilion | miliarda | Billion je miliarda (10⁹). Náš bilion (10¹²) se anglicky řekne trillion.
Bunda stála 2 000 Kč. Nejdřív sleva 20 %, pak ještě 10 % z nové ceny. Kolik stojí? | 1 440 Kč/1 400 Kč/1 600 Kč/1 500 Kč | 1 440 Kč | 2 000 Kč – 20 % = 1 600 Kč. Z toho 10 % je 160 Kč, zbývá 1 440 Kč. Celkem je to sleva 28 %, ne 30 %.
Ve městech s více čápy se rodí víc dětí. Co z toho plyne? | Nic – souvislost ještě neznamená příčinu/Čápi opravdu nosí děti/Děti přitahují čápy/Je to vědecký důkaz | Nic – souvislost ještě neznamená příčinu | Obojí může souviset s něčím třetím (venkov, velikost obce). Korelace sama nedokazuje, že jedno způsobuje druhé.
Strana A má v průzkumu 21 %, strana B 20 %. Co se dá říct? | Jsou prakticky vyrovnané, rozdíl je v rámci chyby/A určitě vyhraje/B určitě prohraje/Průzkum je zfalšovaný | Jsou prakticky vyrovnané, rozdíl je v rámci chyby | Běžný průzkum mezi tisícovkou lidí má chybu kolem ±3 procentních bodů. Rozdíl jednoho bodu nic nerozhoduje.
Graf ukazuje prudký růst, ale svislá osa nezačíná nulou. Na co si dát pozor? | Malá změna může vypadat jako obrovská/Graf je určitě správně/Osa musí začínat stovkou/Na ose nezáleží | Malá změna může vypadat jako obrovská | Uříznutá osa zvětšuje rozdíly. Dívejte se na čísla na ose, ne jen na výšku sloupců.
„Riziko nemoci se zdvojnásobí“ – z 1 člověka na 10 000 na 2. Je to velké riziko? | Pořád je malé – z 0,01 % na 0,02 %/Ano, týká se poloviny lidí/Ano, je to 200 %/Týká se každého druhého | Pořád je malé – z 0,01 % na 0,02 % | Relativní změna („dvakrát víc“) zní děsivě, absolutní čísla ukážou skutečnost. Ptejte se: z kolika na kolik?
Kdo v Česku oficiálně měří inflaci? | Český statistický úřad/Česká národní banka/Ministerstvo financí/Česká obchodní inspekce | Český statistický úřad | Inflaci počítá ČSÚ ze spotřebního koše. Česká národní banka ji pak úrokovými sazbami ovlivňuje – jejím cílem jsou 2 %.
Spoříte za 2 % ročně a inflace je 4 %. Co se děje s vašimi penězi? | Reálně ztrácejí hodnotu/Rostou o 6 %/Reálně rostou o 2 %/Nic se neděje | Reálně ztrácejí hodnotu | Ceny rostou rychleji než úspory. Reálný úrok je zhruba úrok minus inflace: 2 – 4 = –2 %.`);

  /* ===================== AKTUÁLNÍ ÚDAJE – ověřuje a doplňuje je měsíční aktualizace =====================
     overeno = kdy byly naposledy ručně ověřené (formát RRRR-MM-DD). Otázky „kdo je ve funkci“ se navíc samy
     aktualizují ze serveru (funkce expres-obraz, data z Wikidat) – ale jen když se někdo ujal funkce PO datu
     overeno. Jinak platí ručně ověřené odpovědi v otázkách DNES. Kurz eura a dolaru jde ze serveru vždy. */
  const AKT = {
    overeno: '2026-12-27',
    vlada: 'ANO, SPD a Motoristé sobě',
    svet: { us: 'Donald Trump' },
    novinky: ['Od 1. ledna 2027: minimální mzda 24 900 Kč, průměrný starobní důchod vyšší o 304 Kč, rodičovský příspěvek 400 000 Kč na děti narozené od ledna.', 'Vrací se EET (v lednu běží pilotní provoz bez pokut), sleva na studenta i školkovné a e-shopy musí mít tlačítko pro odstoupení od smlouvy.', 'Roční dálniční známka stojí dál 2 570 Kč, jednodenní nově platí celých 24 hodin.', 'OSN od 1. ledna 2027 prozatímně vede Catherine Pollardová z Guyany – jako první žena v historii.']
  };
  /* Česko a svět dnes – ověřeno k datu AKT.overeno (ČTK, ČT24, MPSV, ŘSD, ECB, NATO, Vatican News) */
  const DNES = B('dnes', Q, `
Kdo je prezidentem České republiky? | Petr Pavel/Miloš Zeman/Andrej Babiš/Miloš Vystrčil | Petr Pavel | Petr Pavel je prezidentem od března 2023. Prezidenta volí občané přímo na 5 let.
Kdo je předsedou vlády ČR? | Andrej Babiš/Petr Fiala/Tomio Okamura/Karel Havlíček | Andrej Babiš | Prezident ho jmenoval premiérem 9. prosince 2025 – potřetí v jeho kariéře. Před ním byl premiérem Petr Fiala.
Které strany a hnutí tvoří vládu (prosinec 2026)? | ANO, SPD a Motoristé sobě/ODS, KDU-ČSL a TOP 09/ANO a ČSSD/STAN a Piráti | ANO, SPD a Motoristé sobě | Po volbách v říjnu 2025 vznikla koalice ANO, SPD a Motoristů sobě. Nejvíc ministrů má ANO.
Kdo je předsedou Poslanecké sněmovny? | Tomio Okamura/Markéta Pekarová Adamová/Miloš Vystrčil/Radek Vondráček | Tomio Okamura | Tomio Okamura (SPD) byl zvolen v listopadu 2025. V minulém volebním období Sněmovnu vedla Markéta Pekarová Adamová.
Kdo je předsedou Senátu? | Miloš Vystrčil/Tomio Okamura/Jiří Drahoš/Jan Grolich | Miloš Vystrčil | Miloš Vystrčil (ODS) vede Senát od roku 2020, v listopadu 2026 byl zvolen popáté. Jiří Drahoš a Jan Grolich jsou místopředsedové.
Jaká je minimální mzda od 1. ledna 2027? | 24 900 Kč/22 400 Kč/20 800 Kč/30 000 Kč | 24 900 Kč | Je o 2 500 Kč vyšší než v roce 2026, kdy činila 22 400 Kč. Hodinová minimální mzda je 148,30 Kč.
Co se vrací od 1. ledna 2027? | elektronická evidence tržeb (EET 2.0)/papírové dálniční známky/povinná vojenská služba/koruna na Slovensku | elektronická evidence tržeb (EET 2.0) | Nová EET se týká plateb při osobním kontaktu se zákazníkem – v hotovosti, kartou i QR kódem; v lednu běží pilotní provoz bez pokut. Tisknout účtenku obchodník nemusí, zákazník si ji ale může vyžádat.
Kolik stojí roční dálniční známka v roce 2027? | 2 570 Kč/1 500 Kč/3 200 Kč/pro osobní auta je zdarma | 2 570 Kč | Cena se nemění, protože stát zrušil automatické zdražování známek. Jednodenní známka nově platí 24 hodin od začátku platnosti a elektromobily mají dálnice dál zdarma.
Kdo je německým kancléřem? | Friedrich Merz/Olaf Scholz/Angela Merkelová/Frank-Walter Steinmeier | Friedrich Merz | Merz vede německou vládu od května 2025. Olaf Scholz byl jeho předchůdce, Frank-Walter Steinmeier je německý prezident.
Kdo je britským premiérem? | Andy Burnham/Keir Starmer/Rishi Sunak/Boris Johnson | Andy Burnham | Bývalý starosta Manchesteru Andy Burnham vystřídal 20. července 2026 Keira Starmera v čele labouristů i vlády.
Jak se jmenuje současný papež? | Lev XIV./František/Benedikt XVI./Jan Pavel II. | Lev XIV. | Američan Robert Francis Prevost byl zvolen v květnu 2025 a přijal jméno Lev XIV. Jeho předchůdcem byl papež František.
Kdo je předsedkyní Evropské komise? | Ursula von der Leyenová/Christine Lagardeová/Kaja Kallasová/Roberta Metsolová | Ursula von der Leyenová | Von der Leyenová vede Komisi od roku 2019, druhé období začala v prosinci 2024. Lagardeová řídí Evropskou centrální banku do února 2027, Metsolová byla v roce 2024 znovu zvolena předsedkyní Evropského parlamentu.
Kdo je generálním tajemníkem NATO? | Mark Rutte/Jens Stoltenberg/António Guterres/Ursula von der Leyenová | Mark Rutte | Bývalý nizozemský premiér Mark Rutte vede NATO od října 2024 po Jensi Stoltenbergovi. António Guterres stál v letech 2017–2026 v čele OSN.
Kolik států má NATO? | 32/27/30/50 | 32 | Posledními novými členy byly Finsko (2023) a Švédsko (2024). Česko je v NATO od roku 1999.
Kolik zemí platí eurem? | 21/27/19/15 | 21 | Od 1. ledna 2026 platí eurem i Bulharsko jako 21. země eurozóny. Česko má dál korunu.
Kdo je guvernérem České národní banky? | Aleš Michl/Jiří Rusnok/Alena Schillerová/Zdeněk Tůma | Aleš Michl | Aleš Michl vede ČNB od července 2022. Banka určuje úrokové sazby a hlídá inflaci – jejím cílem jsou 2 %. Alena Schillerová je ministryně financí.
Jak rozhodla Česká národní banka 17. prosince 2026 o hlavní úrokové sazbě? | ponechala ji na 4 %/zvýšila ji na 4,25 %/snížila ji na 3,75 %/snížila ji na 3,5 % | ponechala ji na 4 % | Bankovní rada sazbu zvýšila v červnu a v listopadu 2026, vždy o čtvrt procentního bodu, v prosinci ji jednomyslně nechala beze změny. Podle sazeb ČNB se řídí úroky hypoték i spořicích účtů.
Kdo prozatímně vede OSN od 1. ledna 2027? | Catherine Pollardová/António Guterres/Pan Ki-mun/Mark Rutte | Catherine Pollardová | Rada bezpečnosti se nedokázala shodnout na nástupci Antónia Guterrese, a tak Valné shromáždění jmenovalo guyanskou diplomatku prozatímní generální tajemnicí do 28. února 2027. Je první ženou v čele OSN.
O kolik se od ledna 2027 zvyšuje průměrný starobní důchod? | asi o 304 Kč/asi o 1 000 Kč/asi o 750 Kč/asi o 50 Kč | asi o 304 Kč | Základní výměra roste o 270 Kč na 5 170 Kč a procentní výměra o 0,2 %. Průměrný starobní důchod je od ledna zhruba 22 196 Kč.
Kolik činí rodičovský příspěvek na dítě narozené od 1. ledna 2027? | 400 000 Kč/350 000 Kč/300 000 Kč/500 000 Kč | 400 000 Kč | Celková částka se zvyšuje z 350 000 Kč, u vícerčat z 700 000 na 800 000 Kč. Stejně se počítá i u dětí převzatých do trvalé péče od 1. ledna 2027.
Kolik si od roku 2027 může ročně odečíst od daně pracující student do 26 let? | 4 020 Kč/24 900 Kč/30 840 Kč/48 000 Kč | 4 020 Kč | Vrací se sleva na studenta, 335 Kč za každý měsíc studia; u zaměstnavatele stačí doložit potvrzení o studiu. Vrací se i školkovné – za rok 2027 až 24 900 Kč na dítě.`);

  /* ===================== 2. Digitální svět ===================== */
  const AI = B('ai', Q, `
Co je „halucinace“ umělé inteligence? | když AI sebejistě tvrdí něco nepravdivého/když se AI zasekne/když AI kreslí obrázky/porucha obrazovky | když AI sebejistě tvrdí něco nepravdivého | Jazykové modely skládají pravděpodobný text, ne ověřená fakta. Umějí si vymyslet citát, zákon i zdroj – a znít přesvědčivě.
Co z toho NENÍ chatbot s umělou inteligencí? | Excel/ChatGPT/Claude/Gemini | Excel | ChatGPT (OpenAI), Claude (Anthropic) a Gemini (Google) jsou AI asistenti. Excel je tabulkový program, i když do něj AI funkce postupně přibývají.
Co byste do chatu s AI rozhodně neměli psát? | heslo k internetovému bankovnictví/prosbu o recept na bábovku/žádost o shrnutí článku/otázku na význam slova | heslo k internetovému bankovnictví | Hesla, PIN, čísla karet ani rodná čísla do AI nepatří. Konverzace se ukládají a nemáte nad nimi plnou kontrolu.
AI vám poradí dávkování léku. Co uděláte? | Ověřím to v příbalovém letáku nebo u lékaře či lékárníka/Řídím se tím bez ověření/Pro jistotu dávku zvýším/Zeptám se jiné AI a hotovo | Ověřím to v příbalovém letáku nebo u lékaře či lékárníka | U zdraví, peněz a práva berte AI jako pomocníka, ne jako autoritu. Rozhoduje lékař, příbalový leták a odborník.
Co je „prompt“? | zadání nebo otázka, kterou AI napíšete/rychlé připojení k internetu/typ počítačového viru/tlačítko pro restart | zadání nebo otázka, kterou AI napíšete | Čím přesněji popíšete, co chcete (pro koho, jak dlouhé, v jakém tónu), tím lepší výsledek dostanete. Můžete se i doptávat.
Které tvrzení o AI je pravdivé? | AI umí vytvořit realistickou fotku něčeho, co se nestalo/AI vždy cituje skutečné zdroje/AI zná všechny dnešní zprávy/AI se v počtech nikdy nemýlí | AI umí vytvořit realistickou fotku něčeho, co se nestalo | Generované obrázky jsou dnes k nerozeznání od skutečných fotek. U šokujících snímků proto hledejte, odkud pocházejí.
K čemu se AI asistent hodí dobře? | ke shrnutí dlouhého textu nebo k návrhu e-mailu/k rozhodnutí o operaci/k podpisu smlouvy za vás/k uložení hesel | ke shrnutí dlouhého textu nebo k návrhu e-mailu | Shrnutí, překlad, nápady, vysvětlení nebo oprava textu jsou silné stránky AI. Výsledek si ale vždy přečtěte a zkontrolujte.
Jak se jmenuje evropský zákon o umělé inteligenci? | AI Act/GDPR/Schengenská dohoda/Lisabonská smlouva | AI Act | EU ho přijala v roce 2024. Zakazuje třeba „sociální bodování“ lidí a ukládá označovat deepfaky. GDPR chrání osobní údaje.
Známý vám pošle hlasovou zprávu, zní trochu divně a chce rychle půjčit peníze. Co uděláte? | Zavolám mu zpátky na známé číslo a ověřím to/Pošlu peníze, hlas je přece jeho/Pošlu aspoň polovinu/Pošlu mu kód z SMS | Zavolám mu zpátky na známé číslo a ověřím to | AI umí napodobit hlas z krátké nahrávky. Ověření jinou cestou je nejjednodušší ochrana.
Na čem jsou postavení chatboti jako ChatGPT nebo Claude? | na velkých jazykových modelech/na blockchainu/na virtuální realitě/na GPS | na velkých jazykových modelech | Velký jazykový model (anglicky LLM) se učil na obrovském množství textů a předpovídá, jak má odpověď pokračovat.
Proč může AI chybovat u otázek na aktuální dění? | Učila se na textech do určitého data a novinky znát nemusí/Protože je líná/Protože to zakazuje zákon/Nemůže, o aktuálním dění ví vždy všechno | Učila se na textech do určitého data a novinky znát nemusí | Pokud AI zrovna nevyhledává na internetu, zná svět jen do data, kdy se učila. U novinek je lepší ověřit zprávy.
Dítě chce, aby AI napsala celý domácí úkol. Co je rozumné? | použít AI na vysvětlení a úkol napsat samo/nechat AI napsat všechno/zakázat počítač úplně/opsat úkol od spolužáka | použít AI na vysvětlení a úkol napsat samo | AI je skvělý doučovatel – vysvětlí látku jinak nebo vyzkouší z učiva. Když ale píše za vás, nic se nenaučíte.`);

  const PODVODY = B('podvody', Q, `
Volá „bezpečnostní oddělení vaší banky“: na účet útočí hacker a peníze je potřeba převést na „bezpečný účet“. Co uděláte? | Zavěsím a zavolám bance sám na číslo z karty nebo z webu/Peníze převedu, jde přece o bezpečnost/Řeknu jim PIN, ať to zablokují/Nadiktuji kód z SMS | Zavěsím a zavolám bance sám na číslo z karty nebo z webu | Žádný „bezpečný účet“ neexistuje. Podvodníci umějí zfalšovat i číslo, ze kterého volají. Banka po vás převod peněz nikdy chtít nebude.
Přijde SMS: „Váš balík čeká, doplaťte 35 Kč na odkazu.“ Co to nejspíš je? | phishing – podvodná zpráva/běžná zpráva od dopravce/zpráva z úřadu/reklama | phishing – podvodná zpráva | Malá částka má uspat ostražitost. Na falešném webu pak zadáte údaje z karty. Stav zásilky si ověřte přímo v aplikaci dopravce.
Komu můžete říct potvrzovací kód z SMS od banky? | nikomu/pracovníkovi banky do telefonu/policistovi/kurýrovi | nikomu | Kód potvrzuje vaši platbu nebo přihlášení. Kdo ho chce, chce vaše peníze – i když se představí jako banka nebo policie.
Co je ověření ve dvou krocích? | k heslu ještě potvrzení v mobilu nebo kód/dvě různá hesla/přihlášení dvakrát za sebou/záloha dat | k heslu ještě potvrzení v mobilu nebo kód | I když podvodník zjistí heslo, bez vašeho telefonu se nepřihlásí. Zapněte ho hlavně u e-mailu – přes něj se dá obnovit vše ostatní.
Které heslo je nejbezpečnější? | Modry-slon-jedl-3-hrusky/Heslo123/vaše datum narození/jméno vašeho psa | Modry-slon-jedl-3-hrusky | Délka je důležitější než složitost. Věta z několika slov se dobře pamatuje a těžko hádá. Pro každou službu mějte jiné heslo.
Na bazaru se ozve kupec, pošle odkaz „pro přijetí platby“ a chce údaje z karty. Co to je? | podvod – k přijetí peněz stačí číslo účtu/běžný postup bazaru/pojištění zásilky/ověření kupujícího | podvod – k přijetí peněz stačí číslo účtu | Abyste peníze dostali, nikdy nezadáváte číslo karty, platnost ani kód z jejího rubu. Falešná „platební brána“ peníze naopak strhne.
Volá „vnuk“: měl nehodu a hned potřebuje peníze, pošle pro ně kamaráda. Co uděláte? | Zavolám vnukovi nebo rodině na známé číslo/Peníze připravím/Pošlu je na účet, který mi nadiktuje/Nikomu nic neřeknu, aby se nezlobil | Zavolám vnukovi nebo rodině na známé číslo | Takzvaný „vnuk trik“ míří hlavně na seniory. Pomáhá rodinné heslo a pravidlo: o penězích po telefonu nikdy nerozhoduji hned.
Co udělat jako první, když jste na podvodném webu zadali údaje z karty? | hned zavolat bance a kartu zablokovat/počkat, jestli se něco stane/smazat historii prohlížeče/napsat podvodníkům | hned zavolat bance a kartu zablokovat | Čím dřív banka zasáhne, tím větší šance platby zastavit. Pak podvod nahlaste policii na čísle 158.
Proč instalovat aktualizace telefonu a počítače? | opravují bezpečnostní díry/zrychlí internet/jsou povinné ze zákona/prodlouží výdrž baterie | opravují bezpečnostní díry | Útočníci zneužívají známé chyby v systémech a aplikacích. Aktualizace je zalepí.
Podle čeho poznáte podvodný e-mail? | naléhavost, výhrůžky, divná adresa odesílatele, odkaz na přihlášení/nemá obrázky/přišel ráno/je česky | naléhavost, výhrůžky, divná adresa odesílatele, odkaz na přihlášení | „Do 24 hodin vám zablokujeme účet“ je klasika. Na odkazy neklikejte – do služby se raději přihlaste sami.
Co je „ransomware“? | škodlivý program, který zašifruje data a chce výkupné/antivirový program/bezpečné heslo/aplikace na zálohování | škodlivý program, který zašifruje data a chce výkupné | Proti ransomwaru pomáhají zálohy (třeba na disk, který není stále připojený) a opatrnost u příloh e-mailů.
Reklama slibuje „garantovaný výnos 20 % měsíčně bez rizika“. Co to je? | skoro jistě podvod/skvělá příležitost/státem garantované spoření/běžný úrok v bance | skoro jistě podvod | Vysoký výnos bez rizika neexistuje. Investiční podvody často používají falešná videa se slavnými lidmi a tlačí na rychlé rozhodnutí.
Kam nahlásit podvod, při kterém jste přišli o peníze? | na policii (158) a do banky/na obecní úřad/do pojišťovny/nikam, peníze jsou pryč | na policii (158) a do banky | Banka může zablokovat a někdy i vrátit platby, policie podvod vyšetřuje. Čím dřív, tím líp.
Co je dobré mít domluvené v rodině proti telefonickým podvodům? | heslo, kterým se ověříme, když někdo volá o peníze/společné heslo k bance/jedno sdílené e-mailové heslo/nic, stačí opatrnost | heslo, kterým se ověříme, když někdo volá o peníze | Podvodník může znít jako váš blízký (i díky AI). Otázka na domluvené heslo ho rychle prozradí.
Přijde e-mail od „daňové správy“: čeká vás vrácení přeplatku daně, stačí kliknout, zaplatit malý poplatek za ověření a zadat údaje z karty. Co to je? | podvod – finanční správa odkazy na vrácení daně neposílá/oficiální výzva finančního úřadu/běžný postup při vrácení daně/nabídka banky | podvod – finanční správa odkazy na vrácení daně neposílá | Finanční správa neposílá e-mailem ani SMS odkazy k vrácení přeplatků a údaje z karet nikdy nechce; její adresy končí na @fs.gov.cz. Na odkaz neklikejte a v případě pochybností zavolejte na svůj finanční úřad.`);

  const STAT = B('stat', Q, `
Co je bankovní identita? | přihlášení ke službám státu stejně jako do banky/nový typ bankovního účtu/karta pro platby na úřadě/heslo k datové schránce | přihlášení ke službám státu stejně jako do banky | Banka už vaši totožnost ověřila, a tak vás může „představit“ úřadům. Přihlásíte se tak třeba do Portálu občana nebo k daním.
Co je datová schránka? | elektronická doporučená pošta s úřady/e-mail od banky/úložiště fotek/aplikace na jízdenky | elektronická doporučená pošta s úřady | Zprávy z datovky mají stejnou váhu jako doporučený dopis do vlastních rukou. Pro občany je zdarma a dobrovolná.
Kdy je zpráva v datové schránce doručena, když se do ní nepřihlásíte? | 10. den po dodání/nikdy/po 30 dnech/až ji otevřete | 10. den po dodání | Takzvaná fikce doručení: i nepřečtená zpráva pak platí za doručenou. Kdo si datovku zřídí, měl by do ní nahlížet nebo si zapnout upozornění.
Co jsou eDoklady? | občanský průkaz v mobilní aplikaci/elektronické bankovnictví/aplikace na eRecepty/sken pasu v e-mailu | občanský průkaz v mobilní aplikaci | Aplikací eDoklady se prokážete na úřadech, poště, v bance, u pojišťovny i u voleb. Platí v Česku, ne v zahraničí.
Potřebujete s eDoklady v mobilu ještě plastovou občanku? | ano, eDoklady jsou zatím jen alternativa/ne, plastová občanka už neplatí/ne, stačí řidičák/jen v zahraničí | ano, eDoklady jsou zatím jen alternativa | Plastový průkaz zůstává platný a povinný. Občanka v mobilu ho jen v mnoha situacích nahradí.
Do kdy se podává daňové přiznání elektronicky? | do 1. května – o měsíc později než na papíře/do 1. dubna/do konce roku/do 31. ledna | do 1. května – o měsíc později než na papíře | Na papíře do 1. dubna, elektronicky (přes datovku nebo portál Moje daně) do 1. května. Když lhůta připadne na víkend či svátek, posouvá se na nejbližší pracovní den.
Jak dostanete eRecept? | jako kód v SMS, e-mailu nebo aplikaci/jen jako papír s razítkem/poštou domů/vždy do datové schránky | jako kód v SMS, e-mailu nebo aplikaci | Lékárník podle kódu (nebo podle občanky) vydá lék. Své recepty si můžete prohlédnout i v aplikaci.
Co je eNeschopenka? | pracovní neschopnost, kterou lékař pošle elektronicky/aplikace na hlídání dětí/elektronická výplatní páska/žádost o dovolenou | pracovní neschopnost, kterou lékař pošle elektronicky | Lékař ji pošle správě sociálního zabezpečení a ta informuje zaměstnavatele. Papír už nikam nenosíte.
Kde najdete přehled služeb státu na internetu? | na Portálu občana (portal.gov.cz)/na Facebooku ministerstva/na webu obchodní inspekce/na stránkách banky | na Portálu občana (portal.gov.cz) | Portál občana je rozcestník: výpisy z rejstříků, přehled vašich dokladů, žádosti nebo připojení datové schránky.
Musí mít podnikatel (OSVČ) datovou schránku? | ano, od roku 2023 ji má zřízenou automaticky/ne, je jen pro úřady/jen ten, kdo má zaměstnance/jen v Praze | ano, od roku 2023 ji má zřízenou automaticky | Podnikatelé a firmy mají datovku povinně. Pro běžné občany je dobrovolná.
Jak dlouho platí občanský průkaz dospělého? | 10 let/5 let/doživotně/15 let | 10 let | Občanku musí mít každý občan s trvalým pobytem v Česku od 15 let. Průkaz vydaný dospělému platí 10 let.`);

  const SLOVA = B('slova', Q, `
Co znamená „algoritmus“ na sociálních sítích? | postup, podle kterého síť vybírá, co vám ukáže/tajné heslo/druh reklamy/šifrovaná zpráva | postup, podle kterého síť vybírá, co vám ukáže | Algoritmus sleduje, na co klikáte a jak dlouho se díváte, a podle toho skládá váš „feed“.
Co je „cloud“? | ukládání dat na serverech přes internet/druh počítačového viru/bezdrátová myš/disk v šuplíku | ukládání dat na serverech přes internet | Fotky v cloudu nejsou jen ve vašem telefonu, ale i na serverech firmy. Když telefon ztratíte, fotky zůstanou.
Kdo je „influencer“? | člověk, který svým obsahem na sítích ovlivňuje sledující/policista na internetu/programátor/novinář veřejnoprávní televize | člověk, který svým obsahem na sítích ovlivňuje sledující | Influenceři často spolupracují s firmami. Placená spolupráce má být označená, třeba slovem „reklama“ nebo „spolupráce“.
Co je „podcast“? | pořad na pokračování, který si pustíte, kdy chcete/druh tabletu/televizní reklama/hudební styl | pořad na pokračování, který si pustíte, kdy chcete | Podcasty se poslouchají (i sledují) v aplikacích nebo na webu – v autě, na procházce, kdykoli.
Co znamená „greenwashing“? | když se firma tváří ekologičtěji, než ve skutečnosti je/praní prádla v eko režimu/sázení stromů ve městě/zelená elektřina | když se firma tváří ekologičtěji, než ve skutečnosti je | Zelené obaly a slova „eko“ či „přírodní“ bez důkazů. EU proti tomu zavádí přísnější pravidla.
Co je „startup“? | nová firma s nápadem, který má rychle růst/spuštění počítače/první pracovní den/druh půjčky | nová firma s nápadem, který má rychle růst | Startupy shánějí peníze od investorů a zkoušejí nové technologie. Mnoho jich neuspěje, některé vyrostou ve velké firmy.
Co znamená „FOMO“? | strach, že o něco přijdu/radost z nákupu/únava z práce/zákaz telefonů | strach, že o něco přijdu | Z anglického fear of missing out. Typicky nutkání pořád kontrolovat sítě, abych o nic nepřišel.
Co je „vyhoření“ (burnout)? | vyčerpání z dlouhodobého stresu/požár v kanceláři/vybitá baterie/konec pracovního poměru | vyčerpání z dlouhodobého stresu | Projevuje se únavou, ztrátou chuti a cynismem. Pomáhá odpočinek, hranice v práci a někdy odborník.
Co je „malware“? | škodlivý program/antivirus/e-mailová schránka/druh kabelu | škodlivý program | Malware je souhrnný název pro viry, trojské koně, ransomware a další programy, které škodí.
Co znamená „home office“? | práce z domova/domácí kancelářské potřeby/úřad v místě bydliště/domácí úkoly | práce z domova | Zákoník práce mu říká práce na dálku a zaměstnavatel ji s vámi musí sjednat písemně.
Co je „VPN“? | šifrované spojení, které chrání data a skryje vaši polohu/rychlejší Wi-Fi/druh mobilního tarifu/nový formát videa | šifrované spojení, které chrání data a skryje vaši polohu | VPN vede váš provoz šifrovaným tunelem přes server poskytovatele. Hodí se na veřejné Wi-Fi nebo pro práci z domova.
Co jsou „cookies“ na webu? | malé soubory, kterými si web pamatuje vás a vaše chování/sušenky pro zákazníky/počítačové viry/uložená hesla | malé soubory, kterými si web pamatuje vás a vaše chování | Nutné cookies drží třeba nákupní košík. Reklamní cookies vás sledují napříč weby – a můžete je odmítnout.
Co znamená, že je něco „virální“? | rychle se to šíří mezi lidmi na internetu/obsahuje to virus/je to nakažlivá nemoc/je to zakázané | rychle se to šíří mezi lidmi na internetu | Virální video nasbírá miliony zhlédnutí za pár dní – sdílením od člověka k člověku, jako virus.
Co je „streamování“? | sledování nebo poslech přes internet bez stahování/nahrávání na kazetu/rybaření/rychlé psaní | sledování nebo poslech přes internet bez stahování | Filmy, seriály i hudba se dnes většinou streamují – přes služby s měsíčním předplatným.`);

  const MLADI = B('mladi', Q, `
Co znamená, když dítě řekne, že je něco „cringe“? | trapné/skvělé/drahé/nebezpečné | trapné | Cringe je pocit trapnosti, až z toho člověka bolí – typicky když se dospělí snaží mluvit jako mladí.
Co znamená „flexit“? | chlubit se, předvádět se/cvičit v posilovně/lhát/stěhovat se | chlubit se, předvádět se | Z anglického flex – napnout svaly. Flexit novými botami = chlubit se jimi.
Co znamená „sus“? | podezřelé/super/smutné/sladké | podezřelé | Z anglického suspicious. Rozšířilo se díky hře Among Us, kde hráči hledají podvodníka.
Co znamená „no cap“? | fakt, nekecám/bez čepice/žádný problém/nevím | fakt, nekecám | Cap znamená lež, no cap tedy „bez lži“. Opak: „to je cap“ = to je kec.
Co znamená někoho „ghostovat“? | přestat mu odpovídat bez vysvětlení/strašit ho/pomlouvat ho/sledovat ho | přestat mu odpovídat bez vysvětlení | Z anglického ghost – duch. Člověk se „vypaří“ jako duch, typicky po seznámení přes aplikaci.
Co je „rizz“? | charisma, umění okouzlit/drahé oblečení/druh hry/špatná nálada | charisma, umění okouzlit | Zkráceno z anglického charisma. Oxfordský slovník ho vyhlásil slovem roku 2023.
Co znamená „brainrot“? | otupění mozku nekonečným sledováním hloupého obsahu/nemoc z klíštěte/únava po zkoušce/chytrý vtip | otupění mozku nekonečným sledováním hloupého obsahu | Oxfordský slovník ho vybral jako slovo roku 2024. Tak se říká i samotným absurdním videím.
Do které generace patří dnešní žáci 2. stupně základní školy? | do generace Alfa/k mileniálům/do generace X/k boomerům | do generace Alfa | Generace Alfa jsou děti narozené zhruba od let 2010–2013. Před nimi je generace Z.
Kdo jsou „mileniálové“? | lidé narození zhruba v letech 1981–1996/lidé narození po roce 2000/lidé starší 80 let/milionáři | lidé narození zhruba v letech 1981–1996 | Dospívali kolem roku 2000, odtud jméno. Hranice generací jsou jen orientační.
Co znamená „GG“ po hře? | good game – dobrá hra/game over – konec hry/gratuluju/ještě jednou | good game – dobrá hra | Slušné poděkování soupeři po zápase. „GG EZ“ (good game, easy) je naopak posměšné.
Co znamená, když je něco „random“? | náhodné, divné, nesouvisející/drahé/romantické/nudné | náhodné, divné, nesouvisející | „Byl tam nějakej random“ = nějaký neznámý člověk. Z anglického náhodný.
Co znamená „chillovat“? | odpočívat, být v pohodě/mrznout/spěchat/hádat se | odpočívat, být v pohodě | Z anglického chill – vychladnout, uklidnit se.
Kdo je „boomer“ v řeči mladých? | starší člověk, který nerozumí novým věcem/hlučný kamarád/sportovec/youtuber | starší člověk, který nerozumí novým věcem | Původně generace narozená v letech 1946–1964 (baby boom). „OK boomer“ je ironické odbytí staromódního názoru.
Co znamená „slay“? | zvládnout něco skvěle, vypadat úžasně/zabít čas/spát/něco zkazit | zvládnout něco skvěle, vypadat úžasně | Doslova „zabít“, ale ve slangu velká pochvala: „Na koncertě úplně slayla.“`);

  /* ===================== 3. Peníze a nákupy ===================== */
  const PENIZE = B('penize', Q, `
Jak velká má být finanční rezerva? | na 3 až 6 měsíců výdajů/na 1 týden/na 5 let/rezervu nepotřebuji | na 3 až 6 měsíců výdajů | Rezerva vás podrží při ztrátě práce, nemoci nebo rozbité pračce – a nemusíte si půjčovat.
Co je RPSN? | celková roční cena půjčky včetně poplatků/úrok na spořicím účtu/poplatek za vedení účtu/daň z úroků | celková roční cena půjčky včetně poplatků | Půjčka s nízkým úrokem, ale vysokými poplatky může být dražší. RPSN ukazuje skutečnou cenu – podle ní půjčky porovnávejte.
Za jak dlouho se zhruba zdvojnásobí peníze při výnosu 6 % ročně? | asi za 12 let/asi za 6 let/asi za 36 let/asi za 72 let | asi za 12 let | Pravidlo 72: 72 / 6 = 12. Díky složenému úročení se úročí i úroky z minulých let.
Co znamená diverzifikace? | rozložit peníze do více investic/dát vše do jedné akcie/vybrat peníze z banky/půjčit si na investice | rozložit peníze do více investic | Když se jedné firmě nedaří, ostatní to vyváží. Proto jsou oblíbené fondy (ETF), které kupují stovky firem najednou.
Do jaké výše jsou pojištěné vklady v bance? | do 100 000 eur na člověka v jedné bance/do 100 000 Kč/neomezeně/vůbec nejsou pojištěné | do 100 000 eur na člověka v jedné bance | Když banka zkrachuje, peníze do této výše vyplatí Garanční systém finančního trhu. Kdo má víc, může úspory rozložit do více bank.
Kolik vám stát přidá na penzijní spoření, když si měsíčně spoříte 1 700 Kč? | 340 Kč/170 Kč/1 700 Kč/nic | 340 Kč | Stát přidává 20 % z vkladu od 500 do 1 700 Kč měsíčně, tedy nejvýš 340 Kč. Za rok je to až 4 080 Kč.
Kolik si můžete ročně odečíst od základu daně za DIP, penzijní spoření a životní pojištění dohromady? | 48 000 Kč/24 000 Kč/100 000 Kč/nic | 48 000 Kč | Limit 48 000 Kč platí pro produkty na stáří dohromady. Při 15% dani to je úspora až 7 200 Kč. DIP (dlouhodobý investiční produkt) funguje od roku 2024.
Co obecně platí o výnosu a riziku? | Vyšší možný výnos znamená vyšší riziko/Vysoký výnos je vždy bezpečný/Riziko s výnosem nesouvisí/Akcie nemají žádné riziko | Vyšší možný výnos znamená vyšší riziko | Akcie dlouhodobě vynášejí víc než spořicí účet, ale jejich cena může na čas výrazně klesnout. Kdo slibuje vysoký výnos bez rizika, lže.
Proč je kontokorent drahý? | má vysoký úrok, i když se snadno používá/je zdarma/úrok se platí jen v neděli/je to druh spoření | má vysoký úrok, i když se snadno používá | Kontokorent i kreditka jsou pohodlné, ale úroky bývají mnohem vyšší než u běžné půjčky. Hodí se jen na krátkou dobu.
Co je ETF? | fond, který kupuje celý balík akcií nebo dluhopisů a obchoduje se na burze/druh spořicího účtu/kryptoměna/státní dluhopis | fond, který kupuje celý balík akcií nebo dluhopisů a obchoduje se na burze | Třeba fond na index 500 velkých amerických firem koupí všechny najednou. ETF mívají nízké poplatky.
Co je inflace? | růst cen, kvůli kterému peníze ztrácejí kupní sílu/pokles cen/úrok z půjčky/daň z peněz | růst cen, kvůli kterému peníze ztrácejí kupní sílu | Při inflaci 3 % si za 100 Kč za rok koupíte zhruba to, co dnes za 97 Kč. Peníze pod polštářem tak ztrácejí hodnotu.
Co je exekuce? | nucené vymáhání dluhu, třeba srážkami ze mzdy/druh pojištění/úvěr na bydlení/výpověď z práce | nucené vymáhání dluhu, třeba srážkami ze mzdy | Exekutor může strhávat část mzdy, obstavit účet nebo zabavit majetek. Kdo má dluhy, měl by včas jednat s věřitelem nebo dluhovou poradnou.
Kdo v Česku dohlíží na banky a stará se o nízkou inflaci? | Česká národní banka/Ministerstvo financí/Česká obchodní inspekce/Český statistický úřad | Česká národní banka | ČNB je nezávislá: určuje úrokové sazby (cílem je inflace 2 %) a dohlíží na banky, pojišťovny i investiční firmy.
Proč se vyplatí začít spořit na stáří co nejdřív? | díky složenému úročení pracuje čas pro vás/protože později to zakazuje zákon/protože úroky klesají s věkem/nevyplatí se to | díky složenému úročení pracuje čas pro vás | Kdo začne o 10 let dřív, může mít na konci i dvojnásobek – i když měsíčně ukládá stejně.`);

  const SPOTREB = B('spotreb', Q, `
Do kdy můžete bez udání důvodu vrátit zboží z e-shopu? | do 14 dnů od převzetí/do 30 dnů/do 24 měsíců/nejde to | do 14 dnů od převzetí | Je to lhůta na rozmyšlenou u nákupů na dálku. Stačí v ní odeslat odstoupení – zboží pak vrátíte do 14 dnů.
Jak dlouho můžete reklamovat vadu nového zboží? | 24 měsíců/6 měsíců/12 měsíců/5 let | 24 měsíců | Prodejce odpovídá za vady, které se objeví do 2 let od převzetí. U použitého zboží se lhůta dá zkrátit na 12 měsíců.
Do kolika dnů musí prodejce vyřídit reklamaci? | do 30 dnů/do 14 dnů/do 60 dnů/kdy se mu to hodí | do 30 dnů | Delší lhůta je možná jen po domluvě s vámi. Když ji prodejce nestihne, můžete od smlouvy odstoupit a chtít peníze zpět.
Koupili jste svetr v kamenném obchodě a nelíbí se vám. Máte ze zákona nárok ho vrátit? | Ne, je to jen dobrá vůle obchodu/Ano, do 14 dnů/Ano, do 30 dnů/Ano, kdykoli | Ne, je to jen dobrá vůle obchodu | Lhůta 14 dnů platí pro nákupy na dálku a mimo obchod. Mnoho obchodů ale vrácení umožňuje dobrovolně.
Na předváděcí akci jste podepsali smlouvu na drahé hrnce. Co můžete udělat? | do 14 dnů od smlouvy odstoupit bez udání důvodu/nic, podpis platí/zrušit ji jen do 24 hodin/můžete je jen reklamovat | do 14 dnů od smlouvy odstoupit bez udání důvodu | Smlouvy uzavřené mimo obchod (předváděčky, podomní prodej) jde zrušit stejně jako nákup na e-shopu.
Kdo v Česku dohlíží na práva spotřebitelů v obchodech a e-shopech? | Česká obchodní inspekce (ČOI)/Česká národní banka/Ministerstvo zdravotnictví/Úřad vlády | Česká obchodní inspekce (ČOI) | ČOI kontroluje obchody a e-shopy a zdarma pomáhá řešit spory mimosoudně. Na banky a pojišťovny dohlíží ČNB.
Ztratili jste účtenku. Můžete reklamovat? | ano, stačí jiný doklad o koupi, třeba výpis z účtu/ne, bez účtenky to nejde/jen do 14 dnů/jen s původní krabicí | ano, stačí jiný doklad o koupi, třeba výpis z účtu | Zákon nepředepisuje konkrétní doklad. Jde o to doložit, že jste zboží u daného prodejce koupili.
Musíte reklamovat zboží v původním obalu? | ne, obal není podmínkou/ano, vždy/jen u elektroniky/ano, jinak se reklamace zamítne | ne, obal není podmínkou | Obal slouží hlavně k přepravě. Odmítnout reklamaci jen kvůli chybějící krabici obchod nesmí.
Vracíte zboží z e-shopu do 14 dnů. Kdo platí poštovné za cestu zpět? | obvykle vy, pokud e-shop neslíbí jinak/vždy e-shop/stát/nikdo | obvykle vy, pokud e-shop neslíbí jinak | Cenu zboží i původní poštovné (v nejlevnější nabízené variantě) vám obchod vrátit musí. Zpáteční cestu platíte vy – pokud ji e-shop nenabízí zdarma.
Telefonický prodejce vám „přepsal“ energie k jinému dodavateli a smlouva přišla poštou. Co platí? | Smlouvu uzavřenou na dálku můžete do 14 dnů zrušit bez udání důvodu/Už je pozdě, platí od hovoru/Musíte zaplatit pokutu/Musí to schválit ČNB | Smlouvu uzavřenou na dálku můžete do 14 dnů zrušit bez udání důvodu | U energií pozor na podomní a telefonické prodejce. Nic nepodepisujte hned a podmínky si v klidu přečtěte.
E-shop vás o právu vrátit zboží do 14 dnů vůbec neinformoval. Co to znamená? | lhůta na vrácení se prodlužuje až o rok/vrátit zboží nemůžete/musíte zaplatit poplatek/lhůta se zkracuje | lhůta na vrácení se prodlužuje až o rok | E-shop musí o odstoupení informovat a nabídnout vzorový formulář. Když to neudělá, máte na vrácení mnohem víc času.
Co musí mít e-shopy od 1. ledna 2027? | tlačítko pro odstoupení od smlouvy/30denní lhůtu na vrácení zboží/poštovné zdarma při vrácení/povinnou registraci zákazníků | tlačítko pro odstoupení od smlouvy | Během 14denní lhůty jde od nákupu odstoupit online: kliknete, vyplníte údaje a odstoupení potvrdíte. Obchod vám pak musí bez zbytečného odkladu poslat potvrzení, třeba e-mailem.`);

  /* ===================== 4. Stát a společnost ===================== */
  const USTAVA = B('ustava', Q, `
Kolik poslanců má Poslanecká sněmovna? | 200/81/150/100 | 200 | Poslanci se volí na 4 roky poměrným systémem ve 14 krajích. Senát má 81 senátorů.
Na jak dlouho se volí senátor? | na 6 let/na 4 roky/na 5 let/doživotně | na 6 let | Každé 2 roky se volí třetina Senátu – proto se nikdy nemění celý najednou.
Kdo jmenuje předsedu vlády? | prezident republiky/Poslanecká sněmovna/Senát/Ústavní soud | prezident republiky | Prezident jmenuje premiéra a na jeho návrh ministry. Vláda pak do 30 dnů žádá Sněmovnu o důvěru.
Od kterého roku volí občané prezidenta přímo? | od roku 2013/od roku 1993/od roku 1918/od roku 2004 | od roku 2013 | Do té doby volil prezidenta Parlament. První přímou volbu vyhrál Miloš Zeman.
Kolik let musí mít kandidát na prezidenta? | 40/35/18/50 | 40 | Stejný věk platí pro senátory. Do Poslanecké sněmovny lze kandidovat od 21 let.
Kde sídlí Ústavní soud? | v Brně/v Praze/v Olomouci/v Ostravě | v Brně | V Brně sídlí i Nejvyšší soud a Nejvyšší správní soud. Ústavní soud má 15 soudců, jmenuje je prezident se souhlasem Senátu.
Od kolika let můžete v Česku volit? | od 18 let/od 15 let/od 21 let/od 16 let | od 18 let | Platí to pro všechny volby. V některých zemích EU, třeba v Rakousku, se volí už od 16 let.
Kolik krajů má Česko? | 14/13/8/77 | 14 | 13 krajů a hlavní město Praha, které je krajem i obcí zároveň. Okresy dnes vlastní samosprávu nemají.
Jak se jmenuje dokument, který vedle Ústavy vyjmenovává naše základní práva? | Listina základních práv a svobod/Občanský zákoník/Zákoník práce/Lisabonská smlouva | Listina základních práv a svobod | Listina zaručuje třeba svobodu projevu, právo na spravedlivý proces nebo ochranu soukromí. Je součástí ústavního pořádku.
Kdo může zrušit zákon, který odporuje Ústavě? | Ústavní soud/prezident/Senát/veřejný ochránce práv | Ústavní soud | Ústavní soud je „strážce ústavnosti“. Prezident může zákon jen vrátit Sněmovně (veto) a ta ho může přehlasovat.
Co je prezidentské veto? | vrácení zákona Sněmovně, která ho může přehlasovat/trvalý zákaz zákona/odvolání vlády/milost pro odsouzeného | vrácení zákona Sněmovně, která ho může přehlasovat | K přehlasování je potřeba nadpoloviční většina všech poslanců, tedy aspoň 101 hlasů.
Kdo může vyslovit vládě nedůvěru a tím ji odvolat? | Poslanecká sněmovna/Senát/prezident/Ústavní soud | Poslanecká sněmovna | K vyslovení nedůvěry je potřeba 101 poslanců. Senát vládu odvolat nemůže.
Kdo je ombudsman? | veřejný ochránce práv, který pomáhá lidem v potížích s úřady/nejvyšší soudce/mluvčí vlády/policejní prezident | veřejný ochránce práv, který pomáhá lidem v potížích s úřady | Obrátit se na něj můžete zdarma, když úřad postupuje nespravedlivě nebo nic nedělá. Volí ho Sněmovna.
Jak se volí do Senátu? | většinově, ve dvou kolech, v 81 obvodech/poměrně v krajích/losem/volí ho Sněmovna | většinově, ve dvou kolech, v 81 obvodech | V každém obvodu vyhraje jeden kandidát. Když nikdo nezíská přes polovinu hlasů, postoupí dva nejlepší do druhého kola.`);

  const EU = B('eu', Q, `
Kdy vstoupilo Česko do Evropské unie? | 1. května 2004/1. ledna 1993/12. března 1999/21. prosince 2007 | 1. května 2004 | Spolu s dalšími devíti zeměmi při největším rozšíření EU. Rok 1999 je vstup do NATO, 2007 do Schengenu.
Ve kterém roce vstoupilo Česko do NATO? | 1999/2004/1993/1989 | 1999 | 12. března 1999 spolu s Polskem a Maďarskem – jako první bývalé země východního bloku.
Kolik států má Evropská unie? | 27/28/25/32 | 27 | Po odchodu Spojeného království v roce 2020 má EU 27 členů. Číslo 32 patří NATO.
Co je schengenský prostor? | oblast bez kontrol na vnitřních hranicích/eurozóna/vojenská aliance/celní unie s Ruskem | oblast bez kontrol na vnitřních hranicích | Česko je v Schengenu od prosince 2007. Doklad totožnosti ale v cizině mějte u sebe – kontroly mohou být dočasně obnovené.
Která z těchto zemí platí eurem? | Slovensko/Polsko/Maďarsko/Česko | Slovensko | Slovensko má euro od roku 2009. Polsko, Maďarsko i Česko mají vlastní měnu.
Kolik europoslanců volí Česko? | 21/27/200/81 | 21 | Evropský parlament má 720 poslanců a počet za zemi závisí na počtu obyvatel. Německo jich má 96.
Které země mají v Radě bezpečnosti OSN právo veta? | USA, Rusko, Čína, Spojené království a Francie/USA, Německo, Japonsko, Indie a Brazílie/všechny členské státy OSN/jen USA | USA, Rusko, Čína, Spojené království a Francie | Pět stálých členů z doby po 2. světové válce. Každý z nich může rozhodnutí Rady zablokovat.
Co dělá Evropská komise? | navrhuje evropské zákony a dohlíží na jejich dodržování/volí ji přímo občané/je to soud EU/tiskne eurobankovky | navrhuje evropské zákony a dohlíží na jejich dodržování | Komise má po jednom komisaři z každé země. Zákony pak schvaluje Evropský parlament a Rada EU, kde zasedají ministři členských států.
Kde sídlí Evropský soud pro lidská práva? | ve Štrasburku/v Bruselu/v Haagu/v Lucemburku | ve Štrasburku | Patří k Radě Evropy, ne k EU. Soudní dvůr EU sídlí v Lucemburku, Mezinárodní soudní dvůr OSN v Haagu.
Kolik států je členy OSN? | 193/27/100/250 | 193 | OSN vznikla v roce 1945 a Československo patřilo mezi zakládající státy.
Kde sídlí hlavní orgány NATO? | v Bruselu/ve Washingtonu/v Paříži/v Ženevě | v Bruselu | NATO vzniklo v roce 1949 ve Washingtonu, sídlo má od roku 1967 v Bruselu.
Jaký je rozdíl mezi Evropskou radou a Radou Evropy? | Evropská rada patří k EU, Rada Evropy je samostatná organizace/Je to totéž, jen jinak řečeno/Rada Evropy volí předsedu EU/Evropská rada je soud ve Štrasburku | Evropská rada patří k EU, Rada Evropy je samostatná organizace | Evropská rada jsou summity prezidentů a premiérů zemí EU. Rada Evropy (46 států) hájí lidská práva a stojí za Evropským soudem pro lidská práva.`);

  /* svátky: datum, název, co připomíná */
  const SV = [
    ['1. ledna', 'Den obnovy samostatného českého státu', 'v roce 1993 vznikla samostatná Česká republika (je to zároveň Nový rok)'],
    ['8. května', 'Den vítězství', 'v roce 1945 skončila v Evropě 2. světová válka'],
    ['5. července', 'Den slovanských věrozvěstů Cyrila a Metoděje', 'roku 863 přišli na Velkou Moravu s písmem a bohoslužbou ve slovanském jazyce'],
    ['6. července', 'Den upálení mistra Jana Husa', 'roku 1415 byl Jan Hus upálen v Kostnici'],
    ['28. září', 'Den české státnosti', 'svátek svatého Václava, knížete a patrona české země'],
    ['28. října', 'Den vzniku samostatného československého státu', 'roku 1918 vzniklo Československo'],
    ['17. listopadu', 'Den boje za svobodu a demokracii a Mezinárodní den studentstva', 'připomíná rok 1939, kdy nacisté zavřeli vysoké školy, a rok 1989, kdy začala sametová revoluce']
  ];
  const SVATKY = B('svatky', Q, `
Kdo složil hudbu české hymny „Kde domov můj“? | František Škroup/Bedřich Smetana/Antonín Dvořák/Josef Kajetán Tyl | František Škroup | Hudbu složil František Škroup, text napsal Josef Kajetán Tyl. Píseň poprvé zazněla v roce 1834.
Odkud pochází píseň „Kde domov můj“? | z divadelní hry Fidlovačka/z opery Prodaná nevěsta/z cyklu Má vlast/z moravské lidové písně | z divadelní hry Fidlovačka | Hru napsal J. K. Tyl, hudbu František Škroup (1834). Hymnou Československa se píseň spolu se slovenskou částí stala po roce 1918.
Jaké heslo je na vlajce prezidenta republiky? | Pravda vítězí/Bůh ochraňuj/Za vlast/Svoboda a jednota | Pravda vítězí | Heslo odkazuje k Janu Husovi a T. G. Masarykovi. Vlajka prezidenta je jedním ze státních symbolů.
Který z těchto dnů je státní svátek? | 28. září/24. prosince/1. května/Velký pátek | 28. září | Den české státnosti (svatý Václav) je státní svátek. Štědrý den, 1. máj i Velký pátek jsou „ostatní svátky“ – volno je, ale nejde o státní svátky.
Od kterého roku je Velký pátek v Česku dnem pracovního volna? | 2016/1993/1945/2004 | 2016 | Velký pátek přibyl k Velikonočnímu pondělí jako volno v roce 2016.
Kolik je státních symbolů České republiky? | 7/3/5/1 | 7 | Velký a malý státní znak, státní barvy, státní vlajka, vlajka prezidenta republiky, státní pečeť a státní hymna.
Co je na velkém státním znaku? | český lev, moravská orlice a slezská orlice/jen český lev/orel a meč/lípa a hvězdy | český lev, moravská orlice a slezská orlice | Velký znak spojuje symboly Čech, Moravy a Slezska. Malý státní znak tvoří jen český lev.
Kolik má Česko státních svátků? | 7/13/3/10 | 7 | Státních svátků je sedm. Spolu s ostatními svátky (Nový rok, Velikonoce, 1. máj, Vánoce) je v roce 13 dnů pracovního klidu.`);

  /* ===================== 5. Všeobecný přehled ===================== */
  const CESKO = B('cesko', Q, `
Jak vysoká je Sněžka? | 1 603 m/1 491 m/2 655 m/1 323 m | 1 603 m | Sněžka v Krkonoších je nejvyšší hora Česka. 1 491 m měří Praděd, nejvyšší hora Moravy, a 1 323 m Lysá hora v Beskydech.
Která řeka je nejdelší na území Česka? | Vltava/Labe/Morava/Odra | Vltava | Vltava měří asi 430 km a celá teče po našem území. Labe je celkově delší, ale většina z něj teče Německem.
Kde je nejnižší místo Česka? | u Hřenska, kde Labe opouští Česko/na Mělnicku/v Praze/u Břeclavi | u Hřenska, kde Labe opouští Česko | Hladina Labe u Hřenska leží asi 115 m nad mořem. Odtud řeka teče do Německa.
Se kterou zemí má Česko nejdelší hranici? | s Německem/s Polskem/s Rakouskem/se Slovenskem | s Německem | Nejdelší je hranice s Německem, jen o málo kratší s Polskem. Nejkratší máme se Slovenskem.
Kolik obyvatel má Česko? | asi 10,9 milionu/asi 5 milionů/asi 15 milionů/asi 8 milionů | asi 10,9 milionu | Podle Českého statistického úřadu žilo v Česku v polovině roku 2026 asi 10,9 milionu lidí. Praha má přes 1,3 milionu obyvatel.
Které město je druhé největší v Česku? | Brno/Ostrava/Plzeň/Olomouc | Brno | Brno má zhruba 400 tisíc obyvatel. Následují Ostrava a Plzeň.
Kde se Vltava vlévá do Labe? | u Mělníka/v Praze/u Ústí nad Labem/u Hřenska | u Mělníka | Od soutoku u Mělníka teče Labe přes Ústí nad Labem do Německa a do Severního moře.
Jak se jmenuje nejznámější propast Moravského krasu? | Macocha/Hranická propast/Punkevní jeskyně/Býčí skála | Macocha | Macocha je hluboká asi 138 m. Hranická propast je nejhlubší zatopená propast světa, leží ale mimo Moravský kras.
Ve kterém pohoří leží Sněžka? | v Krkonoších/na Šumavě/v Jeseníkách/v Beskydech | v Krkonoších | Krkonoše jsou nejvyšší české pohoří a od roku 1963 náš první národní park.
Které z těchto míst NENÍ na seznamu světového dědictví UNESCO? | hrad Karlštejn/Český Krumlov/Kutná Hora/Lednicko-valtický areál | hrad Karlštejn | Karlštejn je národní kulturní památka, na seznamu UNESCO ale není. Český Krumlov, Kutná Hora i Lednice-Valtice ano.
Jaké je největší přírodní jezero v Česku? | Černé jezero na Šumavě/Lipno/Máchovo jezero/Rožmberk | Černé jezero na Šumavě | Černé jezero má asi 18 hektarů. Lipno je přehrada, Rožmberk i Máchovo jezero jsou rybníky.`);

  /* hlavní města: stát (1. pád), stát (2. pád), hlavní město, velké město-chyták, poznámka */
  const CAP = [
    ['Austrálie', 'Austrálie', 'Canberra', 'Sydney', 'Canberra vznikla jako kompromis mezi soupeřícími městy Sydney a Melbourne.'],
    ['Kanada', 'Kanady', 'Ottawa', 'Toronto', 'Ottawa leží na rozhraní anglicky a francouzsky mluvící části země.'],
    ['Švýcarsko', 'Švýcarska', 'Bern', 'Curych', 'Švýcaři Bernu úředně říkají „spolkové město“. Největší je Curych.'],
    ['Turecko', 'Turecka', 'Ankara', 'Istanbul', 'Ankara je hlavním městem od roku 1923, Istanbul je největší.'],
    ['Brazílie', 'Brazílie', 'Brasília', 'Rio de Janeiro', 'Brasília byla postavena jako nové hlavní město a slouží od roku 1960.'],
    ['Spojené státy americké', 'Spojených států amerických', 'Washington', 'New York', 'Washington leží v distriktu Columbia, mimo všechny státy USA.'],
    ['Nový Zéland', 'Nového Zélandu', 'Wellington', 'Auckland', ''],
    ['Indie', 'Indie', 'Nové Dillí', 'Bombaj', 'Nové Dillí je součástí velkoměsta Dillí. Bombaj (Mumbai) je finanční centrum.'],
    ['Čína', 'Číny', 'Peking', 'Šanghaj', ''],
    ['Japonsko', 'Japonska', 'Tokio', 'Ósaka', ''],
    ['Maroko', 'Maroka', 'Rabat', 'Casablanca', ''],
    ['Nigérie', 'Nigérie', 'Abuja', 'Lagos', 'Abuja nahradila Lagos v roce 1991.'],
    ['Pákistán', 'Pákistánu', 'Islámábád', 'Karáčí', 'Islámábád byl postaven v 60. letech jako nové hlavní město.'],
    ['Vietnam', 'Vietnamu', 'Hanoj', 'Ho Či Minovo Město', 'Největší je Ho Či Minovo Město (dříve Saigon).'],
    ['Kazachstán', 'Kazachstánu', 'Astana', 'Almaty', 'V letech 2019–2022 se Astana jmenovala Nur-Sultan.'],
    ['Egypt', 'Egypta', 'Káhira', 'Alexandrie', ''],
    ['Argentina', 'Argentiny', 'Buenos Aires', 'Córdoba', ''],
    ['Slovinsko', 'Slovinska', 'Lublaň', 'Maribor', ''],
    ['Chorvatsko', 'Chorvatska', 'Záhřeb', 'Split', ''],
    ['Slovensko', 'Slovenska', 'Bratislava', 'Košice', ''],
    ['Rakousko', 'Rakouska', 'Vídeň', 'Salcburk', ''],
    ['Polsko', 'Polska', 'Varšava', 'Krakov', 'Krakov byl hlavním městem do roku 1596.'],
    ['Maďarsko', 'Maďarska', 'Budapešť', 'Debrecín', ''],
    ['Ukrajina', 'Ukrajiny', 'Kyjev', 'Charkov', ''],
    ['Litva', 'Litvy', 'Vilnius', 'Kaunas', ''],
    ['Lotyšsko', 'Lotyšska', 'Riga', 'Daugavpils', ''],
    ['Estonsko', 'Estonska', 'Tallinn', 'Tartu', ''],
    ['Finsko', 'Finska', 'Helsinky', 'Tampere', ''],
    ['Norsko', 'Norska', 'Oslo', 'Bergen', ''],
    ['Švédsko', 'Švédska', 'Stockholm', 'Göteborg', ''],
    ['Dánsko', 'Dánska', 'Kodaň', 'Aarhus', ''],
    ['Nizozemsko', 'Nizozemska', 'Amsterdam', 'Rotterdam', 'Podle ústavy je hlavním městem Amsterdam, vláda a parlament ale sídlí v Haagu.'],
    ['Belgie', 'Belgie', 'Brusel', 'Antverpy', ''],
    ['Portugalsko', 'Portugalska', 'Lisabon', 'Porto', ''],
    ['Španělsko', 'Španělska', 'Madrid', 'Barcelona', ''],
    ['Itálie', 'Itálie', 'Řím', 'Milán', ''],
    ['Řecko', 'Řecka', 'Atény', 'Soluň', ''],
    ['Bulharsko', 'Bulharska', 'Sofie', 'Varna', ''],
    ['Rumunsko', 'Rumunska', 'Bukurešť', 'Kluž', ''],
    ['Srbsko', 'Srbska', 'Bělehrad', 'Novi Sad', ''],
    ['Irsko', 'Irska', 'Dublin', 'Cork', ''],
    ['Island', 'Islandu', 'Reykjavík', 'Akureyri', ''],
    ['Gruzie', 'Gruzie', 'Tbilisi', 'Batumi', ''],
    ['Írán', 'Íránu', 'Teherán', 'Isfahán', ''],
    ['Saúdská Arábie', 'Saúdské Arábie', 'Rijád', 'Džidda', ''],
    ['Thajsko', 'Thajska', 'Bangkok', 'Čiang Mai', ''],
    ['Jižní Korea', 'Jižní Koreje', 'Soul', 'Pusan', ''],
    ['Kolumbie', 'Kolumbie', 'Bogotá', 'Medellín', ''],
    ['Peru', 'Peru', 'Lima', 'Cusco', ''],
    ['Kuba', 'Kuby', 'Havana', 'Santiago de Cuba', ''],
    ['Keňa', 'Keni', 'Nairobi', 'Mombasa', ''],
    ['Etiopie', 'Etiopie', 'Addis Abeba', 'Dire Dawa', ''],
    ['Německo', 'Německa', 'Berlín', 'Mnichov', ''],
    ['Francie', 'Francie', 'Paříž', 'Marseille', ''],
    ['Spojené království', 'Spojeného království', 'Londýn', 'Manchester', ''],
    ['Rusko', 'Ruska', 'Moskva', 'Petrohrad', 'Petrohrad byl hlavním městem Ruska v letech 1712–1918.'],
    ['Bosna a Hercegovina', 'Bosny a Hercegoviny', 'Sarajevo', 'Banja Luka', ''],
    ['Albánie', 'Albánie', 'Tirana', 'Drač', ''],
    ['Severní Makedonie', 'Severní Makedonie', 'Skopje', 'Ohrid', ''],
    ['Černá Hora', 'Černé Hory', 'Podgorica', 'Kotor', ''],
    ['Kypr', 'Kypru', 'Nikósie', 'Limassol', '']
  ];
  function gCap() {
    const c = P(CAP), oth = shuffle(CAP.filter(x => x !== c)).slice(0, 3), note = c[4] ? ' ' + c[4] : '';
    if (Math.random() < 0.3) {
      const wn = {}; oth.forEach(x => { wn[x[0]] = `Hlavní město ${x[1]} je ${x[2]}.`; });
      return { t: 'mesta', task: 'Hlavní města světa', q: `${c[2]} je hlavní město…`, o: shuffle([c[0], ...oth.map(x => x[0])]), a: c[0], k: 'r' + c[0], w: `${c[2]} je hlavní město ${c[1]}.${note}`, wn };
    }
    const wn = { [c[3]]: `${c[3]} je velké město, hlavním městem ${c[1]} ale není.` };
    oth.slice(0, 2).forEach(x => { wn[x[2]] = `${x[2]} je hlavní město ${x[1]}.`; });
    return { t: 'mesta', task: 'Hlavní města světa', q: `Které město je hlavním městem ${c[1]}?`, o: shuffle([c[2], c[3], oth[0][2], oth[1][2]]), a: c[2], k: 'c' + c[0], w: `${c[2]} je hlavní město ${c[1]}.${note}`, wn };
  }

  const SVET = B('svet', Q, `
Jak vysoký je Mount Everest? | 8 849 m/6 961 m/4 806 m/10 994 m | 8 849 m | Výšku přeměřily Nepál a Čína v roce 2020. Aconcagua, nejvyšší hora Ameriky, měří 6 961 m.
Která země má nejvíc obyvatel? | Indie/Čína/USA/Indonésie | Indie | Indie předstihla Čínu v roce 2023 a má přes 1,4 miliardy obyvatel.
Kolik lidí žije na Zemi? | přes 8 miliard/asi 6 miliard/asi 12 miliard/asi 800 milionů | přes 8 miliard | Hranici 8 miliard překonalo lidstvo podle OSN v listopadu 2022.
Který stát je rozlohou největší? | Rusko/Kanada/Čína/USA | Rusko | Rusko má asi 17 milionů km² – skoro dvakrát víc než druhá Kanada.
Který oceán je největší? | Tichý/Atlantský/Indický/Severní ledový | Tichý | Tichý oceán je větší než všechna pevnina Země dohromady.
Jak se jmenuje nejhlubší místo světového oceánu? | Marianský příkop/Bermudský trojúhelník/Mrtvé moře/Gibraltarský průliv | Marianský příkop | Jeho dno leží asi 11 km pod hladinou Tichého oceánu.
Která poušť je největší horkou pouští světa? | Sahara/Gobi/Atacama/Kalahari | Sahara | Sahara má asi 9 milionů km². Když počítáme i studené pouště, je největší Antarktida.
U kterého státu leží Velký bariérový útes? | u Austrálie/u Brazílie/u Egypta/u Islandu | u Austrálie | Je to největší korálový útes na světě. Ohrožuje ho oteplování moří.
Ve kterém moři se nedá potopit, protože je tak slané? | v Mrtvém moři/v Baltském moři/ve Středozemním moři/v Černém moři | v Mrtvém moři | Hladina Mrtvého moře leží asi 430 m pod úrovní oceánu a voda je zhruba desetkrát slanější než v oceánu.
Která řeka protéká Vídní, Bratislavou i Budapeští? | Dunaj/Rýn/Vltava/Labe | Dunaj | Dunaj teče deseti zeměmi a čtyřmi hlavními městy – i Bělehradem. Ústí do Černého moře.
Která hora je nejvyšší v Alpách? | Mont Blanc/Matterhorn/Grossglockner/Zugspitze | Mont Blanc | Mont Blanc (asi 4 806 m) leží na hranici Francie a Itálie. Grossglockner je nejvyšší v Rakousku, Zugspitze v Německu.
Kolik je na Zemi světadílů? | podle dělení 6 nebo 7 – podle toho, jestli je Amerika jedna/přesně 4/12/9 | podle dělení 6 nebo 7 – podle toho, jestli je Amerika jedna | U nás se učí: Evropa, Asie, Afrika, Amerika, Austrálie s Oceánií a Antarktida. Jinde se Amerika dělí na Severní a Jižní.`);

  /* české dějiny: rok, událost, vysvětlení */
  const CZD = [
    [863, 'Příchod Cyrila a Metoděje na Velkou Moravu', 'přinesli písmo (hlaholici) a bohoslužby ve slovanském jazyce'],
    [935, 'Zavraždění knížete Václava (svatého Václava)', 'podle tradice ho ve Staré Boleslavi zabil bratr Boleslav'],
    [1212, 'Zlatá bula sicilská', 'potvrdila českým panovníkům dědičný královský titul'],
    [1348, 'Založení Univerzity Karlovy', 'Karel IV. založil v Praze první univerzitu ve střední Evropě'],
    [1415, 'Upálení Jana Husa v Kostnici', 'Hus odmítl odvolat své učení'],
    [1620, 'Bitva na Bílé hoře', 'vojsko českých stavů prohrálo s Habsburky'],
    [1781, 'Zrušení nevolnictví Josefem II.', 'poddaní se mohli stěhovat a ženit bez svolení vrchnosti'],
    [1848, 'Zrušení roboty', 'poddaní přestali povinně pracovat na panském'],
    [1918, 'Vznik Československa', '28. října byla vyhlášena samostatná republika'],
    [1938, 'Mnichovská dohoda', 'Československo muselo odstoupit pohraničí nacistickému Německu'],
    [1939, 'Okupace českých zemí nacistickým Německem', '15. března vznikl Protektorát Čechy a Morava'],
    [1945, 'Konec 2. světové války v Evropě a Pražské povstání', 'válka v Evropě skončila 8. května'],
    [1948, 'Komunistický převrat (Vítězný únor)', 'moc převzala KSČ a na 41 let nastolila diktaturu'],
    [1968, 'Okupace Československa vojsky Varšavské smlouvy', 'v noci na 21. srpna skončilo pražské jaro'],
    [1969, 'Upálení Jana Palacha', 'protestoval proti tomu, jak se lidé po okupaci vzdávají'],
    [1977, 'Vznik Charty 77', 'disidenti upozornili na porušování lidských práv'],
    [1989, 'Sametová revoluce', '17. listopadu začal pád komunistického režimu'],
    [1993, 'Vznik samostatné České republiky', '1. ledna se Československo pokojně rozdělilo na Česko a Slovensko'],
    [1999, 'Vstup Česka do NATO', '12. března spolu s Polskem a Maďarskem'],
    [2004, 'Vstup Česka do Evropské unie', '1. května s dalšími devíti zeměmi'],
    [2013, 'První přímá volba prezidenta', 'zvítězil v ní Miloš Zeman']
  ];
  const DEJ_I = B('dejiny', Q, `
Kdo byl prvním prezidentem Československa? | Tomáš Garrigue Masaryk/Edvard Beneš/Václav Havel/Klement Gottwald | Tomáš Garrigue Masaryk | Masaryk byl prezidentem v letech 1918–1935, pak ho vystřídal Edvard Beneš.
Kdo byl prvním prezidentem samostatné České republiky? | Václav Havel/Václav Klaus/Tomáš Garrigue Masaryk/Miloš Zeman | Václav Havel | Havel byl posledním prezidentem Československa a prvním prezidentem ČR (1993–2003). Po něm přišli Václav Klaus, Miloš Zeman a Petr Pavel.
Ve kterém městě byl upálen Jan Hus? | v Kostnici/v Praze/v Římě/v Táboře | v Kostnici | Hus odjel na koncil do Kostnice (dnes Německo) a 6. července 1415 byl upálen. Proto je 6. červenec státní svátek.
Co byla „normalizace“? | období po roce 1968, kdy komunisté znovu utáhli kontrolu nad společností/zavedení eura/měnová reforma v roce 1953/obnova po povodních | období po roce 1968, kdy komunisté znovu utáhli kontrolu nad společností | Po okupaci v srpnu 1968 nastoupil do čela KSČ Gustáv Husák. Následovaly čistky a cenzura až do roku 1989.
Komu se říká „Otec vlasti“? | Karlu IV./Přemyslu Otakarovi II./Janu Žižkovi/T. G. Masarykovi | Karlu IV. | Karel IV. (vládl 1346–1378) založil univerzitu a Nové Město pražské a dal postavit Karlův most. Byl český král a římský císař.
Kdo vedl husitská vojska a podle tradice nikdy neprohrál bitvu? | Jan Žižka/Prokop Holý/Jiří z Poděbrad/Jan Hus | Jan Žižka | Žižka byl skvělý vojevůdce a používal vozovou hradbu. Zemřel roku 1424.
Co byl Protektorát Čechy a Morava? | území okupované nacistickým Německem v letech 1939–1945/středověké knížectví/kraj v 19. století/sovětská republika | území okupované nacistickým Německem v letech 1939–1945 | 15. března 1939 obsadila německá vojska zbytek českých zemí. Slovensko se stalo samostatným státem pod vlivem Německa.
Jak se jmenovala operace, při které byl roku 1942 smrtelně zraněn Reinhard Heydrich? | Anthropoid/Barbarossa/Overlord/Hurikán | Anthropoid | Atentát provedli parašutisté z Londýna Jozef Gabčík a Jan Kubiš 27. května 1942. Nacisté pak vyhladili Lidice a Ležáky.
Kdo vedl Občanské fórum v listopadu 1989? | Václav Havel/Václav Klaus/Alexander Dubček/Gustáv Husák | Václav Havel | Dramatik a disident Havel byl spoluzakladatel Charty 77. V prosinci 1989 ho Federální shromáždění zvolilo prezidentem.
Jak se Československo rozdělilo 1. ledna 1993? | pokojně, dohodou na Česko a Slovensko/po občanské válce/rozhodnutím OSN/referendem v celé Evropě | pokojně, dohodou na Česko a Slovensko | Rozdělení proběhlo dohodou politiků bez násilí – proto se mu říká sametový rozvod.`);
  function yearsOpts(y, pool) {
    const ys = [...new Set(pool.filter(x => x !== y))];
    const close = shuffle(ys.filter(x => Math.abs(x - y) <= 60)), far = shuffle(ys.filter(x => Math.abs(x - y) > 60));
    return [y, ...close.concat(far).slice(0, 3)].sort((a, b) => a - b).map(String);
  }
  function genYears(tid, T, I, share) {
    return () => {
      if (Math.random() < share) { const i = Math.floor(Math.random() * I.length); return Object.assign({}, I[i], { o: shuffle(I[i].o), k: 'i' + i }); }
      const ev = P(T), y = ev[0], o = yearsOpts(y, T.map(d => d[0])), wn = {};
      o.forEach(v => { if (v !== String(y)) { const e = T.find(d => String(d[0]) === v); if (e) wn[v] = `${v} – ${e[1].charAt(0).toLowerCase() + e[1].slice(1)}`; } });
      return { t: tid, task: 'Kdy se to stalo?', q: `${ev[1]} – ve kterém roce?`, o, a: String(y), k: 'y' + y, w: `${y}: ${ev[2]}.`, wn };
    };
  }
  const gDej = genYears('dejiny', CZD, DEJ_I, 0.45);

  const SWD = [
    [1492, 'Kolumbus doplul do Ameriky', 'výpravu zaplatili španělští panovníci, začíná novověk'],
    [1517, 'Martin Luther zveřejnil 95 tezí', 'začala reformace'],
    [1776, 'Vyhlášení nezávislosti USA', '4. července – dodnes hlavní svátek USA'],
    [1789, 'Začátek Velké francouzské revoluce', '14. července lidé dobyli Bastilu'],
    [1815, 'Bitva u Waterloo', 'Napoleon byl definitivně poražen'],
    [1914, 'Začátek 1. světové války', 'po atentátu na Františka Ferdinanda v Sarajevu'],
    [1917, 'Říjnová revoluce v Rusku', 'moc převzali bolševici v čele s Leninem'],
    [1929, 'Začátek velké hospodářské krize', 'krachem na newyorské burze'],
    [1939, 'Začátek 2. světové války', '1. září Německo napadlo Polsko'],
    [1945, 'Konec 2. světové války a vznik OSN', 'válka skončila v září kapitulací Japonska'],
    [1949, 'Vznik NATO', 've Washingtonu podepsalo smlouvu 12 zemí'],
    [1957, 'Vypuštění první družice Sputnik', 'Sovětský svaz vyslal na oběžnou dráhu první umělou družici Země'],
    [1961, 'Jurij Gagarin – první člověk ve vesmíru', 'a v Berlíně začala stavba zdi'],
    [1969, 'Přistání člověka na Měsíci', 'Neil Armstrong a Buzz Aldrin, mise Apollo 11'],
    [1986, 'Havárie jaderné elektrárny v Černobylu', 'nejhorší jaderná nehoda v dějinách'],
    [1989, 'Pád berlínské zdi', '9. listopadu se otevřela hranice mezi východním a západním Berlínem'],
    [1991, 'Rozpad Sovětského svazu', 'v prosinci vzniklo 15 samostatných států'],
    [2001, 'Teroristické útoky na USA', '11. září zaútočili teroristé na New York a Washington'],
    [2008, 'Světová finanční krize', 'naplno ji spustil krach banky Lehman Brothers'],
    [2020, 'Pandemie covidu-19', 'Světová zdravotnická organizace ji vyhlásila v březnu'],
    [2022, 'Ruská invaze na Ukrajinu', 'začala 24. února']
  ];
  const SWD_I = B('svetdej', Q, `
Kdo byl první člověk na Měsíci? | Neil Armstrong/Jurij Gagarin/Buzz Aldrin/Vladimír Remek | Neil Armstrong | Armstrong vystoupil na Měsíc v červenci 1969, Aldrin hned po něm. Gagarin byl první člověk ve vesmíru, Remek první Čechoslovák ve vesmíru.
Kdo byl Winston Churchill? | britský premiér za 2. světové války/americký prezident/francouzský generál/sovětský diktátor | britský premiér za 2. světové války | Churchill vedl Británii v letech 1940–1945 a odmítl se Hitlerovi vzdát.
Co byla „studená válka“? | napětí mezi USA a SSSR po roce 1945 bez přímé války mezi nimi/válka v Arktidě/zimní olympiáda/obchodní spor s Čínou | napětí mezi USA a SSSR po roce 1945 bez přímé války mezi nimi | Soupeření Západu a Východu trvalo do konce 80. let – včetně závodů ve zbrojení i ve vesmíru.
Kdo byl Nelson Mandela? | bojovník proti apartheidu a prezident Jihoafrické republiky/indický politik/americký zpěvák/keňský běžec | bojovník proti apartheidu a prezident Jihoafrické republiky | Mandela strávil 27 let ve vězení. V roce 1994 se stal prvním černošským prezidentem JAR, Nobelovu cenu míru dostal v roce 1993.
Kdo byl Mahátma Gándhí? | vůdce nenásilného boje Indie za nezávislost/první indický astronaut/britský místokrál/zakladatel buddhismu | vůdce nenásilného boje Indie za nezávislost | Indie získala nezávislost na Británii v roce 1947. Gándhí prosazoval nenásilný odpor.
Kterou zemi napadlo Německo 1. září 1939? | Polsko/Francii/Československo/Sovětský svaz | Polsko | Tím začala 2. světová válka. Británie a Francie pak Německu vyhlásily válku.
Která událost spustila 1. světovou válku? | atentát na Františka Ferdinanda v Sarajevu/atentát na Abrahama Lincolna/útok na Pearl Harbor/potopení Titanicu | atentát na Františka Ferdinanda v Sarajevu | Následník rakousko-uherského trůnu byl zastřelen 28. června 1914. O měsíc později začala válka.
Co se stalo v Černobylu v roce 1986? | vybuchl jaderný reaktor/padla berlínská zeď/bylo zemětřesení/konaly se olympijské hry | vybuchl jaderný reaktor | Největší jaderná havárie v dějinách. Elektrárna leží na severu dnešní Ukrajiny.`);
  const gSvetDej = genYears('svetdej', SWD, SWD_I, 0.35);

  const VEDA = B('veda', Q, `
Kolik planet má Sluneční soustava? | 8/9/7/12 | 8 | Merkur, Venuše, Země, Mars, Jupiter, Saturn, Uran a Neptun. Pluto je od roku 2006 trpasličí planeta.
Která planeta je největší? | Jupiter/Saturn/Země/Neptun | Jupiter | Jupiter je plynný obr – vešlo by se do něj přes 1 000 Zemí. Saturn je druhý největší a má nejvýraznější prstence.
Jak dlouho letí světlo ze Slunce na Zemi? | asi 8 minut/asi 1 sekundu/asi 8 hodin/asi 1 den | asi 8 minut | Slunce je asi 150 milionů km daleko a světlo urazí asi 300 000 km za sekundu.
Na co zabírají antibiotika? | na bakterie/na viry/na chřipku/na alergii | na bakterie | Na viry (rýma, chřipka, covid) nefungují. Zbytečné užívání vede k odolným bakteriím, na které pak léky nezaberou.
Spotřebič s příkonem 2 kW běží 3 hodiny. Kolik spotřebuje? | 6 kWh/2 kWh/5 kWh/0,6 kWh | 6 kWh | Energie = výkon × čas: 2 kW × 3 h = 6 kWh. Na faktuře za elektřinu platíte právě kilowatthodiny.
Který plyn z lidské činnosti nejvíc přispívá ke globálnímu oteplování? | oxid uhličitý/kyslík/dusík/helium | oxid uhličitý | CO₂ ze spalování uhlí, ropy a plynu je hlavní skleníkový plyn od lidí. Silně působí i metan.
Kolik kostí má dospělý člověk? | 206/106/300/512 | 206 | Novorozenec jich má víc, kolem 300 – některé s věkem srůstají.
Který orgán lidského těla je největší? | kůže/játra/mozek/plíce | kůže | Kůže dospělého má plochu kolem 2 m². Největší vnitřní orgán jsou játra.
Při jaké teplotě vře voda u hladiny moře? | 100 °C/90 °C/120 °C/80 °C | 100 °C | Na horách vře voda dřív – na Sněžce asi při 95 °C, a jídlo se tam proto vaří déle.
Co je DNA? | molekula s dědičnou informací/druh vitaminu/krevní skupina/hormon | molekula s dědičnou informací | DNA je v každé buňce a nese „návod“ na stavbu těla. Dvojitou šroubovici popsali Watson a Crick v roce 1953.
Co dělají rostliny při fotosyntéze? | ze světla, vody a CO₂ vyrábějí cukry a uvolňují kyslík/dýchají jen kyslík/spalují cukry na světlo/vyrábějí vodu z půdy | ze světla, vody a CO₂ vyrábějí cukry a uvolňují kyslík | Díky fotosyntéze máme kyslík k dýchání. Probíhá v zelených částech rostlin, v chloroplastech.
Který vitamin si tělo vytváří díky slunci? | vitamin D/vitamin C/vitamin B12/vitamin K | vitamin D | V zimě, kdy je slunce málo, ho má mnoho lidí nedostatek. Vitamin C najdeme v ovoci a zelenině.
Proč je ve vesmíru ticho? | zvuk se šíří jen vzduchem nebo jinou látkou/je tam moc zima/zvuk letí moc rychle/vesmír pohlcuje světlo | zvuk se šíří jen vzduchem nebo jinou látkou | Ve vakuu se zvuk nemá jak šířit. Výbuchy ve sci-fi filmech jsou tedy jen pro efekt.
Co měří Richterova stupnice? | sílu zemětřesení/rychlost větru/kyselost vody/teplotu | sílu zemětřesení | Seismologové dnes častěji používají momentovou škálu, v médiích se ale stále mluví o „Richterově stupnici“.`);

  const KULTURA = B('kultura', Q, `
Kdo napsal Osudy dobrého vojáka Švejka? | Jaroslav Hašek/Karel Čapek/Bohumil Hrabal/Josef Lada | Jaroslav Hašek | Hašek psal Švejka v letech 1921–1923 a nedokončil ho. Slavné ilustrace nakreslil Josef Lada.
Odkud pochází slovo „robot“? | ze hry R.U.R. Karla Čapka/z románu Isaaca Asimova/od Julese Verna/z americké reklamy | ze hry R.U.R. Karla Čapka | Hra měla premiéru v roce 1921 a slovo se rozšířilo do celého světa. Vymyslel ho Karlův bratr, malíř Josef Čapek.
Kdo napsal Babičku? | Božena Němcová/Karolina Světlá/Karel Jaromír Erben/Alois Jirásek | Božena Němcová | Babička vyšla v roce 1855 a patří k nejčtenějším českým knihám. Erben napsal Kytici, Jirásek Staré pověsti české.
Kdo je autorem básně Máj? | Karel Hynek Mácha/Jan Neruda/Jaroslav Seifert/Vítězslav Nezval | Karel Hynek Mácha | „Byl pozdní večer – první máj…“ Máj vyšel v roce 1836 a Mácha zemřel ještě téhož roku – ve 25 letech, deset dní před svými 26. narozeninami.
Který český spisovatel dostal Nobelovu cenu za literaturu? | Jaroslav Seifert/Milan Kundera/Václav Havel/Karel Čapek | Jaroslav Seifert | Básník Seifert ji dostal v roce 1984. Karel Čapek byl několikrát navržen, ale cenu nezískal.
Kdo složil cyklus Má vlast, jehož součástí je Vltava? | Bedřich Smetana/Antonín Dvořák/Leoš Janáček/Bohuslav Martinů | Bedřich Smetana | Smetana Mou vlast dokončil v 70. letech 19. století, už úplně hluchý. Napsal i operu Prodaná nevěsta.
Kdo složil Symfonii č. 9 „Z Nového světa“? | Antonín Dvořák/Bedřich Smetana/Ludwig van Beethoven/Wolfgang Amadeus Mozart | Antonín Dvořák | Dvořák ji napsal v Americe v roce 1893. Jeho opera Rusalka obsahuje slavnou Píseň měsíčku.
Který malíř proslul plakáty a obrazy ve stylu secese? | Alfons Mucha/František Kupka/Josef Lada/Emil Filla | Alfons Mucha | Mucha proslul v Paříži plakáty pro herečku Sarah Bernhardtovou, doma vytvořil Slovanskou epopej. Kupka byl průkopník abstraktní malby.
Kdo namaloval Monu Lisu? | Leonardo da Vinci/Michelangelo/Rafael/Pablo Picasso | Leonardo da Vinci | Obraz visí v pařížském Louvru. Michelangelo vymaloval strop Sixtinské kaple.
Kdo napsal Romea a Julii a Hamleta? | William Shakespeare/Charles Dickens/Molière/Johann Wolfgang Goethe | William Shakespeare | Anglický dramatik žil v letech 1564–1616. Jeho hry se hrají dodnes po celém světě.
Kterou operu uvedl Mozart poprvé v Praze ve Stavovském divadle? | Dona Giovanniho/Kouzelnou flétnu/Figarovu svatbu/Carmen | Dona Giovanniho | Premiéra byla v roce 1787. Pražané Mozarta milovali. Carmen napsal Georges Bizet.
Kdo natočil filmy Přelet nad kukaččím hnízdem a Amadeus? | Miloš Forman/Jiří Menzel/Jan Svěrák/Věra Chytilová | Miloš Forman | Forman za oba filmy dostal Oscara za režii. Oscara pro nejlepší cizojazyčný film získaly Menzelovy Ostře sledované vlaky a Svěrákův Kolja.
Kdo napsal Proměnu a Proces? | Franz Kafka/Karel Čapek/Jaroslav Hašek/Thomas Mann | Franz Kafka | Kafka byl Pražan a psal německy. Podle jeho románů o bezmoci člověka proti úřadům vzniklo slovo „kafkovský“.
Která skladba je hymnou Evropské unie? | Óda na radost z Beethovenovy 9. symfonie/Vltava od Smetany/Bolero od Ravela/Čtvero ročních dob od Vivaldiho | Óda na radost z Beethovenovy 9. symfonie | Hymna EU se hraje bez slov. Beethoven ji složil na báseň Friedricha Schillera.`);

  /* ===================== 6. Slova a rčení ===================== */
  const IDIOMY = B('idiomy', Q, `
Co je „Achillova pata“? | jediné slabé místo/bolest nohy po sportu/rychlý běžec/tajná zbraň | jediné slabé místo | Řecký hrdina Achilles byl nezranitelný – kromě paty, za kterou ho matka držela, když ho namáčela do řeky Styx.
Co znamená „Damoklův meč“? | hrozba, která neustále visí nad hlavou/vzácný dar/vítězství v souboji/čestné ocenění | hrozba, která neustále visí nad hlavou | Vládce Dionýsios posadil Damokla pod meč visící na koňské žíni, aby mu ukázal, jak nejistá je moc.
Co je „Pyrrhovo vítězství“? | vítězství, které stálo příliš mnoho/vítězství bez boje/výhra v loterii/vítězství na poslední chvíli | vítězství, které stálo příliš mnoho | Král Pyrrhos porazil Římany, ale s takovými ztrátami, že prý řekl: „Ještě jedno takové vítězství a jsem ztracen.“
Co je „sisyfovská práce“? | marná, nekonečná dřina/dobře placená práce/práce z domova/práce na zahradě | marná, nekonečná dřina | Sisyfos musel v podsvětí valit balvan do kopce a ten se mu vždy skutálel zpátky.
Co je „danajský dar“? | dar, který přinese neštěstí/dar od celé rodiny/drahý dárek/dar pro chudé | dar, který přinese neštěstí | Danajci (Řekové) darovali Trójanům dřevěného koně – a v něm byli ukrytí vojáci.
Co znamená „rozetnout gordický uzel“? | vyřešit složitý problém jedním rázným krokem/zavázat si tkaničky/uzavřít manželství/zamotat situaci | vyřešit složitý problém jedním rázným krokem | Alexandr Veliký uzel, který nikdo nedokázal rozvázat, prostě rozsekl mečem.
Co je „Augiášův chlév“? | obrovský nepořádek/luxusní stáj/tajná skrýš/vesnický statek | obrovský nepořádek | Hérakles ho vyčistil za jediný den – svedl do chléva dvě řeky.
Co znamená „otevřít Pandořinu skříňku“? | rozpoutat řadu potíží/najít poklad/odhalit tajemství přítele/začít novou práci | rozpoutat řadu potíží | Pandora otevřela nádobu a vypustila do světa všechna zla. Zůstala v ní jen naděje.
Co znamená „překročit Rubikon“? | udělat krok, ze kterého není návratu/přejít hranici načerno/vzdát se/přeplavat řeku | udělat krok, ze kterého není návratu | Caesar překročil s vojskem řeku Rubikon roku 49 př. n. l. a zahájil občanskou válku. Prý řekl: „Kostky jsou vrženy.“
Co je „Potěmkinova vesnice“? | nablýskaná fasáda, za kterou nic není/ruský skanzen/vesnice opuštěná po válce/hraniční přechod | nablýskaná fasáda, za kterou nic není | Kníže Potěmkin prý stavěl pro carevnu Kateřinu Velikou kulisy vesnic, aby kraj vypadal bohatě.
Co znamená „jít do Canossy“? | pokořit se a prosit o odpuštění/odjet na dovolenou do Itálie/odejít z politiky/vyhrát spor | pokořit se a prosit o odpuštění | Císař Jindřich IV. v roce 1077 kajícně prosil papeže na hradě Canossa, aby zrušil jeho klatbu.
Co je „Kassandřino proroctví“? | varování, kterému nikdo nevěří/horoskop/proroctví o konci světa/šťastná předpověď | varování, kterému nikdo nevěří | Trojská věštkyně Kassandra předpověděla pád Tróje, ale nikdo jí nevěřil.
Co znamená latinské „Carpe diem“? | Užívej dne/Kostky jsou vrženy/Přišel jsem, viděl jsem, zvítězil jsem/Chléb a hry | Užívej dne | Je to verš římského básníka Horatia. „Přišel jsem, viděl jsem, zvítězil jsem“ (Veni, vidi, vici) prý řekl Caesar.
Co znamená „nosit sovy do Atén“? | dělat něco zbytečného/vozit dárky/chránit přírodu/vrátit se domů | dělat něco zbytečného | Sova byla symbolem Atén a bylo jich tam dost. Podobně se říká „nosit dříví do lesa“.`);

  const CIZI = B('cizi', Q, `
Co znamená „de facto“? | ve skutečnosti/podle zákona/předem/pro tento případ | ve skutečnosti | Opak je de iure – podle práva. „De iure je ředitel on, de facto rozhoduje jeho zástupce.“
Co znamená „ad hoc“? | pro tento případ, narychlo/vždy a všude/z principu/podle zvyku | pro tento případ, narychlo | Komise ad hoc vznikne kvůli jedné věci a pak skončí.
Co znamená česky „eventuálně“? | případně, možná/nakonec/určitě/nikdy | případně, možná | Pozor na anglické eventually – to znamená „nakonec“. Česky „eventuálně přijdu“ = možná přijdu.
Jaký je rozdíl mezi „efektivní“ a „efektní“? | efektivní je účinný, efektní je působivý/je to totéž/efektivní je drahý, efektní levný/efektní je účinný, efektivní hezký | efektivní je účinný, efektní je působivý | Efektivní řešení přinese výsledek s rozumnými náklady. Efektní ohňostroj je působivý na pohled.
Co je „apatie“? | lhostejnost, netečnost/nechuť k někomu/vcítění/nadšení | lhostejnost, netečnost | Nechuť k někomu je antipatie, vcítění empatie a náklonnost sympatie.
Co znamená „status quo“? | současný stav/vysoké postavení/zákonná lhůta/změna režimu | současný stav | „Zachovat status quo“ = nic neměnit, nechat věci, jak jsou.
Co je „prokrastinace“? | odkládání povinností/rychlé rozhodování/sport/druh diety | odkládání povinností | „Ještě si uvařím kafe a zkontroluju mobil…“ – typická prokrastinace.
Co znamená „konsenzus“? | shoda všech zúčastněných/hlasování většinou/hádka/ústupek jedné strany | shoda všech zúčastněných | Konsenzus je víc než většina – nikdo z jednajících není proti.
Co je „populismus“? | líbivé sliby a jednoduchá řešení složitých problémů/vláda lidu/obliba umělců/zákon o referendu | líbivé sliby a jednoduchá řešení složitých problémů | Populisté stavějí „obyčejné lidi“ proti „elitám“ a slibují rychlá řešení. Najdeme je napříč politickým spektrem.
Co je „nepotismus“? | protěžování příbuzných a známých/odpor k cizincům/neochota pracovat/vláda jednoho člověka | protěžování příbuzných a známých | Když šéf dosadí na místa svou rodinu bez ohledu na schopnosti. Odpor k cizincům je xenofobie.
Co znamená „a priori“? | předem, bez zkoumání/dodatečně/vždy/přednostně | předem, bez zkoumání | „A priori to odmítl“ = odmítl to dřív, než to vůbec zvážil. Opak je a posteriori – podle zkušenosti.
Co znamená „ambivalentní“? | rozpolcený, se smíšenými pocity/všestranný/zamlžený/dvojjazyčný | rozpolcený, se smíšenými pocity | Ambivalentní vztah k práci: má ji rád a zároveň ji nesnáší.
Co je „demise“? | odstoupení z funkce/demonstrace/vyloučení ze školy/zrušení zákona | odstoupení z funkce | Vláda v demisi už jen dočasně spravuje stát, než prezident jmenuje novou.
Co znamená „alibi“? | doklad, že jsem byl v době činu jinde/výmluva/podezření/svědectví proti někomu | doklad, že jsem byl v době činu jinde | Latinsky „jinde“. V běžné řeči se tak říká i výmluvě, původně ale jde o doložitelnou nepřítomnost.`);

  /* ===================== 7. Zdraví a slušné chování ===================== */
  const ZDRAVI = B('zdravi', Q, `
Na jaké číslo voláte záchrannou službu? | 155/150/158/911 | 155 | 150 jsou hasiči, 158 policie, 156 městská policie. Číslo 911 platí v USA a Kanadě.
Které tísňové číslo funguje v celé Evropské unii? | 112/155/911/1234 | 112 | Na 112 se dovoláte ve všech zemích EU a operátoři zvládnou i cizí jazyky. Doma můžete volat i přímo 155, 150 nebo 158.
Člověk nereaguje a nedýchá normálně. Co děláte po zavolání 155? | stlačuji mu hrudník uprostřed, 100–120× za minutu/položím ho do stabilizované polohy a čekám/dám mu napít/nic, čekám na záchranku | stlačuji mu hrudník uprostřed, 100–120× za minutu | Masáž srdce udržuje průtok krve mozkem. Dispečer vás povede po telefonu – dejte ho na hlasitý odposlech.
Jak hluboko stlačovat hrudník dospělého při resuscitaci? | 5–6 cm/1–2 cm/10–12 cm/jen lehce | 5–6 cm | Pevně, rychle a uprostřed hrudníku. Strach ze zlomeného žebra je zbytečný – bez masáže člověk nepřežije.
Co je AED? | automatický defibrilátor, který vás navede hlasem/přístroj na měření tlaku/dýchací maska/lékárnička do auta | automatický defibrilátor, který vás navede hlasem | AED sám vyhodnotí srdeční rytmus a rozhodne, jestli dát výboj. Použít ho smí a zvládne kdokoli.
Které příznaky ukazují na mozkovou mrtvici? | pokleslý koutek, slabá ruka, nesrozumitelná řeč/bolest břicha a horečka/svědění a vyrážka/kašel a rýma | pokleslý koutek, slabá ruka, nesrozumitelná řeč | Hned volejte 155. Léčba funguje jen v prvních hodinách – „čas je mozek“.
Jak ošetřit popáleninu od horké vody? | chladit vlažnou tekoucí vodou 10–20 minut/přiložit led/namazat máslem/propíchnout puchýře | chladit vlažnou tekoucí vodou 10–20 minut | Led poškodí kůži ještě víc a máslo drží teplo. Větší popáleniny patří k lékaři.
Dospělý se dusí soustem a nemůže kašlat. Co udělat? | 5 úderů mezi lopatky, pak Heimlichův manévr/dát mu napít/položit ho na záda/počkat, až to přejde | 5 úderů mezi lopatky, pak Heimlichův manévr | Údery a stlačení nadbřišku se střídají. Když člověk ztratí vědomí, volejte 155 a začněte s resuscitací.
Jak často hradí pojišťovna preventivní prohlídku u praktického lékaře? | jednou za 2 roky/jednou za 10 let/každý měsíc/nehradí ji vůbec | jednou za 2 roky | Při prohlídce se měří tlak, cholesterol a cukr a lékař doporučí další vyšetření podle věku.
Jak správně odstranit klíště? | co nejdřív ho vytáhnout pinzetou nebo kartičkou, nic na něj nemazat/potřít ho máslem/nechat ho, ať samo odpadne/spálit ho zapalovačem | co nejdřív ho vytáhnout pinzetou nebo kartičkou, nic na něj nemazat | Čím déle saje, tím vyšší riziko nákazy. Místo pak sledujte – zarudlý kruh je důvod jít k lékaři. Proti klíšťové encefalitidě chrání očkování.
Je dobré dát zraněnému napít? | raději ne, dokud ho neprohlédne lékař/ano, vždy/ano, nejlépe alkohol na uklidnění/ano, silnou kávu | raději ne, dokud ho neprohlédne lékař | Může potřebovat operaci nebo zvracet. Výjimkou je třeba diabetik při vědomí s nízkým cukrem, kterému pomůže sladký nápoj.
Co je screening? | vyšetření zdravých lidí, které má odhalit nemoc včas/sledování televize/druh očkování/určení diagnózy podle příznaků | vyšetření zdravých lidí, které má odhalit nemoc včas | Pojišťovny hradí třeba screening rakoviny prsu, děložního hrdla a tlustého střeva, kuřákům i plic. Na mnohé zvou dopisem.`);

  const ETIKETA = B('etiketa', Q, `
Kdo zdraví první? | mladší staršího/starší mladšího/nadřízený podřízeného/žena muže | mladší staršího | Platí i: muž ženu, podřízený nadřízeného. Kdo vchází do místnosti, zdraví ty, kdo už tam jsou.
Kdo podává ruku jako první? | žena muži, starší mladšímu, nadřízený podřízenému/vždy muž/vždy ten mladší/ten, kdo přišel dřív | žena muži, starší mladšímu, nadřízený podřízenému | Je to obráceně než u pozdravu: pozdraví ten „nižší“, ruku nabízí ten „vyšší“.
Kdo nabízí tykání? | starší mladšímu, žena muži, nadřízený podřízenému/kdokoli komukoli/vždy muž/vždy ten mladší | starší mladšímu, žena muži, nadřízený podřízenému | Navrhnout tykání má ten, komu patří přednost. Odmítnout se dá, ale slušně.
Jak správně začít e-mail panu Novákovi? | Dobrý den, pane Nováku,/Dobrý den pan Novák,/Ahoj Nováku,/Dobrý den, pane Novák, | Dobrý den, pane Nováku, | Oslovení patří do 5. pádu (pane Nováku, paní Nováková) a odděluje se čárkou.
Jak správně oslovit lékařku? | paní doktorko/paní doktorka/doktorko/paní lékařko | paní doktorko | Oslovení se dává do 5. pádu: paní doktorko, pane inženýre, pane profesore.
V jakém pořadí se při slavnostní večeři berou příbory? | zvenku dovnitř/zevnitř ven/zleva doprava podle chuti/jen ty nejblíž talíři | zvenku dovnitř | Ke každému chodu patří jeden pár. Nejvzdálenější od talíře se použije jako první.
Kolik se v Česku obvykle dává spropitné v restauraci, když jste spokojení? | kolem 10 %/50 %/vždy přesně 100 Kč/spropitné se nedává | kolem 10 % | Spropitné je dobrovolné. Za špatnou obsluhu ho dávat nemusíte.
Kolik květin se v Česku tradičně dává v kytici? | lichý počet/sudý počet/vždy dvanáct/na počtu nezáleží | lichý počet | Sudý počet se podle tradice nosí na pohřby.
Co znamená na pozvánce „black tie“? | pánové smoking, dámy večerní šaty/černá kravata k obleku/smuteční oblečení/volné oblečení | pánové smoking, dámy večerní šaty | Ještě slavnostnější je „white tie“ – frak. „Business casual“ je pracovní oblečení bez kravaty.
Jak psát v dopise zájmena, když oslovujete jednoho člověka? | Vy, Vám, Váš – s velkým V/vždy malým písmenem/celé velkými písmeny/zájmena se nepíšou | Vy, Vám, Váš – s velkým V | Velké písmeno vyjadřuje úctu k jednomu adresátovi. Když píšete více lidem, je správně malé „vy“.
Kam patří telefon, když jste v restauraci s přáteli? | do kapsy nebo tašky, ne na stůl/na stůl displejem nahoru/do ruky, kvůli fotkám jídla/na stůl, ať vidím zprávy | do kapsy nebo tašky, ne na stůl | Telefon na stole říká „je důležitější než vy“. Když čekáte důležitý hovor, omluvte se předem.`);

  /* ===================== čerstvé údaje ze serveru (aby „kdo je kdo“ a kurzy nezastaraly) ===================== */
  const LKEY = 'jx1:obraz';
  let LIVE = (() => { try { const v = JSON.parse(lsGet(LKEY) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } })(), liveBusy = false;
  async function refreshLive(force) {
    if (liveBusy || typeof Sync === 'undefined' || !Sync.ready || navigator.onLine === false) return;
    if (!force && LIVE && Date.now() - (LIVE._got || 0) < 6 * 3600e3) return;
    liveBusy = true;
    try {
      const d = await Sync.rpc('expres_obraz_get', {});
      if (d && typeof d === 'object' && (d.who || d.fx)) { d._got = Date.now(); LIVE = d; lsSet(LKEY, JSON.stringify(d)); }
    } catch (e) { /* bez internetu nebo chyba serveru: zůstanou poslední známé údaje */ }
    finally { liveBusy = false; }
  }
  const fmtD = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? `${+m[3]}. ${+m[2]}. ${m[1]}` : ''; };
  const fmtN = (v, d) => Number(v).toFixed(d).replace('.', ',');
  const fresh = (iso, days) => { const t = Date.parse(String(iso || '').slice(0, 10)); return Number.isFinite(t) && Date.now() - t < days * 864e5; };
  /* stejný člověk? (jména z Wikidat se můžou lišit koncovkou -ová nebo diakritikou) */
  const nmw = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean).map(w => w.replace(/ova$/, ''));
  const same = (a, b) => { const x = nmw(a), y = nmw(b); return x.length > 0 && y.length > 0 && x[0] === y[0] && x[x.length - 1] === y[y.length - 1]; };
  const ROLE_RX = [['cz_pres', /prezidentem České republiky/], ['cz_pm', /předsedou vlády/], ['cz_gov', /tvoří vládu/], ['cz_snem', /předsedou Poslanecké sněmovny/], ['cz_senat', /předsedou Senátu/], ['de', /německým kancléřem/], ['uk', /britským premiérem/], ['pope', /papež/], ['ec', /Evropské komise/], ['nato', /generálním tajemníkem NATO/], ['cnb', /guvernérem České národní banky/]];
  const roleOf = q => (ROLE_RX.find(([, rx]) => rx.test(q)) || [''])[0];
  const RS = Object.assign({}, AKT.svet); DNES.forEach(it => { const r = roleOf(it.q); if (r && r !== 'cz_gov') RS[r] = it.a; });
  const RQ = { cz_pres: 'Kdo je hlavou státu v Česku?', cz_pm: 'Kdo vede českou vládu?', cz_snem: 'Kdo řídí Poslaneckou sněmovnu?', cz_senat: 'Kdo vede Senát?', de: 'Kdo vede německou vládu?', uk: 'Kdo vede britskou vládu?', us: 'Kdo stojí v čele Spojených států?', fr: 'Kdo stojí v čele Francie?', sk: 'Kdo vede slovenskou vládu?', pope: 'Jak se jmenuje současný papež?', ec: 'Kdo vede Evropskou komisi?', nato: 'Kdo vede NATO?', cnb: 'Kdo vede Českou národní banku?' };
  const RD = {
    cz_pres: ['Petr Pavel', 'Miloš Zeman', 'Václav Klaus', 'Andrej Babiš', 'Danuše Nerudová', 'Pavel Fischer'],
    cz_pm: ['Andrej Babiš', 'Petr Fiala', 'Bohuslav Sobotka', 'Karel Havlíček', 'Vít Rakušan', 'Tomio Okamura'],
    cz_snem: ['Tomio Okamura', 'Markéta Pekarová Adamová', 'Radek Vondráček', 'Jan Hamáček', 'Patrik Nacher'],
    cz_senat: ['Miloš Vystrčil', 'Jiří Drahoš', 'Jan Grolich', 'Milan Štěch', 'Jaroslav Kubera'],
    de: ['Friedrich Merz', 'Olaf Scholz', 'Angela Merkelová', 'Frank-Walter Steinmeier', 'Markus Söder'],
    uk: ['Andy Burnham', 'Keir Starmer', 'Rishi Sunak', 'Boris Johnson', 'Nigel Farage'],
    us: ['Donald Trump', 'Joe Biden', 'Barack Obama', 'Kamala Harrisová', 'J. D. Vance'],
    fr: ['Emmanuel Macron', 'François Hollande', 'Marine Le Penová', 'Nicolas Sarkozy', 'Jordan Bardella'],
    sk: ['Robert Fico', 'Peter Pellegrini', 'Eduard Heger', 'Igor Matovič', 'Michal Šimečka'],
    pope: ['Lev XIV.', 'František', 'Benedikt XVI.', 'Jan Pavel II.'],
    ec: ['Ursula von der Leyenová', 'Jean-Claude Juncker', 'Kaja Kallasová', 'Roberta Metsolová'],
    nato: ['Mark Rutte', 'Jens Stoltenberg', 'Anders Fogh Rasmussen', 'António Guterres'],
    cnb: ['Aleš Michl', 'Jiří Rusnok', 'Alena Schillerová', 'Zdeněk Tůma']
  };
  const liveWho = r => { const w = LIVE && LIVE.who && LIVE.who[r]; return w && typeof w.name === 'string' && w.name.trim() && w.name.length < 80 ? w : null; };
  /* jiný člověk než v ověřené otázce se bere, jen když nastoupil až po datu ověření (Wikidata občas zaostávají) */
  function changed(r) { const w = liveWho(r); if (!w || !RS[r] || same(w.name, RS[r])) return null; return w.start && w.start > AKT.overeno ? w : null; }
  /* kdo je ve funkci teď: nový člověk ze serveru, jinak ověřený údaj (s datem nástupu ze serveru, když sedí) */
  function whoNow(r) {
    const c = changed(r); if (c) return c;
    const w = liveWho(r);
    if (RS[r]) return w && same(w.name, RS[r]) ? Object.assign({}, w, { name: RS[r] }) : { name: RS[r], start: '' };
    return w;
  }
  const holder = r => (whoNow(r) || {}).name || '';
  function liveQ(r, w) {
    const dis = shuffle((RD[r] || []).filter(n => !same(n, w.name))).slice(0, 3);
    if (dis.length < 3 || !RQ[r]) return null;
    return { t: 'dnes', task: 'Česko a svět dnes', q: RQ[r], o: shuffle([w.name, ...dis]), a: w.name, k: 'L' + r,
      w: `${esc(w.name)} ${w.start ? 'je ve funkci od ' + fmtD(w.start) : 'je teď ve funkci'}. ${w.q ? 'Tenhle údaj se do aplikace stahuje sám z veřejných dat (Wikidata).' : 'Ověřeno k ' + fmtD(AKT.overeno) + '.'}` };
  }
  function fxQ(c) {
    const f = LIVE && LIVE.fx; if (!f || !(f[c] > 1) || !fresh(f.date, 21)) return null;
    const v = Math.round(f[c]), lab = x => `asi ${x} Kč`, offs = shuffle([-6, -3, 3, 6]).slice(0, 3);
    return { t: 'dnes', task: 'Česko a svět dnes', q: c === 'EUR' ? 'Kolik korun zhruba stojí jedno euro?' : 'Kolik korun zhruba stojí jeden americký dolar?', o: shuffle([v, ...offs.map(d => v + d)].map(lab)), a: lab(v), k: 'F' + c,
      w: `Podle kurzu ${esc(f.src || 'ČNB')} z ${fmtD(f.date)} stojí 1 ${c === 'EUR' ? '€' : '$'} ${fmtN(f[c], 2)} Kč. Kurz se mění každý pracovní den – při cestě do zahraničí se vyplatí ho znát.` };
  }
  function repoQ() {
    const rp = LIVE && LIVE.repo; if (!rp || !(rp.rate >= 0) || !rp.since || !fresh(LIVE.at, 21)) return null;
    const v = Math.round(rp.rate * 100) / 100, lab = x => fmtN(x, 2) + ' %', cand = shuffle([v - 3, v - 1.5, v + 1.5, v + 3].filter(x => x >= 0.05)).slice(0, 3);
    if (cand.length < 3) return null;
    const ch = rp.prev == null || rp.prev === rp.rate ? '' : rp.rate > rp.prev ? ` (zvýšení z ${fmtN(rp.prev, 2)} %)` : ` (snížení z ${fmtN(rp.prev, 2)} %)`;
    return { t: 'dnes', task: 'Česko a svět dnes', q: 'Jaká je hlavní úroková sazba ČNB (dvoutýdenní repo)?', o: shuffle([v, ...cand].map(lab)), a: lab(v), k: 'Rrepo',
      w: `Od ${fmtD(rp.since)} je ${lab(v)}${ch}. Podle ní se řídí úroky hypoték i spořicích účtů. Cílem ČNB je inflace kolem 2 %.` };
  }
  /* otázky „Česko a svět dnes“: ověřené otázky + čerstvé údaje ze serveru */
  function dnesPool() {
    refreshLive();
    const out = [], pm = changed('cz_pm');
    DNES.forEach((it, i) => {
      const r = roleOf(it.q);
      if (r === 'cz_gov') { if (!pm) out.push(Object.assign({}, it, { k: 's' + i })); return; }
      const c = r ? changed(r) : null;
      if (c) { const q = liveQ(r, c); if (q) out.push(q); return; }
      out.push(Object.assign({}, it, { k: 's' + i }));
    });
    for (const r of ['us', 'fr', 'sk']) { const w = whoNow(r); if (w) { const q = liveQ(r, w); if (q) out.push(q); } }
    for (const c of ['EUR', 'USD']) { const q = fxQ(c); if (q) out.push(q); }
    const rq = repoQ(); if (rq) out.push(rq);
    return out;
  }
  function gDnes() { const it = P(dnesPool()); return it.k[0] === 's' ? Object.assign({}, it, { o: shuffle(it.o) }) : it; }
  function dnesRules() {
    const N = r => esc(holder(r)), pm = changed('cz_pm'), f = LIVE && LIVE.fx, rp = LIVE && LIVE.repo, out = [
      `Česko: prezident ${N('cz_pres')}, předseda vlády ${N('cz_pm')}${pm ? '' : ` (vládu tvoří ${esc(AKT.vlada)})`}.`,
      `Předseda Poslanecké sněmovny ${N('cz_snem')}, předseda Senátu ${N('cz_senat')}, guvernér České národní banky ${N('cnb')}.`,
      `Ve světě: papež ${N('pope')}, v čele USA ${N('us')}, Německa ${N('de')}, Británie ${N('uk')}${liveWho('fr') ? ', Francie ' + N('fr') : ''}${liveWho('sk') ? ', slovenské vlády ' + N('sk') : ''}.`,
      `Evropská komise: ${N('ec')}. Generální tajemník NATO: ${N('nato')}.`
    ];
    if (f && f.EUR > 1 && fresh(f.date, 21)) out.push(`Kurz ${esc(f.src || 'ČNB')} z ${fmtD(f.date)}: 1 € = ${fmtN(f.EUR, 2)} Kč, 1 $ = ${fmtN(f.USD, 2)} Kč.`);
    if (rp && rp.rate >= 0 && rp.since && fresh(LIVE.at, 21)) out.push(`Hlavní sazba ČNB (2T repo): ${fmtN(rp.rate, 2)} % od ${fmtD(rp.since)}.`);
    return out.concat(AKT.novinky);
  }
  const dnesDate = () => { const a = LIVE && LIVE.at ? String(LIVE.at).slice(0, 10) : ''; return a > AKT.overeno ? a : AKT.overeno; };

  /* ===================== témata a kapitoly ===================== */
  const TOP = {
    zpravy: { t: 'Jak číst zprávy', d: 'Zpráva × komentář, zdroje, titulky, ověřování', items: ZPRAVY,
      h: 'Ptejte se: Kdo to píše? Odkud to ví? Kdy se to stalo? Píše o tom i někdo jiný? Zpráva popisuje, co se stalo; komentář říká, co si o tom autor myslí.',
      rules: ['Zpráva odpovídá na otázky kdo, co, kdy, kde, jak a proč – a říká, odkud to autor ví.', 'Komentář, sloupek nebo glosa jsou názor autora. Stojí za přečtení, ale nejsou to fakta.', 'Titulek má nalákat ke čtení. Než něco sdílíte, přečtěte si celý článek – titulek často přehání.', 'ČTK je tisková agentura, která dodává zprávy dalším médiím. Veřejnoprávní jsou Česká televize (ČT24) a Český rozhlas (iROZHLAS).', 'Důležitou věc ověřte aspoň ve dvou na sobě nezávislých zdrojích. U statistik hledejte původní zdroj (ČSÚ, ministerstvo, studie).', 'Vždy se podívejte na datum – staré zprávy se rády šíří jako nové.', 'Výroky politiků ověřuje třeba Demagog.cz, hoaxy a dezinformace rozebírají Manipulátoři.cz.'] },
    dezinfo: { t: 'Dezinformace a manipulace', d: 'Hoaxy, řetězové zprávy, deepfaky, emoce', items: DEZINFO,
      h: 'Silná emoce (vztek, strach) a výzva „sdílejte, než to smažou“ jsou varovné signály. Zastavte se, hledejte původní zdroj a podívejte se, co o tom píší jinde.',
      rules: ['Dezinformace je nepravda šířená úmyslně. Misinformace je omyl, který lidé šíří v dobré víře.', 'Hoax je poplašná zpráva, často řetězová: „Pošlete to všem známým!“', 'Manipulace hraje na emoce – strach, vztek, pocit křivdy. Čím silnější emoce, tím víc zpomalit.', 'Deepfake je falešné video, fotka nebo hlas vytvořený umělou inteligencí. Napodobí známou osobu i vašeho blízkého.', 'Laterální čtení: otevřete další záložky a zjistěte, kdo za zdrojem stojí a co o tématu píší jinde.', 'Satira (vtipné smyšlené zprávy) není dezinformace, dokud ji někdo nevydává za pravdu.', 'Boti a organizovaní „trollové“ vytvářejí dojem, že nějaký názor má hodně příznivců.'] },
    cisla: { t: 'Čísla ve zprávách', d: 'Procenta, procentní body, průměr, inflace', items: CISLA,
      h: 'Rozlišujte procenta a procentní body, průměr a medián. U grafu se podívejte, kde začíná osa. A souvislost ještě neznamená příčinu.',
      rules: ['Procentní bod je rozdíl dvou procent: ze 4 % na 5 % je to +1 procentní bod, ale o 25 % víc.', 'Medián je prostřední hodnota. U mezd vypovídá víc než průměr, protože ho nezkreslí pár velmi vysokých platů.', 'Inflace 3 % znamená, že ceny jsou v průměru o 3 % vyšší než před rokem. Když inflace klesne, ceny obvykle dál rostou – jen pomaleji.', 'Miliarda je tisíc milionů (anglicky billion). Bilion je milion milionů (anglicky trillion).', 'Sleva 20 % a k tomu dalších 10 % není 30 %, ale 28 % – druhá sleva se počítá z už snížené ceny.', 'Korelace (dvě věci se dějí spolu) neznamená, že jedna způsobuje druhou.', 'Průzkum mezi tisícovkou lidí má chybu kolem ±3 procentních bodů. Malé rozdíly mezi stranami často nic neznamenají.'] },
    dnes: { t: 'Česko a svět dnes', get d() { return 'Kdo je kdo a co se mění · aktuální k ' + fmtD(dnesDate()); }, gen: gDnes,
      h: 'Prezident je hlava státu, premiér vede vládu, předsedové Sněmovny a Senátu řídí komory Parlamentu. Kdo je ve funkci, se do aplikace stahuje automaticky.',
      get rules() { return dnesRules(); } },
    ai: { t: 'Umělá inteligence', d: 'Chatboti, halucinace, deepfaky, rozumné použití', items: AI,
      h: 'Jazykové modely skládají pravděpodobný text. Umějí hodně pomoct, ale mohou se sebejistě mýlit. Důležité věci ověřujte a citlivé údaje do AI nepište.',
      rules: ['Chatboti jako ChatGPT, Claude, Gemini nebo Copilot stojí na velkých jazykových modelech: učily se na obrovském množství textů a odpovídají tak, aby text dával smysl.', 'AI se může splést a tvářit se jistě – říká se tomu halucinace. U zdraví, peněz a práva odpovědi ověřujte.', 'Do AI nepatří hesla, rodná čísla, čísla karet ani citlivé údaje o druhých.', 'Generativní AI vytváří text, obrázky, hudbu i video. Fotka nebo video už samy o sobě nic nedokazují.', 'Dobré zadání (prompt) říká, co chcete, pro koho a v jaké podobě. Můžete se doptávat a nechat výsledek upravit.', 'EU má od roku 2024 zákon o umělé inteligenci (AI Act): zakazuje třeba sociální bodování lidí a ukládá označovat deepfaky.', 'AI je dobrý pomocník na shrnutí, překlad, nápady, vysvětlení nebo opravu textu. Rozhodnutí a odpovědnost ale zůstávají na vás.'] },
    podvody: { t: 'Podvody a bezpečnost na internetu', d: 'Falešní bankéři, phishing, hesla, ověření ve dvou krocích', items: PODVODY,
      h: 'Banka, policie ani úřad po vás nikdy nebudou chtít heslo, PIN nebo kód z SMS a nikdy vás nepošlou převést peníze na „bezpečný účet“. Zavěste a zavolejte sami na oficiální číslo.',
      rules: ['Phishing je podvodný e-mail nebo SMS, který se tváří jako banka, pošta, dopravce nebo úřad a chce, abyste klikli na odkaz a zadali údaje.', 'Falešný bankéř nebo policista vás vystraší („útok na účet“) a nutí převést peníze na „bezpečný účet“. Takový účet neexistuje – je to vždy podvod.', 'Kód z potvrzovací SMS nikdy nikomu neříkejte. Slouží jen vám k potvrzení vlastní platby nebo přihlášení.', 'Ověření ve dvou krocích chrání účet, i když heslo unikne. Zapněte ho u e-mailu, banky a sociálních sítí.', 'Silné heslo je dlouhé a pro každou službu jiné. Pomůže správce hesel nebo věta z několika slov.', 'Na bazaru pozor na „kupce“ s odkazem na přijetí platby – k přijetí peněz stačí číslo účtu, nikdy ne údaje z karty.', 'Při podvodu hned volejte banku (blokace karty a plateb) a oznamte to policii na čísle 158.', '„Vnuk v nouzi“ nebo „advokát“ chce po telefonu peníze? Zavolejte příbuznému zpátky na jeho známé číslo. Pomůže i rodinné heslo.', 'Finanční správa neposílá e-mailem ani SMS odkazy na vrácení přeplatku daně a údaje z karty nikdy nechce. Její pravé adresy končí na @fs.gov.cz.'] },
    stat: { t: 'Stát online a úřady', d: 'Bankovní identita, datovka, eDoklady, daňové přiznání', items: STAT,
      h: 'S úřady jde většina věcí vyřídit online – přihlásíte se bankovní identitou. Občanka v mobilu (eDoklady) je šikovná, plastovou ale mějte dál.',
      rules: ['Identita občana umožňuje přihlásit se ke službám státu – nejčastěji bankovní identitou (stejně jako do banky) nebo Mobilním klíčem eGovernmentu.', 'Portál občana (portal.gov.cz) je rozcestník služeb státu: výpisy, žádosti, přehled vašich dokladů.', 'Datová schránka je elektronická doporučená pošta s úřady. Pro občany zdarma a dobrovolná, podnikatelé ji mají povinně. Nepřečtená zpráva platí za doručenou 10. den.', 'eDoklady: občanský průkaz v mobilu. Přijímají ho úřady, pošty, banky, pojišťovny i volební komise. Plastovou občanku je ale pořád potřeba mít.', 'eRecept je kód v SMS nebo aplikaci. eNeschopenku posílá lékař elektronicky.', 'Daňové přiznání se podává do 1. dubna, elektronicky o měsíc později – do 1. května (nebo nejbližšího pracovního dne).', 'Občanský průkaz dospělého platí 10 let. Mít ho musí každý občan od 15 let.'] },
    slova: { t: 'Nová slova, která slyšíte všude', d: 'Algoritmus, cloud, influencer, greenwashing…', items: SLOVA,
      h: 'Většina nových slov přišla z angličtiny. Pomůže představit si původní význam: cloud = mrak (data „venku“ na serverech), influencer = ten, kdo ovlivňuje.',
      rules: ['Algoritmus – postup, podle kterého počítač rozhoduje; na sítích vybírá, co uvidíte.', 'Cloud – ukládání dat a programů na serverech přes internet (fotky v cloudu).', 'Influencer – člověk, který svým obsahem na sítích ovlivňuje sledující, často za peníze od firem.', 'Podcast – pořad na pokračování, který si pustíte, kdy chcete. Streamování – sledování nebo poslech online bez stahování.', 'Greenwashing – firma se tváří ekologičtěji, než ve skutečnosti je.', 'Malware – škodlivý program; ransomware zašifruje data a chce výkupné. VPN – šifrované spojení přes cizí server.', 'Home office – práce z domova (podle zákoníku práce práce na dálku). Startup – nová firma s nápadem, který má rychle růst.', 'Vyhoření (burnout) – vyčerpání z dlouhodobého stresu. FOMO – strach, že o něco přijdu.'] },
    mladi: { t: 'Jak mluví mladí', d: 'Cringe, flexit, sus, no cap a generace', items: MLADI,
      h: 'Slang mladých přichází z angličtiny, her a sociálních sítí a rychle se mění. Když nevíte, zeptejte se – bývá to dobrý začátek rozhovoru.',
      rules: ['Cringe = trapné. Flexit = chlubit se. Sus = podezřelé (z anglického suspicious).', 'No cap = fakt, nekecám (cap = lež). Random = náhodný, divný. Chillovat = odpočívat, být v pohodě.', 'Slay = zvládnout něco skvěle. GG = good game, dobrá hra.', 'Rizz = charisma, umění okouzlit (slovo roku 2023 podle Oxfordu). Brainrot = otupění mozku nekonečným scrollováním (slovo roku 2024).', 'Ghostovat = přestat odpovídat bez vysvětlení. Boomer = staromódní starší člověk (původně generace 1946–1964).', 'Generace zhruba: boomeři 1946–1964, X 1965–1980, mileniálové 1981–1996, Z 1997–2012, Alfa od let 2010–2013.'] },
    penize: { t: 'Finanční gramotnost', d: 'Rezerva, úrok, RPSN, investice, penzijko', items: PENIZE,
      h: 'Nejdřív rezerva na 3–6 měsíců výdajů, pak dlouhodobé investice rozložené do více věcí. U půjček porovnávejte RPSN. Vyšší výnos vždy znamená vyšší riziko.',
      rules: ['Finanční rezerva má pokrýt 3 až 6 měsíců výdajů a patří na spořicí účet, kde je hned k dispozici.', 'Složené úročení: úroky se připisují a příště se úročí i ony. Pravidlo 72: 72 děleno úrokem = za kolik let se peníze zdvojnásobí.', 'RPSN ukazuje celkovou roční cenu půjčky včetně poplatků. Podle ní půjčky porovnávejte.', 'Diverzifikace = nedávat všechna vejce do jednoho košíku. Fond ETF koupí stovky firem najednou a mívá nízké poplatky.', 'Vklady v bance jsou pojištěné do 100 000 eur na člověka v jedné bance.', 'Penzijní spoření: stát přidá 20 % z vkladu od 500 Kč, nejvýš 340 Kč měsíčně (při vkladu 1 700 Kč).', 'DIP (dlouhodobý investiční produkt, od roku 2024), penzijko a životní pojištění si můžete odečíst od základu daně – dohromady až 48 000 Kč ročně.', 'Kontokorent a kreditka jsou drahé půjčky. Půjčky s vysokou RPSN mohou vést do dluhové pasti.'] },
    spotreb: { t: 'Práva spotřebitele', d: 'Vrácení zboží, reklamace, předváděcí akce', items: SPOTREB,
      h: 'E-shop a nákupy mimo obchod: 14 dní na odstoupení bez udání důvodu. Vady: 24 měsíců na reklamaci, vyřízení nejpozději do 30 dnů.',
      rules: ['Zboží z e-shopu můžete vrátit do 14 dnů od převzetí bez udání důvodu. Obchod vrátí peníze do 14 dnů (může počkat, až zboží dorazí).', 'Vady nového zboží můžete reklamovat 24 měsíců, u použitého může být lhůta zkrácená na 12 měsíců.', 'Reklamaci musí prodejce vyřídit nejpozději do 30 dnů, pokud se nedomluvíte jinak. Když to nestihne, můžete od smlouvy odstoupit.', 'V kamenném obchodě nárok na vrácení zboží bez důvodu ze zákona nemáte – je to jen dobrá vůle obchodu.', 'Smlouvu uzavřenou mimo obchod (podomní prodej, předváděcí akce, telefon) jde do 14 dnů zrušit bez udání důvodu.', 'Na obchody dohlíží Česká obchodní inspekce (ČOI), která zdarma pomáhá řešit spory i mimosoudně.', 'Uschovejte si doklad o koupi – stačí i výpis z účtu nebo e-mail s objednávkou. Obal není podmínkou reklamace.', 'Od 1. ledna 2027 musí e-shopy mít tlačítko pro odstoupení od smlouvy: kliknete, vyplníte údaje, potvrdíte – a obchod vám pošle potvrzení.'] },
    ustava: { t: 'Jak funguje Česko', d: 'Parlament, vláda, prezident, soudy, volby', items: USTAVA,
      h: 'Moc zákonodárná = Parlament (Sněmovna a Senát), výkonná = vláda a prezident, soudní = soudy. Vláda se zodpovídá Sněmovně.',
      rules: ['Parlament má dvě komory: Poslaneckou sněmovnu (200 poslanců na 4 roky) a Senát (81 senátorů na 6 let, každé 2 roky se volí třetina).', 'Vláda (premiér a ministři) řídí stát. Premiéra jmenuje prezident, vláda pak potřebuje důvěru Sněmovny.', 'Prezidenta volí od roku 2013 přímo občané, na 5 let a nejvýš dvakrát po sobě. Kandidovat může občan od 40 let.', 'Ústavní soud v Brně (15 soudců na 10 let) chrání Ústavu a Listinu základních práv a svobod a může zrušit protiústavní zákon.', 'Volit může každý občan od 18 let. Do Sněmovny se kandiduje od 21 let, do Senátu od 40 let.', 'Česko má 14 krajů (13 krajů a hlavní město Praha) a přes 6 000 obcí.', 'Veřejný ochránce práv (ombudsman) zdarma pomáhá lidem, se kterými úřady jednají nespravedlivě.'] },
    eu: { t: 'Česko v Evropě a ve světě', d: 'EU, NATO, Schengen, OSN, euro', items: EU,
      h: 'NATO 1999, EU 2004, Schengen 2007. EU má 27 států a eurem z nich platí 21 – Česko zatím ne.',
      rules: ['Česko je v NATO od 12. března 1999 (spolu s Polskem a Maďarskem) a v Evropské unii od 1. května 2004.', 'Do schengenského prostoru bez kontrol na hranicích patří Česko od prosince 2007.', 'EU má 27 členských států. Spojené království odešlo v roce 2020 (brexit).', 'Eurem platí 21 zemí, od 1. ledna 2026 i Bulharsko. Česko má korunu.', 'Evropská komise navrhuje zákony a hlídá jejich dodržování. Schvalují je Evropský parlament (Česko má 21 europoslanců) a Rada EU.', 'OSN má 193 členů. Právo veta v Radě bezpečnosti mají USA, Rusko, Čína, Spojené království a Francie.', 'Evropská rada = summit šéfů států a vlád EU. Rada Evropy (Štrasburk) je jiná organizace, patří k ní Evropský soud pro lidská práva.'] },
    svatky: { t: 'Svátky a státní symboly', d: '28. října, 17. listopadu, hymna, znak', gen: null,
      h: 'Státních svátků je sedm: 1. 1., 8. 5., 5. 7., 6. 7., 28. 9., 28. 10. a 17. 11. Vybavte si, co se ten den stalo.',
      rules: SV.map(s => `${s[0]} – ${s[1]}: ${s[2]}.`).concat(['Ostatní svátky (volno, ale ne státní svátek): Nový rok, Velký pátek, Velikonoční pondělí, 1. máj, Štědrý den a oba svátky vánoční.', 'Státní hymna „Kde domov můj“: hudba František Škroup, text Josef Kajetán Tyl (hra Fidlovačka, 1834).', 'Státních symbolů je sedm: velký a malý státní znak, státní barvy, státní vlajka, vlajka prezidenta republiky, státní pečeť a státní hymna.']) },
    cesko: { t: 'Česko v kostce', d: 'Hory, řeky, města a čísla', items: CESKO,
      h: 'Sněžka 1 603 m, Vltava asi 430 km, nejníž je Labe u Hřenska. Žije tu asi 10,9 milionu lidí.',
      rules: ['Česko má asi 10,9 milionu obyvatel a rozlohu necelých 79 000 km².', 'Nejvyšší hora: Sněžka (1 603 m, Krkonoše). Nejnižší místo: hladina Labe u Hřenska (asi 115 m).', 'Nejdelší řeka na našem území je Vltava (asi 430 km). Do Labe se vlévá u Mělníka.', 'Největší města: Praha, Brno, Ostrava, Plzeň, Liberec, Olomouc.', 'Sousedé: Německo (nejdelší hranice), Polsko, Rakousko a Slovensko.', 'Na seznamu UNESCO je třeba Praha, Český Krumlov, Kutná Hora, Telč nebo Lednicko-valtický areál.'] },
    mesta: { t: 'Hlavní města světa', d: 'Canberra, Ottawa, Bern… i záludné otázky', gen: gCap,
      h: 'Hlavní město často není největší město země. Někde ho vybrali jako kompromis (Canberra, Ottawa), jinde ho postavili úplně nové (Brasília, Abuja, Islámábád).',
      rules: ['Záludné: Austrálie – Canberra (ne Sydney), Kanada – Ottawa (ne Toronto), Švýcarsko – Bern (ne Curych), Turecko – Ankara (ne Istanbul), Brazílie – Brasília (ne Rio de Janeiro).', 'USA – Washington (ne New York), Nový Zéland – Wellington, Indie – Nové Dillí, Nigérie – Abuja, Pákistán – Islámábád, Maroko – Rabat, Vietnam – Hanoj.', 'Nizozemsko: hlavní město je Amsterdam, vláda a parlament ale sídlí v Haagu.', 'Kazachstán – Astana (v letech 2019–2022 se jmenovala Nur-Sultan).', 'Okolí Česka: Berlín, Varšava, Vídeň, Bratislava, Budapešť, Lublaň, Záhřeb, Bělehrad, Sofie, Bukurešť, Kyjev, Vilnius, Riga, Tallinn.'] },
    svet: { t: 'Svět v číslech', d: 'Hory, řeky, oceány, obyvatelé', items: SVET,
      h: 'Everest 8 849 m, nejvíc lidí má Indie, největší je Rusko, největší oceán Tichý. Na Zemi žije přes 8 miliard lidí.',
      rules: ['Nejvyšší hora světa je Mount Everest (8 849 m) na hranici Nepálu a Číny.', 'Nejdelší řeky jsou Nil a Amazonka (podle způsobu měření vychází delší jedna či druhá). Největší oceán je Tichý.', 'Rozlohou největší stát je Rusko. Nejvíc obyvatel má od roku 2023 Indie, před Čínou.', 'Na Zemi žije přes 8 miliard lidí.', 'Nejhlubší místo oceánu je Marianský příkop (asi 11 km). Největší horká poušť je Sahara, vůbec největší poušť je Antarktida.', 'Dunaj teče deseti zeměmi a čtyřmi hlavními městy: Vídní, Bratislavou, Budapeští a Bělehradem.'] },
    dejiny: { t: 'České dějiny v kostce', d: 'Data a osobnosti, které by měl znát každý', gen: gDej,
      h: 'Vybavte si, co bylo předtím a co potom. Pomůže časová osa v taháku: Přemyslovci → Karel IV. → husité → Bílá hora → 1918 → 1938 → 1948 → 1968 → 1989 → 1993.',
      rules: ['863 Cyril a Metoděj · 935 svatý Václav · 1212 Zlatá bula sicilská · 1348 Univerzita Karlova · 1415 upálení Jana Husa · 1620 Bílá hora.', '1781 zrušení nevolnictví · 1848 zrušení roboty · 28. 10. 1918 vznik Československa · 1938 Mnichov · 15. 3. 1939 okupace.', '1945 konec války · 1948 komunistický převrat · 1968 okupace vojsky Varšavské smlouvy · 1969 Jan Palach · 1977 Charta 77.', '17. 11. 1989 sametová revoluce · 1. 1. 1993 vznik České republiky · 1999 NATO · 2004 EU · 2013 první přímá volba prezidenta.', 'Prezidenti: Masaryk, Beneš, (Hácha), Gottwald, Zápotocký, Novotný, Svoboda, Husák, Havel – a v ČR Havel, Klaus, Zeman, Pavel.'] },
    svetdej: { t: 'Světové dějiny v kostce', d: 'Od Kolumba po současnost', gen: gSvetDej,
      h: 'Nejdřív si vybavte století, pak to, co se stalo předtím a potom. Války 1914–1918 a 1939–1945, studená válka do roku 1989.',
      rules: ['1492 Kolumbus v Americe · 1517 Luther a reformace · 1776 nezávislost USA · 1789 Francouzská revoluce · 1815 Waterloo.', '1914–1918 1. světová válka · 1917 revoluce v Rusku · 1929 velká hospodářská krize · 1939–1945 2. světová válka.', '1945 OSN · 1949 NATO · 1957 Sputnik · 1961 Gagarin · 1969 člověk na Měsíci · 1986 Černobyl.', '1989 pád berlínské zdi · 1991 rozpad SSSR · 2001 útoky 11. září · 2008 finanční krize · 2020 pandemie covidu · 2022 ruská invaze na Ukrajinu.'] },
    veda: { t: 'Věda a příroda kolem nás', d: 'Vesmír, tělo, energie, jednotky', items: VEDA,
      h: 'Zkuste si věc představit: světlo je nejrychlejší, kW je výkon a kWh spotřebovaná energie, antibiotika jsou na bakterie.',
      rules: ['Sluneční soustava má 8 planet: Merkur, Venuše, Země, Mars, Jupiter, Saturn, Uran a Neptun. Pluto je od roku 2006 trpasličí planeta.', 'Světlo letí asi 300 000 km za sekundu, ze Slunce k nám dorazí zhruba za 8 minut.', 'kW (kilowatt) je výkon, kWh (kilowatthodina) spotřebovaná energie: spotřebič s příkonem 2 kW spotřebuje za hodinu 2 kWh.', 'Antibiotika zabírají na bakterie, ne na viry (chřipka, nachlazení, covid).', 'Skleníkový efekt: oxid uhličitý a metan zadržují teplo v atmosféře. Spalování uhlí, ropy a plynu ho zesiluje.', 'Dospělý člověk má 206 kostí, největším orgánem je kůže. Vitamin D si tělo vyrábí na slunci.', 'Voda vře při 100 °C (u hladiny moře) a mrzne při 0 °C. Absolutní nula je −273,15 °C.'] },
    kultura: { t: 'Kultura a umění', d: 'Knihy, hudba, obrazy, filmy – kdo co vytvořil', items: KULTURA,
      h: 'Vybavte si dobu a zemi: Smetana a Dvořák jsou 19. století, Čapek a Hašek 20. léta 20. století, Mucha secese kolem roku 1900.',
      rules: ['Literatura: Němcová – Babička, Mácha – Máj, Erben – Kytice, Hašek – Švejk, Čapek – R.U.R. (slovo robot), Kafka – Proměna, Seifert – Nobelova cena (1984).', 'Hudba: Smetana – Má vlast, Prodaná nevěsta; Dvořák – Novosvětská symfonie, Rusalka; Janáček – Její pastorkyňa; Mozart – Don Giovanni (premiéra v Praze 1787).', 'Výtvarné umění: Mucha – secese, Kupka – abstrakce, Lada – ilustrace; Leonardo – Mona Lisa, Michelangelo – Sixtinská kaple.', 'Film: Forman – Přelet nad kukaččím hnízdem, Amadeus; Oscary za nejlepší cizojazyčný film: Obchod na korze, Ostře sledované vlaky, Kolja.', 'Hymnou EU je Óda na radost z Beethovenovy 9. symfonie.'] },
    idiomy: { t: 'Okřídlená slova a rčení', d: 'Achillova pata, Danajský dar, Pyrrhovo vítězství…', items: IDIOMY,
      h: 'Většina okřídlených slov pochází z řeckých bájí a římských dějin. Vybavte si příběh – význam z něj vyplyne.',
      rules: ['Achillova pata – jediné slabé místo. Damoklův meč – hrozba visící nad hlavou.', 'Danajský dar – dar, který přinese neštěstí (trojský kůň). Pyrrhovo vítězství – vítězství, které stálo příliš mnoho.', 'Sisyfovská práce – marná dřina. Gordický uzel – složitý problém vyřešený jedním rázným krokem.', 'Augiášův chlév – obrovský nepořádek. Pandořina skříňka – něco, co rozpoutá řadu potíží.', 'Překročit Rubikon – krok, ze kterého není návratu. Potěmkinova vesnice – nablýskaná fasáda, za kterou nic není.', 'Jít do Canossy – pokořit se a prosit o odpuštění. Kassandřino proroctví – varování, kterému nikdo nevěří.', 'Carpe diem – užívej dne. Veni, vidi, vici – přišel jsem, viděl jsem, zvítězil jsem.'] },
    cizi: { t: 'Cizí slova, která se hodí znát', d: 'De facto, ad hoc, eventuálně, efektivní…', items: CIZI,
      h: 'Pomůže latina: de facto = ve skutečnosti, de iure = podle práva, a priori = předem. A pozor na „falešné přátele“ jako eventuálně (= případně).',
      rules: ['De facto = ve skutečnosti. De iure = podle práva. Ad hoc = pro tento případ. Status quo = současný stav. A priori = předem.', 'Eventuálně = případně, možná (ne „nakonec“ jako anglické eventually).', 'Efektivní = účinný, hospodárný. Efektní = působivý, na efekt.', 'Apatie = lhostejnost. Antipatie = nechuť k někomu. Empatie = vcítění. Sympatie = náklonnost.', 'Prokrastinace = odkládání povinností. Konsenzus = shoda všech. Ambivalentní = rozpolcený.', 'Populismus = líbivé sliby a jednoduchá řešení. Nepotismus = protěžování příbuzných. Demise = odstoupení z funkce.'] },
    zdravi: { t: 'První pomoc a zdraví', d: 'Čísla 155 a 112, resuscitace, mrtvice, popálení', items: ZDRAVI,
      h: 'Nejdřív bezpečnost, pak zavolat 155 (nebo 112) a dělat, co radí dispečer. Když člověk nedýchá normálně, stlačujte hrudník 100–120krát za minutu.',
      rules: ['Tísňová čísla: 155 záchranka, 150 hasiči, 158 policie, 156 městská policie, 112 jednotné evropské číslo.', 'Nereaguje a nedýchá normálně? Volejte 155 a stlačujte hrudník uprostřed, 100–120× za minutu do hloubky 5–6 cm, dokud nepřijede pomoc.', 'AED (automatický defibrilátor) bývá na nádražích, v obchodních centrech a na úřadech. Přístroj vás povede hlasem.', 'Mozková mrtvice: pokleslý koutek, slabost ruky, porucha řeči. Ihned volat 155 – rozhodují minuty.', 'Popáleninu chlaďte vlažnou tekoucí vodou 10–20 minut, ne ledem. Puchýře nepropichujte.', 'Silné krvácení: tlačit přímo na ránu. Dušení: 5 úderů mezi lopatky, pak Heimlichův manévr.', 'Preventivní prohlídku u praktického lékaře hradí pojišťovna jednou za 2 roky.'] },
    etiketa: { t: 'Společenské chování', d: 'Kdo zdraví první, tykání, oslovení, stolování', items: ETIKETA,
      h: 'Přednost mají starší, ženy a nadřízení: ostatní je zdraví první, oni nabízejí ruku i tykání. Oslovení patří do 5. pádu – pane Nováku, paní doktorko.',
      rules: ['Zdraví první: muž ženu, mladší staršího, podřízený nadřízeného, příchozí přítomné.', 'Ruku podává jako první žena muži, starší mladšímu, nadřízený podřízenému. Stejně je to s nabídkou tykání.', 'Oslovení je v 5. pádě: „Dobrý den, pane Nováku,“ „Vážená paní doktorko,“. V dopise jednomu člověku se píše Vy, Vám, Váš s velkým V.', 'U slavnostního stolu se příbor bere zvenku dovnitř, ubrousek patří na klín a telefon ne na stůl.', 'Spropitné v restauraci bývá kolem 10 %, když jste byli spokojení. Povinné není.', 'Květiny se dávají v lichém počtu, sudý počet patří tradičně na pohřeb.'] }
  };
  /* svátky: polovina otázek z tabulky (co si připomínáme / kdy), polovina z ostatních otázek */
  function gSv() {
    if (Math.random() < 0.4) { const i = Math.floor(Math.random() * SVATKY.length); return Object.assign({}, SVATKY[i], { o: shuffle(SVATKY[i].o), k: 'i' + i }); }
    const s = P(SV), oth = shuffle(SV.filter(x => x !== s)).slice(0, 3), wn = {};
    if (Math.random() < 0.5) {
      oth.forEach(x => { wn[x[1]] = `${x[1]} je ${x[0]}`; });
      return { t: 'svatky', task: 'Státní svátky', q: `Co si připomínáme ${s[0]}?`, o: shuffle([s[1], ...oth.map(x => x[1])]), a: s[1], k: 'n' + s[0], w: `${s[0]}: ${s[1]} – ${s[2]}.`, wn };
    }
    oth.forEach(x => { wn[x[0]] = `${x[0]} je ${x[1]}`; });
    return { t: 'svatky', task: 'Státní svátky', q: `Kdy je ${s[1]}?`, o: shuffle([s[0], ...oth.map(x => x[0])]), a: s[0], k: 'd' + s[0], w: `${s[0]}: ${s[2]}.`, wn };
  }
  TOP.svatky.gen = gSv;

  const CHS = [
    { t: 'Jak zůstat v obraze', d: 'Zprávy, dezinformace, čísla v médiích a kdo je dnes kdo', topics: ['zpravy', 'dezinfo', 'cisla', 'dnes'] },
    { t: 'Digitální svět', d: 'Umělá inteligence, podvody, stát online a nová slova', topics: ['ai', 'podvody', 'stat', 'slova', 'mladi'] },
    { t: 'Peníze a nákupy', d: 'Spoření, investice, půjčky a práva spotřebitele', topics: ['penize', 'spotreb'] },
    { t: 'Stát a společnost', d: 'Jak funguje Česko, EU a NATO, svátky a symboly', topics: ['ustava', 'eu', 'svatky'] },
    { t: 'Všeobecný přehled', d: 'Zeměpis, dějiny, věda a kultura', topics: ['cesko', 'mesta', 'svet', 'dejiny', 'svetdej', 'veda', 'kultura'] },
    { t: 'Slova a rčení', d: 'Okřídlená slova a cizí slova, která se hodí znát', topics: ['idiomy', 'cizi'] },
    { t: 'Zdraví a slušné chování', d: 'První pomoc, prevence a společenská pravidla', topics: ['zdravi', 'etiketa'] }
  ];
  /* „Co si chcete zopakovat?“ – slova, podle kterých najdeme téma */
  const KEYS = {
    zpravy: ['zpráv', 'komentář', 'titulk', 'zdroj', '=čtk', 'médi', 'novin', 'clickbait', 'čt24', 'rozhlas'],
    dezinfo: ['dezinform', 'hoax', 'řetězov', 'deepfake', 'manipul', '=fake', 'konspir', 'troll', '=boti', 'satir'],
    cisla: ['procent', 'medián', 'průměr', 'statistik', '=graf', 'průzkum', 'miliard', 'bilion', 'sleva', 'korelac'],
    dnes: ['prezident', 'premiér', 'vláda', 'vlády', 'babiš', 'okamura', 'vystrčil', 'minimální mzd', '=eet', 'dálniční', 'merz', 'trump', 'papež', 'rutte', 'kdo je kdo'],
    ai: ['umělá inteligence', 'umělou inteligenc', '=ai', 'chatgpt', 'claude', 'gemini', 'copilot', 'chatbot', 'halucin', 'prompt', 'jazykový model'],
    podvody: ['podvod', 'phishing', 'heslo', 'hesla', 'bezpečn', '=sms', 'vnuk', 'bazar', '=2fa', 'ověření ve dvou', 'ransomware', 'falešn'],
    stat: ['úřad', 'datov', 'bankovní identit', 'bankid', 'edoklad', 'občank', 'erecept', 'neschopenk', 'daňové přiznání', 'portál občana'],
    slova: ['algoritm', 'cloud', 'influencer', 'podcast', 'greenwash', 'startup', '=fomo', 'vyhoření', 'burnout', 'cookies', '=vpn', 'virální', 'nová slova'],
    mladi: ['slang', 'cringe', 'flex', '=sus', 'no cap', 'ghost', '=rizz', 'brainrot', 'generac', 'mileniál', 'boomer', 'mladí', 'mladých'],
    penize: ['peníz', 'peněz', 'finanč', 'úrok', 'inflac', '=rpsn', 'půjčk', 'investic', 'investov', '=etf', 'penzij', '=dip', 'spoření', 'rezerv', 'exekuc'],
    spotreb: ['spotřebitel', 'reklamac', 'reklamov', 'vrácení', 'vrátit zboží', 'e-shop', 'eshop', 'záruk', '=čoi', 'obchodní inspekc', 'předváděc'],
    ustava: ['ústav', 'parlament', 'sněmovn', 'senát', 'volby', 'voleb', 'kraje', 'krajů', 'ústavní soud', 'listina', 'ombudsman', '=veto'],
    eu: ['evropská unie', 'evropské unie', '=eu', '=nato', 'schengen', '=osn', '=euro', 'eurozón', 'evropská komise', 'europoslan', 'brexit'],
    svatky: ['svátk', 'svátek', 'hymn', 'státní znak', 'vlajk', '28. října', '17. listopadu', 'symbol'],
    cesko: ['česko', 'sněžk', 'vltav', 'hřensk', 'krkonoš', 'macoch', 'unesco', 'zeměpis česk'],
    mesta: ['hlavní měst', 'hlavních měst', 'metropol', 'canberr', 'ottaw', '=bern', 'ankar'],
    svet: ['zeměpis', 'everest', 'oceán', 'poušť', 'řeky', 'světadíl', 'nejvyšší hor', 'obyvatel světa'],
    dejiny: ['české dějiny', 'dějin', 'histori', '=1918', '=1968', '=1989', 'masaryk', 'havel', 'karel iv', '=hus', 'bílá hora', 'protektorát'],
    svetdej: ['světové dějiny', 'světová válka', 'světové války', 'kolumb', 'francouzská revoluce', 'studená válka', 'berlínská zeď', 'sssr'],
    veda: ['věda', 'vědy', 'fyzik', 'planet', 'vesmír', 'světl', 'antibiotik', '=kwh', 'kilowatt', '=dna', 'fotosynt', 'vitamin', '=kosti'],
    kultura: ['kultur', 'literatur', 'knih', 'hudb', 'malíř', 'obraz', 'film', 'opera', 'švejk', 'čapek', 'dvořák', 'smetana', 'umění'],
    idiomy: ['rčení', 'okřídlen', 'přísloví', 'achill', 'damokl', 'pyrrh', 'sisyf', 'danajsk', 'gordick', 'rubikon'],
    cizi: ['cizí slov', 'cizích slov', 'latin', 'de facto', 'ad hoc', 'eventuáln', 'efektivn', 'apatie', 'populism'],
    zdravi: ['zdraví', 'první pomoc', 'resuscit', '=155', '=112', 'mrtvic', 'infarkt', 'popálen', 'klíšť', 'prevenc', 'lékař'],
    etiketa: ['etiket', 'slušn', 'chování', 'tykání', 'vykání', 'pozdrav', 'stolování', 'spropitn', 'oslovení']
  };

  /* odpověď „proč ne“ u generovaných otázek (hlavní města, roky, svátky) */
  const whyNot = (it, v) => (it.wn && it.wn[v]) || '';

  /* ===================== obrázky a doplňky obrazovek ===================== */
  function hero() {
    let b = '<defs><linearGradient id="vosky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d2e4"/><stop offset="1" stop-color="#fdf2f8"/></linearGradient></defs><rect width="800" height="300" fill="url(#vosky)"/>';
    b += '<rect x="0" y="262" width="800" height="38" fill="#e6b3cf"/>';
    /* noviny */
    b += '<g transform="rotate(-6 420 150)"><rect x="322" y="58" width="196" height="160" rx="6" fill="#fffdf8" stroke="#c9a3b8" stroke-width="3"/><rect x="338" y="74" width="164" height="20" rx="3" fill="#9c2a6b"/>';
    b += [106, 118, 130, 142, 154, 166, 178, 190].map((y, i) => `<line x1="338" y1="${y}" x2="${i % 3 === 2 ? 404 : 418}" y2="${y}" stroke="#d9c6d0" stroke-width="5" stroke-linecap="round"/>`).join('');
    b += '<rect x="430" y="104" width="72" height="56" rx="4" fill="#f1d9e6"/><path d="M436 154l16-22 12 14 10-10 22 18Z" fill="#c47aa3"/><circle cx="487" cy="118" r="6" fill="#e8b04a"/>';
    b += [172, 184, 196].map(y => `<line x1="430" y1="${y}" x2="502" y2="${y}" stroke="#d9c6d0" stroke-width="5" stroke-linecap="round"/>`).join('') + '</g>';
    /* mobil s chatem */
    b += '<rect x="552" y="66" width="98" height="180" rx="16" fill="#2b2230"/><rect x="560" y="80" width="82" height="152" rx="9" fill="#fff"/>';
    b += '<rect x="568" y="92" width="52" height="22" rx="11" fill="#f1d3e4"/><text x="583" y="108" font-family="Figtree, sans-serif" font-weight="700" font-size="13" fill="#9c2a6b">AI</text>';
    b += '<rect x="586" y="122" width="48" height="18" rx="9" fill="#9c2a6b"/><rect x="568" y="148" width="62" height="18" rx="9" fill="#f1d3e4"/><rect x="580" y="174" width="54" height="18" rx="9" fill="#9c2a6b"/>';
    b += '<path d="M601 200l9 5v9c0 6-4 10-9 12-5-2-9-6-9-12v-9Z" fill="#5fb06a"/><path d="M597 212l3 3 6-7" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    /* glóbus */
    b += '<circle cx="724" cy="196" r="52" fill="#7cc6e6" stroke="#2e7da1" stroke-width="3"/><path d="M698 166c12 4 18 14 14 24s4 18 16 18M736 150c-6 10 4 16 12 14s10 14 2 22M690 214c10-2 18 6 16 16" stroke="#4f9d4f" stroke-width="12" fill="none" stroke-linecap="round"/>';
    b += '<ellipse cx="724" cy="196" rx="22" ry="52" fill="none" stroke="#2e7da1" stroke-width="2"/><line x1="672" y1="196" x2="776" y2="196" stroke="#2e7da1" stroke-width="2"/>';
    /* mince */
    b += '<g fill="#e8b04a" stroke="#b07800" stroke-width="2.5"><ellipse cx="474" cy="250" rx="26" ry="9"/><ellipse cx="474" cy="241" rx="26" ry="9"/><ellipse cx="474" cy="232" rx="26" ry="9"/></g><text x="465" y="237" font-family="Figtree, sans-serif" font-weight="700" font-size="11" fill="#8a5a00">Kč</text>';
    b += '<svg x="92" y="104" width="170" height="170" viewBox="0 0 120 120">' + mascotInner('happy') + '</svg>';
    return `<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Maskot s novinami, mobilem a glóbem">${b}</svg>`;
  }
  /* tip na dnešek: každý den jiná věta z jiného tématu */
  function homeTop() {
    refreshLive();
    const ids = Object.keys(TOP), n = typeof dayNum === 'function' ? dayNum() : Math.floor(Date.now() / 864e5);
    const id = ids[n % ids.length], T = TOP[id], r = T.rules[Math.floor(n / ids.length) % T.rules.length];
    return `<section class="card votip"><p class="small mut">${ic('spark')} Tip na dnešek · ${esc(T.t)}</p><p class="vtx">${r}</p><div class="row wrap" style="margin-top:10px;gap:8px"><button class="btn sm" data-act="voGo" data-id="${id}">${ic('next')} Procvičit téma</button><button class="pill" data-act="voHow" data-id="${id}">${ic('book')} Co vědět</button></div></section>`;
  }
  const ZDROJE = [
    ['ČT24', 'https://ct24.ceskatelevize.cz', 'zpravodajství České televize'],
    ['iROZHLAS', 'https://www.irozhlas.cz', 'zpravodajství Českého rozhlasu'],
    ['České noviny', 'https://www.ceskenoviny.cz', 'zprávy tiskové agentury ČTK'],
    ['Demagog.cz', 'https://demagog.cz', 'ověřování výroků politiků'],
    ['Manipulátoři.cz', 'https://manipulatori.cz', 'rozbory hoaxů a dezinformací'],
    ['Portál občana', 'https://portal.gov.cz', 'služby státu online'],
    ['Český statistický úřad', 'https://csu.gov.cz', 'inflace, mzdy, obyvatelstvo'],
    ['Česká národní banka', 'https://www.cnb.cz', 'úrokové sazby a kurzy']
  ];
  function sheetTop() {
    const at = LIVE && LIVE.at ? fmtD(String(LIVE.at).slice(0, 10)) : '';
    return `<section class="card voref"><h3>Kde se dozvědět víc</h3><p class="small mut">Kdo je ve funkci a kurz eura a dolaru se do aplikace stahují samy${at ? ` (naposledy ${at})` : ''}. Ostatní údaje jsou ověřené k ${fmtD(AKT.overeno)} a pravidelně se doplňují.</p><p class="small mut" style="margin-top:6px">Dobrý zvyk: důležitou zprávu si ověřit aspoň ve dvou zdrojích. Při podvodu volejte banku a policii (158), s nekalým obchodem pomůže Česká obchodní inspekce.</p><ul class="mrules">${ZDROJE.map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${esc(n)}</a> – ${esc(d)}</li>`).join('')}</ul></section>`;
  }
  /* u kapitoly se slovy odkaz na pravopis v Češtině pro dospělé */
  function chapExtra(c) {
    if (!c.topics.includes('cizi')) return '';
    return `<div class="mtopic"><div class="grow"><b>Pravopis a správné tvary</b><span class="mut small">Mě, nebo mně? Čárky, i/y, bychom – v Češtině pro dospělé.</span></div><div class="row wrap mt-acts"><button class="btn sm" data-act="subj" data-id="cd">Otevřít</button></div></div>`;
  }

  const M = build({
    id: 'vo', A: 'vo', TOP, CHS, KEYS, whyNot, hero, homeTop, sheetTop, chapExtra, elim: true, retrySame: true, noFoto: true,
    tabs: ['ohome', 'otest', 'osheet'],
    badge: () => `<span class="mbadge vob" aria-hidden="true">${ic('globe')}</span>`,
    all: () => [].concat(ZPRAVY, DEZINFO, CISLA, DNES, AI, PODVODY, STAT, SLOVA, MLADI, PENIZE, SPOTREB, USTAVA, EU, SVATKY, CESKO, SVET, DEJ_I, SWD_I, VEDA, KULTURA, IDIOMY, CIZI, ZDRAVI, ETIKETA),
    gen: { gCap, gDej, gSvetDej, gSv, gDnes },
    info: { sub: 'Pro dospělé · moderní témata a všeobecný přehled', intro: 'témat: zprávy, AI, podvody, peníze, stát, zeměpis, dějiny…', def: 'Jak zůstat v obraze a co by měl znát každý' },
    txt: { sign: 'pro dospělé', heroH: 'Být v obraze', heroP: 'Moderní témata a všeobecný přehled: zprávy a dezinformace, umělá inteligence, podvody, peníze, stát, zeměpis, dějiny, věda i kultura. U každé otázky krátké vysvětlení.', how: 'Co vědět', hintH: 'Nápověda', now: 'Teď opakuji: ', whereH: 'Co si chcete zopakovat?', whereP: 'Napište téma (třeba „podvody“, „hlavní města“, „inflace“, „AI“) a aplikace ho najde.', ph: 'např. hlavní města', empty: 'Napište, co chcete zopakovat.', found: 'Myslíte tohle? Klepněte na téma:', testAll: 'Velký test všeobecného přehledu', testH: 'Test: Být v obraze', sheetH: 'Tahák: Být v obraze', sheetTab: 'Tahák', sheetP: 'Nejdůležitější fakta ze všech témat na jednom místě.' }
  });
  /* pro testy a ladění: čerstvé údaje ze serveru */
  M.live = { get: () => LIVE, set: v => { LIVE = v; }, refresh: refreshLive, pool: dnesPool };
  return M;
})();
