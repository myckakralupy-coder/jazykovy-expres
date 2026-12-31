# Rodinný expres – návod

Rodinná aplikace: Jazykový expres (němčina a angličtina), školní předměty pro 7. ročník a společný nákupní seznam. Běží v prohlížeči, dá se přidat na plochu telefonu a po prvním otevření funguje i bez internetu. Všechna data zůstávají ve vašich zařízeních. Nikam se neodesílají a nikdo za ně neplatí.

## Co je v balíčku

| Soubor | K čemu slouží |
|---|---|
| `index.html` | vzhled aplikace |
| `course.js` | znalostní databáze: 12 stanic pro každý jazyk, příběhy, rozhovory, gramatická příručka |
| `core.js`, `lesson.js`, `ui.js` | logika aplikace (lekce, opakování FSRS, profily, zálohy) |
| `sw.js` | offline režim |
| `manifest.webmanifest`, `icons/` | instalace na plochu |
| `fonts/` | písma Figtree a Caveat (licence SIL OFL, soubory licencí jsou přiložené) |
| `skola.js` | rozvrh, otázky po škole, plánování učení s babičkou, přehled Škola (Přehled, Známky, Učení, Rozvrh) |
| `baka.js` | připojení Bakalářů (přihlášení, stažení novinek, nastavení upozornění) |
| `tm.js` | čas učení: počítá jen opravdové učení, nečinnost a aplikaci v pozadí vynechá |
| `vo.js` | Být v obraze – vzdělávání pro dospělé: moderní témata a všeobecný přehled (25 témat, otázky s vysvětlením) |
| `pz.js` | poznávačka ptáků (fotky z Wikipedie nebo z učebnice, kartičky, psaní jmen, zkouška nanečisto) |
| `shop.js` | nákupní seznam (společný, soukromá sekce rodičů, obchody, oblíbené s fotkami) |
| `acct.js` | účty: přihlášení jménem a heslem, správce rodiny a práva, na každém zařízení stejná rodina |
| `dk.js` | Dárkovník: soukromé tipy na dárky každého člena (lidé, data, tipy, nákup dárků) a společní lidé – třeba děti pro oba rodiče |
| `uk.js` | úkolovník: úkoly pro děti (domácnost, škola), potvrzení, odškrtnutí, pochvala a body, spojení s nákupem |
| `kal.js` | rodinný kalendář a odpočet (svátky, prázdniny, narozeniny, Kalendář Google) |
| `lek.js` | léky a vitamíny: rozvrh pro každého, připomínky, hlídání, co se s čím bere, denní součty a limity |
| `rec.js` | receptář: jídla, smoothie, dezerty a stacky, sbírka receptů, skryté i sdílené recepty |
| `mot.js`, `mot.css` | Motory: kapitoly krok za krokem, souboj motorů, mapa kolem motoru, dílna a napojení na otázky |
| `mot/` | obrázky kapitol Motorů (vykreslené z týchž 3D modelů) |
| `mot3d.js` | 3D modely motorů, převodovky, spojky, diferenciálu a aut (staví se v prohlížeči, nic se nestahuje) |
| `motjizda.js`, `motzvuk.js`, `motdata.js`, `motmapa.js` | jízda s řazením, počítaný zvuk motorů, slovníček a otázky, schéma okruhů |
| `hod.js`, `hod.css` | Hodinky: lekce čtení ručiček, trénink, minutovka, strojek zevnitř a hodinářská dílna |
| `hod3d.js`, `hodcif.js`, `hoddata.js`, `hod/` | 3D strojky (mechanický, automat, na baterku), ciferník s ručičkami, díly, závady, otázky a obrázky kapitol |
| `dom.js`, `dom.css` | Domácí práce: společný základ, část Prádlo (vyfotit a roztřídit, vyprat, usušit, visačka), okénko na chybové kódy a hry |
| `domdata.js`, `domkody.js`, `domobr.js` | pravidla třídění, programy, skvrny a otázky, chybové kódy a jejich hledání, kresby oblečení a symbolů |
| `kuch.js`, `kuch.css` | Domácí práce, část Kuchyň: trouba, myčka, varná deska a robot krok za krokem, cvičné panely, vaření receptů s robotem |
| `kuchdata.js`, `kuchobr.js` | tabulky a návody pro stroje v kuchyni, jejich kódy a otázky, kresby strojů a nádobí |
| `domfoto.js`, `domsit.bin` | rozpoznání prádla z fotky přímo v telefonu (barvy počítá program, druh malá neuronová síť) |
| `vyz.js`, `vyz.css` | Výživa: témata, pomůcky na vyzkoušení, doplňky, hra Pravda, nebo mýtus a seznam dílů |
| `vyzdata.js`, `vyzobr.js` | obsah Výživy (témata, doplňky, otázky, díly podcastu) a její kresby |
| `fit.js`, `fit.css` | Fitness: profil každého člena, etapy podle věku, plán tréninku, výběr svalu, programy, pokrok |
| `fitdata.js`, `fitanim.js`, `fit3d.js` | 208 cviků s popisem, jejich pohyby a 3D trenér, který je předvádí |
| `fitplay.js`, `fittv.js`, `tv.html` | přehrávač tréninku s hlasem, cvičení na televizi (telefon jako ovladač) |
| `fitdech.js`, `fitjidlo.js`, `fithod.js` | dechová cvičení, jídelníček s kaloriemi, hodinky a Samsung Health |
| `three.min.js` | knihovna three.js pro 3D (licence MIT, `three.LICENSE.txt`) |
| `priv.js` | soukromé úložiště účtu (skryté recepty, soukromé léky – vidí jen ten, kdo je zadal) |
| `tema.js` | sváteční vzhled podle data (Vánoce, Velikonoce, Halloween…) |
| `souhrn.js` | souhrn mého nastavení a přehled nastavení rodiny pro správce |
| `hledat.js` | vyhledávání přes celou aplikaci |
| `config.js` | volitelné nastavení automatické zálohy na Google Disk a rodinného serveru |
| `.nojekyll` | technický soubor pro GitHub Pages |

## 1. Zveřejnění zdarma na GitHub Pages

Offline režim a instalace na plochu potřebují adresu s `https`. GitHub Pages ji dá zdarma a natrvalo.

1. Na github.com klikněte na **+ → New repository**, jako název zadejte `jazykovy-expres`, zvolte **Public** a klikněte na **Create repository**.
2. Klikněte na **uploading an existing file**, přetáhněte všechny soubory a složky z balíčku a potvrďte **Commit changes**.
3. Otevřete **Settings → Pages**. V části *Build and deployment* nastavte **Source: Deploy from a branch**, **Branch: main** a složku **/ (root)** a klikněte na **Save**.
4. Za 1–2 minuty aplikace běží na adrese `https://VAS-UCET.github.io/jazykovy-expres/`.

Repozitář je veřejný, takže kdokoli uvidí kód aplikace. Vaše data v něm ale nejsou, zůstávají v telefonech.

## 2. Instalace do telefonu

**Android (Chrome):** otevřete adresu aplikace a klepněte na **Přidat na plochu** přímo v aplikaci. Případně zvolte v menu **⋮ → Instalovat aplikaci**.

**iPhone (Safari):** otevřete adresu v Safari, klepněte na **Sdílet** (čtvereček se šipkou, v novém iOS je pod tlačítkem ⋯), zvolte **Přidat na plochu** a potvrďte **Přidat**.

> Na iPhonu má aplikace na ploše vlastní úložiště, oddělené od Safari. Učte se proto vždy přes ikonu na ploše.

Po prvním otevření funguje aplikace bez internetu. Hlasy pro výslovnost jsou součástí telefonu. Kdyby některý chyběl, stáhnete ho v nastavení telefonu: Android → Převod textu na řeč, iPhone → Zpřístupnění → Mluvený obsah → Hlasy.

## Jak je aplikace uspořádaná

Po otevření je **Domů** – hlavní rozcestník, kde je všechno na jednom místě:

- **Přehledy dítěte** (u rodičů a babičky nahoře, Max je má pod dlaždicemi jako „Moje přehledy“): kde dnes je (ve škole, pauza, po škole), průměr známek, čas učení za týden, úkoly a nejbližší písemka. Tlačítka **Přehled**, **Známky**, **Učení** a **Rozvrh** otevřou rovnou danou záložku Školy. Dítě bez rozvrhu má tlačítko **Nastavit**. Dokud v rodině žádné dítě není, nabídne dlaždice Škola **Přidat dítě**.
- **Dlaždice oblastí** – všechny vždycky, i ty, které ještě nejsou založené (pak ukážou, co je potřeba udělat):
  - **Učení** – Motory (jak fungují motory a převodovka), Hodinky (jak se čtou ručičky a jak funguje strojek), Jazykový expres (němčina, angličtina), školní předměty pro 7. ročník, pro dospělé Čeština pro dospělé a Být v obraze, focení úloh ze sešitu.
  - **Škola** – rozvrh, úkoly a písemky, plánování učení s babičkou.
  - **Úkoly** – co mají děti udělat a jak pomoct doma; děti úkol potvrdí a odškrtnou.
  - **Nákup** – společný nákupní seznam (dokud není založený, nabídne Založit).
  - **Dárky** – soukromý Dárkovník každého přihlášeného; děti jde mít společné s druhým rodičem.
  - **Fitness** – tréninky podle věku a domácí posilovny, jóga, dech a jídelníček.
  - **Domácí práce** – prádlo a kuchyň: jak vyprat, usušit, upéct, uvařit a naplnit myčku, co stroje hlásí.
  - **Výživa** – co jíst, co pít a které doplňky mají smysl, stručně a bez pověr.
  - **Rodina** – členové, přihlášení a práva (správce), výzva týdne, žebříček.
- **Aplikace** – všechny aplikace z Učení jedním klepnutím: Němčina, Angličtina, Matematika, Čeština, Dějepis, Přírodopis, Poznávačka ptáků, Vyfotit úlohu, Čeština pro dospělé a Být v obraze. U jazyků je vidět, kolik slovíček čeká na opakování.

Na dlaždicích je vidět, co je nového: kolik je na nákupním seznamu, kdo je zrovna v obchodě, jestli dítě píše písemku nebo čeká učení na potvrzení. Spodní lišta ukazuje jen oblasti, které už se používají. Tlačítko **Zpět** (šipka v Androidu) vrací vždy o krok zpátky, z Domů se aplikace zavře až po druhém stisknutí.

## 3. Celá rodina – účet, správce a přihlášení

