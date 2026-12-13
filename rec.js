/* Rodinný expres – Receptář: jídla, snídaně, smoothie, dezerty a stacky (kombinace vitamínů a doplňků).
   Sdílené recepty jsou v rodinných datech (S.custom, t: 'rc', for: 'all') – vidí je každý s právem Receptář.
   Skryté recepty („jen pro mě“) jsou v soukromém úložišti účtu (Priv, druh 'recepty') – nevidí je nikdo jiný.
   Sbírka (sb-…) je součást aplikace: dá se uložit do receptáře a upravit. Stack jde jedním klepnutím přidat do rozvrhu léků.
   Suroviny jdou na nákupní seznam (přepočtené na zvolený počet porcí) – jen ty, které doma chybí.
   Monsieur Cuisine: recept může mít kroky pro hrnec (čas, teplota, stupeň, REVERSE, program) a jde přenést do aplikace MC.
   Co uvaříme: přání členů („kdo by si co dal“, palce), návrhy podle přání, oblíbených a spíže „Doma máme“ (S.custom 'pantry'),
   zápis „uvařeno“ (S.custom 'rck'), ať se jídla neopakují. Koupené věci z Nákupu se do spíže přidají samy. */
'use strict';
const Rec = (() => {
  const CATS = [['jidlo', 'Jídla', '🍲'], ['snidane', 'Snídaně', '🥣'], ['smoothie', 'Smoothie', '🥤'], ['dezert', 'Dezerty', '🍪'], ['stack', 'Stacky', '💊'], ['napoj', 'Nápoje', '🍵'], ['jine', 'Ostatní', '📝']];
  const CN = Object.fromEntries(CATS.map(c => [c[0], c]));
  const EMO = ['🍲', '🥣', '🥤', '🍝', '🥗', '🍗', '🐟', '🥘', '🍕', '🥞', '🍪', '🎂', '🍰', '🍵', '💊', '🌿', '🎄', '🐣', '🎃', '❤️', '🔥'];
  const TEMA = { vanoce: 'Vánoce', velikonoce: 'Velikonoce', halloween: 'Halloween', valentyn: 'Valentýn', carodejnice: 'Čarodějnice', dendeti: 'Den dětí', masopust: 'Masopust', martin: 'Svatý Martin', matky: 'Den matek' };
  const STACK_NOTE = 'Příklad pro dospělé. Množství vždy podle obalu; dětem, těhotným a při lécích jen po poradě s lékařem.';
  /* ---------- Monsieur Cuisine: krok = text + nastavení hrnce (s = sekundy, t = °C, v = stupeň, r = REVERSE, p = program) ---------- */
  const MCP = { KNEAD: 'hnětení', STEAMER: 'vaření v páře', TURBO: 'turbo', ROAST: 'opékání' };
  const M = (x, s, t, v, r, p) => ({ x: x || '', s: s || 0, t: t || 0, v: v ? String(v) : '', r: r ? 1 : 0, p: p || '' });
  const fmtSec = s => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`);
  const mcSet = m => [m.p, m.r ? 'REVERSE' : '', m.s ? fmtSec(m.s) : '', m.t ? `${m.t} °C` : '', m.v ? `stupeň ${m.v}` : ''].filter(Boolean).join(' / ');
  const mcLine = m => [m.x, m.p, m.r ? 'REVERSE' : '', m.s ? fmtSec(m.s) : '', m.t ? `${m.t} °C` : '', m.v ? `stupeň ${m.v}` : ''].filter(Boolean).join(' | ');
  const mcChips = m => [m.p ? `<i class="mcp">${esc(m.p)}${MCP[m.p] ? ' · ' + esc(MCP[m.p]) : ''}</i>` : '', m.r ? '<i>↺ REVERSE</i>' : '', m.s ? `<i>⏱ ${esc(fmtSec(m.s))}</i>` : '', m.t ? `<i>🌡 ${m.t} °C</i>` : '', m.v ? `<i>⚙ stupeň ${esc(m.v)}</i>` : ''].join('');
  const mcSay = m => [m.p ? (MCP[m.p] || m.p) : '', m.r ? 'zpětný chod' : '', m.s ? (m.s < 60 ? `${m.s} vteřin` : `${Math.round(m.s / 60)} minut`) : '', m.t ? `${m.t} stupňů` : '', m.v ? `rychlost ${m.v.replace('–', ' až ')}` : ''].filter(Boolean).join(', ');
  /* řádek z úprav receptu: „Cibuli nasekej | 5 s | stupeň 5“, „Uvař | REVERSE | 20 min | 100 °C | stupeň 1“, „Vypracuj | KNEAD | 3 min“ */
  function parseMC(line) {
    const parts = String(line || '').split('|').map(z => z.trim()).filter(Boolean);
    if (!parts.length) return null;
    const m = M(parts[0].slice(0, 300));
    for (const q0 of parts.slice(1)) {
      const q = norm(q0); let a;
      if ((a = q.match(/^(\d+)\s*(s|sek|sekund|sekundy|vterin|vteriny|vterina)\b/))) m.s += +a[1];
      else if ((a = q.match(/^(\d+)\s*(min|minut|minuty|minuta)\b(?:\s*(\d+)\s*s)?/))) m.s += +a[1] * 60 + (+a[3] || 0);
      else if ((a = q.match(/^(\d+)\s*°?\s*c\b/))) m.t = Math.min(130, +a[1]);
      else if ((a = q.match(/(?:stupen|stupni|rychlost)\s*([\d–\- ]+)/))) m.v = a[1].trim().replace(/\s*-\s*|\s+/g, '–');
      else if (/reverse|zpetny|levy chod/.test(q)) m.r = 1;
      else if (/knead|hneteni/.test(q)) m.p = 'KNEAD';
      else if (/steamer|pare|para/.test(q)) m.p = 'STEAMER';
      else if (/turbo/.test(q)) m.p = 'TURBO';
      else if (/roast|opekani/.test(q)) m.p = 'ROAST';
    }
    m.s = Math.min(m.s, 99 * 60);
    return m;
  }
  /* ---------- sbírka (napsaná pro aplikaci) ---------- */
  const SB = [
    { id: 'sb-kase', cat: 'snidane', emo: '🥣', title: 'Ovesná kaše s jablkem a skořicí', serv: 2, time: 10, tags: ['rychlé', 'vegetariánské'], ing: ['80 g ovesných vloček', '400 ml mléka', '1 jablko', '1 lžička skořice', '1 lžíce medu', 'špetka soli'], steps: ['Vločky zalij mlékem, osol a za stálého míchání přiveď k varu.', 'Vař na mírném ohni 3–5 minut, až kaše zhoustne.', 'Jablko nastrouhej, vmíchej do kaše a posyp skořicí.', 'Osladit medem až na talíři.'] },
    { id: 'sb-vejce', cat: 'snidane', emo: '🍳', title: 'Míchaná vajíčka se zeleninou', serv: 2, time: 10, tags: ['rychlé', 'bílkoviny'], ing: ['4 vejce', '1 paprika', '2 jarní cibulky', '1 lžíce másla', 'sůl', 'pepř', '2 krajíce chleba'], steps: ['Papriku nakrájej na kostičky, cibulku na kolečka.', 'Na másle 2 minuty opékej papriku a cibulku.', 'Vejce rozšlehej se solí a pepřem, vlij na pánev a pomalu míchej, dokud se nesrazí.', 'Podávej hned s chlebem.'] },
    { id: 'sb-livance', cat: 'snidane', emo: '🥞', title: 'Lívance s tvarohem a medem', serv: 4, time: 25, tags: ['víkend', 'vegetariánské'], ing: ['250 g polohrubé mouky', '300 ml mléka', '1 vejce', '1 lžička kypřicího prášku', '2 lžíce cukru', 'špetka soli', 'olej na pánev', '250 g tvarohu', '2 lžíce medu'], steps: ['Mouku smíchej s kypřicím práškem, cukrem a solí.', 'Přidej mléko a vejce a vyšlehej hladké husté těsto.', 'Na rozpálené pánvi s trochou oleje peč malé lívance z obou stran dozlatova.', 'Tvaroh rozmíchej s medem a podávej k lívancům.'] },
    { id: 'sb-rizoto', cat: 'jidlo', emo: '🍚', title: 'Kuřecí rizoto se zeleninou', serv: 4, time: 40, tags: ['oběd', 'pro děti'], ing: ['300 g kulatozrnné rýže', '400 g kuřecích prsou', '1 cibule', '1 mrkev', '150 g hrášku', '1 l kuřecího vývaru', '2 lžíce oleje', '40 g parmazánu', 'sůl', 'pepř'], steps: ['Maso nakrájej na kostky, cibuli a mrkev nadrobno.', 'Na oleji osmahni cibuli, přidej maso a opékej, až zbělá.', 'Přisyp rýži a mrkev, chvíli opékej a podlij naběračkou horkého vývaru.', 'Za občasného míchání podlévej vývarem asi 20 minut, až je rýže měkká a krémová.', 'Nakonec přidej hrášek, parmazán, osol a opepři.'] },
    { id: 'sb-cocka', cat: 'jidlo', emo: '🍝', title: 'Těstoviny s rajčatovou omáčkou a červenou čočkou', serv: 4, time: 30, tags: ['oběd', 'vegetariánské', 'bílkoviny'], ing: ['400 g těstovin', '150 g červené čočky', '1 cibule', '2 stroužky česneku', '500 g drcených rajčat', '1 lžíce oleje', '1 lžička oregana', 'sůl', 'parmazán na posypání'], steps: ['Na oleji osmahni nadrobno nakrájenou cibuli a česnek.', 'Přidej propláchnutou čočku, rajčata, 300 ml vody a oregano.', 'Vař 15–20 minut, až je čočka rozvařená, a osol.', 'Mezitím uvař těstoviny, smíchej s omáčkou a posyp parmazánem.'] },
    { id: 'sb-losos', cat: 'jidlo', emo: '🐟', title: 'Pečený losos s brambory a brokolicí', serv: 4, time: 35, tags: ['večeře', 'omega-3'], ing: ['500 g filetu z lososa', '800 g brambor', '1 brokolice', '2 lžíce olivového oleje', '1 citron', 'sůl', 'pepř', 'kopr'], steps: ['Troubu předehřej na 200 °C. Brambory nakrájej na měsíčky, promíchej s polovinou oleje a solí a peč 15 minut.', 'Přidej růžičky brokolice a lososa, pokapej zbytkem oleje, osol a opepři.', 'Peč dalších 12–15 minut, až je losos uvnitř neprůhledný.', 'Pokapej citronem a posyp koprem.'], note: 'Losos patří mezi ryby bohaté na omega-3 a vitamín D.' },
    { id: 'sb-polevka', cat: 'jidlo', emo: '🥕', title: 'Zeleninová polévka', serv: 4, time: 35, tags: ['polévka', 'vegetariánské'], ing: ['2 mrkve', '1 petržel', '1/4 celeru', '1 pórek', '3 brambory', '1,5 l vývaru nebo vody', '1 lžíce másla', 'sůl', 'pepř', 'petrželová nať'], steps: ['Zeleninu a brambory nakrájej na kostičky, pórek na kolečka.', 'Na másle chvíli osmahni zeleninu, zalij vývarem a přiveď k varu.', 'Vař asi 20 minut doměkka, osol a opepři.', 'Podávej s nasekanou natí.'] },
    { id: 'sb-gulas', cat: 'jidlo', emo: '🥘', title: 'Hovězí guláš', serv: 6, time: 150, tags: ['česká klasika', 'víkend'], ing: ['1 kg hovězí kližky', '600 g cibule', '2 lžíce sladké papriky', '1 lžička kmínu', '2 lžíce rajčatového protlaku', '3 stroužky česneku', '1 lžička majoránky', '3 lžíce oleje nebo sádla', 'sůl', '1 lžíce hladké mouky'], steps: ['Cibuli nakrájej nadrobno a na tuku ji pomalu opékej do tmavě zlaté barvy (aspoň 15 minut).', 'Přidej maso nakrájené na kostky a opékej ze všech stran.', 'Odstav, vmíchej papriku, kmín a protlak, zalij vodou tak, aby bylo maso skoro ponořené, a osol.', 'Duš pod pokličkou 2 hodiny doměkka, podle potřeby podlévej.', 'Nakonec přidej prolisovaný česnek a majoránku, omáčku zahusti moukou rozmíchanou ve vodě a povař 5 minut.'] },
    { id: 'sb-wrap', cat: 'jidlo', emo: '🌯', title: 'Kuřecí wrap s jogurtovým dipem', serv: 4, time: 20, tags: ['rychlé', 'večeře'], ing: ['4 tortilly', '400 g kuřecích prsou', '1 hlávkový salát', '2 rajčata', '1 okurka', '200 g bílého jogurtu', '1 stroužek česneku', '1 lžíce oleje', 'sůl', 'pepř', 'sladká paprika'], steps: ['Maso nakrájej na nudličky, okořeň solí, pepřem a paprikou a na oleji opékej 6–8 minut.', 'Jogurt smíchej s prolisovaným česnekem a špetkou soli.', 'Na nahřáté tortilly dej salát, nakrájenou zeleninu, maso a dip.', 'Zaroluj a rozkroj napůl.'] },
    { id: 'sb-sm-banan', cat: 'smoothie', emo: '🍌', title: 'Banánové smoothie s vločkami', serv: 2, time: 5, tags: ['snídaně', 'rychlé'], ing: ['2 banány', '300 ml mléka nebo kefíru', '3 lžíce ovesných vloček', '1 lžička medu', 'špetka skořice'], steps: ['Všechno dej do mixéru.', 'Mixuj do hladka a hned podávej.'] },
    { id: 'sb-sm-zelene', cat: 'smoothie', emo: '🥬', title: 'Zelené smoothie', serv: 2, time: 5, tags: ['vitamíny'], ing: ['2 hrsti baby špenátu', '1 banán', '1 jablko', '1/2 citronu', '250 ml vody', 'pár kostek ledu'], steps: ['Jablko nakrájej, z citronu vymačkej šťávu.', 'Všechno rozmixuj do hladka.'] },
    { id: 'sb-sm-lesni', cat: 'smoothie', emo: '🫐', title: 'Lesní ovoce s tvarohem', serv: 2, time: 5, tags: ['bílkoviny', 'po sportu'], ing: ['200 g mraženého lesního ovoce', '125 g tvarohu', '200 ml mléka', '1 lžíce medu'], steps: ['Ovoce nech chvilku povolit.', 'Rozmixuj s tvarohem, mlékem a medem.'] },
    { id: 'sb-sm-mango', cat: 'smoothie', emo: '🥭', title: 'Mango, mrkev a pomeranč', serv: 2, time: 5, tags: ['vitamín C'], ing: ['1 mango', '1 mrkev', '2 pomeranče', '1 kousek zázvoru', '100 ml vody'], steps: ['Mango oloupej a nakrájej, mrkev nastrouhej, z pomerančů vymačkej šťávu.', 'Přidej zázvor a vodu a rozmixuj.'] },
    { id: 'sb-rohlicky', cat: 'dezert', emo: '🌙', title: 'Vanilkové rohlíčky', serv: 50, unit: 'kousků', time: 90, tags: ['cukroví', 'vánoce'], tema: 'vanoce', ing: ['280 g hladké mouky', '210 g másla', '100 g mletých vlašských ořechů nebo mandlí', '70 g moučkového cukru', '2 sáčky vanilkového cukru', '100 g moučkového cukru na obalení'], steps: ['Mouku, studené máslo na kousky, ořechy a 70 g cukru rychle zpracuj v hladké těsto.', 'Zabal do fólie a nech hodinu odpočinout v lednici.', 'Tvaruj malé rohlíčky a klaď je na plech s pečicím papírem.', 'Peč při 170 °C asi 10–12 minut, jen do světle zlatova.', 'Ještě teplé obal v moučkovém cukru smíchaném s vanilkovým.'] },
    { id: 'sb-mazanec', cat: 'dezert', emo: '🐣', title: 'Velikonoční mazanec', serv: 1, unit: 'kus', time: 180, tags: ['pečení', 'velikonoce'], tema: 'velikonoce', ing: ['500 g polohrubé mouky', '250 ml mléka', '80 g cukru', '100 g másla', '2 žloutky', '42 g droždí', '1 lžička soli', '50 g rozinek', '30 g mandlí', 'kůra z 1 citronu', '1 vejce na potření'], steps: ['Droždí rozmíchej ve vlažném mléku s lžičkou cukru a nech vzejít kvásek.', 'Smíchej mouku, cukr, sůl, kůru, žloutky, rozpuštěné máslo a kvásek a vypracuj hladké těsto.', 'Zapracuj rozinky a nech hodinu kynout na teple.', 'Vytvaruj bochník, nech 30 minut dokynout, potři vejcem, nařízni kříž a posyp mandlemi.', 'Peč při 170 °C asi 40 minut dozlatova.'] },
    { id: 'sb-dyne', cat: 'jidlo', emo: '🎃', title: 'Dýňová polévka', serv: 4, time: 40, tags: ['polévka', 'podzim', 'halloween'], tema: 'halloween', ing: ['1 dýně Hokkaido (asi 1 kg)', '1 cibule', '2 brambory', '1 l zeleninového vývaru', '100 ml smetany', '1 lžíce oleje', 'kousek zázvoru', 'sůl', 'pepř', 'dýňová semínka'], steps: ['Dýni zbav semínek a nakrájej i se slupkou, cibuli a brambory také.', 'Na oleji osmahni cibuli, přidej dýni, brambory a zázvor a zalij vývarem.', 'Vař 20 minut doměkka a rozmixuj.', 'Vmíchej smetanu, osol, opepři a posyp opraženými semínky.'] },
    { id: 'sb-srdicka', cat: 'dezert', emo: '❤️', title: 'Linecká srdíčka', serv: 30, unit: 'kousků', time: 75, tags: ['pečení', 'valentýn'], tema: 'valentyn', ing: ['300 g hladké mouky', '200 g másla', '100 g moučkového cukru', '2 žloutky', 'kůra z 1 citronu', 'rybízová marmeláda'], steps: ['Zpracuj mouku, studené máslo, cukr, žloutky a kůru v těsto a nech 30 minut odpočinout v lednici.', 'Vyválej asi na 3 mm a vykrajuj srdíčka, u poloviny vykroj uprostřed okénko.', 'Peč při 170 °C asi 8–10 minut do světle zlatova.', 'Celá srdíčka potři marmeládou a přiklop srdíčky s okénkem.'] },
    { id: 'sb-spekacky', cat: 'jidlo', emo: '🔥', title: 'Špekáčky na ohni', serv: 4, time: 30, tags: ['venku', 'čarodějnice'], tema: 'carodejnice', ing: ['8 špekáčků', '2 cibule', 'hořčice', 'kečup', '1 bochník chleba'], steps: ['Špekáčky nařízni do kříže na obou koncích.', 'Napíchni je na pruty a opékej nad žhavým ohništěm, ne v plamenech.', 'Podávej s chlebem, hořčicí a cibulí. Na děti při ohni dohlížej dospělý.'] },
    { id: 'sb-spizy', cat: 'dezert', emo: '🍓', title: 'Ovocné špízy s jogurtem', serv: 4, time: 15, tags: ['pro děti', 'den dětí'], tema: 'dendeti', ing: ['250 g jahod', '2 banány', '1 hrozen bílého vína', '1 kiwi', '200 g bílého jogurtu', '1 lžíce medu'], steps: ['Ovoce omyj a nakrájej na kousky.', 'Navlékej na špejle – ať si děti poskládají vlastní barvy.', 'Jogurt smíchej s medem a podávej jako dip.'] },
    { id: 'sb-koblihy', cat: 'dezert', emo: '🍩', title: 'Masopustní koblihy', serv: 16, unit: 'kousků', time: 120, tags: ['pečení', 'masopust'], tema: 'masopust', ing: ['500 g polohrubé mouky', '250 ml mléka', '50 g cukru', '60 g másla', '2 žloutky', '42 g droždí', 'špetka soli', 'olej na smažení', 'meruňková marmeláda', 'moučkový cukr'], steps: ['Z droždí, vlažného mléka a lžičky cukru připrav kvásek.', 'Vypracuj těsto z mouky, cukru, soli, žloutků, rozpuštěného másla a kvásku a nech hodinu kynout.', 'Vyválej na 1,5 cm, vykrajuj kolečka a nech je 20 minut dokynout.', 'Smaž v oleji (asi 170 °C) z obou stran dozlatova – opatrně, horký olej je jen pro dospělé.', 'Plň marmeládou a pocukruj.'] },
    { id: 'sb-st-zima', cat: 'stack', emo: '☀️', title: 'Zimní základ', tags: ['zima'], stack: [{ cat: 'vitD', name: 'Vitamín D', dose: '1 tableta (25 µg / 1 000 IU)', tm: '12:00', w: 'tuk', amt: [{ n: 'd', v: 25, u: 'µg' }] }, { cat: 'omega3', name: 'Omega-3', dose: '1 kapsle', tm: '12:00', w: 'jidlo' }], note: 'Horní bezpečný limit vitamínu D pro dospělé je 100 µg (4 000 IU) denně ze všech zdrojů.' },
    { id: 'sb-st-vecer', cat: 'stack', emo: '🌙', title: 'Večerní hořčík', tags: ['spánek', 'sport'], stack: [{ cat: 'mg', name: 'Hořčík', dose: '1 tableta (200 mg)', tm: '18:30', w: 'jidlo', amt: [{ n: 'mg', v: 200, u: 'mg' }] }], note: 'Z doplňků nejvýš 250 mg hořčíku denně – víc může projímat.' },
    { id: 'sb-st-imunita', cat: 'stack', emo: '🍊', title: 'Zimní imunita', tags: ['zima'], stack: [{ cat: 'vitC', name: 'Vitamín C', dose: '1 tableta (200 mg)', tm: '07:30', w: 'kdykoli', amt: [{ n: 'c', v: 200, u: 'mg' }] }, { cat: 'zn', name: 'Zinek', dose: '1 tableta (10 mg)', tm: '12:00', w: 'jidlo', amt: [{ n: 'zn', v: 10, u: 'mg' }] }, { cat: 'vitD', name: 'Vitamín D', dose: '1 tableta (25 µg)', tm: '12:00', w: 'tuk', amt: [{ n: 'd', v: 25, u: 'µg' }] }], note: 'Horní limit zinku pro dospělé je 25 mg denně. Zinek neber naráz s vyšší dávkou železa.' },
    { id: 'sb-st-zelezo', cat: 'stack', emo: '🩸', title: 'Železo s vitamínem C', tags: ['podle lékaře'], stack: [{ cat: 'fe', name: 'Železo', dose: 'podle lékaře', tm: '07:00', w: 'nalacno' }, { cat: 'vitC', name: 'Vitamín C', dose: '1 tableta (80 mg) nebo sklenice džusu', tm: '07:00', w: 'kdykoli', amt: [{ n: 'c', v: 80, u: 'mg' }] }], note: 'Jen když lékař doporučil železo. Kávu, čaj, mléko a vápník ber s odstupem.' },
    { id: 'sb-st-sport', cat: 'stack', emo: '🏃', title: 'Sportovní', tags: ['sport'], stack: [{ cat: 'kreatin', name: 'Kreatin', dose: '3 g se sklenicí vody', tm: '07:30', w: 'kdykoli' }, { cat: 'omega3', name: 'Omega-3', dose: '1 kapsle', tm: '12:00', w: 'jidlo' }, { cat: 'mg', name: 'Hořčík', dose: '1 tableta (200 mg)', tm: '18:30', w: 'jidlo', amt: [{ n: 'mg', v: 200, u: 'mg' }] }] }
  ].map(r => Object.assign({ sb: true, serv: 0, time: 0, tags: [], ing: [], steps: [], note: '' }, r));
  /* ---------- recepty pro Monsieur Cuisine (napsané pro aplikaci; nastavení jako v kuchařce MC: REVERSE / čas / teplota / stupeň) ---------- */
  const MCR = [
    { id: 'sb-mc-dyne', cat: 'jidlo', emo: '🎃', title: 'Krémová dýňová polévka', serv: 4, time: 35, tags: ['polévka', 'vegetariánské', 'Monsieur Cuisine'],
      ing: ['1 cibule', '1 stroužek česneku', '1 kousek zázvoru', '1 lžíce oleje', '800 g dýně Hokkaido', '2 brambory', '800 ml zeleninového vývaru', '100 ml smetany na vaření', 'sůl', 'pepř'],
      mc: [M('Cibuli, česnek a zázvor nakrájej na čtvrtky a nasekej.', 5, 0, '5'), M('Seškrábni ze stěn, přidej olej a osmahni.', 180, 120, '1'), M('Přidej dýni a brambory na kostky (dýni i se slupkou) a zalij vývarem.', 1200, 100, '1'), M('Rozmixuj do hladka – rychlost zvyšuj postupně, odměrka nasazená.', 60, 0, '5–10'), M('Vmíchej smetanu, osol, opepři a prohřej.', 120, 90, '2')] },
    { id: 'sb-mc-rizoto', cat: 'jidlo', emo: '🍄', title: 'Houbové rizoto', serv: 4, time: 35, tags: ['oběd', 'vegetariánské', 'Monsieur Cuisine'],
      ing: ['40 g parmazánu', '1 cibule', '30 g másla', '250 g žampionů', '300 g rýže arborio', '100 ml bílého vína nebo vývaru', '800 ml zeleninového vývaru', 'sůl', 'pepř'],
      mc: [M('Parmazán nastrouhej, přesyp do misky a odlož.', 10, 0, '10'), M('Cibuli nasekej.', 4, 0, '5'), M('Přidej máslo a nakrájené žampiony a osmahni.', 240, 120, '1', 1), M('Přisyp rýži a orestuj.', 120, 120, '1', 1), M('Zalij vínem a vývarem. Místo odměrky nasaď nástavec na vaření, ať nestříká.', 1020, 100, '1', 1), M('Vmíchej parmazán, osol, opepři a nech 2 minuty odpočinout.', 20, 0, '1', 1)] },
    { id: 'sb-mc-kase', cat: 'jidlo', emo: '🥔', title: 'Bramborová kaše', serv: 4, time: 30, tags: ['příloha', 'pro děti', 'Monsieur Cuisine'],
      ing: ['1 kg moučných brambor', '600 ml vody', '1 lžička soli', '150 ml mléka', '40 g másla', 'špetka muškátového oříšku'],
      mc: [M('Nasaď nástavec na míchání. Brambory oloupej, nakrájej na kostky a dej do nádoby s vodou a solí.', 1320, 100, '1'), M('Vodu slij, brambory nech v nádobě. Přidej mléko, máslo a muškát a ušlehej – nástavec na míchání nech nasazený.', 30, 0, '3')] },
    { id: 'sb-mc-besamel', cat: 'jidlo', emo: '🥛', title: 'Bešamel', serv: 4, time: 10, tags: ['omáčka', 'základ', 'Monsieur Cuisine'],
      ing: ['500 ml mléka', '40 g másla', '40 g hladké mouky', 'špetka soli', 'špetka muškátového oříšku'],
      mc: [M('Všechno dej do nádoby a uvař.', 420, 90, '3')], note: 'Na lasagne, zapékané těstoviny nebo k zelenině.' },
    { id: 'sb-mc-rajcata', cat: 'jidlo', emo: '🍅', title: 'Rajčatová omáčka na těstoviny', serv: 4, time: 30, tags: ['oběd', 'vegetariánské', 'Monsieur Cuisine'],
      ing: ['1 cibule', '2 stroužky česneku', '2 lžíce olivového oleje', '800 g drcených rajčat', '1 lžička cukru', '1 lžička oregana', 'sůl', 'pepř', 'hrst bazalky', '400 g těstovin'],
      mc: [M('Cibuli a česnek nasekej.', 5, 0, '5'), M('Přidej olej a osmahni.', 180, 120, '1'), M('Přidej rajčata, cukr, oregano, sůl a pepř. Místo odměrky nástavec na vaření.', 1200, 100, '1', 1), M('Kdo chce hladkou omáčku, rozmixuj.', 20, 0, '6'), M('Vmíchej natrhanou bazalku a smíchej s uvařenými těstovinami.')] },
    { id: 'sb-mc-gulas', cat: 'jidlo', emo: '🥘', title: 'Hovězí guláš', serv: 4, time: 120, tags: ['česká klasika', 'víkend', 'Monsieur Cuisine'],
      ing: ['400 g cibule', '2 lžíce oleje', '600 g hovězí kližky', '2 lžíce sladké papriky', '1 lžička kmínu', '1 lžíce rajčatového protlaku', '400 ml vody nebo vývaru', 'sůl', '2 stroužky česneku', '1 lžička majoránky', '1 lžíce hladké mouky'],
      mc: [M('Cibuli rozpůl a nasekej.', 5, 0, '5'), M('Přidej olej a opékej do zlatova (bez odměrky).', 600, 120, '1'), M('Přidej maso na kostky (asi 2 cm) a opékej.', 300, 120, '1', 1), M('Přisyp papriku, kmín a protlak, osol a zalij vodou. Místo odměrky nástavec na vaření.', 3600, 100, '1', 1), M('Přidej prolisovaný česnek, majoránku a mouku rozmíchanou v trošce vody a dovař.', 1800, 100, '1', 1)],
      note: 'Když maso ještě není měkké, přidej 10–15 minut na stejném nastavení.' },
    { id: 'sb-mc-pizza', cat: 'jidlo', emo: '🍕', title: 'Těsto na pizzu', serv: 2, unit: 'pizzy', time: 75, tags: ['těsto', 'víkend', 'Monsieur Cuisine'],
      ing: ['300 ml vlažné vody', '1 lžička cukru', '20 g droždí', '500 g hladké mouky', '1 lžička soli', '2 lžíce olivového oleje'],
      mc: [M('Vodu, cukr a droždí dej do nádoby a rozmíchej.', 120, 37, '2'), M('Přidej mouku, sůl a olej a vypracuj těsto.', 180, 0, '', 0, 'KNEAD'), M('Těsto nech hodinu kynout v míse pod utěrkou, pak rozválej na 2 pizzy a peč při 250 °C asi 10 minut.')] },
    { id: 'sb-mc-palacinky', cat: 'snidane', emo: '🥞', title: 'Palačinkové těsto', serv: 4, time: 25, tags: ['sladké', 'pro děti', 'Monsieur Cuisine'],
      ing: ['500 ml mléka', '3 vejce', '250 g hladké mouky', 'špetka soli', '1 lžíce cukru', '2 lžíce oleje'],
      mc: [M('Všechno dej do nádoby a promixuj.', 20, 0, '5'), M('Seškrábni ze stěn a krátce promixuj ještě jednou.', 5, 0, '5'), M('Nech 15 minut odpočinout a na pánvi peč tenké palačinky.')] },
    { id: 'sb-mc-mungo', cat: 'jidlo', emo: '🫘', title: 'Kari z munga s kokosovým mlékem', serv: 4, time: 50, tags: ['vegetariánské', 'bílkoviny', 'mungo', 'Monsieur Cuisine'],
      ing: ['200 g munga', '1 cibule', '2 stroužky česneku', '1 kousek zázvoru', '1 lžíce oleje', '1 lžíce kari koření', '1 lžička kurkumy', '400 g drcených rajčat', '400 ml kokosového mléka', '400 ml vody', 'sůl', '2 hrsti baby špenátu', '300 g rýže'],
      mc: [M('Mungo propláchni a namoč aspoň na 2 hodiny (nejlépe přes noc), pak sceď.'), M('Cibuli, česnek a zázvor nasekej.', 5, 0, '5'), M('Přidej olej, kari a kurkumu a osmahni.', 180, 120, '1'), M('Přidej mungo, rajčata, kokosové mléko, vodu a sůl. Místo odměrky nástavec na vaření.', 2100, 100, '1', 1), M('Vmíchej špenát a nech zavadnout.', 120, 90, '1', 1), M('Podávej s uvařenou rýží.')],
      note: 'Mungo koupíš ve zdravé výživě. Namočené se uvaří rychleji a líp tráví.' },
    { id: 'sb-mc-smoothie', cat: 'smoothie', emo: '🍌', title: 'Banánové smoothie s vločkami', serv: 2, time: 3, tags: ['snídaně', 'rychlé', 'Monsieur Cuisine'],
      ing: ['3 lžíce ovesných vloček', '2 banány', '300 ml mléka', '1 lžička medu', '4 kostky ledu'],
      mc: [M('Vločky namel.', 10, 0, '9'), M('Přidej banány na kousky, mléko, med a led a rozmixuj do hladka.', 60, 0, '10')] },
    { id: 'sb-mc-pudink', cat: 'dezert', emo: '🍮', title: 'Vanilkový pudink', serv: 4, time: 10, tags: ['sladké', 'pro děti', 'Monsieur Cuisine'],
      ing: ['500 ml mléka', '1 sáček vanilkového pudinku', '3 lžíce cukru'],
      mc: [M('Mléko, pudinkový prášek a cukr dej do nádoby a uvař.', 420, 90, '3'), M('Nalij do misek a nech vychladnout.')] },
    { id: 'sb-mc-pernik', cat: 'dezert', emo: '🎄', title: 'Medové perníčky – těsto', serv: 40, unit: 'kousků', time: 60, tags: ['cukroví', 'vánoce', 'Monsieur Cuisine'], tema: 'vanoce',
      ing: ['3 lžíce medu', '60 g másla', '2 vejce', '200 g moučkového cukru', '500 g hladké mouky', '1 lžička jedlé sody', '2 lžíce perníkového koření'],
      mc: [M('Med a máslo rozehřej.', 120, 50, '2'), M('Přidej vejce, cukr, mouku, sodu a koření a vypracuj těsto.', 120, 0, '', 0, 'KNEAD'), M('Těsto zabal do fólie a nech v lednici aspoň přes noc. Vyválej, vykrajuj a peč při 180 °C asi 8 minut.')] },
    { id: 'sb-mc-cesnecka', cat: 'jidlo', emo: '🧄', title: 'Česnečka', serv: 4, time: 30, tags: ['polévka', 'česká klasika', 'Monsieur Cuisine'],
      ing: ['1 cibule', '4 stroužky česneku', '1 lžíce sádla nebo oleje', '4 brambory', '1 l vody', '1 lžíce zeleninového bujonu', '1 lžička kmínu', '1 lžička majoránky', 'sůl', 'pepř', '4 krajíce chleba', '100 g eidamu'],
      mc: [M('Cibuli a 2 stroužky česneku nasekej.', 5, 0, '5'), M('Přidej sádlo a osmahni.', 180, 120, '1'), M('Přidej brambory na kostičky, vodu, bujon a kmín.', 1200, 100, '1', 1), M('Přidej zbylý prolisovaný česnek a majoránku, osol a opepři.', 60, 90, '1', 1), M('Podávej s opečeným chlebem a nastrouhaným eidamem.')] },
    { id: 'sb-mc-losos', cat: 'jidlo', emo: '🐟', title: 'Losos se zeleninou v páře', serv: 4, time: 30, tags: ['večeře', 'omega-3', 'Monsieur Cuisine'],
      ing: ['1 l vody', '500 g brambor', '2 mrkve', '1 brokolice', '500 g filetu z lososa', 'sůl', 'pepř', '1 citron', 'kopr'],
      mc: [M('Do nádoby nalij vodu. Do nástavce na vaření dej brambory na kostky, osol a vlož ho do nádoby.'), M('Do parního nástavce dej mrkev a brokolici, navrch osoleného a opepřeného lososa a nasaď ho na nádobu.'), M('Vař v páře.', 1500, 0, '', 0, 'STEAMER'), M('Lososa pokapej citronem a posyp koprem.')] }
  ];
  SB.push(...MCR.map(r => Object.assign({ sb: true, serv: 0, time: 0, tags: [], ing: [], steps: [], note: '' }, r)));

  /* ---------- data ---------- */
  const now = () => Date.now();
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const shared = () => Object.values(S.custom).filter(c => c && c.t === 'rc' && !c.deleted);
  const privs = () => (typeof Priv !== 'undefined' ? Priv.list('recepty').map(r => Object.assign({}, r, { priv: true })) : []);
  const all = () => [...privs(), ...shared(), ...SB];
  const byId = id => all().find(r => r.id === id) || null;
  const isFav = (r, pid) => { const f = (r.fav || {})[pid] || 0, u = (r.unfav || {})[pid] || 0; return f > u; };
  const canEdit = r => !r.sb && (r.priv || r.by === CURPID || Acct.isAdmin() || !r.by);
  function matches(r, q) {
    if (!q) return true;
    const hay = norm([r.title, (r.tags || []).join(' '), (r.ing || []).join(' '), (r.stack || []).map(s => s.name).join(' '), r.note, CN[r.cat] ? CN[r.cat][1] : ''].join(' '));
    return norm(q).split(/\s+/).filter(Boolean).every(w => hay.includes(w));
  }
  function filtered(f, q) {
    const p = CUR();
    return all().filter(r => {
      if (f === 'fav') return isFav(r, p && p.id);
      if (f === 'moje') return r.priv;
      if (f === 'mc') return (r.mc || []).length > 0;
      if (f && f.startsWith('tema:')) return r.tema === f.slice(5) || (r.tags || []).some(t => norm(t) === norm(TEMA[f.slice(5)] || ''));
      return !f || f === 'vse' || r.cat === f;
    }).filter(r => matches(r, q)).sort((a, b) => (isFav(b, p && p.id) - isFav(a, p && p.id)) || (a.sb - b.sb) || String(a.title).localeCompare(String(b.title), 'cs'));
  }

  /* ---------- přání („kdo by si co dal“), uvařeno, spíž „Doma máme“ ---------- */
  const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const cap1 = s => (s ? s.charAt(0).toLocaleUpperCase('cs') + s.slice(1) : s);
  const wishes = () => Object.values(S.custom).filter(c => c && c.t === 'rw' && !c.deleted && !c.done);
  const votesOf = w => { const v = w.votes || {}, u = w.unv || {}; return Object.keys(v).filter(pid => (v[pid] || 0) > (u[pid] || 0) && S.profiles[pid] && !S.profiles[pid].deleted); };
  const wishTitle = w => { const r = w.rc ? byId(w.rc) : null; return r ? r.title : w.txt || '?'; };
  const liveWishes = () => wishes().filter(w => votesOf(w).length).sort((a, b) => votesOf(b).length - votesOf(a).length || (b.createdAt || 0) - (a.createdAt || 0));
  function wishAdd(rc, txt) {
    const p = CUR(); if (!p) return null;
    const t = now(), ex = wishes().find(w => (rc && w.rc === rc) || (!rc && txt && !w.rc && norm(w.txt) === norm(txt)));
    if (ex) { ex.votes = Object.assign({}, ex.votes, { [p.id]: t }); touch(ex); return ex; }
    const o = { id: 'rw-' + uid(), t: 'rw', for: 'all', by: p.id, rc: rc || '', txt: rc ? '' : cap1(String(txt || '').trim()).slice(0, 80), votes: { [p.id]: t }, unv: {}, done: 0, createdAt: t, updatedAt: t };
    S.custom[o.id] = o; touch(o); return o;
  }
  const cooked = () => Object.values(S.custom).filter(c => c && c.t === 'rck' && !c.deleted);
  const lastCooked = r => cooked().filter(c => c.rc === r.id || (c.title && norm(c.title) === norm(r.title))).reduce((m, c) => (c.d > m ? c.d : m), '');
  function cookIt(r) {
    const d = isoDay(), t = now(), p = CUR(), id = 'rck-' + d.replace(/-/g, '') + '-' + norm(r.id).replace(/[^a-z0-9-]/g, '').slice(0, 40);
    S.custom[id] = Object.assign({}, S.custom[id] || {}, { id, t: 'rck', for: 'all', rc: r.id, title: r.title, d, by: p ? p.id : '', createdAt: (S.custom[id] || {}).createdAt || t, updatedAt: t });
    touch(S.custom[id]);
    let n = 0; for (const w of wishes()) if (w.rc === r.id || (!w.rc && norm(w.txt) === norm(r.title))) { w.done = t; touch(w); n++; }
    return n;
  }
  /* spíž: { klíč: { n: název, u: čas, x: smazáno, no: došlo } } – „došlo“ přebije i nedávný nákup a základy */
  const pan = () => { const o = S.custom.pantry; return o && !o.deleted && o.it ? o.it : {}; };
  const panList = () => Object.entries(pan()).filter(([, v]) => v && v.n && !v.x && !v.no).map(([k, v]) => Object.assign({ k }, v)).sort((a, b) => a.n.localeCompare(b.n, 'cs'));
  function panSet(name, state) { /* 1 = máme, -1 = došlo, 0 = smazat */
    const nm = cap1(String(name || '').trim()).slice(0, 60); if (!nm) return;
    const t = now(), k = norm(nm).replace(/[^a-z0-9]+/g, ' ').trim(); if (!k) return;
    let o = S.custom.pantry; if (!o || o.deleted) o = S.custom.pantry = { id: 'pantry', t: 'pantry', for: 'all', it: {}, createdAt: t, updatedAt: t };
    o.it = Object.assign({}, o.it, { [k]: { n: nm, u: t, x: state === 0 ? t : 0, no: state === -1 ? 1 : 0 } });
    touch(o);
  }
  /* jména surovin: „250 g polohrubé mouky“ → „polohrubé mouky“; kmeny slov bez koncovek, ať „mouka“ najde „mouky“ */
  const UNIT = /^\s*(?:(?:\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|[½¼¾⅓⅔])\s*)?(?:(?:g|kg|dkg|mg|ml|l|dl|cl|ks|kus[yů]?|kousk[uy]|kousek|lžíc[eí]?|lžic|lžičk[ay]|lžiček|hrst[ií]?|stroužk[uy]?|stroužek|špetk[ay]|špetku|balení|sáčk[uy]|sáček|plechovk[ay]|plechovek|kostk[ay]|kostek|svazek|svazk[uy]|snítk[ay]|plátk[uy]|plátek|krajíc[ey]?|krajíců|hrnk[uy]|hrnek|šálk[uy]|šálek|pár|trochu)\.?\s+)?/i;
  const ingName = line => String(line || '').replace(/\([^)]*\)/g, ' ').replace(UNIT, '').split(/,|;| na | k | do | nebo | podle | – /)[0].trim();
  const SUF = ['ich', 'ych', 'ami', 'ach', 'emi', 'ech', 'ove', 'ova', 'ovy', 'ovi', 'eho', 'emu', 'ou', 'em', 'um', 'ym', 'im', 'y', 'a', 'o', 'u', 'e', 'i'];
  const SYN = { vajec: 'vejc', vajick: 'vejc', vajic: 'vejc', sol: 'sul', orisek: 'orisk', ocet: 'oct' };
  const stem = w => { w = SYN[w] || w; for (const x of SUF) if (w.length - x.length >= 3 && w.endsWith(x)) { w = w.slice(0, -x.length); break; } return SYN[w] || w; };
  const stems = t => norm(t).split(/[^a-z]+/).filter(w => w.length >= 3).map(stem);
  const headOf = t => { const a = stems(t); return a.length ? a[a.length - 1] : ''; };
  /* do nákupu: „2 lžíce oleje“ → Olej, „200 g munga“ → Mungo 200 g, „2 stroužky česneku“ → Česnek, „1 sáček vanilkového pudinku“ → Vanilkový pudink 1 */
  const NOMN = { oleje: 'olej', česneku: 'česnek', zázvoru: 'zázvor', kurkumy: 'kurkuma', cukru: 'cukr', mouky: 'mouka', medu: 'med', másla: 'máslo', soli: 'sůl', kmínu: 'kmín', majoránky: 'majoránka', oregana: 'oregano', sody: 'soda', prášku: 'prášek', protlaku: 'protlak', bujonu: 'bujon', sádla: 'sádlo', špenátu: 'špenát', papriky: 'paprika', vloček: 'vločky', bazalky: 'bazalka', oříšku: 'oříšek', munga: 'mungo', mléka: 'mléko', smetany: 'smetana', vody: 'voda', vývaru: 'vývar', těstovin: 'těstoviny', rajčat: 'rajčata', brambor: 'brambory', mrkve: 'mrkev', mrkví: 'mrkev', tvarohu: 'tvaroh', jogurtu: 'jogurt', jahod: 'jahody', žampionů: 'žampiony', parmazánu: 'parmazán', eidamu: 'eidam', sýra: 'sýr', hrášku: 'hrášek', čočky: 'čočka', mandlí: 'mandle', ořechů: 'ořechy', rozinek: 'rozinky', lososa: 'losos', filetu: 'filet', kližky: 'kližka', prsou: 'prsa', chleba: 'chléb', ledu: 'led', pudinku: 'pudink', špekáčků: 'špekáčky', vína: 'víno', kefíru: 'kefír', celeru: 'celer', citronu: 'citron', citronů: 'citrony', vajec: 'vejce', vajíček: 'vejce', žloutky: 'vejce', žloutků: 'vejce', bílků: 'vejce', banánů: 'banány', jablek: 'jablka', hub: 'houby', masa: 'maso', slaniny: 'slanina', šunky: 'šunka', klobásy: 'klobása', okurek: 'okurky', paprik: 'papriky', květáku: 'květák', kapusty: 'kapusta', pórku: 'pórek', octa: 'ocet', pepře: 'pepř', kakaa: 'kakao', čokolády: 'čokoláda', zeleniny: 'zelenina', kečupu: 'kečup', marmelády: 'marmeláda', džemu: 'džem', tuňáka: 'tuňák', mozzarelly: 'mozzarella', tortill: 'tortilly', ovoce: 'ovoce', koření: 'koření', droždí: 'droždí', zelí: 'zelí', rýže: 'rýže', cibule: 'cibule', dýně: 'dýně', skořice: 'skořice', hořčice: 'hořčice', brokolice: 'brokolice' };
  const KU = /^(?:lžíc[eí]?|lžic|lžičk[ay]|lžiček|hrst[ií]?|stroužk[uyů]?|stroužek|špetk[ay]|špetku|kousk[uy]|kousek|snítk[ay]|snítek|plátk[uyů]?|plátek|krajíc[ey]?|krajíců|kapk[ay]|kapek|trochu|pár)$/i;
  const SU = /^(?:g|kg|dkg|mg|ml|l|dl|cl)\.?$/i;
  const CU = /^(?:ks|kus[yů]?|balení|sáčk[uyů]?|sáček|plechovk[ay]|plechovek|kostk[ay]|kostek|bochník[yů]?|svazek|svazk[uyů]?|hrnk[uyů]?|hrnek|šálk[uyů]?|šálek)$/i;
  const NEUT = new Set(['ovoce', 'vejce']), NPL = new Set(['rajčata', 'prsa', 'jablka', 'semínka', 'játra']), SKIPW = new Set(['baby', 'bio', 'extra', 'light']);
  const gOf = w => (NPL.has(w) ? 'np' : /y$/.test(w) || w === 'mandle' || w === 'pomeranče' ? 'p' : NEUT.has(w) || /[oí]$/.test(w) ? 'n' : /[aeě]$/.test(w) ? 'f' : 'm');
  const adjLike = w => /(ého|ých|ího|ích|é|í)$/.test(w);
  function adjNom(w, g) {
    let m;
    if ((m = w.match(/^(.+)ého$/))) return m[1] + (g === 'n' ? 'é' : 'ý');
    if ((m = w.match(/^(.+)ých$/))) return m[1] + (g === 'np' ? 'á' : 'é');
    if ((m = w.match(/^(.+)(?:ího|ích)$/))) return m[1] + 'í';
    if ((m = w.match(/^(.+)é$/)) && g === 'f') return m[1] + 'á';
    return w;
  }
  function nomPhrase(t) { /* druhý pád → první: přídavná jména před podstatným jménem podle jeho rodu; za ním už se nic nemění */
    const ws = t.split(' '), pre = []; let i = 0;
    for (; i < ws.length; i++) { const w = ws[i].toLowerCase(); if (SKIPW.has(w)) { pre.push(ws[i]); continue; } if (!NOMN[w] && adjLike(w) && i < ws.length - 1) { pre.push(w); continue; } break; }
    if (i >= ws.length) return t;
    const hw = ws[i].toLowerCase(), head = NOMN[hw] || ws[i], g = gOf(NOMN[hw] || hw);
    return [...pre.map(w => (SKIPW.has(w.toLowerCase()) ? w : adjNom(w, g))), head, ...ws.slice(i + 1)].join(' ');
  }
  function shopName(line) {
    let t = String(line || '').replace(/\([^)]*\)/g, ' ').replace(/^\s*(?:nastrouhaná\s+)?kůra\s+z\s+/i, '').replace(/\s+/g, ' ').trim();
    let q = '', conv = false;
    const m = t.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|[½¼¾⅓⅔])\s+(.+)$/);
    if (m) {
      const num = m[1].replace(/\s/g, ''), rest = m[2].split(' '), u = rest[0];
      conv = true;
      if (SU.test(u)) { q = `${num} ${u.replace('.', '')}`; t = rest.slice(1).join(' '); }
      else if (KU.test(u)) { t = rest.slice(1).join(' '); }
      else if (CU.test(u)) { q = /[\/½¼¾⅓⅔]/.test(num) ? '1' : num; t = rest.slice(1).join(' '); }
      else { q = /[\/½¼¾⅓⅔]/.test(num) || parseFloat(num.replace(',', '.')) < 1 ? '1' : num; t = m[2]; }
    } else {
      const w = t.split(' ');
      if (w.length > 1 && KU.test(w[0])) { t = w.slice(1).join(' '); conv = true; }
    }
    { const w = t.split(' '); if (w.length > 1 && CU.test(w[0])) { t = w.slice(1).join(' '); conv = true; } }
    t = t.split(/,|;| nebo | podle | – | k | do /)[0].replace(/ na (?!vaření(?:\s|$)).*$/, '').trim();
    if (conv && t) t = nomPhrase(t);
    return { n: cap1(t || String(line || '').trim()), q };
  }
  const shopText = line => { const o = shopName(line); return o.q ? `${o.n} ${o.q}` : o.n; };
  /* základy bereme jako doma, dokud u nich někdo neklepne „došlo“ */
  const BASE = ['voda', 'sůl', 'pepř', 'olej', 'cukr', 'mouka', 'ocet', 'kmín', 'majoránka', 'oregano', 'skořice', 'muškátový oříšek', 'bobkový list', 'led'];
  const BASEH = new Set(BASE.map(headOf));
  const canShop = () => typeof Shop !== 'undefined' && Shop.joined && Shop._.items && Acct.canShop && Acct.canShop();
  function ctxNow() {
    const P = Object.values(pan()).filter(v => v && v.n && !v.x).map(v => ({ h: headOf(v.n), no: !!v.no, u: v.u || 0 }));
    let list = [], bought = [];
    if (canShop()) {
      const its = Shop._.items('s'), cut = now() - 14 * 864e5;
      list = its.filter(it => !it.d).map(it => ({ h: headOf(it.n) }));
      bought = its.filter(it => it.d && it.d > cut).map(it => ({ h: headOf(it.n), u: it.d }));
    }
    return { pan: P, list, bought };
  }
  function ingState(line, c) {
    const st = [...new Set([...stems(ingName(line)), ...stems(shopName(line).n)])]; if (!st.length) return 'have';
    const has = e => e.h && st.includes(e.h);
    const pe = c.pan.filter(has).sort((a, b) => b.u - a.u)[0], bo = c.bought.filter(has).sort((a, b) => b.u - a.u)[0];
    if (pe && pe.no && !(bo && bo.u > pe.u)) return c.list.some(has) ? 'list' : 'miss';
    if (pe || bo) return 'have';
    if (c.list.some(has)) return 'list';
    if (st.some(x => BASEH.has(x))) return 'have';
    return 'miss';
  }
  const servK = r => (r.serv ? (V.rcServ && V.rcServ.id === r.id ? V.rcServ.n : r.serv) / r.serv : 1);
  function missing(r, c) { c = c || ctxNow(); const k = servK(r); return (r.ing || []).map(line => ({ line: scaleLine(line, k), st: ingState(line, c) })).filter(x => x.st === 'miss'); }
  function missToShop(r) {
    if (!canShop()) { toast('Nákupní seznam tady není připojený.'); return; }
    const ms = missing(r); let n = 0;
    for (const m of ms) { const res = Shop._.addItem('s', shopText(m.line)); if (res && res.it && !res.dup) n++; }
    toast(ms.length ? (n ? `Do nákupu ${plural(n, 'šla', 'šly', 'šlo')} ${n} ${plural(n, 'věc', 'věci', 'věcí')}, ${plural(n, 'která', 'které', 'které')} doma chybí.` : 'Chybějící věci už na seznamu jsou.') : 'Všechno potřebné je doma nebo v nákupu. ✓');
  }
  /* návrhy: přání (palce), co je doma, oblíbené rodiny, svátek; co se vařilo nedávno, jde dozadu */
  const hash = t => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return Math.abs(h); };
  function suggest(n) {
    const c = ctxNow(), p = CUR(), ws = liveWishes(), tm = typeof Tema !== 'undefined' ? Tema.key(p) : '', day = isoDay(), seen = new Set(), out = [];
    const names = ids => ids.map(id => S.profiles[id].name).join(', ');
    const pool = all().filter(r => r.cat !== 'stack' && (r.cat === 'jidlo' || ws.some(w => w.rc === r.id))).sort((a, b) => (a.sb - b.sb));
    for (const r of pool) {
      const key = norm(r.title); if (seen.has(key)) continue; seen.add(key);
      let sc = (hash(day + r.id) % 100) / 25; const why = [];
      const w = ws.find(x => x.rc === r.id || (!x.rc && norm(x.txt) === key)); if (w) { const v = votesOf(w); sc += 30 * v.length; why.push('🙋 ' + names(v)); }
      const ing = r.ing || [], sts = ing.map(l => ingState(l, c)), miss = sts.filter(x => x === 'miss').length, lst = sts.filter(x => x === 'list').length, have = ing.length - miss - lst;
      if (ing.length) { sc += 25 * (have + lst / 2) / ing.length; if (have === ing.length) why.push('všechno doma'); else if (have >= ing.length / 2) why.push(`doma ${have} z ${ing.length}`); }
      const fv = Object.keys(S.profiles).filter(id => !S.profiles[id].deleted && isFav(r, id)); if (fv.length) { sc += 8 * fv.length; why.push('❤️ ' + names(fv)); }
      if (tm && r.tema === tm) { sc += 10; why.push('na svátky'); }
      const lc = lastCooked(r), ago = lc ? Math.round((Date.parse(day) - Date.parse(lc)) / 864e5) : 999;
      if (ago <= 6) sc -= 50; else if (ago <= 13) sc -= 20; else if (lc && ago >= 30) why.push('dlouho nebylo');
      out.push({ r, sc, why, miss, lst, total: ing.length });
    }
    return out.sort((a, b) => b.sc - a.sc).slice(0, n);
  }

  /* ---------- přepočet porcí: „200 g mouky“ → podle počtu porcí ---------- */
  const FR = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
  function scaleLine(line, k) {
    if (k === 1) return line;
    const m = String(line).match(/^\s*(\d+(?:[.,]\d+)?(?:\/\d+)?|[½¼¾⅓⅔])(\s*)(.*)$/);
    if (!m) return line;
    let v = FR[m[1]] != null ? FR[m[1]] : m[1].includes('/') ? m[1].split('/').reduce((a, b) => +a / +b) : parseFloat(m[1].replace(',', '.'));
    v *= k;
    const r = v >= 10 ? Math.round(v) : v >= 1 ? Math.round(v * 2) / 2 : Math.round(v * 4) / 4;
    const txt = r === 0.25 ? '¼' : r === 0.5 ? '½' : r === 0.75 ? '¾' : String(r).replace('.', ',');
    return txt + m[2] + m[3];
  }

  /* ---------- obrazovky ---------- */
  const card = r => {
    const p = CUR(), c = CN[r.cat] || CN.jine, meta = [r.time ? (r.time >= 60 ? `${Math.floor(r.time / 60)} h${r.time % 60 ? ' ' + (r.time % 60) + ' min' : ''}` : `${r.time} min`) : '', r.serv ? `${r.serv} ${r.unit || plural(r.serv, 'porce', 'porce', 'porcí')}` : '', r.cat === 'stack' ? `${(r.stack || []).length} ${plural((r.stack || []).length, 'položka', 'položky', 'položek')}` : ''].filter(Boolean).join(' · ');
    return `<button class="rccard" data-act="rcOpen" data-id="${esc(r.id)}"><span class="rcemo" aria-hidden="true">${esc(r.emo || c[2])}</span><span class="grow"><b>${esc(r.title)}</b><span class="small mut">${esc([c[1], meta].filter(Boolean).join(' · '))}</span>${(r.tags || []).length ? `<span class="rctags">${r.tags.slice(0, 3).map(t => `<i>${esc(t)}</i>`).join('')}</span>` : ''}</span><span class="rcbadges">${(r.mc || []).length ? '<span class="rcmc" title="Recept pro Monsieur Cuisine">MC</span>' : ''}${r.priv ? `<span title="Skrytý – vidíš jen ty">${ic('lock')}</span>` : ''}${p && isFav(r, p.id) ? '<span title="Oblíbený">❤️</span>' : ''}${r.sb ? '<span class="small mut">sbírka</span>' : ''}</span></button>`;
  };
  function listHTML(f, q) {
    const L = filtered(f, q), p = CUR();
    /* Vše bez hledání: po druzích (oblíbené nahoře) */
    if (L.length && (!f || f === 'vse') && !q) {
      const fav = L.filter(r => p && isFav(r, p.id)), rest = L.filter(r => !(p && isFav(r, p.id)));
      let h = fav.length ? `<h2 class="kmon">❤️ Oblíbené</h2><div class="rclist">${fav.map(card).join('')}</div>` : '';
      for (const [k, l, e] of CATS) { const g = rest.filter(r => r.cat === k); if (g.length) h += `<h2 class="kmon">${e} ${esc(l)}</h2><div class="rclist">${g.map(card).join('')}</div>`; }
      return h;
    }
    if (!L.length) return `<p class="mut" style="margin-top:14px">${q ? `Na „${esc(q)}“ nic není.` : f === 'moje' ? 'Zatím žádný skrytý recept. Při ukládání zvol „Jen pro mě“.' : f === 'fav' ? 'Zatím žádný oblíbený. U receptu klepni na srdíčko.' : 'Nic tu není.'}</p>`;
    return `<div class="rclist">${L.map(card).join('')}</div>`;
  }
  function view(p) {
    if (!Acct.can('recepty', p)) return '<h1>Receptář</h1><p class="mut" style="margin-top:8px">Receptář vám správce rodiny zatím nezpřístupnil.</p>';
    if (typeof Priv !== 'undefined') Priv.fresh('recepty');
    if (V.rcId) { const r = byId(V.rcId); if (r) return detailHTML(r); V.rcId = ''; }
    const f = V.rcF || 'vse', q = V.rcQ || '', tm = typeof Tema !== 'undefined' ? Tema.key(p) : '';
    const chips = [['vse', 'Vše'], ...CATS.filter(c => c[0] !== 'jine').map(c => [c[0], c[1]]), ['mc', '🤖 Monsieur Cuisine'], ['fav', '❤️ Oblíbené'], ...(Priv.ready() ? [['moje', '🔒 Skryté']] : []), ...(tm && TEMA[tm] && SB.some(r => r.tema === tm) ? [['tema:' + tm, TEMA[tm]]] : [])];
    return `<section class="lkhead"><h1 class="grow">Receptář</h1><button class="btn sm" data-act="rcAdd">${ic('plus')} Přidat recept</button></section>
      <div class="rcsearch">${ic('search')}<input class="inp" id="rcQ" type="search" placeholder="Hledat recept nebo surovinu…" value="${esc(q)}" autocomplete="off" aria-label="Hledat v receptáři"></div>
      <div class="seg rcfl" role="group" aria-label="Druh">${chips.map(([k, l]) => `<button data-act="rcF" data-v="${esc(k)}" aria-pressed="${k === f}">${esc(l)}</button>`).join('')}</div>
      ${f === 'vse' && !q ? planHTML(p) : ''}
      <div id="rcList">${listHTML(f, q)}</div>`;
  }
  function planHTML(p) {
    const ws = liveWishes().slice(0, 6), sg = suggest(4), shopOk = canShop();
    let h = `<section class="rcplan"><div class="row rcplh"><h2 class="kmon grow">🍽️ Co uvaříme?</h2><button class="pill" data-act="rcWish">🙋 Přání</button><button class="pill" data-act="rcPantry">🧺 Doma máme</button></div>`;
    h += ws.length ? `<div class="rcwish">${ws.map(w => wishRow(w, p)).join('')}</div>` : '<p class="small mut" style="margin-top:4px">Co by si kdo dal? Klepni na 🙋 Přání – ostatní se přidají palcem.</p>';
    if (sg.length) h += `<p class="small mut" style="margin:12px 0 0">Návrhy podle přání, oblíbených a toho, co je doma:</p><div class="rclist rcsug">${sg.map(x => sugCard(x, shopOk)).join('')}</div>`;
    return h + '</section>';
  }
  const canDelW = w => w.by === CURPID || Acct.isAdmin();
  function wishRow(w, p) {
    const vs = votesOf(w), mine = !!(p && vs.includes(p.id)), r = w.rc ? byId(w.rc) : null;
    return `<div class="rcwi"><button class="rcwt grow"${r ? ` data-act="rcOpen" data-id="${esc(r.id)}"` : ' disabled'}><b>${esc((r ? r.emo || '🍽️' : '🍽️') + ' ' + wishTitle(w))}</b><span class="small mut">${esc(vs.map(id => S.profiles[id].name).join(', '))}${vs.length > 1 ? ` · ${vs.length}×` : ''}</span></button>
      <button class="icon-btn rcwv" data-act="rcVote" data-id="${esc(w.id)}" aria-pressed="${mine}" title="${mine ? 'Už nechci' : 'Taky bych si dal(a)'}" aria-label="${mine ? 'Zrušit palec' : 'Taky bych si dal(a)'}">👍</button>
      <button class="icon-btn" data-act="rcWishDone" data-id="${esc(w.id)}" title="Uvařeno – přání splněno" aria-label="Uvařeno">✓</button>${canDelW(w) ? `<button class="icon-btn" data-act="rcWishDel" data-id="${esc(w.id)}" title="Smazat přání" aria-label="Smazat přání">${ic('x')}</button>` : ''}</div>`;
  }
  const sugCard = (x, shopOk) => `<div class="rcsg"><button class="rccard" data-act="rcOpen" data-id="${esc(x.r.id)}"><span class="rcemo" aria-hidden="true">${esc(x.r.emo || '🍲')}</span><span class="grow"><b>${esc(x.r.title)}</b><span class="small mut">${esc(x.why.join(' · ') || 'nápad na změnu')}</span></span>${(x.r.mc || []).length ? '<span class="rcmc">MC</span>' : ''}</button>${x.miss && shopOk ? `<button class="pill rcsgm" data-act="rcMissing" data-id="${esc(x.r.id)}">${ic('cart')} Chybí ${x.miss} – do nákupu</button>` : x.total && !x.miss ? (x.lst ? `<span class="small rcsglst">🛒 ${x.lst} v nákupu, zbytek doma</span>` : '<span class="small rcsgok">✓ Všechno doma</span>') : ''}</div>`;
  function detailHTML(r) {
    const p = CUR(), c = CN[r.cat] || CN.jine, serv = r.serv ? (V.rcServ && V.rcServ.id === r.id ? V.rcServ.n : r.serv) : 0, k = r.serv ? serv / r.serv : 1;
    const shopOk = canShop() && (r.ing || []).length, cx = ctxNow(), sts = (r.ing || []).map(l => ingState(l, cx)), miss = sts.filter(x => x === 'miss').length, lst = sts.filter(x => x === 'list').length, food = r.cat !== 'stack';
    let h = `<section class="rchead"><button class="icon-btn" data-act="rcBack" aria-label="Zpět na receptář">${ic('back')}</button><span class="rcemo big" aria-hidden="true">${esc(r.emo || c[2])}</span><div class="grow"><h1>${esc(r.title)}</h1><p class="small mut">${esc([c[1], r.time ? `${r.time >= 60 ? Math.floor(r.time / 60) + ' h ' + (r.time % 60 ? (r.time % 60) + ' min' : '') : r.time + ' min'}` : '', r.priv ? 'skrytý – vidíš jen ty' : r.sb ? 'ze sbírky aplikace' : r.by && S.profiles[r.by] ? 'přidal(a) ' + S.profiles[r.by].name : ''].filter(Boolean).join(' · '))}</p></div></section>`;
    h += `<div class="row wrap rcacts"><button class="pill" data-act="rcFav" data-id="${esc(r.id)}" aria-pressed="${p && isFav(r, p.id)}">${p && isFav(r, p.id) ? '❤️ Oblíbený' : '🤍 Oblíbit'}</button>${food ? `<button class="pill" data-act="rcWishR" data-id="${esc(r.id)}">🙋 Přeju si</button><button class="pill" data-act="rcCooked" data-id="${esc(r.id)}">✓ Uvařeno</button>` : ''}${shopOk ? (miss ? `<button class="pill rchot" data-act="rcMissing" data-id="${esc(r.id)}">${ic('cart')} Chybí ${miss} – do nákupu</button>` : lst ? `<span class="pill rclst">🛒 ${lst} v nákupu</span>` : '<span class="pill rcok">✓ Všechno doma</span>') : ''}${(r.mc || []).length ? `<button class="pill" data-act="rcMC" data-id="${esc(r.id)}">🤖 Do Monsieur Cuisine</button>` : ''}${'speechSynthesis' in window && ((r.steps || []).length || (r.mc || []).length) ? `<button class="pill" data-act="rcRead" data-id="${esc(r.id)}">${ic('speaker')} Přečíst postup</button>` : ''}${canEdit(r) ? `<button class="pill" data-act="rcEdit" data-id="${esc(r.id)}">${ic('edit')} Upravit</button>` : `<button class="pill" data-act="rcCopy" data-id="${esc(r.id)}">${ic('copy')} ${r.sb ? 'Uložit do receptáře' : 'Udělat kopii'}</button>`}</div>`;
    if (r.cat === 'stack') {
      h += `<section class="sec"><h2 class="lkh">Co se bere</h2><div class="lklist">${(r.stack || []).map(s => `<div class="lkrow static"><span class="lkic">${ic('pill')}</span><span class="grow"><b>${esc(s.name)}</b><span class="small mut">${esc([s.dose, s.tm ? s.tm.replace(/^0/, '') : '', typeof Lek !== 'undefined' && s.w ? ({ jidlo: 's jídlem', tuk: 's jídlem s tukem', nalacno: 'nalačno' })[s.w] || '' : ''].filter(Boolean).join(' · '))}</span></span></div>`).join('')}</div>
        <p class="small note-box" style="margin-top:10px">${esc(STACK_NOTE)}</p>
        ${typeof Lek !== 'undefined' && Acct.can('leky', p) ? `<button class="btn wide" data-act="rcToMed" data-id="${esc(r.id)}" style="margin-top:12px">${ic('plus')} Přidat do rozvrhu léků</button>` : ''}</section>`;
    } else {
      if ((r.ing || []).length) h += `<section class="sec"><div class="row" style="justify-content:space-between;align-items:center;gap:10px"><h2 class="lkh">Suroviny</h2>${r.serv ? `<div class="rcserv" role="group" aria-label="Počet porcí"><button class="icon-btn" data-act="rcServ" data-id="${esc(r.id)}" data-d="-1" aria-label="Méně">−</button><b>${serv} ${esc(r.unit || plural(serv, 'porce', 'porce', 'porcí'))}</b><button class="icon-btn" data-act="rcServ" data-id="${esc(r.id)}" data-d="1" aria-label="Víc">+</button></div>` : ''}</div><ul class="rcing">${r.ing.map((x, i) => `<li><label><input type="checkbox" data-rci="${i}"> <span>${esc(scaleLine(x, k))}</span></label><button type="button" class="rcst st-${sts[i]}" data-act="rcHave" data-id="${esc(r.id)}" data-i="${i}" title="${sts[i] === 'have' ? 'Je doma – klepni, když došlo' : sts[i] === 'list' ? 'Už je v nákupu – klepni, když je doma' : 'Chybí – klepni, když je doma'}">${sts[i] === 'have' ? '✓ doma' : sts[i] === 'list' ? '🛒 v nákupu' : 'chybí'}</button></li>`).join('')}</ul><p class="small mut" style="margin-top:6px">Klepnutím na stav u suroviny řekneš, jestli je doma. Základy (sůl, olej, mouka…) bereme jako doma, dokud neklepneš „došlo“.</p></section>`;
      if ((r.steps || []).length) h += `<section class="sec"><h2 class="lkh">Postup</h2><ol class="rcsteps">${r.steps.map(x => `<li><button type="button" class="rcstep">${esc(x)}</button></li>`).join('')}</ol></section>`;
      if ((r.mc || []).length) h += `<section class="sec"><h2 class="lkh">🤖 V Monsieur Cuisine</h2><ol class="rcsteps mcsteps">${r.mc.map(m => `<li><button type="button" class="rcstep"><span>${esc(m.x)}</span>${mcSet(m) ? `<span class="mcset">${mcChips(m)}</span>` : ''}</button></li>`).join('')}</ol><p class="small mut" style="margin-top:6px">Nastavení: program / REVERSE (zpětný chod) / čas / teplota / stupeň rychlosti – jak se zadává na hrnci. Do hrnce recept dostaneš tlačítkem „Do Monsieur Cuisine“.</p></section>`;
    }
    if (r.note) h += `<p class="small mut" style="margin-top:12px">${esc(r.note)}</p>`;
    if (r.src) h += /^https:\/\//i.test(r.src) ? `<p class="small" style="margin-top:8px"><a href="${esc(r.src)}" target="_blank" rel="noopener noreferrer">${esc(r.src.replace(/^https:\/\/(www\.)?/, '').slice(0, 60))}</a></p>` : `<p class="small mut" style="margin-top:8px">Zdroj: ${esc(r.src)}</p>`;
    return h;
  }

  /* ---------- úpravy ---------- */
  function save(o, wasPriv) {
    if (o.priv) {
      const x = Object.assign({}, o); delete x.priv; delete x.sb;
      Priv.put('recepty', o.id, x);
      const s0 = S.custom[o.id]; if (s0 && !s0.deleted) { s0.deleted = true; touch(s0); }
    } else {
      const x = Object.assign({}, S.custom[o.id] || {}, o, { t: 'rc', for: 'all' }); delete x.priv; delete x.sb;
      S.custom[o.id] = x; touch(x);
      if (wasPriv) Priv.del('recepty', o.id);
    }
  }
  function dlgEdit(r, copy) {
    const ed = !!r && !copy, x = r ? JSON.parse(JSON.stringify(r)) : { cat: V.rcF && CN[V.rcF] ? V.rcF : 'jidlo', emo: '', title: '', serv: 4, time: 30, tags: [], ing: [], steps: [], note: '', src: '', stack: [], priv: false };
    if (copy) { x.title = r.sb ? r.title : r.title + ' (kopie)'; x.priv = false; }
    const st = { cat: x.cat, emo: x.emo || '', priv: !!x.priv, stack: (x.stack || []).map(s => Object.assign({}, s)) };
    const LC = typeof Lek !== 'undefined' ? Lek.CAT : {};
    const stackRow = (s, i) => `<div class="rcsk" data-i="${i}"><select class="inp" data-f="cat">${Object.entries(LC).map(([k, c]) => `<option value="${k}"${k === s.cat ? ' selected' : ''}>${esc(c.t)}</option>`).join('')}</select><input class="inp" data-f="dose" value="${esc(s.dose || '')}" placeholder="kolik (1 tableta)"><input class="inp" type="time" data-f="tm" value="${esc(s.tm || '07:30')}"><button type="button" class="icon-btn" data-f="x" aria-label="Odebrat">${ic('x')}</button></div>`;
    openDlg(`<h2>${ed ? 'Upravit recept' : copy ? 'Uložit do receptáře' : 'Nový recept'}</h2>
      <label class="field"><span>Název</span><input class="inp" id="rcT" maxlength="100" value="${esc(x.title)}" placeholder="Třeba Babiččina bábovka" autocomplete="off"></label>
      <div class="field"><span>Druh</span><div class="seg" id="rcC">${CATS.map(([k, l, e]) => `<button type="button" data-c="${k}" aria-pressed="${k === st.cat}">${e} ${l}</button>`).join('')}</div></div>
      <div class="field"><span>Obrázek</span><div class="rcemos" id="rcE">${EMO.map(e => `<button type="button" data-e="${e}" aria-pressed="${e === st.emo}">${e}</button>`).join('')}</div></div>
      <div id="rcFood"${st.cat === 'stack' ? ' hidden' : ''}>
        <div class="row wrap" style="gap:10px"><label class="field grow"><span>Porcí</span><input class="inp" id="rcS" inputmode="numeric" value="${esc(String(x.serv || ''))}"></label><label class="field grow"><span>Minut</span><input class="inp" id="rcM" inputmode="numeric" value="${esc(String(x.time || ''))}"></label></div>
        <label class="field"><span>Suroviny <span class="small mut" style="font-weight:400">– každá na nový řádek, množství na začátek (200 g mouky)</span></span><textarea class="inp" id="rcI" rows="6" placeholder="200 g mouky&#10;2 vejce&#10;špetka soli">${esc((x.ing || []).join('\n'))}</textarea></label>
        <label class="field"><span>Postup <span class="small mut" style="font-weight:400">– každý krok na nový řádek</span></span><textarea class="inp" id="rcP" rows="6">${esc((x.steps || []).join('\n'))}</textarea></label>
        <label class="field"><span>Postup pro Monsieur Cuisine <span class="small mut" style="font-weight:400">– nepovinné; krok | čas | teplota | stupeň | REVERSE, třeba „Cibuli nasekej | 5 s | stupeň 5“ nebo „Vypracuj těsto | KNEAD | 3 min“</span></span><textarea class="inp" id="rcMC" rows="5" placeholder="Cibuli nasekej | 5 s | stupeň 5&#10;Osmahni | 3 min | 120 °C | stupeň 1&#10;Uvař | REVERSE | 20 min | 100 °C | stupeň 1">${esc((x.mc || []).map(mcLine).join('\n'))}</textarea></label>
      </div>
      <div id="rcStack"${st.cat === 'stack' ? '' : ' hidden'}><div class="field"><span>Co se bere</span><div id="rcSk">${st.stack.map(stackRow).join('')}</div><button type="button" class="link" id="rcSkA">${ic('plus')} Přidat položku</button></div></div>
      <label class="field"><span>Štítky <span class="small mut" style="font-weight:400">– oddělené čárkou</span></span><input class="inp" id="rcG" maxlength="120" value="${esc((x.tags || []).join(', '))}" placeholder="rychlé, pro děti"></label>
      <label class="field"><span>Poznámka</span><textarea class="inp" id="rcN" rows="2" maxlength="600">${esc(x.note || '')}</textarea></label>
      <label class="field"><span>Zdroj nebo odkaz</span><input class="inp" id="rcU" maxlength="300" value="${esc(x.src || '')}" placeholder="https://… nebo Babička"></label>
      ${Priv.ready() ? `<div class="field"><span>Kdo ho uvidí</span><div class="seg" id="rcV"><button type="button" data-v="0" aria-pressed="${!st.priv}">${ic('people')} Celá rodina</button><button type="button" data-v="1" aria-pressed="${st.priv}">${ic('lock')} Jen já (skrytý)</button></div></div>` : `<p class="small mut" style="margin-top:12px">${Acct.mine() ? 'Skryté recepty (jen pro mě) zapne správce aktualizací serveru – zatím se recept uloží pro celou rodinu.' : 'Skryté recepty (jen pro mě) jdou po přihlášení (Rodina → Přihlášení).'}</p>`}
      <p class="small" id="rcErr" role="alert" style="color:var(--bad);margin-top:8px"></p>
      <div class="acts">${ed ? '<button class="btn ghost" id="rcDel" style="margin-right:auto">Smazat</button>' : ''}<button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="rcSave">${ed ? 'Uložit' : 'Přidat'}</button></div>`, d => {
      const $d = s => $(s, d);
      $d('#rcC').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; st.cat = b.dataset.c; $$('#rcC [data-c]', d).forEach(z => z.setAttribute('aria-pressed', String(z === b))); $d('#rcFood').hidden = st.cat === 'stack'; $d('#rcStack').hidden = st.cat !== 'stack'; if (st.cat === 'stack' && !st.stack.length) { st.stack.push({ cat: 'vitD', dose: '', tm: '07:30' }); $d('#rcSk').innerHTML = st.stack.map(stackRow).join(''); } });
      $d('#rcE').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; st.emo = st.emo === b.dataset.e ? '' : b.dataset.e; $$('#rcE [data-e]', d).forEach(z => z.setAttribute('aria-pressed', String(z.dataset.e === st.emo))); });
      const V2 = $d('#rcV'); if (V2) V2.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; st.priv = b.dataset.v === '1'; $$('#rcV [data-v]', d).forEach(z => z.setAttribute('aria-pressed', String(z === b))); });
      const readSk = () => { st.stack = $$('#rcSk .rcsk', d).map(rw => { const cat = $('[data-f=cat]', rw).value, c = LC[cat] || {}; return { cat, name: c.t || cat, dose: $('[data-f=dose]', rw).value.trim().slice(0, 60), tm: $('[data-f=tm]', rw).value || '07:30', w: c.w || '' }; }); };
      $d('#rcSkA').onclick = () => { readSk(); st.stack.push({ cat: 'vitC', dose: '', tm: '07:30' }); $d('#rcSk').innerHTML = st.stack.map(stackRow).join(''); };
      $d('#rcSk').addEventListener('click', e => { const b = e.target.closest('[data-f=x]'); if (!b) return; readSk(); st.stack.splice(+b.closest('.rcsk').dataset.i, 1); $d('#rcSk').innerHTML = st.stack.map(stackRow).join(''); });
      $d('#rcSave').onclick = () => {
        const title = $d('#rcT').value.trim(), er = $d('#rcErr');
        if (!title) { er.textContent = 'Napiš název.'; $d('#rcT').focus(); return; }
        if (st.cat === 'stack') readSk();
        const lines = s => String(s || '').split('\n').map(z => z.trim()).filter(Boolean).slice(0, 60).map(z => z.slice(0, 200));
        const o = { id: ed ? r.id : 'rc-' + uid(), cat: st.cat, emo: st.emo, title: title.slice(0, 100), serv: st.cat === 'stack' ? 0 : Math.max(0, Math.min(200, parseInt($d('#rcS').value, 10) || 0)), unit: x.unit && st.cat !== 'stack' ? x.unit : undefined,
          time: st.cat === 'stack' ? 0 : Math.max(0, Math.min(2000, parseInt($d('#rcM').value, 10) || 0)), tags: $d('#rcG').value.split(',').map(z => z.trim()).filter(Boolean).slice(0, 8).map(z => z.slice(0, 30)),
          ing: st.cat === 'stack' ? [] : lines($d('#rcI').value), steps: st.cat === 'stack' ? [] : lines($d('#rcP').value), stack: st.cat === 'stack' ? st.stack.slice(0, 12) : [],
          mc: st.cat === 'stack' ? [] : String($d('#rcMC').value || '').split('\n').map(z => z.trim()).filter(Boolean).slice(0, 40).map(parseMC).filter(Boolean),
          note: $d('#rcN').value.trim().slice(0, 600), src: $d('#rcU').value.trim().slice(0, 300), tema: x.tema || '', by: ed ? (r.by || CURPID) : CURPID, createdAt: ed ? (r.createdAt || now()) : now(), priv: Priv.ready() && st.priv, fav: ed ? r.fav || {} : {}, unfav: ed ? r.unfav || {} : {} };
        if (o.unit === undefined) delete o.unit;
        save(o, ed && r.priv);
        V.rcId = o.id; V.rcServ = null;
        closeDlg(); renderTab(); toast(ed ? 'Uloženo.' : o.priv ? 'Skrytý recept je uložený – vidíš ho jen ty.' : 'Recept je v rodinném receptáři.');
      };
      const del = $d('#rcDel');
      if (del) del.onclick = () => { closeDlg(); confirmDlg(`Smazat „${r.title}“?`, r.priv ? 'Skrytý recept zmizí ze všech tvých zařízení.' : 'Zmizí z receptáře celé rodiny.', 'Smazat', () => { if (r.priv) Priv.del('recepty', r.id); else { const s0 = S.custom[r.id]; if (s0) { s0.deleted = true; touch(s0); } } V.rcId = ''; renderTab(); toast('Smazáno.'); }, 'Nechat', true); };
    }, ed ? 'Upravit recept' : 'Nový recept');
  }
  /* stack → rozvrh léků vybraného člena (položky, které už má, se přeskočí) */
  function dlgToMed(r) {
    const ps = Lek.people(), me = CUR();
    let who = ps.some(x => x.id === me.id) ? me.id : (ps[0] || {}).id;
    openDlg(`<h2>Přidat do rozvrhu: ${esc(r.title)}</h2>
      ${ps.length > 1 ? `<div class="field"><span>Komu</span><div class="seg" id="rmW">${ps.map(x => `<button type="button" data-v="${esc(x.id)}" aria-pressed="${x.id === who}">${esc(x.id === me.id ? 'Já' : x.name)}</button>`).join('')}</div></div>` : ''}
      <ul class="lktips" style="margin-top:12px">${(r.stack || []).map(s => `<li class="lktip tip">💊<span><b>${esc(s.name)}</b> – ${esc([s.dose, s.tm ? s.tm.replace(/^0/, '') : ''].filter(Boolean).join(', '))}</span></li>`).join('')}</ul>
      <p class="small note-box" id="rmKid" style="margin-top:10px">${esc(STACK_NOTE)}</p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="rmS">Přidat</button></div>`, d => {
      const W = $('#rmW', d); if (W) W.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; who = b.dataset.v; $$('[data-v]', W).forEach(z => z.setAttribute('aria-pressed', String(z === b))); });
      $('#rmS', d).onclick = () => {
        const have = Lek.itemsOf(who), t = now(); let n = 0, skip = 0;
        for (const s of r.stack || []) {
          if (have.some(x => x.cat === s.cat && s.cat !== 'jine')) { skip++; continue; }
          const id = 'md-' + uid(), o = { id, t: 'med', for: who, name: s.name, cat: s.cat, dose: s.dose || '', times: [s.tm || '07:30'], with: s.w || '', days: '', from: '', to: '', amt: s.amt || [], stock: null, stockAt: 0, per: 1, note: 'Ze stacku ' + r.title, remind: true, by: CURPID, createdAt: t, defAt: t, updatedAt: t, tk: {} };
          S.custom[id] = o; touch(o); n++;
        }
        Lek._.plan(who, null, true);
        closeDlg(); V.lang = 'hub'; V.tab = 'leky'; V.lkWho = who; render();
        toast(n ? `Přidáno ${n} ${plural(n, 'položka', 'položky', 'položek')}${skip ? `, ${skip} už v rozvrhu byl${skip > 1 ? 'y' : 'a'}` : ''}. Zkontroluj množství podle obalu.` : 'Všechno už v rozvrhu je.');
      };
    }, 'Přidat do rozvrhu');
  }
  function dlgWish() {
    const draw = q => {
      const L = q ? all().filter(r => r.cat !== 'stack' && matches(r, q)).slice(0, 8) : suggest(6).map(x => x.r);
      return L.map(r => `<button type="button" class="rccard" data-rw="${esc(r.id)}"><span class="rcemo" aria-hidden="true">${esc(r.emo || '🍲')}</span><span class="grow"><b>${esc(r.title)}</b></span>${(r.mc || []).length ? '<span class="rcmc">MC</span>' : ''}</button>`).join('') + (q ? `<button type="button" class="pill" data-rt="1">🙋 Přát si „${esc(q)}“</button>` : '');
    };
    openDlg(`<h2>🙋 Co by sis dal(a)?</h2><p class="small mut" style="margin-top:4px">Vyber recept, nebo napiš, na co máš chuť. Ostatní se k přání přidají palcem 👍.</p>
      <div class="rcsearch">${ic('search')}<input class="inp" id="rwQ" type="search" placeholder="Svíčková, pizza, palačinky…" autocomplete="off" maxlength="80"></div>
      <div class="rclist rcwl" id="rwL">${draw('')}</div>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, d => {
      const q = $('#rwQ', d), L = $('#rwL', d);
      q.addEventListener('input', () => { L.innerHTML = draw(q.value.trim()); });
      q.addEventListener('keydown', e => { if (e.key === 'Enter' && q.value.trim()) { e.preventDefault(); const w = wishAdd('', q.value.trim()); closeDlg(); renderTab(); if (w) toast(`Přání: ${wishTitle(w)} 🙋`); } });
      L.addEventListener('click', e => { const b = e.target.closest('[data-rw],[data-rt]'); if (!b) return; const w = b.dataset.rw ? wishAdd(b.dataset.rw, '') : wishAdd('', q.value.trim()); closeDlg(); renderTab(); if (w) toast(`Přání: ${wishTitle(w)} 🙋`); });
      setTimeout(() => q.focus(), 60);
    }, 'Přání');
  }
  function dlgPantry() {
    const draw = () => panList().map(v => `<button type="button" class="pill rcpan" data-k="${esc(v.k)}" title="Došlo – odebrat">${esc(v.n)} ${ic('x')}</button>`).join('') || '<p class="small mut">Zatím nic. Přidej, co máte doma – nebo se to doplní samo, když v Nákupu odškrtneš koupenou věc.</p>';
    openDlg(`<h2>🧺 Doma máme</h2>
      <p class="small mut" style="margin-top:4px">Podle toho recepty poznají, co chybí, a do nákupu dají jen to. Koupené věci z Nákupu se sem přidají samy. Základy (sůl, pepř, olej, cukr, mouka, ocet, kmín, majoránka, oregano, skořice) bereme jako doma – když dojdou, klepni u suroviny v receptu na „doma“.</p>
      <form id="pnF" class="row" style="gap:8px;margin-top:10px"><input class="inp grow" id="pnI" placeholder="Třeba rýže, vejce, mléko" autocomplete="off" maxlength="200"><button class="btn" type="submit">${ic('plus')} Přidat</button></form>
      <div class="rcpans" id="pnL" style="margin-top:12px">${draw()}</div>
      <div class="acts"><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      $('#pnF', d).onsubmit = e => { e.preventDefault(); const v = $('#pnI', d).value; v.split(/[,;\n]/).map(z => z.trim()).filter(Boolean).slice(0, 30).forEach(n => panSet(n, 1)); $('#pnI', d).value = ''; $('#pnL', d).innerHTML = draw(); };
      $('#pnL', d).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const v = pan()[b.dataset.k]; if (v) panSet(v.n, -1); $('#pnL', d).innerHTML = draw(); });
      setTimeout(() => $('#pnI', d).focus(), 60);
    }, 'Doma máme');
  }
  /* do hrnce: v aplikaci Monsieur Cuisine si člověk založí vlastní recept a vloží tyhle údaje; hrnec si ho stáhne sám */
  function mcText(r) {
    const k = servK(r), serv = r.serv ? Math.round(r.serv * k) : 0;
    return [r.title, [serv ? `${serv} ${r.unit || plural(serv, 'porce', 'porce', 'porcí')}` : '', r.time ? `${r.time} min` : ''].filter(Boolean).join(' · '), '', 'Suroviny:', ...(r.ing || []).map(l => '• ' + scaleLine(l, k)), '', 'Postup:', ...(r.mc || []).map((m, i) => `${i + 1}. ${m.x}${mcSet(m) ? `\n   ${mcSet(m)}` : ''}`)].join('\n');
  }
  function dlgMC(r) {
    const k = servK(r), serv = r.serv ? Math.round(r.serv * k) : 0;
    const blk = (lbl, val) => `<div class="mcblk"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><span class="small mut">${esc(lbl)}</span><button type="button" class="link" data-cp="${esc(val)}">${ic('copy')} Kopírovat</button></div><pre class="mcpre">${esc(val)}</pre></div>`;
    openDlg(`<h2>🤖 Do Monsieur Cuisine</h2>
      <p class="small mut" style="margin-top:4px">V aplikaci <b>Monsieur Cuisine</b> v telefonu (přihlášení účtem My Lidl) si založ vlastní recept a vlož do něj tyhle údaje – každý zvlášť tlačítkem Kopírovat. Hrnec si recept stáhne sám, jakmile je zapnutý a připojený k internetu.</p>
      ${blk('Název', r.title)}${blk('Porce a čas', [serv ? `${serv} ${r.unit || plural(serv, 'porce', 'porce', 'porcí')}` : '', r.time ? `${r.time} min` : ''].filter(Boolean).join(' · '))}${blk('Suroviny', (r.ing || []).map(l => scaleLine(l, k)).join('\n'))}
      ${(r.mc || []).map((m, i) => blk(`Krok ${i + 1}`, m.x + (mcSet(m) ? `\nNastavení: ${mcSet(m)}` : ''))).join('')}
      <div class="acts"><button class="btn ghost" id="mcAll">${ic('copy')} Zkopírovat celý recept</button>${navigator.share ? `<button class="btn ghost" id="mcSh">${ic('send')} Poslat do telefonu</button>` : ''}<button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      d.addEventListener('click', async e => { const b = e.target.closest('[data-cp]'); if (!b) return; toast((await copyText(b.dataset.cp)) ? 'Zkopírováno – vlož to do aplikace Monsieur Cuisine.' : 'Kopírování nejde – text označ a zkopíruj ručně.'); });
      $('#mcAll', d).onclick = async () => toast((await copyText(mcText(r))) ? 'Celý recept je zkopírovaný.' : 'Kopírování nejde – text označ a zkopíruj ručně.');
      const sh = $('#mcSh', d); if (sh) sh.onclick = async () => { try { await navigator.share({ title: r.title, text: mcText(r) }); } catch (er) { /* zrušeno */ } };
    }, 'Do Monsieur Cuisine');
  }
  function toShop(r) {
    const k = r.serv ? ((V.rcServ && V.rcServ.id === r.id ? V.rcServ.n : r.serv) / r.serv) : 1;
    let n = 0;
    for (const line of r.ing || []) { if (/^(sůl|pepř|špetka|voda)\b/i.test(line.trim())) continue; const res = Shop._.addItem('s', shopText(scaleLine(line, k))); if (res && res.it && !res.dup) n++; }
    toast(n ? `Na nákupním seznamu je ${n} ${plural(n, 'nová položka', 'nové položky', 'nových položek')}.` : 'Všechno už na seznamu je.');
  }
  function speak(r) {
    try {
      speechSynthesis.cancel();
      const L = (r.steps || []).length ? r.steps : (r.mc || []).map(m => m.x + (mcSay(m) ? '. Nastav ' + mcSay(m) + '.' : ''));
      L.forEach((s, i) => { const u = new SpeechSynthesisUtterance(`${i + 1}. ${s}`); u.lang = 'cs-CZ'; u.rate = 0.95; speechSynthesis.speak(u); });
    } catch (e) { toast('Tenhle prohlížeč neumí číst nahlas.'); }
  }
  const acts = {
    rcAdd: () => dlgEdit(null),
    rcOpen: el => { V.rcId = el.dataset.id; V.rcServ = null; if (V.tab !== 'recepty') { V.lang = 'hub'; V.tab = 'recepty'; render(); } else renderTab(); window.scrollTo(0, 0); },
    rcBack: () => { V.rcId = ''; try { speechSynthesis.cancel(); } catch (e) { /* nic */ } renderTab(); },
    rcF: el => { V.rcF = el.dataset.v; if (el.dataset.go || V.tab !== 'recepty') { V.lang = 'hub'; V.tab = 'recepty'; V.rcId = ''; render(); window.scrollTo(0, 0); } else renderTab(); },
    rcEdit: el => { const r = byId(el.dataset.id); if (r) dlgEdit(r); },
    rcCopy: el => { const r = byId(el.dataset.id); if (r) dlgEdit(Object.assign({}, r, { id: '', sb: false }), true); },
    rcFav: el => {
      const r = byId(el.dataset.id), p = CUR(); if (!r || !p) return;
      const on = !isFav(r, p.id), t = now();
      if (r.sb) {
        /* sbírku si oblíbit = uložit si ji do receptáře jako oblíbenou */
        const o = Object.assign({}, r, { id: 'rc-' + uid(), by: CURPID, createdAt: t, fav: { [p.id]: t }, unfav: {} }); delete o.sb;
        save(o, false); V.rcId = o.id; toast('Uloženo do receptáře mezi oblíbené ❤️'); renderTab(); return;
      }
      const o = JSON.parse(JSON.stringify(r)); o.fav = o.fav || {}; o.unfav = o.unfav || {};
      if (on) o.fav[p.id] = t; else o.unfav[p.id] = t;
      save(o, false); renderTab();
    },
    rcServ: el => { const r = byId(el.dataset.id); if (!r || !r.serv) return; const cur = V.rcServ && V.rcServ.id === r.id ? V.rcServ.n : r.serv, step = r.serv >= 10 ? Math.max(1, Math.round(r.serv / 4)) : 1; V.rcServ = { id: r.id, n: Math.max(1, Math.min(r.serv * 10, cur + (+el.dataset.d) * step)) }; renderTab(); },
    rcShop: el => { const r = byId(el.dataset.id); if (r) toShop(r); },
    rcRead: el => { const r = byId(el.dataset.id); if (r) speak(r); },
    rcToMed: el => { const r = byId(el.dataset.id); if (r) dlgToMed(r); },
    rcStacks: () => { V.lang = 'hub'; V.tab = 'recepty'; V.rcF = 'stack'; V.rcId = ''; render(); },
    rcMissing: el => { const r = byId(el.dataset.id); if (r) { missToShop(r); renderTab(); } },
    rcHave: el => {
      const r = byId(el.dataset.id), line = r && (r.ing || [])[+el.dataset.i]; if (!line) return;
      const nm = shopName(line).n || ingName(line) || line, st = ingState(line, ctxNow());
      panSet(nm, st === 'have' ? -1 : 1); renderTab();
      toast(st === 'have' ? `${cap1(nm)}: došlo – příště půjde do nákupu.` : `${cap1(nm)}: je doma.`);
    },
    rcCooked: el => { const r = byId(el.dataset.id); if (!r) return; const n = cookIt(r); renderTab(); toast(`Dobrou chuť! ${n ? 'Přání je splněné ✓' : 'Zapsáno, ať se to hned neopakuje.'}`); },
    rcWish: () => dlgWish(),
    rcWishR: el => { const r = byId(el.dataset.id); if (!r) return; const w = wishAdd(r.id, ''); renderTab(); if (w) toast(`Přání: ${r.title} 🙋 – ostatní ho uvidí v Receptáři.`); },
    rcVote: el => { const w = S.custom[el.dataset.id], p = CUR(); if (!w || !p) return; const t = now(); if (votesOf(w).includes(p.id)) w.unv = Object.assign({}, w.unv, { [p.id]: t }); else w.votes = Object.assign({}, w.votes, { [p.id]: t }); touch(w); renderTab(); },
    rcWishDone: el => { const w = S.custom[el.dataset.id]; if (!w) return; const r = w.rc ? byId(w.rc) : null; if (r) cookIt(r); else { w.done = now(); touch(w); } renderTab(); toast('Přání splněno ✓ Dobrou chuť!'); },
    rcWishDel: el => { const w = S.custom[el.dataset.id]; if (!w || !canDelW(w)) return; w.deleted = true; touch(w); renderTab(); toast('Přání smazáno.'); },
    rcPantry: () => dlgPantry(),
    rcMC: el => { const r = byId(el.dataset.id); if (r) dlgMC(r); }
  };
  /* hledání v receptáři: přepisuje jen seznam, ať pole neztratí kurzor */
  document.addEventListener('input', e => { if (e.target && e.target.id === 'rcQ') { V.rcQ = e.target.value; const L = $('#rcList'); if (L) L.innerHTML = listHTML(V.rcF || 'vse', V.rcQ); } });
  document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('.rcstep'); if (s) s.classList.toggle('done'); });
  BUS.addEventListener('priv', () => { if (V.tab === 'recepty' && CUR() && !$('#dlg').firstChild && !$('#layer').firstChild && !(document.activeElement && document.activeElement.id === 'rcQ')) renderTab(); });
  function homeInfo() {
    const n = shared().length + privs().length, tm = typeof Tema !== 'undefined' ? Tema.key(CUR()) : '', sez = tm ? SB.filter(r => r.tema === tm) : [];
    const w = liveWishes()[0];
    return { lines: [w ? { t: `🙋 ${wishTitle(w)} (${votesOf(w).map(id => S.profiles[id].name).join(', ')})`, hot: true } : null, sez.length ? { t: `Na svátky: ${sez[0].title}`, hot: !w } : null, { t: n ? `${n} ${plural(n, 'recept', 'recepty', 'receptů')} rodiny + sbírka` : 'Jídla, smoothie a stacky – i skryté' }].filter(Boolean).slice(0, 2) };
  }
  return { view, acts, homeInfo, all, byId, matches, SB, TEMA, CATS, pantryAdd: n => panSet(n, 1), wishes: liveWishes,
    _: { scaleLine, filtered, isFav, ingName, shopName, shopText, stems, ingState, ctxNow, suggest, parseMC, mcSet, mcText, panSet, panList, wishAdd, cookIt } };
})();
