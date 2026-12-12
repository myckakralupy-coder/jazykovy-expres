'use strict';
/* ---------- Účet: jméno a heslo místo propojování telefonů ----------
   Kdo se přihlásí, má na tom zařízení celou rodinu: členy, postup, Školu i nákupní seznam.
   Heslo zařízení nikdy neopustí. PBKDF2 z něj odvodí otisk pro server a klíč, kterým je zašifrovaný kód rodiny.
   Server zná jen bcrypt otisku a zašifrovaný kód; po 5 špatných heslech účet na čas zamkne (15 min, 30 min, 1 h…). */
const Acct = (() => {
  const LK = 'jx1:acct', LL = 'jx1:accts', ITER = 150000;
  const te = new TextEncoder();
  const hexs = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
  const cat = (a, b) => { const u = new Uint8Array(a.length + b.length); u.set(a); u.set(b, a.length); return u; };
  const b64 = u => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(String(s || '')), c => c.charCodeAt(0));
  /* „Babička Nováková“ → „babickanovakova“: na háčky, velká písmena a mezery se při přihlášení nehledí */
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9._-]/g, '').slice(0, 40);
  const jget = k => { try { return JSON.parse(lsGet(k) || 'null'); } catch (e) { return null; } };
  /* účet tohoto zařízení – platí, jen dokud je zařízení v rodině, ke které účet patří */
  const mine = () => { const o = jget(LK); return o && o.l && Sync.linked && o.f === Sync.code ? o : null; };
  let list = jget(LL);
  const accts = () => (list && list.f === Sync.code && Array.isArray(list.a) ? list.a : []);
  const loginOf = pid => { const a = accts().find(x => x.pid === pid); return a ? a.login : ''; };
  const appUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const waitTxt = s => (s >= 5400 ? Math.ceil(s / 3600) + ' h' : Math.max(1, Math.ceil(s / 60)) + ' min');

  /* ---------- kryptografie ---------- */
  async function keys(login, pass) {
    if (!(window.crypto && crypto.subtle)) throw new Error('Tenhle prohlížeč neumí bezpečné přihlášení. Zkuste Chrome nebo Safari.');
    const base = await crypto.subtle.importKey('raw', te.encode(pass), 'PBKDF2', false, ['deriveBits']);
    const m = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('rodinny-expres/' + login), iterations: ITER }, base, 256));
    const part = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', cat(m, te.encode('/' + t))));
    return { ver: hexs(await part('server')), key: await crypto.subtle.importKey('raw', await part('klic'), 'AES-GCM', false, ['encrypt', 'decrypt']) };
  }
  async function seal(key, o) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(cat(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(o)))))); }
  async function unseal(key, s) { const u = unb64(s); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)))); }

  /* ---------- pravidla ---------- */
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

  /* ---------- založení účtu / nové heslo ---------- */
  async function put(pid, l, pass, isNew) {
    need();
    const e = loginErr(l) || passErr(l, pass); if (e) throw new Error(e);
    const fresh = !Sync.linked;
    if (fresh) { dropAuto(true); await Sync.create(); }
    const k = await keys(l, pass);
    let r = null;
    try { r = await rpc('expres_acct_put', { p_code: Sync.code, p_login: l, p_ver: k.ver, p_enc: await seal(k.key, { f: Sync.code, v: 1 }), p_pid: pid || null, p_new: !!isNew }); }
    catch (e) { if (fresh) Sync.leave(); throw e; }
    if (!r || !r.ok) {
      if (fresh) Sync.leave();   /* rodina založená jen kvůli tomuhle pokusu – zařízení zůstane jako dřív */
      const c = r && r.err, x = new Error(c === 'taken' ? `Jméno „${l}“ už používá jiný účet. Pokud je váš, zvolte Přihlásit se. Jinak vyberte jiné jméno.`
        : c === 'exists' ? `Účet „${l}“ už v rodině je.` : c === 'limit' ? 'Rodina už má moc účtů.' : 'Účet se nepodařilo uložit. Zkuste to za chvíli.');
      x.code = c; throw x;
    }
    if (pid && pid === CURPID) lsSet(LK, JSON.stringify({ l, p: pid, f: Sync.code }));
    await refresh();
    return l;
  }

  /* ---------- přihlášení ---------- */
  /* data jednoho člověka přejdou na jiný profil (stejný člověk, jiné id): postup se sloučí, nic se neztratí */
  function absorb(from, to, remote) {
    const x = S.profiles[from], m = (remote.profiles || {})[to] || S.profiles[to];
    if (!x || !m || from === to) return;
    const merged = mergeEntry('profiles', S.profiles[to] || m, Object.assign({}, x, { id: to, name: m.name, color: m.color, age: m.age }));
    delete merged.auto; merged.updatedAt = Date.now(); S.profiles[to] = merged;
    for (const [k, g] of Object.entries(S.progress)) if (g && g.pid === from) {
      const nk = to + '_' + g.lang, theirs = S.progress[nk] || (remote.progress || {})[nk];
      S.progress[nk] = Object.assign(mergeEntry('progress', theirs, Object.assign({}, g, { pid: to })), { pid: to, updatedAt: Date.now() });
      delete S.progress[k];
    }
    for (const [k, c] of Object.entries(S.custom)) {
      if (!k.includes(from) && !(c && (c.for === from || c.pid === from))) continue;
      const nk = k.split(from).join(to), o = JSON.parse(JSON.stringify(c).split(from).join(to)), ex = S.custom[nk] && nk !== k ? S.custom[nk] : (remote.custom || {})[nk];
      if (!ex || (ex.updatedAt || 0) <= (c.updatedAt || 0)) { o.updatedAt = Date.now(); S.custom[nk] = o; }
      if (nk !== k) delete S.custom[k];
    }
    delete S.profiles[from];
    if (CURPID === from) setCur(to);
  }
  /* stejné jméno = stejný člověk: místní „Michal“ se spojí s rodinným „Michalem“, žádné dvojí profily */
  const nameKey = n => String(n || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function joinPrep(remote, pid) {
    remote = remote || {};
    if (Sync.linked) Sync.leave();
    const rp = Object.values(remote.profiles || {}).filter(r => r && r.id && !r.deleted);
    for (const x of profilesList()) {
      if (x.auto) { if (x.xp > 0 && pid && rp.some(r => r.id === pid)) absorb(x.id, pid, remote); continue; }
      const m = rp.find(r => r.id !== x.id && nameKey(r.name) === nameKey(x.name));
      if (m) absorb(x.id, m.id, remote);
    }
    dropAuto();
    rebuildCustom(); flushLocal();
  }
  async function login(raw, pass) {
    need();
    const l = norm(raw);
    if (loginErr(l)) throw new Error('Napište přihlašovací jméno.');
    if (!pass) throw new Error('Napište heslo.');
    const k = await keys(l, pass);
    const r = await rpc('expres_acct_login', { p_login: l, p_ver: k.ver });
    if (!r || !r.ok) throw new Error(r && r.err === 'locked' ? `Moc špatných pokusů za sebou. Zkuste to znovu za ${waitTxt(r.wait || 900)}, nebo ať vám někdo z rodiny v Rodině nastaví nové heslo.` : 'Špatné jméno nebo heslo.');
    let b = null; try { b = await unseal(k.key, r.enc); } catch (e) { /* níž */ }
    const code = famNorm(b && b.f), pid = r.pid || '';
    if (code.length < 16) throw new Error('Účet se nepodařilo otevřít. Ať vám někdo z rodiny v Rodině nastaví nové heslo.');
    if (code !== Sync.code) await Sync.join(code, remote => joinPrep(remote, pid));
    else await Sync.run();
    lsSet(LK, JSON.stringify({ l, p: pid, f: Sync.code }));
    const want = pid && S.profiles[pid] && !S.profiles[pid].deleted ? pid : '', cur = CUR();
    if (!cur) { const ps = profilesList(); setCur(want || (ps.length === 1 ? ps[0].id : null)); }
    else if (want && cur.id !== want) { setCur(null); V.pickMsg = 'Přihlášeno. Kdo bude používat tohle zařízení?'; }
    refresh();
    return l;
  }
  function afterLogin() {
    if (typeof Live !== 'undefined') Live.start();
    V.lang = 'hub'; V.tab = 'home'; V.after = '';
    closeDlg(); render(); window.scrollTo(0, 0);
    const p = CUR();
    toast(p ? `Přihlášeno. ${p.name}, všechno je tu stejné jako na vašich ostatních zařízeních.` : 'Přihlášeno – vyberte, kdo jste.');
    shopFollow();
  }

  /* ---------- odhlášení: zařízení bude jako nové, data rodiny zůstanou na serveru ---------- */
  function logout() {
    if (navigator.onLine === false) { toast('Na odhlášení je potřeba internet, ať se poslední změny stihnou uložit.'); return; }
    confirmDlg('Odhlásit se na tomto zařízení?', 'Data rodiny zůstanou uložená a po přihlášení se sem vrátí. Z tohoto zařízení zmizí, dokud se znovu nepřihlásíte.', 'Odhlásit se', async () => {
      toast('Ukládám poslední změny…');
      if (Sync.linked) { await Sync.run(); if (Sync.err) { toast('Server teď neodpovídá. Odhlaste se za chvíli, ať se nic neztratí.'); return; } }
      try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); const sub = reg && reg.pushManager && await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { /* nic */ }
      Object.assign(S, { profiles: {}, progress: {}, custom: {}, family: { goal: 600, won: [] }, remote: {} }); setCur(null);
      try { sessionStorage.setItem('jx1:wipe', '1'); } catch (e) { /* smaže se aspoň teď */ }
      wipeDevice();
      location.replace(location.pathname);
    }, 'Zrušit', true);
  }

  /* ---------- nákupní seznam patří k rodině: kdo je přihlášený, má ten rodinný ---------- */
  let shopBusy = false;
  async function shopFollow() {
    if (shopBusy || !Sync.linked || typeof Shop === 'undefined' || navigator.onLine === false || Sync.busy) return;
    const fs = S.family.shop && S.family.shop.s ? S.family.shop : null, cur = Shop.joined ? Shop.codes(true).split('.') : [], p = CUR(), ad = !p || p.age === 'adult';
    if (!fs) { if (cur[0]) { S.family.shop = { s: cur[0], p: cur[1] || '' }; touch(S.family); } return; }
    if (lsGet('jx1:shopoff') === fs.s) return;
    const wantP = ad && fs.p ? fs.p : '';
    if (cur[0] === fs.s) {
      if (cur[1] && !fs.p && ad) { S.family.shop = { s: fs.s, p: cur[1] }; touch(S.family); return; }
      if (!wantP || cur[1]) return;
    }
    shopBusy = true;
    try { await Shop._.join(fs.s, wantP); if (CUR() && !$('#layer').firstChild && !$('#dlg').firstChild) render(); }
    catch (e) { /* zkusí se při další synchronizaci */ }
    finally { shopBusy = false; }
  }
  BUS.addEventListener('sync', () => { setTimeout(shopFollow, 0); });

  /* ---------- dialogy ---------- */
  const pwField = (lab, ac, hint) => `<label class="field"><span>${lab}</span><input class="inp" id="acP" name="password" type="password" autocomplete="${ac}" required>${hint ? `<span class="small mut">${hint}</span>` : ''}</label><label class="pzchk small" style="margin-top:10px"><input type="checkbox" id="acS"> Ukázat heslo</label>`;
  const showPw = d => { $('#acS', d).onchange = e => { $('#acP', d).type = e.target.checked ? 'text' : 'password'; }; };
  function busy(b, on, txt) { b.disabled = on; if (txt) b.textContent = txt; }

  function dlgLogin(pre) {
    openDlg(`<h2>Přihlásit se</h2>
      <p class="small mut" style="margin-top:4px">Stejné jméno a heslo jako na vašem jiném zařízení.</p>
      <form id="acF" autocomplete="on">
        <label class="field"><span>Přihlašovací jméno</span><input class="inp" id="acU" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(pre || '')}" required></label>
        ${pwField('Heslo', 'current-password')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="acGo">Přihlásit se</button></div>
      </form>
      <p class="small mut" style="margin-top:14px">Ještě nemáte účet? <button class="link" data-act="acctNew">Vytvořit účet</button></p>`, d => {
      showPw(d);
      $('#acF', d).onsubmit = async ev => {
        ev.preventDefault();
        const b = $('#acGo', d), er = $('#acE', d); er.textContent = ''; busy(b, true, 'Přihlašuji…');
        try { await login($('#acU', d).value, $('#acP', d).value); afterLogin(); }
        catch (e) { er.textContent = e.message || 'Přihlášení se nepovedlo.'; busy(b, false, 'Přihlásit se'); }
      };
    }, 'Přihlásit se');
  }

  function dlgCreate(pid) {
    const x = S.profiles[pid || CURPID]; if (!x || x.deleted) return;
    const self = x.id === CURPID, auto = !!x.auto, sug = auto ? '' : norm(x.name), lbl = self ? 'Vytvořit účet' : 'Uložit přihlášení';
    openDlg(`<h2>${self ? 'Vytvořit účet' : 'Přihlášení pro: ' + esc(x.name)}</h2>
      <p class="small mut" style="margin-top:4px">${self ? 'Jméno a heslo, kterým se přihlásíte na každém telefonu, tabletu i počítači. Všude pak uvidíte totéž: rodinu, postup, Školu i nákupní seznam.' : `${esc(x.name)} se tímhle jménem a heslem přihlásí na svém telefonu a uvidí totéž co vy.`}</p>
      <form id="acF" autocomplete="on">
        ${auto ? '<label class="field"><span>Vaše jméno</span><input class="inp" id="acN" maxlength="24" autocomplete="given-name" placeholder="Třeba Michal" required></label>' : ''}
        <label class="field"><span>Přihlašovací jméno</span><input class="inp" id="acU" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(sug)}" required><span class="small mut">Stačí křestní jméno. Háčky a velká písmena nevadí.</span></label>
        ${pwField('Heslo', 'new-password', 'Aspoň 6 znaků. Zapište si ho – když ho zapomenete, nové vám nastaví kdokoli z rodiny.')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="acGo">${lbl}</button></div>
      </form>
      ${self ? '<p class="small mut" style="margin-top:14px">Už účet máte? <button class="link" data-act="acctLogin">Přihlásit se</button></p>' : ''}`, d => {
      showPw(d);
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
          await put(x.id, l, pass, true);
          dlgDone(l, x, self);
        } catch (e) {
          busy(b, false, lbl);
          if (e.code === 'exists' && self) { er.innerHTML = `Účet „${esc(l)}“ už máte. <button type="button" class="link" id="acIn">Přihlásit se</button>`; $('#acIn', d).onclick = () => dlgLogin(l); }
          else if (e.code === 'exists') { er.innerHTML = `${esc(x.name)} už přihlášení „${esc(l)}“ má. <button type="button" class="link" id="acRe">Nastavit nové heslo</button>`; $('#acRe', d).onclick = () => dlgPass(x, l); }
          else if (e.code === 'taken' && self) { er.innerHTML = `${esc(e.message)} <button type="button" class="link" id="acIn">Přihlásit se</button>`; $('#acIn', d).onclick = () => dlgLogin(l); }
          else er.textContent = e.message || 'Nepovedlo se.';
        }
      };
    }, self ? 'Vytvořit účet' : 'Přihlášení');
  }

  function dlgDone(l, x, self) {
    openDlg(`<h2>${ic('check')} ${self ? 'Účet je hotový' : 'Přihlášení je hotové'}</h2>
      <p>Na ${self ? 'každém dalším zařízení' : `telefonu, který bude používat ${esc(x.name)},`} otevřete aplikaci, klepněte na <b>Přihlásit se</b> a napište jméno</p>
      <div class="codebox big">${esc(l)}</div>
      <p>a heslo, které jste teď zadali.</p>
      <p class="small mut" style="margin-top:12px">Adresa aplikace: <b>${esc(appUrl().replace(/^https?:\/\//, ''))}</b></p>
      <div class="acts"><button class="btn ghost" id="acCp">${ic('copy')} Zkopírovat adresu</button><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      $('#acCp', d).onclick = async () => toast((await copyText(appUrl())) ? 'Adresa je zkopírovaná.' : 'Kopírování nejde – adresu opište.');
    }, 'Hotovo');
    if (CUR()) { if (V.tab === 'family') renderTab(); else render(); }
  }

  function dlgPass(x, l) {
    openDlg(`<h2>Nové heslo: ${esc(l)}</h2>
      <p class="small mut" style="margin-top:4px">${x.id === CURPID ? 'Na zařízeních, kde už jste přihlášení, se nic nezmění.' : `${esc(x.name)} se pak přihlásí jménem „${esc(l)}“ a tímhle heslem.`}</p>
      <form id="acF" autocomplete="on"><input type="text" name="username" autocomplete="username" value="${esc(l)}" hidden>
        ${pwField('Nové heslo', 'new-password', 'Aspoň 6 znaků.')}
        <p class="small" id="acE" role="alert" style="color:var(--bad);margin-top:8px"></p>
        <div class="acts"><button type="button" class="btn ghost" data-act="dlgClose">Zrušit</button><button type="submit" class="btn" id="acGo">Uložit heslo</button></div>
      </form>`, d => {
      showPw(d);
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

  async function dlgMember(pid) {
    const x = S.profiles[pid]; if (!x || x.deleted) return;
    if (!Sync.ready) { toast('Přihlášení tady není dostupné.'); return; }
    if (Sync.linked && navigator.onLine !== false) await refresh();
    const l = loginOf(pid);
    if (!l) { dlgCreate(pid); return; }
    openDlg(`<h2>Přihlášení: ${esc(x.name)}</h2>
      <p>${x.id === CURPID ? 'Přihlašujete se' : `${esc(x.name)} se přihlašuje`} jménem</p>
      <div class="codebox big">${esc(l)}</div>
      <p class="small mut">Heslo nikde vidět není. Když se zapomene, nastavte nové.</p>
      <div class="acts"><button class="btn ghost" id="acDel">Zrušit přihlášení</button><button class="btn" id="acPw">Nastavit nové heslo</button></div>`, d => {
      $('#acPw', d).onclick = () => dlgPass(x, l);
      $('#acDel', d).onclick = () => confirmDlg(`Zrušit přihlášení „${l}“?`, 'Kde už je někdo přihlášený, aplikace poběží dál. Nově se tímhle jménem přihlásit nepůjde.', 'Zrušit přihlášení', async () => {
        try { need(); await rpc('expres_acct_del', { p_code: Sync.code, p_login: l }); await refresh(); toast('Přihlášení je zrušené.'); if (V.tab === 'family') renderTab(); }
        catch (e) { toast(e.message || 'Nepovedlo se.'); }
      }, 'Nechat', true);
    }, 'Přihlášení');
  }

  /* ---------- kousky obrazovek ---------- */
  /* Domů: dokud zařízení nemá účet, nahoře jedna nabídka */
  function noticeHTML(p) {
    if (!Sync.ready || mine() || p.auto || lsGet('jx1:noacct') === '1') return '';
    return `<div class="notice acnote">${ic('user')}<div class="grow"><b>Jeden účet pro všechna zařízení</b><p class="small mut">Přihlaste se jménem a heslem. Na telefonu, tabletu i počítači pak uvidíte totéž.</p><div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn sm" data-act="acctNew">Vytvořit účet</button><button class="btn sm ghost" data-act="acctLogin">Přihlásit se</button></div></div><button class="icon-btn" data-act="noacct" aria-label="Skrýt">${ic('x')}</button></div>`;
  }
  /* Rodina: stav přihlášení tohoto zařízení */
  function cardHTML() {
    if (!Sync.ready) return '';
    const m = mine(), st = Sync.busy ? 'Synchronizuji…' : Sync.err ? 'Poslední synchronizace se nepovedla: ' + esc(Sync.err) : Sync.last ? 'Synchronizováno ' + esc(ago(Sync.last)) + '.' : '';
    if (Sync.linked && stale() && navigator.onLine !== false) refresh().then(ch => { if (ch && V.tab === 'family' && CUR() && !$('#layer').firstChild && !$('#dlg').firstChild) renderTab(); });
    if (m) return `<section class="card sec synccard on"><div class="row" style="gap:10px"><span class="okdot">${ic('check')}</span><h2 class="grow">Přihlášeno: ${esc(m.l)}</h2></div><p class="mut small" style="margin-top:4px">Na každém zařízení, kde se přihlásíte, je všechno stejné – členové, postup, Škola i nákupní seznam. ${st}</p><div class="row wrap" style="margin-top:12px"><button class="btn ghost" data-act="syncNow">Synchronizovat teď</button><button class="btn ghost" data-act="acctOut">Odhlásit se</button></div></section>`;
    return `<section class="card sec synccard"><h2>Přihlášení</h2><p class="mut small" style="margin-top:4px">${Sync.linked ? 'Tohle zařízení je spojené s rodinou, ale nemá přihlášení. Vytvořte si účet a pak se jím přihlaste i na dalších zařízeních.' : 'Vytvořte si účet (jméno a heslo) a přihlaste se jím na všech zařízeních. Všude pak uvidíte totéž.'}</p><div class="row wrap" style="margin-top:12px"><button class="btn" data-act="acctNew">Vytvořit účet</button><button class="btn ghost" data-act="acctLogin">Přihlásit se</button>${Sync.linked ? '<button class="btn ghost" data-act="syncNow">Synchronizovat teď</button>' : ''}</div>${Sync.linked && st ? `<p class="small mut" style="margin-top:8px">${st}</p>` : ''}</section>`;
  }

  const acts = {
    acctLogin: () => dlgLogin(),
    acctNew: () => dlgCreate(),
    acctMember: el => dlgMember(el.dataset.id),
    acctOut: () => logout(),
    noacct() { lsSet('jx1:noacct', '1'); render(); }
  };
  return { acts, mine, loginOf, refresh, noticeHTML, cardHTML, shopFollow, norm, _: { keys, seal, unseal, passErr, absorb, joinPrep, login, put } };
})();