- **Založení rodiny = správce:** na jednom zařízení zvolte **Založit novou rodinu** (Domů nebo Rodina) a zadejte své jméno, e-mail a heslo. Kdo rodinu založí, je **správce rodiny**. Na jiném zařízení nebo telefonu už nic nezakládejte – vznikla by druhá, oddělená rodina.
- **Další zařízení:** otevřete aplikaci, klepněte na **Přihlásit se** a zadejte e-mail (nebo přihlašovací jméno) a heslo. Heslo nevíte? **Poslat přihlašovací odkaz na e-mail** – klepnete na odkaz v e-mailu a jste přihlášení. Uvidíte totéž co všude jinde: členy rodiny, postup, Školu, známky, úkoly i nákupní seznam.
- **Ostatní členové (Max, babička, Zuzana…):** správce v Rodině u člena klepne na **Přístupy → Poslat odkaz zprávou** a pošle odkaz přes WhatsApp, SMS nebo Messenger (tlačítka jsou přímo v okně, jde i Zkopírovat). Člen na svém telefonu nebo tabletu klepne na odkaz a je přihlášený – heslo ani e-mail nepotřebuje. Pozvánka platí 7 dní, jde použít jednou a platí vždy jen poslední vytvořený odkaz. Když se členovi aplikace někdy odhlásí, správce mu stejně pošle nový odkaz (ten platí 2 dny). Jde to u členů bez vlastního e-mailu a u dětí; kdo má vlastní e-mail, nechá si odkaz poslat na něj.
- **Pozvánka e-mailem:** totéž e-mailem – Přístupy → **Pozvat e-mailem**. Kdo má e-mail, nechá si pak nový přihlašovací odkaz poslat sám. Heslo si nastaví jen ten, kdo chce (z odkazu „Chci si nastavit i heslo“); kdo nemá e-mail, přihlašuje se pak jménem a tím heslem.
- **Přihlásit další zařízení odkazem:** každý přihlášený si v Rodině u svého jména (Přístupy, u člena bez správcovství Přihlášení) klepne na **Přihlásit další zařízení** a pošle si odkaz do telefonu nebo tabletu.
- **E-mail u staršího účtu:** kdo má účet jen se jménem, tomu Domů nabídne **Doplňte e-mail** (nebo Rodina → u přihlášení **Doplnit e-mail**). Pak se přihlašuje e-mailem a přijde mu přihlašovací odkaz.
- **Kdo co smí – rychle:** Já → **Kdo co smí – přístupy členů** (jen správce) ukáže tabulku; klepnutím na jméno v záhlaví upravíte, kam má člen přístup.
- **Vlastní nákupní seznam** (třeba babička): v přístupech zaškrtněte „Vlastní nákupní seznam“. Člen pak na svém telefonu místo rodinného seznamu dostane vlastní – jen pro sebe; rodinný seznam ani soukromou sekci neuvidí.
- **Co kdo smí:** správce u člena (Přístupy) zaškrtá oblasti – Úkoly, zadávat úkoly, Škola, Známky, Nákupní seznam, soukromá sekce nákupu, Dárkovník, „Kdo se učí“, přidávat členy. Může z člena udělat i dalšího správce. Na ostatních zařízeních se změna projeví do pár minut.
- **Zapomenuté heslo:** v přihlášení klepněte na **Poslat přihlašovací odkaz na e-mail**. Odkaz platí hodinu, jde použít jednou a otevřete ho na zařízení, kde se chcete přihlásit. Nové heslo si pak můžete nastavit v Rodině → **Změnit heslo** (staré k tomu není potřeba). Bez e-mailu: členům nastaví nové heslo správce (Přístupy → **Nové heslo**), případně pomůže záchranný kód, pokud jste si ho dřív vytvořili. Po 5 špatných pokusech se účet na chvíli zamkne (15 min, pak déle); přihlašovací odkaz zámek zruší.
- **Posílání e-mailů:** aplikace posílá odkazy a pozvánky z Gmailu správce. V Supabase → Edge Functions → Secrets musí být **SMTP_USER** (ten Gmail) a **SMTP_PASS** (heslo pro aplikace z účtu Google, myaccount.google.com/apppasswords – vyžaduje zapnuté dvoufázové ověření).
- **Ztracený telefon:** správce → Přístupy → **Odhlásit ze všech zařízení**. Na těch zařízeních se aplikace odhlásí a data rodiny z nich zmizí.
- **Profily, které už v zařízení byly:** při přihlášení se spojí s rodinou. Stejné jméno = stejný člověk (body a dny se sečtou, nic se nezdvojí). Když na zařízení byl někdo s jiným jménem, aplikace se zeptá „Je to váš dosavadní postup?“.
- **Někdo je v rodině dvakrát:** správce → Rodina → **Sloučit dva členy** (zmizet může jen ten, kdo nemá přihlášení).
- **Odhlásit se:** Rodina → **Odhlásit se**. Data rodiny zůstanou na serveru, ze zařízení zmizí.
- **Každý jen ve svém profilu:** na zařízení, kde je někdo přihlášený, se otevírá jen jeho profil. Do cizího profilu se nejde podívat ani přepnout – nikomu, ani správci. Otevře ho jen heslo toho člověka nebo jeho přihlašovací odkaz.
- **Nikdo nikoho nepřejmenuje ani nesmaže:** kdo má vlastní přihlášení, tomu se jméno nemění a z rodiny zmizet nemůže, ani správcem. Narozeniny, barvu, jazyky, denní cíl a režim soustředění si každý nastaví sám: Já → **Upravit**. Jen člena, který ještě nemá přihlášení (třeba omylem přidaného), může správce opravit, smazat nebo sloučit.
- **Věk členů** (dítě, teenager, dospělý) nastavuje správce: Přístupy → Věk. Dítě se samo na dospělého nepřepne, protože podle věku se řídí, co vidí.
- **Jeden tablet pro více lidí:** přihlaste ho na toho, kdo ho používá nejvíc. Když na zařízení správce zůstal otevřený někdo jiný, zůstane tam a zpátky na správce se jde jen heslem nebo přihlašovacím odkazem (Rodina → **Zpět na profil**), nebo ho tam můžete **přihlásit natrvalo**.
- Starší odkazy „#rodina=…“ pořád fungují, ale už nejsou potřeba. Profil toho, kdo má vlastní přihlášení, neotevřou.
- **Rodinná výzva:** společný týdenní cíl v XP. Cíl změníte v **Rodina → Cíl**.

## Úkolovník

- **Zadat úkol:** Úkoly → **Zadat úkol**. Vyberte, pro koho (i víc dětí naráz), co (nebo klepněte na hotovou pomoc v domácnosti – koš, myčka, nádobí, pokoj, prádlo, nákup…), kdy (dnes, zítra, jiný den, kdykoli, nebo opakovat každý den či ve vybrané dny), případně do kolika hodin a kolik bodů ⭐ za pochvalu.
- **Dítě úkol potvrdí:** hned mu přijde upozornění, na Domů vidí „Nový úkol“ s tlačítkem **Beru to 👍**. Rodič pak u úkolu vidí **Potvrzeno** a čas. Nepotvrzený úkol dítěti za 2 hodiny připomene aplikace sama; termín připomene hodinu předem (bez času v 16:00).
- **Hotovo a pochvala:** dítě odškrtne **Hotovo**, rodiči přijde upozornění a úkol je v sekci **Ke kontrole** – **Pochválit** (dítě dostane body) nebo **Vrátit** s poznámkou, co ještě chybí.
- **Body:** dítě vidí své ⭐ za tento týden, rodiče u každého dítěte.
- **Nákup:** úkol „Nakoupit podle seznamu“ ukazuje, co je na nákupním seznamu, a otevře ho. Když dítě v Nákupu klepne **Jdu nakupovat**, úkol je potvrzený, a po **Nakoupeno** se sám odškrtne. V Nákupu je tlačítko **Zadat nákup dítěti**.
- **Upravit nebo smazat:** klepněte na název úkolu.
- Upozornění na telefonu se zapínají v Úkolech (tlačítko **Zapnout**) – na dětském telefonu i u rodičů.

## Upozornění – všechna na jednom místě

- **Já → 🔔 Upozornění:** přehled všech upozornění se stavem a přepínačem: rodinná upozornění na tomhle telefonu (úkoly, rozvrh, škola, léky, známky, odměny), nové známky z Bakalářů pro mě, připomínky rozvrhu a léků (počet, odkaz na úpravu), nákup (přidané věci / jde nakupovat), letáky v pátek a připomínka učení. Nahoře je vidět, jestli telefon upozornění povolil (a co dělat, když jsou v prohlížeči zakázaná). Přepínače platí pro daný telefon.

## Denní rozvrh, body a odměny (v Úkolech)

- **Rozvrh:** Úkoly → **🗓️ Denní rozvrh** → **✨ Vložit vzorový rozvrh** (pro vybrané členy) a pak upravit, nebo **+ Přidat**. U položky je čas, co, pro koho (víc lidí = společná položka), dny (Po–Pá, víkend, Ne–Čt večer…), body a **🔔 připomínka** do telefonu v ten čas.
- **Učení** (druh položky): odškrtne se samo, když se v aplikaci opravdu učí nastavený počet minut. Tlačítko **Začít** otevře učení (školák Škola → Učení).
- **Taška na zítra:** ukáže předměty na příští školní den, co nezapomenout (cvičky, výtvarka…) a písemky z Bakalářů. Když zítra není škola, přeskočí se.
- **Můj den:** člen s rozvrhem vidí v Úkolech svůj den s **Teď** a **Další** a odškrtává. Na dlaždici Úkoly na Domů je vidět, co je teď; v režimu soustředění je aktuální položka nahoře.
- **Body ⭐:** za úkoly po pochvale, za položky rozvrhu a za učení (1 ⭐ za 10 minut opravdového učení, nejvýš 5 za den; počítá se od 13. 12. 2026). Rodič může body přidat nebo ubrat ručně (**± Body**).
- **Odměny:** **🎁 Body a odměny** → vložit příklady (hraní, film, výběr večeře, kino…) a upravit, nebo přidat vlastní. Člen si klepne **Chci**, rodičům přijde upozornění, po schválení se body odečtou, zamítnutím se vrátí.
- Rozvrh a odměny spravují členové se „Zadávat úkoly“, kteří sami rozvrh nemají (rodiče). Upozornění na žádost o odměnu chodí jim.

## Počasí

- Na Domů pod pozdravem: **Dobříš** (výchozí) – teď, dnes, zítra a pozítří: ikona a nejvyšší / nejnižší teplota z modelu **ALADIN ČHMÚ** pro to místo.
- Klepnutím podrobnosti: srážky po dnech a **textová předpověď meteorologů ČHMÚ** pro kraj (vítr, výstrahy).
- **Místo:** v podrobnostech jde vyhledat jiné město nebo obec, nebo zapnout **📍 Podle polohy telefonu** (poloha se pak obnovuje sama, zůstává v telefonu a ven jdou jen zaokrouhlené souřadnice). Tlačítko Dobříš vrátí výchozí místo. Nastavení platí pro každý telefon zvlášť.
- Bez internetu zůstane poslední stažená předpověď.

