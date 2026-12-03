/* Jazykový expres – obsah kurzu.
   Řádky:  #|č.|název stanice|město DE|město EN
           ?de|tip  /  ?en|tip      (průvodce gramatikou)
           L                         (nová lekce)
           w|česky|německy|anglicky|pozn. DE|pozn. EN   (slovo / fráze)
           s|česky|německy|anglicky|pozn. DE|pozn. EN   (věta)
           @|id|název příběhu|odemkne se po stanici č.
           t|česky|německy|anglicky  (věta příběhu)
           q|otázka|správně|špatně|špatně
   Alternativní správné odpovědi se oddělují lomítkem /. Prázdné pole = řádek pro daný jazyk není. */
window.COURSE_SRC = String.raw`
#|1|Pozdravy a představení|Drážďany|Londýn
?de|Sloveso sein (být): ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind. Kamarádům a dětem tykáme (du), cizím dospělým vykáme (Sie – vždy s velkým S).
?en|Sloveso to be (být): I am, you are, he/she/it is, we are, they are. V hovoru se zkracuje: I'm, you're, he's. Angličtina nerozlišuje tykání a vykání – každému říkáme you.
L
w|ahoj (při setkání)|Hallo|hi/hello
w|dobré ráno|Guten Morgen|good morning
w|dobrý den|Guten Tag|hello/good afternoon/good day||Hello se hodí kdykoli, good afternoon jen odpoledne.
w|dobrý večer|Guten Abend|good evening
s|Dobré ráno, Anno!|Guten Morgen, Anna!|Good morning, Anna!
L
w|na shledanou|Auf Wiedersehen|goodbye/bye
w|ahoj (při loučení)|Tschüss|bye/goodbye/see you
w|děkuji|Danke|thank you/thanks
w|prosím|Bitte|please|Bitte znamená i „není zač“ a „tady máš“.|„Není zač“ se řekne you're welcome.
w|ano|Ja|yes
w|ne|Nein|no
s|Děkuji, na shledanou!|Danke, auf Wiedersehen!|Thank you, goodbye!/Thanks, goodbye!/Thank you, bye!/Thanks, bye!
L
w|já|ich|I
w|ty|du|you
w|on|er|he
w|ona|sie|she|Sie s velkým S je vykání, sie s malým může znamenat i „oni“.|
w|jsem|ich bin|I am
w|jsi|du bist|you are
s|Já jsem Tom.|Ich bin Tom.|I am Tom.
s|Ty jsi Anna?|Bist du Anna?|Are you Anna?
L
s|On je Max.|Er ist Max.|He is Max.
s|Jak se jmenuješ?|Wie heißt du?|What is your name?
s|Jmenuji se Eva.|Ich heiße Eva./Mein Name ist Eva./Ich bin Eva.|My name is Eva./I am Eva.
s|Jak se máš?|Wie geht's?/Wie geht es dir?/Wie geht's dir?|How are you?
s|Mám se dobře, děkuji.|Mir geht es gut, danke./Mir geht's gut, danke./Gut, danke.|I am fine, thank you./I am fine, thanks./I am good, thank you./I am well, thank you./I am good, thanks.
L
s|A ty?|Und du?/Und dir?|And you?/What about you?
s|Těší mě.|Freut mich.|Nice to meet you.
s|Odkud jsi?|Woher kommst du?|Where are you from?
s|Jsem z Česka.|Ich komme aus Tschechien./Ich bin aus Tschechien.|I am from the Czech Republic./I am from Czechia.
s|Jak se máte? (vykání)|Wie geht es Ihnen?||Sie = vykání, vždy s velkým S.|

#|2|Rodina|Lipsko|Brighton
?de|Podstatná jména mají člen: der (mužský rod), die (ženský), das (střední). Učte se slovo vždy i se členem – v aplikaci mají barvu: der modrá, die červená, das zelená. Sloveso haben (mít): ich habe, du hast, er/sie hat, wir haben. Můj: mein Vater, ale meine Mutter.
?en|Sloveso have (mít): I have, you have, he/she has. Přivlastňovací zájmena se nemění podle rodu: my, your, his, her, our, their. Mum je britsky, mom americky.
L
w|rodina|die Familie|family
w|máma|die Mutter/die Mama|mum/mom/mother|Die Mutter = matka, die Mama = máma.|Mum = britsky, mom = americky.
w|táta|der Vater/der Papa|dad/father|Der Vater = otec, der Papa = táta.|
w|bratr|der Bruder|brother|množné číslo: die Brüder|
w|sestra|die Schwester|sister|množné číslo: die Schwestern|
s|To je moje máma.|Das ist meine Mutter./Das ist meine Mama.|This is my mum./This is my mom./This is my mother.
L
w|syn|der Sohn|son
w|dcera|die Tochter|daughter
w|dítě|das Kind|child/kid|množné číslo: die Kinder|množné číslo: children
w|děti|die Kinder|children/kids
s|Mám bratra.|Ich habe einen Bruder.|I have a brother./I have got a brother.|Po haben je 4. pád: der Bruder → einen Bruder.|
s|Ona je moje dcera.|Sie ist meine Tochter.|She is my daughter.
L
w|babička|die Oma/die Großmutter|grandma/grandmother/granny
w|dědeček|der Opa/der Großvater|grandpa/grandfather/granddad
w|pes|der Hund|dog
w|kočka|die Katze|cat
s|Máme psa.|Wir haben einen Hund.|We have a dog./We have got a dog.
s|Moje babička bydlí v Praze.|Meine Oma wohnt in Prag./Meine Großmutter wohnt in Prag.|My grandma lives in Prague./My grandmother lives in Prague.
L
w|můj|mein|my|U ženského rodu a v množném čísle: meine (meine Mutter).|
w|tvůj|dein|your|U ženského rodu a v množném čísle: deine.|
w|malý|klein|small/little
w|velký|groß|big/large/tall|Groß = velký, u lidí i vysoký.|Tall = vysoký (o člověku).
s|Můj táta je učitel.|Mein Vater ist Lehrer./Mein Papa ist Lehrer.|My dad is a teacher./My father is a teacher.|U povolání se člen nepíše.|U povolání se píše a: a teacher.
s|Moje sestra je malá.|Meine Schwester ist klein.|My sister is small./My sister is little.
L
s|Máš sourozence?|Hast du Geschwister?|Do you have any brothers or sisters?/Do you have siblings?/Do you have any siblings?/Have you got any brothers or sisters?
s|Jak se jmenuje tvoje sestra?|Wie heißt deine Schwester?|What is your sister's name?/What is your sister called?
s|On je můj bratr.|Er ist mein Bruder.|He is my brother.
s|Naše rodina je velká.|Unsere Familie ist groß.|Our family is big./Our family is large.

#|3|Čísla, dny a čas|Berlín|Oxford
?de|Čísla: eins, zwei, drei, vier, fünf, sechs, sieben, acht, neun, zehn, elf, zwölf. Věk: Ich bin zehn Jahre alt. Čas: Es ist drei Uhr. Pozor: halb acht = půl osmé. Dny jsou rodu mužského: der Montag, am Montag (v pondělí).
?en|Čísla: one, two, three … twelve, twenty. Věk: I am ten (years old). Čas: It's three o'clock, half past seven = půl osmé. Dny v týdnu se píšou s velkým písmenem: Monday, on Monday (v pondělí).
L
w|jedna|eins|one
w|dva|zwei|two
w|tři|drei|three
w|čtyři|vier|four
w|pět|fünf|five
w|šest|sechs|six
L
w|sedm|sieben|seven
w|osm|acht|eight
w|devět|neun|nine
w|deset|zehn|ten
w|jedenáct|elf|eleven
w|dvanáct|zwölf|twelve
L
w|dvacet|zwanzig|twenty
w|sto|hundert/einhundert|a hundred/one hundred/hundred
s|Kolik je ti let?|Wie alt bist du?|How old are you?
s|Je mi deset let.|Ich bin zehn Jahre alt./Ich bin zehn.|I am ten years old./I am ten.
s|Mám dva bratry.|Ich habe zwei Brüder.|I have two brothers./I have got two brothers.
L
w|pondělí|der Montag|Monday
w|úterý|der Dienstag|Tuesday
w|středa|der Mittwoch|Wednesday
w|čtvrtek|der Donnerstag|Thursday
w|pátek|der Freitag|Friday
w|sobota|der Samstag|Saturday|Na severu Německa také der Sonnabend.|
w|neděle|der Sonntag|Sunday
L
w|dnes|heute|today
w|zítra|morgen|tomorrow|morgen s malým = zítra, der Morgen = ráno.|
w|včera|gestern|yesterday
s|Dnes je pondělí.|Heute ist Montag.|Today is Monday./It is Monday today.
s|Zítra je sobota.|Morgen ist Samstag.|Tomorrow is Saturday.
s|V neděli mám volno.|Am Sonntag habe ich frei.|I am free on Sunday./I have Sunday off./I am off on Sunday.
L
s|Kolik je hodin?|Wie spät ist es?/Wie viel Uhr ist es?|What time is it?/What is the time?
s|Jsou tři hodiny.|Es ist drei Uhr.|It is three o'clock./It is three.
s|Je půl osmé.|Es ist halb acht.|It is half past seven./It is seven thirty.|halb acht = půl osmé (počítá se k další hodině jako v češtině).|half past seven = doslova „půl po sedmé“.
s|V kolik hodin?|Um wie viel Uhr?|At what time?/What time?
s|V osm hodin.|Um acht Uhr./Um acht.|At eight o'clock./At eight.

#|4|Jídlo a pití|Hamburk|Cambridge
?de|Ich möchte … = chtěl(a) bych. Ich esse gern … = rád(a) jím. Po slovesech jako haben, möchten, essen je 4. pád: mužský člen se mění (der Apfel → einen Apfel), ženský a střední zůstávají (eine Banane, ein Brot). Zápor u podstatného jména: kein (Ich esse kein Fleisch).
?en|I would like … (zkráceně I'd like) = chtěl(a) bych. I like … = mám rád(a). Před samohláskou se píše an: an apple, an egg, jinak a: a banana. Zápor: I do not (don't) eat meat.
L
w|voda|das Wasser|water
w|mléko|die Milch|milk
w|káva|der Kaffee|coffee
w|čaj|der Tee|tea
w|džus|der Saft|juice|der Saft = šťáva, džus.|
s|Kávu, prosím.|Einen Kaffee, bitte.|A coffee, please./Coffee, please.
L
w|chléb|das Brot|bread
w|sýr|der Käse|cheese
w|vejce|das Ei|egg|množné číslo: die Eier|
w|jablko|der Apfel|apple|množné číslo: die Äpfel|
w|banán|die Banane|banana
s|Chtěl(a) bych jablko.|Ich möchte einen Apfel.|I would like an apple.
L
w|snídaně|das Frühstück|breakfast
w|oběd|das Mittagessen|lunch
w|večeře|das Abendessen|dinner/supper
w|polévka|die Suppe|soup
w|maso|das Fleisch|meat
s|Snídaně je hotová.|Das Frühstück ist fertig.|Breakfast is ready.
s|Ta polévka je dobrá.|Die Suppe ist gut./Die Suppe schmeckt gut.|The soup is good./This soup is good./The soup tastes good.
L
w|jíst|essen|to eat/eat
w|pít|trinken|to drink/drink
w|mám hlad|ich habe Hunger|I am hungry
w|mám žízeň|ich habe Durst|I am thirsty
s|Máš hlad?|Hast du Hunger?|Are you hungry?
s|Rád(a) jím jablka.|Ich esse gern Äpfel.|I like apples./I like eating apples./I like to eat apples.
s|Piju čaj s mlékem.|Ich trinke Tee mit Milch.|I drink tea with milk./I am drinking tea with milk.
L
s|Co si dáš?|Was möchtest du?/Was nimmst du?|What would you like?/What will you have?
s|Chtěl(a) bych vodu, prosím.|Ich möchte ein Wasser, bitte./Ich möchte Wasser, bitte.|I would like some water, please./I would like water, please./I would like a water, please.
s|Nejím maso.|Ich esse kein Fleisch.|I do not eat meat.
s|Účet, prosím.|Die Rechnung, bitte./Zahlen, bitte.|The bill, please./Can I have the bill, please?/The check, please.
s|Dobrou chuť!|Guten Appetit!|Enjoy your meal!/Enjoy!

#|5|Doma|Kolín nad Rýnem|York
?de|Es gibt + 4. pád = je tam, existuje (In der Küche gibt es einen Tisch). Předložky místa se 3. pádem: in dem → im (im Zimmer), auf dem Tisch (na stole), unter dem Bett (pod postelí), neben der Tür (vedle dveří).
?en|There is (jednotné číslo) / there are (množné číslo) = je tam / jsou tam. Předložky: in (v), on (na), under (pod), next to (vedle). Flat je britsky, apartment americky.
L
w|dům|das Haus|house|množné číslo: die Häuser|
w|byt|die Wohnung|flat/apartment||Flat = britsky, apartment = americky.
w|pokoj|das Zimmer|room
w|kuchyně|die Küche|kitchen
w|koupelna|das Badezimmer/das Bad|bathroom
s|Bydlím v bytě.|Ich wohne in einer Wohnung.|I live in a flat./I live in an apartment.
L
w|stůl|der Tisch|table
w|židle|der Stuhl|chair
w|postel|das Bett|bed
w|okno|das Fenster|window
w|dveře|die Tür|door
s|Kde je kuchyně?|Wo ist die Küche?|Where is the kitchen?
L
w|kniha|das Buch|book|množné číslo: die Bücher|
w|lampa|die Lampe|lamp
w|zahrada|der Garten|garden/yard||Yard = americky.
w|na|auf|on
w|pod|unter|under
w|vedle|neben|next to/beside
s|Kniha je na stole.|Das Buch ist auf dem Tisch./Das Buch liegt auf dem Tisch.|The book is on the table.
L
s|Kočka je pod postelí.|Die Katze ist unter dem Bett./Die Katze liegt unter dem Bett.|The cat is under the bed.
s|V kuchyni je stůl.|In der Küche gibt es einen Tisch./In der Küche ist ein Tisch.|There is a table in the kitchen.
s|Můj pokoj je malý.|Mein Zimmer ist klein.|My room is small.
L
s|Máme velkou zahradu.|Wir haben einen großen Garten.|We have a big garden./We have a large garden./We have got a big garden.
s|Lampa je vedle postele.|Die Lampe ist neben dem Bett./Die Lampe steht neben dem Bett.|The lamp is next to the bed./The lamp is beside the bed.
s|Otevři okno, prosím.|Mach bitte das Fenster auf./Öffne bitte das Fenster./Mach das Fenster auf, bitte.|Open the window, please./Please open the window.

#|6|Škola a práce|Frankfurt|Edinburgh
?de|Přítomný čas: ich lerne, du lernst, er/sie lernt, wir lernen, ihr lernt, sie lernen. Sloveso stojí ve větě na 2. místě: Heute lerne ich Deutsch. V otázce bez tázacího slova jde sloveso na začátek: Lernst du Deutsch?
?en|Přítomný čas prostý: I work, you work, ale he/she works (ve 3. osobě se přidává -s). Otázka a zápor s do/does: Do you work? She doesn't work. Co se děje právě teď: I am learning (průběhový čas).
L
w|škola|die Schule|school
w|učitel|der Lehrer|teacher
w|učitelka|die Lehrerin|teacher
w|žák|der Schüler|pupil/student|Žákyně = die Schülerin.|
w|sešit|das Heft|exercise book/notebook
w|pero|der Stift/der Kuli|pen
s|Moje učitelka je milá.|Meine Lehrerin ist nett.|My teacher is nice.
L
w|učit se|lernen|to learn/learn/to study/study
w|číst|lesen|to read/read
w|psát|schreiben|to write/write
w|domácí úkol|die Hausaufgabe|homework|Většinou v množném čísle: die Hausaufgaben.|Homework nemá množné číslo.
s|Učím se němčinu.|Ich lerne Deutsch.|
s|Učím se angličtinu.||I am learning English./I learn English./I am studying English./I study English.
s|Máš domácí úkol?|Hast du Hausaufgaben?|Do you have homework?/Do you have any homework?/Have you got any homework?
s|Čtu knihu.|Ich lese ein Buch.|I am reading a book./I read a book.
L
w|práce|die Arbeit|work/job
w|pracovat|arbeiten|to work/work
w|kancelář|das Büro|office
w|počítač|der Computer|computer
s|Kde pracuješ?|Wo arbeitest du?|Where do you work?
s|Pracuju v kanceláři.|Ich arbeite in einem Büro./Ich arbeite im Büro.|I work in an office./I work in the office.
s|Co děláš?|Was machst du?|What are you doing?/What do you do?
L
s|Škola začíná v osm.|Die Schule beginnt um acht./Die Schule fängt um acht an./Die Schule beginnt um acht Uhr.|School starts at eight./School begins at eight./School starts at eight o'clock.
s|Dnes se učím doma.|Heute lerne ich zu Hause.|Today I am studying at home./I am studying at home today./Today I am learning at home./I am learning at home today.
s|Píšu e-mail.|Ich schreibe eine E-Mail.|I am writing an email./I write an email.
L
s|Rozumíš?|Verstehst du?/Verstehst du das?|Do you understand?
s|Nerozumím.|Ich verstehe nicht./Ich verstehe das nicht.|I do not understand.
s|Můžete to zopakovat, prosím?|Können Sie das bitte wiederholen?/Können Sie das wiederholen, bitte?|Can you repeat that, please?/Could you repeat that, please?/Can you say that again, please?

#|7|Město a doprava|Heidelberg|Dublin
?de|Kde je …? = Wo ist …? Cesta: Wie komme ich zum Bahnhof / zur Schule? (zum = zu dem, zur = zu der). Doprava s mit + 3. pád: mit dem Bus, mit dem Zug, mit dem Auto. Pěšky = zu Fuß.
?en|Where is …? Cesta: How do I get to the station? Rozkazovací způsob je holé sloveso: Go straight on. Turn left. Doprava: by bus, by train, by car, ale pěšky = on foot.
L
w|město|die Stadt|town/city
w|ulice|die Straße|street/road
w|nádraží|der Bahnhof|station/train station/railway station
w|letiště|der Flughafen|airport
w|obchod|der Laden/das Geschäft|shop/store||Store = americky.
s|Kde je nádraží?|Wo ist der Bahnhof?|Where is the station?/Where is the train station?/Where is the railway station?
L
w|autobus|der Bus|bus
w|vlak|der Zug|train
w|auto|das Auto|car
w|kolo|das Fahrrad/das Rad|bike/bicycle
w|pěšky|zu Fuß|on foot
s|Jezdím do školy autobusem.|Ich fahre mit dem Bus zur Schule.|I go to school by bus./I take the bus to school.
s|Jdu pěšky.|Ich gehe zu Fuß.|I am walking./I walk./I go on foot./I am going on foot.
L
w|vlevo|links|left/on the left/to the left
w|vpravo|rechts|right/on the right/to the right
w|rovně|geradeaus|straight on/straight ahead
w|daleko|weit|far
w|blízko|nah/in der Nähe|near/close/nearby
w|promiňte|Entschuldigung|excuse me/sorry
s|Jděte rovně a pak doleva.|Gehen Sie geradeaus und dann links.|Go straight on and then turn left./Go straight on and then left./Go straight ahead and then turn left./Go straight ahead and then left.
L
s|Promiňte, jak se dostanu na letiště?|Entschuldigung, wie komme ich zum Flughafen?|Excuse me, how do I get to the airport?
s|Je to daleko?|Ist es weit?/Ist das weit?|Is it far?
s|Ne, je to blízko.|Nein, es ist nah./Nein, es ist in der Nähe.|No, it is near./No, it is close./No, it is nearby./No, it is close by.
s|Vlak jede v deset.|Der Zug fährt um zehn./Der Zug fährt um zehn Uhr.|The train leaves at ten./The train goes at ten./The train departs at ten.
L
s|Jedeme autem.|Wir fahren mit dem Auto.|We are going by car./We go by car./We are driving.
s|Jedu do Berlína.|Ich fahre nach Berlin.|
s|Jedu do Londýna.||I am going to London./I go to London.

#|8|Nakupování a oblečení|Mnichov|Toronto
?de|Kolik to stojí? = Wie viel kostet das? Barvy: rot, blau, grün, gelb, schwarz, weiß. Za slovesem sein se přídavné jméno nemění (Die Jacke ist blau), před podstatným jménem dostává koncovku (eine blaue Jacke, ein rotes T-Shirt).
?en|How much is it? / How much does it cost? Přídavná jména se nikdy nemění: a red shirt, two red shirts. Ceny: It's ten pounds / ten dollars.
L
w|červený|rot|red
w|modrý|blau|blue
w|zelený|grün|green
w|žlutý|gelb|yellow
w|černý|schwarz|black
w|bílý|weiß|white
L
w|tričko|das T-Shirt|T-shirt
w|kalhoty|die Hose|trousers/pants|die Hose je v jednotném čísle.|Trousers = britsky, pants = americky.
w|boty|die Schuhe|shoes|Jedna bota = der Schuh.|
w|bunda|die Jacke|jacket/coat
w|čepice|die Mütze|hat/cap/beanie
s|Boty jsou černé.|Die Schuhe sind schwarz.|The shoes are black.
L
w|levný|billig/günstig|cheap
w|drahý|teuer|expensive
w|peníze|das Geld|money|das Geld je v jednotném čísle.|Money je v jednotném čísle: money is.
w|koupit|kaufen|to buy/buy
s|Kolik to stojí?|Wie viel kostet das?/Was kostet das?|How much is it?/How much does it cost?/How much is this?/How much does this cost?/How much is that?
s|To je moc drahé.|Das ist zu teuer.|It is too expensive./That is too expensive./This is too expensive.
L
s|Hledám modrou bundu.|Ich suche eine blaue Jacke.|I am looking for a blue jacket./I am looking for a blue coat.
s|Můžu si to vyzkoušet?|Kann ich das anprobieren?|Can I try it on?/Can I try this on?/May I try it on?
s|Koupím si červené tričko.|Ich kaufe ein rotes T-Shirt.|I will buy a red T-shirt./I am buying a red T-shirt./I am going to buy a red T-shirt./I will get a red T-shirt.
L
s|Platím kartou.|Ich zahle mit Karte./Ich bezahle mit Karte.|I will pay by card./I am paying by card./I pay by card./I will pay with a card./I am paying with a card.
s|Máte to ve větší velikosti?|Haben Sie das in einer größeren Größe?|Do you have this in a bigger size?/Do you have it in a bigger size?/Do you have this in a larger size?/Do you have it in a larger size?

#|9|Volný čas|Salcburk|New York
?de|Rád(a) něco dělám = sloveso + gern: Ich spiele gern Fußball. Modální sloveso können (umět, moct): ich kann, du kannst, er kann – druhé sloveso jde na konec věty: Ich kann gut schwimmen.
?en|Rád(a) něco dělám = I like + -ing: I like swimming. Sloveso can (umět, moct) se nemění: I can, she can, a pak holé sloveso: She can swim. Jak často: always, often, sometimes, never – stojí před slovesem.
L
w|hrát|spielen|to play/play
w|plavat|schwimmen|to swim/swim
w|zpívat|singen|to sing/sing
w|tančit|tanzen|to dance/dance
w|fotbal|der Fußball|football/soccer||Soccer = americky.
s|Rád(a) hraju fotbal.|Ich spiele gern Fußball.|I like playing football./I like to play football./I like playing soccer./I like to play soccer.
L
w|hudba|die Musik|music
w|film|der Film|film/movie||Movie = americky.
w|hra|das Spiel|game
w|kino|das Kino|cinema/the cinema/movie theater/the movies
w|víkend|das Wochenende|weekend
s|O víkendu jdeme do kina.|Am Wochenende gehen wir ins Kino.|We are going to the cinema at the weekend./We go to the cinema at the weekend./We are going to the movies on the weekend./At the weekend we are going to the cinema.
L
w|vždycky|immer|always
w|často|oft|often
w|někdy|manchmal|sometimes
w|nikdy|nie|never
s|Nikdy nemám čas.|Ich habe nie Zeit.|I never have time./I never have any time.
s|Někdy hraju na kytaru.|Manchmal spiele ich Gitarre.|Sometimes I play the guitar./I sometimes play the guitar./Sometimes I play guitar./I sometimes play guitar.
L
s|Umíš plavat?|Kannst du schwimmen?|Can you swim?
s|Umím trochu zpívat.|Ich kann ein bisschen singen.|I can sing a little./I can sing a bit.
s|Co děláš ve volném čase?|Was machst du in deiner Freizeit?|What do you do in your free time?/What do you do in your spare time?
s|Posloucháš rád(a) hudbu?|Hörst du gern Musik?|Do you like listening to music?/Do you like to listen to music?/Do you like music?
s|Pojďme si hrát!|Lass uns spielen!/Komm, wir spielen!|Let's play!

#|10|Počasí a roční období|Vídeň|Chicago
?de|O počasí se mluví s es: es regnet (prší), es schneit (sněží), es ist kalt (je zima). Roční období jsou rodu mužského: im Sommer (v létě), im Winter (v zimě).
?en|O počasí se mluví s it: it is raining (právě prší), it snows in winter (obecně), it is cold. Roční období: in summer, in winter. Podzim je autumn (britsky) nebo fall (americky).
L
w|počasí|das Wetter|weather
w|slunce|die Sonne|sun
w|déšť|der Regen|rain
w|sníh|der Schnee|snow
w|vítr|der Wind|wind
s|Jaké je dnes počasí?|Wie ist das Wetter heute?|What is the weather like today?/How is the weather today?
L
w|teplo|warm|warm
w|zima (je zima)|kalt|cold
w|horko|heiß|hot
s|Prší.|Es regnet.|It is raining.
s|Dnes je zima.|Heute ist es kalt.|It is cold today./Today it is cold.
s|Svítí slunce.|Die Sonne scheint.|The sun is shining./It is sunny.
L
w|jaro|der Frühling|spring
w|léto|der Sommer|summer
w|podzim|der Herbst|autumn/fall||Fall = americky.
w|zima (roční období)|der Winter|winter
s|V zimě sněží.|Im Winter schneit es.|It snows in winter./In winter it snows.
s|Léto je moje oblíbené roční období.|Der Sommer ist meine Lieblingsjahreszeit.|Summer is my favourite season./Summer is my favorite season.
L
w|deštník|der Regenschirm|umbrella
s|Vezmi si deštník!|Nimm einen Regenschirm mit!/Nimm deinen Regenschirm mit!|Take an umbrella!/Take your umbrella!
s|Zítra bude teplo.|Morgen wird es warm.|It will be warm tomorrow./Tomorrow it will be warm.
s|Fouká silný vítr.|Es weht ein starker Wind./Es ist sehr windig.|There is a strong wind./It is very windy./A strong wind is blowing.

#|11|Zdraví a tělo|Innsbruck|San Francisco
?de|Bolest: Ich habe Kopfschmerzen (bolí mě hlava), Mein Bauch tut weh (bolí mě břicho). Modální sloveso müssen (muset): ich muss, du musst – druhé sloveso jde na konec: Ich muss zum Arzt gehen. Rada: Du solltest … (měl bys).
?en|Bolest: I have a headache / My stomach hurts. Rada: You should rest (měl bys odpočívat). Muset: I have to / I must go to the doctor.
L
w|hlava|der Kopf|head
w|ruka|die Hand|hand|množné číslo: die Hände; paže = der Arm.|Paže = arm.
w|noha|das Bein|leg|Chodidlo = der Fuß.|Chodidlo = foot.
w|oko|das Auge|eye|množné číslo: die Augen|
w|břicho|der Bauch|stomach/tummy/belly
w|zub|der Zahn|tooth|množné číslo: die Zähne|množné číslo: teeth
s|Bolí mě hlava.|Ich habe Kopfschmerzen./Mein Kopf tut weh.|I have a headache./My head hurts./I have got a headache.
L
w|lékař|der Arzt|doctor|Lékařka = die Ärztin.|
w|lék|das Medikament|medicine
w|nemocný|krank|ill/sick
w|unavený|müde|tired
w|zdravý|gesund|healthy/well
s|Jsem nemocný.|Ich bin krank.|I am ill./I am sick.
s|Jsem moc unavená.|Ich bin sehr müde.|I am very tired.
L
w|bolí to|es tut weh|it hurts
s|Musím k lékaři.|Ich muss zum Arzt./Ich muss zum Arzt gehen.|I have to go to the doctor./I must go to the doctor./I need to see a doctor./I have to see a doctor./I need to go to the doctor.
s|Měl(a) bys odpočívat.|Du solltest dich ausruhen.|You should rest.
s|Bolí mě zub.|Ich habe Zahnschmerzen./Mein Zahn tut weh.|I have a toothache./My tooth hurts.
L
s|Jak se cítíš?|Wie fühlst du dich?|How do you feel?/How are you feeling?
s|Už je mi lépe.|Es geht mir schon besser./Mir geht es schon besser.|I feel better now./I am feeling better now./I feel better already./I am already feeling better./I am feeling better.
s|Umyj si ruce.|Wasch dir die Hände.|Wash your hands.
s|Pij hodně vody.|Trink viel Wasser.|Drink a lot of water./Drink lots of water./Drink plenty of water.

#|12|Cestování a minulý čas|Curych|Sydney
?de|Minulý čas (Perfekt) = haben/sein + příčestí: Ich habe Fußball gespielt. U pohybu se používá sein: Wir sind nach Wien gefahren. Byl(a) jsem = ich war, měl(a) jsem = ich hatte.
?en|Minulý čas prostý: pravidelná slovesa mají -ed (play → played, visit → visited), nepravidelná se učí zpaměti: go → went, be → was/were, have → had, see → saw. Otázka: Did you …?
L
w|dovolená|der Urlaub|holiday/vacation||Vacation = americky.
w|hotel|das Hotel|hotel
w|kufr|der Koffer|suitcase
w|pas|der Reisepass/der Pass|passport
w|jízdenka|die Fahrkarte/das Ticket|ticket
s|Kde je můj pas?|Wo ist mein Reisepass?/Wo ist mein Pass?|Where is my passport?
L
w|moře|das Meer|sea
w|hory|die Berge|mountains|Jedna hora = der Berg.|
w|pláž|der Strand|beach
w|minulý týden|letzte Woche|last week
s|Byli jsme u moře.|Wir waren am Meer.|We were at the seaside./We were at the sea./We were by the sea.
s|Dovolená byla skvělá.|Der Urlaub war toll./Der Urlaub war super./Der Urlaub war großartig.|The holiday was great./The vacation was great.
L
s|Včera jsem hrál(a) fotbal.|Gestern habe ich Fußball gespielt.|I played football yesterday./Yesterday I played football./I played soccer yesterday./Yesterday I played soccer.
s|Jeli jsme vlakem.|Wir sind mit dem Zug gefahren.|We went by train./We travelled by train./We traveled by train./We took the train.
s|Viděli jsme hory.|Wir haben die Berge gesehen.|We saw the mountains.
s|Co jsi dělal(a) o víkendu?|Was hast du am Wochenende gemacht?|What did you do at the weekend?/What did you do on the weekend?/What did you do last weekend?
L
s|Zarezervoval(a) jsem pokoj.|Ich habe ein Zimmer reserviert./Ich habe ein Zimmer gebucht.|I booked a room./I have booked a room./I reserved a room./I have reserved a room.
s|Jednu jízdenku do Vídně, prosím.|Eine Fahrkarte nach Wien, bitte./Ein Ticket nach Wien, bitte.|
s|Jednu jízdenku do Oxfordu, prosím.||One ticket to Oxford, please./A ticket to Oxford, please.
s|Minulý týden jsem byl(a) v Berlíně.|Letzte Woche war ich in Berlin./Ich war letzte Woche in Berlin.|
s|Minulý týden jsem byl(a) v Londýně.||I was in London last week./Last week I was in London.
s|Příští rok pojedeme do hor.|Nächstes Jahr fahren wir in die Berge.|Next year we are going to the mountains./We are going to the mountains next year./Next year we will go to the mountains.

@|p1|Nový kamarád|2
t|Ahoj, já jsem Tom.|Hallo, ich bin Tom.|Hi, I am Tom.
t|Jsem z Prahy.|Ich komme aus Prag.|I am from Prague.
t|Mám sestru Emu a psa Maxe.|Ich habe eine Schwester, Ema, und einen Hund, Max.|I have a sister, Ema, and a dog, Max.
t|Dnes jsme v parku.|Heute sind wir im Park.|Today we are in the park.
t|Vidím tam holku s kočkou.|Dort sehe ich ein Mädchen mit einer Katze.|I see a girl with a cat there.
t|„Ahoj! Jak se jmenuješ?“|„Hallo! Wie heißt du?“|“Hi! What is your name?”
t|„Jmenuji se Lena. Jsem z Vídně.“|„Ich heiße Lena. Ich komme aus Wien.“|
t|„Jmenuji se Lily. Jsem z Londýna.“||“My name is Lily. I am from London.”
t|„Těší mě! To je moje sestra Ema.“|„Freut mich! Das ist meine Schwester Ema.“|“Nice to meet you! This is my sister Ema.”
t|Max a kočka nejsou kamarádi.|Max und die Katze sind keine Freunde.|Max and the cat are not friends.
t|Ale my jsme teď kamarádi!|Aber wir sind jetzt Freunde!|But we are friends now!
q|Odkud je Tom?|Z Prahy|Z Vídně|Z Londýna
q|Jak se jmenuje Tomův pes?|Max|Tom|Ema
q|Kdo spolu nekamarádí?|Max a kočka|Tom a Ema|Tom a nová kamarádka

@|p2|V kavárně|4
t|Je sobota a máma jde s Emou do kavárny.|Es ist Samstag und Mama geht mit Ema ins Café.|It is Saturday and Mum and Ema go to a café.
t|„Dobrý den! Co si dáte?“ ptá se číšník.|„Guten Tag! Was möchten Sie?“, fragt der Kellner.|“Hello! What would you like?” asks the waiter.
t|„Kávu s mlékem, prosím,“ říká máma.|„Einen Kaffee mit Milch, bitte“, sagt Mama.|“A coffee with milk, please,” says Mum.
t|„A ty?“|„Und du?“|“And you?”
t|„Mám hlad! Chtěla bych chléb se sýrem.“|„Ich habe Hunger! Ich möchte ein Brot mit Käse.“|“I am hungry! I would like bread with cheese.”
t|„A k pití?“|„Und zu trinken?“|“And to drink?”
t|„Džus, prosím. Jablečný.“|„Einen Saft, bitte. Apfelsaft.“|“Juice, please. Apple juice.”
t|Jídlo je moc dobré.|Das Essen ist sehr gut.|The food is very good.
t|„Účet, prosím!“|„Die Rechnung, bitte!“|“The bill, please!”
q|Kdy jdou máma a Ema do kavárny?|V sobotu|V pondělí|V neděli
q|Co si dá máma?|Kávu s mlékem|Čaj s mlékem|Džus
q|Co chce Ema k jídlu?|Chléb se sýrem|Polévku|Jablko

@|p3|Kde je Max?|5
t|Je večer a Tom hledá psa.|Es ist Abend und Tom sucht den Hund.|It is evening and Tom is looking for the dog.
t|„Maxi! Kde jsi?“|„Max! Wo bist du?“|“Max! Where are you?”
t|V kuchyni není.|In der Küche ist er nicht.|He is not in the kitchen.
t|Pod stolem taky ne.|Unter dem Tisch auch nicht.|He is not under the table either.
t|Tom jde do koupelny. Nic.|Tom geht ins Badezimmer. Nichts.|Tom goes into the bathroom. Nothing.
t|V ložnici je postel a vedle postele lampa.|Im Schlafzimmer gibt es ein Bett und neben dem Bett eine Lampe.|In the bedroom there is a bed and next to the bed there is a lamp.
t|Pod postelí je něco velkého a černého.|Unter dem Bett ist etwas Großes und Schwarzes.|There is something big and black under the bed.
t|Je to Max! A má Tomovu botu.|Das ist Max! Und er hat Toms Schuh.|It is Max! And he has Tom's shoe.
t|„Ach, Maxi!“ směje se Tom.|„Ach, Max!“, lacht Tom.|“Oh, Max!” laughs Tom.
q|Koho Tom hledá?|Psa Maxe|Kočku|Sestru Emu
q|Kde nakonec Max je?|Pod postelí|V kuchyni|Pod stolem
q|Co má Max?|Tomovu botu|Lampu|Knihu

@|p4|Výlet do města|7
t|V sobotu jede rodina vlakem do města.|Am Samstag fährt die Familie mit dem Zug in die Stadt.|On Saturday the family goes to town by train.
t|Vlak jede v devět.|Der Zug fährt um neun.|The train leaves at nine.
t|Na nádraží se táta ptá: „Promiňte, kde je muzeum?“|Am Bahnhof fragt Papa: „Entschuldigung, wo ist das Museum?“|At the station Dad asks: “Excuse me, where is the museum?”
t|„Jděte rovně a pak doprava. Není to daleko.“|„Gehen Sie geradeaus und dann rechts. Es ist nicht weit.“|“Go straight on and then turn right. It is not far.”
t|Jdou pěšky.|Sie gehen zu Fuß.|They go on foot.
t|Ale muzeum je zavřené!|Aber das Museum ist geschlossen!|But the museum is closed!
t|„Nevadí,“ říká máma. „Půjdeme do parku.“|„Kein Problem“, sagt Mama. „Wir gehen in den Park.“|“Never mind,” says Mum. “Let's go to the park.”
t|V parku jedí zmrzlinu a hrají fotbal.|Im Park essen sie Eis und spielen Fußball.|In the park they eat ice cream and play football.
t|Domů jedou autobusem.|Nach Hause fahren sie mit dem Bus.|They go home by bus.
q|Čím jede rodina do města?|Vlakem|Autem|Na kole
q|Proč nejdou do muzea?|Je zavřené|Je daleko|Je moc drahé
q|Čím jedou domů?|Autobusem|Vlakem|Pěšky

@|p5|Nákupy s babičkou|8
t|Ema potřebuje novou bundu.|Ema braucht eine neue Jacke.|Ema needs a new jacket.
t|Jde s babičkou do obchodu.|Sie geht mit Oma in ein Geschäft.|She goes to a shop with Grandma.
t|„Jakou barvu chceš?“ ptá se babička.|„Welche Farbe möchtest du?“, fragt Oma.|“What colour would you like?” asks Grandma.
t|„Žlutou! Nebo zelenou!“|„Gelb! Oder grün!“|“Yellow! Or green!”
t|Žlutá bunda je moc drahá.|Die gelbe Jacke ist zu teuer.|The yellow jacket is too expensive.
t|Zelená bunda je levná a krásná.|Die grüne Jacke ist billig und schön.|The green jacket is cheap and beautiful.
t|„Můžu si ji vyzkoušet?“|„Kann ich sie anprobieren?“|“Can I try it on?”
t|Bunda je trochu velká, ale Emě se líbí.|Die Jacke ist ein bisschen groß, aber Ema gefällt sie.|The jacket is a bit big, but Ema likes it.
t|Babička platí kartou.|Oma bezahlt mit Karte.|Grandma pays by card.
q|Co Ema potřebuje?|Novou bundu|Nové boty|Novou čepici
q|Proč nekoupí žlutou bundu?|Je moc drahá|Je moc malá|Nelíbí se jí
q|Jak babička platí?|Kartou|Hotově|Neplatí

@|p6|Zimní den|10
t|Je prosinec a venku sněží.|Es ist Dezember und draußen schneit es.|It is December and it is snowing outside.
t|Je velká zima.|Es ist sehr kalt.|It is very cold.
t|Ema a Tom mají čepice a teplé bundy.|Ema und Tom haben Mützen und warme Jacken.|Ema and Tom have hats and warm jackets.
t|Na zahradě staví sněhuláka.|Im Garten bauen sie einen Schneemann.|They are building a snowman in the garden.
t|Sněhulák má mrkev a černé oči.|Der Schneemann hat eine Karotte und schwarze Augen.|The snowman has a carrot and black eyes.
t|Max štěká a běhá ve sněhu.|Max bellt und rennt im Schnee.|Max is barking and running in the snow.
t|Pak jdou domů.|Dann gehen sie nach Hause.|Then they go home.
t|Máma dělá horký čaj.|Mama macht heißen Tee.|Mum is making hot tea.
t|„Zima je moje oblíbené roční období!“ říká Ema.|„Der Winter ist meine Lieblingsjahreszeit!“, sagt Ema.|“Winter is my favourite season!” says Ema.
q|Jaké je počasí?|Sněží|Prší|Svítí slunce
q|Co děti staví na zahradě?|Sněhuláka|Dům pro psa|Hrad z písku
q|Co dělá máma?|Horký čaj|Polévku|Sněhuláka

@|p7|Tom je nemocný|11
t|Tom se ráno necítí dobře.|Tom fühlt sich am Morgen nicht gut.|Tom does not feel well in the morning.
t|„Bolí mě hlava a břicho,“ říká.|„Ich habe Kopfschmerzen und Bauchschmerzen“, sagt er.|“I have a headache and a stomachache,” he says.
t|Máma říká: „Dnes do školy nepůjdeš.“|Mama sagt: „Heute gehst du nicht in die Schule.“|Mum says: “You are not going to school today.”
t|Jdou k lékařce.|Sie gehen zur Ärztin.|They go to the doctor.
t|„Otevři pusu, prosím,“ říká lékařka.|„Mach bitte den Mund auf“, sagt die Ärztin.|“Open your mouth, please,” says the doctor.
t|„Máš chřipku. Musíš tři dny zůstat v posteli a pít hodně vody.“|„Du hast Grippe. Du musst drei Tage im Bett bleiben und viel Wasser trinken.“|“You have the flu. You have to stay in bed for three days and drink lots of water.”
t|Doma Tom spí a čte knihy.|Zu Hause schläft Tom und liest Bücher.|At home Tom sleeps and reads books.
t|Ema mu nosí čaj.|Ema bringt ihm Tee.|Ema brings him tea.
t|Ve čtvrtek je mu už lépe.|Am Donnerstag geht es ihm schon besser.|On Thursday he is already feeling better.
q|Co Toma bolí?|Hlava a břicho|Zub|Noha
q|Kam jdou s mámou?|K lékařce|Do školy|Do obchodu
q|Co mu nosí Ema?|Čaj|Polévku|Džus

@|p8|Prázdniny u moře|12
t|Minulé léto jsme byli u moře.|Letzten Sommer waren wir am Meer.|Last summer we were at the seaside.
t|Jeli jsme tam autem.|Wir sind mit dem Auto dorthin gefahren.|We went there by car.
t|Hotel byl blízko pláže.|Das Hotel war nah am Strand.|The hotel was near the beach.
t|Každý den svítilo slunce.|Jeden Tag hat die Sonne geschienen.|The sun shone every day.
t|Tom plaval a Ema si hrála na pláži.|Tom ist geschwommen und Ema hat am Strand gespielt.|Tom swam and Ema played on the beach.
t|Táta četl knihy a máma fotila.|Papa hat Bücher gelesen und Mama hat fotografiert.|Dad read books and Mum took photos.
t|Jednou pršelo, tak jsme šli do muzea.|Einmal hat es geregnet, also sind wir ins Museum gegangen.|Once it rained, so we went to a museum.
t|Poslední den jsme jedli v restauraci rybu.|Am letzten Tag haben wir im Restaurant Fisch gegessen.|On the last day we ate fish in a restaurant.
t|Byla to skvělá dovolená!|Das war ein toller Urlaub!|It was a great holiday!
q|Čím rodina jela k moři?|Autem|Vlakem|Letadlem
q|Co dělal táta?|Četl knihy|Plaval|Fotil
q|Co dělali, když pršelo?|Šli do muzea|Zůstali v hotelu|Plavali

>|d1|Seznámení|1|Potkáváš v parku nového kamaráda.
n|Ahoj! Jak se jmenuješ?|Hallo! Wie heißt du?|Hi! What is your name?
r|Ahoj, jmenuji se Tom. A ty?|Hallo, ich heiße Tom. Und du?|Hi, my name is Tom. And you?
x|Gut, danke.|Fine, thanks.
x|Auf Wiedersehen!|Goodbye!
n|Jmenuji se Lena. Těší mě!|Ich heiße Lena. Freut mich!|My name is Lena. Nice to meet you!
r|Těší mě. Jak se máš?|Freut mich. Wie geht's?|Nice to meet you. How are you?
x|Ich heiße Lena.|My name is Lena.
x|Nein, danke.|No, thanks.
n|Mám se dobře, díky. Odkud jsi?|Mir geht's gut, danke. Woher kommst du?|I am fine, thanks. Where are you from?
r|Jsem z Česka.|Ich komme aus Tschechien.|I am from the Czech Republic.
x|Ich bin Tschechien.|I am the Czech Republic.
x|Ich heiße Prag.|My name is Prague.
n|Super! Tak ahoj, zítra!|Super! Tschüss, bis morgen!|Great! Bye, see you tomorrow!
r|Ahoj!|Tschüss!|Bye!
x|Guten Morgen!|Good morning!
x|Wie heißt du?|What is your name?

>|d2|V kavárně|4|Objednáváš si v kavárně.
n|Dobrý den! Co si dáte?|Guten Tag! Was möchten Sie?|Hello! What would you like?
r|Kávu, prosím.|Einen Kaffee, bitte.|A coffee, please.
x|Ich bin ein Kaffee.|I am a coffee.
x|Auf Wiedersehen!|Goodbye!
n|S mlékem?|Mit Milch?|With milk?
r|Ano, s mlékem, prosím.|Ja, mit Milch, bitte.|Yes, with milk, please.
x|Ja, ich bin Milch.|Yes, I am milk.
x|Nein, ich heiße Tom.|No, my name is Tom.
n|Dáte si i něco k jídlu?|Möchten Sie auch etwas essen?|Would you like something to eat too?
r|Ano, chléb se sýrem, prosím.|Ja, ein Brot mit Käse, bitte.|Yes, bread with cheese, please.
x|Ja, ich trinke Brot.|Yes, I drink bread.
x|Nein, ich habe einen Bruder.|No, I have a brother.
n|Tady to máte. Dobrou chuť!|Bitte schön. Guten Appetit!|Here you are. Enjoy your meal!
r|Děkuji! Účet, prosím.|Danke! Die Rechnung, bitte.|Thank you! The bill, please.
x|Guten Morgen, ich bin Kaffee.|Good morning, I am coffee.
x|Bitte, ich heiße Rechnung.|Please, my name is bill.

>|d3|Kde je nádraží?|7|Ptáš se na cestu na nádraží.
n|Můžu vám pomoct?|Kann ich Ihnen helfen?|Can I help you?
r|Ano, prosím. Kde je nádraží?|Ja, bitte. Wo ist der Bahnhof?|Yes, please. Where is the station?
x|Ja, ich bin der Bahnhof.|Yes, I am the station.
x|Nein, ich esse gern Äpfel.|No, I like apples.
n|Jděte rovně a pak doleva.|Gehen Sie geradeaus und dann links.|Go straight on and then turn left.
r|Je to daleko?|Ist es weit?|Is it far?
x|Ist es Montag links?|Is it Monday left?
x|Ich habe einen Bahnhof.|I have a station.
n|Ne, je to blízko. Pět minut pěšky.|Nein, es ist nah. Fünf Minuten zu Fuß.|No, it is close. Five minutes on foot.
r|Děkuji moc!|Danke schön!|Thank you very much!
x|Ich fahre mit dem Fuß.|I drive with the foot.
x|Bitte, ich bin weit.|Please, I am far.
n|Rádo se stalo! Šťastnou cestu!|Gern geschehen! Gute Reise!|You are welcome! Have a good trip!
r|Na shledanou!|Auf Wiedersehen!|Goodbye!
x|Gute Nacht, Bahnhof!|Good night, station!
x|Wo ist mein Hund?|Where is my dog?

>|d4|V obchodě s oblečením|8|Kupuješ si novou bundu.
n|Dobrý den! Hledáte něco?|Guten Tag! Suchen Sie etwas?|Hello! Are you looking for something?
r|Ano, hledám bundu.|Ja, ich suche eine Jacke.|Yes, I am looking for a jacket.
x|Ja, ich bin eine Jacke.|Yes, I am a jacket.
x|Nein, ich habe Hunger.|No, I am hungry.
n|Jakou barvu chcete?|Welche Farbe möchten Sie?|What colour would you like?
r|Modrou, prosím.|Blau, bitte.|Blue, please.
x|Zehn Euro, bitte.|Ten pounds, please.
x|Ich möchte Kaffee.|I would like coffee.
n|Tady je modrá bunda.|Hier ist eine blaue Jacke.|Here is a blue jacket.
r|Můžu si ji vyzkoušet?|Kann ich sie anprobieren?|Can I try it on?
x|Kann ich sie essen?|Can I eat it?
x|Ist sie mein Bruder?|Is it my brother?
n|Samozřejmě. Sedí vám?|Natürlich. Passt sie?|Of course. Does it fit?
r|Ano. Kolik stojí?|Ja. Wie viel kostet sie?|Yes. How much is it?
x|Ja. Wie alt ist sie?|Yes. How old is it?
x|Nein, es regnet.|No, it is raining.
n|Stojí padesát eur.|Sie kostet fünfzig Euro.|It costs fifty pounds.
r|Dobře, beru ji. Zaplatím kartou.|Gut, ich nehme sie. Ich zahle mit Karte.|OK, I will take it. I will pay by card.
x|Gut, ich trinke sie.|OK, I will drink it.
x|Ich bin fünfzig Jahre alt.|I am fifty years old.

>|d5|U lékaře|11|Nejsi ve své kůži a jdeš k lékařce.
n|Dobrý den. Co vás trápí?|Guten Tag. Was fehlt Ihnen?|Hello. What is the matter?
r|Bolí mě hlava.|Ich habe Kopfschmerzen.|I have a headache.
x|Ich habe einen Kopf.|I have a head.
x|Ich bin Kopf.|I am head.
n|Jak dlouho?|Seit wann?|How long have you had it?
r|Od včerejška.|Seit gestern.|Since yesterday.
x|Morgen um acht.|Tomorrow at eight.
x|Ich bin gestern.|I am yesterday.
n|Máte horečku?|Haben Sie Fieber?|Do you have a temperature?
r|Ne, ale jsem moc unavený.|Nein, aber ich bin sehr müde.|No, but I am very tired.
x|Nein, ich habe einen Hund.|No, I have a dog.
x|Ja, ich bin Fieber.|Yes, I am a temperature.
n|Musíte pít hodně vody a odpočívat.|Sie müssen viel Wasser trinken und sich ausruhen.|You have to drink a lot of water and rest.
r|Děkuji, paní doktorko.|Danke, Frau Doktor.|Thank you, doctor.
x|Ja, ich trinke den Arzt.|Yes, I drink the doctor.
x|Guten Appetit!|Enjoy your meal!

>|d6|V hotelu|12|Přijíždíš do hotelu a ubytováváš se.
n|Dobrý večer! Máte rezervaci?|Guten Abend! Haben Sie eine Reservierung?|Good evening! Do you have a reservation?
r|Ano, zarezervoval jsem pokoj.|Ja, ich habe ein Zimmer reserviert.|Yes, I booked a room.
x|Ja, ich bin ein Zimmer.|Yes, I am a room.
x|Nein, ich habe Durst.|No, I am thirsty.
n|Jak se jmenujete, prosím?|Wie ist Ihr Name, bitte?|What is your name, please?
r|Novák. Tady je můj pas.|Novák. Hier ist mein Pass.|Novák. Here is my passport.
x|Ich bin sehr müde Pass.|I am very tired passport.
x|Ich komme mit dem Zug.|I am coming by train.
n|Děkuji. Váš pokoj má číslo dvanáct.|Danke. Ihr Zimmer ist Nummer zwölf.|Thank you. Your room is number twelve.
r|Kdy je snídaně?|Wann ist das Frühstück?|When is breakfast?
x|Wo ist mein Urlaub?|Where is my holiday?
x|Wie alt ist das Zimmer?|How old is the room?
n|Od sedmi do deseti.|Von sieben bis zehn Uhr.|From seven to ten.
r|Super, děkuji! Dobrou noc!|Super, danke! Gute Nacht!|Great, thanks! Good night!
x|Gute Nacht, Frühstück!|Good night, breakfast!
x|Ich habe gestern gegessen.|I ate yesterday.

%|de|Členy a pády
.|Každé podstatné jméno má rod. Člen se mění podle pádu – nejčastěji uvidíte 1. pád (kdo, co), 4. pád (koho, co – po slovesech jako haben, möchten, essen) a 3. pád (komu, čemu – po předložkách mit, in, auf, zu).
-|rod|1. pád|4. pád|3. pád
-|mužský|der / ein|den / einen|dem / einem
-|ženský|die / eine|die / eine|der / einer
-|střední|das / ein|das / ein|dem / einem
-|množné číslo|die / –|die / –|den / –
.|Zápor podstatného jména: kein, keine, keinen (Ich habe keinen Hund).

%|de|Osobní zájmena a sein, haben
-|česky|německy|sein (být)|haben (mít)
-|já|ich|bin|habe
-|ty|du|bist|hast
-|on / ona / ono|er / sie / es|ist|hat
-|my|wir|sind|haben
-|vy (více lidí)|ihr|seid|habt
-|oni / Vy (vykání)|sie / Sie|sind|haben

%|de|Přítomný čas a slovosled
-|osoba|lernen (učit se)|arbeiten (pracovat)|fahren (jet)
-|ich|lerne|arbeite|fahre
-|du|lernst|arbeitest|fährst
-|er / sie / es|lernt|arbeitet|fährt
-|wir / sie / Sie|lernen|arbeiten|fahren
.|Sloveso stojí ve větě vždy na 2. místě: Heute lerne ich Deutsch. V otázce bez tázacího slova jde na začátek: Lernst du Deutsch?
.|Druhé sloveso (po können, müssen, möchten) a příčestí minulé jdou na konec věty: Ich kann gut schwimmen. Ich habe Fußball gespielt.

%|de|Minulý čas (Perfekt)
.|haben nebo sein + příčestí (Partizip II). Se sein se pojí slovesa pohybu a změny: gehen, fahren, kommen, schwimmen.
-|infinitiv|příčestí|pomocné sloveso
-|spielen (hrát)|gespielt|haben
-|machen (dělat)|gemacht|haben
-|lernen (učit se)|gelernt|haben
-|essen (jíst)|gegessen|haben
-|sehen (vidět)|gesehen|haben
-|lesen (číst)|gelesen|haben
-|gehen (jít)|gegangen|sein
-|fahren (jet)|gefahren|sein
-|schwimmen (plavat)|geschwommen|sein
.|Byl(a) jsem = ich war, měl(a) jsem = ich hatte (tyto dva tvary se v mluvené řeči používají místo Perfektu).

%|de|Čísla nad dvanáct
-|číslo|německy
-|13–19|dreizehn, vierzehn, fünfzehn, sechzehn, siebzehn, achtzehn, neunzehn
-|20, 30, 40, 50|zwanzig, dreißig, vierzig, fünfzig
-|60, 70, 80, 90|sechzig, siebzig, achtzig, neunzig
-|21, 35|einundzwanzig, fünfunddreißig (jednotky se říkají první, jako „jedenadvacet“)
-|100, 1000|hundert, tausend

%|en|Členy a, an, the
.|A se píše před souhláskou (a dog, a banana), an před samohláskou ve výslovnosti (an apple, an hour). The je určitý člen – to konkrétní, o čem už víme: the dog in our garden.
.|Bez členu: obecné množné číslo a nepočitatelné věci (I like apples. Water is good.), jména měst a zemí (London), ale the Czech Republic, the UK.

%|en|Zájmena a sloveso to be
-|česky|osobní|přivlastňovací|to be|to have
-|já|I|my|am|have
-|ty / vy|you|your|are|have
-|on|he|his|is|has
-|ona|she|her|is|has
-|ono|it|its|is|has
-|my|we|our|are|have
-|oni|they|their|are|have

%|en|Přítomný čas prostý a průběhový
.|Prostý (to, co děláme obvykle): I work in an office. She plays football. Ve 3. osobě (he, she, it) přidáváme -s.
.|Průběhový (to, co se děje teď): I am reading a book. It is raining. Tvoří se pomocí am/is/are + -ing.
-||kladná věta|zápor|otázka
-|prostý|I work.|I do not (don't) work.|Do you work?
-|prostý, 3. os.|She works.|She does not (doesn't) work.|Does she work?
-|průběhový|I am working.|I am not working.|Are you working?

%|en|Minulý čas a nepravidelná slovesa
.|Pravidelná slovesa mají -ed: play → played, visit → visited, work → worked. Otázka a zápor s did: Did you play? I did not (didn't) play.
-|infinitiv|minulý čas|česky
-|be|was / were|být
-|have|had|mít
-|go|went|jít, jet
-|see|saw|vidět
-|eat|ate|jíst
-|drink|drank|pít
-|do|did|dělat
-|make|made|vyrábět, dělat
-|take|took|vzít
-|buy|bought|koupit
-|swim|swam|plavat
-|read|read|číst
-|write|wrote|psát
-|come|came|přijít

%|en|Čísla nad dvanáct
-|číslo|anglicky
-|13–19|thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen
-|20, 30, 40, 50|twenty, thirty, forty, fifty
-|60, 70, 80, 90|sixty, seventy, eighty, ninety
-|21, 35|twenty-one, thirty-five
-|100, 1000|a hundred, a thousand
`;
