'use strict';
/* ---------- Účet: jméno a heslo místo propojování telefonů ----------
   Kdo se přihlásí, má na tom zařízení celou rodinu: členy, postup, Školu, úkoly i nákupní seznam.
   Heslo zařízení nikdy neopustí. PBKDF2 z něj odvodí otisk pro server a klíč, kterým je zašifrovaný kód rodiny.
   Server zná jen bcrypt otisku a zašifrovaný kód; po 5 špatných heslech účet na čas zamkne (15 min, 30 min, 1 h…).
   Přihlášené zařízení má relaci (token). První účet v rodině je správce: zakládá přihlášení ostatním a nastavuje, co kdo smí.
   E-mail u účtu: přihlášení e-mailem (server k němu najde přihlašovací jméno), zapomenuté heslo odkazem z e-mailu
   a pozvánka do rodiny e-mailem – člen si heslo nastaví sám (funkce expres-mail, odkaz …#heslo=…). */
const Acct = (() => {
  const LK = 'jx1:acct', LL = 'jx1:accts', ITER = 150000;
  const te = new TextEncoder();
  const hexs = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
  const cat = (a, b) => { const u = new Uint8Array(a.length + b.length); u.set(a); u.set(b, a.length); return u; };
  const b64 = u => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(String(s || '')), c => c.charCodeAt(0));
  /* „Babička Nováková“ → „babickanovakova“: na háčky, velká písmena a mezery se při přihlášení nehledí */
  /* přihlašovací jméno se ukládá malými písmeny (velikost písmen při přihlášení nevadí), ukazuje se s velkým prvním: Michal */
  const showL = l => { const t = String(l || ''); return t ? t.charAt(0).toLocaleUpperCase('cs') + t.slice(1) : t; };
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9._-]/g, '').slice(0, 40);
  const jget = k => { try { return JSON.parse(lsGet(k) || 'null'); } catch (e) { return null; } };
  /* účet tohoto zařízení – platí, jen dokud je zařízení v rodině, ke které účet patří. t = relace, r = role, m = práva */
  const mine = () => { const o = jget(LK); return o && o.l && Sync.linked && o.f === Sync.code ? o : null; };
  const setMine = o => lsSet(LK, JSON.stringify(o));
  /* správce je správcem, jen dokud je na jeho zařízení otevřený on sám – ne když ho má půjčené dítě */
  const isAdmin = () => { const m = mine(); return !!(m && m.t && m.r === 'admin' && !foreign()); };
  let list = jget(LL);
  const accts = () => (list && list.f === Sync.code && Array.isArray(list.a) ? list.a : []);
  const acctOf = pid => accts().find(x => x.pid === pid) || null;
  const loginOf = pid => { const a = acctOf(pid); return a ? a.login : ''; };
  const ownAcct = () => { const m = mine(); return m ? accts().find(a => a.login === m.l) || null : null; };
  const appUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');

  /* ---------- čí je tohle zařízení ----------
     Přihlášené zařízení patří svému účtu a otevřený je na něm jeho profil. Kdo má vlastní přihlášení, toho profil se jinde otevře
     jen jeho heslem nebo přihlašovacím odkazem. Správce může na svém zařízení otevřít kohokoli z rodiny: jen se podívat
     (po zavření aplikace je tu zase on), nebo zařízení půjčit – pak na něm zůstane ten druhý a zpátky na správce se jde jen heslem. */
  const PEEK = 'jx1:peek', LEND = 'jx1:lend';
  const alive = pid => { const x = pid ? S.profiles[pid] : null; return x && !x.deleted ? x : null; };
  const devPid = () => { const m = mine(); return m && alive(m.p) ? m.p : ''; };
  const foreign = () => { const d = devPid(); return !!(d && CUR() && CURPID !== d); };
  const peek = () => lsGet(PEEK) === '1', flag = (k, on) => { if (on) lsSet(k, '1'); else if (lsGet(k)) { try { localStorage.removeItem(k); } catch (e) { /* nic */ } } };
  const home = () => { flag(PEEK, false); flag(LEND, false); };
  const grown = x => x.age === 'adult' || (acctOf(x.id) || {}).role === 'admin';
  const known = () => !Sync.linked || !!(list && list.f === Sync.code);   /* víme, kdo má vlastní přihlášení? */
  const noLogin = x => !acctOf(x.id) && !grown(x);   /* dítě bez vlastního přihlášení: půjčuje si zařízení rodičů */
  /* jde na tomhle zařízení otevřít člena bez hesla? */
  function mayOpen(pid) {
    const x = alive(pid), m = mine(), d = devPid(); if (!x) return false;
    if (pid === CURPID) return true;
    if (!m || !d) return !grown(x) || (known() && !acctOf(pid));
    if (m.r !== 'admin') return pid === d || noLogin(x);
    if (CURPID === d || (foreign() && peek())) return true;
    return pid !== d && !grown(x);
  }
  /* nabízet přepínání? U člena jen tehdy, když je v rodině dítě bez vlastního přihlášení */
  const canSwitch = () => { const m = mine(); if (!m) return true; return m.r === 'admin' ? profilesList().length > 1 : profilesList().some(x => x.id !== CURPID && mayOpen(x.id)); };
  const switchBtn = x => { const m = mine(), ok = mayOpen(x.id); return x.id === CURPID || (!ok && m && m.r !== 'admin') ? '' : `<button class="btn sm ghost" data-act="pick" data-id="${x.id}"${ok ? '' : ' title="Jen heslem"'}>${ok ? '' : ic('lock') + ' '}Přepnout</button>`; };
  /* otevře profil, když se to smí; jinak si řekne o heslo. go = co udělat potom */
  function openAs(pid, go) {
    const x = alive(pid), m = mine(), d = devPid(); if (!x) return;
    if (!mayOpen(pid)) {
      const a = acctOf(pid);
      if (!known()) { refresh().then(() => { if (known()) openAs(pid, go); else toast('Teď nejde ověřit, kdo má vlastní přihlášení. Zkuste to za chvíli s internetem.'); }); return; }
      if (m && m.r !== 'admin') { toast(`Tohle zařízení je přihlášené jako ${alive(d) ? alive(d).name : showL(m.l)}. Jiný profil se tu otevřít nedá.`); return; }
      if (!a) { toast(`Profil ${x.name} jde otevřít až po návratu na profil ${alive(d) ? alive(d).name : 'správce'}.`); return; }
      dlgLogin(a.email || showL(a.login), x); return;
    }
    if (m && m.r === 'admin' && CURPID === d && pid !== d) { dlgLend(x, alive(d), go); return; }
    if (pid === d) home();
    go();
  }
  function dlgLend(x, me, go) {
    openDlg(`<h2>Otevřít profil: ${esc(x.name)}</h2>
      <button type="button" class="lendb" id="leP"><b>Jen se podívat</b><span class="small mut">Zpátky se vrátíte jedním klepnutím. Po zavření aplikace je tu zase ${esc(me.name)}.</span></button>
      <button type="button" class="lendb" id="leL"><b>${ic('lock')} Půjčit zařízení</b><span class="small mut">Zůstane tu ${esc(x.name)}. Zpátky na profil ${esc(me.name)} se jde jen vaším heslem a s internetem.</span></button>
      <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button></div>`, d => {
      const run = (k, o) => { flag(k, true); flag(o, false); closeDlg(); go(); };
      $('#leP', d).onclick = () => run(PEEK, LEND); $('#leL', d).onclick = () => run(LEND, PEEK);
    }, 'Otevřít profil');
  }
  /* hlídá, aby na přihlášeném zařízení nezůstal otevřený někdo cizí. Vrací true, když profil vrátil zpátky.
     boot = právě se spouští aplikace: správce, který se jen díval, je zase u sebe */
  function guard(boot) {
    const m = mine(), d = devPid(); if (!m || !m.r || !d) return false;
    if (CURPID === d) { if (boot) home(); return false; }
    const x = CUR();
    if (m.r === 'admin') {
      if (peek() && (boot || !x)) { home(); setCur(d); return true; }
      if (!peek()) flag(LEND, true);   /* otevřený je někdo jiný, nebo zůstal výběr „Kdo jste?“: na správce jen heslem */
      return false;
    }
    if (x && noLogin(x)) return false;
    setCur(d); return true;
  }
  const guardTxt = () => { const m = mine(), x = alive(devPid()); return m && x && m.r !== 'admin' ? `Tohle zařízení je přihlášené jako ${x.name}, otevřel se zase vlastní profil.` : ''; };
  const idle = () => !$('#layer').firstChild && !$('#dlg').firstChild;
  function check() { if (!idle() || !guard()) return; V.pick = false; V.ftWho = ''; V.lkWho = ''; render(); const t = guardTxt(); if (t) toast(t); }
  const peeking = () => foreign() && peek();
  /* správce se jen dívá na cizí profil: nahoře pořád vidí, čí je, a jedním klepnutím je zpátky */
  function peekHTML() {
    if (!peeking()) return ''; const x = alive(devPid());
    return `<div class="peekbar"><span class="grow">Díváte se na profil <b>${esc(CUR().name)}</b></span><button class="btn sm" data-act="pick" data-id="${esc(x.id)}">Zpět: ${esc(x.name)}</button></div>`;
  }
  /* aplikace otevřená dvakrát: jakmile se zařízení v jednom okně půjčí (nebo heslem vrátí), druhé okno to převezme */
  addEventListener('storage', e => { if (e.key === LEND && (e.newValue === '1' ? CURPID && CURPID === devPid() : foreign() && !peek() && idle())) location.reload(); });

  const waitTxt = s => (s >= 5400 ? Math.ceil(s / 3600) + ' h' : Math.max(1, Math.ceil(s / 60)) + ' min');

  /* ---------- práva: co kdo v aplikaci vidí a smí (správce smí všechno) ---------- */
  const AREAS = [['ukoly', 'Úkoly', 'vidí svoje úkoly'], ['ukolyZadat', 'Zadávat úkoly', 'ostatním, hlavně dětem'], ['skola', 'Škola', 'rozvrh, úkoly a plán učení'], ['znamky', 'Známky', 'z Bakalářů'],
    ['nakup', 'Nákupní seznam', ''], ['nakupP', 'Soukromá sekce nákupu', 'dárky a překvapení'], ['nakupVl', 'Vlastní nákupní seznam', 'jen pro sebe místo rodinného – rodinný ani soukromou sekci pak neuvidí'], ['darky', 'Dárkovník', 'vlastní tipy na dárky'], ['kalendar', 'Rodinný kalendář', 'narozeniny, prázdniny, události'], ['leky', 'Léky a vitamíny', 'vlastní rozvrh a připomínky'], ['lekyDeti', 'Léky dětí', 'vidí a hlídá rozvrh dětí'], ['recepty', 'Receptář', 'jídla, smoothie a stacky'], ['fitness', 'Fitness', 'tréninky, jídelníček a dech'], ['prace', 'Práce', 'soukromé – Myčka, Fashion Avenue, uzávěrky pro účetní'], ['dohled', 'Kdo se učí', 'vidí, kdo se právě učí, a může radit'], ['rodina', 'Upravovat rodinu', 'přidávat a měnit členy']];
  const ADULT = new Set(['ukolyZadat', 'nakupP', 'lekyDeti']), OFF = new Set(['nakupVl']); /* OFF = jen když ho správce zapne */
  const PRIV = new Set(['prace']); /* soukromé: správce ano, ostatní jen když ho správce zapne – a jen dospělým */
  const defCan = (area, p) => (OFF.has(area) || PRIV.has(area) ? false : ADULT.has(area) ? !!p && p.age === 'adult' : true);
  function can(area, p) {
    p = p || CUR(); if (!p) return true;
    const m = mine();
    if (PRIV.has(area) && p.id === CURPID && !(m && m.t && (m.r === 'admin' || (m.m || {})[area] === true))) return false; /* soukromé jen na zařízení přihlášeném účtem, který na to sám má právo */
    const a = acctOf(p.id) || (m && m.p === p.id ? { role: m.r, perm: m.m } : null);
    if (a && a.role === 'admin') return !OFF.has(area); /* správce smí všechno – vlastní nákup ale jen ten, komu ho zapne */
    const v = a && a.perm ? a.perm[area] : undefined;
    if (PRIV.has(area)) return v === true && !!p && p.age === 'adult';
    return v === true || v === false ? v : defCan(area, p);
  }

  /* ---------- kryptografie ---------- */
  async function keys(login, pass, salt) {
    if (!(window.crypto && crypto.subtle)) throw new Error('Tenhle prohlížeč neumí bezpečné přihlášení. Zkuste Chrome nebo Safari.');
    const base = await crypto.subtle.importKey('raw', te.encode(pass), 'PBKDF2', false, ['deriveBits']);
    const m = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode((salt || 'rodinny-expres/') + login), iterations: ITER }, base, 256));
    const part = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', cat(m, te.encode('/' + t))));
    return { ver: hexs(await part('server')), key: await crypto.subtle.importKey('raw', await part('klic'), 'AES-GCM', false, ['encrypt', 'decrypt']) };
  }
  async function seal(key, o) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(cat(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(o)))))); }
  async function unseal(key, s) { const u = unb64(s); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)))); }

  /* ---------- pravidla a server ---------- */
  const WEAK = new Set('123456 1234567 12345678 123456789 1234567890 654321 111111 000000 123123 121212 112233 696969 heslo1 heslo12 heslo123 hesloheslo password qwerty qwertz asdfgh yxcvbn abc123 abcdef'.split(' '));
  const loginErr = l => (l.length < 3 ? 'Přihlašovací jméno musí mít aspoň 3 písmena nebo číslice.' : '');
  function passErr(l, p) {
    if (p.length < 6) return 'Heslo musí mít aspoň 6 znaků.';
    if (p.length > 200) return 'Heslo je moc dlouhé.';
    if (WEAK.has(p.toLowerCase()) || /^(.)\1+$/.test(p) || norm(p) === l) return 'Tohle heslo jde snadno uhodnout. Zkuste třeba dvě slova a číslo, například „modratramvaj7“.';
    return '';
  }
  function need() {
    if (!Sync.ready) throw new Error('Přihlášení tady není dostupné. Otevřete aplikaci v prohlížeči nebo z plochy.');
    if (navigator.onLine === false) throw new Error('Na přihlášení je potřeba internet. Zkuste to, až bude signál.');
  }
  async function rpc(fn, a) {
    try { return await Sync.rpc(fn, a); }
    catch (e) { throw new Error(e.name === 'AbortError' ? 'Server neodpověděl včas. Zkuste to znovu.' : /nastavené/.test(e.message || '') ? 'Přihlašování se na serveru ještě zapíná. Zkuste to prosím za chvíli.' : e.message || 'Chyba sítě.'); }
  }
  const by = () => { const m = mine(); return m && m.t ? { p_by: m.l, p_tok: m.t } : { p_by: null, p_tok: null }; };
  function errTxt(c, l) {
    return c === 'taken' ? `Jméno „${l}“ už používá jiný účet. Pokud je váš, zvolte Přihlásit se. Jinak vyberte jiné jméno.`
      : c === 'exists' ? `Účet „${l}“ už v rodině je.`
      : c === 'auth' ? (mine() ? 'Přihlášení na tomhle zařízení vypršelo. Přihlaste se prosím znovu.' : 'V rodině už účty jsou. Přihlášení vám nastaví správce rodiny v Rodině – pak se tu jen přihlaste.')
      : c === 'admin' ? 'Tohle smí jen správce rodiny.' : c === 'last' ? 'Rodina musí mít aspoň jednoho správce.'
      : c === 'limit' ? 'Rodina už má moc účtů.' : c === 'family' ? 'Rodina na serveru chybí. Zkuste to za chvíli znovu.' : 'Nepovedlo se to uložit. Zkuste to za chvíli.';
  }
  /* ---------- e-mail: přihlášení e-mailem, odkaz na nové heslo, pozvánka do rodiny ---------- */
  const isMail = s => String(s || '').includes('@');
  const mailNorm = s => String(s || '').trim().toLowerCase();
  const mailOk = s => s.length <= 120 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
  function mailErr(c) {
    return c === 'smtp' ? 'Posílání e-mailů ještě není zapnuté. Řekněte správci rodiny.'
      : c === 'none' ? 'S tímhle e-mailem tu žádný účet není. Zkuste přihlašovací jméno, nebo ať vám správce rodiny pošle pozvánku.'
      : c === 'rate' ? 'Odkazů už odešlo dost. Zkuste to za hodinu.'
      : c === 'esc' ? 'Obnova e-mailem se pro vaši rodinu teprve zapíná. Stačí, když někdo z rodiny otevře aplikaci, kde je přihlášený – pak to půjde.'
      : c === 'email' ? 'Tohle nevypadá jako e-mail.' : c === 'etaken' ? 'Tenhle e-mail už má jiný účet.'
      : c === 'admin' ? 'Tohle smí jen správce rodiny.' : c === 'auth' ? 'Přihlášení na tomhle zařízení vypršelo. Přihlaste se prosím znovu.'
      : c === 'hasmail' ? 'Má vlastní e-mail – přihlašovací odkaz si nechá poslat na něj.' : c === 'admin2' ? 'Druhý správce si odkaz udělá sám: Rodina → své jméno → Přihlásit další zařízení.'
      : c === 'pid' ? 'Tenhle člen v rodině na serveru chybí. Zkuste to za chvíli znovu.' : c === 'login' ? 'Nepodařilo se vytvořit přihlašovací jméno.'
      : c === 'send' ? 'E-mail se nepodařilo odeslat. Zkuste to za chvíli.' : c === 'used' ? 'Tenhle odkaz už byl použitý.' : c === 'old' ? 'Platnost odkazu vypršela.'
      : 'Nepovedlo se. Zkuste to za chvíli.';
  }
  async function mailFn(body) {
    need();
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 30000);
    try {
      const r = await fetch(Sync.cfg().url + '/functions/v1/expres-mail', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: Sync.cfg().key }, body: JSON.stringify(body), signal: ctl.signal, credentials: 'omit' });
      if (!r.ok) throw Object.assign(new Error(r.status === 404 ? mailErr('smtp') : 'Server odpověděl chybou ' + r.status + '.'), { code: r.status === 404 ? 'smtp' : 'http' });
      return await r.json();
    } catch (e) { throw new Error(e.name === 'AbortError' ? 'Server neodpověděl včas. Zkuste to znovu.' : e.message || 'Chyba sítě.'); }
    finally { clearTimeout(t); }
  }
  /* kdo z rodiny má přihlášení; vrací true, jen když se seznam změnil (ať se obrazovka zbytečně nepřekresluje) */
  let tried = 0;
  async function refresh() {
    if (!Sync.linked || navigator.onLine === false) return false;
    tried = Date.now();
    try {
      const a = await Sync.rpc('expres_acct_list', { p_code: Sync.code });
      if (!Array.isArray(a)) return false;
      const was = JSON.stringify(accts());
      list = { f: Sync.code, at: Date.now(), a }; lsSet(LL, JSON.stringify(list));
      return JSON.stringify(a) !== was;
    } catch (e) { return false; /* zůstane poslední známý seznam */ }
  }
  const stale = () => Date.now() - tried > 60000 && (!list || list.f !== Sync.code || Date.now() - (list.at || 0) > 60000);
  const calm = () => CUR() && !$('#layer').firstChild && !$('#dlg').firstChild;
  /* role a práva tohoto zařízení; když správce přihlášení zrušil, zařízení se odhlásí */
  let meAt = 0;
  async function refreshMe(force) {
    const m = mine(); if (!m || !m.t || navigator.onLine === false || (!force && Date.now() - meAt < 30 * 6e4)) return;
    meAt = Date.now();
    let r; try { r = await Sync.rpc('expres_acct_me', { p_login: m.l, p_tok: m.t }); } catch (e) { return; }
    if (r && r.ok) {
      const ch = r.role !== m.r || JSON.stringify(r.perm || {}) !== JSON.stringify(m.m || {});
      setMine(Object.assign(m, { r: r.role, m: r.perm || {}, p: r.pid || m.p, rec: !!r.rec }));
      if (ch && calm()) render();
    } else if (r && r.ok === false) {
      try { await Sync.run(); } catch (e) { /* nic */ }
      toast('Přihlášení na tomhle zařízení skončilo. Přihlaste se znovu.');
      setTimeout(wipeAndReload, 1800);
    }
  }
  function wipeAndReload() {
    Object.assign(S, { profiles: {}, progress: {}, custom: {}, family: { goal: 600, won: [] }, remote: {} }); setCur(null);
    try { sessionStorage.setItem('jx1:wipe', '1'); } catch (e) { /* smaže se aspoň teď */ }
    wipeDevice();
    location.replace(location.pathname);
  }

  /* ---------- založení účtu / nové heslo ---------- */
  async function put(pid, l, pass, isNew, opt) {
    need();
    const e = loginErr(l) || passErr(l, pass); if (e) throw new Error(e);
    const fresh = !Sync.linked, m0 = mine();
    if (fresh) { dropAuto(true); await Sync.create(); }
    const k = await keys(l, pass);
    let r = null;
    try { r = await rpc('expres_acct_put', Object.assign({ p_code: Sync.code, p_login: l, p_ver: k.ver, p_enc: await seal(k.key, { f: Sync.code, v: 1 }), p_pid: pid || null, p_new: !!isNew }, by())); }
    catch (x) { if (fresh) Sync.leave(); throw x; }
    if (!r || !r.ok) {
      if (fresh) Sync.leave();   /* rodina založená jen kvůli tomuhle pokusu – zařízení zůstane jako dřív */
      const x = new Error(errTxt(r && r.err, l)); x.code = r && r.err; throw x;
    }
    /* vlastní účet na tomhle zařízení: rovnou přihlásit (relace pro správu) */
    if (pid && pid === CURPID && (!m0 || (m0.l === l && !m0.t))) {
      const s = await rpc('expres_acct_login', { p_login: l, p_ver: k.ver });
      if (s && s.ok) setMine({ l, p: pid, f: Sync.code, t: s.tok, r: s.role, m: s.perm || {}, rec: !!s.rec });
    }
    let rec = '';
    if (r.new && pid && pid === CURPID && mine() && mine().t && mine().l === l && !(opt && opt.noRec)) { try { rec = await recSave(recNew()); } catch (x) { /* kód si vytvoří později v Rodině */ } }
    await refresh();
    return { l, role: r.role, rec };
  }

  /* ---------- zapomenuté heslo ---------- */
  const RSALT = 'rodinny-expres/zachrana/';
  const recNew = () => famNew().slice(0, 16);
  /* přihlášený si uloží (nový) záchranný kód: server zná jen jeho otisk a kód rodiny zašifrovaný klíčem z něj */
  async function recSave(code) {
    const m = mine(); if (!m || !m.t) throw new Error('Nejdřív se přihlaste.');
    const k = await keys(m.l, code, RSALT);
    const r = await rpc('expres_acct_rec_set', { p_login: m.l, p_tok: m.t, p_rver: k.ver, p_renc: await seal(k.key, { f: Sync.code, v: 1 }) });
    if (!r || !r.ok) throw new Error(errTxt(r && r.err, m.l));
    setMine(Object.assign(mine(), { rec: true }));
    return famFmt(code);
  }
  /* nové heslo se záchranným kódem – jde i na úplně novém zařízení */
  async function recover(raw, codeRaw, pass) {
    need();
    const l = norm(raw), code = famNorm(codeRaw);
    if (loginErr(l)) throw new Error('Napište přihlašovací jméno.');
    if (code.length !== 16) throw new Error('Záchranný kód má 16 znaků – 4 skupiny po 4.');
    const e = passErr(l, pass); if (e) throw new Error(e);
    const rk = await keys(l, code, RSALT);
    const r = await rpc('expres_acct_recover', { p_login: l, p_rver: rk.ver });
    if (!r || !r.ok) throw new Error(r && r.err === 'locked' ? `Moc špatných pokusů za sebou. Zkuste to znovu za ${waitTxt(r.wait || 900)}.` : 'Jméno nebo záchranný kód nesedí.');
    let b = null; try { b = await unseal(rk.key, r.renc); } catch (x) { /* níž */ }
    const f = famNorm(b && b.f); if (f.length < 16) throw new Error('Záchranný kód se nepodařilo použít.');
    const k = await keys(l, pass);
    const w = await rpc('expres_acct_recover', { p_login: l, p_rver: rk.ver, p_ver: k.ver, p_enc: await seal(k.key, { f, v: 1 }) });
    if (!w || !w.ok) throw new Error('Nové heslo se nepodařilo uložit. Zkuste to znovu.');
    return login(l, pass);
  }
  /* správce, který se ještě nikdy nepřihlásil (třeba překlep při zakládání): nové heslo ze zařízení v rodině */
  const freshable = () => (accts().some(a => a.role === 'admin' && a.last) ? [] : accts().filter(a => a.role === 'admin' && !a.last));
  async function fresh(l, pass) {
    need(); if (!Sync.linked) throw new Error('Tohle jde jen na zařízení, které je v rodině.');
    const e = passErr(l, pass); if (e) throw new Error(e);
    const k = await keys(l, pass);
    const r = await rpc('expres_acct_fresh', { p_code: Sync.code, p_login: l, p_ver: k.ver, p_enc: await seal(k.key, { f: Sync.code, v: 1 }) });
    if (!r || !r.ok) throw new Error(r && r.err === 'used' ? 'Tenhle účet se už přihlásil. Použijte záchranný kód, nebo ať vám heslo nastaví správce.' : r && r.err === 'admin' ? 'Heslo vám nastaví správce rodiny.' : 'Nepodařilo se to. Zkuste to za chvíli.');
    return login(l, pass);
  }

  /* ---------- spojení dvou profilů jednoho člověka: body a dny se sečtou, postup se sloučí, nic dvakrát ---------- */
  function streakOf(days, last) { let n = 0; for (let d = last; d > 0 && (days[d] || 0) > 0; d--) n++; return n || (last ? 1 : 0); }
  function combine(t, x) {
    const o = JSON.parse(JSON.stringify(t));
    if ((o.merged || []).includes(x.id)) return o;
    o.xp = (o.xp || 0) + (x.xp || 0);
    o.days = Object.assign({}, o.days); for (const [d, v] of Object.entries(x.days || {})) o.days[d] = (o.days[d] || 0) + (+v || 0);
    o.stats = Object.assign({}, o.stats); for (const [k, v] of Object.entries(x.stats || {})) if (typeof v === 'number') o.stats[k] = (o.stats[k] || 0) + v;
    o.ach = Object.assign({}, x.ach || {}, o.ach || {}); o.flags = maxMap(o.flags, x.flags);
    o.best = Math.max(o.best || 0, x.best || 0); o.langs = [...new Set([...(o.langs || []), ...(x.langs || [])])];
    o.lastDay = Math.max(o.lastDay || 0, x.lastDay || 0); o.streak = Math.max(o.streak || 0, streakOf(o.days, o.lastDay));
    o.merged = [...(o.merged || []), x.id, ...(x.merged || [])].slice(-50);
    return o;
  }
  function absorb(from, to, remote, tomb) {
    remote = remote || {};
    const x = S.profiles[from], m = S.profiles[to] || (remote.profiles || {})[to];
    if (!x || !m || from === to) return false;
    const merged = combine(m, x); delete merged.auto; merged.id = to; merged.updatedAt = Date.now(); S.profiles[to] = merged;
    for (const [k, g] of Object.entries(S.progress)) if (g && g.pid === from) {
      const nk = to + '_' + g.lang, theirs = S.progress[nk] || (remote.progress || {})[nk];
      S.progress[nk] = Object.assign(mergeEntry('progress', theirs, Object.assign({}, g, { pid: to })), { pid: to, updatedAt: Date.now() });
      if (!tomb) delete S.progress[k];
    }
    for (const [k, c] of Object.entries(S.custom)) {
      if (!c || (!k.includes(from) && !(c.for === from || c.pid === from || c.by === from))) continue;
      const nk = k.split(from).join(to), o = JSON.parse(JSON.stringify(c).split(from).join(to)), ex = S.custom[nk] && nk !== k ? S.custom[nk] : (remote.custom || {})[nk];
      if (!ex || (ex.updatedAt || 0) <= (c.updatedAt || 0)) { o.updatedAt = Date.now(); if (o.t === 'uk') { o.defAt = Date.now(); o.stAt = Date.now(); } S.custom[nk] = o; }
      if (nk !== k) { if (tomb) S.custom[k] = Object.assign({}, c, { deleted: true, defAt: Date.now(), updatedAt: Date.now() }); else delete S.custom[k]; }
    }
    if (tomb) S.profiles[from] = Object.assign({}, x, { deleted: true, updatedAt: Date.now() }); else delete S.profiles[from];
    if (CURPID === from) setCur(to);
    rebuildCustom(); flushLocal();
    return true;
  }
  const nameKey = n => String(n || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  /* před připojením k rodině z účtu: stejné jméno = stejný člověk, nepoužitý profil „Já“ pryč */
  function joinPrep(remote, pid) {
    remote = remote || {};
    if (Sync.linked) Sync.leave();
    const rp = Object.values(remote.profiles || {}).filter(r => r && r.id && !r.deleted);
    for (const x of profilesList()) {
      if (x.auto) { if (x.xp > 0 && pid && rp.some(r => r.id === pid)) absorb(x.id, pid, remote, false); continue; }
      const m = rp.find(r => r.id !== x.id && nameKey(r.name) === nameKey(x.name));
      if (m) absorb(x.id, m.id, remote, false);
    }
    dropAuto();
    rebuildCustom(); flushLocal();
  }

  /* ---------- přihlášení ---------- */
  async function login(raw, pass) {
    need();
    let l = norm(raw);
    const em = isMail(raw);
    if (!pass) throw new Error('Napište heslo.');
    if (em) {
      const e = mailNorm(raw); if (!mailOk(e)) throw new Error(mailErr('email'));
      const h = await rpc('expres_acct_handle', { p_email: e });
      if (!h || !h.ok) throw new Error(mailErr(h && h.err === 'email' ? 'email' : 'none'));
      l = h.login;
    }
    if (loginErr(l)) throw new Error('Napište e-mail nebo přihlašovací jméno.');
    const k = await keys(l, pass);
    const r = await rpc('expres_acct_login', { p_login: l, p_ver: k.ver });
    if (!r || !r.ok) throw new Error(r && r.err === 'locked' ? `Moc špatných pokusů za sebou. Zkuste to znovu za ${waitTxt(r.wait || 900)}, nebo si nechte poslat odkaz na nové heslo.` : em ? 'Špatný e-mail nebo heslo.' : 'Špatné jméno nebo heslo.');
    let b = null; try { b = await unseal(k.key, r.enc); } catch (e) { /* níž */ }
    const code = famNorm(b && b.f);
    if (code.length < 16) throw new Error('Účet se nepodařilo otevřít. Nechte si poslat přihlašovací odkaz na e-mail, nebo ať vám správce rodiny nastaví nové heslo.');
    return enter(l, code, r);
  }
  /* přihlášeno (heslem nebo odkazem z e-mailu): zařízení se připojí k rodině a dostane relaci */
  async function enter(l, code, r) {
    const pid = r.pid || '', m0 = mine(), same = !!(m0 && m0.l === l);   /* stejný účet: jen návrat na půjčeném zařízení */
    if (code !== Sync.code) await Sync.join(code, remote => joinPrep(remote, pid));
    else await Sync.run();
    setMine({ l, p: pid, f: Sync.code, t: r.tok || '', r: r.role || 'member', m: r.perm || {}, rec: !!r.rec });
    const want = pid && S.profiles[pid] && !S.profiles[pid].deleted ? pid : '', cur = CUR();
    let ask = null;
    if (!cur) { const ps = profilesList(); setCur(want || (ps.length === 1 ? ps[0].id : null)); }
    await refresh();
    /* jen když zařízení dosud používal někdo bez vlastního přihlášení – jinak se rovnou přepne */
    if (cur && want && cur.id !== want) { if (same || acctOf(cur.id)) setCur(want); else ask = { from: cur.id, to: want }; }
    home(); if (ask) flag(PEEK, true);   /* kdo otázku na spojení jen zavře, vrátí se k sobě jedním klepnutím */
    V.pick = false;
    return { l, ask };
  }
  function afterLogin(res) {
    if (typeof Live !== 'undefined') Live.start();
    V.lang = 'hub'; V.tab = 'home'; V.after = '';
    closeDlg();
    if (res && res.ask) { dlgMergeAsk(res.ask); return; }
    render(); window.scrollTo(0, 0);
    const p = CUR();
    toast(p ? `Přihlášeno. ${p.name}, všechno je tu stejné jako na vašich ostatních zařízeních.` : 'Přihlášeno – vyberte, kdo jste.');
    shopFollow();
  }
  /* zařízení dosud používal někdo jiný než ten, kdo se přihlásil: je to tentýž člověk? */
  function dlgMergeAsk(a) {
    const x = S.profiles[a.from], t = S.profiles[a.to]; if (!x || !t) { setCur(a.to); render(); return; }
    openDlg(`<h2>Kdo je ${esc(x.name)}?</h2>
      <p>Přihlásili jste se jako <b>${esc(t.name)}</b>. Na tomhle zařízení byl dosud vybraný člen <b>${esc(x.name)}</b> (${x.xp || 0} XP).</p>
      <p class="small mut">Většinou je to někdo jiný – pak se nic nemění. Jen když jste to vy pod jiným jménem, spojte to: profil „${esc(x.name)}“ zmizí a jeho body přejdou k vám.</p>
      <div class="acts"><button class="btn ghost" id="maYes">Jsem to já – spojit</button><button class="btn" id="maNo">Je to někdo jiný</button></div>`, d => {
      $('#maYes', d).onclick = () => { absorb(a.from, a.to, {}, true); home(); setCur(a.to); touch(S.profiles[a.to]); closeDlg(); render(); toast(`Spojeno – ${t.name} má teď ${S.profiles[a.to].xp || 0} XP.`); shopFollow(); };
      $('#maNo', d).onclick = () => { home(); setCur(a.to); closeDlg(); render(); toast(`Přihlášeno jako ${t.name}.`); shopFollow(); };
    }, 'Spojit postup');
  }

  /* ---------- odhlášení: zařízení bude jako nové, data rodiny zůstanou na serveru ---------- */
  function logout() {
    if (navigator.onLine === false) { toast('Na odhlášení je potřeba internet, ať se poslední změny stihnou uložit.'); return; }
    confirmDlg('Odhlásit se na tomto zařízení?', 'Data rodiny zůstanou uložená a po přihlášení se sem vrátí. Z tohoto zařízení zmizí, dokud se znovu nepřihlásíte.', 'Odhlásit se', async () => {
      toast('Ukládám poslední změny…');
      if (Sync.linked) { await Sync.run(); if (Sync.err) { toast('Server teď neodpovídá. Odhlaste se za chvíli, ať se nic neztratí.'); return; } }
      const m = mine(); if (m && m.t) { try { await Sync.rpc('expres_sess_end', { p_login: m.l, p_tok: m.t }); } catch (e) { /* nic */ } }
      try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); const sub = reg && reg.pushManager && await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { /* nic */ }
      wipeAndReload();
    }, 'Zrušit', true);
  }

  /* ---------- nákupní seznam patří k rodině: kdo je přihlášený, má ten rodinný ---------- */
  let shopBusy = false;
  /* vlastní nákupní seznam (babička…): zařízení jeho účtu má jen ten – bez rodinného seznamu a soukromé sekce. Kód je v rodinných
     datech u člena, aby ho měla i další zařízení stejného účtu; v aplikaci ho nikdo jiný nevidí. Rozhoduje účet zařízení, ne přepnutý profil. */
  const ownProf = () => { const m = mine(); const ap = m && m.p ? S.profiles[m.p] : null; return ap && !ap.deleted && can('nakupVl', ap) ? ap : null; };
  async function ownShop(ap) {
    const lk = 'jx1:shopown:' + ap.id, fam = S.family.shopOwn || {}, own = fam[ap.id] || lsGet(lk) || '', cur = Shop.joined ? Shop.codes(true).split('.') : [];
    if (own && cur[0] === own && !cur[1]) { if (fam[ap.id] !== own) { S.family.shopOwn = Object.assign({}, fam, { [ap.id]: own }); touch(S.family); } return; }
    shopBusy = true;
    try {
      const code = await Shop._.own(own);
      if (code) { lsSet(lk, code); if ((S.family.shopOwn || {})[ap.id] !== code) { S.family.shopOwn = Object.assign({}, S.family.shopOwn || {}, { [ap.id]: code }); touch(S.family); } }
      if (calm()) render();
    } catch (e) { /* zkusí se při další synchronizaci */ }
    finally { shopBusy = false; }
  }
  async function shopFollow() {
    if (shopBusy || !Sync.linked || typeof Shop === 'undefined' || navigator.onLine === false || Sync.busy) return;
    const ap = ownProf(); if (ap) { await ownShop(ap); return; }
    const fs = S.family.shop && S.family.shop.s ? S.family.shop : null, cur = Shop.joined ? Shop.codes(true).split('.') : [], p = CUR(), ad = !p || can('nakupP', p);
    if (cur[0] && Object.values(S.family.shopOwn || {}).includes(cur[0])) return; /* cizí vlastní seznam se za rodinný nikdy nevydává */
    /* soukromá sekce se na telefon člena bez práva dostala jen přes cizí otevřený profil: pryč i s upozorněními (seznam sám zůstává v rodině) */
    const m = mine(); if (cur[1] && fs && fs.p === cur[1] && !ad && m && m.r !== 'admin' && p.id === m.p) { await Shop._.leave('p'); if (calm()) render(); return; }
    if (!fs) { if (cur[0]) { S.family.shop = { s: cur[0], p: cur[1] || '' }; touch(S.family); } return; }
    if (p && !can('nakup', p)) return;
    if (lsGet('jx1:shopoff') === fs.s) return;
    const wantP = ad && fs.p ? fs.p : '';
    if (cur[0] === fs.s) {
      if (cur[1] && !fs.p && ad) { S.family.shop = { s: fs.s, p: cur[1] }; touch(S.family); return; }
      if (!wantP || cur[1]) return;
    }
    shopBusy = true;
    try { await Shop._.join(fs.s, wantP); if (calm()) render(); }
    catch (e) { /* zkusí se při další synchronizaci */ }
    finally { shopBusy = false; }
  }
  BUS.addEventListener('sync', () => { setTimeout(shopFollow, 0); });

  /* ---------- dialogy ---------- */
  const pwField = (lab, ac, hint) => `<label class="field"><span>${lab}</span><input class="inp" id="acP" name="password" type="password" autocomplete="${ac}" autocapitalize="none" spellcheck="false" required>${hint ? `<span class="small mut">${hint}</span>` : ''}</label><label class="pzchk small" style="margin-top:10px"><input type="checkbox" id="acS"> Ukázat heslo</label>`;
  const showPw = (d, on) => { const c = $('#acS', d), i = $('#acP', d); c.onchange = e => { i.type = e.target.checked ? 'text' : 'password'; }; if (on) { c.checked = true; i.type = 'text'; } };
  function busy(b, on, txt) { b.disabled = on; if (txt) b.textContent = txt; }

  function dlgLogin(pre, x) {
    const fam = Sync.linked && accts().length;
    openDlg(`<h2>${x ? `Profil ${esc(x.name)} je zamčený` : 'Přihlásit se'}</h2>
      <p class="small mut" style="margin-top:4px">${x ? 'Otevře ho jen jeho heslo nebo přihlašovací odkaz.' : 'E-mailem (nebo přihlašovacím jménem) a heslem – stejně jako na vašem jiném zařízení.'}</p>
      <form id="acF" autocomplete="on">
        <label class="field"><span>E-mail nebo přihlašovací jméno</span><input class="inp" id="acU" name="username" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" value="${esc(pre || '')}" required></label>
        ${pwField('Heslo', 'current-password')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="acGo">Přihlásit se</button></div>
      </form>
      <p class="small" style="margin-top:14px">Nevíte heslo? <button type="button" class="link" id="acFg">Poslat přihlašovací odkaz na e-mail</button></p>
      ${x && !(acctOf(x.id) || {}).email ? '<p class="small mut" style="margin-top:6px">Bez e-mailu pošle odkaz správce rodiny: Rodina → Přístupy → Poslat odkaz zprávou.</p>' : ''}
      ${mine() || fam ? '' : '<p class="small mut" style="margin-top:6px">Účet vám založí správce rodiny – pošle vám pozvánku na e-mail. Zakládáte rodinu úplně poprvé? <button class="link" data-act="acctNew">Založit novou rodinu</button></p>'}`, d => {
      showPw(d);
      $('#acFg', d).onclick = () => dlgForgot($('#acU', d).value);
      $('#acF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#acGo', d), er = $('#acE', d); er.textContent = ''; busy(b, true, 'Přihlašuji…');
        try { afterLogin(await login($('#acU', d).value, $('#acP', d).value)); }
        catch (e) { er.textContent = e.message || 'Přihlášení se nepovedlo.'; busy(b, false, 'Přihlásit se'); }
      };
    }, 'Přihlásit se');
  }

  function dlgCreate(pid) {
    const x = S.profiles[pid || CURPID]; if (!x || x.deleted) return;
    const self = x.id === CURPID && !mine();
    if (!self && !isAdmin() && accts().length) { toast('Přihlášení ostatním nastavuje správce rodiny.'); return; }
    if (self) { dlgFound(x); return; }
    const sug = norm(x.name);
    openDlg(`<h2>Přihlášení pro: ${esc(x.name)}</h2>
      <p class="small mut" style="margin-top:4px">Pošlete odkaz – zprávou nebo e-mailem. ${esc(x.name)} na něj klepne na svém telefonu nebo tabletu a hned se přihlásí. Heslo znát nemusí.</p>
      <div class="row wrap" style="gap:8px;margin-top:14px"><button type="button" class="btn" id="acSh">${ic('send')} Poslat odkaz zprávou</button><span class="small mut">WhatsApp, SMS, Messenger…</span></div>
      <h3 style="margin-top:20px">Nebo pozvánka e-mailem</h3>
      ${inviteForm('', true)}
      <details class="acmore" style="margin-top:16px"><summary>Přihlášení jménem a heslem</summary>
      <form id="acF" autocomplete="on">
        <label class="field"><span>Přihlašovací jméno</span><input class="inp" id="acU" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(sug)}" required><span class="small mut">Stačí křestní jméno. Háčky a velká písmena nevadí.</span></label>
        ${pwField('Heslo', 'new-password', 'Aspoň 6 znaků. Nikde jinde vidět nebude – zapište si ho a předejte.')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="submit" class="btn" id="acGo">Uložit přihlášení</button></div>
      </form></details>`, d => {
      showPw(d, true);
      bindInvite(d, x);
      $('#acSh', d).onclick = () => dlgShare(x);
      const u = $('#acU', d);
      $('#acF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#acGo', d), er = $('#acE', d), l = norm(u.value), pass = $('#acP', d).value;
        er.textContent = '';
        const bad = loginErr(l) || passErr(l, pass);
        if (bad) { er.textContent = bad; return; }
        u.value = l; busy(b, true, 'Ukládám…');
        try { const res = await put(x.id, l, pass, true); dlgDone(l, x, false, res.rec); }
        catch (e) {
          busy(b, false, 'Uložit přihlášení');
          if (e.code === 'exists') { er.innerHTML = `${esc(x.name)} už přihlášení „${esc(showL(l))}“ má. <button type="button" class="link" id="acRe">Nastavit nové heslo</button>`; $('#acRe', d).onclick = () => dlgPass(x, l); }
          else er.textContent = e.message || 'Nepovedlo se.';
        }
      };
    }, 'Přihlášení');
  }

  /* první účet: jméno, e-mail a heslo. Na novém zařízení tím vzniká nová rodina, v propojené rodině bez účtů první správce */
  function dlgFound(x) {
    const auto = !!x.auto, newFam = !Sync.linked, lbl = newFam ? 'Založit rodinu' : 'Vytvořit účet';
    openDlg(`<h2>${newFam ? 'Založit novou rodinu' : 'Vytvořit první účet'}</h2>
      <p class="small mut" style="margin-top:4px">Budete správce rodiny a ostatní pozvete e-mailem. Přihlašovat se budete e-mailem a heslem – na telefonu, tabletu i počítači uvidíte totéž.</p>
      <form id="acF" autocomplete="on">
        <label class="field"><span>Vaše jméno</span><input class="inp" id="acN" maxlength="24" autocomplete="given-name" placeholder="Třeba Michal" value="${auto ? '' : esc(x.name)}" required></label>
        <label class="field"><span>E-mail</span><input class="inp" id="acM" type="email" name="username" autocomplete="username email" autocapitalize="none" spellcheck="false" required><span class="small mut">Podle něj se přihlásíte a obnovíte zapomenuté heslo.</span></label>
        ${pwField('Heslo', 'new-password', 'Aspoň 6 znaků.')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="acGo">${lbl}</button></div>
      </form>
      <p class="small mut" style="margin-top:14px">Už účet máte, nebo vás někdo do rodiny pozval? <button class="link" data-act="acctLogin">Přihlásit se</button></p>`, d => {
      showPw(d, true);
      $('#acF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#acGo', d), er = $('#acE', d), nm = $('#acN', d).value.trim().slice(0, 24), email = mailNorm($('#acM', d).value), pass = $('#acP', d).value;
        er.textContent = '';
        let base = norm(nm); if (base.length < 3) base = (base + '000').slice(0, 3);
        const bad = (!nm ? 'Napište své jméno.' : '') || (!mailOk(email) ? mailErr('email') : '') || passErr(base, pass);
        if (bad) { er.textContent = bad; return; }
        busy(b, true, 'Zakládám…');
        try {
          need();
          const h = await rpc('expres_acct_handle', { p_email: email });
          if (h && h.ok) { busy(b, false, lbl); er.innerHTML = `${esc(mailErr('etaken'))} <button type="button" class="link" id="acIn">Přihlásit se</button>`; $('#acIn', d).onclick = () => dlgLogin(email); return; }
          x.name = nm; delete x.auto; touch(x);
          let res = null;
          for (let i = 1; i <= 20 && !res; i++) {
            const l = i === 1 ? base : base.slice(0, 38) + i;
            try { res = await put(x.id, l, pass, true, { noRec: true }); }
            catch (e) { if (e.code !== 'taken' || mine()) throw e; }
          }
          if (!res) throw new Error('Nepodařilo se najít volné přihlašovací jméno. Zkuste jiné jméno.');
          const m = mine();
          let mailSaved = false;
          if (m && m.t) { try { const r = await rpc('expres_acct_email', { p_login: m.l, p_tok: m.t, p_email: email, p_code: Sync.code }); mailSaved = !!(r && r.ok); if (!mailSaved) toast(mailErr(r && r.err)); else await refresh(); } catch (e) { toast(e.message); } }
          dlgDone(res.l, x, true, '', mailSaved ? email : '');
        } catch (e) {
          busy(b, false, lbl);
          if (e.code === 'exists' || e.code === 'auth') { er.innerHTML = `${esc(e.message)} <button type="button" class="link" id="acIn">Přihlásit se</button>`; $('#acIn', d).onclick = () => dlgLogin(email); }
          else er.textContent = e.message || 'Nepovedlo se.';
        }
      };
    }, newFam ? 'Založit rodinu' : 'Vytvořit účet');
  }

  function dlgDone(l, x, self, rec, email) {
    openDlg(`<h2>${ic('check')} ${self ? 'Účet je hotový' : 'Přihlášení je hotové'}</h2>
      ${rec ? `<p class="note-box" style="margin-top:10px"><b>Záchranný kód:</b> <span class="disp" style="font-size:20px;letter-spacing:.04em">${esc(rec)}</span><br><span class="small">Zapište si ho. Když zapomenete heslo, nastavíte si s ním nové (Přihlásit se → Zapomenuté heslo).</span></p>` : ''}
      <p>${self ? 'Jste správce rodiny. Na každém dalším zařízení' : `Na telefonu, který bude používat ${esc(x.name)},`} otevřete aplikaci, klepněte na <b>Přihlásit se</b> a napište ${email ? 'e-mail' : 'jméno'}</p>
      <div class="codebox big">${esc(email || showL(l))}</div>
      <p>a heslo, které jste teď zadali.</p>
      ${self ? '<p class="small mut" style="margin-top:10px">Ostatní pozvete v Rodině: u každého člena tlačítko <b>Přístupy</b> → pozvánka e-mailem.</p>' : ''}
      <p class="small mut" style="margin-top:12px">Adresa aplikace: <b>${esc(appUrl().replace(/^https?:\/\//, ''))}</b></p>
      <div class="acts"><button class="btn ghost" id="acCp">${ic('copy')} Zkopírovat adresu</button><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      $('#acCp', d).onclick = async () => toast((await copyText(appUrl())) ? 'Adresa je zkopírovaná.' : 'Kopírování nejde – adresu opište.');
    }, 'Hotovo');
    if (CUR()) { if (V.tab === 'family') renderTab(); else render(); }
  }

  /* ---------- pozvánka e-mailem: člen si heslo nastaví sám ---------- */
  const inviteForm = (pre, minor) => `<form id="ivF" autocomplete="off" style="margin-top:10px">
        <label class="field"><span>E-mail</span><input class="inp" id="ivM" type="email" autocapitalize="none" spellcheck="false" value="${esc(pre || '')}" required></label>
        <p class="small" id="ivE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="submit" class="btn${minor ? ' ghost' : ''}" id="ivGo">Poslat pozvánku</button></div>
      </form>`;
  function bindInvite(d, x) {
    $('#ivF', d).onsubmit = async ev => {
      ev.preventDefault();
      const b = $('#ivGo', d), er = $('#ivE', d), email = mailNorm($('#ivM', d).value);
      er.textContent = ''; if (!mailOk(email)) { er.textContent = mailErr('email'); return; }
      busy(b, true, 'Posílám…');
      try { await invite(x, email); dlgSent(x, email); }
      catch (e) {
        busy(b, false, 'Poslat pozvánku');
        if (e.code === 'smtp' && isAdmin()) { er.innerHTML = `Posílání e-mailů ještě není zapnuté. <button type="button" class="link" id="ivSh">Poslat odkaz zprávou</button>`; $('#ivSh', d).onclick = () => dlgShare(x); }
        else er.textContent = e.message || 'Nepovedlo se.';
      }
    };
  }
  async function invite(x, email) {
    const m = mine(); if (!m || !m.t) throw new Error(mailErr('auth'));
    if (navigator.onLine !== false) await refresh();
    const a = acctOf(x.id);
    let base = a ? a.login : norm(x.name); if (base.length < 3) base = (base + '000').slice(0, 3);
    for (let i = 1; i <= 20; i++) {
      const l = a || i === 1 ? base : base.slice(0, 38) + i;
      const r = await mailFn({ act: 'invite', email, by: m.l, tok: m.t, pid: x.id, login: l, name: x.name, code: Sync.code });
      if (r && r.ok) { await refresh(); return l; }
      if (!(r && r.err === 'taken') || a) throw Object.assign(new Error(mailErr(r && r.err)), { code: r && r.err });
    }
    throw new Error('Nepodařilo se najít volné přihlašovací jméno.');
  }
  function dlgInvite(x, pre) {
    openDlg(`<h2>Pozvat e-mailem: ${esc(x.name)}</h2>
      <p class="small mut" style="margin-top:4px">${esc(x.name)} dostane e-mail s odkazem. Klepne na něj na svém telefonu nebo tabletu a je přihlášený v rodině – heslo znát nemusí. Když se mu aplikace někdy odhlásí, nechá si poslat nový odkaz.</p>
      ${inviteForm(pre)}
      <p class="small mut" style="margin-top:12px">Nechodí e-maily, nebo ${esc(x.name)} e-mail nemá? <button type="button" class="link" id="ivSh2">Poslat odkaz zprávou</button></p>`, d => { bindInvite(d, x); $('#ivSh2', d).onclick = () => dlgShare(x); }, 'Pozvánka');
  }
  function dlgSent(x, email) {
    openDlg(`<h2>${ic('check')} Pozvánka odešla</h2>
      <p>${esc(x.name)} najde e-mail na adrese <b>${esc(email)}</b> – někdy ve spamu nebo v záložce Hromadné. Klepne na odkaz na svém telefonu nebo tabletu a je přihlášený.</p>
      <p class="small mut">Odkaz platí 7 dní. Když nedorazí, pošlete ho znovu: Rodina → ${esc(x.name)} → Přístupy.</p>
      <div class="acts"><button class="btn" data-act="dlgClose">Hotovo</button></div>`, null, 'Pozvánka odešla');
    if (V.tab === 'family') renderTab();
  }

  /* ---------- odkaz zprávou (WhatsApp, SMS) – bez e-mailu. Správce ho pošle členovi bez přihlášení, bez e-mailu nebo dítěti;
     každý přihlášený si ho může poslat na své další zařízení. Platí jen poslední vytvořený odkaz, jednou. ---------- */
  async function shareMake(x) {
    const m = mine(); if (!m || !m.t) throw new Error(mailErr('auth'));
    /* člen přidaný před chvílí musí být na serveru dřív, než pro něj vznikne odkaz */
    if (navigator.onLine !== false) { try { await Sync.run(); } catch (e) { /* zkusí se i tak */ } await refresh(); }
    const a = acctOf(x.id);
    let base = a ? a.login : norm(x.name); if (base.length < 3) base = (base + '000').slice(0, 3);
    for (let i = 1; i <= 20; i++) {
      const l = a || i === 1 ? base : base.slice(0, 38) + i;
      const r = await rpc('expres_link_share', { p_login: m.l, p_tok: m.t, p_code: Sync.code, p_pid: x.id, p_name: x.name, p_new: a ? null : l });
      if (r && r.ok && /^[0-9a-f]{64}$/.test(r.tok || '')) return r;
      if (!r) throw new Error('Odkaz zprávou se teprve zapíná. Zkuste to za chvíli.');
      if (r.err !== 'taken' || a) throw new Error(mailErr(r.err));
    }
    throw new Error('Nepodařilo se najít volné přihlašovací jméno.');
  }
  const shareText = (x, self, url) => self
    ? `Můj odkaz do Rodinného expresu pro další zařízení – klepnout na něj tam, kde se chci přihlásit: ${url}`
    : `Ahoj ${sklon(x.name, 5)}, tady je tvůj odkaz do Rodinného expresu. Klepni na něj v telefonu nebo tabletu a hned se přihlásíš, heslo není potřeba: ${url}`;
  function dlgShare(x) {
    const m = mine(), self = !!(m && m.p === x.id);
    openDlg(`<h2>${self ? 'Přihlásit další zařízení' : `Odkaz pro: ${esc(x.name)}`}</h2>
      <p class="small mut" style="margin-top:4px">${self ? 'Pošlete si odkaz do telefonu nebo tabletu – třeba přes WhatsApp, SMS nebo e-mail – a klepněte na něj tam. Heslo není potřeba.'
        : `Pošlete odkaz zprávou – přes WhatsApp, SMS nebo Messenger. ${esc(x.name)} na něj klepne na svém telefonu nebo tabletu a hned se přihlásí. Heslo ani e-mail nepotřebuje.`}</p>
      <div id="shBox" style="margin-top:12px" aria-live="polite"><p class="small mut">Připravuji odkaz…</p></div>
      <p class="small" id="shE" role="alert" style="color:var(--bad);margin-top:8px"></p>
      <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, async d => {
      try {
        const r = await shareMake(x), url = appUrl() + '#heslo=' + r.tok, msg = shareText(x, self, url), box = $('#shBox', d);
        if (!box || !box.isConnected) return;
        box.innerHTML = `<div class="codebox" id="shUrl">${esc(url)}</div>
          <div class="row wrap" style="gap:8px;margin-top:12px">${navigator.share ? `<button type="button" class="btn" id="shGo">${ic('share')} Poslat…</button>` : ''}<a class="btn${navigator.share ? ' ghost' : ''}" id="shWa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ic('chat')} WhatsApp</a><a class="btn ghost" id="shSms" href="sms:?&amp;body=${encodeURIComponent(msg)}">${ic('send')} SMS</a><button type="button" class="btn ghost" id="shCp">${ic('copy')} Zkopírovat</button></div>
          <p class="small mut" style="margin-top:12px">Odkaz platí ${r.days === 7 ? '7 dní' : '2 dny'} a jde použít jen jednou.${self ? '' : ` Když se ${esc(x.name)} někdy odhlásí, uděláte nový: Rodina → ${esc(x.name)} → Přístupy.`}</p>`;
        const go = $('#shGo', d);
        if (go) go.onclick = async () => { try { await navigator.share({ title: 'Rodinný expres', text: msg }); } catch (e) { if (e && e.name !== 'AbortError') toast('Sdílení tu nejde – použijte Zkopírovat.'); } };
        $('#shCp', d).onclick = async () => toast((await copyText(msg)) ? 'Zpráva s odkazem je zkopírovaná – vložte ji do WhatsAppu nebo SMS.' : 'Kopírování nejde – odkaz označte a zkopírujte ručně.');
        if (V.tab === 'family') renderTab();
      } catch (e) { const er = $('#shE', d), box = $('#shBox', d); if (box) box.innerHTML = ''; if (er) er.textContent = e.message || 'Nepovedlo se.'; }
    }, 'Odkaz');
  }

  /* ---------- vlastní e-mail k účtu ---------- */
  function dlgEmail() {
    const m = mine(), a = ownAcct(); if (!m || !m.t) { toast(mailErr('auth')); return; }
    openDlg(`<h2>E-mail k účtu</h2>
      <p class="small mut" style="margin-top:4px">Podle něj se přihlásíte (místo jména ${esc(showL(m.l))}) a když zapomenete heslo, pošleme vám na něj odkaz.</p>
      <form id="emF" autocomplete="on">
        <label class="field"><span>E-mail</span><input class="inp" id="emM" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" value="${esc((a && a.email) || '')}" required></label>
        <p class="small" id="emE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="emGo">Uložit</button></div>
      </form>`, d => {
      $('#emF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#emGo', d), er = $('#emE', d), email = mailNorm($('#emM', d).value);
        er.textContent = ''; if (!mailOk(email)) { er.textContent = mailErr('email'); return; }
        busy(b, true, 'Ukládám…');
        try {
          const r = await rpc('expres_acct_email', { p_login: m.l, p_tok: m.t, p_email: email, p_code: Sync.code });
          if (!r || !r.ok) throw new Error(mailErr(r && r.err));
          await refresh(); closeDlg(); toast('E-mail je uložený. Teď se jím můžete i přihlašovat.'); render();
        } catch (e) { er.textContent = e.message || 'Nepovedlo se.'; busy(b, false, 'Uložit'); }
      };
    }, 'E-mail');
  }

  /* ---------- odkaz z e-mailu (…#heslo=…): přihlášení bez hesla nebo přijetí pozvánky, i na úplně novém zařízení.
     Heslo si nastaví jen ten, kdo chce; jinak si příště nechá poslat nový odkaz. ---------- */
  async function openLink(tok) {
    let r = null;
    try { need(); r = await rpc('expres_link_check', { p_tok: tok }); }
    catch (e) { toast(e.message || 'Odkaz teď nejde otevřít. Zkuste to za chvíli.'); return; }
    if (!r || !r.ok) {
      openDlg(`<h2>Odkaz už neplatí</h2><p>${esc(mailErr(r && (r.err === 'used' || r.err === 'old' || r.err === 'esc') ? r.err : 'bad'))}</p><p class="small mut">Nový odkaz vám pošle správce rodiny. Máte-li u účtu e-mail, necháte si ho poslat sami: Přihlásit se → Poslat odkaz na e-mail.</p>
        <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" data-act="acctForgot">Poslat nový odkaz</button></div>`, null, 'Odkaz');
      return;
    }
    const inv = r.kind === 'invite', who = r.email || r.login;
    openDlg(`<h2>${inv ? `Vítejte v rodině, ${esc(r.name)}!` : `Přihlášení: ${esc(r.name)}`}</h2>
      <p style="margin-top:6px">Klepněte na <b>Přihlásit se</b>. Heslo není potřeba – když se vám aplikace někdy odhlásí, ${r.email ? `necháte si poslat nový odkaz na <b>${esc(r.email)}</b>.` : 'pošle vám správce rodiny nový odkaz.'}</p>
      <p class="small" id="lkE" role="alert" style="color:var(--bad);margin-top:8px"></p>
      <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="button" class="btn" id="lkGo">Přihlásit se</button></div>
      <details class="acmore" style="margin-top:14px"><summary>${inv ? 'Chci si nastavit i heslo' : 'Chci si nastavit nové heslo'}</summary>
      <form id="acF" autocomplete="on"><input type="text" name="username" autocomplete="username" value="${esc(who)}" hidden>
        ${pwField(inv ? 'Heslo' : 'Nové heslo', 'new-password', `Aspoň 6 znaků. Pak se jinde přihlásíte ${r.email ? 'e-mailem' : `jménem <b>${esc(showL(r.login))}</b>`} a tímhle heslem.`)}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="submit" class="btn" id="acGo">Uložit heslo a přihlásit</button></div>
      </form></details>`, d => {
      showPw(d, true);
      const done = res => { afterLogin(res); toast(inv ? 'Jste přihlášení. Vítejte v rodině!' : 'Jste přihlášení.'); };
      $('#lkGo', d).onclick = async () => {
        const b = $('#lkGo', d), er = $('#lkE', d); er.textContent = ''; busy(b, true, 'Přihlašuji…');
        try {
          const w = await rpc('expres_link_login', { p_tok: tok });
          if (!w || !w.ok) throw new Error(mailErr(w && w.err));
          const code = famNorm(w.code); if (code.length < 16) throw new Error('Odkaz se nepodařilo použít.');
          done(await enter(w.login, code, w));
        } catch (e) { er.textContent = e.message || 'Nepovedlo se.'; busy(b, false, 'Přihlásit se'); }
      };
      $('#acF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#acGo', d), er = $('#acE', d), pass = $('#acP', d).value, bad = passErr(r.login, pass);
        er.textContent = bad; if (bad) return;
        busy(b, true, 'Ukládám…');
        try {
          const f = famNorm(r.code); if (f.length < 16) throw new Error('Odkaz se nepodařilo použít.');
          const k = await keys(r.login, pass);
          const w = await rpc('expres_link_use', { p_tok: tok, p_ver: k.ver, p_enc: await seal(k.key, { f, v: 1 }) });
          if (!w || !w.ok) throw new Error(mailErr(w && w.err));
          done(await login(r.login, pass));
        } catch (e) { er.textContent = e.message || 'Nepovedlo se.'; busy(b, false, 'Uložit heslo a přihlásit'); }
      };
    }, inv ? 'Pozvánka' : 'Přihlášení');
  }

  /* nové heslo: vlastní (Změnit heslo) nebo členovi od správce (Přístupy → Nové heslo) */
  function dlgPass(x, l) {
    const self = mine() && mine().l === l;
    openDlg(`<h2>Nové heslo: ${esc(showL(l))}</h2>
      <p class="small mut" style="margin-top:4px">${self ? 'Na zařízeních, kde už jste přihlášení, se nic nezmění.' : `${esc(x.name)} se pak přihlásí jménem „${esc(showL(l))}“ a tímhle heslem.`}</p>
      <form id="acF" autocomplete="on"><input type="text" name="username" autocomplete="username" value="${esc(l)}" hidden>
        ${pwField('Nové heslo', 'new-password', 'Aspoň 6 znaků.')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="acGo">Uložit heslo</button></div>
      </form>`, d => {
      showPw(d, true);
      $('#acF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#acGo', d), er = $('#acE', d), pass = $('#acP', d).value, bad = passErr(l, pass);
        er.textContent = bad; if (bad) return;
        busy(b, true, 'Ukládám…');
        try { await put(x.id, l, pass, false); closeDlg(); toast('Heslo je nastavené.'); if (V.tab === 'family') renderTab(); }
        catch (e) { er.textContent = e.message || 'Nepovedlo se.'; busy(b, false, 'Uložit heslo'); }
      };
    }, 'Nové heslo');
  }

  /* zapomenuté heslo: odkaz na e-mail; jinak nový správcovský účet bez přihlášení nebo záchranný kód */
  async function dlgForgot(pre) {
    if (Sync.linked && navigator.onLine !== false) await refresh();
    const fr = Sync.linked ? freshable() : [], oa = ownAcct(), pm = isMail(pre) ? mailNorm(pre) : (oa && oa.email) || '';
    openDlg(`<h2>Přihlášení odkazem z e-mailu</h2>
      ${fr.length ? `<div class="notice" style="margin-top:12px">${ic('lock')}<div class="grow"><b>${fr.length === 1 ? `Účet „${esc(showL(fr[0].login))}“ se ještě nikdy nepřihlásil` : 'Tyhle účty se ještě nikdy nepřihlásily'}</b><p class="small mut">Tady na zařízení rodiny mu můžete nastavit nové heslo – bez starého.</p><div class="row wrap" style="gap:8px;margin-top:8px">${fr.map(a => `<button class="btn sm" data-fr="${esc(a.login)}">Nové heslo pro ${esc(showL(a.login))}</button>`).join('')}</div></div></div>` : ''}
      <p style="margin-top:12px">Pošleme vám e-mail s odkazem. Klepnete na něj a jste přihlášení – heslo znát nemusíte. Nové si pak nastavíte, jen když budete chtít.</p>
      <form id="fgF" autocomplete="on">
        <label class="field"><span>E-mail</span><input class="inp" id="fgM" type="email" name="email" autocomplete="email" autocapitalize="none" spellcheck="false" value="${esc(pm)}" required></label>
        <p class="small" id="fgE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zavřít</button><button type="submit" class="btn" id="fgGo">Poslat odkaz</button></div>
      </form>
      <p class="note-box" id="fgOk" role="status" hidden style="margin-top:12px"></p>
      <details class="acmore" style="margin-top:16px"><summary>Mám záchranný kód</summary>
      <form id="rcF" autocomplete="off">
        <label class="field"><span>Přihlašovací jméno</span><input class="inp" id="rcU" autocapitalize="none" spellcheck="false" value="${esc(isMail(pre) ? '' : norm(pre || ''))}" required></label>
        <label class="field"><span>Záchranný kód</span><input class="inp" id="rcC" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" required></label>
        ${pwField('Nové heslo', 'new-password', 'Aspoň 6 znaků. Zapište si ho.')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="submit" class="btn" id="rcGo">Nastavit a přihlásit</button></div>
      </form></details>
      <p class="small mut" style="margin-top:12px">K účtu nemáte e-mail? Heslo vám nastaví správce rodiny: Rodina → u vašeho jména <b>Přístupy</b> → <b>Nové heslo</b>, nebo vám pošle pozvánku e-mailem.</p>`, d => {
      showPw(d, true);
      $$('[data-fr]', d).forEach(b => { b.onclick = () => dlgFresh(b.dataset.fr); });
      $('#fgF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#fgGo', d), er = $('#fgE', d), ok = $('#fgOk', d), email = mailNorm($('#fgM', d).value);
        er.textContent = ''; ok.hidden = true;
        if (!mailOk(email)) { er.textContent = mailErr('email'); return; }
        busy(b, true, 'Posílám…');
        try {
          const r = await mailFn({ act: 'reset', email });
          if (!r || !r.ok) throw new Error(mailErr(r && r.err));
          ok.innerHTML = `Odkaz je na cestě na <b>${esc(email)}</b>. Otevřete ho na zařízení, kde se chcete přihlásit. Podívejte se i do spamu, platí hodinu.`; ok.hidden = false; busy(b, false, 'Poslat znovu');
        } catch (e) { er.textContent = e.message || 'Nepovedlo se.'; busy(b, false, 'Poslat odkaz'); }
      };
      $('#rcF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#rcGo', d), er = $('#acE', d); er.textContent = ''; busy(b, true, 'Nastavuji…');
        try { const res = await recover($('#rcU', d).value, $('#rcC', d).value, $('#acP', d).value); afterLogin(res); toast('Nové heslo platí. Přihlášeno.'); }
        catch (e) { er.textContent = e.message || 'Nepovedlo se.'; busy(b, false, 'Nastavit a přihlásit'); }
      };
    }, 'Přihlášení odkazem');
  }

  function dlgFresh(l) {
    openDlg(`<h2>Nové heslo: ${esc(showL(l))}</h2><p class="small mut" style="margin-top:4px">Účet se ještě nikdy nepřihlásil, takže mu tady nové heslo nastavíte i bez starého.</p>
      <form id="acF" autocomplete="on"><input type="text" name="username" autocomplete="username" value="${esc(l)}" hidden>
        ${pwField('Nové heslo', 'new-password', 'Aspoň 6 znaků. Zapište si ho.')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="acGo">Nastavit a přihlásit</button></div>
      </form>`, d => {
      showPw(d, true);
      $('#acF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#acGo', d), er = $('#acE', d); er.textContent = ''; busy(b, true, 'Nastavuji…');
        try { const res = await fresh(l, $('#acP', d).value); afterLogin(res); }
        catch (e) { er.textContent = e.message || 'Nepovedlo se.'; busy(b, false, 'Nastavit a přihlásit'); }
      };
    }, 'Nové heslo');
  }
  /* záchranný kód: vytvořit nový (starý přestane platit) */
  async function dlgRec() {
    let code; try { code = await recSave(recNew()); } catch (e) { toast(e.message || 'Nepovedlo se.'); return; }
    openDlg(`<h2>Záchranný kód</h2><p>Když zapomenete heslo, nastavíte si s ním nové: Přihlásit se → <b>Zapomenuté heslo</b>.</p>
      <div class="codebox big">${esc(code)}</div>
      <p class="small mut">Zapište si ho na papír nebo do správce hesel a nikomu ho nedávejte. Případný starší kód teď přestal platit.</p>
      <div class="acts"><button class="btn ghost" id="rcCp">${ic('copy')} Zkopírovat</button><button class="btn" data-act="dlgClose">Mám zapsáno</button></div>`, d => {
      $('#rcCp', d).onclick = async () => toast((await copyText(code)) ? 'Zkopírováno.' : 'Kód si opište.');
    }, 'Záchranný kód');
    if (V.tab === 'family') renderTab();
  }

  /* správce: přihlášení a práva jednoho člena na jednom místě */
  async function dlgMember(pid) {
    const x = S.profiles[pid]; if (!x || x.deleted) return;
    if (!Sync.ready) { toast('Přihlášení tady není dostupné.'); return; }
    if (Sync.linked && navigator.onLine !== false) await refresh();
    const a = acctOf(pid), me = mine();
    if (!a) { dlgCreate(pid); return; }
    if (!isAdmin()) {
      const own = me && me.p === pid && !foreign();
      openDlg(`<h2>Přihlášení: ${esc(x.name)}</h2><p>${own ? 'Přihlašujete se' : esc(x.name) + ' se přihlašuje'} ${a.email ? 'e-mailem' : 'jménem'}</p><div class="codebox big">${esc(a.email || showL(a.login))}</div>${own && me.t ? `<div class="acts"><button class="btn ghost" id="acEm">${a.email ? 'Změnit e-mail' : 'Doplnit e-mail'}</button><button class="btn" id="acPw">Změnit heslo</button></div><p style="margin-top:14px"><button class="btn sm ghost" id="acSh">${ic('device')} Přihlásit další zařízení</button></p>` : '<p class="small mut">Přihlášení a práva nastavuje správce rodiny.</p>'}`, d => {
        const pw = $('#acPw', d); if (pw) pw.onclick = () => dlgPass(x, a.login);
        const em = $('#acEm', d); if (em) em.onclick = () => dlgEmail();
        const sh = $('#acSh', d); if (sh) sh.onclick = () => dlgShare(x);
      }, 'Přihlášení');
      return;
    }
    const perm = Object.assign({}, a.perm || {}), adm = a.role === 'admin', selfA = a.login === me.l, shareOk = selfA || (!adm && (!a.email || x.age !== 'adult'));
    openDlg(`<h2>${esc(x.name)}</h2>
      <p class="small mut" style="margin-top:4px">${a.email ? 'Přihlašuje se e-mailem' : 'Přihlašovací jméno'}</p><div class="codebox big">${esc(a.email || showL(a.login))}</div>${a.email ? `<p class="small mut" style="margin-top:4px">nebo jménem ${esc(showL(a.login))}</p>` : ''}
      ${shareOk ? `<div class="row wrap" style="gap:8px;margin-top:12px"><button class="btn sm" id="acSh">${selfA ? `${ic('device')} Přihlásit další zařízení` : `${ic('send')} Poslat odkaz zprávou`}</button><span class="small mut">${selfA ? 'odkaz do telefonu nebo tabletu' : 'WhatsApp, SMS… – přihlásí se bez hesla'}</span></div>` : ''}
      <h3 style="margin-top:16px">Co smí</h3>
      <label class="pzchk" style="margin-top:8px"><input type="checkbox" id="pmA"${adm ? ' checked' : ''}${a.login === me.l ? ' disabled' : ''}> <b>Správce rodiny</b> <span class="small mut">– smí všechno a nastavuje ostatní</span></label>
      <div class="pmlist" id="pmL"${adm ? ' hidden' : ''}>${AREAS.filter(([k]) => !PRIV.has(k) || x.age === 'adult').map(([k, l, h]) => `<label class="pzchk"><input type="checkbox" data-k="${k}"${(perm[k] === true || perm[k] === false ? perm[k] : defCan(k, x)) ? ' checked' : ''}> ${esc(l)}${h ? ` <span class="small mut">– ${esc(h)}</span>` : ''}</label>`).join('')}</div>
      <p class="small" id="pmE" role="alert" style="color:var(--bad);margin-top:8px"></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="pmS">Uložit</button></div>
      <div class="row wrap" style="gap:8px;margin-top:14px">${a.login === me.l ? `<button class="btn sm ghost" id="acEm">${a.email ? 'Změnit e-mail' : 'Doplnit e-mail'}</button>` : `<button class="btn sm ghost" id="acIv">${a.email ? 'Poslat přihlašovací odkaz' : 'Pozvat e-mailem'}</button>`}<button class="btn sm ghost" id="acPw">Nové heslo</button><button class="btn sm ghost" id="acKill">Odhlásit ze všech zařízení</button>${a.login === me.l ? '' : '<button class="btn sm ghost" id="acDel">Zrušit přihlášení</button>'}</div>`, d => {
      $('#pmA', d).onchange = e => { $('#pmL', d).hidden = e.target.checked; };
      const pv = $('#pmL [data-k=nakupVl]', d), pk = k => $(`#pmL [data-k=${k}]`, d);
      if (pv) pv.onchange = () => { if (pv.checked) ['nakup', 'nakupP'].forEach(k => { const c = pk(k); if (c) c.checked = false; }); };
      ['nakup', 'nakupP'].forEach(k => { const c = pk(k); if (c && pv) c.addEventListener('change', () => { if (c.checked) pv.checked = false; }); });
      $('#acPw', d).onclick = () => dlgPass(x, a.login);
      const iv = $('#acIv', d); if (iv) iv.onclick = () => dlgInvite(x, a.email || '');
      const em = $('#acEm', d); if (em) em.onclick = () => dlgEmail();
      const sh = $('#acSh', d); if (sh) sh.onclick = () => dlgShare(x);
      $('#pmS', d).onclick = async () => {
        const p2 = {}; $$('#pmL [data-k]', d).forEach(c => { const k = c.dataset.k; if (c.checked !== defCan(k, x)) p2[k] = c.checked; });
        const role = $('#pmA', d).checked ? 'admin' : 'member';
        try { const r = await rpc('expres_acct_set', Object.assign({ p_login: a.login, p_role: role, p_perm: p2, p_pid: null }, by())); if (!r || !r.ok) throw new Error(errTxt(r && r.err, a.login)); await refresh(); closeDlg(); toast('Uloženo. Na ostatních zařízeních se to projeví do pár minut.'); render(); }
        catch (e) { $('#pmE', d).textContent = e.message; }
      };
      $('#acKill', d).onclick = () => confirmDlg(`Odhlásit ${a.login} ze všech zařízení?`, a.login === me.l ? 'Tohle zařízení zůstane přihlášené, ostatní se odhlásí.' : 'Na jeho zařízeních se aplikace odhlásí a data rodiny z nich zmizí. Znovu se přihlásí svým heslem.', 'Odhlásit', async () => {
        try { const r = await rpc('expres_sess_kill', Object.assign({ p_login: a.login }, by())); if (!r || !r.ok) throw new Error(errTxt(r && r.err, a.login)); toast(r.n ? `Odhlášeno ze ${r.n} ${plural(r.n, 'zařízení', 'zařízení', 'zařízení')}.` : 'Nikde jinde přihlášený nebyl.'); }
        catch (e) { toast(e.message); }
      }, 'Nechat', true);
      const del = $('#acDel', d);
      if (del) del.onclick = () => confirmDlg(`Zrušit přihlášení „${a.login}“?`, 'Na jeho zařízeních se aplikace odhlásí. Jeho postup v rodině zůstane.', 'Zrušit přihlášení', async () => {
        try { const r = await rpc('expres_acct_del', Object.assign({ p_login: a.login }, by())); if (!r || !r.ok) throw new Error(errTxt(r && r.err, a.login)); await refresh(); toast('Přihlášení je zrušené.'); renderTab(); }
        catch (e) { toast(e.message || 'Nepovedlo se.'); }
      }, 'Nechat', true);
    }, x.name);
  }

  /* správce: sloučit dva členy, kteří jsou jeden člověk */
  function dlgMerge() {
    const ps = profilesList(); if (ps.length < 2) { toast('V rodině je jen jeden člen.'); return; }
    const opt = sel => ps.map(x => `<option value="${esc(x.id)}"${x.id === sel ? ' selected' : ''}>${esc(x.name)} (${x.xp || 0} XP)</option>`).join('');
    openDlg(`<h2>Sloučit dva členy</h2><p class="small mut" style="margin-top:4px">Když je někdo v rodině dvakrát, spojte ho do jednoho. Body, dny učení, postup, úkoly i rozvrh přejdou k tomu, kdo zůstane.</p>
      <label class="field"><span>Koho sloučit (zmizí)</span><select class="inp" id="mgA">${opt(ps[1].id)}</select></label>
      <label class="field"><span>Do koho (zůstane)</span><select class="inp" id="mgB">${opt(ps[0].id)}</select></label>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="mgGo">Sloučit</button></div>`, d => {
      $('#mgGo', d).onclick = () => {
        const A = $('#mgA', d).value, B = $('#mgB', d).value;
        if (A === B) { toast('Vyberte dva různé členy.'); return; }
        const a = S.profiles[A], b = S.profiles[B];
        confirmDlg(`Sloučit ${a.name} do ${b.name}?`, `${a.name} zmizí a ${b.name} dostane jeho body i postup. Vrátit to nejde.`, 'Sloučit', async () => {
          absorb(A, B, {}, true); touch(S.profiles[B]);
          const acc = acctOf(A);
          if (acc && isAdmin()) { try { await rpc('expres_acct_set', Object.assign({ p_login: acc.login, p_role: null, p_perm: null, p_pid: B }, by())); await refresh(); } catch (e) { /* účet zůstane u starého člena */ } }
          toast(`Hotovo – ${b.name} má ${S.profiles[B].xp || 0} XP.`); render();
        }, 'Nechat', true);
      };
    }, 'Sloučit členy');
  }

  /* ---------- kousky obrazovek ---------- */
  /* Domů: dokud zařízení nemá účet, nahoře jedna nabídka */
  function noticeHTML(p) {
    if (!Sync.ready || p.auto || foreign()) return '';
    const m0 = mine();
    if (m0 && !m0.t) return `<div class="notice acnote">${ic('lock')}<div class="grow"><b>Dokončete přihlášení</b><p class="small mut">Účet „${esc(showL(m0.l))}“ je založený, ale tady ještě nejste přihlášený. Bez toho nejde správa rodiny ani Dárky.</p><div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn sm" data-act="acctLogin">Přihlásit se</button><button class="btn sm ghost" data-act="acctForgot">Zapomenuté heslo?</button></div></div></div>`;
    if (m0) {
      const a = ownAcct();
      return a && !a.email && lsGet('jx1:noemail') !== '1' ? `<div class="notice acnote">${ic('lock')}<div class="grow"><b>Doplňte e-mail</b><p class="small mut">Pak se jím budete přihlašovat, a když se vám aplikace odhlásí, přijde vám na něj přihlašovací odkaz – heslo nebude potřeba.</p><div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn sm" data-act="acctEmail">Doplnit e-mail</button></div></div><button class="icon-btn" data-act="noemail" aria-label="Skrýt">${ic('x')}</button></div>` : '';
    }
    if (lsGet('jx1:noacct') === '1') return '';
    const fam = Sync.linked && accts().length;
    return `<div class="notice acnote">${ic('user')}<div class="grow"><b>Tohle zařízení není přihlášené</b><p class="small mut">${fam ? 'Přihlaste se e-mailem nebo jménem. Účet vám založí správce rodiny – pošle vám pozvánku na e-mail.' : 'Přihlaste se e-mailem (nebo jménem) a heslem – pak tu uvidíte svou rodinu stejně jako na ostatních zařízeních.'}</p><div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn sm" data-act="acctLogin">Přihlásit se</button>${fam ? '' : '<button class="btn sm ghost" data-act="acctNew">Založit novou rodinu</button>'}</div></div><button class="icon-btn" data-act="noacct" aria-label="Skrýt">${ic('x')}</button></div>`;
  }
  /* Rodina: stav přihlášení tohoto zařízení */
  function cardHTML() {
    if (!Sync.ready) return '';
    const m = mine(), st = Sync.busy ? 'Synchronizuji…' : Sync.err ? 'Poslední synchronizace se nepovedla: ' + esc(Sync.err) : Sync.last ? 'Synchronizováno ' + esc(ago(Sync.last)) + '.' : '';
    if (Sync.linked && stale() && navigator.onLine !== false) refresh().then(ch => { if (ch && V.tab === 'family' && calm()) renderTab(); });
    const oa = ownAcct();
    if (m && foreign()) { const x = alive(devPid()); return `<section class="card sec synccard on"><h2>Zařízení patří účtu ${esc(showL(m.l))}</h2><p class="mut small" style="margin-top:4px">Teď je tu otevřený profil ${esc(CUR().name)}. Správa rodiny, heslo a odhlášení počkají, až se vrátí ${esc(x.name)}.</p><div class="row wrap" style="margin-top:12px"><button class="btn" data-act="pick" data-id="${esc(x.id)}">${mayOpen(x.id) ? '' : ic('lock') + ' '}Zpět na profil ${esc(x.name)}</button></div>${!peek() && acctOf(CURPID) ? `<p class="small mut" style="margin-top:12px">Používá tohle zařízení hlavně ${esc(CUR().name)}? <button class="link" data-act="acctTake">Přihlásit ho natrvalo: ${esc(CUR().name)}</button></p>` : ''}</section>`; }
    if (m) return `<section class="card sec synccard on"><div class="row" style="gap:10px"><span class="okdot">${ic('check')}</span><h2 class="grow">Přihlášeno: ${esc(showL(m.l))}${m.r === 'admin' ? ' · správce' : ''}</h2></div><p class="mut small" style="margin-top:4px">Na každém zařízení, kde se přihlásíte, je všechno stejné – členové, postup, Škola, úkoly i nákupní seznam. ${st}</p>
      ${m.t ? '' : `<p class="note-box" style="margin-top:10px">Pro správu rodiny se na tomhle zařízení přihlaste znovu. <button class="link" data-act="acctForgot">Zapomenuté heslo?</button></p>`}
      ${m.t ? (oa && oa.email ? `<p class="small" style="margin-top:10px">E-mail: <b>${esc(oa.email)}</b> – přihlašujete se jím a přijde na něj přihlašovací odkaz. <button class="link" data-act="acctEmail">Změnit</button></p>` : `<div class="notice" style="margin-top:10px">${ic('lock')}<div class="grow"><b>Doplňte e-mail</b><p class="small mut">Pak se jím budete přihlašovat a když se vám aplikace odhlásí, přijde vám přihlašovací odkaz.</p></div><button class="btn sm" data-act="acctEmail">Doplnit</button></div>`) : ''}
      <div class="row wrap" style="margin-top:12px">${m.t ? '' : `<button class="btn" data-act="acctLogin">Přihlásit znovu</button>`}<button class="btn ghost" data-act="syncNow">Synchronizovat teď</button>${m.t ? '<button class="btn ghost" data-act="acctPw">Změnit heslo</button>' : ''}${m.t && m.rec ? '<button class="btn ghost" data-act="acctRec">Nový záchranný kód</button>' : ''}<button class="btn ghost" data-act="acctOut">Odhlásit se</button></div>
      ${isAdmin() ? `<p class="small mut" style="margin-top:12px">Jste správce: u každého člena nahoře je <b>Přístupy</b> – pozvánka e-mailem, přihlášení a co smí.</p><button class="link" data-act="acctMerge" style="margin-top:6px">Sloučit dva členy</button>` : ''}</section>`;
    const fam = Sync.linked && accts().length;
    return `<section class="card sec synccard"><h2>Přihlášení</h2><p class="mut small" style="margin-top:4px">${fam ? 'V rodině už účty jsou. Přihlaste se e-mailem nebo jménem – účet vám založí správce rodiny pozvánkou na e-mail.' : 'Přihlaste se, nebo založte novou rodinu (jméno, e-mail a heslo). Budete správce a ostatní pozvete e-mailem.'}</p><div class="row wrap" style="margin-top:12px"><button class="btn" data-act="acctLogin">Přihlásit se</button>${fam ? '' : '<button class="btn ghost" data-act="acctNew">Založit novou rodinu</button>'}${Sync.linked ? '<button class="btn ghost" data-act="syncNow">Synchronizovat teď</button>' : ''}</div>${Sync.linked && st ? `<p class="small mut" style="margin-top:8px">${st}</p>` : ''}</section>`;
  }
  /* tlačítko u člena v Rodině */
  function memberBtn(x) {
    if (!Sync.ready) return '';
    if (isAdmin()) return `<button class="btn sm ghost" data-act="acctMember" data-id="${x.id}" title="Přihlášení a přístupy: ${esc(x.name)}">${ic('lock')} Přístupy</button>`;
    const m = mine(); return m && m.p === x.id && m.t && !foreign() ? `<button class="btn sm ghost" data-act="acctMember" data-id="${x.id}">${ic('lock')} Přihlášení</button>` : '';
  }

  function init() {
    if (mine()) { refreshMe(true).then(check, () => {}); refresh().then(ch => { if (ch && calm()) render(); check(); }); }
    else if (Sync.linked) refresh().then(ch => { if (ch && calm()) render(); });
    BUS.addEventListener('sync', () => setTimeout(check, 0));
    setInterval(() => { if (document.visibilityState === 'visible' && mine()) { refreshMe(); if (stale()) refresh().then(ch => { if (ch && calm()) render(); }); } }, 5 * 6e4);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && mine()) refreshMe(); });
  }

  /* heslo, e-mail, odkazy a odhlášení patří tomu, komu patří zařízení – ne tomu, kdo ho má půjčené */
  const own = f => el => { if (foreign()) { toast('Tohle jde až po návratu na profil, kterému zařízení patří.'); return; } f(el); };
  const acts = {
    acctLogin: () => { const a = ownAcct(); dlgLogin((a && a.email) || (mine() ? mine().l : '')); },
    acctEmail: own(() => dlgEmail()),
    noemail() { lsSet('jx1:noemail', '1'); render(); },
    acctTake: () => { const a = acctOf(CURPID); dlgLogin(a ? a.email || showL(a.login) : ''); },
    acctNew: () => dlgCreate(),
    acctMember: el => dlgMember(el.dataset.id),
    acctShare: own(el => { const x = S.profiles[el.dataset.id]; if (x && !x.deleted) dlgShare(x); }),
    acctMerge: own(() => dlgMerge()),
    acctRec: own(() => dlgRec()),
    acctForgot: () => dlgForgot(mine() ? mine().l : ''),
    acctPw: own(() => { const m = mine(); if (m) dlgPass(S.profiles[m.p] || CUR(), m.l); }),
    acctOut: own(() => logout()),
    noacct() { lsSet('jx1:noacct', '1'); render(); }
  };
  const canShop = p => can('nakup', p) || can('nakupVl', p);
  return { acts, init, mine, can, canShop, ownProf, isAdmin, foreign, peeking, peekHTML, mayOpen, canSwitch, switchBtn, openAs, guard, guardTxt, loginOf, refresh, accounts: accts, acctOf, defCan, noticeHTML, cardHTML, memberBtn, shopFollow, norm, showL, openLink, AREAS, _: { keys, seal, unseal, passErr, absorb, combine, joinPrep, login, put, refreshMe, recover, fresh, recSave, freshable } };
})();