## Režim soustředění (ADHD)

- **Zapnutí:** každý sám v **Já → Režim soustředění**.
- **Domů** ukáže jen jednu věc, kterou je teď potřeba udělat (úkol, krátké učení, nebo dnešní událost) s velkým tlačítkem **Začít**, pod ní nejvýš tři další. Zbytek je pod **Ukázat všechno**.
- **Učení po malých dávkách:** lekce nejvýš 8 úkolů, matematika a předměty po 5 příkladech, v lekci odpočet **5 minut** soustředění a pak pochvala a nabídka pauzy. Tlačítko s reproduktorem přečte zadání nahlas česky.
- **Bez rušení:** větší písmo, žádné poskakující animace, konfety ani počítadla v řadě.

## Léky a vitamíny

- **Přidat:** Léky → **Přidat**. Vyberte, co to je (vitamín D, hořčík, železo, multivitamín, lék na předpis…), kolik najednou, v kolik (ráno, poledne, večer, před spaním nebo vlastní čas), jak (s jídlem, s jídlem s tukem, nalačno) a jak často (každý den, vybrané dny, obden). V **Další nastavení** je obsah účinné látky (pro hlídání limitů), zásoba v kusech, kúra od–do a poznámka.
- **Kdo co vidí:** každý svůj rozvrh, správce všechny, dospělí s právem **Léky dětí** rozvrhy dětí. Položka **Soukromé** uvidí jen ten, kdo ji zadal (ani správce).
- **Dnes:** dávky podle času. Klepnutím se položka odškrtne, **Vzato všechno** odškrtne celou dávku. Dávka je **Teď** od půl hodiny předem, po dvou hodinách **Ještě nevzato**. Pod tím zítřek a posledních 7 dní se sérií.
- **Připomínky:** na telefonu jednou **Zapnout** (v Lécích). Telefon se ozve v čas dávky, za 30 minut znovu, a na Androidu jde rovnou klepnout **Vzato ✓** v upozornění. **Hlídání:** komu dát vědět, když dávka do 30 minut, hodiny nebo dvou hodin není odškrtnutá (třeba rodič u dítěte).
- **Co se s čím bere:** aplikace hlídá kolize (železo a vápník, železo a zinek, levothyroxin a minerály, antibiotika a minerály, lisdexamfetamin a vitamín C, vitamín D nalačno) a ke každé položce má krátkou radu se zdrojem.
- **Kolik je to denně:** součet obsahu všech položek v procentech RHP (z obalu) a proti hornímu bezpečnému limitu EFSA pro daný věk (s narozeninami v profilu je věk přesný). Nad limitem svítí červeně.
- **Zásoba:** když dochází (na týden a méně), ukáže se **Dochází** s tlačítkem **Doplnit**.
- **Režim soustředění:** dávka, která je na řadě, je na Domů úplně nahoře s velkým tlačítkem **Vzato ✓**.
- Rady a limity jsou obecné informace (EFSA, nařízení EU 1169/2011, NIH, příbalové informace). Nenahrazují lékaře ani lékárníka.

## Receptář

- **Sbírka:** jídla, snídaně, smoothie, dezerty (i sváteční – cukroví, mazanec, dýňová polévka…) a **stacky** (kombinace vitamínů a doplňků).
- **Hledání** podle názvu, surovin i štítků, filtry podle druhu, **Oblíbené** (srdíčko) a **Skryté**.
- **Recept:** tlačítka − a + přepočítají suroviny na jiný počet porcí, suroviny a kroky jde odškrtávat, **Přečíst postup** ho přečte nahlas.
- **Co chybí:** u každé suroviny je vidět **✓ doma**, **🛒 v nákupu** nebo **chybí**. Klepnutím se stav přepne (doma ↔ došlo). **Chybí N – do nákupu** pošle na nákupní seznam jen to, co doma není – rovnou jako do obchodu: „2 lžíce oleje“ přijde jako „Olej“, „200 g munga“ jako „Mungo 200 g“. Základy (sůl, pepř, olej, cukr, mouka, ocet, kmín, majoránka, oregano, skořice) se berou jako doma, dokud u nich neklepnete „došlo“.
- **🧺 Doma máme:** spíž, podle které recepty poznají, co chybí. Co v Nákupu odškrtnete jako koupené (kromě drogerie), přidá se samo; co se koupilo v posledních 14 dnech, bere se jako doma.
- **🍽️ Co uvaříme?** (nahoře v Receptáři): **🙋 Přání** – kdo by si co dal (recept nebo vlastní text, třeba „sushi“); ostatní se přidají **👍**. Pod tím návrhy podle přání, oblíbených, toho, co je doma, a svátků – co se vařilo v posledních dnech, jde dozadu. U návrhu je rovnou **Chybí N – do nákupu**. **✓ Uvařeno** přání splní a zapíše, kdy se jídlo vařilo. Nejsilnější přání je vidět i na dlaždici na Domů.
- **🤖 Monsieur Cuisine smart:** recepty se štítkem **MC** mají kroky pro hrnec s názvy (program, REVERSE, čas, teplota, stupeň) v mezích přístroje: s teplotou jen stupeň 1–3, Opékání nejvýš 500 g a 14 minut, hnětení nejvýš 4 minuty (tekuté těsto 6), plnit do 3 l. Tlačítko **Vařit krok za krokem** ukáže u každého kroku, co na robotu zmáčknout. U receptu je hlídání počtu porcí (kolik se do nádoby vejde) a tipy pro úzkou vysokou nádobu. Filtr **Monsieur Cuisine**.
- **Do Monsieur Cuisine** ukáže recept po polích jako na webu monsieur-cuisine.com (Vytvořit recept → MC smart): název, pokyn, obtížnost, porce, doba, suroviny, kroky s nastavením. Každé pole jde zkopírovat, je tam odkaz na tvorbu receptu a **titulní obrázek** (web chce u receptu fotku aspoň 1560 × 945). Recept nechte soukromý; hrnec si ho stáhne sám, když je zapnutý a připojený. Přímo do hrnce aplikace posílat neumí – Lidl nemá veřejné rozhraní.
- **Vlastní recept pro hrnec:** v úpravě receptu je pole **Postup pro Monsieur Cuisine smart** – každý krok na řádek, název kroku před dvojtečkou, nastavení oddělené svislou čarou: `Nasekat: Cibuli nasekej | 5 s | stupeň 5`, `Uvařit: Zalij vývarem | REVERSE | 20 min | 100 °C | stupeň 1`, `Těsto: Vypracuj | Měkké těsto | 2 min`. Co přístroj neumí (třeba stupeň 5 s teplotou), aplikace hned ukáže.
- **Nový recept:** Receptář → **Přidat recept**. **Celá rodina** = vidí všichni, **Jen já (skrytý)** = vidí jen autor (uloží se do soukromého úložiště účtu).
- **Stack** jde jedním klepnutím přidat do rozvrhu léků vybraného člena (stacky jsou příklady pro dospělé, u dětí jen po poradě s lékařem).

## Fitness

- **Nejdřív údaje:** Fitness → ozubené kolo. Každý si zadá váhu, výšku, narozeniny, cíl, dny a čas na cvičení a na co brát ohled (kolena, záda, tlak…). Podle toho se počítají série, váhy i jídlo. Každý vidí jen svoje – ani správce se do Fitness ostatních nepodívá.
- **Naše posilovna:** co doma máte. Předvyplněné jsou nastavitelné jednoručky, kettlebelly, lavice, žebřiny s hrazdou, bradly a opěrkou, závěsné popruhy, gumy, velký míč a boxovací pytel. Vybavení je společné pro rodinu, plány i cviky na svaly se podle něj hned přeskládají. Do políčka s čísly z činky opište, co na ní jde nastavit, a váhy budou vycházet přesně na ně. Když je nejlehčí činka na někoho moc těžká, nabídne se guma nebo popruhy. Fotku posilovny jde přidat, zůstane jen v tom telefonu.
- **Dnes:** trénink na dnešek, týden s fajfkami, Pět Tibeťanů, rozcvička, dech, údaje z hodinek a jídlo.
- **Roste s věkem:** etapy od 6 do 70+ let. Mění počet sérií, opakování, tempo přidávání i to, co je zamčené (třeba bulharský dřep až od 15). Posouvají se samy podle narozenin. Tři týdny se přidává, čtvrtý je lehčí.
- **Svaly:** klepnete na sval na postavě (jde otáčet prstem) a uvidíte cviky, které na něj jdou ve vaší posilovně. **Trénink na…** z nich hned sestaví cvičení.
- **Videoprůvodce:** u každého cviku ho předvádí 3D trenér v barvě člena. Jde zpomalit, otočit, přepnout na druhou stranu a nechat si kroky přečíst. Pod ním jsou chyby, lehčí a těžší varianta, hledání videa na YouTube a vlastní natočené video (zůstane v zařízení).
- **Trénink:** hlas počítá opakování a hlídá pauzy. V pauze se plus a minus opraví, kolik to bylo a s jakou váhou. Když vyjdou všechna opakování, příště se váha zvedne na další číslo na čince. Je-li ten skok velký, přidávají se nejdřív opakování.
- **Programy v naší posilovně:** box na pytli (hlas volá kombinace, 1 levá přímá, 2 pravá přímá, 3 levý hák, 4 pravý hák), celé tělo na popruzích, gumy, velký míč, kettlebell a ninja okruh. Počet kol se řídí tím, jak na tom kdo je.
- **Vojenská kalistenika** (Fitness → Programy, od 10 do 64 let): **Vojenský trénink** podle sestav americké armády (předpisy FM 7-22 a ATP 7-22.02). Tři tréninky se střídají: Kondice 1, hrazda se středem těla a Kondice 2 (ta až od druhého týdne). Vždy s rozcvičkou a protažením. Po třech trénincích se přidá opakování, později i kolo; děti do 14 let a lidé od 55 let přidávají opatrněji. **Vojenská rozcvička** je deset cviků samostatně a **Zkouška jako u armády** měří minutu sedů-lehů a půl minuty kliků. K tomu aplikace ukáže hranici výročního přezkoušení Armády ČR pro věk a pohlaví (NV MO č. 12/2011).
- **Další programy:** Pět Tibeťanů (od 3 opakování, každý týden +2, do 21), jóga pro začátečníky, pozdrav slunci, kalanetika, tai chi, 7minutový trénink, Tabata, od gauče k 5 km, zdravá záda, cvičení na židli, jistá chůze a výzvy.
- **Dech:** Wim Hof (kola, počet nádechů, tempo a zadržení si nastavíte), krabicové dýchání, 4-7-8 a další. Hlas, zvuk dechu a pozadí (moře, déšť, mísy, vlak). Originální nahrávka Wima Hofa hraje z jeho YouTube. Do 16 let jen s rodičem, nikdy ve vodě ani za volantem.
- **Jídlo:** kolik kalorií, bílkovin, sacharidů a tuků (rovnice EFSA). Oběd a večeře jsou pro všechny stejné, každý má svou porci. Jídlo jde vyměnit, nákup na týden se jedním klepnutím přidá do Nákupu. Děti nemají žádné hubnutí, vidí potřebu pro růst.
- **Televize:** starší televize bez internetu potřebuje do HDMI malý přehrávač (Chromecast, Fire TV Stick) nebo kabel z USB-C. Nejrychlejší je zrcadlení (Samsung: Smart View) a trénink spustit tlačítkem **Na televizi**. Nebo v prohlížeči televize otevřete `tv.html` u adresy aplikace, opíšete kód do telefonu a telefon je ovladač.
- **Hodinky samy, bez souborů:** Fitness → **Připoj hodinky** (nebo ozubené kolo → Hodinky a Samsung Health) → **Nastavit**. Průvodce má pět kroků, na každé obrazovce jeden, a pamatuje si, kde člověk skončil. Cesta dat: hodinky → Samsung Health → Health Connect (součást Androidu) → malá aplikace **Life Dashboard** (na Google Play se jmenuje **Health Data for Home Assistant**, asi 150 Kč, jde sdílet v rodinné mediatéce; na F-Droid zdarma) → náš server → Fitness. Každý si to nastaví na svém telefonu a ve svém profilu jednou a pak chodí kroky, spánek, klidový tep, váha a cvičení samy (asi jednou za hodinu; v Life Dashboard v části **When to send** jde nastavit i 15 minut). Na server jdou jen z telefonu toho, komu patří, a vydají se jen jeho přihlášení; ukládají se jen denní souhrny. **Vypnout** je tamtéž, smaže je i ze serveru. Každý musí mít v Samsung Health vlastní účet Samsung, jinak se data dvou lidí smíchají. Do 15 let to v Česku musí být dětský účet, založí ho rodič v účtu Samsung v části Rodina.
- **Když přestanou chodit:** otevřete Samsung Health (tím se hodinky spojí s telefonem) a v Life Dashboard klepněte na **Sync Now**. Samsung rád uspává aplikace: Nastavení → Aplikace → Life Dashboard → Baterie → **Bez omezení**.
- **Živý tep** při tréninku jde přes Bluetooth: v hodinkách musí běžet aplikace Heart for Bluetooth a v telefonu Chrome.
- **Starší data ze souborů:** Samsung Health → Nastavení → Stáhnout osobní data, potom v témže okně **Jednorázově ze souborů** vyberete soubory CSV.
- Trénink odcvičený v aplikaci a zároveň změřený hodinkami se v deníku nezdvojí, jen převezme energii z hodinek.
- Kdo Fitness vidí, nastaví správce (Rodina → práva). Data člena se synchronizují s rodinou jako ostatní věci.
- Doporučení vycházejí z ACSM 2026, Americké pediatrické akademie, WHO a EFSA. Nenahrazují lékaře.

