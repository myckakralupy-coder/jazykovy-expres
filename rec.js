/* Rodinný expres – Receptář: jídla, snídaně, smoothie, dezerty a stacky (kombinace vitamínů a doplňků).
   Sdílené recepty jsou v rodinných datech (S.custom, t: 'rc', for: 'all') – vidí je každý s právem Receptář.
   Skryté recepty („jen pro mě“) jsou v soukromém úložišti účtu (Priv, druh 'recepty') – nevidí je nikdo jiný.
   Sbírka (sb-…) je součást aplikace: dá se uložit do receptáře a upravit. Stack jde jedním klepnutím přidat do rozvrhu léků.
   Suroviny jdou na nákupní seznam (přepočtené na zvolený počet porcí). */
'use strict';
const Rec = (() => {
  const CATS = [['jidlo', 'Jídla', '🍲'], ['snidane', 'Snídaně', '🥣'], ['smoothie', 'Smoothie', '🥤'], ['dezert', 'Dezerty', '🍪'], ['stack', 'Stacky', '💊'], ['napoj', 'Nápoje', '🍵'], ['jine', 'Ostatní', '📝']];
  const CN = Object.fromEntries(CATS.map(c => [c[0], c]));
  const EMO = ['🍲', '🥣', '🥤', '🍝', '🥗', '🍗', '🐟', '🥘', '🍕', '🥞', '🍪', '🎂', '🍰', '🍵', '💊', '🌿', '🎄', '🐣', '🎃', '❤️', '🔥'];
  const TEMA = { vanoce: 'Vánoce', velikonoce: 'Velikonoce', halloween: 'Halloween', valentyn: 'Valentýn', carodejnice: 'Čarodějnice', dendeti: 'Den dětí', masopust: 'Masopust', martin: 'Svatý Martin', matky: 'Den matek' };
  const STACK_NOTE = 'Příklad pro dospělé. Množství vždy podle obalu; dětem, těhotným a při lécích jen po poradě s lékařem.';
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
      if (f && f.startsWith('tema:')) return r.tema === f.slice(5) || (r.tags || []).some(t => norm(t) === norm(TEMA[f.slice(5)] || ''));
      return !f || f === 'vse' || r.cat === f;
    }).filter(r => matches(r, q)).sort((a, b) => (isFav(b, p && p.id) - isFav(a, p && p.id)) || (a.sb - b.sb) || String(a.title).localeCompare(String(b.title), 'cs'));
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
    return `<button class="rccard" data-act="rcOpen" data-id="${esc(r.id)}"><span class="rcemo" aria-hidden="true">${esc(r.emo || c[2])}</span><span class="grow"><b>${esc(r.title)}</b><span class="small mut">${esc([c[1], meta].filter(Boolean).join(' · '))}</span>${(r.tags || []).length ? `<span class="rctags">${r.tags.slice(0, 3).map(t => `<i>${esc(t)}</i>`).join('')}</span>` : ''}</span><span class="rcbadges">${r.priv ? `<span title="Skrytý – vidíš jen ty">${ic('lock')}</span>` : ''}${p && isFav(r, p.id) ? '<span title="Oblíbený">❤️</span>' : ''}${r.sb ? '<span class="small mut">sbírka</span>' : ''}</span></button>`;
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
    const chips = [['vse', 'Vše'], ...CATS.filter(c => c[0] !== 'jine').map(c => [c[0], c[1]]), ['fav', '❤️ Oblíbené'], ...(Priv.ready() ? [['moje', '🔒 Skryté']] : []), ...(tm && TEMA[tm] && SB.some(r => r.tema === tm) ? [['tema:' + tm, TEMA[tm]]] : [])];
    return `<section class="lkhead"><h1 class="grow">Receptář</h1><button class="btn sm" data-act="rcAdd">${ic('plus')} Přidat recept</button></section>
      <div class="rcsearch">${ic('search')}<input class="inp" id="rcQ" type="search" placeholder="Hledat recept nebo surovinu…" value="${esc(q)}" autocomplete="off" aria-label="Hledat v receptáři"></div>
      <div class="seg rcfl" role="group" aria-label="Druh">${chips.map(([k, l]) => `<button data-act="rcF" data-v="${esc(k)}" aria-pressed="${k === f}">${esc(l)}</button>`).join('')}</div>
      <div id="rcList">${listHTML(f, q)}</div>`;
  }
  function detailHTML(r) {
    const p = CUR(), c = CN[r.cat] || CN.jine, serv = r.serv ? (V.rcServ && V.rcServ.id === r.id ? V.rcServ.n : r.serv) : 0, k = r.serv ? serv / r.serv : 1;
    const shopOk = typeof Shop !== 'undefined' && Shop.joined && Acct.can('nakup') && (r.ing || []).length;
    let h = `<section class="rchead"><button class="icon-btn" data-act="rcBack" aria-label="Zpět na receptář">${ic('back')}</button><span class="rcemo big" aria-hidden="true">${esc(r.emo || c[2])}</span><div class="grow"><h1>${esc(r.title)}</h1><p class="small mut">${esc([c[1], r.time ? `${r.time >= 60 ? Math.floor(r.time / 60) + ' h ' + (r.time % 60 ? (r.time % 60) + ' min' : '') : r.time + ' min'}` : '', r.priv ? 'skrytý – vidíš jen ty' : r.sb ? 'ze sbírky aplikace' : r.by && S.profiles[r.by] ? 'přidal(a) ' + S.profiles[r.by].name : ''].filter(Boolean).join(' · '))}</p></div></section>`;
    h += `<div class="row wrap rcacts"><button class="pill" data-act="rcFav" data-id="${esc(r.id)}" aria-pressed="${p && isFav(r, p.id)}">${p && isFav(r, p.id) ? '❤️ Oblíbený' : '🤍 Oblíbit'}</button>${shopOk ? `<button class="pill" data-act="rcShop" data-id="${esc(r.id)}">${ic('cart')} Na nákup</button>` : ''}${'speechSynthesis' in window && (r.steps || []).length ? `<button class="pill" data-act="rcRead" data-id="${esc(r.id)}">${ic('speaker')} Přečíst postup</button>` : ''}${canEdit(r) ? `<button class="pill" data-act="rcEdit" data-id="${esc(r.id)}">${ic('edit')} Upravit</button>` : `<button class="pill" data-act="rcCopy" data-id="${esc(r.id)}">${ic('copy')} ${r.sb ? 'Uložit do receptáře' : 'Udělat kopii'}</button>`}</div>`;
    if (r.cat === 'stack') {
      h += `<section class="sec"><h2 class="lkh">Co se bere</h2><div class="lklist">${(r.stack || []).map(s => `<div class="lkrow static"><span class="lkic">${ic('pill')}</span><span class="grow"><b>${esc(s.name)}</b><span class="small mut">${esc([s.dose, s.tm ? s.tm.replace(/^0/, '') : '', typeof Lek !== 'undefined' && s.w ? ({ jidlo: 's jídlem', tuk: 's jídlem s tukem', nalacno: 'nalačno' })[s.w] || '' : ''].filter(Boolean).join(' · '))}</span></span></div>`).join('')}</div>
        <p class="small note-box" style="margin-top:10px">${esc(STACK_NOTE)}</p>
        ${typeof Lek !== 'undefined' && Acct.can('leky', p) ? `<button class="btn wide" data-act="rcToMed" data-id="${esc(r.id)}" style="margin-top:12px">${ic('plus')} Přidat do rozvrhu léků</button>` : ''}</section>`;
    } else {
      if ((r.ing || []).length) h += `<section class="sec"><div class="row" style="justify-content:space-between;align-items:center;gap:10px"><h2 class="lkh">Suroviny</h2>${r.serv ? `<div class="rcserv" role="group" aria-label="Počet porcí"><button class="icon-btn" data-act="rcServ" data-id="${esc(r.id)}" data-d="-1" aria-label="Méně">−</button><b>${serv} ${esc(r.unit || plural(serv, 'porce', 'porce', 'porcí'))}</b><button class="icon-btn" data-act="rcServ" data-id="${esc(r.id)}" data-d="1" aria-label="Víc">+</button></div>` : ''}</div><ul class="rcing">${r.ing.map((x, i) => `<li><label><input type="checkbox" data-rci="${i}"> <span>${esc(scaleLine(x, k))}</span></label></li>`).join('')}</ul></section>`;
      if ((r.steps || []).length) h += `<section class="sec"><h2 class="lkh">Postup</h2><ol class="rcsteps">${r.steps.map(x => `<li><button type="button" class="rcstep">${esc(x)}</button></li>`).join('')}</ol></section>`;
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
  function toShop(r) {
    const k = r.serv ? ((V.rcServ && V.rcServ.id === r.id ? V.rcServ.n : r.serv) / r.serv) : 1;
    let n = 0;
    for (const line of r.ing || []) { if (/^(sůl|pepř|špetka|voda)\b/i.test(line.trim())) continue; const res = Shop._.addItem('s', scaleLine(line, k)); if (res && res.it && !res.dup) n++; }
    toast(n ? `Na nákupním seznamu je ${n} ${plural(n, 'nová položka', 'nové položky', 'nových položek')}.` : 'Všechno už na seznamu je.');
  }
  function speak(r) {
    try {
      speechSynthesis.cancel();
      (r.steps || []).forEach((s, i) => { const u = new SpeechSynthesisUtterance(`${i + 1}. ${s}`); u.lang = 'cs-CZ'; u.rate = 0.95; speechSynthesis.speak(u); });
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
    rcStacks: () => { V.lang = 'hub'; V.tab = 'recepty'; V.rcF = 'stack'; V.rcId = ''; render(); }
  };
  /* hledání v receptáři: přepisuje jen seznam, ať pole neztratí kurzor */
  document.addEventListener('input', e => { if (e.target && e.target.id === 'rcQ') { V.rcQ = e.target.value; const L = $('#rcList'); if (L) L.innerHTML = listHTML(V.rcF || 'vse', V.rcQ); } });
  document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('.rcstep'); if (s) s.classList.toggle('done'); });
  BUS.addEventListener('priv', () => { if (V.tab === 'recepty' && CUR() && !$('#dlg').firstChild && !$('#layer').firstChild && !(document.activeElement && document.activeElement.id === 'rcQ')) renderTab(); });
  function homeInfo() {
    const n = shared().length + privs().length, tm = typeof Tema !== 'undefined' ? Tema.key(CUR()) : '', sez = tm ? SB.filter(r => r.tema === tm) : [];
    return { lines: [sez.length ? { t: `Na svátky: ${sez[0].title}`, hot: true } : null, { t: n ? `${n} ${plural(n, 'recept', 'recepty', 'receptů')} rodiny + sbírka` : 'Jídla, smoothie a stacky – i skryté' }].filter(Boolean) };
  }
  return { view, acts, homeInfo, all, byId, matches, SB, TEMA, CATS, _: { scaleLine, filtered, isFav } };
})();
