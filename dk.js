'use strict';
/* ---------- Dárkovník: tipy na dárky pro lidi, na kterých vám záleží ----------
   Každý přihlášený má svoje lidi a svoje tipy; ostatní z rodiny je nevidí (server je vydá jen jeho relaci).
   Společní lidé: koho sdílíte s druhým rodičem (třeba děti), toho máte oba stejného – tipy, ceny i nákupy. Nikdo další ho nevidí.
   Lidé: narozeniny, svátek (podle kalendáře), rozpočet, poznámky. Tipy: odkaz, cena, příležitost, stav (nápad → koupit → koupeno → darováno).
   Převzato ze samostatného Dárkovníku; jeho data na tomtéž zařízení jdou jedním klepnutím přenést. */
const Dk = (() => {
  const ND = {"01-02":"Karina","01-03":"Radmila,Radomil","01-04":"Diana","01-05":"Dalimil","01-06":"Kašpar,Melichar,Baltazar","01-07":"Vilma","01-08":"Čestmír","01-09":"Vladan,Valtr","01-10":"Břetislav","01-11":"Bohdana","01-12":"Pravoslav","01-13":"Edita","01-14":"Radovan","01-15":"Alice","01-16":"Ctirad","01-17":"Drahoslav","01-18":"Vladislav,Vladislava","01-19":"Doubravka","01-20":"Ilona,Sebastián","01-21":"Běla","01-22":"Slavomír,Slavomíra","01-23":"Zdeněk","01-24":"Milena","01-25":"Miloš","01-26":"Zora","01-27":"Ingrid","01-28":"Otýlie","01-29":"Zdislava","01-30":"Robin,Erna","01-31":"Marika,Spytihněv","02-01":"Hynek","02-02":"Nela,Hromnice","02-03":"Blažej","02-04":"Jarmila","02-05":"Dobromila","02-06":"Vanda","02-07":"Veronika","02-08":"Milada","02-09":"Apolena","02-10":"Mojmír","02-11":"Božena","02-12":"Slavěna,Slávka","02-13":"Věnceslav,Věnceslava","02-14":"Valentýn,Valentýna","02-15":"Jiřina","02-16":"Ljuba","02-17":"Miloslava","02-18":"Gizela","02-19":"Patrik","02-20":"Oldřich","02-21":"Lenka,Eleonora","02-22":"Petr","02-23":"Svatopluk","02-24":"Matěj,Matyáš","02-25":"Liliana","02-26":"Dorota","02-27":"Alexandr","02-28":"Lumír","02-29":"Horymír","03-01":"Bedřich,Bedřiška","03-02":"Anežka","03-03":"Kamil,Kunhuta","03-04":"Stela","03-05":"Kazimír","03-06":"Miroslav","03-07":"Tomáš","03-08":"Gabriela,Zoltán","03-09":"Františka","03-10":"Viktorie","03-11":"Anděla","03-12":"Řehoř","03-13":"Růžena","03-14":"Rút,Matylda","03-15":"Ida","03-16":"Elena,Herbert","03-17":"Vlastimil,Vlastimila","03-18":"Eduard","03-19":"Josef,Josefa","03-20":"Světlana","03-21":"Radek","03-22":"Leona,Leontina,Lea","03-23":"Ivona","03-24":"Gabriel","03-25":"Marián","03-26":"Emanuel","03-27":"Dita","03-28":"Soňa","03-29":"Taťána","03-30":"Arnošt,Ernest","03-31":"Kvido","04-01":"Hugo","04-02":"Erika","04-03":"Richard","04-04":"Ivana","04-05":"Miroslava,Mirka","04-06":"Vendula,Venuše","04-07":"Heřman,Hermína","04-08":"Ema","04-09":"Dušan","04-10":"Darja","04-11":"Izabela","04-12":"Julius","04-13":"Aleš","04-14":"Vincenc","04-15":"Anastázie","04-16":"Irena,Bernadeta","04-17":"Rudolf","04-18":"Valérie","04-19":"Rostislav","04-20":"Marcela","04-21":"Alexandra","04-22":"Evženie","04-23":"Vojtěch","04-24":"Jiří","04-25":"Marek","04-26":"Oto","04-27":"Jaroslav","04-28":"Vlastislav","04-29":"Robert","04-30":"Blahoslav","05-02":"Zikmund","05-03":"Alexej,Alex","05-04":"Květoslav","05-05":"Klaudie","05-06":"Radoslav","05-07":"Stanislav","05-09":"Ctibor","05-10":"Blažena","05-11":"Svatava","05-12":"Pankrác","05-13":"Servác","05-14":"Bonifác","05-15":"Žofie,Sofie","05-16":"Přemysl","05-17":"Aneta","05-18":"Nataša","05-19":"Ivo","05-20":"Zbyšek","05-21":"Monika","05-22":"Emil","05-23":"Vladimír,Vladimíra","05-24":"Jana,Vanesa","05-25":"Viola","05-26":"Filip","05-27":"Valdemar","05-28":"Vilém","05-29":"Maxmilián,Maxim","05-30":"Ferdinand","05-31":"Kamila","06-01":"Laura","06-02":"Jarmil","06-03":"Tamara,Kevin","06-04":"Dalibor","06-05":"Dobroslav,Dobroslava","06-06":"Norbert","06-07":"Iveta,Slavoj","06-08":"Medard","06-09":"Stanislava","06-10":"Gita,Margita","06-11":"Bruno","06-12":"Antonie","06-13":"Antonín","06-14":"Roland,Herta","06-15":"Vít","06-16":"Zbyněk","06-17":"Adolf","06-18":"Milan,Milana","06-19":"Leoš,Leo","06-20":"Květa,Květuše","06-21":"Alois,Aloisie","06-22":"Pavla","06-23":"Zdeňka","06-24":"Jan","06-25":"Ivan","06-26":"Adriana,Adrian","06-27":"Ladislav,Ladislava","06-28":"Lubomír","06-29":"Petr,Pavel","06-30":"Šárka","07-01":"Jaroslava","07-02":"Patricie","07-03":"Radomír,Radomíra","07-04":"Prokop","07-05":"Cyril,Metoděj","07-07":"Bohuslava","07-08":"Nora","07-09":"Drahoslava,Drahuše","07-10":"Libuše,Amálie","07-11":"Olga,Helga","07-12":"Bořek","07-13":"Markéta","07-14":"Karolína","07-15":"Jindřich","07-16":"Luboš","07-17":"Martina","07-18":"Drahomíra,Drahomír","07-19":"Čeněk","07-20":"Ilja","07-21":"Vítězslav,Vítězslava","07-22":"Magdaléna,Magda","07-23":"Libor","07-24":"Kristýna","07-25":"Jakub","07-26":"Anna,Anita","07-27":"Věroslav","07-28":"Viktor,Alina","07-29":"Marta","07-30":"Bořivoj","07-31":"Ignác","08-01":"Oskar","08-02":"Gustav","08-03":"Miluše","08-04":"Dominik,Dominika","08-05":"Kristián","08-06":"Oldřiška","08-07":"Lada","08-08":"Soběslav","08-09":"Roman","08-10":"Vavřinec","08-11":"Zuzana","08-12":"Klára","08-13":"Alena","08-14":"Alan","08-15":"Hana","08-16":"Jáchym","08-17":"Petra","08-18":"Helena,Jelena","08-19":"Ludvík","08-20":"Bernard","08-21":"Johana","08-22":"Bohuslav","08-23":"Sandra","08-24":"Bartoloměj","08-25":"Radim","08-26":"Luděk","08-27":"Otakar","08-28":"Augustýn","08-29":"Evelína","08-30":"Vladěna","08-31":"Pavlína","09-01":"Linda,Samuel","09-02":"Adéla","09-03":"Bronislav,Bronislava","09-04":"Jindřiška,Rozálie","09-05":"Boris","09-06":"Boleslav","09-07":"Regína","09-08":"Mariana","09-09":"Daniela","09-10":"Irma","09-11":"Denisa,Denis","09-12":"Marie","09-13":"Lubor","09-14":"Radka","09-15":"Jolana","09-16":"Ludmila,Lidmila","09-17":"Naděžda,Naďa","09-18":"Kryštof","09-19":"Zita","09-20":"Oleg","09-21":"Matouš","09-22":"Darina","09-23":"Berta","09-24":"Jaromír,Jaromíra","09-25":"Zlata,Zlatuše","09-26":"Andrea","09-27":"Jonáš","09-28":"Václav,Václava","09-29":"Michal,Michael","09-30":"Jeroným,Ráchel","10-01":"Igor","10-02":"Olívie,Oliver","10-03":"Bohumil","10-04":"František","10-05":"Eliška","10-06":"Hanuš","10-07":"Justýna","10-08":"Věra","10-09":"Štefan,Sára","10-10":"Marina","10-11":"Andrej","10-12":"Marcel","10-13":"Renáta","10-14":"Agáta","10-15":"Tereza,Terezie","10-16":"Havel,Galina","10-17":"Hedvika","10-18":"Lukáš","10-19":"Michaela,Michala","10-20":"Vendelín","10-21":"Brigita","10-22":"Sabina","10-23":"Teodor","10-24":"Nina","10-25":"Beáta","10-26":"Erik","10-27":"Šarlota,Zoe","10-28":"Jidáš,Alfréd","10-29":"Silvie,Sylva","10-30":"Tadeáš","10-31":"Štěpánka","11-01":"Felix","11-02":"Tobiáš","11-03":"Hubert","11-04":"Karel,Karla","11-05":"Miriam","11-06":"Liběna,Leonard","11-07":"Saskie","11-08":"Bohumír,Bohumíra","11-09":"Bohdan","11-10":"Evžen","11-11":"Martin","11-12":"Benedikt","11-13":"Tibor","11-14":"Sáva","11-15":"Leopold","11-16":"Otmar","11-17":"Mahulena,Gertruda","11-18":"Romana","11-19":"Alžběta","11-20":"Nikola","11-21":"Albert","11-22":"Cecílie","11-23":"Klement","11-24":"Emílie","11-25":"Kateřina","11-26":"Artur","11-27":"Xenie","11-28":"René","11-29":"Zina","11-30":"Ondřej","12-01":"Iva","12-02":"Blanka","12-03":"Svatoslav","12-04":"Barbora","12-05":"Jitka","12-06":"Mikuláš","12-07":"Ambrož,Benjamín","12-08":"Květoslava","12-09":"Vratislav","12-10":"Julie","12-11":"Dana,Danuše","12-12":"Simona","12-13":"Lucie","12-14":"Lýdie","12-15":"Radana,Radan","12-16":"Albína","12-17":"Daniel","12-18":"Miloslav","12-19":"Ester","12-20":"Dagmar","12-21":"Natálie","12-22":"Šimon","12-23":"Vlasta","12-24":"Adam,Eva","12-26":"Štěpán","12-27":"Žaneta","12-28":"Bohumila","12-29":"Judita","12-30":"David","12-31":"Silvestr"};
  const ST = { tip: 'Nápad', koupit: 'Koupit', mozna: 'Možná', nekoupit: 'Nekoupit', cesta: 'Na cestě', koupeno: 'Koupeno', darovano: 'Darováno' };
  const GOT = new Set(['cesta', 'koupeno', 'darovano']); /* objednané nebo už doma – o koupi je rozhodnuto */
  /* rychlé rozhodnutí u tipu: koupit / možná / nekoupit (znovu klepnout = zpět na nápad) */
  const DEC = [['koupit', 'Koupit'], ['mozna', 'Možná'], ['nekoupit', 'Nekoupit']];
  const decH = i => (GOT.has(i.status) ? '' : `<span class="dkdec" role="group" aria-label="Rozhodnutí: ${esc(i.title)}">${DEC.map(([v, l]) => `<button type="button" class="s-${v}" data-act="dkDec" data-id="${esc(i.id)}" data-v="${v}" aria-pressed="${i.status === v}">${l}</button>`).join('')}</span>`);
  const OC = { kdykoli: 'Kdykoli', vanoce: 'Vánoce', narozeniny: 'Narozeniny', svatek: 'Svátek', jine: 'Jiné' };
  const normT = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  const NDR = {}; for (const [k, v] of Object.entries(ND)) for (const n of v.split(',')) (NDR[normT(n)] = NDR[normT(n)] || []).push(k);
  const ndFor = name => NDR[normT(String(name || '').split(/\s+/)[0])] || [];
  const KC = new Intl.NumberFormat('cs-CZ', { style: 'currency', currency: 'CZK', maximumFractionDigits: 0 });
  const kc = n => KC.format(+n || 0);
  const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const num = v => { const n = Math.round(parseFloat(String(v ?? '').replace(/[\s ]/g, '').replace(',', '.'))); return Number.isFinite(n) && n >= 0 ? n : null; };
  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const now = () => Date.now();
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const mmdd = v => (v ? String(v).slice(-5) : '');
  const yearOf = v => (v && String(v).length === 10 ? +String(v).slice(0, 4) : null);
  const showDM = v => { if (!v) return ''; const [m, d] = mmdd(v).split('-').map(Number); return d + '. ' + m + '.'; };
  const showDate = v => (v ? showDM(v) + (yearOf(v) ? ' ' + yearOf(v) : '') : '');
  function nextDate(v) { const [m, d] = mmdd(v).split('-').map(Number), t = today(), mk = y => new Date(y, m - 1, m === 2 && d === 29 && !(y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 28 : d); let x = mk(t.getFullYear()); if (x < t) x = mk(t.getFullYear() + 1); return x; }
  const daysTo = x => Math.round((x - today()) / 864e5);
  const inDays = n => (n === 0 ? 'dnes' : n === 1 ? 'zítra' : 'za ' + n + ' ' + plural(n, 'den', 'dny', 'dní'));
  function parseDate(s) { s = String(s || '').trim(); if (!s) return ''; const m = s.match(/^(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]?\s*(\d{4})?\s*\.?$/); if (!m) return null; const d = +m[1], mo = +m[2]; if (mo < 1 || mo > 12 || d < 1 || d > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1]) return null; const md = String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0'); return m[3] ? m[3] + '-' + md : md; }
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const END = '(?=\\s|$|[,.;!?])';
  const OCRE = [['vanoce', new RegExp('(?:^|\\s)(?:na|k|ke|pod|do)?\\s*(?:v[áa]noce|v[áa]noc[ůu]m|stromeček|stromecek|ježíška|jeziska)' + END, 'i')], ['narozeniny', new RegExp('(?:^|\\s)(?:na|k|ke|do)?\\s*narozenin(?:y|ám|am)?' + END, 'i')], ['svatek', new RegExp('(?:^|\\s)(?:na|k|ke|do)?\\s*(?:sv[áa]tek|sv[áa]tku|jmeniny|jmenin[áa]m)' + END, 'i')]];
  /* „Babička: šála 500 Kč na Vánoce“ → člověk, název, cena, příležitost, odkaz */
  function parseQuick(raw) {
    let t = ' ' + raw + ' ', url = '', price = null, person = null, occ = 'kdykoli';
    const um = t.match(/https?:\/\/\S+/i); if (um) { url = um[0]; t = t.replace(um[0], ' '); }
    const pm = t.match(/(\d{1,3}(?:[  .]\d{3})+|\d+)(?:,\d{1,2})?\s*(?:kč|czk|,-|korun)/i); if (pm) { price = num(pm[1].replace(/\./g, '')); t = t.replace(pm[0], ' '); }
    const ci = t.indexOf(':'); if (ci > 0 && ci < 42) { person = t.slice(0, ci).trim() || null; t = t.slice(ci + 1); }
    for (const [k, re] of OCRE) if (re.test(t)) { occ = k; t = t.replace(re, ' '); break; }
    return { person, url, price, occ, title: cap(t.replace(/\s{2,}/g, ' ').replace(/^[\s,;:–-]+|[\s,;:–-]+$/g, '')).slice(0, 140) };
  }

  /* ---------- data: slučování po položkách, novější vyhrává ----------
     st = soukromé (vydá server jen tomuhle účtu), sh = společní lidé a jejich tipy (vydá je jen účtům, které člověka sdílejí).
     Co se ve společném změnilo tady, čeká v sh.d, dokud to server nepotvrdí; sh.n = nové tipy, které server ještě nezná. */
  let st = null, sh = null, key = '', timer = 0, run = null, again = false;
  const acct = () => { const m = typeof Acct !== 'undefined' ? Acct.mine() : null; return m && m.t ? m : null; };
  /* na zařízení je otevřený jiný člen, než komu patří přihlášení (třeba dítě na tátově počítači): Dárky se mu neukážou */
  const foreign = () => { const m = acct(), p = m && m.p && S.profiles[m.p]; return !!(p && !p.deleted && CURPID && m.p !== CURPID); };
  const me = () => (foreign() ? null : acct());
  const empty = () => ({ ver: 0, data: { p: {}, i: {} }, at: 0, err: '' });
  const emptySh = () => ({ p: {}, i: {}, d: { p: {}, i: {} }, n: {}, seen: {}, at: 0, off: 0, err: '' });
  const jget = k => { try { return JSON.parse(lsGet(k) || 'null'); } catch (e) { return null; /* poškozené – začne znovu ze serveru */ } };
  const keySh = () => key.replace('jx1:dk:', 'jx1:dks:');
  function load() {
    const m = me(), k = m ? 'jx1:dk:' + m.l : '';
    if (k === key && st) return st;
    key = k; st = empty(); sh = emptySh();
    if (k) {
      const o = jget(k), c = jget(keySh());
      if (o && o.data) st = Object.assign(empty(), o, { data: { p: (o.data.p || {}), i: (o.data.i || {}) } });
      if (c && c.p && c.i) sh = Object.assign(emptySh(), c, { d: Object.assign({ p: {}, i: {} }, c.d) });
    }
    return st;
  }
  const persist = () => { if (key) lsSet(key, JSON.stringify(st)); };
  const persistSh = () => { if (key) lsSet(keySh(), JSON.stringify(sh)); };
  const live = v => !!v && !v.x;
  const isSh = id => { load(); return live(sh.p[id]); };
  const shIdea = id => { load(); return live(sh.i[id]); };
  const raw = (k, id) => { load(); return live(sh[k][id]) ? sh[k][id] : st.data[k][id]; };
  const all = k => { load(); const o = {}; for (const T of [st.data[k], sh[k]]) for (const [id, v] of Object.entries(T)) if (live(v)) o[id] = v; return Object.entries(o).map(([id, v]) => Object.assign({ id }, v)); };
  const people = () => all('p').sort((a, b) => (a.c || 0) - (b.c || 0) || String(a.name).localeCompare(String(b.name), 'cs'));
  const ideas = () => all('i');
  const person = id => { const p = raw('p', id); return live(p) ? Object.assign({ id }, p) : null; };
  /* příjemci tipu: společný dárek může být pro víc lidí (pids); starší tipy mají jen pid. pid = první příjemce, aby starší verze aplikace tip pořád ukázaly */
  const rawPids = i => { const a = Array.isArray(i.pids) && i.pids.length ? i.pids : i.pid ? [i.pid] : []; return a.filter((x, k) => x && a.indexOf(x) === k); };
  const pidsOf = i => rawPids(i).filter(x => person(x));
  /* u společného tipu může být i člověk, kterého má v Dárkovníku jen ten druhý */
  const hid = i => (i.id && shIdea(i.id) ? rawPids(i).length - pidsOf(i).length : 0);
  const ideasOf = pid => ideas().filter(i => rawPids(i).includes(pid));
  const pname = pid => (person(pid) || {}).name || '?';
  const joinN = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' a ' + a[a.length - 1] : a[0] || '');
  const pnames = i => joinN(pidsOf(i).map(pname).concat(hid(i) > 0 ? ['ještě někdo'] : [])) || '?';
  /* společný dárek: do rozpočtu každého se počítá jeho díl ceny */
  const share = i => (+i.price || 0) / Math.max(1, pidsOf(i).length + hid(i));
  const withH = (i, pid) => { const o = pidsOf(i).filter(x => x !== pid).map(pname).concat(hid(i) > 0 ? ['ještě někdo'] : []); return o.length ? `<span class="small mut dkwith" title="Společný dárek: ${esc(pnames(i))}">👥 + ${esc(joinN(o))}</span>` : ''; };
  const whoPids = (pids, a) => { const L = [...new Set(pids.filter(Boolean))]; return Object.assign({}, a, { pid: L[0] || '', pids: L }); };
  /* kdo je kdo: jméno k přihlášení; kdo další vidí společného člověka; kdo uvidí tip pro tyhle lidi */
  const nameOf = l => { const a = Acct.accounts().find(x => x.login === l), p = a && S.profiles[a.pid]; return p && !p.deleted && p.name ? p.name : Acct.showL(l); };
  const myL = () => (me() || {}).l;
  const others = p => ((p && p.m) || []).filter(l => l !== myL());
  const seers = pids => [...new Set(pids.filter(isSh).flatMap(x => others(sh.p[x])))];
  /* u společného tipu: co s ním udělal ten druhý, jinak že ho přidal */
  const byH = (i, st0) => {
    const l = myL(); if (!l || !shIdea(i.id)) return '';
    const s = i.status !== 'tip' && i.sb && i.sb !== l, t = s ? `${st0 ? '' : ST[i.status]} – ${nameOf(i.sb)}` : i.by && i.by !== l ? `tip od: ${nameOf(i.by)}` : '';
    return t ? `<span class="dkby">${s && st0 ? '' : ' · '}${esc(t)}</span>` : '';
  };
  function mergeIn(remote) {
    let ch = 0;
    for (const k of ['p', 'i']) for (const [id, v] of Object.entries((remote && remote[k]) || {})) { const cur = st.data[k][id]; if (v && (!cur || (v.u || 0) > (cur.u || 0))) { st.data[k][id] = v; ch++; } }
    return ch;
  }
  const needPush = remote => ['p', 'i'].some(k => Object.entries(st.data[k]).some(([id, v]) => { const r = ((remote && remote[k]) || {})[id]; return !r || (v.u || 0) > (r.u || 0); }));
  const after = (v, t) => Math.max(t || now(), ((v && v.u) || 0) + 1); /* úprava je vždycky novější než to, co upravuje – i když jdou hodiny v telefonu pozadu */
  /* uložit: tip patří mezi společné, když je aspoň jeden příjemce společný; při změně příjemců se přestěhuje */
  function put(k, id, v, t) {
    load();
    const toSh = k === 'p' ? isSh(id) : v.x ? shIdea(id) : rawPids(v).some(isSh), T = toSh ? sh[k] : st.data[k], cur = T[id], o = Object.assign({}, v, { u: after(cur, t) });
    if (toSh) {
      if (k === 'p') Object.assign(o, { m: cur.m, o: cur.o });
      else if (!o.x) { const l = myL(), was = live(cur) ? cur : {}; o.by = was.by || l; o.sb = live(cur) && (was.status === o.status || (GOT.has(was.status) && GOT.has(o.status))) ? was.sb || '' : o.status === 'tip' ? '' : l; /* kdo koupil, zůstává, i když „Dorazilo“ odklikne ten druhý */ if (!cur) sh.n[id] = 1; }
      T[id] = o; sh.d[k][id] = o.u;
      if (live(st.data[k][id])) { st.data[k][id] = { x: 1, sh: 1, u: after(st.data[k][id]) }; persist(); }
      persistSh();
    } else {
      delete o.by; delete o.sb; T[id] = o; persist();
      if (k === 'i' && shIdea(id)) { const u = after(sh.i[id]); sh.i[id] = { x: 1, u }; sh.d.i[id] = u; delete sh.n[id]; persistSh(); }
    }
    soon();
  }
  function soon(ms = 1200) { clearTimeout(timer); timer = setTimeout(sync, ms); }
  /* soukromé i společné v jednom běhu; kdo zavolá během běhu, počká na jeho (případně zopakovaný) konec */
  function sync() {
    if (run) { again = true; return run; }
    run = (async () => {
      let ch = 0;
      try { let n = 0; do { again = false; ch += await syncMine(); ch += await syncSh(); } while (again && ++n < 8); } finally { run = null; }
      if (ch) redraw();
      return ch;
    })();
    return run;
  }
  async function syncMine() {
    const m = me(); if (!m || !Sync.ready || navigator.onLine === false) return 0;
    load(); const K = key; let ch = 0;
    try {
      for (let n = 0; n < 4; n++) {
        const r = await Sync.rpc('expres_gift_get', { p_login: m.l, p_tok: m.t });
        if (key !== K) return 0;
        if (!r || !r.ok) { st.err = (r && r.err) || 'chyba'; break; }
        ch += mergeIn(r.data);
        if (!needPush(r.data)) { st.ver = r.version; st.err = ''; break; }
        const w = await Sync.rpc('expres_gift_put', { p_login: m.l, p_tok: m.t, p_data: st.data, p_version: r.version || 0 });
        if (key !== K) return 0;
        if (w && w.ok) { st.ver = w.version; st.err = ''; break; }
        if (w && w.err) { st.err = w.err; break; }
      }
      st.at = now(); persist();
    } catch (e) { if (key === K) st.err = 'sit'; }
    return ch;
  }
  async function syncSh() {
    const m = me(); if (!m || !Sync.ready || navigator.onLine === false) return 0;
    load(); const K = key; if (sh.off && now() - sh.off < 36e5) return 0;
    const sent = { p: Object.assign({}, sh.d.p), i: Object.assign({}, sh.d.i) }, out = { p: {}, i: {} }, was = canon([sh.p, sh.i]), old = sh.p, lost = [];
    for (const k of ['p', 'i']) for (const id of Object.keys(sent[k])) if (sh[k][id]) out[k][id] = sh[k][id];
    let r;
    try { r = await Sync.rpc('expres_giftsh_sync', { p_login: m.l, p_tok: m.t, p_put: Object.keys(out.p).length || Object.keys(out.i).length ? out : null }); }
    catch (e) { /* server to ještě neumí: sdílení se nenabízí, za hodinu se zkusí znovu */
      if (key !== K) return 0;
      const no = /nastaven/.test(String(e && e.message)), first = no && !sh.off; sh.err = 'sit'; if (no) { sh.off = now(); persistSh(); }
      return first ? 1 : 0;
    }
    if (key !== K) return 0;
    if (!r || !r.ok) { sh.err = (r && r.err) || 'chyba'; return 0; }
    /* server je pravda; jen to, co se změnilo během odesílání, zůstává místní a pošle se znovu */
    for (const k of ['p', 'i']) {
      const nx = Object.assign({}, r[k]);
      for (const id of Object.keys(sh.d[k])) {
        if (sent[k][id] === sh.d[k][id]) { if (k === 'i' && sh.n[id] && live(sh.i[id]) && !nx[id]) lost.push([id, sh.i[id]]); delete sh.d[k][id]; if (k === 'i') delete sh.n[id]; }
        else if (k === 'i') nx[id] = sh.i[id];
        else if (nx[id]) nx[id] = Object.assign({}, sh.p[id], { m: nx[id].m, o: nx[id].o });
        else delete sh.d.p[id];
      }
      sh[k] = nx;
    }
    Object.assign(sh, { err: '', off: 0, at: now() }); persistSh();
    if (r.moved || Object.keys(sh.d.p).length || Object.keys(sh.d.i).length) again = true;
    /* nový tip, který server nevzal (člověk mezitím přestal být společný): zpátky k mému soukromému se stejným jménem */
    if (lost.length) {
      await syncMine(); if (key !== K) return 0;
      for (const [id, v] of lost) {
        const ids = rawPids(v).map(x => (live(st.data.p[x]) ? x : (Object.entries(st.data.p).find(([, p]) => live(p) && normT(p.name) === normT((old[x] || {}).name)) || [])[0])).filter(Boolean);
        if (ids.length) { const o = whoPids(ids, v); delete o.by; delete o.sb; o.u = after(st.data.i[id]); st.data.i[id] = o; }
      }
      persist(); again = true;
    }
    /* můj stejně pojmenovaný člověk, u kterého nic není, splyne se společným sám – není co prozradit */
    for (const t of twins()) if (!ideasOf(t.p.id).length && !String(t.p.notes || '').trim() && !t.p.budget) await join(t);
    return canon([sh.p, sh.i]) !== was ? 1 : 0;
  }
  /* překreslit, jen když člověk zrovna nic nevyplňuje v okně; rozepsaný rychlý tip a hledání zůstanou */
  function redraw() {
    if (!CUR() || !(V.tab === 'darky' || V.tab === 'home') || $('#dlg').firstChild || $('#layer').firstChild) return;
    const a = document.activeElement, id = a && (a.id === 'dkQi' || a.id === 'dkFq') ? a.id : '', q = $('#dkQi'), v = q ? q.value : '', pos = id ? a.selectionStart : 0;
    renderTab();
    if (v && $('#dkQi')) $('#dkQi').value = v;
    if (id && $('#' + id)) { const n = $('#' + id); n.focus({ preventScroll: true }); try { n.setSelectionRange(pos, pos); } catch (e) { /* nic */ } }
  }

  /* ---------- společní lidé ---------- */
  /* můj soukromý a společný se stejným jménem (oba rodiče si dítě založili každý zvlášť) */
  const twins = () => { const ps = people(), S0 = ps.filter(p => isSh(p.id)); return ps.filter(p => !isSh(p.id) && !p.own).map(p => ({ p, s: S0.find(x => normT(x.name) === normT(p.name)) })).filter(t => t.s); };
  async function join(t) {
    const m = me(); if (!m) return false;
    try { const r = await Sync.rpc('expres_giftsh_join', { p_login: m.l, p_tok: m.t, p_from: t.p.id, p_to: t.s.id }); if (r && r.ok) { again = true; return true; } } catch (e) { /* zkusí se příště */ }
    return false;
  }
  const seenAll = () => { for (const p of people()) if (isSh(p.id)) sh.seen[p.id] = 1; persistSh(); };
  const unseen = () => { const l = myL(); load(); return people().filter(p => isSh(p.id) && p.o && p.o !== l && !sh.seen[p.id]); };
  /* s kým jde sdílet: dospělí z rodiny s vlastním přihlášením. Kdo od vás sám dostává dárky, mezi nimi není (no) –
     sourozenci by si viděli překvapení navzájem. Hlídá to i server. Druhý rodič, se kterým už něco společného je, zůstává. */
  function viewers() {
    const l = myL(), N = new Set(people().map(p => normT(p.name))), has = new Set(people().filter(p => isSh(p.id)).flatMap(p => p.m || []));
    return Acct.accounts().map(a => ({ l: a.login, p: S.profiles[a.pid] })).filter(x => x.p && !x.p.deleted && x.l !== l && x.p.age === 'adult' && Acct.can('darky', x.p)).map(x => Object.assign(x, { no: N.has(normT(x.p.name)) && !has.has(x.l) }));
  }
  const famNames = () => { const N = new Set(profilesList().filter(x => x.id !== CURPID).map(x => normT(x.name))), V0 = new Set(viewers().filter(x => !x.no).map(x => normT(x.p.name))); return people().filter(p => N.has(normT(p.name)) && !V0.has(normT(p.name))); };
  const canShare = () => !!me() && !sh.off && viewers().some(v => !v.no);

  /* ---------- příležitosti ---------- */
  function personOcc(p) {
    const r = [];
    if (p.bday) { const x = nextDate(p.bday), y = yearOf(p.bday); r.push({ k: 'narozeniny', label: 'Narozeniny', date: x, days: daysTo(x), age: y ? x.getFullYear() - y : null }); }
    if (p.nd) { const x = nextDate(p.nd); r.push({ k: 'svatek', label: 'Svátek', date: x, days: daysTo(x) }); }
    return r.sort((a, b) => a.days - b.days);
  }
  function occasions() {
    const x = nextDate('12-24'), L = [{ k: 'vanoce', label: 'Vánoce', date: x, days: daysTo(x) }];
    for (const p of people()) for (const o of personOcc(p)) L.push(Object.assign({ pid: p.id }, o));
    return L.sort((a, b) => a.days - b.days);
  }
  const forOcc = (i, k) => !i.occ || i.occ === k || i.occ === 'kdykoli';
  function occOf(i) {
    if (i.occ === 'vanoce') return { label: 'Vánoce', date: nextDate('12-24') };
    let b = null;
    for (const pid of pidsOf(i)) { const p = person(pid), v = i.occ === 'narozeniny' ? p.bday : i.occ === 'svatek' ? p.nd : ''; if (v) { const d = nextDate(v); if (!b || d < b.date) b = { label: i.occ === 'narozeniny' ? 'narozeniny' : 'svátek', date: d }; } }
    return b;
  }
  const isoD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function ndToday() {
    const k = d => String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), t0 = today(), t1 = new Date(t0); t1.setDate(t0.getDate() + 1);
    const a = (ND[k(t0)] || '').split(',').filter(Boolean), b = (ND[k(t1)] || '').split(',').filter(Boolean), j = x => (x.length > 1 ? x.slice(0, -1).join(', ') + ' a ' + x[x.length - 1] : x[0]);
    return (a.length ? `Dnes ${a.length > 1 ? 'mají' : 'má'} svátek ${j(a)}` : '') + (b.length ? (a.length ? ', zítra ' : 'Zítra má svátek ') + j(b) : '') + (a.length || b.length ? '.' : '');
  }

  /* ---------- obrazovky ---------- */
  const link = i => { const h = host(i.url); return h ? (/^https:\/\//i.test(i.url) ? `<a class="dklk" href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(h)}</a>` : `<span class="dklk">${esc(h)}</span>`) : ''; };
  /* kdo další člověka vidí */
  const seeT = p => { const o = others(p).map(nameOf); return o.length ? 'vidí i ' + joinN(o) : 'zatím jen vy'; };
  function personCard(p) {
    const O = { koupit: 0, cesta: 1, mozna: 2, tip: 3, koupeno: 4 }, its = ideasOf(p.id).filter(i => i.status !== 'darovano' && i.status !== 'nekoupit').sort((a, b) => (O[a.status] ?? 5) - (O[b.status] ?? 5) || (b.u || 0) - (a.u || 0));
    const nx = personOcc(p)[0], plan = Math.round(its.filter(i => ['koupit', 'cesta', 'koupeno'].includes(i.status)).reduce((a, i) => a + share(i), 0));
    const bud = p.budget ? `<span class="dkbud"><span class="meter${plan > p.budget ? ' over' : ''}"><i style="width:${Math.min(100, Math.round(plan / p.budget * 100))}%"></i></span><span class="small mut">${kc(plan)} z ${kc(p.budget)}</span></span>` : '';
    return `<div class="dkp"><button class="dkpb" data-act="dkPerson" data-id="${esc(p.id)}"><b class="dkn">${esc(p.name)}</b>${isSh(p.id) ? `<span class="small mut dkshl">${ic('people')} ${esc(seeT(p))}</span>` : ''}${nx ? `<span class="small mut">${esc(nx.label)} ${esc(showDM(isoD(nx.date)))} · ${esc(inDays(nx.days))}${nx.age ? ` (${nx.age}.)` : ''}</span>` : ''}
      ${its.length ? `<span class="dkil">${its.slice(0, 4).map(i => `<span class="dki"><i class="dkmk s-${esc(i.status)}"></i><span class="grow">${esc(i.title)} ${withH(i, p.id)}</span><span class="small mut">${i.price ? kc(i.price) : ''}</span></span>`).join('')}</span>` : '<span class="small mut">Zatím žádný tip</span>'}${its.length > 4 ? `<span class="small mut">a ${its.length - 4} ${plural(its.length - 4, 'další', 'další', 'dalších')}</span>` : ''}${bud}</button>
      <button class="pill dkadd" data-act="dkIdea" data-pid="${esc(p.id)}">${ic('plus')} Tip</button></div>`;
  }
  function vLide() {
    const ps = people(), occ = occasions().slice(0, 6);
    const fam = profilesList().filter(x => x.id !== CURPID && !ps.some(p => normT(p.name) === normT(x.name)));
    return `<section class="sec"><h2>Co se blíží</h2><ul class="dkocc">${occ.map(o => {
        let t, sub = inDays(o.days);
        if (o.k === 'vanoce') { t = 'Vánoce'; if (ps.length) { const c = ps.filter(p => ideasOf(p.id).some(i => ['koupeno', 'darovano'].includes(i.status) && forOcc(i, 'vanoce'))).length; sub += ` · dárek má ${c} z ${ps.length}`; } }
        else { const p = person(o.pid), c = ideasOf(o.pid).filter(i => i.status !== 'darovano' && forOcc(i, o.k)).length; t = `${o.label}: ${p.name}${o.age ? ` (${o.age}.)` : ''}`; sub += ' · ' + (c ? `${c} ${plural(c, 'tip', 'tipy', 'tipů')}` : 'zatím bez tipu'); }
        return `<li><button class="dkoc${o.days <= 14 ? ' soon' : ''}" ${o.pid ? `data-act="dkPerson" data-id="${esc(o.pid)}"` : 'data-act="dkTab" data-t="tipy"'}><span class="dkd">${esc(showDM(isoD(o.date)))}</span><span class="grow"><b>${esc(t)}</b><span class="small mut">${esc(sub)}</span></span></button></li>`;
      }).join('')}</ul><p class="small mut" style="margin-top:8px">${esc(ndToday())}</p></section>
      <section class="sec"><div class="row"><h2 class="grow">Pro koho</h2>${ps.some(p => !isSh(p.id)) && canShare() ? `<button class="pill" data-act="dkShare">${ic('people')} Sdílet</button>` : ''}<button class="pill" data-act="dkPerson">${ic('plus')} Člověk</button></div>
      ${ps.length ? `<div class="dkpl">${ps.map(personCard).join('')}</div>` : '<p class="mut" style="margin-top:6px">Zatím tu nikdo není. Přidejte, komu chcete dávat dárky – nebo rovnou napište tip nahoře, třeba „Babička: šála 500 Kč na Vánoce“.</p>'}
      ${fam.length ? `<div class="row wrap" style="gap:6px;margin-top:10px"><span class="small mut">Z rodiny:</span>${fam.map(x => `<button class="pill" data-act="dkFam" data-n="${esc(x.name)}">${ic('plus')} ${esc(x.name)}</button>`).join('')}</div>` : ''}</section>`;
  }
  function vTipy() {
    const f = V.dkF || (V.dkF = { p: '', s: 'aktivni', q: '' }); if (f.p && !person(f.p)) f.p = '';
    const q = normT(f.q), O = { koupit: 0, cesta: 1, mozna: 2, tip: 3, koupeno: 4, nekoupit: 5, darovano: 6 };
    const all = ideas(), its = all.filter(i => (f.s === 'vse' || (f.s === 'aktivni' ? i.status !== 'darovano' && i.status !== 'nekoupit' : i.status === f.s)) && (!f.p || pidsOf(i).includes(f.p)) && (!q || normT([i.title, i.note, i.shop, pnames(i), host(i.url)].join(' ')).includes(q)))
      .sort((a, b) => (O[a.status] ?? 7) - (O[b.status] ?? 7) || (b.u || 0) - (a.u || 0));
    return `<div class="row wrap dkfil" style="gap:8px;margin-top:14px"><select class="inp" id="dkFp" aria-label="Pro koho"><option value="">Všichni</option>${people().map(p => `<option value="${esc(p.id)}"${p.id === f.p ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select><input class="inp grow" id="dkFq" type="search" placeholder="Hledat" value="${esc(f.q)}"></div>
      <div class="shopwhere" style="margin-top:8px">${[['aktivni', 'Aktivní'], ['tip', 'Nerozhodnuté'], ['koupit', 'Koupit'], ['mozna', 'Možná'], ['nekoupit', 'Nekoupit'], ['cesta', 'Na cestě'], ['koupeno', 'Koupeno'], ['darovano', 'Darováno'], ['vse', 'Vše']].map(([v, l]) => `<button data-act="dkFs" data-v="${v}" aria-pressed="${f.s === v}">${l}</button>`).join('')}</div>
      <p class="small mut" style="margin-top:8px">${all.length ? `${its.length} z ${all.length}` : ''}</p>
      <div class="dklist">${its.length ? its.map(i => `<div class="dkrow"><select class="dkst s-${esc(i.status)}" data-dkst="${esc(i.id)}" aria-label="Stav: ${esc(i.title)}">${Object.entries(ST).map(([k, l]) => `<option value="${k}"${k === i.status ? ' selected' : ''}>${l}</option>`).join('')}</select><div class="grow"><b>${esc(i.title)}</b> ${link(i)}${i.note ? `<span class="small mut dknote">${esc(i.note)}</span>` : ''}<span class="small mut">${pidsOf(i).length > 1 ? '👥 ' : ''}${esc(pnames(i))} · ${esc(OC[i.occ] || 'Kdykoli')}${byH(i)}</span></div>${decH(i)}<span class="dkpr">${i.price ? kc(i.price) : '–'}</span><button class="icon-btn" data-act="dkIdea" data-id="${esc(i.id)}" aria-label="Upravit ${esc(i.title)}">${ic('edit')}</button></div>`).join('') : `<p class="mut">${all.length ? 'Tomuhle filtru nic neodpovídá.' : 'Zatím tu není žádný tip. Napište první nahoře.'}</p>`}</div>`;
  }
  function deadline(list) { let b = null; for (const i of list) { const o = occOf(i); if (o) { const d = daysTo(o.date); if (!b || d < b.days) b = Object.assign({}, o, { days: d }); } } return b; }
  const shipH = i => [i.shop, i.kam].filter(Boolean).map(esc).join(' · ');
  function vNakup() {
    const buy = ideas().filter(i => i.status === 'koupit'), way = ideas().filter(i => i.status === 'cesta').sort((a, b) => (a.c || 0) - (b.c || 0)), got = ideas().filter(i => i.status === 'koupeno'), G = new Map();
    for (const i of buy) { const h = host(i.url); if (!G.has(h)) G.set(h, []); G.get(h).push(i); }
    const keys = [...G.keys()].sort((a, b) => (a ? 0 : 1) - (b ? 0 : 1) || a.localeCompare(b, 'cs')), sum = L => L.reduce((a, i) => a + (+i.price || 0), 0), dl = deadline(buy);
    const rowP = i => `<div class="grow"><b>${esc(i.title)}</b> ${link(i)}<span class="small mut">${esc(pnames(i))}${i.shop || i.kam ? ' · ' + shipH(i) : ''}${byH(i)}</span>${i.note ? `<span class="small mut dknote">${esc(i.note)}</span>` : ''}</div><span class="dkpr">${i.price ? kc(i.price) : '–'}</span>`;
    return `<div class="dkkpi"><div><b>${way.length}</b><span class="small mut">na cestě${way.length ? ' · ' + kc(sum(way)) : ''}</span></div><div><b>${got.length}</b><span class="small mut">doma, nedarováno</span></div><div><b>${buy.length}</b><span class="small mut">ke koupi${buy.length ? ' · ' + kc(sum(buy)) : ''}</span></div></div>
      ${way.length ? `<section class="sec"><h2>🚚 Na cestě</h2><div class="dklist">${way.map(i => `<div class="dkrow">${rowP(i)}<button class="btn sm" data-act="dkGot" data-id="${esc(i.id)}">✓ Dorazilo</button></div>`).join('')}</div></section>` : ''}
      ${got.length ? `<section class="sec"><h2>🏠 Doma – ještě nedarováno</h2><div class="dklist">${got.map(i => `<div class="dkrow">${rowP(i)}<button class="btn sm ghost" data-act="dkGive" data-id="${esc(i.id)}">Darováno</button></div>`).join('')}</div></section>` : ''}
      <div class="dksum" style="margin-top:14px"><b class="disp">${kc(sum(buy))}</b><span class="small mut">${buy.length ? `${buy.length} ${plural(buy.length, 'věc', 'věci', 'věcí')} ke koupi${dl ? ` · nejbližší: ${esc(dl.label)} ${esc(showDM(isoD(dl.date)))}, ${esc(inDays(dl.days))}` : ''}` : 'Nic ke koupi'}</span></div>
      ${buy.length ? keys.map(h => { const L = G.get(h); return `<section class="sec"><div class="row"><h2 class="grow">${esc(h || 'Bez odkazu')}</h2><span class="small mut">${L.length} · ${kc(sum(L))}</span></div><div class="dklist">${L.map(i => `<label class="dkbuy"><input type="checkbox" data-dkbuy="${esc(i.id)}"><span class="grow"><b>${esc(i.title)}</b> ${link(i)}<span class="small mut">${esc(pnames(i))} · ${esc(OC[i.occ] || 'Kdykoli')}${byH(i)}${i.note ? ' · ' + esc(i.note) : ''}</span></span><span class="dkpr">${i.price ? kc(i.price) : '–'}</span></label>`).join('')}</div></section>`; }).join('') : '<p class="mut" style="margin-top:12px">Tip, který chcete pořídit, přepněte na <b>Koupit</b> – objeví se tady, seřazený podle obchodu.</p>'}
`;
  }
  /* přenos ze samostatného Dárkovníku na tomtéž zařízení (stejná adresa webu) */
  function oldData() {
    try {
      const m = JSON.parse(localStorage.getItem('dk:data') || 'null'), o = JSON.parse(localStorage.getItem('dk:out') || 'null') || {};
      if (!m && !Object.keys(o).length) return null;
      const P = Object.assign({}, (m && m.sp) || {}, (m && m.mp) || {}), I = Object.assign({}, (m && m.si) || {}, (m && m.mi) || {});
      for (const e of Object.values(o)) if (e && e.id) { const T = e.k && e.k[1] === 'p' ? P : I; if (e.d) T[e.id] = e.d; else delete T[e.id]; }
      const np = Object.values(P).filter(p => p && p.name).length, ni = Object.values(I).filter(i => i && i.title).length;
      return np || ni ? { P, I, np, ni } : null;
    } catch (e) { return null; }
  }
  function importOld() {
    const d = oldData(); if (!d) return 0; load(); let n = 0; const t = now(), ms = v => (v ? Date.parse(v) || t : t);
    for (const [id, p] of Object.entries(d.P)) if (p && p.name && !st.data.p[id]) { st.data.p[id] = { name: String(p.name).slice(0, 60), bday: p.bday || '', nd: p.nd || '', budget: num(p.budget), notes: String(p.notes || '').slice(0, 2000), c: ms(p.created), u: t }; n++; }
    for (const [id, i] of Object.entries(d.I)) if (i && i.title && !st.data.i[id]) { st.data.i[id] = { pid: i.pid || '', title: String(i.title).slice(0, 140), url: i.url || '', price: num(i.price), occ: OC[i.occ] ? i.occ : 'kdykoli', status: ST[i.status] ? i.status : 'tip', note: String(i.note || '').slice(0, 1000), c: ms(i.created), u: t }; n++; }
    persist(); lsSet('jx1:dkimp', '1'); soon(200);
    return n;
  }
  function view(p) {
    const m = me();
    if (foreign()) return `<h1>Dárky</h1><div class="notice" style="margin-top:14px">${ic('lock')}<div class="grow"><b>Tady se Dárky neukážou</b><p class="small mut">Na tomhle zařízení je přihlášený někdo jiný než člen, který je teď vybraný. Dárkovník vidí jen ten, komu přihlášení patří.</p></div></div>`;
    if (!m) return `<h1>Dárky</h1><div class="notice" style="margin-top:14px">${ic('gift')}<div class="grow"><b>Dárkovník je soukromý</b><p class="small mut">Každý tu má svoje tipy na dárky a nikdo jiný je neuvidí. Proto potřebuje přihlášení.</p></div><button class="btn sm" data-act="acctLogin">Přihlásit se</button></div>`;
    load(); if (!st.at || now() - st.at > 60000) soon(50);
    const tab = V.dkTab || 'lide', od = lsGet('jx1:dkimp') !== '1' ? oldData() : null;
    return `<div class="row"><h1 class="grow">Dárky</h1><span class="small mut">${ic('lock')} vidíte jen vy${people().some(p => isSh(p.id)) ? ', kromě společných' : ''}</span></div>
      ${shareNote()}
      ${od ? `<div class="notice">${ic('gift')}<div class="grow"><b>Tipy ze samostatného Dárkovníku</b><p class="small mut">Na tomhle zařízení je ${d0(od)}. Přenést je sem?</p></div><button class="btn sm" data-act="dkImport">Přenést</button><button class="icon-btn" data-act="dkImportNo" aria-label="Skrýt">${ic('x')}</button></div>` : ''}
      ${st.err === 'auth' ? '<p class="note-box">Přihlášení vypršelo – přihlaste se prosím znovu.</p>' : ''}
      <form class="dkq" id="dkQ" autocomplete="off"><input class="inp" id="dkQi" maxlength="300" placeholder="Rychlý tip: Babička: šála 500 Kč na Vánoce"><button class="btn" type="submit">${ic('plus')}</button></form>
      <div class="shopwhere" style="margin-top:12px">${[['lide', 'Lidé'], ['tipy', 'Tipy'], ['nakup', 'Nákupy']].map(([v, l]) => `<button data-act="dkTab" data-t="${v}" aria-pressed="${tab === v}">${l}</button>`).join('')}</div>
      ${tab === 'tipy' ? vTipy() : tab === 'nakup' ? vNakup() : vLide()}`;
  }
  /* druhý rodič mi někoho nasdílel / máme oba stejného člověka, ale zatím každý zvlášť */
  function shareNote() {
    const l = myL(), tw = twins(), nw = unseen(), from = joinN([...new Set(nw.concat(tw.map(t => t.s)).filter(p => p.o && p.o !== l).map(p => nameOf(p.o)))]);
    const who = joinN([...new Set(nw.concat(tw.map(t => t.s)))].filter((p, k, a) => a.findIndex(x => x.id === p.id) === k).map(p => p.name)), head = from ? `${from} s vámi sdílí: ${who}` : `Dvakrát tu máte: ${who}`;
    if (tw.length) {
      const n = tw.reduce((a, t) => a + ideasOf(t.p.id).length, 0), w = joinN([...new Set(tw.flatMap(t => others(t.s)))].map(nameOf));
      return `<div class="notice dkjoin">${ic('people')}<div class="grow"><b>${esc(head)}</b><p class="small mut">${esc(joinN(tw.map(t => t.p.name)))}: ${n ? `máte tu i ${n} ${plural(n, 'svůj tip', 'svoje tipy', 'svých tipů')}. Zatím ${plural(n, 'ho', 'je', 'je')} vidíte jen vy – propojit, ať ${plural(n, 'ho', 'je', 'je')} vidí i ${esc(w)}?` : `máte tu i svoje poznámky. Propojit, ať je vidí i ${esc(w)}?`}</p></div><div class="row wrap"><button class="btn sm" data-act="dkJoin">Propojit</button><button class="btn sm ghost" data-act="dkJoinNo">Nechat zvlášť</button></div></div>`;
    }
    return nw.length ? `<div class="notice dkjoin">${ic('people')}<div class="grow"><b>${esc(head)}</b><p class="small mut">Tipy, ceny i nákupy u nich teď vidíte a můžete měnit oba.</p></div><button class="btn sm ghost" data-act="dkSeen">Rozumím</button></div>` : '';
  }
  const d0 = od => [od.np ? `${od.np} ${plural(od.np, 'člověk', 'lidé', 'lidí')}` : '', od.ni ? `${od.ni} ${plural(od.ni, 'tip', 'tipy', 'tipů')}` : ''].filter(Boolean).join(' a ');
  function homeInfo() {
    if (foreign()) return { lines: [{ t: 'Vidí je jen ten, kdo je tu přihlášený' }] };
    if (!me()) return null;
    load();
    const o = occasions()[0], buy = ideas().filter(i => i.status === 'koupit').length, lines = [], nw = unseen();
    if (nw.length) lines.push({ t: `${nameOf(nw[0].o)} s vámi sdílí: ${joinN(nw.map(p => p.name))}`, hot: true });
    if (o) lines.push({ t: o.k === 'vanoce' ? `Vánoce ${inDays(o.days)}` : `${o.label}: ${pname(o.pid)} ${inDays(o.days)}`, hot: o.days <= 7 });
    const way = ideas().filter(i => i.status === 'cesta').length;
    if (way) lines.push({ t: `Na cestě: ${way} ${plural(way, 'dárek', 'dárky', 'dárků')}` });
    if (buy) lines.push({ t: `Koupit: ${buy} ${plural(buy, 'věc', 'věci', 'věcí')}` });
    else lines.push({ t: ideas().length ? `${ideas().length} ${plural(ideas().length, 'tip', 'tipy', 'tipů')}` : 'Zapište první tip' });
    return { lines };
  }

  /* ---------- dialogy ---------- */
  function dlgPerson(id, pre) {
    const p = id ? person(id) : null; if (id && !p) return;
    const com = !!p && isSh(p.id), tw = p && !com && people().find(x => isSh(x.id) && normT(x.name) === normT(p.name));
    const shr = !p ? '' : com ? `<div class="row dkshr"><span class="small grow">${ic('people')} Společné – ${esc(seeT(p))}</span><button type="button" class="pill" data-act="dkShare" data-id="${esc(p.id)}">Sdílení</button></div>`
      : tw ? `<div class="row dkshr"><span class="small mut grow">${ic('lock')} Tohohle vidíte jen vy, druhý je společný</span><button type="button" class="pill" data-act="dkJoin" data-id="${esc(p.id)}">${ic('people')} Propojit</button></div>`
      : canShare() ? `<div class="row dkshr"><span class="small mut grow">${ic('lock')} Vidíte jen vy</span><button type="button" class="pill" data-act="dkShare" data-id="${esc(p.id)}">${ic('people')} Sdílet</button></div>` : '';
    openDlg(`<h2>${p ? esc(p.name) : 'Nový člověk'}</h2>${shr}
      <form id="dkPF" autocomplete="off">
        <label class="field"><span>Jméno</span><input class="inp" id="dkPn" maxlength="60" value="${esc(p ? p.name : (pre && pre.name) || '')}" required></label>
        <div class="row wrap" style="gap:10px"><label class="field grow"><span>Narozeniny</span><input class="inp" id="dkPb" placeholder="14. 3. nebo 14. 3. 1965" value="${esc(p && p.bday ? showDate(p.bday) : '')}"></label>
        <label class="field grow"><span>Svátek</span><input class="inp" id="dkPd" placeholder="den a měsíc" value="${esc(p && p.nd ? showDM(p.nd) : '')}"></label></div>
        <p class="small mut" id="dkPh"></p>
        <label class="field"><span>Rozpočet (Kč, nepovinné)</span><input class="inp" id="dkPr" inputmode="numeric" value="${esc(p && p.budget != null ? p.budget : '')}" style="max-width:160px"></label>
        <label class="field"><span>Co o něm víte</span><textarea class="inp" id="dkPt" rows="3" maxlength="2000" placeholder="Velikost, co má rád, co už má…">${esc(p ? p.notes || '' : '')}</textarea></label>
        <p class="small" id="dkPe" role="alert" style="color:var(--bad)"></p>
        <div class="acts">${p && !com ? '<button type="button" class="btn ghost" id="dkPx">Smazat</button>' : '<button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button>'}<button type="submit" class="btn">${p ? 'Uložit' : 'Přidat'}</button></div>
      </form>
      ${p ? `<h3 style="margin-top:16px">Tipy</h3><div class="dklist">${ideasOf(p.id).sort((a, b) => (a.c || 0) - (b.c || 0)).map(i => `<div class="dkrow"><i class="dkmk s-${esc(i.status)}"></i><div class="grow"><b>${esc(i.title)}</b>${i.note ? `<span class="small mut dknote">${esc(i.note)}</span>` : ''}<span class="small mut"><span class="dkstl">${esc(ST[i.status])}</span>${byH(i, true)}${i.price ? ' · ' + kc(i.price) : ''}</span>${withH(i, p.id)}</div>${decH(i)}<button class="icon-btn" data-act="dkIdea" data-id="${esc(i.id)}" aria-label="Upravit">${ic('edit')}</button></div>`).join('') || '<p class="small mut">Zatím žádný.</p>'}</div><button class="btn ghost" data-act="dkIdea" data-pid="${esc(p.id)}" style="margin-top:8px">${ic('plus')} Přidat tip</button>` : ''}`, d => {
      const hint = () => { const g = ndFor($('#dkPn', d).value); $('#dkPh', d).textContent = !$('#dkPd', d).value && g.length ? `Svátek podle kalendáře: ${g.map(showDM).join(', ')}` : ''; };
      $('#dkPn', d).addEventListener('input', hint); hint();
      const x = $('#dkPx', d);
      const shared = p ? ideasOf(p.id).filter(i => pidsOf(i).length > 1).length : 0;
      if (x) x.onclick = () => confirmDlg(`Smazat ${p.name}?`, shared ? `Smažou se i jeho tipy. ${shared === 1 ? 'Společný dárek zůstane' : 'Společné dárky zůstanou'} ostatním.` : 'Smažou se i jeho tipy.', 'Smazat', () => {
        for (const i of ideasOf(p.id)) { const o = raw('i', i.id), rest = (shIdea(i.id) ? rawPids(o) : pidsOf(i)).filter(z => z !== p.id); put('i', i.id, rest.length ? whoPids(rest, o) : Object.assign({}, o, { x: 1 })); }
        put('p', p.id, Object.assign({}, raw('p', p.id), { x: 1 })); toast('Smazáno.'); renderTab();
      }, 'Nechat', true);
      $('#dkPF', d).onsubmit = ev => {
        ev.preventDefault();
        const name = cap($('#dkPn', d).value.trim()).slice(0, 60), bd = parseDate($('#dkPb', d).value), nd = parseDate($('#dkPd', d).value);
        if (!name) return;
        if (bd === null || nd === null) { $('#dkPe', d).textContent = 'Datum napište jako 14. 3. nebo 14. 3. 1965.'; return; }
        const nid0 = p ? p.id : nid(), old = p ? raw('p', p.id) : null;
        put('p', nid0, { ...(old && old.own ? { own: 1 } : {}), name, bday: bd, nd: nd ? mmdd(nd) : (old ? '' : ndFor(name)[0] || ''), budget: num($('#dkPr', d).value), notes: $('#dkPt', d).value.trim().slice(0, 2000), c: old ? old.c : now() });
        closeDlg(); toast(p ? 'Uloženo.' : `${name} je v Dárkovníku.`); renderTab();
      };
    }, p ? p.name : 'Nový člověk');
  }
  function dlgIdea(id, pid, pre) {
    const i0 = id ? raw('i', id) : null; if (id && !live(i0)) return;
    const i = i0 || Object.assign({ pid: pid || '', title: '', url: '', price: null, occ: 'kdykoli', status: 'tip', note: '' }, pre || {});
    const ps = people(), cur = pidsOf(i), isNew = !ps.length || !!(pre && pre.newName);
    openDlg(`<h2>${i0 ? 'Upravit tip' : 'Nový tip'}</h2>
      <form id="dkIF" autocomplete="off">
        <fieldset class="field dkwho"><legend>Pro koho <span class="small mut">– jde vybrat víc lidí, dárek pak bude společný</span></legend>
          <div class="dkchips">${ps.map(p => `<label class="dkchip"><input type="checkbox" name="dkIp" value="${esc(p.id)}"${cur.includes(p.id) ? ' checked' : ''}><span>${esc(p.name)}</span></label>`).join('')}<label class="dkchip"><input type="checkbox" id="dkInew"${isNew ? ' checked' : ''}><span>+ Nový člověk</span></label></div></fieldset>
        <label class="field" id="dkInl"${isNew ? '' : ' hidden'}><span>Jméno nového člověka</span><input class="inp" id="dkIn" maxlength="120" placeholder="víc jmen oddělte čárkou" value="${esc((pre && pre.newName) || '')}"></label>
        <p class="small mut" id="dkIw" aria-live="polite"></p><p class="small mut" id="dkIs2" aria-live="polite"></p>
        <label class="field"><span>Co</span><input class="inp" id="dkIt" maxlength="140" value="${esc(i.title)}" required></label>
        <label class="field"><span>Odkaz (nepovinné)</span><input class="inp" id="dkIu" type="url" inputmode="url" placeholder="https://…" value="${esc(i.url || '')}"></label>
        <div class="row wrap" style="gap:10px"><label class="field"><span>Cena (Kč)</span><input class="inp" id="dkIr" inputmode="numeric" value="${esc(i.price != null ? i.price : '')}" style="max-width:140px"></label>
        <label class="field grow"><span>Na kdy</span><select class="inp" id="dkIo">${Object.entries(OC).map(([k, l]) => `<option value="${k}"${k === i.occ ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>
        <div class="row wrap" style="gap:10px"><label class="field grow"><span>Obchod a č. objednávky</span><input class="inp" id="dkIsh" maxlength="120" value="${esc(i.shop || '')}" placeholder="když je objednané"></label>
        <label class="field grow"><span>Doručení – kde a kdy</span><input class="inp" id="dkIk" maxlength="120" value="${esc(i.kam || '')}" placeholder="např. Z-BOX, do 16. 12."></label></div>
        <label class="field"><span>Stav</span><select class="inp" id="dkIs">${Object.entries(ST).map(([k, l]) => `<option value="${k}"${k === i.status ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="field"><span>Poznámka</span><input class="inp" id="dkIx" maxlength="1000" value="${esc(i.note || '')}"></label>
        <p class="small" id="dkIe" role="alert" style="color:var(--bad)"></p>
        <div class="acts">${i0 ? '<button type="button" class="btn ghost" id="dkIdel">Smazat</button>' : '<button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button>'}<button type="submit" class="btn">${i0 ? 'Uložit' : 'Přidat tip'}</button></div>
      </form>`, d => {
      const newNames = () => ($('#dkInew', d).checked ? $('#dkIn', d).value.split(/\s*[,;]\s*/).map(x => x.trim()).filter(Boolean) : []);
      const who = () => {
        $('#dkInl', d).hidden = !$('#dkInew', d).checked;
        const n = $$('input[name=dkIp]:checked', d).length + newNames().length, pr = num($('#dkIr', d).value);
        const sel = $$('input[name=dkIp]:checked', d).map(x => x.value), see = seers(sel), sp = see.filter(l => sel.some(x => normT(pname(x)) === normT(nameOf(l))));
        $('#dkIs2', d).textContent = sp.length ? `Pozor, dárek uvidí i ten, kdo ho má dostat: ${joinN(sp.map(nameOf))}.` : see.length ? `Uvidí ho i ${joinN(see.map(nameOf))}.` : '';
        $('#dkIw', d).textContent = n > 1 ? `Společný dárek pro ${n} ${plural(n, 'člověka', 'lidi', 'lidí')}${pr ? ` – do rozpočtu každého se počítá ${kc(Math.round(pr / n))}` : ' – do rozpočtu každého se počítá díl ceny'}.` : '';
      };
      $$('.dkchips input', d).forEach(x => { x.onchange = () => { who(); if (x.id === 'dkInew' && x.checked) $('#dkIn', d).focus(); }; });
      $('#dkIn', d).addEventListener('input', who); $('#dkIr', d).addEventListener('input', who); who();
      const del = $('#dkIdel', d);
      if (del) del.onclick = () => confirmDlg('Smazat tip?', `„${i0.title}“ zmizí${shIdea(id) && seers(rawPids(i0)).length ? ` – nebude ho mít ani ${joinN(seers(rawPids(i0)).map(nameOf))}` : ''}.`, 'Smazat', () => { put('i', id, Object.assign({}, i0, { x: 1 })); toast('Tip je smazaný.'); renderTab(); }, 'Nechat', true);
      $('#dkIF', d).onsubmit = ev => {
        ev.preventDefault();
        const er = $('#dkIe', d), title = cap($('#dkIt', d).value.trim()).slice(0, 140), url = $('#dkIu', d).value.trim();
        if (!title) { er.textContent = 'Napište, co by to mělo být.'; return; }
        if (url && !/^https?:\/\//i.test(url)) { er.textContent = 'Odkaz musí začínat https://'; return; }
        const nn = newNames(); let pids = $$('input[name=dkIp]:checked', d).map(x => x.value);
        if ($('#dkInew', d).checked && !nn.length) { er.textContent = 'Napište jméno nového člověka.'; return; }
        if (!pids.length && !nn.length) { er.textContent = 'Vyberte, pro koho tip je.'; return; }
        pids = pids.concat(nn.map(ensurePerson));
        if (i0 && shIdea(id) && pids.some(isSh)) pids = pids.concat(rawPids(i0).filter(x => !person(x))); /* příjemce, kterého má jen ten druhý, u tipu zůstane */
        put('i', id || nid(), whoPids(pids, { title, url: url.slice(0, 500), price: num($('#dkIr', d).value), occ: $('#dkIo', d).value, status: $('#dkIs', d).value, note: $('#dkIx', d).value.trim().slice(0, 1000), shop: $('#dkIsh', d).value.trim().slice(0, 120), kam: $('#dkIk', d).value.trim().slice(0, 120), c: i0 ? i0.c : now() }));
        closeDlg(); toast(i0 ? 'Uloženo.' : new Set(pids).size > 1 ? `Společný tip je zapsaný – ${joinN([...new Set(pids)].map(pname))}.` : 'Tip je zapsaný.'); renderTab();
      };
    }, i0 ? 'Upravit tip' : 'Nový tip');
  }
  function ensurePerson(name) {
    const fs = people().filter(p => normT(p.name) === normT(name)), f = fs.find(p => !isSh(p.id)) || fs[0]; if (f) return f.id; /* dokud mám stejného i zvlášť, tip zůstane soukromý */
    const id = nid(); put('p', id, { name: cap(name).slice(0, 60), bday: '', nd: ndFor(name)[0] || '', budget: null, notes: '', c: now() }); return id;
  }
  /* „Babička a děda: …“, „Jana, Petr: …“ – víc lidí; když se někdo přesně tak jmenuje, je to jeden člověk */
  function namesIn(s) {
    const t = String(s || '').trim(); if (!t) return [];
    if (people().some(p => normT(p.name) === normT(t))) return [t];
    return t.split(/\s*(?:[,;+&]|\s(?:a|i)\s)\s*/i).map(x => x.trim()).filter(Boolean);
  }
  function addIdeas(pid, list) {
    const t = now(), n = list.length, who = whoPids([].concat(pid || []), {});
    list.forEach((x, k) => { put('i', nid(), { pid: who.pid, pids: who.pids, title: cap(String(x.title || '').trim()).slice(0, 140), url: /^https:\/\//i.test(x.url || '') ? String(x.url).slice(0, 500) : '', price: num(x.price), occ: OC[x.occ] ? x.occ : 'kdykoli', status: ST[x.status] ? x.status : 'tip', note: String(x.note || '').trim().slice(0, 1000), shop: String(x.shop || '').trim().slice(0, 120), kam: String(x.kam || '').trim().slice(0, 120), c: t + k }, t + n - k); });
    return n;
  }
  function quick(raw) {
    const q = parseQuick(raw); if (!q.title) { toast('Napište, co by to mělo být.'); return; }
    if (!q.person) { dlgIdea(null, V.dkF && V.dkF.p || '', { title: q.title, url: q.url, price: q.price, occ: q.occ }); return; }
    const pids = [...new Set(namesIn(q.person).map(ensurePerson))];
    put('i', nid(), whoPids(pids, { title: q.title, url: q.url, price: q.price, occ: q.occ, status: 'tip', note: '', c: now() }));
    const see = seers(pids).map(nameOf);
    toast((pids.length > 1 ? `Společný tip je zapsaný – ${joinN(pids.map(pname))}.` : `Tip pro ${pname(pids[0])} je zapsaný.`) + (see.length ? ` Vidí ho i ${joinN(see)}.` : '')); renderTab();
  }

  /* ---------- sdílení člověka s druhým rodičem ---------- */
  const SHERR = r => (!r || r.err === 'net' ? 'Na sdílení je potřeba internet. Zkuste to, až bude signál.' : r.err === 'auth' ? 'Přihlášení vypršelo – přihlaste se prosím znovu.' : r.err === 'recipient' ? `${nameOf(r.who)} od vás dostává dárky, proto je vidět nemůže.` : r.err === 'member' ? `${nameOf(r.who)} nemá Dárkovník povolený (Rodina → Přístupy).` : r.err === 'owner' ? 'Sdílení může měnit jen ten, kdo ho nastavil.' : 'Nepovedlo se to uložit. Zkuste to za chvíli.');
  /* nejdřív odeslat, co čeká v telefonu, pak přenést na serveru a stáhnout výsledek */
  async function shareCall(fn, a) {
    const m = me(); if (!m || navigator.onLine === false) return { err: 'net' };
    await sync(); if (st.err) return { err: st.err === 'sit' ? 'net' : st.err };
    let r; try { r = await Sync.rpc(fn, Object.assign({ p_login: m.l, p_tok: m.t }, a)); } catch (e) { return { err: 'net' }; }
    if (r && r.ok) { await sync(); for (const id of a.p_ids || []) sh.seen[id] = 1; persistSh(); }
    return r || { err: 'chyba' };
  }
  function dlgShare(id) {
    const p = id ? person(id) : null, com = !!p && isSh(id), l = myL(); if (!l || (id && !p)) return;
    const endT = n => `${n}: oba si necháte vlastní kopii se vším, co tam teď je. Další změny už navzájem neuvidíte.`;
    const stop = (fn, a, done) => async () => { const r = await shareCall(fn, a); toast(r.ok ? done : SHERR(r)); renderTab(); };
    if (com && p.o && p.o !== l) {
      openDlg(`<h2>${esc(p.name)}</h2><p>Sdílí: <b>${esc(nameOf(p.o))}</b>. Tipy, ceny, stav nákupů, rozpočet i poznámky vidíte a můžete měnit oba.</p><div class="acts"><button type="button" class="btn ghost" id="dkSx">Odejít ze sdílení</button><button type="button" class="btn" data-act="dlgClose">Zavřít</button></div>`, d => {
        $('#dkSx', d).onclick = () => confirmDlg('Odejít ze sdílení?', endT(p.name), 'Odejít', stop('expres_giftsh_leave', { p_ids: [id] }, 'Hotovo – máte vlastní kopii.'), 'Nechat', true);
      }, 'Sdílení');
      return;
    }
    const vs = viewers(), can = vs.filter(v => !v.no || (com && (p.m || []).includes(v.l))), fam = famNames(), own = people().filter(x => !isSh(x.id) && !people().some(y => isSh(y.id) && normT(y.name) === normT(x.name)));
    const pre = new Set(com ? [] : id ? [id] : fam.map(x => x.id)), on = new Set(com ? p.m : can.length === 1 ? [can[0].l] : []), N = fam.map(x => x.name);
    openDlg(`<h2>${com ? 'Sdílení: ' + esc(p.name) : 'Sdílet'}</h2>
      <p class="small mut">${com ? 'Kdo je zaškrtnutý, vidí a může měnit všechno, co tu je.' : 'Koho vyberete, toho budete mít společného: tipy, ceny, stav nákupů, rozpočet i poznámky uvidíte a můžete měnit oba. Ostatní lidé z vašeho Dárkovníku zůstanou jen vám.'}</p>
      <form id="dkSF">
        ${com ? '' : `<fieldset class="field dkwho"><legend>Koho</legend><div class="dkchips">${own.map(x => `<label class="dkchip"><input type="checkbox" name="dkSp" value="${esc(x.id)}"${pre.has(x.id) ? ' checked' : ''}><span>${esc(x.name)}</span></label>`).join('')}</div></fieldset>`}
        <fieldset class="field dkwho"><legend>S kým</legend>${can.length ? `<div class="dkchips">${can.map(v => `<label class="dkchip"><input type="checkbox" name="dkSm" value="${esc(v.l)}"${on.has(v.l) ? ' checked' : ''}><span>${esc(v.p.name)}</span></label>`).join('')}</div>` : '<p class="small mut">V rodině zatím není nikdo dospělý s vlastním přihlášením. Přidáte ho v Rodině.</p>'}</fieldset>
        ${N.length ? `<p class="small note-box dknb" style="margin-top:14px">${ic('lock')} ${esc(joinN(N))} z toho ${N.length > 1 ? 'nic neuvidí, ani jeden u druhého' : 'nic neuvidí'}. Kdo od vás dostává dárky, toho tu vybrat nejde.</p>` : ''}
        <p class="small" id="dkSe" role="alert" style="color:var(--bad)"></p>
        <div class="acts">${com ? '<button type="button" class="btn ghost" id="dkSx">Přestat sdílet</button>' : '<button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button>'}<button type="submit" class="btn">${com ? 'Uložit' : 'Sdílet'}</button></div>
      </form>`, d => {
      const end = stop('expres_giftsh_set', { p_ids: [id], p_members: [] }, 'Sdílení skončilo – každý máte vlastní kopii.'), ask = () => confirmDlg('Přestat sdílet?', endT(p.name), 'Přestat sdílet', end, 'Nechat', true);
      if ($('#dkSx', d)) $('#dkSx', d).onclick = ask;
      $('#dkSF', d).onchange = () => { $('#dkSe', d).textContent = ''; };
      $('#dkSF', d).onsubmit = async ev => {
        ev.preventDefault();
        const er = $('#dkSe', d), ids = com ? [id] : $$('input[name=dkSp]:checked', d).map(x => x.value), mem = $$('input[name=dkSm]:checked', d).map(x => x.value), b = $('button[type=submit]', d);
        if (!ids.length) { er.textContent = 'Vyberte, koho chcete sdílet.'; return; }
        if (!mem.length) { if (com) ask(); else er.textContent = 'Vyberte, s kým.'; return; }
        const names = joinN(ids.map(pname)); er.textContent = ''; b.disabled = true; b.textContent = 'Ukládám…';
        const r = await shareCall('expres_giftsh_set', { p_ids: ids, p_members: mem });
        if (!r.ok) { b.disabled = false; b.textContent = com ? 'Uložit' : 'Sdílet'; er.textContent = SHERR(r); return; }
        if (d.isConnected) closeDlg();
        toast(`${names}: teď vidí i ${joinN(mem.map(nameOf))}.`); renderTab();
      };
    }, 'Sdílet');
  }

  function init() {
    document.addEventListener('submit', e => { if (e.target && e.target.id === 'dkQ') { e.preventDefault(); const v = $('#dkQi').value.trim(); if (v) quick(v); } });
    document.addEventListener('change', e => {
      const t = e.target; if (!t) return;
      if (t.dataset && t.dataset.dkst) { const i = raw('i', t.dataset.dkst); if (live(i)) { put('i', t.dataset.dkst, Object.assign({}, i, { status: t.value })); renderTab(); } }
      else if (t.dataset && t.dataset.dkbuy) { const i = raw('i', t.dataset.dkbuy); if (live(i)) { put('i', t.dataset.dkbuy, Object.assign({}, i, { status: 'koupeno' })); toast(`Koupeno: ${i.title}`); setTimeout(renderTab, 250); } }
      else if (t.id === 'dkFp') { V.dkF.p = t.value; renderTab(); }
    });
    document.addEventListener('input', e => { if (e.target && e.target.id === 'dkFq') { V.dkF.q = e.target.value; clearTimeout(init.t); init.t = setTimeout(() => { const pos = e.target.selectionStart; renderTab(); const f = $('#dkFq'); if (f) { f.focus(); try { f.setSelectionRange(pos, pos); } catch (x) { /* nic */ } } }, 300); } });
    addEventListener('online', () => soon(500));
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && me() && V.tab === 'darky') soon(300); });
    /* s běžnou synchronizací rodiny (po 2 minutách): co změnil druhý rodič, naskočí v otevřených Dárkách hned, jinde nejvýš jednou za 5 minut */
    BUS.addEventListener('sync', () => { if (!me() || !Acct.can('darky')) return; load(); if (now() - Math.max(sh.at, st.at) > (V.tab === 'darky' ? 1 : 5) * 6e4) soon(600); });
  }
  const acts = {
    dkTab: el => { V.dkTab = el.dataset.t; renderTab(); },
    dkFs: el => { V.dkF.s = el.dataset.v; renderTab(); },
    dkPerson: el => dlgPerson(el && el.dataset ? el.dataset.id : null),
    dkShare: el => dlgShare((el && el.dataset && el.dataset.id) || null),
    dkJoin: async el => {
      const id = el.dataset.id, ps = people(), tw = id ? ps.filter(p => p.id === id).map(p => ({ p, s: ps.find(x => isSh(x.id) && normT(x.name) === normT(p.name)) })).filter(t => t.s) : twins(); if (!tw.length) return;
      el.disabled = true; if (id) closeDlg();
      await sync(); let n = 0; for (const t of tw) if (!st.err && await join(t)) n++;
      if (n) seenAll();
      await sync();
      toast(n === tw.length ? `Propojeno: ${joinN(tw.map(t => t.p.name))}. Teď to vidíte oba.` : SHERR({ err: st.err === 'auth' ? 'auth' : 'net' })); renderTab();
    },
    dkJoinNo: () => { seenAll(); for (const t of twins()) put('p', t.p.id, Object.assign({}, st.data.p[t.p.id], { own: 1 })); toast('Nechávám zvlášť. Propojit to jde kdykoli v kartě člověka.'); renderTab(); },
    dkSeen: () => { seenAll(); renderTab(); },
    dkIdea: el => dlgIdea(el.dataset.id || null, el.dataset.pid || ''),
    dkFam: el => { const id = ensurePerson(el.dataset.n); toast(`${pname(id)} je v Dárkovníku.`); renderTab(); },
    dkDec: el => {
      const id = el.dataset.id, i = raw('i', id); if (!live(i)) return;
      const v = i.status === el.dataset.v ? 'tip' : el.dataset.v;
      put('i', id, Object.assign({}, i, { status: v }));
      const g = el.closest('.dkdec'); if (g) $$('button', g).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      const row = el.closest('.dkrow');
      if (row) { const by = $('.dkby', row); if (by) by.remove(); const mk = $('.dkmk', row), s = $('select.dkst', row), lb = $('.dkstl', row); if (mk) mk.className = 'dkmk s-' + v; if (s) { s.value = v; s.className = 'dkst s-' + v; } if (lb) lb.textContent = ST[v]; }
    },
    dkGot: el => { const i = raw('i', el.dataset.id); if (live(i)) { put('i', el.dataset.id, Object.assign({}, i, { status: 'koupeno' })); toast(`Doma: ${i.title}`); renderTab(); } },
    dkGive: el => { const i = raw('i', el.dataset.id); if (live(i)) { put('i', el.dataset.id, Object.assign({}, i, { status: 'darovano' })); toast('Darováno 🎁'); renderTab(); } },
    dkImport: () => { const n = importOld(); toast(n ? `Přeneseno ${n} ${plural(n, 'položka', 'položky', 'položek')}.` : 'Nebylo co přenést.'); renderTab(); },
    dkImportNo: () => { lsSet('jx1:dkimp', '1'); renderTab(); }
  };
  return { init, view, homeInfo, acts, sync, _: { parseQuick, ndFor, people, ideas, load, importOld, oldData, occasions, addIdeas, ensurePerson, ST, pidsOf, namesIn, occOf, isSh, viewers, twins, put, raw, shared: () => { load(); return sh; }, patch: (id, pt) => { const i = raw('i', id); if (live(i)) put('i', id, Object.assign({}, i, pt)); } } };
})();