## Práce (soukromé)

- **Kdo ji vidí:** jen správce rodiny a ten, komu ji správce zapne v Rodině → Přístupy (Kdo co smí). Zapnout ji jde jen dospělým. Data Práce nejsou v rodinných datech, takže se nedostanou ani do telefonů dětí. Sdílí se přes vlastní úložiště Práce na serveru: každá změna se sloučí po položkách (odškrtnutí, soupisy, doklady, komentáře z Facebooku), novější vyhrává. Skeny jsou v soukromém úložišti souborů a druhé zařízení si je stáhne, až je otevře. Data Práce jsou i v noční záloze serveru (30 dní). Obnovit je jde jen ručně ze serveru.
- **Myčka (Wash Technology 1 s.r.o.):** uzávěrka za minulý měsíc po krocích s termíny v dalším měsíci:
  - faktury ve Fakturoidu a jejich kontrola do 10.
  - doklady a soupis hotovosti do 12.
  - odeslání účetní do 15.
  - DPH a kontrolní hlášení podané datovkou a zaplacené do 23. (zákonná lhůta je 25.)
  - protokol JMHZ z datovky do 25.
  - nespárované platby
  
  Kroky i termíny jdou upravit (⚙ u firmy).
- **Fashion Avenue:** import faktur z e-shopu do 8., všechny prodejní faktury účetní do 10. V ⚙ jde uložit odkaz na administraci e-shopu.
- **Měsíce:** tabulka posledních 12 měsíců. Klepnutím se otevře náhled měsíce: kroky, faktury, doklady, hotovost, DPH, poznámka pro účetní a co se kdy odeslalo.
- **Fakturoid:** ve Fakturoidu Nastavení → Uživatelský účet → API → vytvořit přístup. Client ID a Client Secret vložte v Práci → Připojit Fakturoid. Aplikace dostane jen zašifrovaný přístup a Fakturoid jen čte.
  - Faktury za měsíc se počítají podle DUZP, protože se vystavují až v dalším měsíci.
  - Souhrn ukáže počet, základ a DPH podle sazeb, nezaplacené, placené hotově, chybějící čísla v řadě, faktury po splatnosti, nespárované platby a další upozornění Fakturoidu.
  - Souhrn jde stáhnout jako CSV pro účetní.
- **Skenování:** 📷 Skenovat doklad → vyfotit (víc stran = víc fotek) → aplikace stránky vyčistí (černobíle) a uloží jako PDF. Jde nahrát i PDF nebo fotku ze souboru.
- **Domácí skener:** prohlížeč skener přímo ovládat neumí. Naskenujte doklad v aplikaci skeneru do PDF nebo JPG a v Práci zvolte **Ze skeneru nebo souboru** (jde vybrat víc souborů najednou, na počítači je jde i přetáhnout myší). Stránky jako JPG se spojí do jednoho PDF, hotové PDF se uloží pod svým názvem.
- **Objednávky z Facebooku (Fashion Avenue):** Meta od roku 2024 aplikacím nepouští příspěvky ani komentáře ze skupin. Proto je dodává Grok:
  1. **Prompt pro Groka** zkopírujte do Groka.
  2. Pošlete mu snímky příspěvků s komentáři (nebo odkazy, když si je umí otevřít) a ke každému připište odkaz na příspěvek.
  3. Jeho odpověď (blok JSON) zkopírujte a v aplikaci klepněte na **Vložit od Groka → Vložit ze schránky**. Opakované vložení doplní jen nové komentáře, vyřešené zůstanou vyřešené.

  Grok sám do aplikace nic nepošle. Když vloží jen vzor formátu nebo napíše, že nemá podklady, aplikace to pozná a řekne, co chybí.
- **Grok bot – Facebook samo:** Grok Bot má vlastní počítač s prohlížečem, takže Facebook projde sám. Nastavení jednou: Facebook → **⚙ Grok bot**:
  1. Skupiny a stránky, kde prodáváte (odkaz nebo název, každý na řádek).
  2. **Zkopírovat pokyny** a v Grok Botu napsat: „Vytvoř rutinu s těmito pokyny. Spouštěj ji každé 3 dny v 9:00 a přidej k ní webhook trigger.“ – a pokyny vložit. Grok Bot musí být na svém počítači přihlášený na Facebooku. V pokynech je klíč, se kterým Grok bot posílá příspěvky do aplikace (jen do schránky Facebooku, nic jiného s ním nejde).
  3. V aplikaci Grok Bot na počítači otevřít rutinu → **Webhook** a zkopírovat **POST to** (adresu) a **key** (klíč) do aplikace → **Uložit webhook**. Klíč se ukládá jen zašifrovaný.

  Pak tlačítko **🔄 Načíst nové z Facebooku** (v přehledu Facebooku i na kartě Fashion Avenue, Zuzana i vy) pošle Grok botovi povel. Grok projde Facebook, pošle příspěvky a aplikace si je vyzvedne sama – do pár minut se objeví v přehledu. Rutina se spouští sama každé 3 dny; když se Facebook 3 dny nekontroloval, aplikace pošle povel při otevření Práce sama a na Domů to připomene. **Odpojit** jde v ⚙ Grok bot.

  Nevyřešené příspěvky jsou nahoře, vyřešené jdou zvlášť (filtr Nevyřešené / Vyřešené / Vše). U každého příspěvku je **Otevřít na FB**. **Odpovědět** zkopíruje text (šablony) a otevře originál, kam ho vložíte. Naše odpověď pod komentářem ho označí jako odpovězený. Příspěvek jde přidat i ručně.
- **Soupis hotovosti:** počty bankovek a mincí, aplikace je sečte. Soupis patří k uzávěrce, ze které vznikl (hotovost za listopad se odváží v prosinci). Text pro banku jde zkopírovat.
- **Banka (Myčka):** v náhledu měsíce → 🏦 Banka. Pohyby z Fio účtu bere z aplikace Servis (jen čte, pouze pro správce a lidi s Prací). Ukáže:
  - příjmy, výdaje a zůstatek
  - vklady hotovosti proti soupisům (stejná částka do 7 dnů ✓, soupis bez vkladu ⚠️, vklad bez soupisu)
  - platby na účty ČNB (daně, pojistné)
  - příjmy bez variabilního symbolu (k dohledání pro účetní)
- **Balíček pro účetní:** e-mail „<Měsíc> doklady“ jako dosud. V příloze jsou doklady (PDF), CSV faktur a přehled vkladů, v textu souhrn faktur a vkladů. Před odesláním je vidět náhled, přílohy jde vypnout.
  - Odeslat jde přímo z aplikace, z firemního Gmailu, až bude na serveru heslo pro aplikace (viz Server).
  - Do té doby: Sdílet (telefon), nebo Stáhnout ZIP a Otevřít e-mail.
- **Doklady do účetnictví online:** když firma doklady nenosí e-mailem, ale nahrává je do účetnictví online (např. UOL), vložte u firmy v ⚙ odkaz do pole **Doklady se nahrávají do**. Krok pro účetní se pak jmenuje **📤 Do UOL**: stáhnete doklady (ZIP nebo po jednom), otevřete UOL, nahrajete je a klepnete na **Nahráno** – krok se odškrtne a v náhledu měsíce je vidět, kdy a kdo nahrával.
- **Exporty z e-shopu do účetnictví:** když účetnictví přijímá exporty dokladů e-mailem (např. UOL na adresu pro importy, kterou zpracuje stroj), vyplňte u firmy v ⚙ **Exporty z e-shopu posílat na**, **Předmět e-mailu** a případně účet Gmail, ze kterého píšete. U kroku e-shopu je pak tlačítko **📤 Exporty do UOL**: přetáhnete do něj stažené exporty (faktury a dobropisy v CZK i v EUR) a aplikace u každého souboru ukáže, jestli jde o faktury nebo dobropisy, měnu, počet dokladů a data – a upozorní, když některý chybí nebo když jsou v něm doklady z jiného měsíce. Pak buď **Napsat v Gmailu** (otevře e-mail s adresou a předmětem, přílohy přidáte sami) a **Odesláno ručně**, nebo – je-li nastavené odesílání pošty ze serveru – rovnou **Odeslat do UOL**. E-mail jde bez textu, jen s přílohami; krok se odškrtne.
- **Připomínky:** 3 dny před termínem a v den termínu v 8:00. Chodí jen lidem s Prací a bez částek.

