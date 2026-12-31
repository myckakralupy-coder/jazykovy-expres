/* Rodinný expres – Domácí práce: co hlásí pračka, sušička a stroje v kuchyni.
   Kódy pračky a sušičky jsou tady: podle návodů Samsung WW80M6/WW90M6 (str. 28, 38 a 59 až 62) a LG řady RC8 (str. 30, 31, 35 a 36), vlastními slovy. Kódy trouby, myčky, desky a robota jsou v kuchdata.js.
   najdi(text) pozná kód i s překlepem (5 a S, 0 a O), hláskovaný hlasem („pět cé“) i popis slovy („neždímá“). displej(kód) ho nakreslí tak, jak svítí na stroji.
   s: p pračka, s sušička, t trouba, m myčka, d deska, r robot · u: doma zvládneš sám, zkus vypnout a zapnout, servis · sv: když se kód vrátí, volat servis
   k: kódy · re + vz: celá řada kódů podle vzoru a ukázka, jak vypadá · ob: obrázek místo kódu · jm: co svítí nebo co se děje, když to není kód · zk: v seznamu ukázat jen první dva kódy */
'use strict';
const DomKody = (() => {
  const TRI = 'Pračka teď tři minuty vypouští vodu a vypínač nereaguje. To je v pořádku.';
  const ZNOVU = ['Vypni pračku a minutu počkej.', 'Zapni ji a pusť program znovu.'], VEN = ['Vypni sušičku a vytáhni ji ze zásuvky.', 'Zavolej servis LG a řekni jim ten kód.'];
  const KODY = [
    /* ---------- pračka ---------- */
    { id: 'p4c', s: 'p', k: ['4C'], u: 'doma', sv: 1, n: 'Neteče voda', t: 'Pračka čeká na vodu, ale žádná nejde.', kr: ['Otevři naplno kohoutek, na kterém je hadice.', 'Prohlédni hadici. Nesmí být zlomená, ucpaná ani zamrzlá.', 'Pusť vodu jinde v bytě. Když sotva teče, počkej, až bude tlak.', 'Zavři kohoutek a vyčisti sítko na přívodu vody.', 'Otevři kohoutek a pusť program znovu.'], p: TRI, w: 'voda neteče nejde nenapouští nebere nenateče napouštění kohoutek přívod tlak sítko' },
    { id: 'p5c', s: 'p', k: ['5C'], u: 'doma', sv: 1, n: 'Neodtéká voda', t: 'Voda zůstala v bubnu a pračka ji nedostane ven.', kr: ['Narovnej odtokovou hadici. Nesmí být zlomená, ucpaná ani zamrzlá.', 'Zkontroluj, že její konec sedí pořádně v odpadu.', 'Vytáhni pračku ze zásuvky a horkou vodu nech vychladnout.', 'Vyčisti filtr dole za malými dvířky. Podlož ručník, poteče voda.', 'Pusť Vypustit a ždímat.'], w: 'voda neodtéká nevypouští nevypustila zůstala stojí plný buben vypouštění odpad odtok filtr čerpadlo mince' },
    { id: 'pub', s: 'p', k: ['UB'], al: ['UE'], u: 'doma', n: 'Prádlo je nakřivo', t: 'Prádlo se stočilo na jednu stranu, takže pračka nemůže pořádně ždímat.', kr: ['Otevři dvířka a prádlo v bubnu rozlož.', 'Peruješ jen župan nebo jedny džíny? Přidej pár menších kusů.', 'Zkontroluj, že pračka stojí rovně a nekývá se.', 'Pusť Vypustit a ždímat.'], w: 'neždímá neodstředí nevyždímala odstředění ždímání mokré skáče třese kýve hýbe vibruje duní bouchá nevyvážené' },
    { id: 'pdc', s: 'p', k: ['DC'], u: 'doma', n: 'Dvířka nejsou zavřená', t: 'Pračka se nerozjede, protože dvířka nedoléhají.', kr: ['Otevři dvířka a podívej se, jestli v nich není skřípnuté prádlo.', 'Zavři je, až cvaknou.', 'Pusť program znovu.'], w: 'dvířka dveře otevřená nezavřená zavřít nedovřená nejdou zavřít skřípnuté' },
    { id: 'pddc', s: 'p', k: ['DDC'], u: 'doma', n: 'Malá dvířka se otevřela', t: 'Někdo otevřel malá dvířka na přidání prádla a nezmáčkl předtím Start/Pauza.', kr: ['Chceš něco přidat? Vlož to dovnitř.', 'Malá dvířka pořádně domáčkni.', 'Podrž Start/Pauza, dokud se pračka nerozjede.'], p: 'Příště nejdřív zmáčkni Start/Pauza a teprve potom otevři.', w: 'malá dvířka přidat prádlo add door addwash okýnko' },
    { id: 'psud', s: 'p', k: ['SUD'], u: 'doma', n: 'Moc pěny', t: 'V bubnu je víc pěny, než pračka zvládne.', kr: ['Počkej. Pračka pěnu sama srazí a pojede dál.', 'Zůstala pěna na prádle? Pusť Máchání a ždímání.'], p: 'Příště dej míň prostředku.', w: 'pěna pění pěny moc prostředku prášku gelu bubliny' },
    { id: 'plc', s: 'p', k: ['LC', 'LC1'], al: ['LE'], u: 'doma', sv: 1, n: 'Potíž s odtokovou hadicí', t: 'Voda možná odtéká jinudy, než má.', kr: ['Podívej se, jestli pod pračkou není voda. Když je, zavři kohoutek.', 'Zkontroluj, že konec odtokové hadice sedí správně v odpadu.', 'Hadice nesmí být ucpaná ani zlomená.', 'Pusť program znovu.'], p: TRI, b: 'Je na zemi louže? Na zásuvku nesahej a nejdřív vypni jistič.', w: 'voda teče uniká vytekla vytopila louže podlaha hadice odtok kape' },
    { id: 'poc', s: 'p', k: ['OC'], u: 'zkus', sv: 1, n: 'Moc vody', t: 'V pračce je víc vody, než má být.', kr: ['Pusť Vypustit a ždímat.', 'Potom dej program znovu.'], b: 'Teče voda ven? Zavři kohoutek. V louži na zásuvku nesahej a nejdřív vypni jistič.', w: 'voda přetekla přeteče moc vody plná' },
    { id: 'p4c2', s: 'p', k: ['4C2'], u: 'doma', n: 'Hadice je na teplé vodě', t: 'Hadice na studenou vodu je nejspíš přišroubovaná na kohoutku s teplou.', kr: ['Zavři oba kohoutky.', 'Přišroubuj hadici na kohoutek se studenou vodou a pořádně ji dotáhni.', 'Otevři kohoutky a pusť program znovu.'], p: 'V teplé vodě by se některé prádlo mohlo zdeformovat.', w: 'teplá horká voda hadice kohoutek přehozené zapojení' },
    { id: 'pdc1', s: 'p', k: ['DC1'], u: 'zkus', sv: 1, n: 'Zámek velkých dvířek', t: 'Zámek dvířek se nezamkl nebo neodemkl, jak měl.', kr: ZNOVU, w: 'zámek dvířka dveře nejdou otevřít neotevře zamčené zaseknuté neodemkne' },
    { id: 'pdc3', s: 'p', k: ['DC3'], u: 'zkus', sv: 1, n: 'Zámek malých dvířek', t: 'Zámek malých dvířek na přidání prádla nefunguje, jak má.', kr: ZNOVU, w: 'zámek malá dvířka přidat add door addwash' },
    { id: 'phc', s: 'p', k: ['HC'], u: 'zkus', sv: 1, n: 'Ohřev vody', t: 'Pračka hlídá, jestli se voda moc nehřeje, a něco se jí nezdá.', kr: ZNOVU, w: 'ohřev topení netopí studená horká voda teplota topné těleso' },
    { id: 'puc', s: 'p', k: ['UC'], u: 'zkus', sv: 1, n: 'Kolísá elektřina', t: 'Pračka dostává moc vysoké nebo moc nízké napětí.', kr: ['Zkontroluj, že je zástrčka pořádně v zásuvce.', 'Zapoj pračku rovnou do zdi, ne přes prodlužovačku.', 'Pusť program znovu.'], w: 'elektřina proud napětí zásuvka zástrčka jistič' },
    { id: 'p3c', s: 'p', k: ['3C'], u: 'zkus', sv: 1, n: 'Motor', t: 'Pračka má potíž s motorem, který točí bubnem.', kr: ZNOVU, w: 'motor netočí buben neroztočí' },
    { id: 'p3cp', s: 'p', k: ['3CP'], u: 'zkus', sv: 1, n: 'Motor pulzátoru', t: 'Potíž je v pulzátoru. To je kotouč v bubnu s vlastním motorem.', kr: ZNOVU, w: 'motor pulzátor' },
    { id: 'p1c', s: 'p', k: ['1C'], u: 'zkus', sv: 1, n: 'Čidlo hladiny vody', t: 'Pračka nepozná, kolik vody má v bubnu.', kr: ZNOVU, p: TRI, w: 'čidlo hladina voda senzor' },
    { id: 'p8c', s: 'p', k: ['8C'], u: 'zkus', sv: 1, n: 'Čidlo otřesů', t: 'Nefunguje čidlo, které hlídá, jak se pračka třese.', kr: ZNOVU, w: 'čidlo otřesy vibrace senzor' },
    { id: 'pac', s: 'p', k: ['AC'], u: 'zkus', sv: 1, n: 'Elektronika', t: 'Dvě části elektroniky uvnitř pračky se spolu nedomluvily.', kr: ZNOVU, w: 'elektronika deska spojení' },
    { id: 'pac6', s: 'p', k: ['AC6'], u: 'zkus', sv: 1, n: 'Elektronika motoru', t: 'Řídicí deska se nedomluvila s elektronikou, která řídí motor.', kr: ['Chvíli počkej. Někdy se to spraví samo.', 'Když ne, vypni pračku a minutu počkej.', 'Zapni ji a pusť program znovu.'], w: 'elektronika deska motor měnič' },
    { id: 'pbub', s: 'p', ob: 'buben', k: [], jm: 'Čištění bubnu', u: 'doma', n: 'Čas vyčistit buben', t: 'Pračka si o to řekne po čtyřiceti praních.', kr: ['Vyndej z bubnu všechno.', 'Nedávej žádný prostředek.', 'Pusť program Čištění bubnu.'], w: 'čištění bubnu drum clean eco svítí připomíná smrdí zápach' },
    /* ---------- sušička ---------- */
    { id: 'skap', s: 's', ob: 'kapka', k: [], jm: 'Kapka', u: 'doma', n: 'Plná nádržka na vodu', t: 'Svítí kapka a sušička pípá. Vylij vodu nejpozději do hodiny.', kr: ['Vytáhni nádržku na vodu.', 'Vylij ji do umyvadla.', 'Zasuň ji zpátky.', 'Zmáčkni Start/Pauza.'], p: 'Vylévej ji po každém sušení. S plnou nádržkou suší hůř.', w: 'kapka voda nádržka nádobka nádoba plná vylít svítí pípá ikona empty water' },
    { id: 'sfil', s: 's', ob: 'filtr', k: [], jm: 'Filtr', u: 'doma', n: 'Zanesené filtry', t: 'Svítí filtr a sušička pípá.', kr: ['Vytáhni oba filtry a sundej z nich chlupy.', 'Opláchni je vlažnou vodou.', 'Nech je úplně uschnout. S mokrými sušička nejede.', 'Vrať je zpátky oba.'], w: 'filtr filtry sítko chlupy prach vyčistit svítí pípá ikona clean filter' },
    { id: 'sde', s: 's', k: ['DE'], u: 'doma', sv: 1, n: 'Dvířka nejsou zavřená', t: 'Dvířka se otevřela za chodu, nebo nejsou dovřená.', kr: ['Podívej se, jestli ve dvířkách není skřípnuté prádlo.', 'Zavři je, až cvaknou.', 'Zmáčkni Start/Pauza.'], w: 'dvířka dveře otevřená nezavřená zavřít nedovřená skřípnuté' },
    { id: 'soe', s: 's', k: ['OE'], u: 'servis', n: 'Čerpadlo vody, nebo mráz', t: 'Buď neběží čerpadlo na vodu, nebo je v místnosti pod nulou.', kr: ['Je v místnosti mráz? Sušička potřebuje 5 až 35 °C. Počkej, až se tam oteplí.', 'Je tam teplo? Vytáhni sušičku ze zásuvky.', 'Zavolej servis LG a řekni jim ten kód.'], w: 'čerpadlo voda mráz zima studeno sklep garáž teplota' },
    { id: 'sle1', s: 's', k: ['LE1'], u: 'zkus', n: 'Motor se zastavil', t: 'Motor, který točí bubnem, se najednou zastavil.', kr: ['Vyndej část prádla. Možná ho je víc, než program dovolí.', 'Zkus to znovu.', 'Vrátil se kód? Vytáhni sušičku ze zásuvky a zavolej servis LG.'], w: 'motor netočí buben přeplněná moc prádla' },
    { id: 'sf1', s: 's', k: ['F1'], u: 'servis', n: 'Moc horký buben', t: 'Teplota v bubnu prudce vyletěla.', kr: VEN, b: 'Cítíš kouř nebo vidíš oheň? Dvířka nech zavřená, odejdi a volej 150.', w: 'horko přehřátí přehřála teplota kouř smrdí spálenina pálí' },
    { id: 'ste', s: 's', k: ['TE1', 'TE2'], u: 'servis', n: 'Čidlo teploty', t: 'Čidlo, které v sušičce měří teplo, přestalo fungovat.', kr: VEN, w: 'čidlo teplota senzor teploměr' },
    { id: 'sle2', s: 's', k: ['LE2', 'AE'], u: 'servis', n: 'Kompresor se zastavil', t: 'Zastavil se kompresor, který v sušičce dělá teplo.', kr: VEN, w: 'kompresor netopí studená nesuší tepelné čerpadlo' },
    { id: 'sde4', s: 's', k: ['DE4'], u: 'servis', n: 'Čidlo dvířek', t: 'Sušička nepozná, jestli jsou dvířka zavřená.', kr: VEN, w: 'čidlo dvířka dveře spínač' }
  ].concat(KuchData.KODY);
  const STROJ = Object.assign({ p: ['Pračka', 'Samsung', ''], s: ['Sušička', 'LG', ''] }, KuchData.STROJ), PORADI = Object.keys(STROJ), UROV = { doma: 'Zvládneš', zkus: 'Restart', servis: 'Servis' };

  /* ===================== displej ze sedmi čárek ===================== */
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', A: 'abcefg', B: 'cdefg', C: 'adef', D: 'bcdeg', E: 'adefg', F: 'aefg', H: 'bcefg', L: 'def', O: 'abcdef', P: 'abefg', S: 'acdfg', T: 'defg', U: 'bcdef', u: 'cde', R: 'eg', '⊔': 'bdfg' };
  const CARA = { a: 'M9 4h22l-5 6H14z', b: 'M33 6v25l-3 3-4-4V12z', c: 'M33 64V39l-3-3-4 4v18z', d: 'M9 66h22l-5-6H14z', e: 'M7 64V39l3-3 4 4v18z', f: 'M7 6v25l3 3 4-4V12z', g: 'M11 35l4-4h10l4 4-4 4H15z' };
  const cr = (d, w) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w || 5}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const OBR = { kapka: '<path d="M30 6c8 12 13 19 13 26a13 13 0 0 1-26 0c0-7 5-14 13-26z"/>' + cr('M8 42v14h44V42', 6), filtr: cr('M10 12h40l-6 46H16z', 6) + cr('M15 26h30M17 40h26M25 14l2 42M35 14l-2 42', 4), buben: '<circle cx="30" cy="35" r="25" fill="none" stroke="currentColor" stroke-width="6"/><path d="M30 20l4 11 11 4-11 4-4 11-4-11-11-4 11-4z"/>',
    klic: '<circle cx="17" cy="35" r="11" fill="none" stroke="currentColor" stroke-width="6"/>' + cr('M28 35h26M46 35v11M54 35v8', 6), text: cr('M8 20h44M8 35h44M8 50h26', 6), nic: cr('M10 14h40v42H10z', 5) + cr('M30 26v14M30 48v.5', 6), kour: cr('M16 58c-8-12 8-16 0-28s6-14 2-22M32 58c-8-12 8-16 0-28s6-14 2-22M48 58c-8-12 8-16 0-28s6-14 2-22', 5),
    sul: cr('M40 18c-3-6-20-7-20 3 0 11 22 6 22 18 0 11-21 11-24 2', 6) + cr('M8 54c8 8 34 8 43-2M51 52l-9-3M51 52l-1 9', 4), lest: cr('M30 8v54M7 22l46 26M53 22L7 48', 6), kohout: cr('M10 26h26q10 0 10 12M22 26V14M12 12h20', 7) + '<path d="M46 46c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/>',
    kapka1: '<path d="M30 8c10 15 17 24 17 33a17 17 0 0 1-34 0c0-9 7-18 17-33z" fill="none" stroke="currentColor" stroke-width="5"/>', ctyr: '<circle cx="20" cy="25" r="10"/><circle cx="40" cy="25" r="10"/><circle cx="20" cy="45" r="10"/><circle cx="40" cy="45" r="10"/>', pauza: cr('M10 28h40v24q0 6-6 6H16q-6 0-6-6zM4 28h52M22 18c-3-4 3-6 0-11M38 18c-3-4 3-6 0-11', 5) + cr('M25 36v14M35 36v14', 5), kruh: '<circle cx="30" cy="35" r="22" fill="none" stroke="currentColor" stroke-width="6" stroke-dasharray="14 9"/><circle cx="30" cy="35" r="9"/>' };
  function displej(k, ob) {
    if (ob) return `<svg class="dpsg" viewBox="0 0 60 70" aria-hidden="true" fill="currentColor">${OBR[ob] || OBR.nic}</svg>`;
    const Z = k === 'SUD' ? ['S', 'u', 'D'] : k.split(''); let x = 0;
    const H = Z.map(z => { const x0 = x, tec = z === ':'; x += tec ? 20 : 40; if (tec) return `<g transform="translate(${x0 + 4})"><path d="M2 20h8v8H2zM0 44h8v8H0z"/></g>`; const on = SEG[z] || SEG[z.toUpperCase()] || ''; return `<g transform="translate(${x0})">${Object.entries(CARA).map(([s, d]) => `<path d="${d}"${on.includes(s) ? '' : ' opacity=".09"'}/>`).join('')}</g>`; }).join('');
    return `<svg class="dpsg" viewBox="0 0 ${x + 4} 70" aria-hidden="true" fill="currentColor"><g transform="translate(7) skewX(-5)">${H}</g></svg>`;
  }
  const jmeno = x => x.zk ? `${x.k[0]} a další` : x.jm2 ? 'Symbol hrnce' : x.k.length ? x.k.map(naDis).join(', ') : x.jm;
  /* jak kód opravdu svítí: pračka i sušička umí jen některá písmena, proto dE, tE1, Sud */
  function naDis(k) { return k === 'SUD' ? 'Sud' : /^[DT]E/.test(k) ? k[0].toLowerCase() + k.slice(1) : k; }

  /* ===================== hledání ===================== */
  const bez = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const HLAS = { nula: '0', jedna: '1', jednicka: '1', dva: '2', dve: '2', dvojka: '2', tri: '3', trojka: '3', ctyri: '4', ctyrka: '4', pet: '5', petka: '5', sest: '6', sestka: '6', sedm: '7', osm: '8', osmicka: '8', devet: '9', be: 'B', becko: 'B', ce: 'C', cecko: 'C', de: 'D', decko: 'D', ef: 'F', ha: 'H', hacko: 'H', el: 'L', pe: 'P', es: 'S', te: 'T', tecko: 'T', acko: 'A', ecko: 'E', ocko: 'O', ucko: 'U', er: 'ER', jedenact: '11', dvanact: '12', trinact: '13', ctrnact: '14', patnact: '15', sestnact: '16', sedmnact: '17', osmnact: '18', devatenact: '19', dvacet: '20', jednadvacet: '21', dvaadvacet: '22', triadvacet: '23', ctyriadvacet: '24', petadvacet: '25', sestadvacet: '26', sedmadvacet: '27', osmadvacet: '28', devetadvacet: '29', tricet: '30' };
  const VATA = new Set('chyba chybu chyby chybovy kod kody error err hlasi hlasila hlaseni hlasit pise ukazuje ukazala sviti blika displej displeji obrazovce mam mi na to se je co znamena znamenaji nam nova nase moje ta ten tam tady stale porad pak uz pri po ze nejak proc kdyz jak'.split(' '));
  const kost = s => s.toUpperCase().replace(/[^A-Z0-9⊔]/g, '').replace(/O/g, '0').replace(/S/g, '5').replace(/I/g, '1').replace(/B/g, '8').replace(/Z/g, '2').replace(/G/g, '6');
  const PODOB = { CE: .5, D0: .5, '1L': .4, '0U': .6, '4A': .5, '38': .5, '56': .5, '68': .5, '17': .4, '7L': .6, '0C': .7, AH: .6, EF: .5 };
  const cena = (a, b) => (a === b ? 0 : PODOB[a + b] || PODOB[b + a] || 2);
  const SEN = KODY.map(x => ({ x, k: x.k.map(kost), re: x.re ? new RegExp(x.re) : null, al: (x.al || []).map(kost), n: bez(x.n + ' ' + (x.w || '') + ' ' + (x.jm || '')), t: bez(x.t + ' ' + x.kr.join(' ')) }));
  /* potíže bez kódu (domdata.js), ať je okénko najde taky */
  const POT = DomData.NEH.map((x, i) => ({ x: { neh: i, n: x.n, s: x.s || '' }, k: [], al: [], n: bez(x.n + ' ' + (x.w || '')), t: bez(x.k.join(' ')) })).concat(KuchData.POT.map(x => ({ x: { pot: x.id, n: x.n, s: x.s }, k: [], al: [], n: bez(x.n + ' ' + (x.w || '')), t: bez(x.k.join(' ')) }))), VSE = SEN.concat(POT);
  function podleKodu(c, st) {
    const q = kost(c), o = { presne: [], zacina: [], podobne: [] }, rada = []; if (!q) return o;
    for (const z of SEN) { if (st && z.x.s !== st) continue;
      if (z.k.includes(q)) o.presne.push(z.x); else if (z.re && z.re.test(q)) rada.push(z.x); else if (z.k.some(k => k.startsWith(q))) o.zacina.push(z.x);
      else { let m = 9; for (const k of z.k) if (k.length === q.length) m = Math.min(m, [...k].reduce((s, ch, i) => s + cena(ch, q[i]), 0)); if (z.al.includes(q)) m = 0; if (m <= (q.length > 1 ? .9 : 0)) o.podobne.push([m, z.x]); } }
    o.podobne = o.podobne.sort((a, b) => a[0] - b[0]).map(a => a[1]); if (rada.length && !o.presne.length) o.presne = rada; return o;
  }
  /* vrátí { presne, zacina, podobne, slova, stroj, kod }: přesně tenhle kód, kódy se stejným začátkem, kódy podobné na pohled, shoda podle popisu, který stroj a co se četlo jako kód */
  const SLST = [['p', /^(prack|samsung)/], ['s', /^(susic|lg$)/], ['t', /^(troub|siemens)/], ['m', /^(myck|mycce|bosch)/], ['d', /^(desk|desce|varn|plotn|indukc|faber|sporak)/], ['r', /^(robot|mons|monz|cuisine|kuchynsk)/]];
  function najdi(txt, jenS) {
    const vse = bez(txt).replace(/dvacet (jedna|jednicka|dva|dve|tri|ctyri|pet|sest|sedm|osm|devet)(?![a-z])/g, (_, z) => '2' + HLAS[z]).split(/[^a-z0-9]+/).filter(Boolean); let st = jenS || '';
    const T = vse.filter(t => { for (const [k, re] of SLST) if (re.test(t)) { st = jenS || k; return false; } return !VATA.has(t); });
    const o = { presne: [], zacina: [], podobne: [], slova: [], stroj: st, kod: '', prazdne: !T.length }; if (!T.length) return o;
    const jeKod = t => /^[a-z0-9]{1,3}$/.test(t) || /^(e[a-z]?)?\d{2,4}$/.test(t) || t in HLAS, slova = T.filter(t => t.length > 2 && !(t in HLAS) && !/^(e[a-z]?)?\d{2,4}$/.test(t) && !(T.length === 1 && t.length === 3 && (/\d/.test(t) || SEN.some(z => z.k.some(k => k.startsWith(kost(t)))))));
    const kand = slova.length ? T.concat(T.slice(1).map((t, i) => T[i] + t)).filter(t => /^[a-z0-9]{2,5}$/.test(t) && /[a-z]/.test(t) && SEN.some(z => z.k.includes(kost(t)))) : T.every(jeKod) ? [T.join(''), T.map(t => HLAS[t] || t).join('')] : [];
    for (const c of kand) { if (c.length > 6) continue; const r = podleKodu(c, st); o.kod = o.kod || c.toUpperCase(); if (r.presne.length || r.zacina.length) { Object.assign(o, r); o.kod = c.toUpperCase(); break; } if (!o.podobne.length) o.podobne = r.podobne; }
    /* popis slovy: kmen slova, ať sedí i jiný pád */
    if (slova.length) {
      const M = VSE.filter(z => !st || !z.x.s || z.x.s === st), sk = M.map(() => 0);
      for (const t of slova) { const re = new RegExp('(^|[^a-z])' + t.slice(0, t.length > 6 ? t.length - 2 : t.length > 4 ? t.length - 1 : t.length)), cele = new RegExp('(^|[^a-z])' + t + '([^a-z]|$)'), h = M.map(z => (cele.test(z.n) ? 3.6 : re.test(z.n) ? 3 : re.test(z.t) ? 1 : 0)), kolik = h.filter(Boolean).length; if (kolik) h.forEach((x, i) => { sk[i] += x / Math.sqrt(kolik); }); } /* běžná slova jako prádlo nebo voda váží míň */
      const m = Math.max(0, ...sk); if (m) o.slova = M.map((z, i) => [sk[i], z.x]).filter(a => a[0] >= m * .6 && !o.presne.includes(a[1])).sort((a, b) => b[0] - a[0]).slice(0, 6).map(a => a[1]);
    }
    return o;
  }
  const podleId = id => KODY.find(x => x.id === id);
  return { KODY, STROJ, PORADI, UROV, displej, naDis, jmeno, najdi, podleId, bez, _: { podleKodu, kost } };
})();
