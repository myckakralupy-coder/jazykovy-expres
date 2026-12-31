/* Rodinný expres – Výživa: obsah. Vlastní shrnutí podcastu Institutu moderní výživy (IMV), u každého tématu platí nejnovější díl.
   Poslední sloupec u dílu: c = přečtený celý přepis, v = velká část, s = výtah celého přepisu, t = díl nemá titulky, prázdné = zatím jen název.
   Limity ověřené u EFSA: vitamin D 100 µg (4 000 IU), hořčík z doplňků 250 mg, zinek 25 mg, kofein 400 mg denně a u dětí 3 mg na kilo.
   Dětem se neukazují dávky doplňků, hubnutí ani alkohol. */
'use strict';
const VyzData = (() => {
  const { bank, fixed } = QUIZ;
  /* ===================== díly podcastu: číslo, video, datum, název, co je přečtené ===================== */
  const DILY = [
    ['S4#10', 'JlVpz0doI9g', '2026-12', 'Vánoční speciál! Výživáři bez filtru: Jak hřešíme a co nás štve?', 'v'],
    ['S4#09', 'sCd1voVmzzo', '2026-12', 'Aleš Lamka, jak ho neznáte: 0 dní volna, kritika a doping', ''],
    ['S4#08', 'adudA-Ywk-8', '2026-11', 'Jak zvýšit přirozenou produkci GLP-1? Vše o inkretinech!', 'c'],
    ['S4#07', 'l_q1w-tL9Ro', '2026-11', 'MUDr. Tomáš Kaštovský: Nepodceňujte prevenci!', 'v'],
    ['S4#06', 'OZ7cdCm2tjI', '2026-11', 'Mgr. Jindřich Čech: Jaké léčivé rostliny fungují a které mohou škodit?', 's'],
    ['S4#05', '3wLpgam3y-I', '2026-10', 'Kreatin: největší mýty a benefity', 'c'],
    ['S4#04', 'PlAwpqcjMSY', '2026-10', 'Ing. Jitka Götzová: Jíme jedy? Pravda o pesticidech a bezpečnosti potravin', 'v'],
    ['S4#03', 'hEJm5ZAO68g', '2026-10', 'Kdy jíst? Snídaně, večeře, noční směny a půsty', 's'],
    ['S4#02', 'g9I9eNcOJ_w', '2026-10', 'MUDr. Tomáš Šebek: Největší lifehack jsou vztahy', ''],
    ['S4#01', 'ohW3H6E6XYs', '2026-09', 'Škodí proteiny zdraví a zkracují život?', 'c'],
    ['S3#42', 'ZKuq8t7ojZs', '2026-06', 'Závěr 3. série: co bude dál?', ''],
    ['S3#41', 'veHBlS5StBg', '2026-06', 'Jak se vyznat ve vědě? Jedna studie revoluci nedělá', ''],
    ['S3#40', '6DH8buTzeNE', '2026-06', 'MUDr. Michal Čierny: zanikne bariatrická a metabolická chirurgie kvůli Ozempicu?', ''],
    ['S3#39', 'QqvihY97K6o', '2026-06', 'Prof. Aleš Stuchlík: jak si stresem neničit zdraví', ''],
    ['S3#38', 'whClGA8DN1k', '2026-05', 'PCOS je nyní PMOS: Nový název lépe odráží, co ženy skutečně trápí', ''],
    ['S3#37', 'qn_p0omPd1Y', '2026-05', 'Jan Krasinský: Neexistuje věc, která vám jen pomůže a nic si nevezme', ''],
    ['S3#36', 'GPoJkGefH0w', '2026-05', 'Tlak na výkon, únava a stres. Jak pečovat o zdraví mozku', 's'],
    ['S3#35', 'kbCAKoYt-xA', '2026-04', 'Oxaláty a antinutriční látky ve stravě', 'v'],
    ['S3#34', 'oLnc-f83T38', '2026-04', 'Tady Jánko: Peptidy, černý trh a lidé jako pokusné krysy', ''],
    ['S3#33', 'wOB4-qrmj1A', '2026-04', 'Jubilejní 100. epizoda: Největší mýty a novinky o hubnutí!', 's'],
    ['S3#32', 'vqeuZ_qvZao', '2026-03', 'Děti nepotřebují cukr v lahvi. Andrea Mokrejšová o dětské a sportovní výživě', 's'],
    ['S3#31', 'ffydV1O8_iA', '2026-03', 'Musíme jít při hubnutí pod bazál?', ''],
    ['S3#30', 'hvaDmyJYuwA', '2026-03', 'Cyril Děckař: Dětská obezita, očkování a nejčastější chyby rodičů', ''],
    ['S3#29', 'oLKaDiFctx8', '2026-03', 'Autofágie a půsty: zdraví, hubnutí a dlouhověkost', 'v'],
    ['S3#28', '2A_LxaSqBjs', '2026-03', 'Monika Řežábková: spalovače tuku jsou kravina!', 's'],
    ['S3#27', 'g-mmZj1hC38', '2026-02', 'Jakub Štěpánek: jedna intenzivní série pro maximální růst svalů nestačí', 'v'],
    ['S3#26', 'KRFsaHUsgLo', '2026-02', 'Ženské hormonální zdraví: perimenopauza a menopauza', 's'],
    ['S3#25', 'xKen5H0qX9A', '2026-01', 'Mohou za moderní nemoci moderní výživová doporučení?', 'v'],
    ['S3#24', 'CS26Vo6CIOg', '2026-01', 'Jak posílit imunitu životním stylem?', 's'],
    ['S3#23', 'p_TOM-3Sb6k', '2025-12', 'Pohyb, strava a spánek: Jak vypadá náš životní styl?', 'v'],
    ['S3#22', 'CmvWNi5Urok', '2025-12', 'Hořčík, omega-3, vitamín D: Jaké suplementy užíváme, kolik a proč?', 'c'],
    ['S3#21', 'YgrLBrgYxgs', '2025', 'Jiří Vacek: Do fitka mi chodí zničení lidé. O tréninku, výživě a kulturistice', ''],
    ['S3#20', 'x-G3YJTqBJ4', '2025', 'Šachista, hrobník a zápasník MMA David Dvořák', ''],
    ['S3#19', 'YONgCBb9NrI', '2025-11', 'Střevní mikrobiom: Všechno, co jste chtěli vědět, s Martinem Harantou', 'v'],
    ['S3#18', 'Yjv_XWwBIjk', '2025', 'Tuky a srdce: Opravdu vysoký cholesterol nevadí?', 's'],
    ['S3#17', 'qkrVg0npPhA', '2025', 'David Erban: Mýty o výživě a potravinách', 'v'],
    ['S3#16', 'JvX2i86jaWo', '2025', 'Ozempic a spol. Všechno, co jste chtěli vědět, s MUDr. Kunovou', ''],
    ['S3#15', 'fhSDiAVgyYU', '2025-10', 'Potravinové alergie a intolerance: Histamin, laktóza, lepek, ABKM a další', 'v'],
    ['S3#14', 'Pyq3b_m0RbA', '2025', 'Honza Tobiška: Sportovní výživa v týmových sportech', ''],
    ['S3#13', 'vooQ_Jts2Sw', '2025-09', 'Zánětlivost: Jak snížit chronický zánět v těle?', 'v'],
    ['S3#12', 'Ri8aw9KpNcE', '2025', 'Cukr, fruktóza, glykemické špičky & Glucose Goddess', 's'],
    ['S3#11', 'ndUUassNM-k', '2025', 'Selinger & Košťálová: novela vyhlášky o školním stravování', ''],
    ['S3#10', 'ds0ZvLpzC48', '2025', 'Ultimátní díl o éčkách', 'v'],
    ['S3#09', 'D391UNBUzFQ', '2025', 'Jaroslav Pecka: silový trénink, výživa a suplementy', ''],
    ['S3#08', '_QW800Odw8Y', '2025', 'Lucie Guilleminot: výživa dětí', ''],
    ['S3#07', 'FFuRd-pDU1E', '2025', 'Lucie Guilleminot: výživa těhotných a kojících žen', ''],
    ['S3#06', '2ydU_0N2zpE', '2025-07', 'Ultimátní díl o kvalitě vody', 'v'],
    ['S3#05', '6jvivmXiNW8', '2025', 'Ultimátní díl o pitném režimu', 's'],
    ['S3#04', 'sOAzQ0N7ops', '2025', 'Markéta Gajdošová: stravovací vzorce, PPP, emoční jedení a RED-S', ''],
    ['S3#03', '0WvWCSwMDH8', '2025', 'Strava na cestách a dovolených', ''],
    ['S3#02', 'LaYEw6r70Bw', '2025', 'MUDr. Jan Hiblbauer: doping, TRT a hormonální zdraví', ''],
    ['S3#01', 'R3jn5m2KWRg', '2025', 'Proteinové potraviny: superpotraviny nebo marketingový tahák?', 'v'],
    ['S3#00', 'h8ppJdvZmNE', '2025', 'Úvod do 3. série', ''],
    ['#67', '16cZJAqjqyo', '2024-12', 'Martin Snášel: chiropraktici a online trenéři', ''],
    ['#66', 'I9hyvXAkVqk', '2024', 'MUDr. Evžen Machytka: proč obézním diety nefungují?', ''],
    ['#65', '9FLnzqo2FyE', '2024-12', 'Kolagen a kloubní výživa', 'c'],
    ['#64', '_4M7WF2WP3Y', '2024', 'Ukazatele zdraví: jaké má smysl sledovat?', 'v'],
    ['#63', 'yKuGsyJo-FQ', '2024', 'Ultimátní díl o vláknině', 's'],
    ['#62', 'mfDeCRJ7HzQ', '2024', 'Zelené potraviny: detoxikují nás, nebo peněženku?', 's'],
    ['#61', 'YD5Tyle_sg8', '2024-09', 'Martin Haranta: vše o mikrobiomu a probiotikách', ''],
    ['', 'KvUmjNmszkk', '2019', 'Moderní výživa: mýty proti faktům', ''],
    ['', '10-_fgmMhTc', '2020', 'Influenceři a dezinformace ve výživě', ''],
    ['', 'OnSOUrhk2U0', '2020', 'Výživa a imunita: vitamin C a D', ''],
    ['', 'CpnQyHKp_bE', '2020', 'Veganství: reálný pohled', ''],
    ['', 'rTg57hWCsQc', '2021', 'Hubnoucí káva: shrnutí kauzy', ''],
    ['', '8nybfMoTgpM', '2021', 'Fyzioterapeut Pavel Křivan: baňky a akupunktura', ''],
    ['', 'rSjH23psKdk', '2021', 'Mýty o hubnutí: pod bazál a metabolismus', ''],
    ['', 'LkvcAdx5PV4', '2021', 'Umělá sladidla', ''],
    ['', 'e0-Ff-MOQDo', '2021', 'Soud s výrobcem alkalické vody', ''],
    ['', 'OAgT3LzVj3s', '2021', 'Kratom', ''],
    ['', 'shE7Y0hZJC4', '2021', 'Lze v dietě pálit tuk přidáním kalorií?', ''],
    ['', '3p4ugm3GaKQ', '2021', 'Varování před drastickými jídelníčky', ''],
    ['', 'oAjNb8xGAt4', '2021', 'Detoxy a dezinformace o výživě', ''],
    ['', 'z-th-0PLrSU', '2021', 'Mýty a fakta o kreatinu', ''],
    ['', 'O2ojyIv_Epc', '2021', 'Půsty a přerušované hladovění', ''],
    ['', 'KLsRyV9SWW8', '2022', 'Novoroční předsevzetí a návyky', ''],
    ['', 'P0ZJrpYalZg', '2022', 'Reálný pohled na obezitu', ''],
    ['', 'l-oWqkzemmI', '2022', 'Spánek jako nejvíce podceňovaný faktor', ''],
    ['', 'RvK0P56gEHc', '2022', 'Jak se orientovat v informačním chaosu', ''],
    ['', 'aJtwxrH1kpc', '2022', 'Eva Kraus: návrat do formy po porodu', ''],
    ['', 'dkmjOp8mBog', '2022', 'Výživa při apokalypse', ''],
    ['', 'q9n_TatlYqc', '2022', 'Adam Ondra', ''],
    ['', 'IBJzoOPwSQU', '2022', 'Jak zhubnout a hmotnost si udržet?', ''],
    ['', 'lhscpgRt6dA', '2022', 'Fitclan', ''],
    ['', 'FTlIRWF_NiQ', '2023', 'Sabina Doležalová: dřepy', ''],
    ['', '3ziTtZiuJKI', '2023', 'Speciál o kauze SARMS', ''],
    ['', 'na1nC9foKv4', '2023', 'Suplementace vitamínů: nezbytnost, nebo drahá moč?', 't'],
    ['', 'J-NM4trRW8A', '2023', 'Lepek a pšenice: zalepí nám střeva?', ''],
    ['', 'iVjjvCUgp44', '2023', 'MasterChef Besky', ''],
    ['', 'FCqPb97roE4', '2023', 'Jiří Procházka', ''],
    ['', '66I0JxhQuqE', '2023', 'Ultimátní díl o bílkovinách', ''],
    ['', 'dEJrRdblSYQ', '2023', 'Kerolajna a kauza játra', ''],
    ['', 'HXCL55m00bs', '2023', 'Tuky a oleje: na čem smažit?', 't'],
    ['', 'Oi7hgmXfF_E', '2023', 'Petr Havlíček', ''],
    ['', 'CN9Wt6A_xm8', '2023', 'Umělá sladidla: mikrobiom, DNA, rakovina?', ''],
    ['', 'FPP3-rS9Xjo', '2023', '10 důvodů, proč nehubnete', ''],
    ['', 'RTLWCWxUh0A', '2023', 'Patrik Kincl', ''],
    ['', 'paxOoEFlj1o', '2023', 'Jak zvýšit hladinu testosteronu? Fungují testosteron boostery?', ''],
    ['', 'OkMftOqUvQU', '2023', 'Mýty o mléčných výrobcích', ''],
    ['', 'glXSKwCcceM', '2023', 'Ultimátní díl o sacharidech', ''],
    ['', 'WxpQkR1PV7g', '2023', 'Ketogenní diety', ''],
    ['', 'Req2nSTsBas', '2023', 'Pavlis Vacek', ''],
    ['', '36q7fIpj1Zo', '2023', 'Prime a energetické nápoje', 'v'],
    ['', 'fkFfn9TlvtM', '2023', 'Jan Stuparič: vytrvalostní sporty a suplementy', ''],
    ['', 'SlXWoALzoWU', '2023', 'Vánoční speciál 2023', ''],
    ['#46', 'NubWQmaUhe0', '2024-01', 'Ultimátní díl o soli', 'v'],
    ['#47', 'yO-EqtGC_1A', '2024', 'Populární diety a jídelníčky celebrit', ''],
    ['#48', '68YwswIKLmQ', '2024', 'Reagujeme na dokumenty na Netflixu', ''],
    ['#49', 'e61Biw_kpF4', '2024', 'Šárka Knížková: výživa sportujících dětí', 'v'],
    ['#50', '4pJbDd9pTb0', '2024', 'Vysvětlujeme 50 mýtů o výživě', 'c'],
    ['#51', 'PKIf9gcMq3c', '2024', 'Nejefektivnější a nejpřeceňovanější suplementy', 'c'],
    ['#52', 'Z9KvrGzSk3I', '2024', 'Gabriela Soukalová', ''],
    ['#53', 'Jgu8kDL4xJU', '2024', 'Carnivore dieta', ''],
    ['#54', 'ch8FcOw2Tas', '2024', 'Tereza Vágnerová: rakovinu nejde vyhladovět', ''],
    ['#55', '1n0Dupe10c0', '2024', 'Rostlinná strava', ''],
    ['#56', 'eSgECeegkLo', '2024-06', 'Alkohol', 'v'],
    ['#57', 'meN7Y05zPxY', '2024', 'Michal Radar Vrátný', ''],
    ['#58', 'G9Tys1hP4gE', '2024', 'Moderní hubnutí: index sytosti a 10 000 kroků', ''],
    ['#59', 'QZZk4zZjLwY', '2024', 'Martin Franc: zmlsané dějiny', ''],
    ['#60', 'ICfXixnnWWY', '2024', 'René Vlasák: gynoidní obezita, otoky, lipedém', '']
  ];

  /* ===================== témata =====================
     n název, k věta na kartu, h hlavní sdělení, b co platí, my [tvrzení, 1 pravda / 0 mýtus, proč], drv [dřív, teď], zk co zkusit, of jiný pohled, w pomůcky,
     d díly, dl odkaz do Fitness, ad jen dospělí, kid jiné znění pro děti, sen a zen řádek navíc pro starší a pro ženy po padesátce */
  const SK = [['zaklad', 'Co jíst', 'talíř, bílkoviny, cukr a sůl'], ['den', 'Celý den', 'kdy jíst, káva a spánek'], ['telo', 'Tělo', 'síla, nemoc a prohlídky'], ['kuch', 'Kuchyň a děti', 'svačina a bezpečné jídlo']];
  const TEM = [
    { id: 'talir', g: 'zaklad', n: 'Talíř', k: 'Půlka zeleniny, čtvrtka bílkovin', w: ['talir'], d: ['S4#10', 'S3#25'],
      h: 'Jez hlavně opravdové jídlo. Dokonalý jídelníček nepotřebuješ.',
      b: ['Půlka talíře <b>zelenina a ovoce</b>, čtvrtka <b>bílkoviny</b>, čtvrtka <b>příloha</b>, nejlíp celozrnná.', 'Zeleniny a ovoce aspoň <b>400 g</b> denně, líp 600 g.', 'Luštěniny několikrát týdně, hrst ořechů denně, ryba <b>dvakrát týdně</b>.', 'Červené maso do <b>500 g týdně</b>, uzeniny co nejmíň.', 'Fast food jednou dvakrát do měsíce nic nezkazí. Rozhoduje, jak jíš celý rok.'],
      my: ['Nová americká pyramida obrátila výživu naruby.', 0, 'Obrázek ano, text skoro ne. Nasycené tuky zůstaly do 10 % a celozrnné porce taky. Hlavní novinka je víc bílkovin.'],
      zk: 'Dej si dnes zeleninu i k večeři.' },
    { id: 'bilk', g: 'zaklad', n: 'Bílkoviny', k: '1,2 až 1,6 g na kilo váhy', w: ['bilk'], d: ['S4#01', 'S3#01', '#50'],
      h: 'Do každého jídla něco s bílkovinou. Zasytí a drží svaly.',
      b: ['Dospělému prospívá <b>1,2–1,6 g na kilo váhy</b> denně. Při 80 kilech je to 96 až 128 g.', 'Kdo posiluje, má <b>1,6–2,1 g</b>. Víc už svaly nepřidá.', 'Rozděl to na porce po <b>20–40 g</b>. Tělo ale využije i větší.', 'Rostlinné bílkoviny fungují taky, jen jich je potřeba víc a střídat je: luštěniny, obiloviny, ořechy, sóju.', 'Nápis „protein“ znamená jen to, že je z bílkovin 12 % energie. Obyčejný skyr nebo cottage jich mívá stejně a stojí míň.'],
      sen: 'Po šedesátce neklesej pod <b>1 g na kilo</b>, líp 1,2 až 2 g. Svaly pak mizí pomaleji.',
      drv: ['Stačí 0,8 g na kilo.', '1,2–1,6 g na kilo. Osm desetin je minimum, ne ideál.'],
      my: ['Bílkoviny ničí ledviny.', 0, 'Zdravým ledvinám nevadí. S nemocnými platí, co řekne lékař.'],
      zk: 'Přidej k příští svačině tvaroh, skyr, vejce nebo šunku.', of: 'Evropský úřad EFSA má jako základ 0,83 g na kilo. IMV a nová americká doporučení z roku 2026 jdou výš.',
      kid: { k: 'Ke každému jídlu trochu', w: ['svac'], h: 'Rosteš, tak ke každému jídlu něco s bílkovinou.', drv: null, of: null, b: ['Mléko, jogurt, tvaroh, sýr, vejce, maso, ryba, luštěniny.', 'Nic nepočítej. Když máš hlad, jez.', 'Proteinový prášek do šestnácti nepotřebuješ. V jídle je k bílkovinám navíc vápník a železo.', 'Proteinová sušenka je pořád sušenka. Na prvním místě ve složení má cukr.'], zk: 'Dej si k svačině sýr, vejce nebo jogurt.' } },
    { id: 'vlak', g: 'zaklad', n: 'Vláknina a střeva', k: '30 g denně, chybí skoro všem', w: ['vlak'], d: ['S3#35', 'S3#19', '#63'],
      h: 'Třicet gramů vlákniny denně. Chybí skoro každému.',
      b: ['Nejvíc jí mají luštěniny, vločky, celozrnný chléb, ovoce, ořechy a semínka.', 'Přidávej po troškách a víc u toho pij. Jinak nadýmá.', 'Kdo jí vlákniny hodně, má asi <b>o čtvrtinu míň</b> nemocí srdce.', 'Střevům dělá dobře pestrost, barevná zelenina, jogurt, kefír, kysané zelí, pohyb a spánek.', 'Po antibiotikách hlavně vláknina a jogurt. Probiotikum jen takové, které je vyzkoušené spolu s antibiotiky.'],
      my: ['Špenát, mandle a řepa jsou kvůli oxalátům jed.', 0, 'Zdravému v běžném množství nevadí. Hlídat se mají lidé s ledvinovými kameny nebo nemocnými ledvinami.'],
      zk: 'Vyměň dnes jedno bílé pečivo za celozrnné.',
      kid: { k: 'Jablko, vločky, luštěniny', h: 'Vláknina krmí hodné bakterie ve střevech.', b: ['Ve třinácti ti stačí kolem <b>18 g</b> denně.', 'Jablko má asi 4 g, miska vloček 6 g, talíř čočky 10 g.', 'Bílý rohlík není jed. Jen ho občas vyměň za celozrnný.', 'Těsně před tréninkem luštěniny ne, v břiše by se praly.'], zk: 'Sněz dnes jablko i se slupkou.' } },
    { id: 'tuky', g: 'zaklad', n: 'Tuky a cholesterol', k: 'Ryby, olivový a řepkový olej', w: ['vymen'], d: ['S3#18', 'S3#13', '#50'],
      h: 'Míň másla a tučného masa, víc ryb, oleje a ořechů.',
      b: ['První volba je extra panenský <b>olivový olej</b>, hned po něm <b>řepkový</b>. Ten je i na smažení.', 'Nasycené tuky (máslo, sádlo, tučné maso, kokos, palma) drž do <b>10 %</b> energie. S vyšším rizikem pro srdce do 7 %.', 'Vejce zdravým lidem nevadí ani se žloutkem.', 'Vysoký <b>LDL cholesterol</b> cévám opravdu škodí. Sráží ho lepší tuky, vláknina, pohyb, a když to nestačí, léky.', 'Statiny nevysazuj podle internetu. Domluv se s lékařem.'],
      my: ['Řepkový olej je toxický.', 0, 'Není. Má málo nasycených tuků a k tomu rostlinné omega-3. Vadí až olej přepálený.'],
      zk: 'Dej si tento týden dvakrát rybu. Klidně sardinky z plechovky.',
      kid: { k: 'Ryba, ořechy, dobrý olej', h: 'Dobrý tuk je v rybě, ořeších a oleji.', b: ['Tvůj mozek si staví i z tuku. Nejvíc se mu hodí ten z ryb.', 'Ryba <b>dvakrát týdně</b>. Počítají se i sardinky.', 'Hrst ořechů je lepší svačina než brambůrky.', 'Smažené občas ano, každý den ne.'], zk: 'Vyměň dnes brambůrky za ořechy.' } },
    { id: 'cukr', g: 'zaklad', n: 'Cukr a sladidla', k: 'Nejvíc se ho vypije', w: ['piti'], d: ['S4#08', 'S3#12', '#50'],
      h: 'Nejvíc cukru se vypije. Začni u pití.',
      b: ['Půllitr koly má <b>53 g cukru</b>, asi 13 kostek. Džus je na tom podobně.', 'Ovoce jez. Má málo cukru a k němu vlákninu.', 'Že cukr v krvi po jídle stoupne, je u zdravých normální. Senzor na kůži nepotřebuješ.', 'Pomáhá pořadí: nejdřív zelenina a bílkovina, příloha nakonec. A po jídle <b>10–20 minut chůze</b>.', 'Sladidla inzulin u lidí prakticky nezvedají. Zero je lepší než sladká kola, nejlepší je voda.'],
      my: ['Po cukru jsou děti divoké.', 0, 'V pokusech, kde nikdo nevěděl, kdo cukr dostal, se rozdíl neukázal. Divoká je oslava.'],
      zk: 'Vyměň dnes jeden sladký nápoj za vodu.', of: 'WHO (2023) sladidla na hubnutí nedoporučuje. IMV je bere jako přechod od sladkých limonád k vodě.',
      kid: { of: null, b: ['Půllitr koly má <b>53 g cukru</b>, asi 13 kostek. Ledový čaj polovinu.', 'Sladké ti dá energii jen na chvilku. Na trénink vydrží jídlo.', 'Ovoce je v pohodě a sladkost občas taky. Nic není zakázané.', 'Med je skoro totéž co cukr.'] } },
    { id: 'piti', g: 'zaklad', n: 'Pití', k: 'Voda z kohoutku stačí', w: ['moc'], d: ['S3#06', 'S3#05'],
      h: 'Voda z kohoutku stačí. Moč má být světle žlutá.',
      b: ['Ženy kolem <b>2 litrů</b>, muži <b>2,5 litru</b> denně i s vodou z jídla. V horku a při sportu víc.', 'Počítá se i káva, čaj, mléko a perlivá voda.', 'Kohoutková voda je v Česku přísně hlídaná. V balené bývá mnohem víc mikroplastů.', 'Při sportu nad hodinu ionťák nebo <b>džus napůl s vodou</b>. Na kratší trénink stačí voda.', 'Hodně slané minerálky jen do <b>0,3 l</b> denně.'],
      sen: 'Žízeň po sedmdesátce přichází pozdě. Pij <b>podle hodin</b>: sklenici ke každému jídlu a jednu mezi nimi.',
      my: ['Alkalická voda odkyselí tělo.', 0, 'Kyselost si tělo hlídá samo a velmi přesně. Ušetříš, když ji nekoupíš.'],
      zk: 'Nalij si teď sklenici vody a vypij ji.', of: 'Máš vlastní studnu? Pro tu tohle neplatí, nech si udělat rozbor vody.',
      kid: { of: null, b: ['Napij se dřív, než máš žízeň. Do školy si vezmi lahev.', 'Na trénink do hodiny stačí voda.', 'Dlouhý zápas: džus napůl s vodou.', 'V horku si dělej pauzy ve stínu. Děti se přehřejí rychleji než dospělí.'] } },
    { id: 'sul', g: 'zaklad', n: 'Sůl a tlak', k: 'Lžička denně, zbytek je schovaný', w: ['sulk', 'tlak'], d: ['S3#25', '#64', '#46'],
      h: 'Stačí lžička soli denně. Většina je schovaná v hotovém jídle.',
      b: ['Doporučuje se <b>5 až 6 g</b>. Čeští muži snědí kolem 15 g, ženy kolem 10 g.', 'Tři čtvrtiny soli jsou v pečivu, uzeninách, sýrech a polévkách ze sáčku.', 'Nejdřív ochutnej, potom sol. Jazyk si na míň soli zvykne za pár týdnů.', 'Himálajská i keltská je pořád sůl.', 'Tlak snižuje míň soli, víc zeleniny, shozená kila a výdrže: <b>prkno</b> a <b>sed u zdi</b>.'],
      my: ['Sůl nevadí, jen jí jíme málo.', 0, 'Z běžného jídla chybí sodík málokomu. Nadbytek má většina Čechů.'],
      zk: 'Dnes nic nedosoluj, dokud to neochutnáš.', of: 'Víc soli potřebuje jen ten, kdo hodiny dře v horku nebo závodí.',
      kid: { w: ['sulk'], of: null, k: 'Schovává se v hotovém jídle', b: ['Stačí <b>jedna lžička</b> denně. Většinu sníš, aniž bys viděl slánku.', 'Nejvíc soli má polévka ze sáčku, uzenina, brambůrky a fast food.', 'Nejdřív ochutnej, potom sol.', 'Himálajská sůl je růžová, ale pořád sůl.'] } },

    { id: 'kdy', g: 'den', n: 'Kdy jíst a půsty', k: 'Hodina jen trochu', w: ['hod'], d: ['S4#10', 'S4#03', 'S3#29'],
      h: 'Rozhoduje, co a kolik jíš. Hodina jen trochu.',
      b: ['Pravidelnost je víc než přesný čas. Rozházené víkendy srdci nesvědčí.', 'Večeři dej <b>2–3 hodiny před spaním</b> a ne obří.', 'Snídat nemusíš. Když tě ale bez snídaně honí mlsná, dej si ji, a s bílkovinou.', 'Po páté odpoledne se jí úplně normálně.', 'Půst je jen jiný způsob, jak sníst míň. Hubne se u něj <b>stejně</b> jako u obyčejného ubrání.'],
      drv: ['Snídaně je nejdůležitější jídlo dne.', 'Snídaně je na tobě.'],
      my: ['Po 16 hodinách bez jídla se zapne úklid buněk.', 0, 'U lidí to takhle nefunguje. Slabé změny jsou vidět až po dni a déle a přínos pro zdraví zatím nikdo neprokázal.'],
      zk: 'Zkus zítra večeřet aspoň dvě hodiny před spaním.', of: 'Půsty nejsou pro děti, těhotné, seniory, lidi s poruchou příjmu jídla a pro ty, kdo berou léky na cukrovku.',
      kid: { n: 'Kdy jíst', k: 'Pravidelně a dost', h: 'Jez pravidelně. Kdo roste, nehladoví.', drv: null, of: null, b: ['Snídaně, svačina, oběd, svačina, večeře. Nic nevynechávej.', 'Dvě hodiny před tréninkem lehké jídlo, těsně před ním třeba banán.', 'Velkou večeři dej aspoň dvě hodiny před spaním.', 'Půsty nejsou pro děti. Vzaly by ti energii na růst.'], my: ['Jíst po páté odpoledne se nemá.', 0, 'Hodiny na jídlo žaludek nezná. Jen si nedávej obří večeři těsně před spaním.'], zk: 'Připrav si večer svačinu na zítra.' } },
    { id: 'kofein', g: 'den', n: 'Káva a energeťáky', k: 'Káva včas, energeťák dětem ne', w: ['hod'], d: ['S3#36', '#51', '36q7fIpj1Zo'],
      h: 'Káva ano, ale včas. Energeťáky dětem ne.',
      b: ['Dospělý do <b>400 mg</b> kofeinu denně. To jsou tři až čtyři kávy.', 'Poslední káva <b>9 hodin</b> před spaním, energeťák nebo nakopávač <b>13 hodin</b>.', 'Kofein ukrojí z noci v průměru 45 minut spánku.', 'Půllitrový energeťák má až 50 g cukru a kolem 150 mg kofeinu.', 'Káva se počítá do pití a neodvodňuje.'],
      drv: ['Kávu 6 hodin před spaním.', 'Kávu 9 hodin, energeťák 13 hodin.'],
      my: ['Energeťák doplní energii.', 0, 'Jen zamaskuje únavu a zhorší spánek. Druhý den je únava větší a saháš po dalším.'],
      zk: 'Najdi si nahoře, do kdy je tvoje poslední káva.', of: 'Limity jsou od EFSA (2015): dospělí 400 mg denně a nejvýš 200 mg najednou, těhotné 200 mg denně, děti 3 mg na kilo váhy.',
      kid: { i: 'energ', n: 'Energeťáky', k: 'Půjčka ze zítřka', w: ['piti'], h: 'Energeťák ti energii nedá. Půjčí si ji ze zítřka.', drv: null, of: null, b: ['Zamaskuje únavu, zkazí spánek a ráno jsi na tom hůř.', 'Velká plechovka má asi <b>150 mg kofeinu</b>. To je pro třináctiletého celý denní strop najednou.', 'K tomu až 50 g cukru.', 'Bušení srdce, bolest břicha a hlavy nebo úzkost po něm nejsou náhoda.', 'Na únavu pomůže spánek, voda, jídlo a pohyb.'], my: ['Prime je lepší než voda.', 0, 'Skoro nemá sodík ani cukr, takže po sportu nic navíc nedoplní. Voda udělá totéž a je skoro zadarmo.'], zk: 'Až budeš unavený, zkus nejdřív sklenici vody a deset minut venku.' } },
    { id: 'alk', g: 'den', n: 'Alkohol', k: 'Zdravé množství je nula', w: ['piti'], ad: 1, d: ['S4#10', 'S3#25', '#56'],
      h: 'Zdravé množství je nula. Každá sklenička navíc něco stojí.',
      b: ['Jedna denně zvedne riziko nemocí jen trochu, dvě o <b>7 %</b>, pět o <b>37 %</b>.', 'Rizikové pití začíná u mužů nad <b>2 piva</b>, u žen nad <b>1 pivo</b> denně.', 'Láhev suchého vína má asi <b>500 kcal</b>. Čtyři plzně jako dva litry koly.', 'Usneš rychleji, ale spíš hůř. Slabší je i imunita a regenerace.', 'Když slavíš: předem se pořádně najez, mezi skleničky dej vodu, míchané nápoje a panáky vynech.'],
      my: ['Sklenička červeného je dobrá na srdce.', 0, 'Není. Mírní pijáci jen žijí celkově zdravěji. Účinných látek je v červeném tak málo, že by bylo potřeba stovek sklenic.'],
      zk: 'Na každou skleničku vypij i sklenici vody.', of: 'Stejně to vidí WHO: bezpečná dávka alkoholu neexistuje. Když s pitím nejde přestat, poradí zdarma Národní linka pro odvykání 800 350 000.' },
    { id: 'spanek', g: 'den', n: 'Spánek a hlava', k: 'Podceňujeme ho nejvíc', w: ['hod'], d: ['S4#10', 'S4#07', 'S3#36', 'S3#23'], dl: ['dech', 'Zklidnit se dechem ve Fitness'],
      h: 'Spánek podceňujeme nejvíc. A přitom nic nestojí.',
      b: ['Dospělý <b>7 až 9 hodin</b>, ve všední den i o víkendu podobně.', 'Po čtyřech hodinách spánku sníš druhý den asi o <b>500 kcal</b> víc.', 'Hodinu před spaním ztlum světla a odlož mobil. Těžký trénink skonči dřív.', 'Na stres zabírá příroda, lidi, koníček a pět minut dýchání do břicha.', 'Hlavě svědčí ryby, ořechy, olivový olej, pohyb a taky čištění zubů.'],
      sen: 'Krátké zdřímnutí po obědě je v pořádku.',
      my: ['Prášky na spaní spánek spraví.', 0, 'Na pár dní pomůžou. Při delším braní je spánek horší a bez nich to nejde. Vysazuj je jen s lékařem.'],
      zk: 'Urči si, v kolik dnes odložíš telefon.',
      kid: { k: 'Ve spánku rosteš', h: 'Ve spánku rosteš a mozek si ukládá, co ses učil.', b: ['Ve třinácti potřebuješ <b>8 až 10 hodin</b>.', 'Choď spát každý den skoro ve stejnou dobu.', 'Hodinu před spaním mobil ztlum nebo odlož.', 'Nevyspaný máš větší chuť na sladké a pomalejší postřeh.'], my: ['Spánek jde dohnat o víkendu.', 0, 'Trochu ano, celý ne. Tělo má nejradši podobný čas každý den.'], zk: 'Dej dnes mobil na noc mimo postel.' } },

    { id: 'hub', g: 'telo', n: 'Hubnutí', k: 'Žádné kouzlo, jen míň energie', w: ['trid'], ad: 1, d: ['S4#08', 'S3#33', '#50'], dl: ['jidlo', 'Porce a jídelníček ve Fitness'],
      h: 'Hubne ten, kdo jí míň, než spálí. Cest je víc, kouzlo není žádné.',
      b: ['Vyber způsob, který vydržíš rok. Nízkosacharidově i nízkotučně zhubneš <b>stejně</b>, když sníš stejně.', 'Posiluj a jez dost bílkovin. Jinak mizí i svaly.', 'Zasytí hlavně bílkoviny, zelenina a vláknina.', 'Mezi dvacítkou a šedesátkou se metabolismus skoro nemění. Mění se to, kolik se hýbeš.', 'Léky na hubnutí fungují, ale patří k lékaři, k posilování a k bílkovinám. Po vysazení se kila vracejí.'],
      sen: 'Po šedesátipětce nehubni bez lékaře. Ubývaly by hlavně svaly.',
      my: ['Mám poškozený metabolismus, proto nehubnu.', 0, 'V dietě výdej klesne nanejvýš o 10 až 15 %, hlavně proto, že se míň hýbeš.'],
      zk: 'Přidej dnes 20 minut chůze navíc.' },
    { id: 'svaly', g: 'telo', n: 'Svaly', k: 'Každý sval dvakrát týdně', w: [], d: ['S4#08', 'S3#27', 'S3#01'], dl: ['svaly', 'Vybrat sval a cviky ve Fitness'],
      h: 'Každý sval dvakrát týdně a poslední opakování poctivě.',
      b: ['<b>8 až 15</b> pracovních sérií na sval za týden je zlatý střed. Smysl mají už čtyři.', 'Série se počítá, když se poslední opakování <b>sama zpomalí</b>. Jedno až dvě si nech v záloze.', 'Dva cviky po dvou sériích jsou lepší než čtyři série jednoho.', 'Trénink, který tě baví, porazí ten dokonalý, na který nechodíš.', 'Dlouhé sezení a ležení bere svaly rychleji než věk.'],
      my: ['Tělo využije jen 30 g bílkovin najednou.', 0, 'Využije i kolem 80 g. Záleží hlavně na celém dni.'],
      zk: 'Najdi si v kalendáři dva dny na posilování.',
      kid: { k: 'Technika a čas, ne prášek', h: 'Síla přijde z techniky a z růstu. Ne z prášku.', b: ['Dvakrát až třikrát týdně celé tělo, hlavně s vlastní vahou.', 'Nejdřív správný pohyb, potom teprve těžší činka.', 'Videa na sítích zkreslují. Stovka na lavičce je obrovský výkon.', 'Kreatin, nakopávače a „testosteron“ z internetu nech být.'], my: ['Bez proteinu svaly nerostou.', 0, 'Rostou z obyčejného jídla. Protein je jen jídlo v prášku.'], zk: 'Udělej dnes tři série kliků.' } },
    { id: 'imu', g: 'telo', n: 'Imunita a nemoc', k: 'Spánek, pohyb, pestré jídlo', w: ['cvic'], d: ['S4#07', 'S3#24'],
      h: 'Nejvíc chrání spánek, pohyb a pestré jídlo. Tableta až potom.',
      b: ['Kdo spí pod 6 hodin, nastydne <b>čtyřikrát</b> častěji.', 'Vitamin C nemoci nezabrání, jen ji zkrátí asi o <b>desetinu</b>.', 'Zinek jen pastilky a jen do <b>24 hodin</b> od prvních příznaků.', 'Horečku do 38 stupňů nech být, hodně pij a lež.', 'Po šedesátipětce a s nemocným srdcem nebo plícemi dává smysl očkování proti chřipce.'],
      my: ['Otužování chrání před nemocí.', 0, 'Důkazy jsou slabé. Nemocí bylo v pokusu stejně, lidé jen míň chyběli v práci.'],
      zk: 'Umyj si ruce, kdykoli přijdeš domů.',
      kid: { b: ['Když málo spíš, chytíš rýmu mnohem snáz.', 'Ovoce a zelenina, pohyb venku, umyté ruce. To je celé kouzlo.', 'S horečkou, kašlem nebo bolestí svalů necvič. Samotná rýma lehkému pohybu nevadí.', 'Sladká limonáda s vitaminem C je pořád sladká limonáda.'] } },
    { id: 'zanet', g: 'telo', n: 'Tichý zánět', k: 'Tuk na břiše, sezení, málo spánku', w: [], ad: 1, d: ['S3#13'],
      h: 'Tichý zánět živí hlavně tuk na břiše, sezení a málo spánku.',
      b: ['Krátký zánět hojí. Škodí ten, který doutná roky: srdce, cukrovka, klouby, hlava.', 'Přidává ho sladké pití, smažené, uzeniny, kouření, alkohol a zkažené zuby.', 'Tlumí ho ryby, olivový olej, barevná zelenina, luštěniny a <b>pracující svaly</b>.', 'Máš dnu? Víc než maso ji zhoršuje alkohol a sladké limonády.', 'Jedna potravina nic nerozhodne. Počítá se celý jídelníček.'],
      my: ['Slunečnicový a řepkový olej dělají zánět.', 0, 'Ve studiích ho nezvedly. Vadí olej přepálený, nebo když k němu chybí omega-3.'],
      zk: 'Po obědě se jdi deset minut projít.' },
    { id: 'po50', g: 'telo', n: 'Po padesátce', k: 'Svaly a kosti jdou udržet', w: ['zidle'], ad: 1, d: ['S4#01', 'S3#26', 'S3#22'], dl: ['prog', 'Programy podle věku ve Fitness'],
      h: 'Svaly a kosti jdou udržet v každém věku. Silou a bílkovinami.',
      b: ['Po padesátce ubývá za rok asi <b>1 % svalů</b> a až 3 % síly. Posilování to brzdí.', 'Ke každému jídlu <b>20–40 g bílkovin</b>.', 'Vápník <b>1 200 mg</b> denně: mléčné výrobky, sardinky, mák, kapusta. K němu vitamin D.', 'Návaly a nespavost řeš nejdřív s gynekologem. Nejvíc pomáhá hormonální léčba.', 'Hýbej se každý den. Nehybnost škodí víc než věk.'],
      my: ['V menopauze pomůže hormonální dieta nebo detox.', 0, 'Nepomůže. Pomáhá spánek, síla, bílkoviny a dobrý gynekolog.'],
      zk: 'Udělej si dnes test ze židle.' },
    { id: 'prev', g: 'telo', n: 'Prohlídky a krev', k: 'Zdarma jednou za dva roky', w: ['tlak', 'plan'], ad: 1, d: ['S4#07', 'S3#18', '#64'],
      h: 'Prohlídka jednou za dva roky je zdarma. I když ti nic není.',
      b: ['Vysoký tlak ani cholesterol nebolí. Pozná se to jen měřením.', 'Srdci nejvíc hrozí tlak, LDL cholesterol a kouření. Dohromady se násobí.', 'Cukr nalačno má být <b>3,9 až 5,6</b> mmol/l, LDL u zdravých pod <b>3</b>.', 'Lipoprotein(a) stačí změřit <b>jednou za život</b>. Je dědičný a vysoký ho má každý pátý.', 'Pas: muži pod <b>94 cm</b>, ženy pod <b>80 cm</b>.', 'Bereš kreatin? Řekni to před odběrem, zvedne kreatinin.'],
      my: ['Cvičím a jím zdravě, prohlídku nepotřebuju.', 0, 'Riziko tím snižuješ, ale srdeční rytmus nebo znaménko si doma nevyšetříš.'],
      zk: 'Zjisti, kdy byla poslední prohlídka u praktika, a objednej se.' },
    { id: 'alerg', g: 'telo', n: 'Alergie a intolerance', k: 'Test za deset tisíc nepomůže', w: [], ad: 1, d: ['S3#15', '#50'],
      h: 'Test intolerancí za deset tisíc ukáže jen to, co jíš.',
      b: ['<b>Alergie</b> je rychlá a může být nebezpečná, s tou k lékaři. Otok v krku nebo dušnost: volej <b>155</b>.', '<b>Intolerance</b> je otázka množství. Sklenici mléka snese většina lidí, jogurt a tvrdý sýr ještě líp.', 'Jak to zjistit: podezřelé na jeden až dva týdny vynech, pak ho vracej po troškách a zapisuj si to.', 'Lepek nevysazuj naslepo. Nejdřív k lékaři na krev, bez lepku v jídle test celiakii nepozná.', 'Když vynecháš mléko, dohlédni na <b>vápník</b>.'],
      my: ['Lepek zalepí střeva.', 0, 'Jméno má podle těsta, ne podle střev. Vadí při celiakii a alergii, to je pár lidí ze sta.'],
      zk: 'Místo testu si kup sešit a piš si, co jíš a jak ti je.', of: 'Testy protilátek IgG odmítá i Česká alergologická společnost (2020).' },

    { id: 'deti', g: 'kuch', n: 'Děti a sport', k: 'Hlavně dost jíst', w: ['svac'], d: ['S4#05', 'S3#32', '#49'],
      h: 'Dítě, které roste a sportuje, musí hlavně dost jíst.',
      b: ['Svačina na tři: <b>pečivo nebo vločky, něco s bílkovinou, ovoce nebo zelenina</b>.', 'Největší chyba je sladké pití, i slazený čaj.', 'Doplňky do šestnácti ne. Vitamin D nebo železo jen podle krve a lékaře.', 'Hlad respektuj a kalorie nepočítej. Růst hlídá graf u pediatra.', 'Postavu nekomentuj a sladkosti nedávej za odměnu.'],
      drv: ['Kreatin klidně i dětem (2024).', 'Běžně sportující dítě ho nepotřebuje (2026).'],
      my: ['Sportující dítě potřebuje ionťák.', 0, 'Na hodinový trénink stačí voda. Na delší džus napůl s vodou.'],
      zk: 'Domluvte se, kdo zítra nachystá svačinu.',
      kid: { n: 'Svačina a sport', k: 'Slož si svačinu na tři', h: 'Rosteš a hýbeš se, tak hlavně jez dost.', drv: null, b: ['Svačina na tři: <b>pečivo, něco s bílkovinou a ovoce nebo zelenina</b>.', 'Před tréninkem banán, po něm pořádné jídlo.', 'Když máš po volném dni obrovský hlad, tělo dohání trénink. Jez.', 'Prášky a tablety nepotřebuješ.'], my: ['Na trénink potřebuješ ionťák.', 0, 'Do hodiny stačí voda. Na delší zápas džus napůl s vodou.'], zk: 'Namíchej si nahoře svačinu a udělej ji.' } },
    { id: 'bezp', g: 'kuch', n: 'Bezpečná kuchyň', k: 'Kuře neoplachuj', w: ['kuch'], d: ['S4#04', 'S3#35', 'S3#10'],
      h: 'Větší nebezpečí než postřiky je syrové kuře na prkénku.',
      b: ['Kuře neoplachuj. Na maso měj vlastní prkénko a drž ho v chladu.', 'Ovoce a zeleninu omyj a jez. Přínos je mnohem větší než zbytky postřiků.', '<b>Plesnivé vyhoď celé.</b> Hlavně ořechy, chleba a ovoce.', 'Suché červené fazole namoč, slij a aspoň <b>30 minut</b> prudce vař. Nedovařené otráví.', 'Éčka povolená v EU mají limity. Omez hlavně <b>uzeniny</b> kvůli dusitanům (E249 až E252).'],
      my: ['Kuřata jsou nadopovaná hormony.', 0, 'Hormony jsou v EU zakázané. Kuřata rychle rostou díky šlechtění a krmivu.'],
      zk: 'Dej do lednice vlastní krabičku na syrové maso.' }
  ];

  /* ===================== doplňky ===================== t: z základ, p podle potřeby, n zbytečné, x pozor */
  const DOP = [
    { id: 'omega', t: 'z', n: 'Omega-3', ik: 'kap', kolik: '1 g EPA + DHA denně', forma: 'triglyceridy, pro vegany olej z řas', ne: 'Etylestery se vstřebají asi o třetinu hůř. Krillového oleje je potřeba víc.', kdy: 'S jídlem. Hlavně každý den.', proc: 'Kdo jí dvakrát týdně tučnou rybu, doplněk nepotřebuje. Ostatním chybí.', poz: 'Na obalu hledej gramy EPA a DHA, ne gramy oleje. S léky na ředění krve nebo arytmií se nejdřív zeptej lékaře.', lim: 'EFSA: na srdce stačí 250 mg denně, bezpečných je do 5 g.', d: ['S3#22', 'S3#36', '#51'], s: 'rybí olej krill epa dha rybi tuk rasy' },
    { id: 'd3', t: 'z', n: 'Vitamin D3', ik: 'kapky', kolik: '1 000–2 000 IU denně (25–50 µg)', forma: 'D3 v kapkách nebo kapslích, klidně s K2', ne: 'D2 je slabší.', kdy: 'S jídlem, ve kterém je tuk. Hlavně od října do dubna.', proc: 'V zimě ho kůže neudělá. Málo ho má skoro polovina lidí.', poz: 'Bývá i v jiných přípravcích, všechno sečti. S kortikoidy, léky na odvodnění, vysokým vápníkem nebo kameny jen přes lékaře. K2 se nesnáší s warfarinem.', lim: 'EFSA: nejvýš 4 000 IU denně. Nejlepší je změřit ho z krve: cíl kolem 75 nmol/l, pod 30 k lékaři.', d: ['S4#04', 'S3#22', '#51'], s: 'déčko decko cholekalciferol k2 mk7 slunce' },
    { id: 'mg', t: 'z', n: 'Hořčík', ik: 'tab', kolik: '250–375 mg hořčíku denně', forma: 'bisglycinát, citrát, malát nebo laktát', ne: 'Oxid, chlorid a sulfát hlavně projímají. Směs šesti forem nepřidá nic navíc.', kdy: 'Klidně večer po jídle.', proc: 'Přes polovinu lidí ho má z jídla málo. Hodně ho je v máku, semínkách, ořeších, luštěninách a listové zelenině.', poz: 'Antibiotika, léky na žaludek a na štítnou žlázu ber v jinou dobu, o kolik hodin řekne lékárník. S nemocnými ledvinami jen přes lékaře.', lim: 'EFSA doporučuje z doplňků nejvýš 250 mg denně, nad to může projímat. Začni tam.', d: ['S3#22', '#63', '#51'], s: 'magnesium magnezium křeče bisglycinat citrat' },
    { id: 'krea', t: 'z', n: 'Kreatin', ik: 'pra', kolik: '5 g denně', forma: 'monohydrát, nejlíp mikronizovaný', ne: 'Etylester, Kre-Alkalyn ani hydrochlorid nejsou lepší, jen dražší.', kdy: 'Kdykoli, i ve dny bez tréninku. Bez pauz a bez nasycování.', proc: 'Nejprozkoumanější doplněk. Přidá sílu a pomůže i hlavě po probdělé noci.', poz: 'První týdny přibydou 1 až 2 kg vody ve svalech. Před odběrem krve to řekni lékaři, zvedne kreatinin. S nemocnými ledvinami ne bez lékaře.', lim: 'Při velké dřině nebo nevyspání až 10 g. Asi pětině lidí sílu nepřidá.', drv: ['Nereaguje 5 % lidí (2024).', 'Nereaguje asi 20 % lidí (2026).'], zen: 'Po menopauze aspoň 5 g, ale jen spolu s posilováním.', d: ['S4#05', 'S3#22', '#51'], s: 'kreatin monohydrat creapure creatine' },
    { id: 'prot', t: 'z', n: 'Syrovátkový protein', ik: 'pra', kolik: '20–40 g, jen když nestačí jídlo', forma: 'koncentrát (CFM), při laktóze izolát', ne: 'Hovězí protein bývá hlavně levný kolagen. Hydrolyzát je jen dražší.', kdy: 'Kdykoli přes den, třeba po tréninku.', proc: 'Je to jen jídlo v prášku. Hodí se, když bílkoviny nestíháš z talíře, i seniorům s malou chutí.', poz: 'S nemocnými ledvinami nebo alergií na mléko ne bez lékaře.', lim: 'Kolik bílkovin potřebuješ, spočítáš v tématu Bílkoviny.', sen: 'Po šedesátce spíš 30–40 g na porci.', d: ['S4#01', 'S3#22', '#51'], s: 'protein whey syrovatka koncentrat izolat koktejl' },

    { id: 'kofein', t: 'p', na: 'Výkon', n: 'Kofein', ik: 'tab', kolik: '3 mg na kilo váhy před výkonem', forma: 'káva, tableta nebo žvýkačka', kdy: 'Káva 40 minut předem, tableta hodinu, žvýkačka 10 minut. Odpoledne už ne.', proc: 'Přidá sílu i vytrvalost. Nad 6 mg na kilo už nepomáhá. Pro klidnější soustředění se kombinuje s L-theaninem.', poz: 'Dohromady do 400 mg denně, v těhotenství do 200 mg. S arytmií a vysokým tlakem se nejdřív zeptej lékaře.', d: ['#51', 'S3#36'], s: 'káva nakopávač predtreninkovka theanin' },
    { id: 'citr', t: 'p', na: 'Výkon', n: 'Citrulin malát', ik: 'pra', kolik: '6–8 g', forma: 'citrulin malát, arginin je slabší', kdy: '1–2 hodiny před tréninkem, nejlíp každý den.', proc: 'Pár opakování navíc pro toho, kdo už trénuje pořádně.', poz: 'S léky na tlak, srdce a erekci jen přes lékaře.', d: ['#51', 'S3#22'], s: 'pumpa arginin' },
    { id: 'beta', t: 'p', na: 'Výkon', n: 'Beta-alanin', ik: 'pra', kolik: '4–6 g denně, po 2 g', kdy: 'S jídlem, několik týdnů v kuse.', proc: 'Na výkony dlouhé jednu až čtyři minuty: hokej, crossfit, veslování.', poz: 'Brnění kůže je neškodné.', d: ['#51'], s: 'brneni' },
    { id: 'glyc', t: 'p', na: 'Spánek', n: 'Glycin', ik: 'pra', kolik: '3–5 g', kdy: 'Před spaním.', proc: 'Může zlepšit spánek. Důkazů je zatím málo.', d: ['S3#22'], s: 'nespavost' },
    { id: 'mela', t: 'p', na: 'Spánek', n: 'Melatonin', ik: 'tab', kolik: 'do 2 mg, jen pár dní', kdy: 'Večer, hlavně po dlouhém letu.', proc: 'Zkrátí usínání asi o 4 až 12 minut. Na vážnou nespavost nestačí.', poz: 'Děti, těhotné, kojící, lidé s epilepsií a s léky na ředění krve jen s lékařem.', lim: 'EFSA uznává účinek na usínání už u 1 mg.', d: ['S3#22'], s: 'nespavost usinani jet lag' },
    { id: 'cvit', t: 'p', na: 'Nachlazení', n: 'Vitamin C', ik: 'tab', kolik: 'kolem 200 mg denně', forma: 'obyčejná kyselina askorbová', proc: 'Zkrátí nachlazení asi o 8 %, nezabrání mu. Stejně poslouží paprika, kiwi nebo kysané zelí.', poz: 'Nad 1 g denně stoupá u mužů riziko ledvinových kamenů.', d: ['S3#24', 'S3#35', '#50'], s: 'cecko céčko kyselina askorbova' },
    { id: 'zn', t: 'p', na: 'Nachlazení', n: 'Zinek', ik: 'pas', kolik: 'podle obalu, jen pár dní', forma: 'pastilky k cucání', ne: 'Na prevenci nemá smysl, když ti nechybí.', kdy: 'Do 24 hodin od prvních příznaků.', proc: 'Může zkrátit rýmu o den až dva.', lim: 'EFSA: při dlouhém užívání nejvýš 25 mg denně.', d: ['S3#24'], s: 'zinc imunita' },
    { id: 'nac', t: 'p', na: 'Nachlazení', n: 'NAC (acetylcystein)', ik: 'tab', kolik: '600 mg denně, asi 2 týdny', forma: 'stejná látka je v levnějším volně prodejném léku na kašel', kdy: 'Když na tebe něco leze.', proc: 'Ředí hlen. Že nemoc zkrátí, zatím nikdo pořádně neprokázal.', poz: 'S astmatem a žaludečními vředy jen přes lékaře.', d: ['S3#22'], s: 'acetylcystein kasel hlen' },
    { id: 'prob', t: 'p', na: 'Střeva', n: 'Probiotika', ik: 'kap', kolik: 'podle konkrétního kmene', forma: 'kmen vyzkoušený spolu s antibiotiky', kdy: 'Při antibiotikách a po nich.', proc: 'Složení střev trvale nezmění. Víc udělá vláknina, zelenina a jogurt.', poz: 'S vážně oslabenou imunitou jen s lékařem.', d: ['S3#19', 'S3#24', 'S4#08'], s: 'laktobacily mikrobiom antibiotika' },
    { id: 'psyl', t: 'p', na: 'Střeva', n: 'Psyllium', ik: 'pra', kolik: '10 g denně, začni na 5 g', kdy: 'Rozmíchej a hodně zapij.', proc: 'Čistá vláknina. Pomáhá na zácpu i na cholesterol.', poz: 'Léky ber v jinou hodinu. Ne při zúžených střevech a potížích s polykáním.', lim: 'Ve studiích se bralo 10 až 40 g denně.', d: ['#63'], s: 'vláknina zácpa indické psyllium' },
    { id: 'lakt', t: 'p', na: 'Střeva', n: 'Laktáza', ik: 'tab', kolik: '3 000–6 000 jednotek', kdy: 'Těsně před mléčným jídlem.', proc: 'Když nesneseš mléko. Jogurt a tvrdý sýr většinou projdou i bez ní.', d: ['S3#15'], s: 'laktóza intolerance mléko' },
    { id: 'klou', t: 'p', na: 'Klouby', n: 'Kloubní výživa', ik: 'tab', kolik: 'glukosamin 1 500 mg, chondroitin 3× 200–400 mg, MSM do 3 g', forma: 'u artrózy i nativní kolagen typu II, 40 mg nalačno', kdy: 'Aspoň 3 měsíce v kuse. Když nepomůže, přestaň.', proc: 'Jen při artróze a účinek je malý. Zdravým kloubům nepomůže. Víc udělá pohyb a shozená kila.', poz: 'S warfarinem ne. Glukosamin bývá z korýšů.', d: ['#65'], s: 'glukosamin chondroitin msm kolagen ii artróza koleno' },
    { id: 'kurk', t: 'p', na: 'Klouby', n: 'Kurkumin a boswellie', ik: 'byl', kolik: 'kurkumin 3× 200–500 mg', forma: 's piperinem nebo upravený na lepší vstřebání', kdy: 'S jídlem.', proc: 'Lehká úleva u artrózy kolen.', poz: 'S nemocnými játry, žlučovými kameny a léky na ředění krve ne bez lékaře.', d: ['#65', 'S3#36'], s: 'kurkuma kadidlovník zánět' },
    { id: 'kola', t: 'p', na: 'Pleť', n: 'Kolagen', ik: 'pra', kolik: '10 g denně', forma: 'hydrolyzovaný, k němu vitamin C', ne: 'Na svaly nestačí, není to plnohodnotná bílkovina.', kdy: 'Aspoň dva měsíce.', proc: 'Může zlepšit pružnost pleti. Hodně studií ale platili výrobci.', drv: ['Nevěříme mu (2021).', 'Na pleť může fungovat (2024).'], d: ['S4#10', 'S3#22', '#65'], s: 'vrásky vlasy nehty hyaluron' },
    { id: 'asta', t: 'p', na: 'Pleť', n: 'Astaxantin', ik: 'kap', kolik: '6–8 mg s jídlem', proc: 'Na pleť a únavu. Zatím jen první náznaky.', d: ['S3#22'], s: 'antioxidant' },
    { id: 'ashw', t: 'p', na: 'Stres', n: 'Ashwagandha a rhodiola', ik: 'byl', kolik: 'krátce, podle obalu', forma: 'výtažek s uvedeným obsahem účinných látek', kdy: 'Rhodiola nejvýš 2 měsíce.', proc: 'Může zklidnit. Asi čtvrtině lidí ale udělá pravý opak.', poz: 'Ashwagandha ne při nemocech štítné žlázy a jater, v těhotenství, při kojení a u dětí. Jsou hlášená poškození jater.', d: ['S4#06', 'S3#36'], s: 'stres úzkost adaptogen vitánie rozchodnice' },
    { id: 'izof', t: 'p', na: 'Menopauza', n: 'Sójové izoflavony', ik: 'byl', kolik: 'podle obalu', proc: 'Návalů ubylo asi o pětinu. Hormonální léčba pomáhá víc.', poz: 'Po rakovině prsu a s nemocnou štítnou žlázou jen s lékařem.', d: ['S3#26'], s: 'návaly přechod klimakterium soja' },
    { id: 'berb', t: 'p', na: 'Cholesterol', n: 'Berberin', ik: 'tab', kolik: 'jen po domluvě s lékařem', proc: 'Cholesterol sníží míň než lék. Smysl má jen při mírném zvýšení.', poz: 'Ovlivňuje spoustu léků. V těhotenství vůbec.', d: ['S3#22', 'S4#08'], s: 'cholesterol cukr ldl' },
    { id: 'q10', t: 'p', na: 'Cholesterol', n: 'Koenzym Q10', ik: 'kap', kolik: 'dávku domluv s lékařem', proc: 'Když po statinech bolí svaly, někomu pomůže. Statiny kvůli tomu na vlastní pěst nevysazuj.', d: ['S3#24'], s: 'statiny svaly únava' },
    { id: 'vap', t: 'p', na: 'Kosti', n: 'Vápník', ik: 'tab', kolik: '1 200 mg denně, hlavně z jídla', kdy: 'Po padesátce. Doplněk jen na to, co v jídle chybí.', proc: 'Mléčné výrobky, sardinky s kostmi, mák a kapusta ho mají dost.', poz: 'S ledvinovými kameny a vysokými dávkami vitaminu D přes lékaře.', d: ['S3#26', 'S3#35'], s: 'kosti osteoporóza calcium' },
    { id: 'zele', t: 'p', na: 'Podle krve', n: 'Železo', ik: 'krev', kolik: 'jen podle krve', kdy: 'Kávu a čaj k němu nepij.', proc: 'Naslepo ne, přebytek škodí. U žen s únavou nebo vypadáváním vlasů ať lékař změří feritin.', d: ['S3#36', '#50'], s: 'feritin anémie chudokrevnost vlasy' },
    { id: 'b12', t: 'p', na: 'Podle krve', n: 'Vitamin B12', ik: 'krev', kolik: 'podle krve, vegani vždycky', ne: 'Na chuť k jídlu nefunguje a spirulina ho nenahradí.', proc: 'Chybět může i ve stáří, při metforminu a lécích na žaludek.', d: ['S3#36', '#62', '#50'], s: 'kobalamin vegan metformin' },

    { id: 'bcaa', t: 'n', n: 'BCAA', proc: 'Máš je v mase, mléku i proteinu. Velké dávky navíc zvedají chuť k jídlu.', misto: 'jídlo s bílkovinou', d: ['S4#10', '#51'], s: 'aminokyseliny leucin' },
    { id: 'karn', t: 'n', n: 'L-karnitin', proc: 'Třicet let výzkumu nepotvrdilo hubnutí ani výkon. Tělo si ho vyrobí samo.', misto: 'chůzi', d: ['S4#10', 'S3#28', '#51'], s: 'carnitin hubnuti acetyl' },
    { id: 'test', t: 'n', n: 'Testosteron boostery', proc: 'Tribulus, kotvičník, ZMA. Nanejvýš zvednou chuť na sex, na svaly nic. Odborníci z podcastu je kdysi sami brali.', misto: 'spánek a posilování', d: ['S4#10', 'S4#06', '#51'], s: 'tribulus zma kotvičník testo booster' },
    { id: 'spal', t: 'n', n: 'Spalovače tuků', proc: 'Pár desítek kalorií denně, hlavně díky kofeinu.', misto: 'kávu a procházku', d: ['S3#28', 'S3#33'], s: 'fat burner hubnutí kapsaicin zelený čaj' },
    { id: 'deto', t: 'n', n: 'Detoxy a čisticí šťávy', proc: 'Tělo čistí játra a ledviny. Průjem po celerové šťávě není očista.', misto: 'vodu a zeleninu', d: ['#62', '#50', 'S4#06'], s: 'celer očista čaj játra náplasti' },
    { id: 'zele2', t: 'n', n: 'Zelené prášky', proc: 'Chlorella, spirulina, mladý ječmen, AG1. Živin špetka, cena vysoká a občas těžké kovy.', misto: 'misku salátu', d: ['#62'], s: 'ag1 athletic greens spirulina chlorella ječmen green' },
    { id: 'mult', t: 'n', n: 'Multivitamin pro každého', proc: 'Zdravým lidem v přehledech studií nepomohl. Doplňuj jen to, co ti chybí.', misto: 'pestré jídlo', d: ['#50', 'S3#25'], s: 'multivitamin vitaminy komplex' },
    { id: 'infu', t: 'n', n: 'Infuze a megadávky vitaminu C', proc: 'Bez důkazů, drahé a ve velkém hrozí ledvinové kameny.', misto: 'papriku nebo kiwi', d: ['S3#24', 'S3#35'], s: 'infuze céčko kapačka' },
    { id: 'beck', t: 'n', n: 'Megadávky vitaminů B', proc: 'Když nechybí, nepomáhají. B6 ve velkém dokonce poškodí nervy, strop EFSA je 12 mg denně.', misto: 'maso, vejce, luštěniny', d: ['S3#36'], s: 'b komplex béčko b6' },
    { id: 'resv', t: 'n', n: 'Resveratrol', proc: 'Fungoval u kvasinek. U lidí se nic nepotvrdilo.', misto: 'hroznové víno, to v misce', d: ['#50', '#56'], s: 'dlouhověkost červené víno anti-age' },
    { id: 'anti', t: 'n', n: 'Antispike a jablečný ocet', proc: 'Na cukr po jídle. Na tablety chybí studie, ocet má účinek jen malý.', misto: 'zeleninu před přílohou a deset minut chůze', d: ['S3#12', 'S4#08'], s: 'glukóza spike ocet senzor' },
    { id: 'ozem', t: 'n', n: '„Přírodní Ozempic“ a GLP-1 probiotika', proc: 'Vlastní hormon vydrží v krvi minutu až dvě, lék týden. To se nedá srovnat.', misto: 'bílkoviny a vlákninu v každém jídle', d: ['S4#08'], s: 'glp1 akkermansia hubnutí semaglutid' },
    { id: 'alka', t: 'n', n: 'Alkalická a kangenová voda', proc: 'Kyselost si tělo hlídá samo.', misto: 'vodu z kohoutku', d: ['S3#06', 'S3#05'], s: 'ph vodíková ionizátor' },
    { id: 'shil', t: 'n', n: 'Shilajit', proc: 'Slabé důkazy a riziko těžkých kovů i plísní.', misto: 'peníze v kapse', d: ['#63'], s: 'mumio himalájská pryskyřice' },
    { id: 'trea', t: 'n', n: 'Hořčík treonát', proc: 'Na mozek a spánek jen slabé důkazy, hladinu hořčíku nedoplní.', misto: 'bisglycinát nebo citrát', d: ['#51'], s: 'threonát magtein' },
    { id: 'konj', t: 'n', n: 'Konjak na hubnutí', proc: 'Hubnutí neprokázané, a když ho málo zapiješ, může ucpat střevo.', misto: 'luštěniny', d: ['#63'], s: 'glukomanan shirataki těstoviny' },
    { id: 'prim', t: 'n', n: 'Prime a ionťák na krátký trénink', proc: 'Do hodiny pohybu stačí voda.', misto: 'vodu', d: ['36q7fIpj1Zo', 'S3#05'], s: 'iontový nápoj prime hydration', kid: 1 },

    { id: 'ener', t: 'x', n: 'Energeťáky pro děti', proc: 'Kofein, cukr a zkažený spánek. Strop je 3 mg kofeinu na kilo a velká plechovka ho třináctiletému vyčerpá.', d: ['36q7fIpj1Zo', 'S4#05'], s: 'red bull monster energy', kid: 1 },
    { id: 'krat', t: 'x', n: 'Kratom', proc: 'Návyková látka, ne doplněk. K dětem nepatří stejně jako vejpy a žvýkací tabák.', d: ['S4#05'], s: 'mitragyna', kid: 1 },
    { id: 'pept', t: 'x', n: 'Peptidy, SARMs a steroidy z internetu', proc: 'Nikdo neví, co v lahvičce opravdu je. Hrozí infekce a poškozená játra, srdce i hormony.', d: ['S4#01'], s: 'bpc anabolika retatrutid prohormony', kid: 1 },
    { id: 'zazr', t: 'x', n: 'Zázraky z internetu a po telefonu', proc: '„Rychle zhubnete“, „vyléčí“, „jen dnes“. Často je uvnitř něco jiného, někdy i zakázaná látka. Seznam podvodných e-shopů má SZPI na webu Rizikové stránky.', d: ['S4#04'], s: 'hubnutí káva telefon prodej senior podvod', kid: 1 },
    { id: 'b17', t: 'x', n: '„Vitamin B17“ (amygdalin)', proc: 'Vitamin to není. V těle se mění na kyanid, v Česku po něm člověk skončil v nemocnici s otravou.', d: ['S4#04'], s: 'meruňková jádra rakovina laetril' },
    { id: 'trez', t: 'x', n: 'Třezalka a grapefruit s léky', proc: 'Třezalka vypne antikoncepci, antidepresiva a spoustu dalších léků. Grapefruit jich hodně naopak zesílí.', d: ['S4#06'], s: 'čaj deprese pomelo' },
    { id: 'podb', t: 'x', n: 'Podběl na kašel', proc: 'Zatěžuje játra. Lepší je sléz nebo jitrocel.', d: ['S4#06'], s: 'čaj sirup kašel' },
    { id: 'senn', t: 'x', n: 'Senna na zácpu', proc: 'Jen na pár dní, střevo si na ni zvykne. Dlouhodobě je lepší vláknina a pití.', d: ['S4#06'], s: 'projímadlo čaj' },
    { id: 'plos', t: 'x', n: 'Ploštičník na návaly', proc: 'Státní zdravotní ústav varuje před možným poškozením jater.', d: [], s: 'cimicifuga menopauza' },
    { id: 'rost', t: 'x', n: 'Bylinné výtažky ze zahraničních e-shopů', proc: 'Bývají znečištěné a dokážou poškodit játra. Kupuj od ověřených evropských výrobců.', d: ['#51', 'S4#04'], s: 'extrakt ashwagandha kurkuma' }
  ];
  /* místo prášku: pro děti */
  const MISTO = [['Proteinový nápoj', 'mléko s banánem, tvaroh, skyr nebo vejce'], ['Energeťák a nakopávač', 'spánek, voda a pořádná svačina'], ['Kreatin', 'normální jídlo a trénink. Ani odborníci z podcastu ho běžně sportujícím dětem nedoporučují'], ['Ionťák', 'voda, na dlouhý zápas džus napůl s vodou'], ['Multivitamin', 'barevná zelenina, ovoce, ryba a slunce']];
  const NAKUP = ['Na obalu je přesné složení a kolik procent denní dávky má jedna porce.', 'Na webu je jméno firmy, adresa a obchodní podmínky.', 'Neslibuje, že něco vyléčí. Doplněk je potravina, ne lék.', 'Nikdo tě nehoní, že to platí jen dnes. Po telefonu nekupuj vůbec.', 'Bereš léky? Ukaž doplněk nejdřív lékárníkovi.'];

  /* ===================== jídla a pití pro pomůcky ===================== k: b bílkoviny, p příloha, z zelenina a ovoce, t tuky, d pití; b bílkoviny g, v vláknina g, z gramy zeleniny a ovoce (přibližně) */
  const JID = [
    ['kure', '🍗', 'kuřecí maso', '150 g', 'b', 34, 0, 0], ['ryba', '🐟', 'losos', '140 g', 'b', 28, 0, 0], ['hove', '🥩', 'hovězí', '150 g', 'b', 32, 0, 0], ['vejc', '🥚', 'vejce', '2 kusy', 'b', 14, 0, 0], ['tvar', '🥣', 'tvaroh nebo skyr', '140 g', 'b', 15, 0, 0], ['syr', '🧀', 'sýr', '2 plátky', 'b', 11, 0, 0], ['sunk', '🥓', 'šunka', '50 g', 'b', 10, 0, 0], ['cock', '🍲', 'čočka', 'talíř', 'b', 19, 10, 0], ['mlek', '🥛', 'mléko', 'sklenice', 'b', 8, 0, 0], ['tofu', '🍢', 'tofu', '100 g', 'b', 15, 1, 0],
    ['vloc', '🥣', 'ovesné vločky', 'miska', 'p', 8, 6, 0], ['celo', '🍞', 'celozrnný chléb', '2 krajíce', 'p', 9, 7, 0], ['rohl', '🥖', 'bílý rohlík', '1 kus', 'p', 4, 1, 0], ['bram', '🥔', 'brambory', '250 g', 'p', 5, 5, 0], ['ryze', '🍚', 'rýže', 'talíř', 'p', 5, 1, 0], ['test', '🍝', 'těstoviny', 'talíř', 'p', 10, 3, 0], ['hran', '🍟', 'hranolky', 'porce', 'p', 5, 5, 0],
    ['sala', '🥗', 'salát', 'miska', 'z', 2, 2, 150], ['mrke', '🥕', 'mrkev', '2 kusy', 'z', 1, 4, 150], ['brok', '🥦', 'brokolice', '200 g', 'z', 6, 6, 200], ['rajc', '🍅', 'rajčata', '2 kusy', 'z', 2, 2, 200], ['okur', '🥒', 'okurka', 'půlka', 'z', 1, 1, 150], ['jabl', '🍎', 'jablko', '1 kus', 'z', 0, 4, 150], ['bana', '🍌', 'banán', '1 kus', 'z', 1, 3, 110], ['jaho', '🍓', 'jahody', 'hrst', 'z', 1, 3, 150], ['mand', '🍊', 'mandarinky', '2 kusy', 'z', 1, 3, 140],
    ['orec', '🥜', 'ořechy', 'hrst', 't', 5, 2, 0], ['avok', '🥑', 'avokádo', 'půlka', 't', 1, 4, 0], ['coko', '🍫', 'hořká čokoláda', '2 řádky', 't', 3, 4, 0],
    ['voda', '💧', 'voda', 'sklenice', 'd', 0, 0, 0], ['kola', '🥤', 'kola', '0,5 l', 'd', 0, 0, 0]
  ].map(([id, e, n, g, k, b, v, z]) => ({ id, e, n, g, k, b, v, z }));
  /* nápoje: cukr g, kcal, kofein mg, ad jen dospělí */
  const NAP = [['voda', '💧', 'voda', '0,5 l', 0, 0, 0], ['kola', '🥤', 'kola', '0,5 l', 53, 210, 50], ['caj', '🍹', 'ledový čaj', '0,5 l', 27, 115, 0], ['dzus', '🍊', 'džus', '0,25 l', 25, 110, 0], ['mine', '🍋', 'ochucená voda', '0,5 l', 20, 85, 0], ['ener', '⚡', 'energeťák', '0,5 l', 50, 220, 150], ['zero', '🥤', 'kola zero', '0,5 l', 0, 2, 50], ['kava', '☕', 'káva', 'šálek', 0, 2, 100, 1], ['pivo', '🍺', 'pivo', '0,5 l', 0, 210, 0, 1], ['vino', '🍷', 'suché víno', '2 dcl', 1, 140, 0, 1], ['pana', '🥃', 'panák', '4 cl', 0, 95, 0, 1], ['punc', '🍵', 'punč', '2 dcl', 45, 270, 0, 1]].map(([id, e, n, g, c, k, f, ad]) => ({ id, e, n, g, c, k, f, ad }));
  /* svačina na tři */
  const SVAC = { a: [['🥖', 'celozrnný rohlík', 0], ['🍞', 'kváskový chleba', 0], ['🌯', 'tortilla', 0], ['🥣', 'vločky', 1], ['🥞', 'domácí lívance', 1]], b: [['🧀', 'sýr', 0], ['🥚', 'vejce natvrdo', 0], ['🥓', 'šunka', 0], ['🐟', 'tuňáková pomazánka', 0], ['🥛', 'bílý jogurt', 1], ['🥣', 'tvaroh s medem', 1]], c: [['🥕', 'mrkev', 0], ['🥒', 'okurka', 0], ['🍅', 'rajčátka', 0], ['🍎', 'jablko', 2], ['🍌', 'banán', 1], ['🍓', 'jahody', 1], ['🍇', 'hrozny', 1]] };
  const VYMEN = [['Salám na chleba', 'Šunka od kosti, vejce nebo tvaroh', 'Míň soli a nasycených tuků, víc bílkovin.'], ['Brambůrky u filmu', 'Hrst ořechů', 'Dobrý tuk, vláknina a déle zasytí.'], ['Kokosový olej na pánev', 'Řepkový olej', 'Má asi desetkrát míň nasycených tuků a je levnější.'], ['Máslo na zeleninu', 'Lžíce olivového oleje', 'Tuk, který srdci pomáhá.'], ['Smetana do omáčky', 'Řecký jogurt nebo rozmixovaná zelenina', 'Lehčí a víc bílkovin.'], ['Smažený řízek každou neděli', 'Řízek z trouby, občas losos', 'Smažený nech na svátek. Zakázaný není.']];
  const TRID = [['Posilování dvakrát týdně', 1, 'Chrání svaly, když ubíráš.'], ['Nejíst po páté odpoledne', 0, 'Rozhoduje celý den, ne hodina.'], ['Bílkovina v každém jídle', 1, 'Zasytí na dlouho.'], ['Voda s citronem nalačno', 0, 'Je to jen voda s citronem.'], ['Spát aspoň sedm hodin', 1, 'Nevyspaný člověk sní mnohem víc.'], ['Sklapovačky na tuk na břiše', 0, 'Posílí břicho, tuk z něj ale nevytáhnou.'], ['Víc chůze přes den', 1, 'Nejsnazší pohyb, který vydržíš.'], ['Cvičit nalačno', 0, 'Na výsledku se nic nezmění.'], ['Detoxikační týden', 0, 'Ubude voda a dobrá nálada.'], ['Porce podle dlaně místo počítání', 1, 'Jednodušší a vydržíš to déle.']];
  const SULK = [['Nudlová polévka ze sáčku', 5.5], ['Hamburger z fastfoodu', 2.5], ['Hranolky', 1], ['Bílý rohlík', .7], ['Jablko', 0]];
  const CHYBY = { drez: ['Oplachované kuře', 'Voda rozstříkne bakterie po celé kuchyni. Zabije je až teplo na pánvi nebo v troubě.'], prkno: ['Maso a zelenina na jednom prkénku', 'Na syrové maso měj vlastní prkénko a nůž hned umyj.'], chleb: ['Plesnivý chleba', 'Patří do koše celý. Plíseň je i tam, kde není vidět.'], mikro: ['Poškrábaný plast v mikrovlnce', 'Jídlo dej ohřát na talíři nebo ve skle.'], lednice: ['Syrové maso nad salátem', 'Kape z něj dolů. Dej ho do krabičky na nejspodnější polici a dveře zavři.'] };

  /* ===================== otázky ===================== */
  const PM = ['pravda', 'mýtus'], tf = (t, x) => fixed(t, 'Pravda, nebo mýtus?', PM, x), mc = (t, x) => bank(t, 'Vyber správnou odpověď.', x, { sh: true });
  const J1 = tf('vqj', `
Lepek zalepí střeva. | mýtus | Jméno má podle lepivého těsta. Vadí při celiakii a alergii, to je pár lidí ze sta.
Vejce jsou pro zdravého člověka v pořádku i se žloutkem. | pravda | Pozor si dávají jen lidé, kteří mají vysoký cholesterol dědičně.
Řepkový olej je jed. | mýtus | Má málo nasycených tuků a k tomu rostlinné omega-3. Hodí se i na smažení.
Mléko zahleňuje. | mýtus | Je to jen pocit v puse. Při měření hlenu víc nebylo.
Špenát je kvůli oxalátům jedovatý. | mýtus | Zdravému v běžném množství nevadí. Hlídat se mají lidé s ledvinovými kameny.
Obyčejný skyr mívá stejně bílkovin jako ten s nápisem protein. | pravda | Nápis znamená jen 12 % energie z bílkovin. Porovnej čísla na obalu.
Kokosový olej je superpotravina. | mýtus | Je to skoro samý nasycený tuk. Lepší je olivový nebo řepkový.
Bílkoviny zničí zdravé ledviny. | mýtus | Zdravým nevadí. S nemocnými ledvinami rozhoduje lékař.
Rostlinné bílkoviny se dají přes den poskládat z různých jídel. | pravda | Luštěniny doplní obiloviny. Nemusí to být na jednom talíři.
Syrové mléko je zdravější než pasterizované. | mýtus | Můžou v něm být nebezpečné bakterie a pasterizace vezme jen pár procent živin.
Musli tyčinka má víc cukrů než bílkovin. | pravda | Klidně patnáctkrát víc. Dobrá proteinová tyčinka má bílkovin aspoň tolik co cukrů.`);
  const J2 = mc('vqj', `
Jak velkou část talíře má zabrat zelenina s ovocem? | půlku/čtvrtku/jen ozdobu na kraji/celý talíř | půlku | Druhou půlku si rozdělí bílkoviny a příloha.
Kolik vlákniny denně má mít dospělý? | asi 30 g/asi 3 g/asi 100 g/asi 200 g | asi 30 g | Dětem stačí míň, zhruba věk plus pět gramů.
Kolikrát týdně se doporučuje ryba? | dvakrát/jednou za měsíc/každý den/nikdy | dvakrát | Nejlíp tučná: losos, sleď, sardinky nebo makrela.
Co z toho má nejvíc vlákniny? | talíř čočky/bílý rohlík/miska bílé rýže/dvě vejce | talíř čočky | Luštěniny jsou vlákninou nabité. Vejce žádnou nemají.
Kolik bílkovin na kilo váhy prospívá dospělému každý den? | 1,2 až 1,6 g/0,1 až 0,2 g/5 až 6 g/kolem 10 g | 1,2 až 1,6 g | Kdo posiluje, může až ke 2,1 g. Víc už svaly nepřidá.
Který olej je první volba do salátu? | extra panenský olivový/palmový/kokosový/přepálený z fritézy | extra panenský olivový | Hned po něm je řepkový.`);
  const C1 = tf('vqc', `
Po cukru jsou děti divoké. | mýtus | V pokusech, kde nikdo nevěděl, kdo cukr dostal, se rozdíl neukázal. Divoká je oslava.
Ovoce je lepší nejíst, je v něm cukr. | mýtus | Porce má cukru málo a k němu vlákninu. Problém jsou sladké nápoje.
Med je na rozdíl od cukru zdravý. | mýtus | Je to skoro totéž co cukr.
Kola zero zvedne inzulin stejně jako sladká kola. | mýtus | V pokusech se nápoje se sladidly chovaly skoro jako voda.
Himálajská sůl je zdravější než kuchyňská. | mýtus | Je růžová, ale pořád je to sůl.
Nejvíc soli sníme v hotových jídlech, ne ze slánky. | pravda | Tři čtvrtiny jsou v pečivu, uzeninách, sýrech a polévkách ze sáčku.
Káva se počítá do pitného režimu. | pravda | Neodvodňuje. Počítá se i čaj a mléko.
Alkalická voda tělo odkyselí. | mýtus | Kyselost si tělo hlídá samo a velmi přesně.
V balené vodě bývá víc mikroplastů než v kohoutkové. | pravda | Uvolňují se z lahve a hlavně z víčka.
Perlivá voda škodí. | mýtus | Zdravému člověku nevadí. Počítá se jako každá jiná.`);
  const C2 = mc('vqc', `
Kolik kostek cukru je v půllitru koly? | asi 13/asi 2/asi 40/žádná | asi 13 | Je to 53 gramů cukru.
Kolik soli denně stačí? | jedna čajová lžička/jedna polévková lžíce/plná hrst/žádná | jedna čajová lžička | To je 5 až 6 gramů. Čeští muži snědí skoro trojnásobek.
Jakou barvu má mít moč, když piješ dost? | světle žlutou/tmavě hnědou/oranžovou/zelenou | světle žlutou | Tmavá znamená, že máš pít víc.
Co pít na tréninku kratším než hodina? | vodu/ionťák/energeťák/limonádu | vodu | Ionťák nebo ředěný džus má smysl až na delší výkon.
Které jídlo přidá nejvíc soli? | nudlová polévka ze sáčku/jablko/vařené brambory/bílý jogurt | nudlová polévka ze sáčku | Jedna porce může mít sůl na celý den.
Co pomůže, aby cukr v krvi po jídle tolik neskočil? | deset minut chůze/lehnout si/lžíce medu/studená sprcha | deset minut chůze | Pomáhá i sníst nejdřív zeleninu a bílkovinu.`);
  const D1 = tf('vqd', `
Kreatin se musí po osmi týdnech vysadit. | mýtus | Dospělí ho berou pořád stejně, 5 g denně, i ve dny bez tréninku.
Vitamin D se líp vstřebá s jídlem, ve kterém je tuk. | pravda | Rozpouští se v tucích.
Čím víc vitaminu D, tím líp. | mýtus | Strop je 4 000 jednotek denně. Roky vysokých dávek můžou zvednout vápník v krvi.
U omega-3 rozhodují gramy EPA a DHA, ne gramy oleje. | pravda | Kapsle s gramem oleje může mít EPA a DHA jen třetinu.
Oxid hořečnatý je nejlepší forma hořčíku. | mýtus | Špatně se vstřebá a projímá. Lepší je bisglycinát nebo citrát.
Kreatin zničí zdravé ledviny. | mýtus | Jen zvedne kreatinin v testu. Stačí to před odběrem říct lékaři.
Po kreatinu vypadají vlasy. | mýtus | Studie z roku 2025 po dvanácti týdnech rozdíl nenašla.
Kloubní výživa ochrání zdravá kolena sportovce. | mýtus | Malý účinek má jen u artrózy. Kolenům víc pomůže síla a míň kil.
Protein je jen jídlo v prášku. | pravda | Hodí se, když bílkoviny nestíháš z talíře. Povinný není.
Než se doplněk v Česku začne prodávat, úřad ověří, že funguje. | mýtus | Výrobce ho jen ohlásí. Kontroly přijdou až potom.`);
  const D2 = mc('vqd', `
Která forma kreatinu je nejlepší? | monohydrát/etylester/hydrochlorid/Kre-Alkalyn | monohydrát | Je nejlíp prozkoumaný a nejlevnější.
Kolik kreatinu denně berou dospělí? | 5 g/50 g/půl kila týdně/0,05 g | 5 g | Dětem ho odborníci z podcastu nedoporučují.
Která forma hořčíku se dobře vstřebá? | bisglycinát/oxid/chlorid/sulfát | bisglycinát | Dobré jsou i citrát, malát a laktát.
Kolik EPA a DHA denně berou lidé z podcastu? | asi 1 g/asi 1 mg/asi 50 g/asi 100 g | asi 1 g | Kdo jí dvakrát týdně tučnou rybu, doplněk nepotřebuje.
Do kdy má smysl začít s pastilkami zinku? | do 24 hodin od prvních příznaků/až po týdnu/až po uzdravení/je to úplně jedno | do 24 hodin od prvních příznaků | Můžou zkrátit rýmu o den až dva.
Kde je úřední seznam podvodných e-shopů? | na webu SZPI/v reklamě/u influencera/na obalu doplňku | na webu SZPI | Stránka se jmenuje Rizikové stránky.`);
  const Z1 = tf('vqz', `
BCAA potřebuje každý, kdo posiluje. | mýtus | Jsou v mase, mléku i v proteinu. Navíc už nic nepřidají.
L-karnitin pálí tuky. | mýtus | Třicet let výzkumu to nepotvrdilo. Tělo si ho vyrobí samo.
Spalovač tuků funguje hlavně díky kofeinu. | pravda | Přidá pár desítek kalorií. To umí i obyčejná káva.
Šťáva z řapíkatého celeru vyčistí tělo. | mýtus | Průjem není očista. O čištění se starají játra a ledviny.
Spirulina dodá veganům vitamin B12. | mýtus | Je v ní jen podoba B12, kterou tělo neumí použít.
Zdravý člověk potřebuje multivitamin. | mýtus | V přehledech studií nepomohl. Smysl má doplnit to, co opravdu chybí.
Test potravinových intolerancí z krve pozná, co nesneseš. | mýtus | Protilátky IgG ukážou jen to, co jíš.
„Přírodní Ozempic“ funguje skoro jako lék. | mýtus | Vlastní hormon vydrží v krvi minutu až dvě, lék celý týden.
Třezalka může vypnout účinek antikoncepce. | pravda | A taky antidepresiv a dalších léků. Vždycky se ptej v lékárně.
Na „vitamin B17“ se dá otrávit. | pravda | Je to amygdalin a v těle se mění na kyanid.
Slib rychlého zhubnutí na obalu je varování. | pravda | V takových přípravcích se našly i zakázané látky.`);
  const Z2 = mc('vqz', `
Co v těle opravdu čistí krev? | játra a ledviny/bylinný čaj/náplasti na nohy/celerová šťáva | játra a ledviny | Pracují pořád a zadarmo.
Co je na energeťácích pro děti nejhorší? | kofein a zkažený spánek/bublinky/barva plechovky/studená teplota | kofein a zkažený spánek | Únava se jen schová a druhý den je horší.
Čím nahradíš BCAA? | jídlem s bílkovinou/cukrem/solí/alkalickou vodou | jídlem s bílkovinou | Třeba tvarohem, vejcem nebo masem.
Kdo ti nejlíp řekne, jestli se doplněk snese s tvým lékem? | lékárník/prodavač v e-shopu/influencer/kamarád z posilovny | lékárník | Vezmi s sebou obal.`);
  const R1 = tf('vqr', `
Po 17. hodině se už nemá jíst. | mýtus | Rozhoduje celý den. Jen velkou večeři dej 2 až 3 hodiny před spaním.
Bez snídaně se zpomalí metabolismus. | mýtus | Snídaně je na tobě. Hodí se, když tě bez ní honí mlsná.
Po 16 hodinách bez jídla se zapne úklid buněk. | mýtus | U lidí jsou slabé změny vidět až po dni a déle a přínos nikdo neprokázal.
Jíst každé dvě hodiny zrychlí metabolismus. | mýtus | Trávení spálí stejně, ať jíš třikrát, nebo šestkrát.
Kofein ubere ze spánku v průměru tři čtvrtě hodiny. | pravda | A taky kus hlubokého spánku.
Energeťák patří nejpozději 13 hodin před spaní. | pravda | Má víc kofeinu než káva. Dětem nepatří vůbec.
Nevyspaný člověk sní druhý den víc. | pravda | Po čtyřech hodinách spánku asi o 500 kalorií.
Cvičit nalačno je na hubnutí lepší. | mýtus | Na výsledku se nic nezmění.
Po třicítce se metabolismus prudce zpomalí. | mýtus | Mezi dvacítkou a šedesátkou je skoro stejný. Mění se to, kolik se hýbeš.
Keto spálí víc tuku než jiná dieta se stejnou energií. | mýtus | Rychleji odejde jen voda.
Kdo málo spí, častěji nastydne. | pravda | Pod šest hodin spánku je to asi čtyřikrát častěji.
O víkendu se dá dohnat spánek z celého týdne. | mýtus | Něco doženeš, celý ne. Tělo má nejradši podobný čas každý den.
Energeťák doplní energii. | mýtus | Jen na chvíli schová únavu a zkazí další noc.`);
  const R2 = mc('vqr', `
Kolik hodin před spaním vypít poslední kávu? | asi 9/asi 1/asi 2/asi 20 | asi 9 | Starší rada zněla šest hodin, nové přehledy ji posunuly.
Kolik má spát třináctiletý? | 8 až 10 hodin/5 hodin/6 hodin/14 hodin | 8 až 10 hodin | Ve spánku rosteš a mozek si ukládá, co ses učil.
Kolik hodin před spaním večeřet? | 2 až 3/0/8/12 | 2 až 3 | Plný žaludek zhorší spánek a může pálit žáha.
Co při hubnutí chrání svaly? | posilování a bílkoviny/sauna/celerová šťáva/hladovka | posilování a bílkoviny | Bez nich mizí s tukem i svaly.
Kolik poctivých sérií týdně stačí na jeden sval? | 8 až 15/1/60/100 | 8 až 15 | Rozděl je do dvou dnů.
Co pomůže usnout? | tma a mobil stranou/energeťák/těžký trénink těsně před spaním/napínavá hra | tma a mobil stranou | Hodinu před spaním ztlum světla.`);
  const T1 = tf('vqt', `
Kuře se má před vařením opláchnout. | mýtus | Voda rozstříkne bakterie po kuchyni. Zabije je až teplo.
Z plesnivého chleba stačí odkrojit kousek. | mýtus | Plíseň je i tam, kde ji nevidíš. Vyhoď celý.
Kuřata v EU rostou díky hormonům. | mýtus | Hormony jsou zakázané. Pomáhá šlechtění a krmivo.
Syrové červené fazole jsou jedovaté. | pravda | Stačí jich pár. Namoč je, slij a aspoň 30 minut prudce vař.
Vitamin C zabrání nachlazení. | mýtus | Jen ho asi o desetinu zkrátí.
S horečkou se nemá cvičit. | pravda | Hrozí zánět srdce. Počkej, až budeš zdravý.
Vysoký tlak bolí, takže ho poznáš. | mýtus | Nebolí roky. Pozná se jen měřením.
Mikrovlnka udělá z jídla jed. | mýtus | Jen ho ohřeje, a docela šetrně. Dej jídlo na talíř, ne do poškrábaného plastu.
Prkno a sed u zdi pomáhají snížit tlak. | pravda | Výdrže vyšly v porovnání cviků nejlíp.
Každé éčko škodí. | mýtus | E300 je vitamin C a E260 ocet. Omezit se vyplatí hlavně uzeniny.
Neumytý plod je horší než kuře na stejném prkénku. | mýtus | Je to naopak. Ze syrového masa hrozí skutečná otrava.`);
  const T2 = mc('vqt', `
Jaký tlak je ideální? | pod 120 na 70/kolem 160 na 100/kolem 200 na 120/je to jedno | pod 120 na 70 | Od 140 na 90 patříš k lékaři.
Jak často je prohlídka u praktika zdarma? | jednou za dva roky/každý týden/jednou za deset let/nikdy | jednou za dva roky | I když se cítíš zdravý.
Po jídle ti otéká krk a špatně se dýchá. Co teď? | hned volat 155/počkat do rána/vypít mléko/jít se proběhnout | hned volat 155 | Může to být těžká alergická reakce.
Kdy můžeš při nachlazení lehce cvičit? | když máš jen rýmu/když máš horečku/když tě bolí celé tělo/když máš silný kašel | když máš jen rýmu | Co je pod krkem, to patří do postele.
Kam v lednici patří syrové maso? | dolů do krabičky/nahoru nad salát/do dveří/vedle dortu bez obalu | dolů do krabičky | Nemá na co kapat.`);
  const TOP = {
    vqj: { t: 'Jídlo na talíři', d: 'Bílkoviny, vláknina, oleje a mýty o jídle', items: [...J1, ...J2], h: 'Půlka talíře zelenina a ovoce, čtvrtka bílkoviny, čtvrtka příloha. Vláknina 30 g denně.', rules: ['Půlka talíře je zelenina a ovoce, čtvrtka bílkoviny, čtvrtka příloha.', 'Dospělému prospívá 1,2 až 1,6 g bílkovin na kilo váhy denně.', 'Vláknina: asi 30 g denně. Nejvíc jí mají luštěniny a celozrnné.', 'Ryba dvakrát týdně, první volba je olivový a řepkový olej.', 'Lepek, vejce ani mléko zdravému člověku nevadí.'], kid: { h: 'Půlka talíře zelenina a ovoce, čtvrtka bílkoviny, čtvrtka příloha.', rules: ['Půlka talíře je zelenina a ovoce, čtvrtka bílkoviny, čtvrtka příloha.', 'Do každého jídla dej něco s bílkovinou: vejce, tvaroh, maso nebo luštěniny.', 'Nejvíc vlákniny mají luštěniny a celozrnné pečivo.', 'Ryba dvakrát týdně, první volba je olivový a řepkový olej.', 'Lepek, vejce ani mléko zdravému člověku nevadí.'] } },
    vqc: { t: 'Cukr, sůl a pití', d: 'Kde se schovávají a co pít', items: [...C1, ...C2], h: 'Nejvíc cukru je v pití, nejvíc soli v hotových jídlech. Voda stačí.', rules: ['Půllitr koly má 53 g cukru, asi 13 kostek.', 'Ovoce není problém, sladké pití ano.', 'Soli stačí čajová lžička denně. Většina je schovaná v hotovém jídle.', 'Do hodiny sportu stačí voda.', 'Káva, čaj i mléko se do pití počítají.'] },
    vqd: { ad: 1, t: 'Doplňky', d: 'Kolik, v jaké formě a kdy (pro dospělé)', items: [...D1, ...D2], h: 'Základ: omega-3, vitamin D, hořčík, kreatin monohydrát a protein, když nestačí jídlo.', rules: ['Doplňky jsou pro dospělé a až po jídle, pohybu a spánku.', 'Kreatin: monohydrát, 5 g denně, bez vysazování.', 'Vitamin D ber s jídlem, ve kterém je tuk. Strop je 4 000 jednotek denně.', 'Hořčík: bisglycinát nebo citrát, ne oxid.', 'U omega-3 počítej EPA a DHA, ne gramy oleje.', 'Úřad účinnost doplňků předem neověřuje.'] },
    vqz: { t: 'Zbytečnosti a podvody', d: 'Za co neutrácet a na co si dát pozor', items: [...Z1, ...Z2], h: 'BCAA, karnitin, spalovače, detoxy a testy intolerancí nepomohou.', rules: ['BCAA, L-karnitin a testosteronové boostery svalům nepomáhají.', 'Tělo čistí játra a ledviny, žádný detox nepotřebuje.', 'Test intolerancí IgG ukáže jen to, co jíš.', 'Třezalka ruší účinek mnoha léků.', 'Slib rychlého zhubnutí je varování.'], kid: { h: 'BCAA, detoxy a energeťáky k ničemu nejsou.', rules: ['BCAA máš v mase, mléku i vejcích. Prášek nepotřebuješ.', 'Tělo čistí játra a ledviny, žádný detox nepotřebuje.', 'Zdravý člověk nepotřebuje multivitamin.', 'Energeťák zkazí spánek a druhý den je hůř.', 'Na doplňky se ptej v lékárně, ne na internetu.'] } },
    vqr: { t: 'Den, spánek a hubnutí', d: 'Kdy jíst, kdy kávu a co je jen pověra', items: [...R1, ...R2], h: 'Rozhoduje celý den, ne hodina. Káva 9 hodin před spaním.', rules: ['Po páté odpoledne se jí normálně. Večeře 2 až 3 hodiny před spaním.', 'Poslední káva 9 hodin před spaním.', 'Půst je jen jiný způsob, jak sníst míň.', 'Nevyspaný člověk sní víc.', 'Při hubnutí chrání svaly posilování a bílkoviny.'], kid: { t: 'Den a spánek', d: 'Večeře, kofein a spaní', h: 'Jez pravidelně, spi 8 až 10 hodin a energeťáky vynech.', rules: ['Po páté odpoledne se jí normálně. Večeře 2 až 3 hodiny před spaním.', 'Ve třinácti potřebuješ 8 až 10 hodin spánku.', 'Energeťáky dětem nepatří. Schovají únavu a zkazí spánek.', 'Hodinu před spaním ztlum světla a odlož mobil.', 'Kdo málo spí, častěji nastydne.'] } },
    vqt: { t: 'Kuchyň a zdraví', d: 'Bezpečné jídlo, nemoc a prohlídky', items: [...T1, ...T2], h: 'Kuře neoplachovat, plesnivé vyhodit, tlak měřit.', rules: ['Kuře se neoplachuje a syrové maso má vlastní prkénko.', 'Plesnivé jídlo se vyhazuje celé.', 'Červené fazole namočit, slít a 30 minut prudce vařit.', 'S horečkou se necvičí.', 'Tlak nad 140 na 90 patří k lékaři.', 'Otok v krku a dušnost po jídle: volat 155.'] }
  };
  const CHS = [{ t: 'Jídlo a pití', d: 'Talíř, cukr, sůl a voda', topics: ['vqj', 'vqc'] }, { t: 'Doplňky', d: 'Co ano a co ne', topics: ['vqd', 'vqz'] }, { t: 'Den a zdraví', d: 'Spánek, hubnutí, kuchyň a prohlídky', topics: ['vqr', 'vqt'] }];
  const KEYS = { vqj: ['bílkovin', 'vláknin', 'zelenin', 'olej', 'lepek', 'mléko', 'vejce'], vqc: ['cukr', 'sůl', 'soli', 'pití', 'voda', 'sladid'], vqd: ['doplň', 'kreatin', 'hořčík', 'omega', 'vitamin', 'protein'], vqz: ['bcaa', 'karnitin', 'detox', 'spalovač', 'intoleranc'], vqr: ['snídan', 'večeř', 'káva', 'kofein', 'spánek', 'půst', 'hubnut'], vqt: ['kuře', 'plíseň', 'tlak', 'horečk', 'éčk', 'prohlídk'] };
  const OT = [].concat(J1, J2, C1, C2, D1, D2, Z1, Z2, R1, R2, T1, T2);
  /* jen pro dospělé: doplňky, dávky, hubnutí a léky; dětem se tyhle otázky neukážou */
  const DOSP = ['Kolik bílkovin na kilo', 'L-karnitin', 'Spalovač', '„Přírodní Ozempic“', 'Třezalka', 'Na „vitamin B17“', 'Slib rychlého', 'Bez snídaně', 'Po 16 hodinách', 'Jíst každé dvě', 'Nevyspaný člověk', 'Cvičit nalačno', 'Po třicítce', 'Keto', 'Kolik hodin před spaním vypít', 'Co při hubnutí', 'Kolik poctivých sérií', 'Kdo ti nejlíp řekne'];
  for (const q of OT) if (q.t === 'vqd' || DOSP.some(x => q.q.startsWith(x))) q.ad = 1;
  return { DILY, SK, TEM, DOP, MISTO, NAKUP, JID, NAP, SVAC, VYMEN, TRID, SULK, CHYBY, TOP, CHS, KEYS, all: () => OT };
})();