## Odesílání (Fashion Avenue)

Práce → karta Fashion Avenue → **📦 Odesílání** (nebo z přehledu z Facebooku). Objednávky, adresy, sklad i stav zásilek jsou v soukromé Práci a sdílí se mezi lidmi s Prací.

- **Rezervace z Facebooku:** u komentáře s objednávkou klepněte na **📦 Rezervovat**. Založí se objednávka (jméno, zboží, velikost, cena; známé zákaznici i adresa a kontakt z minula) a nabídnou se dvě zprávy:
  1. odpověď pod komentář (např. „Dávám pro Vás do rezervace, podklady k platbě píšu do sz.“) – **Zkopírovat a otevřít komentář**,
  2. soukromá zpráva s cenou, poštovným na výdejní místo a na adresu, číslem účtu a VS – **Zkopírovat zprávu**.

  Texty obou zpráv, číslo účtu, poštovné i číslo další objednávky (= variabilní symbol) jsou v ⚙ Odesílání. Ve zprávě se doplní {cena} (zboží bez poštovného), {box} a {adresa} (poštovné), {ucet} a {vs}. Tlačítko 💬 u komentáře zprávy ukáže znovu.
- **Odpověď zákaznice:** otevřete objednávku a vložte její zprávu (Vložit adresu ze zprávy) – doplní se výdejní místo nebo adresa, telefon a e-mail. Po uložení je komentář vyřízený.
- **Adresa ze zprávy:** v objednávce **📋 Vložit adresu ze zprávy** – vložte zprávu z Messengeru a **Rozpoznat** vyplní jméno, ulici, PSČ, město, telefon, e-mail i výdejní místo. Vždy to zkontrolujte.
- **Výdejní místo:** **🗺️ Vybrat na mapě** otevře mapu Zásilkovny (potřebuje API klíč v ⚙). Jde zadat i ručně (ID výdejního místa).
- **📍 Kam poslat** (v přehledu z Facebooku): jména s adresami podle skupin, co ještě čeká na odeslání. Jde zkopírovat.
- **Stavy:** Chybí údaje → Čeká na platbu → Zaplaceno – odeslat → Štítek hotový → Odesláno → Doručeno (nebo Storno).
- **💬 Zpráva s platbou:** stejná soukromá zpráva jde zkopírovat i ze seznamu objednávek.
- **Štítky Zásilkovny:**
  - bez API: **Stáhnout soubor pro Zásilkovnu** a v Klientské sekci ho nahrajte (import zásilek). Štítky pak vytisknete tam.
  - s API: v ⚙ **Připojit API Zásilkovny** – API heslo z Klientské sekce (Můj účet) zadáte sami, server ho zašifruje. Pak **🏷️ Štítky** založí zásilky a stáhne PDF se štítky A6 na A4 (4 na list, jde začít na 2.–4. pozici načatého listu). Stav zásilek se aktualizuje sám (doručeno = vyzvednuto).
- **📋 Seznam k zabalení:** PDF na A4 se zbožím ke každé zásilce.
- **Sklad:** **Nahrát export ze Shoptetu** (Produkty → Export, CSV nebo XML s kódem a skladem). Objednávka zboží rezervuje. Shoptet bez tarifu Premium nemá API, proto **🔄 Úpravy pro Shoptet** ukáže, co odečíst (a co vrátit u zrušených objednávek), a připraví soubor pro import ve stejném formátu, jako byl export. Před stažením nahrajte čerstvý export. Po importu ve Shoptetu klepněte na **Hotovo**.
- **Adresář:** plní se sám z objednávek. Jde upravit nebo kontakt smazat (objednávky si své údaje nechají).

## Vyhledávání

