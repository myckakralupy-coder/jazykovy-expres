'use strict';
/* ---------- Účet: jméno a heslo místo propojování telefonů ----------
   Kdo se přihlásí, má na tom zařízení celou rodinu: členy, postup, Školu, úkoly i nákupní seznam.
   Heslo zařízení nikdy neopustí. PBKDF2 z něj odvodí otisk pro server a klíč, kterým je zašifrovaný kód rodiny.
   Server zná jen bcrypt otisku a zašifrovaný kód; po 5 špatných heslech účet na čas zamkne (15 min, 30 min, 1 h…).
   Přihlášené zařízení má relaci (token). První účet v rodině je správce: zakládá přihlášení ostatním a nastavuje, co kdo smí. */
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
  const isAdmin = () => { const m = mine(); return !!(m && m.t && m.r === 'admin'); };
  let list = jget(LL);
  const accts = () => (list && list.f === Sync.code && Array.isArray(list.a) ? list.a : []);
  const acctOf = pid => accts().find(x => x.pid === pid) || null;
  const loginOf = pid => { const a = acctOf(pid); return a ? a.login : ''; };
  const appUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const waitTxt = s => (s >= 5400 ? Math.ceil(s / 3600) + ' h' : Math.max(1, Math.ceil(s / 60)) + ' min');

  /* ---------- práva: co kdo v aplikaci vidí a smí (správce smí všechno) ---------- */
  const AREAS = [['ukoly', 'Úkoly', 'vidí svoje úkoly'], ['ukolyZadat', 'Zadávat úkoly', 'ostatním, hlavně dětem'], ['skola', 'Škola', 'rozvrh, úkoly a plán učení'], ['znamky', 'Známky', 'z Bakalářů'],
    ['nakup', 'Nákupní seznam', ''], ['nakupP', 'Soukromá sekce nákupu', 'dárky a překvapení'], ['darky', 'Dárkovník', 'vlastní tipy na dárky'], ['dohled', 'Kdo se učí', 'vidí, kdo se právě učí, a může radit'], ['rodina', 'Upravovat rodinu', 'přidávat a měnit členy']];
  const ADULT = new Set(['ukolyZadat', 'nakupP']);
  const defCan = (area, p) => (ADULT.has(area) ? !!p && p.age === 'adult' : true);
  function can(area, p) {
    p = p || CUR(); if (!p) return true;
    const m = mine(), a = acctOf(p.id) || (m && m.p === p.id ? { role: m.r, perm: m.m } : null);
    if (a && a.role === 'admin') return true;
    const v = a && a.perm ? a.perm[area] : undefined;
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
  async function put(pid, l, pass, isNew) {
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
    if (r.new && pid && pid === CURPID && mine() && mine().t && mine().l === l) { try { rec = await recSave(recNew()); } catch (x) { /* kód si vytvoří později v Rodině */ } }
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
    const l = norm(raw);
    if (loginErr(l)) throw new Error('Napište přihlašovací jméno.');
    if (!pass) throw new Error('Napište heslo.');
    const k = await keys(l, pass);
    const r = await rpc('expres_acct_login', { p_login: l, p_ver: k.ver });
    if (!r || !r.ok) throw new Error(r && r.err === 'locked' ? `Moc špatných pokusů za sebou. Zkuste to znovu za ${waitTxt(r.wait || 900)}, nebo ať vám správce rodiny nastaví nové heslo.` : 'Špatné jméno nebo heslo.');
    let b = null; try { b = await unseal(k.key, r.enc); } catch (e) { /* níž */ }
    const code = famNorm(b && b.f), pid = r.pid || '';
    if (code.length < 16) throw new Error('Účet se nepodařilo otevřít. Ať vám správce rodiny nastaví nové heslo.');
    if (code !== Sync.code) await Sync.join(code, remote => joinPrep(remote, pid));
    else await Sync.run();
    setMine({ l, p: pid, f: Sync.code, t: r.tok || '', r: r.role || 'member', m: r.perm || {}, rec: !!r.rec });
    const want = pid && S.profiles[pid] && !S.profiles[pid].deleted ? pid : '', cur = CUR();
    let ask = null;
    if (!cur) { const ps = profilesList(); setCur(want || (ps.length === 1 ? ps[0].id : null)); }
    await refresh();
    /* jen když zařízení dosud používal někdo bez vlastního přihlášení – jinak se rovnou přepne */
    if (cur && want && cur.id !== want) { if (acctOf(cur.id)) setCur(want); else ask = { from: cur.id, to: want }; }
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
      $('#maYes', d).onclick = () => { absorb(a.from, a.to, {}, true); setCur(a.to); touch(S.profiles[a.to]); closeDlg(); render(); toast(`Spojeno – ${t.name} má teď ${S.profiles[a.to].xp || 0} XP.`); shopFollow(); };
      $('#maNo', d).onclick = () => { setCur(a.to); closeDlg(); render(); toast(`Přihlášeno jako ${t.name}.`); shopFollow(); };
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
  async function shopFollow() {
    if (shopBusy || !Sync.linked || typeof Shop === 'undefined' || navigator.onLine === false || Sync.busy) return;
    const fs = S.family.shop && S.family.shop.s ? S.family.shop : null, cur = Shop.joined ? Shop.codes(true).split('.') : [], p = CUR(), ad = !p || can('nakupP', p);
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

  function dlgLogin(pre) {
    openDlg(`<h2>Přihlásit se</h2>
      <p class="small mut" style="margin-top:4px">Jméno a heslo, které vám dal správce rodiny, nebo stejné jako na vašem jiném zařízení.</p>
      <form id="acF" autocomplete="on">
        <label class="field"><span>Přihlašovací jméno</span><input class="inp" id="acU" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(pre || '')}" required></label>
        ${pwField('Heslo', 'current-password')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="acGo">Přihlásit se</button></div>
      </form>
      <p class="small" style="margin-top:14px"><button type="button" class="link" id="acFg">Zapomenuté heslo?</button></p>
      ${mine() ? '' : '<p class="small mut" style="margin-top:6px">Nikdo z rodiny ještě účet nemá? <button class="link" data-act="acctNew">Vytvořit první účet</button></p>'}`, d => {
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
    const self = x.id === CURPID && !mine(), auto = !!x.auto, sug = auto ? '' : norm(x.name), lbl = self ? 'Vytvořit účet' : 'Uložit přihlášení';
    if (!self && !isAdmin() && accts().length) { toast('Přihlášení ostatním nastavuje správce rodiny.'); return; }
    openDlg(`<h2>${self ? 'Vytvořit účet' : 'Přihlášení pro: ' + esc(x.name)}</h2>
      <p class="small mut" style="margin-top:4px">${self ? 'První účet v rodině. Budete správce: ostatním nastavíte přihlášení a co smí. Jménem a heslem se pak přihlásíte na každém zařízení a všude uvidíte totéž.' : `${esc(x.name)} se tímhle jménem a heslem přihlásí na svém telefonu a uvidí stejnou rodinu.`}</p>
      <form id="acF" autocomplete="on">
        ${auto ? '<label class="field"><span>Vaše jméno</span><input class="inp" id="acN" maxlength="24" autocomplete="given-name" placeholder="Třeba Michal" required></label>' : ''}
        <label class="field"><span>Přihlašovací jméno</span><input class="inp" id="acU" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(sug)}" required><span class="small mut">Stačí křestní jméno. Háčky a velká písmena nevadí.</span></label>
        ${pwField('Heslo', 'new-password', self ? 'Aspoň 6 znaků. Zapište si ho.' : 'Aspoň 6 znaků. Nikde jinde vidět nebude – zapište si ho a předejte.')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="acGo">${lbl}</button></div>
      </form>
      ${self ? '<p class="small mut" style="margin-top:14px">Už máte přihlášení od správce? <button class="link" data-act="acctLogin">Přihlásit se</button></p>' : ''}`, d => {
      showPw(d, true);
      const u = $('#acU', d), n = $('#acN', d); let typed = false;
      u.addEventListener('input', () => { typed = true; });
      if (n) n.addEventListener('input', () => { if (!typed) u.value = norm(n.value); });
      $('#acF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#acGo', d), er = $('#acE', d), l = norm(u.value), pass = $('#acP', d).value, nm = n ? n.value.trim().slice(0, 24) : '';
        er.textContent = '';
        const bad = (n && !nm ? 'Napište své jméno.' : '') || loginErr(l) || passErr(l, pass);
        if (bad) { er.textContent = bad; return; }
        u.value = l; busy(b, true, 'Ukládám…');
        try {
          if (n) { x.name = nm; delete x.auto; touch(x); }
          const res = await put(x.id, l, pass, true);
          dlgDone(l, x, self, res.rec);
        } catch (e) {
          busy(b, false, lbl);
          if (e.code === 'exists' && self) { er.innerHTML = `Účet „${esc(showL(l))}“ už máte. <button type="button" class="link" id="acIn">Přihlásit se</button>`; $('#acIn', d).onclick = () => dlgLogin(l); }
          else if (e.code === 'exists') { er.innerHTML = `${esc(x.name)} už přihlášení „${esc(showL(l))}“ má. <button type="button" class="link" id="acRe">Nastavit nové heslo</button>`; $('#acRe', d).onclick = () => dlgPass(x, l); }
          else if ((e.code === 'taken' || e.code === 'auth') && self) { er.innerHTML = `${esc(e.message)} <button type="button" class="link" id="acIn">Přihlásit se</button>`; $('#acIn', d).onclick = () => dlgLogin(e.code === 'taken' ? l : ''); }
          else er.textContent = e.message || 'Nepovedlo se.';
        }
      };
    }, self ? 'Vytvořit účet' : 'Přihlášení');
  }

  function dlgDone(l, x, self, rec) {
    openDlg(`<h2>${ic('check')} ${self ? 'Účet je hotový' : 'Přihlášení je hotové'}</h2>
      ${rec ? `<p class="note-box" style="margin-top:10px"><b>Záchranný kód:</b> <span class="disp" style="font-size:20px;letter-spacing:.04em">${esc(rec)}</span><br><span class="small">Zapište si ho. Když zapomenete heslo, nastavíte si s ním nové (Přihlásit se → Zapomenuté heslo).</span></p>` : ''}
      <p>${self ? 'Jste správce rodiny. Na každém dalším zařízení' : `Na telefonu, který bude používat ${esc(x.name)},`} otevřete aplikaci, klepněte na <b>Přihlásit se</b> a napište jméno</p>
      <div class="codebox big">${esc(showL(l))}</div>
      <p>a heslo, které jste teď zadali.</p>
      ${self ? '<p class="small mut" style="margin-top:10px">Přihlášení pro ostatní nastavíte v Rodině u každého člena (tlačítko <b>Nastavit</b>).</p>' : ''}
      <p class="small mut" style="margin-top:12px">Adresa aplikace: <b>${esc(appUrl().replace(/^https?:\/\//, ''))}</b></p>
      <div class="acts"><button class="btn ghost" id="acCp">${ic('copy')} Zkopírovat adresu</button><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      $('#acCp', d).onclick = async () => toast((await copyText(appUrl())) ? 'Adresa je zkopírovaná.' : 'Kopírování nejde – adresu opište.');
    }, 'Hotovo');
    if (CUR()) { if (V.tab === 'family') renderTab(); else render(); }
  }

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

  /* zapomenuté heslo: nový správcovský účet bez přihlášení, nebo záchranný kód */
  async function dlgForgot(pre) {
    if (Sync.linked && navigator.onLine !== false) await refresh();
    const fr = Sync.linked ? freshable() : [];
    openDlg(`<h2>Zapomenuté heslo</h2>
      ${fr.length ? `<div class="notice" style="margin-top:12px">${ic('lock')}<div class="grow"><b>${fr.length === 1 ? `Účet „${esc(showL(fr[0].login))}“ se ještě nikdy nepřihlásil` : 'Tyhle účty se ještě nikdy nepřihlásily'}</b><p class="small mut">Tady na zařízení rodiny mu můžete nastavit nové heslo – bez starého.</p><div class="row wrap" style="gap:8px;margin-top:8px">${fr.map(a => `<button class="btn sm" data-fr="${esc(a.login)}">Nové heslo pro ${esc(a.login)}</button>`).join('')}</div></div></div>` : ''}
      <h3 style="margin-top:14px">Se záchranným kódem</h3>
      <form id="rcF" autocomplete="off">
        <label class="field"><span>Přihlašovací jméno</span><input class="inp" id="rcU" autocapitalize="none" spellcheck="false" value="${esc(norm(pre || ''))}" required></label>
        <label class="field"><span>Záchranný kód</span><input class="inp" id="rcC" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" required></label>
        ${pwField('Nové heslo', 'new-password', 'Aspoň 6 znaků. Zapište si ho.')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="rcGo">Nastavit a přihlásit</button></div>
      </form>
      <p class="small mut" style="margin-top:12px">Záchranný kód nemáte? Heslo vám nastaví správce rodiny: Rodina → u vašeho jména <b>Nastavit</b> → <b>Nové heslo</b>.</p>`, d => {
      showPw(d, true);
      $$('[data-fr]', d).forEach(b => { b.onclick = () => dlgFresh(b.dataset.fr); });
      $('#rcF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#rcGo', d), er = $('#acE', d); er.textContent = ''; busy(b, true, 'Nastavuji…');
        try { const res = await recover($('#rcU', d).value, $('#rcC', d).value, $('#acP', d).value); afterLogin(res); toast('Nové heslo platí. Přihlášeno.'); }
        catch (e) { er.textContent = e.message || 'Nepovedlo se.'; busy(b, false, 'Nastavit a přihlásit'); }
      };
    }, 'Zapomenuté heslo');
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
      openDlg(`<h2>Přihlášení: ${esc(x.name)}</h2><p>${me && me.p === pid ? 'Přihlašujete se' : esc(x.name) + ' se přihlašuje'} jménem</p><div class="codebox big">${esc(showL(a.login))}</div>${me && me.p === pid && me.t ? '<div class="acts"><button class="btn" id="acPw">Změnit heslo</button></div>' : '<p class="small mut">Heslo a práva nastavuje správce rodiny.</p>'}`, d => {
        const pw = $('#acPw', d); if (pw) pw.onclick = () => dlgPass(x, a.login);
      }, 'Přihlášení');
      return;
    }
    const perm = Object.assign({}, a.perm || {}), adm = a.role === 'admin';
    openDlg(`<h2>${esc(x.name)}</h2>
      <p class="small mut" style="margin-top:4px">Přihlašovací jméno</p><div class="codebox big">${esc(showL(a.login))}</div>
      <h3 style="margin-top:16px">Co smí</h3>
      <label class="pzchk" style="margin-top:8px"><input type="checkbox" id="pmA"${adm ? ' checked' : ''}${a.login === me.l ? ' disabled' : ''}> <b>Správce rodiny</b> <span class="small mut">– smí všechno a nastavuje ostatní</span></label>
      <div class="pmlist" id="pmL"${adm ? ' hidden' : ''}>${AREAS.map(([k, l, h]) => `<label class="pzchk"><input type="checkbox" data-k="${k}"${(perm[k] === true || perm[k] === false ? perm[k] : defCan(k, x)) ? ' checked' : ''}> ${esc(l)}${h ? ` <span class="small mut">– ${esc(h)}</span>` : ''}</label>`).join('')}</div>
      <p class="small" id="pmE" role="alert" style="color:var(--bad);margin-top:8px"></p>
      <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button><button class="btn" id="pmS">Uložit</button></div>
      <div class="row wrap" style="gap:8px;margin-top:14px"><button class="btn sm ghost" id="acPw">Nové heslo</button><button class="btn sm ghost" id="acKill">Odhlásit ze všech zařízení</button>${a.login === me.l ? '' : '<button class="btn sm ghost" id="acDel">Zrušit přihlášení</button>'}</div>`, d => {
      $('#pmA', d).onchange = e => { $('#pmL', d).hidden = e.target.checked; };
      $('#acPw', d).onclick = () => dlgPass(x, a.login);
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
    if (!Sync.ready || p.auto) return '';
    const m0 = mine();
    if (m0 && !m0.t) return `<div class="notice acnote">${ic('lock')}<div class="grow"><b>Dokončete přihlášení</b><p class="small mut">Účet „${esc(showL(m0.l))}“ je založený, ale tady ještě nejste přihlášený. Bez toho nejde správa rodiny ani Dárky.</p><div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn sm" data-act="acctLogin">Přihlásit se</button><button class="btn sm ghost" data-act="acctForgot">Zapomenuté heslo?</button></div></div></div>`;
    if (m0 || lsGet('jx1:noacct') === '1') return '';
    const fam = Sync.linked && accts().length;
    return `<div class="notice acnote">${ic('user')}<div class="grow"><b>Přihlaste se</b><p class="small mut">${fam ? 'Přihlašovací jméno a heslo vám nastaví správce rodiny. Pak tu uvidíte totéž co ostatní.' : 'Jménem a heslem. Na telefonu, tabletu i počítači pak uvidíte totéž.'}</p><div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn sm" data-act="acctLogin">Přihlásit se</button>${fam ? '' : '<button class="btn sm ghost" data-act="acctNew">Vytvořit první účet</button>'}</div></div><button class="icon-btn" data-act="noacct" aria-label="Skrýt">${ic('x')}</button></div>`;
  }
  /* Rodina: stav přihlášení tohoto zařízení */
  function cardHTML() {
    if (!Sync.ready) return '';
    const m = mine(), st = Sync.busy ? 'Synchronizuji…' : Sync.err ? 'Poslední synchronizace se nepovedla: ' + esc(Sync.err) : Sync.last ? 'Synchronizováno ' + esc(ago(Sync.last)) + '.' : '';
    if (Sync.linked && stale() && navigator.onLine !== false) refresh().then(ch => { if (ch && V.tab === 'family' && calm()) renderTab(); });
    if (m) return `<section class="card sec synccard on"><div class="row" style="gap:10px"><span class="okdot">${ic('check')}</span><h2 class="grow">Přihlášeno: ${esc(showL(m.l))}${m.r === 'admin' ? ' · správce' : ''}</h2></div><p class="mut small" style="margin-top:4px">Na každém zařízení, kde se přihlásíte, je všechno stejné – členové, postup, Škola, úkoly i nákupní seznam. ${st}</p>
      ${m.t ? '' : `<p class="note-box" style="margin-top:10px">Pro správu rodiny se na tomhle zařízení přihlaste znovu. <button class="link" data-act="acctForgot">Zapomenuté heslo?</button></p>`}
      ${m.t && !m.rec ? `<div class="notice" style="margin-top:10px">${ic('lock')}<div class="grow"><b>Záchranný kód</b><p class="small mut">Když zapomenete heslo, s kódem si nastavíte nové. ${m.r === 'admin' ? 'Pro správce je to jediná cesta zpátky ke správě.' : ''}</p></div><button class="btn sm" data-act="acctRec">Vytvořit</button></div>` : ''}
      <div class="row wrap" style="margin-top:12px">${m.t ? '' : `<button class="btn" data-act="acctLogin">Přihlásit znovu</button>`}<button class="btn ghost" data-act="syncNow">Synchronizovat teď</button>${m.t ? '<button class="btn ghost" data-act="acctPw">Změnit heslo</button>' : ''}${m.t && m.rec ? '<button class="btn ghost" data-act="acctRec">Nový záchranný kód</button>' : ''}<button class="btn ghost" data-act="acctOut">Odhlásit se</button></div>
      ${isAdmin() ? `<p class="small mut" style="margin-top:12px">Jste správce: u každého člena nahoře je <b>Nastavit</b> – přihlášení a co smí.</p><button class="link" data-act="acctMerge" style="margin-top:6px">Sloučit dva členy</button>` : ''}</section>`;
    const fam = Sync.linked && accts().length;
    return `<section class="card sec synccard"><h2>Přihlášení</h2><p class="mut small" style="margin-top:4px">${fam ? 'V rodině už účty jsou. Přihlašovací jméno a heslo vám nastaví správce rodiny.' : 'Vytvořte první účet (jméno a heslo). Budete správce a ostatním nastavíte přihlášení.'}</p><div class="row wrap" style="margin-top:12px"><button class="btn" data-act="acctLogin">Přihlásit se</button>${fam ? '' : '<button class="btn ghost" data-act="acctNew">Vytvořit první účet</button>'}${Sync.linked ? '<button class="btn ghost" data-act="syncNow">Synchronizovat teď</button>' : ''}</div>${Sync.linked && st ? `<p class="small mut" style="margin-top:8px">${st}</p>` : ''}</section>`;
  }
  /* tlačítko u člena v Rodině */
  function memberBtn(x) {
    if (!Sync.ready) return '';
    if (isAdmin()) return `<button class="btn sm ghost" data-act="acctMember" data-id="${x.id}" title="Přihlášení a práva: ${esc(x.name)}">${ic('lock')} Nastavit</button>`;
    const m = mine(); return m && m.p === x.id && m.t ? `<button class="btn sm ghost" data-act="acctMember" data-id="${x.id}">${ic('lock')} Přihlášení</button>` : '';
  }

  function init() {
    if (mine()) { refreshMe(true); refresh().then(ch => { if (ch && calm()) render(); }); }
    setInterval(() => { if (document.visibilityState === 'visible' && mine()) { refreshMe(); if (stale()) refresh().then(ch => { if (ch && calm()) render(); }); } }, 5 * 6e4);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && mine()) refreshMe(); });
  }

  const acts = {
    acctLogin: () => dlgLogin(mine() ? mine().l : ''),
    acctNew: () => dlgCreate(),
    acctMember: el => dlgMember(el.dataset.id),
    acctMerge: () => dlgMerge(),
    acctRec: () => dlgRec(),
    acctForgot: () => dlgForgot(mine() ? mine().l : ''),
    acctPw: () => { const m = mine(); if (m) dlgPass(S.profiles[m.p] || CUR(), m.l); },
    acctOut: () => logout(),
    noacct() { lsSet('jx1:noacct', '1'); render(); }
  };
  return { acts, init, mine, can, isAdmin, loginOf, refresh, noticeHTML, cardHTML, memberBtn, shopFollow, norm, showL, AREAS, _: { keys, seal, unseal, passErr, absorb, combine, joinPrep, login, put, refreshMe, recover, fresh, recSave, freshable } };
})();