- **Lupa** nahoře (na počítači i klávesa **/** nebo Ctrl+K) hledá v aplikacích a předmětech, nastavení, receptech, lécích, úkolech, kalendáři, rodině, nákupním seznamu i ve slovíčkách. Na háčky a velká písmena se nehledí. Enter otevře první výsledek.

## Souhrny nastavení

- **Já → Souhrn mého nastavení:** profil, přihlášení, co smím, upozornění na tomhle zařízení, léky, receptář a data – u každé řádky **Změnit**.
- **Rodina → Přehled nastavení rodiny** (jen správce): všichni členové s přihlášením a nastavením, tabulka **Kdo co smí** a stav služeb (zálohy, Kalendář Google, Bakaláři, nákupní seznam).

## Sváteční vzhled

- **Já → Nastavení → Vzhled podle svátků:** Automaticky, Vypnuto, nebo si vyzkoušet konkrétní svátek.
- **Vánoce** od 1. 12. do 9. 1. (10. 1. se vypnou). Ostatní svátky naskočí **5 dní předem** a den po svátku zmizí: Valentýn, masopust, Velikonoce (do Velikonočního pondělí), čarodějnice, Den matek, Den dětí, Halloween, svatý Martin. V den **narozenin** má člen vlastní vzhled v barvě profilu.
- Na Domů je pozdrav s odpočtem a odkaz na recepty ke svátku, o Vánocích v pásu nahoře jemně sněží (ne v režimu soustředění).

## Rodinný kalendář a odpočet

- **Odpočet na Domů:** nejbližší důležité události jako lístky s počtem dní – narozeniny a svátky rodiny, Vánoce, Velikonoce, volné dny, školní prázdniny a vlastní události. Klepnutím otevřete Kalendář.
- **Kalendář** (dlaždice na Domů, na počítači i v levém menu): všechno po měsících na rok dopředu, filtr Rodina / Škola a prázdniny / Svátky.
- **Narozeniny** si každý zadá sám: Já → Upravit → Narozeniny (třeba 20. 4. 2012), nebo ve Fitness. Svátky aplikace bere z kalendáře jmen (Max slaví jako Maxmilián).
- **Školní prázdniny** jsou podle MŠMT pro ZŠ Dobříš (okres Příbram): podzimní, vánoční, pololetní, jarní (2027: 8.–14. 2.), velikonoční, letní, začátek a konec školního roku. Jarní prázdniny 2028 se doplní, až je MŠMT zveřejní.
- **Vlastní události:** Kalendář → Přidat událost (co, kdy, čas, do kdy, pro koho, každý rok). Vidí je celá rodina.
- **Kalendář Google:** správce v Kalendáři klepne na Napojit a vloží adresu iCal rodinného kalendáře (Kalendář Google na počítači → Nastavení → kalendář → Integrace kalendáře). Pro neveřejný kalendář tajnou adresu ve formátu iCal. Události z Googlu se pak ukážou v aplikaci i v odpočtu (obnovují se zhruba každých 10 minut). Novou událost z aplikace jde jedním klepnutím přidat i do Googlu.
- **Kdo kalendář vidí:** správce u člena (Přístupy → Co smí) → Rodinný kalendář.

## Dárkovník

- **Jen pro vás:** každý přihlášený má svoje lidi a tipy na dárky. Ostatní z rodiny je neuvidí – server je vydá jen vašemu přihlášení. Když na vašem zařízení zůstal otevřený někdo jiný, Dárky se tam neukážou. Správce může Dárkovník členovi vypnout (Nastavit → Dárkovník).
- **Společné děti (nebo kdokoli další):** Dárky → Pro koho → **Sdílet** → koho a s kým. Druhý rodič pak u nich vidí totéž co vy a může to měnit: tipy, ceny, stav nákupů, rozpočet i poznámky. Ostatní lidé z vašeho Dárkovníku zůstanou jen vám.
  - **Druhý rodič už má svoje tipy:** v Dárkách mu aplikace nabídne **Propojit** – jeho tipy se přidají ke společným. **Nechat zvlášť** je nechá jen jemu; propojit je jde kdykoli později v kartě člověka.
  - **Kdo co koupil:** u společných tipů je vidět, kdo tip přidal a kdo ho koupil nebo objednal („Koupeno – Zuzana“), ať totéž nekoupí oba.
  - **Děti nic neuvidí, ani jedno u druhého.** Kdo od vás dostává dárky, toho mezi ty, kdo je vidí, vybrat nejde – hlídá to aplikace i server.
  - **Přestat sdílet:** karta člověka → **Sdílení** → Přestat sdílet. Oba si necháte vlastní kopii se vším, co tam v tu chvíli je. Sdílení mění ten, kdo ho nastavil; druhý může ze sdílení odejít.
- **Rychlý tip:** nahoře napište třeba „Babička: šála 500 Kč na Vánoce“ – aplikace pozná, pro koho, cenu, příležitost i odkaz. Nový člověk se založí sám.
- **Společný dárek pro víc lidí:** v okně tipu se u „Pro koho“ dá zaškrtnout víc lidí (a přidat i nové, víc jmen oddělte čárkou). Rychlý tip to pozná z „Babička a děda: kávovar 3000 Kč“ nebo „Jana, Petr: …“. Tip je jeden, ukáže se u každého z nich (👥 + ostatní), v Tipech jde najít filtrem kteréhokoli z nich a v Nákupech se počítá jednou. Do rozpočtu každého se počítá jeho díl ceny (u dvou lidí polovina). Když někoho smažete, společný dárek zůstane ostatním.
- **Lidé:** narozeniny, svátek (doplní se podle kalendáře), rozpočet a poznámky. Nahoře „Co se blíží“ – Vánoce, narozeniny a svátky s počtem tipů; pod tím, kdo dnes a zítra slaví svátek.
- **Tipy:** stav Nápad → Koupit → Koupeno → Darováno, hledání a filtry.
- **Koupit / Možná / Nekoupit:** u každého tipu (v Tipech i v kartě člověka) jsou tři tlačítka na rychlé rozhodnutí. Druhé klepnutí vrátí tip mezi nerozhodnuté. Filtry Nerozhodnuté, Možná a Nekoupit. Do rozpočtu se počítá jen Koupit a Koupeno, Nekoupit se v Aktivních neukazuje.
- **Nákupy:** nahoře přehled – kolik je **na cestě**, kolik **doma** (koupeno, ještě nedarováno) a kolik **ke koupi**.
  - **🚚 Na cestě:** objednané dárky s obchodem, číslem objednávky a kde se vyzvedávají. **✓ Dorazilo** je přesune mezi doma.
  - **🏠 Doma:** co už máte; **Darováno** po předání.
  - **Ke koupi:** podle obchodu, se součtem a nejbližším termínem. Odškrtnutím je koupeno.
- **Stav Na cestě:** u tipu jde vyplnit obchod a číslo objednávky a kde a kdy dorazí. Na Domů se ukazuje, kolik dárků je na cestě.
- **Ze samostatného Dárkovníku:** když jste ho používali na tomtéž zařízení, aplikace nabídne tipy jedním klepnutím přenést.

## Nákupní seznam

- **Založení:** Rodina → Nákupní seznam → Založit. Na Domů pak přibude dlaždice **Nákup** (a záložka ve spodní liště).
- **Druhý telefon:** Nákup → ⚙ → **Pozvat druhého rodiče** (i soukromá sekce) nebo **Pozvat dítě** (jen společný seznam). Odkaz pošlete třeba přes WhatsApp. Kdo odkaz nedostane (babička), nákup neuvidí.
- **Jen rodiče:** soukromá sekce má vlastní klíč, do telefonu dítěte se vůbec nestáhne.
- **Obchody a místa:** u každé věci jde vybrat Billa, Lidl, Planeo Elektro nebo kdekoli (aplikace si to pamatuje); nahoře se přepíná, co se kupuje kde. Další místo přidáte tlačítkem **+ Místo** na konci řady obchodů, u věci (tužka) nebo u oblíbené přes **+ Jiné**; přejmenovat a smazat jdou v ⚙.
- **📰 Leták:** když je nahoře vybraný obchod, odkaz **Leták …** otevře jeho aktuální leták na Kupi.cz (Billa, Lidl, Albert, Kaufland, Tesco, Penny, Globus, dm, Rossmann…), u Planea jeho vlastní leták na planeo.cz.
- **🏷️ Je někde v akci?** v úpravě věci (tužka) hledá tu věc v akcích všech obchodů na Kupi.cz.
- **🏷️ Hlídané akce:** u věci **Hlídat akce** – pod seznamem je pak přehled hlídaných věcí s odkazem na akce. Volitelně **připomínka v pátek v 17:00**, že vyšly letáky na příští týden (musí být zapnutá upozornění v telefonu). Letáky aplikace sama nečte – odkazuje na Kupi.cz; kdo chce upozornění přímo na konkrétní zboží, může si je nastavit v aplikaci Kupi.
- **Můj nákup:** člen se zapnutým „Vlastní nákupní seznam“ (Přístupy) má na svém telefonu jen vlastní seznam – rodinný ani soukromou sekci nevidí.
- **Oblíbené:** dlaždice s obrázkem nebo vlastní fotkou – klepnutím přidat, dalším odebrat. Vepředu jsou věci, které kupujete nejčastěji. Co přidáte na seznam potřetí, přibude mezi oblíbené samo (když dlaždici smažete, už se sama nevrátí). Pás zůstane posunutý tam, kde jste byli. Chleba má bochník, vedle je Toustový chléb; rohlíky jsou normální a celozrnné (obrázek se vybírá podle názvu, v **Upravit** jde změnit nebo nahradit vlastní fotkou).
- **Kusy, kila, deka, litry:** hned po přidání se pod oblíbenými objeví „Šunka – kolik?“. Přepnete **kusy / kila / deka / litry** a klepnete na číslo. U věci, kterou jste už kupovali, je první tlačítko **Jako minule: 20 dkg**. V seznamu má každá věc **−** a **+**, takže množství změníte bez otevírání: kusy a litry po jednom, kila po půl kile (od tří po jednom), deka po pěti (od padesáti po deseti), gramy po stovkách. Klepnutím na samotné číslo vyberete množství rovnou nebo napíšete jiné (500 g, 2 balení). Funguje i psaní: „šunka 20 deka“, „brambory 5 kilo“, „mléko 2 litry“. Když něco kupujete pokaždé stejně, nastavte to v Oblíbených → **Kolik obvykle**.
- **Fotka, co přesně koupit:** u věci klepněte na fotoaparát → **Vyfotit** nebo **Z galerie** (na počítači vyberete soubor nebo vložíte zkopírovaný obrázek přes Ctrl+V). V seznamu je pak náhled, klepnutím se zvětší a v obchodě jde rovnou odškrtnout **Mám v košíku**. Fotoaparát v políčku „Co koupit?“ funguje obráceně: nejdřív vyfotíte třeba prázdný obal a pak dopíšete název. Když věc přidáte příště, fotka se k ní doplní sama. Fotky se zmenší, jsou uložené v telefonu (v obchodě fungují i bez signálu) a vidí je jen ti, kdo mají daný seznam – u soukromé sekce jen rodiče.
- **Jdu nakupovat / Nakoupeno:** ostatním přijde upozornění (zapíná se v ⚙ na každém telefonu zvlášť).
- Funguje i v obchodě bez signálu, změny se pošlou, až bude internet.

## Škola (rozvrh a učení s babičkou)

- **Škola** (dlaždice na Domů): přehled hodin, co je teď, a rozvrh na celý týden. Rozvrh 7.A je v aplikaci připravený – stačí ho přidat dítěti a v ⚙ vybrat skupiny (angličtina, přírodopis, druhý jazyk, volitelné předměty).
- **Po škole:** 2 hodiny pauza, pak se aplikace zeptá na úkol a na zítřejší písemku nebo zkoušení. Úkol pomůže vyřešit (nebo vyfotit), z písemky rovnou přezkouší.
- **Učení s babičkou:** čas navrhne jeden, druhý ho potvrdí. Nejvýš 45 minut. Oběma přijde připomínka 10 minut předem.
- **Prázdniny:** svátky, Vánoce, Velikonoce a léto aplikace zná; jarní a podzimní prázdniny se nastaví v ⚙.
- **Záložky:** Přehled (jak si stojí, co zlepšit, návrh učení podle rozvrhu, na zítra), Známky, Učení (kolik a jak často), Rozvrh. Vidí je dítě, rodiče i babička.
- **Test z poznámek (bez AI):** Škola → Učení → **📝 Test z poznámek**, nebo při zadání písemky do políčka „Poznámky ze sešitu“. Opište nebo vložte poznámky ze sešitu, nejlépe po řádcích „pojem – vysvětlení“ („sultán – panovník Osmanské říše“), „rok – událost“ („1453 – Turci dobyli Konstantinopol“) nebo celé věty se jménem. Aplikace z nich sama sestaví otázky se 4 možnostmi (Kdy…?, Ke kterému pojmu patří…?, Doplň jméno…). Po každé odpovědi ukáže řádek z poznámek, na konci odhad známky a **Zopakovat chyby**. Nic se nikam neposílá, všechno se počítá v telefonu. Když má písemka i téma z aplikace, tlačítko Přezkoušet nabídne obojí.
- **Dějepis 7 navíc:** témata **Sámova říše** (42 otázek a 13 otázek na zkoušení) a **Osmanská říše** (27 otázek) – Učení → Dějepis, nebo u písemky z dějepisu vyberte téma.
- **📖 Naučit se** (u každého tématu v Dějepisu, Přírodopisu, Češtině i Být v obraze, v „Teď ve škole“, v Učivu a u písemky ve Škole): první krok, než přijdou testy a zkoušení. Učivo se projde jako výprava vlakem po zastávkách. Na každé zastávce se přečte kousek učiva (důležitá jména, letopočty a pojmy jsou zvýrazněné, 🔊 ho přečte nahlas) a hned potom se doplní vynechané slovo a odpoví na otázku – co si člověk sám vybaví, pamatuje si mnohem líp než po opakovaném čtení. Při otázce jde **Kouknout do učiva** (pak se nepočítá jako napoprvé). Po každých třech zastávkách a na konci je hra **Spoj dvojice** na čas (rekord se ukládá u tématu), v dějepise i **Časová osa** (seřadit události od nejstarší). Co nevyšlo, se na konci vrátí. Rozpracovanou výpravu jde příště **dokončit od zastávky, kde skončila**. Na kartě tématu je pak 📖 s datem.
  - **Plán do písemky** (na začátku i na konci výpravy): 📖 Naučit se → vyspat se → 🔁 Celé téma (nejlíp druhý den) → 🗣️ Zkoušení vlastními slovy → ✍️ Test na známku den před písemkou. Hotové kroky jsou odškrtnuté s datem.
  - Rodič nebo babička klepne u písemky ve Škole na **📖 Naučit se** a dítěti přijde upozornění.
- **Celé téma** (u každého tématu v Dějepisu, Přírodopisu, Češtině i Být v obraze): projde všechny otázky tématu, ne jen kolo po 10. Co nebylo správně, se za pár otázek vrátí, dokud nejsou správně všechny. Průchod se ukládá po každé otázce – příště jde **pokračovat**. Na konci je seznam otázek, které napoprvé nevyšly, a **Procvičit chyby**. U témat, která se generují (letopočty, osobnosti, obrázky), projde všechny položky; u dovedností (třeba Kolikáté je to století?) je **Velké kolo** po 30.
- **Procvičit** (krátké kolo) teď bere nejdřív otázky, které ještě nebyly nebo nevyšly – po pár kolech projde celé téma. Na kartě tématu je **Umíš X z N otázek**.
- **🗣️ Zkoušení** – jako u tabule: otázky bez možností, odpovídá se vlastními slovy (nahlas, napsáním nebo nadiktováním). Po **Ukázat odpověď** přijde vzorová odpověď a body, které v ní mají být; co bylo napsané, aplikace s nimi porovná. Pak se hodnotí **Uměl / Napůl / Neuměl** – co nešlo, se vrátí na konci. Na závěr přijde otázka **Řekni, co víš o tématu** s body celého učiva. U Sámovy říše a Slovanů jsou navíc velké otázky (proč došlo k válce s Franky, jak dopadla bitva u Wogastisburgu…).

## Bakaláři (známky ze školy)

- **Připojení:** Škola → Známky → **Připojit**. Přihlašovací jméno a heslo do Bakalářů (stačí rodičovský účet) se napíše přímo do aplikace a vybere se, komu chodí upozornění (rodiče, babička). Pozor: jsou to údaje od školy, ne přihlášení do Rodinného expresu. Prohlížeč je do okna sám nevyplní, a kdyby tam někdo omylem dal přihlášení do aplikace, aplikace ho Bakalářům neodešle.
- **Jen čtení:** aplikace v Bakalářích nic nemění – neoznačuje zprávy jako přečtené, nic nepotvrzuje, neomlouvá ani neodesílá. Server rodiny pustí do Bakalářů jen dotazy, které data čtou; jiné neumí ani odeslat. Potvrdit zprávu nebo omluvit absenci jde dál jen v Bakalářích.
- **Heslo se nikde neukládá** – ani v telefonu, ani na serveru. Server rodiny si nechá jen zašifrovaný přístup a každých 20 minut (v noci po 3 hodinách) stáhne novinky. Když přístup vyprší, aplikace požádá o nové přihlášení.
- **Co se ukazuje:** známky s vahou (tučný rámeček = vyšší váha; N, A, ? = zatím bez známky), průměry (když je škola nezveřejňuje, aplikace je spočítá ze známek a vah jako vážený průměr a napíše „vypočteno z vah“), srovnání s posledním vysvědčením, kdo předmět učí, plánované písemky z rozvrhu, změny v rozvrhu, zprávy ze školy (i co čeká na potvrzení), nástěnka třídy a akce školy. Domácí úkoly a absence jen tehdy, když je škola v Bakalářích zveřejňuje.
- **Upozornění:** nová známka, zpráva, příspěvek na nástěnce nebo změna rozvrhu na dnes či zítra. Chodí na telefony, kde je zapnuté upozornění pro Školu.
- **Odpojit:** Škola → Známky → ⚙ → Odpojit. Data z Bakalářů se ze serveru smažou.

## Čas učení

- Počítá se jen opravdové učení: v předmětech a lekcích, když je aplikace na obrazovce a něco se děje. Po 90 vteřinách bez klepnutí, psaní nebo posouvání se čas zastaví; aplikace v pozadí, nákupní seznam ani Domů se nepočítají.
- Přehled je ve Škole → Učení: minuty za posledních 14 dní, dny s učením, řada dní za sebou, předměty a pokrok v aplikaci.

## Být v obraze (pro dospělé)

- **Kde:** Učení → Pro dospělé → Být v obraze (hned pod Češtinou pro dospělé).
- **Co v tom je:** 25 témat v 7 kapitolách – jak číst zprávy a poznat dezinformace, čísla ve zprávách, Česko a svět dnes (kdo je kdo), umělá inteligence, podvody a bezpečnost na internetu, stát online, nová slova a slang mladých, finanční gramotnost, práva spotřebitele, jak funguje Česko a EU, svátky a symboly, zeměpis, hlavní města, české i světové dějiny, věda, kultura, okřídlená slova, cizí slova, první pomoc a společenské chování.
- **Jak se učí:** u každé otázky je vysvětlení a u chyby i to, co znamená špatná odpověď. Nápověda škrtne dvě špatné možnosti. Každý den je nahoře jiný tip. Tahák má všechno na jednom místě a odkazy na ověřené zdroje (ČT24, iROZHLAS, ČTK, Demagog.cz, Manipulátoři.cz, Portál občana, ČSÚ, ČNB).
- **Aktuálnost údajů – sama od sebe:**
  - *Kdo je ve funkci* (prezident, premiér, předsedové Sněmovny, guvernér ČNB, hlavy USA, Německa, Británie, Francie, Slovenska, papež, Evropská komise) a *kurz eura a dolaru* stahuje server dvakrát denně z veřejných dat (Wikidata, ČNB, záložně ECB) – funkce `expres-obraz` v Supabase, plán `expres-obraz` v pg_cron. Aplikace si je vezme při otevření Být v obraze a pamatuje si je i offline. Nový člověk ve funkci nahradí starou otázku, jen když funkce ujal až po datu posledního ručního ověření (chrání proti zpožděným údajům).
  - *Ostatní aktuality* (minimální mzda, zákony, ceny, sazba ČNB, nová témata) kontroluje a doplňuje jednou měsíčně naplánovaná úloha Clauda: upraví blok `AKT` a otázky `DNES` ve `vo.js`, zkontroluje vše skriptem `node tools/vocheck.js` a nasadí.
  - Ruční úprava: blok `AKT` na začátku `vo.js` (datum `overeno`, složení vlády, novinky) a otázky `DNES`. Po úpravě spusťte `node tools/vocheck.js` a zvyšte číslo `CACHE` v `sw.js`.

## Motory (jak fungují motory a převodovka)

- **Kde:** Učení → Jak věci fungují → **Motory**, nebo Domů → Aplikace. Hlavně pro Maxe, ale otevře to každý.
- **Kapitoly:** Píst a klika, Čtyřtakt na benzin, Naftový motor, Dvoutakt, Elektromotor, Víc válců, Souboj motorů, Co je kolem motoru, Spojka, Převodovka a Cesta ke kolům. Každá má pár krátkých kroků: nahoře 3D model rozříznutý tak, aby bylo vidět dovnitř, pod ním dvě tři věty a jeden úkol.
- **Ovládání modelu:** za oranžový čep se dá chytit klika a prstem točit. Tažením vedle se model otáčí, dvěma prsty přibližuje. **Popisky** ukážou názvy dílů, klepnutím na díl se vysvětlí. **Rentgen** zprůhlední blok motoru.
- **Barvy:** modré kuličky jsou vzduch, zelené benzin, žluté nafta, oranžové hoří, šedé jsou spaliny.
- **Jízda s řazením:** spojka, brzda, plyn a řadicí páka, osm úkolů od nastartování po rozjezd do kopce. Benzin, nafta, automat i elektro. Když se spojka pustí moc rychle, motor chcípne; když se řadí bez spojky, zaskřípe to. Krátké klepnutí na spojku ji nechá sešlápnutou. Na počítači fungují klávesy A, S, D, 1–5, R, N a Enter.
- **Dílna:** 14 závad. Podle příznaků a modelu se hledá příčina, vždy s vysvětlením.
- **Zkouška mechanika:** 111 otázek z deseti témat, test na známku a slovníček dílů.
- **Zvuk** se vypíná nahoře v kapitole. Motory se počítají v telefonu, nejsou to nahrávky. Vše funguje i bez internetu.
- Za každý úkol jsou body do denního cíle, čas v Motorech se počítá do času učení.

## Hodinky (ručičkové hodiny a strojek)

- **Kde:** Učení → Jak věci fungují → **Hodinky**, nebo Domů → Aplikace. Hlavně pro Maxe, ale otevře to každý.
- **Kolik je hodin?** Devět lekcí po malých krocích: malá ručička, velká ručička, obě spolu, těsně před celou, půl, čtvrt a tři čtvrtě, jak se to řekne, odpoledne a kolik zbývá. Nejdřív příklad, pak se ručičky nastavují prstem. Při chybě se ukáže proč, ne jen že je to špatně.
- **Ukázat čas:** ciferník na volné hraní. Ručičky jdou otáčet a pod nimi je čas napsaný číslem i slovy.
- **Trénink:** sedm úrovní po deseti hodinách a minutovka na rychlost s vlastním rekordem.
- **Strojek:** osm kapitol ve 3D: hodinky rozložené na díly, péro, kolečka, proč se hodinová ručička točí dvanáctkrát pomaleji, krok (odkud je tikání), setrvačka, automat a hodinky na baterku. Každá kapitola je na sáhnutí: natahuje se korunka, pouští kotva, točí se kolečky.
- **Dílna:** osm porouchaných hodinek. Podle příznaku se hledá díl a model se opraví.
- **Zkouška:** 68 otázek ze sedmi témat, test na známku a slovníček dílů.
- Počty zubů a rychlosti kol odpovídají skutečným hodinkám. Vše funguje i bez internetu, zvuk jde vypnout.

## Výživa (jídlo, pití a doplňky)

- **Kde:** Domů → **Výživa**, Učení → Jídlo a zdraví, nebo Fitness → Jídlo.
- **Odkud to je:** vlastní stručné shrnutí podcastu Institutu moderní výživy (120 dílů od roku 2019). Obsah je ze 40 dílů, hlavně z posledních dvou let; u ostatních je zatím jen název a odkaz. Záložka **Díly** u každého říká, jestli je zpracovaný celý, z velké části, nebo jen výtah. Když si díly odporují, platí nejnovější, a kde se rada změnila, je to napsané („Dřív říkali / Teď platí“).
- **Témata:** 20 témat, každé má hlavní sdělení, pár vět, pomůcku na vyzkoušení, jeden mýtus a malý úkol. Pod tématem jsou odkazy na díly, ze kterých je.
- **Pomůcky:** slož si talíř, kolik bílkovin, vláknina za den, kostky cukru v pití, poslední káva podle spánku, tlak, prohlídky podle věku, test ze židle, svačina na tři, pět chyb v kuchyni a další.
- **Doplňky:** Základ, Podle potřeby, Zbytečné a Pozor. U každého kolik, v jaké formě, kdy, co nekupovat a na co si dát pozor, s limity evropského úřadu EFSA. Tlačítko **Beru** přidá doplněk na vlastní polici; ta ukáže, co má smysl a co se dá přestat kupovat. Polici vidí jen ten, komu patří.
- **Děti** mají vlastní verzi: žádné dávky doplňků, hubnutí ani alkohol, místo prášků normální jídlo.
- **Pravda, nebo mýtus?** jsou kola po deseti tvrzeních (karta se dá přetáhnout prstem). Chyby se vrací, dokud je člověk neumí. K tomu otázky podle témat a test na známku.
- Podcast sponzoruje výrobce doplňků, aplikace to u doplňků píše. Lékaře nenahrazuje.
- **Doplnit nový díl:** témata `TEM`, doplňky `DOP`, otázky a seznam `DILY` jsou ve `vyzdata.js`. Po úpravě zvyšte číslo `CACHE` v `sw.js`.

## Domácí práce

- **Kde:** Domů → **Domácí práce**, nebo Učení → Doma. Dole jsou záložky **Prádlo**, **Kuchyň**, **Kódy** a **Hra**. V Úkolovníku je u úkolů s praním a s myčkou odkaz **Jak na to**.

### Prádlo

- **Vyfotit prádlo:** jeden kus nebo celá hromádka. Ukáže se, na kterou hromádku patří, jaký program, teplota a prostředek a jestli smí do sušičky. Na fotce hromádky jsou vyznačené kusy, které k sobě nepatří. Druh i barva jdou opravit jedním ťuknutím.
- **Fotka zůstává v telefonu.** Nikam se neposílá ani neukládá a nepoužívá se žádná placená AI. Barvy počítá program, druh oblečení malá neuronová síť v souboru `domsit.bin` (1,6 MB). Funguje i bez internetu.
- **Co z fotky nepozná:** látku. Na tu se aplikace zeptá, nebo ji přečte z vyfocené visačky. Druh určí na zkušebních fotkách správně asi v 84 případech ze 100, správná možnost je mezi prvními třemi asi v 97.
- **Krok za krokem:** Vyprat (6 kroků) a Usušit (5 kroků) pro všechny hromádky. Další pomůcky: Kolik se vejde, symboly na visačce, 12 skvrn, co nesmí do sušičky, péče o stroje a rady, když se něco pokazí.
- **Odkud to je:** programy, náplně a údržba podle návodů Samsung řady WW80M6/WW90M6 a LG řady RC8, napsané vlastními slovy. U sušičky RC8TV9AV se může název programu o slovo lišit. Skvrny a třídění jsou běžné rady do domácnosti. Visačka má vždycky přednost.
- **Licence:** síť MobileNetV3 small (projekt timm, Apache 2.0) s vlastní poslední vrstvou, naučenou na volně použitelné sbírce Clothing dataset Alexeje Grigoreva.

### Kuchyň

- **Stroje:** trouba Siemens HB635GNS1, myčka Bosch SMV46KX01E, varná deska Faber Galileo Smart (typ 4300) a robot Monsieur Cuisine smart SKMS 1200 C1. Na obrázku kuchyně stačí na stroj ťuknout.
- **Trouba, Co pečeš?** 88 jídel z tabulek v návodu: výška, druh ohřevu, stupně, minuty, jestli předehřát a do čeho to dát. **Krok za krokem** provede i nastavením: cvičný panel ukazuje, které tlačítko zmáčknout, a dál pustí, až je to správně. Začíná se nižší teplotou z rozpětí, jak radí návod.
- **Deska, Co vaříš?** 22 jídel s postupem a stupněm. Stupně jsou podle tabulky v návodu, časy v něm nejsou, proto jsou obvyklé a je to u nich napsané. U každého kroku je vidět, kde to na opravdovém panelu je.
- **Myčka:** Pustit (naskládat, tableta, program), Vyklidit, co kam patří, šest programů, které myčka opravdu má, sůl, leštidlo, sítko, ramena a výška koše.
- **Robot:** skládání po dílech, 16 programů s mezemi, tabulky na sekání, páru, smoothie a pomalé vaření. Recepty se štítkem MC jdou **vařit krok za krokem**: u každého kroku je, co na displeji nastavit a v jakém pořadí. Funguje i s vlastními recepty z Receptáře, které mají postup pro Monsieur Cuisine.
- **Robot a děti:** návod k robotu jeho použití dětmi zakazuje. Dětem to aplikace píše na stránce robota i u receptů. Troubu smí děti od 8 let pod dohledem, čistit ji až od 15 let.
- **Kódy (Co to hlásí?):** jedno okénko pro všech šest strojů. Pozná kód i napsaný jinak (SC místo 5C, e18 místo E:18), hláskovaný („pět cé“) nebo popsaný slovy („neždímá“, „koláč spadl“). Jde vybrat jen jeden stroj, pak se ukážou i potíže, které kód nemají.
- **Odkud to je:** návody a listy výrobků od výrobců, napsané vlastními slovy. Telefony na servis Bosch a Siemens jsou z jejich českých stránek (prosinec 2026).
- **Doplnit kód:** řádek do `KODY`, u pračky a sušičky v `domkody.js`, u kuchyně v `kuchdata.js` (stroj, kód, co to znamená, kroky, slova pro hledání). **Doplnit jídlo do trouby:** řádek do `PEC` v `kuchdata.js`. Po každé úpravě zvyšte číslo `CACHE` v `sw.js`.

## Poznávačka ptáků (přírodopis)

- **Kde:** Přírodopis → karta nahoře, nebo kapitola Ptáci.
- **Fotky** se při prvním otevření s internetem stáhnou z Wikipedie (Wikimedia Commons, autor a licence jsou u každé fotky). Pak fungují i bez internetu.
- **Nafotit obrázky z učebnice:** aplikace vede pták po ptákovi, stačí vyfotit obrázek z učebnice. Poznávačka pak vypadá jako ve škole. Vlastní obrázky zůstávají jen v telefonu, ve kterém se vyfotily – proto je fotí Max ve svém.
- **Režimy:** Učit se (kartičky – fotka, pak jméno), Vybírat (ze 4 jmen), Psát jména (jako v písemce; bez háčků a čárek je to za půl bodu) a Zkouška nanečisto se známkou. Pták je „umí“, když jeho jméno napíše dvakrát po sobě správně.
- **Seznam ptáků** je společný pro celou rodinu: Upravit seznam → skupiny (stránky 19, 31 a 32 z učebnice, další velcí ptáci, další pěvci) nebo přidat jiného ptáka podle jména.
- **Ve Škole:** u písemky nebo zkoušení z přírodopisu vyberte téma „Poznávačka ptáků (fotky)“ – tlačítko Přezkoušet pak otevře zkoušku nanečisto.

## Server pro nové funkce (správce)

- **Práce – e-mail účetní z firemního Gmailu:**
  1. V účtu Google firmy (se zapnutým dvoufázovým ověřením) vytvořte **heslo pro aplikace**.
  2. V Supabase (projekt Rodinného expresu) otevřete Edge Functions → Secrets a přidejte `PRACE_SMTP_USER` = adresa firemního Gmailu a `PRACE_SMTP_PASS` = heslo pro aplikace.
  
  Heslo zadává jen správce sám. Funkce `expres-prace` pak tlačítko Odeslat účetní zapne.

- Společní lidé v Dárkách jsou na serveru (Supabase) v tabulkách `expres.gift_people`, `expres.gift_members` (kdo je vidí) a `expres.gift_ideas`; aplikace s nimi pracuje přes funkce `expres_giftsh_sync`, `expres_giftsh_set`, `expres_giftsh_join` a `expres_giftsh_leave`. Dokud je server nemá, aplikace **Sdílet** nenabízí.
- Data z hodinek potřebují na serveru (Supabase) tabulky `expres.health_links` a `expres.health_days`, funkce `expres_health_link`, `expres_health_get`, `expres_health_off` a serverovou funkci `expres-zdravi`, která přijímá podepsané zásilky z telefonu. Na serveru jsou od 31. 12. 2026. Kdyby tam nebyly, aplikace automatiku nenabídne.
- Skryté recepty a soukromé léky potřebují na serveru (Supabase) tabulku `expres.priv` a funkce `expres_priv_get` a `expres_priv_put`, připomínky léků druh upozornění `med`. Dokud server aktualizovaný není, aplikace volbu **Jen já** nenabízí a připomínky léků posílá jako běžná rodinná upozornění.

## 4. Zálohy (důležité)

- **Automaticky na serveru:** každou noc ve 2:41 se celá rodina uloží na server – postup, úkoly, rozvrh, kalendář, Dárky i nákupní seznamy. Drží se 30 dní. Správce: Rodina → **Zálohy na serveru** → seznam záloh, **Zálohovat teď** nebo **Obnovit** (vrátí smazané a přepsané věci; body a dny učení se nesníží).

- **Týdenní záloha:** jednou za týden aplikace po lekci sama nabídne zálohu. Na Androidu zvolte v nabídce Sdílet **Disk Google**, na iPhonu **Uložit do Souborů** (iCloud Drive). Zálohovat jde kdykoli i ručně: **Já → Zálohovat**.
- **Obnova** (nový nebo opravený telefon): nainstalujte aplikaci a zvolte **Obnovit ze zálohy** (na úvodní obrazovce) nebo **Já → Obnovit**. Tam vyberete soubor zálohy, případně vložíte kód zálohy.
- Obnova nic nesmaže: u každého člena si ponechá novější postup.

### Volitelně: automatická záloha na Google Disk

Po každé lekci se postup sám uloží do skryté složky aplikace na vašem Disku Google. Nastavení je zdarma a jednorázové, zabere asi 10 minut:

1. Otevřete <https://console.cloud.google.com>, vytvořte nový projekt (např. „Jazykovy expres“).
2. **APIs & Services → Library** → vyhledejte **Google Drive API** → **Enable**.
3. **Google Auth Platform** (dříve *OAuth consent screen*) → **Get started**. Vyplňte název aplikace a e-mail a jako typ zvolte **External**. V části **Audience → Test users** přidejte Google účty všech členů rodiny, kteří budou zálohovat.
4. **Clients → Create client** → typ **Web application**. Do **Authorized JavaScript origins** vložte `https://VAS-UCET.github.io` (bez cesty a bez lomítka na konci) a klikněte na **Create**.
5. Zkopírujte **Client ID** (končí na `.apps.googleusercontent.com`) a vložte ho do souboru `config.js` místo prázdných uvozovek u `googleClientId`. Soubor uložte na GitHub.
6. V aplikaci otevřete **Já → Google Disk → Připojit Google Disk** a přihlaste se.

Webová aplikace neumí zálohovat úplně na pozadí. Záloha proběhne po lekci, a když vyprší přihlášení (zhruba jednou denně), na okamžik se otevře okno Googlu.

## 5. Úpravy a rozšíření obsahu

Celý kurz je v souboru `course.js` jako čitelný text. Formát popisuje hlavička souboru:

```
#|13|Nová stanice|Hamburk|Londýn
L
w|kolo|das Fahrrad|bike/bicycle
s|Jedu na kole.|Ich fahre Fahrrad.|I am riding a bike./I ride a bike.
```

Vlastní slovíčka (třeba na písemku) přidáte i přímo v aplikaci: **Trasa → Vlastní slovíčka**.

Po úpravě souborů na GitHubu zvyšte v `sw.js` číslo verze (`expres-v1` → `expres-v2`). Telefony si pak při dalším spuštění s internetem stáhnou novou verzi.

## 6. AI (nepovinné)

Aplikace AI nepotřebuje. Pro volnou konverzaci připraví v **Mluvit → Volná konverzace** zadání přesně pro vaši úroveň. To vložíte do libovolného AI chatu (Claude, ChatGPT, Gemini). Když aplikaci otevřete uvnitř Claude, poběží konverzace, vysvětlení chyb, příběhy na míru a tvorba lekcí přímo v aplikaci.

## 7. Soukromí

- Bez přihlášení se postup, jména a statistiky ukládají jen v zařízení. Po přihlášení jsou na rodinném serveru, aby byly na všech zařízeních stejné.
- Bez přihlášení data opustí zařízení, jen když sami zálohujete (do souboru, na svůj Google Disk) nebo když pošlete výsledky rodině.
- Rodina a nákupní seznam jsou na rodinném serveru (Supabase) pod tajnými kódy; server ukládá jen jejich otisk. Upozornění na nákup jdou do telefonu zašifrovaná.
- Účty: heslo nikdy neopustí zařízení. Aplikace z něj odvodí otisk (PBKDF2) pro ověření a klíč, kterým zašifruje kód rodiny. Server má jen bcrypt otisku a zašifrovaný kód. Kvůli přihlášení odkazem z e-mailu má server navíc náhradní kopii kódu rodiny zašifrovanou klíčem v trezoru Supabase (Vault); odkazy z e-mailu jsou náhodné, platí krátce a jen jednou a server zná jen jejich otisk. Kdo má přístup k e-mailu člena, dostane se i do aplikace – e-mail si proto chraňte.
- Aplikace nemá reklamy ani sledování.
