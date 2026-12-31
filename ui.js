/* Jazykový expres – obrazovky, dialogy, příběhy, rozhovory, rodina, data */
'use strict';
const V = { tab: 'route', lang: 'de', scrollCur: true, wq: '' };
/* předměty s vlastními obrazovkami (matematika, čeština); jazyky mají trasu */
const MODS = {
  ma: Object.assign(MATH, { home: 'mhome', name: 'Matematika', color: '#6a4fb0' }),
  cz: Object.assign(CESTINA, { home: 'chome', name: 'Čeština', color: '#2e7d5b' }),
  cd: Object.assign(CESTINA_D, { home: 'dhome', name: 'Čeština pro dospělé', color: '#2a6f85' }),
  dj: Object.assign(DEJEPIS, { home: 'jhome', name: 'Dějepis', color: '#9a5427' }),
  pr: Object.assign(PRIRODOPIS, { home: 'phome', name: 'Přírodopis', color: '#5b7f1f' }),
  vo: Object.assign(OBRAZ, { home: 'ohome', name: 'Být v obraze', color: '#93325f' }),
  mo: Object.assign(MOTORY, { home: 'mohome', name: 'Motory', color: '#3c5468' }),
  vy: Object.assign(VYZIVA, { home: 'vyhome', name: 'Výživa', color: '#8a6a00' }),
  ho: Object.assign(HODINKY, { home: 'hohome', name: 'Hodinky', color: '#14555c' }),
  dp: Object.assign(DOMACI, { home: 'dphome', name: 'Domácí práce', color: '#2a66a8' })
};
/* předměty postavené na společném motoru otázek (QUIZ) */
const QMODS = ['cz', 'dj', 'pr', 'cd', 'vo', 'mo', 'ho', 'vy', 'dp'];
const modOf = l => MODS[l] || null;

/* ---------- drobnosti UI ---------- */
let toastT = 0;
function toast(msg) { if (!msg) return; const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600); }
let dlgReturn = null;
function openDlg(html, onOpen, label) {
  dlgReturn = document.activeElement;
  $('#dlg').innerHTML = `<div class="dlg-bg" data-dlgbg><div class="dlg" role="dialog" aria-modal="true" aria-label="${esc(label || 'Dialog')}">${html}</div></div>`;
  const d = $('#dlg .dlg');
  if (onOpen) onOpen(d);
  const f = d.querySelector('[autofocus]') || d.querySelector('input,textarea,select,button');
  if (f) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (e) { /* nic */ } }, 40);
  return d;
}
function closeDlg() { $('#dlg').innerHTML = ''; if (dlgReturn && dlgReturn.isConnected) { try { dlgReturn.focus({ preventScroll: true }); } catch (e) { /* nic */ } } dlgReturn = null; }
function confirmDlg(title, text, okLabel, fn, cancelLabel, danger) {
  openDlg(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="acts"><button class="btn ghost" data-act="dlgClose">${esc(cancelLabel || 'Zrušit')}</button><button class="btn${danger ? ' badb' : ''}" id="cOk">${esc(okLabel)}</button></div>`, d => { $('#cOk', d).onclick = () => { closeDlg(); fn(); }; }, title);
}
async function copyText(text) { try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; } }
const trainLogo = () => mascot('happy', 40);
const starsHTML = n => `<span class="stars" role="img" aria-label="${n} ze 3 hvězd">${[1, 2, 3].map(i => ic('star', i <= n ? '' : 'off')).join('')}</span>`;
const kpi = (v, l) => `<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span></div>`;
const STAMP_COLORS = ['#c92a2a', '#1f4fd1', '#1d7f47', '#7b3fe4', '#d9480f', '#0b7285'];
function stampHTML(a, on) {
  const i = ACH.indexOf(a), rot = ((i * 37) % 15) - 7;
  return `<div class="stamp${on ? '' : ' off'}" style="--sc:${STAMP_COLORS[i % STAMP_COLORS.length]};--r:${rot}deg"><div><b>${esc(a.t)}</b>${esc(a.d)}</div></div>`;
}
function preview(les) { const w = les.filter(i => i.k === 'w').slice(0, 4).map(i => i.cz); return (w.length ? w.join(', ') : les[0].cz) + (les.length > w.length ? ' …' : ''); }
function ring(pct, val, goal) {
  const r = 34, c = +(2 * Math.PI * r).toFixed(1);
  return `<div class="ring" role="img" aria-label="Dnes ${val} z ${goal} XP"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="${r}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="9"/><circle cx="42" cy="42" r="${r}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${(c * (1 - pct)).toFixed(1)}"/></svg><b>${val}<small>z ${goal} XP</small></b></div>`;
}
function seg(k, cur, opts) { return `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-act="set" data-k="${k}" data-v="${v}" aria-pressed="${String(String(cur) === String(v))}">${l}</button>`).join('')}</div>`; }
/* kolik příkladů v jednom kole (matematika, čeština) */
const ROUND_N = [5, 10, 15, 20];
const roundN = p => (p && p.set && ROUND_N.includes(+p.set.n) ? +p.set.n : focusOn(p) ? 5 : 10);
const roundSeg = p => `<div class="nseg"><span class="small mut">Příkladů v kole:</span>${seg('n', roundN(p), ROUND_N.map(n => [n, String(n)]))}</div>`;
const tog = (k, label, on) => `<button data-act="set" data-k="${k}" data-v="${on ? '0' : '1'}" aria-pressed="${on}">${on ? ic('check') : ''}${label}</button>`;
function setThemeColor() { const m = $('meta[name="theme-color"]'), M = modOf(V.lang); if (m) m.content = M ? M.color : V.lang === 'en' ? '#2f5b9a' : V.lang === 'hub' ? '#cc2235' : '#cc2235'; }

/* ---------- hlavní vykreslení ---------- */
function render() {
  const root = $('#root');
  if (!profilesList().length) { renderWelcome(root); return; }
  const p = CUR();
  if (!p || V.pick) { renderPicker(root); return; }
  if (!modOf(V.lang) && V.lang !== 'hub' && !p.langs.includes(V.lang)) V.lang = p.langs.includes(p.cur) ? p.cur : p.langs[0];
  document.body.dataset.lang = V.lang; document.body.classList.toggle('focus', focusOn(p)); if (typeof Tema !== 'undefined') Tema.apply(p); setThemeColor();
  root.innerHTML = shellHTML(p);
  renderTab();
}
function shellHTML(p) {
  const M = modOf(V.lang), hub = V.lang === 'hub', st = liveStreak(p), due = M || hub ? 0 : dueList(p.id, V.lang).length;
  const tabs = hub ? [['home', 'home', 'Domů'], ['hub', 'grid', 'Učení'], ...(Acct.can('ukoly') ? [['ukoly', 'task', 'Úkoly']] : []), ...(Skola.visible() && Acct.can('skola') ? [['skola', 'book', 'Škola']] : []), ...(Shop.joined && Acct.canShop() ? [['shop', 'cart', 'Nákup']] : []), ...(Acct.can('darky') && Sync.ready ? [['darky', 'gift', 'Dárky']] : []), ...(Acct.can('kalendar') ? [['kal', 'cal', 'Kalendář']] : []), ...(Acct.can('leky') ? [['leky', 'pill', 'Léky']] : []), ...(Acct.can('recepty') ? [['recepty', 'pot', 'Recepty']] : []), ...(typeof Fit !== 'undefined' && Acct.can('fitness') ? [['fitness', 'dumb', 'Fitness']] : []), ...(typeof Prace !== 'undefined' && Prace.can() ? [['prace', 'brief', 'Práce']] : []), ['family', 'people', 'Rodina'], ['me', 'user', 'Já']] : M ? M.tabs : [['route', 'rail', 'Trasa'], ['review', 'review', 'Opakovat'], ['read', 'book', 'Číst'], ['talk', 'chat', 'Mluvit'], ['family', 'people', 'Rodina'], ['me', 'user', 'Já']];
  const bdg = { review: due, ukoly: hub && V.tab !== 'ukoly' && Acct.can('ukoly') ? Uk.attention(p) : 0, shop: hub && Shop.joined && V.tab !== 'shop' ? Shop.badge() : 0, skola: hub && V.tab !== 'skola' && Skola.visible() ? Skola.attention(p) : 0, leky: hub && V.tab !== 'leky' && Acct.can('leky') ? Lek.homeInfo(p).n : 0 };
  return `<div class="shell">
  <header class="top">
    ${hub ? `<button class="hubbrand" data-act="home" aria-label="${APP_NAME} – Domů">${trainLogo()}<span class="disp">${APP_NAME}</span></button>` : `<button class="langbtn" data-act="hub" aria-label="Zpět na Učení (teď ${M ? M.name : LANGS[V.lang].name})"><span class="gridic">${ic('back')}</span>${M ? M.badge() : flag(V.lang)}<span>${M ? M.name : LANGS[V.lang].name}</span></button>`}
    <span class="grow"></span>
    ${navigator.onLine === false ? `<span class="chip" title="Bez internetu funguje vše kromě AI">${ic('cloud')} Offline</span>` : ''}
    <span class="stat fl${st ? '' : ' off'}" title="Série dní v řadě" aria-label="Série ${st} dní">${ic('flame')}${st}</span>
    ${p.freezes ? `<span class="stat sh" title="Ochrana série – podrží sérii, když jeden den vynecháte" aria-label="Ochrany série: ${p.freezes}">${ic('shield')}${p.freezes}</span>` : ''}
    <button class="icon-btn tsearch" data-act="hledat" aria-label="Hledat v aplikaci" title="Hledat (/)">${ic('search')}</button>
    <button class="avbtn" data-act="tab" data-tab="me" aria-label="Můj profil: ${esc(p.name)}">${avatar(p)}</button>
    ${hub && typeof Tema !== 'undefined' ? Tema.decoHTML(p) : ''}
  </header>
  <nav class="nav" aria-label="Hlavní menu">
    <div class="navtop" data-act="home" role="link" title="Domů" style="cursor:pointer">${trainLogo()}<span class="disp" style="font-size:24px">${hub || M ? APP_NAME : 'Jazykový expres'}</span></div>
    ${tabs.map(([k, i, l]) => `<button data-act="tab" data-tab="${k}"${k === 'me' || k === 'darky' || k === 'kal' || k === 'leky' || k === 'recepty' || k === 'fitness' || k === 'prace' ? ' class="only-wide"' : ''}${(M && M.pod && M.pod[V.tab] || V.tab) === k ? ' aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${bdg[k] ? `<span class="badge">${bdg[k] > 99 ? '99+' : bdg[k]}</span>` : ''}</button>`).join('')}
  </nav>
  <main class="wrap" id="main"></main>
  </div>`;
}
function renderTab() {
  const p = CUR(), main = $('#main'); if (!p || !main) return;
  const M = modOf(V.lang), hub = V.lang === 'hub';
  const views = hub ? Object.assign({ home: vHome, hub: vHub, family: vFamily, me: vMe }, Acct.can('ukoly') ? { ukoly: Uk.view } : {}, Acct.can('darky') && Sync.ready ? { darky: Dk.view } : {}, Acct.can('kalendar') ? { kal: Kal.view } : {}, Acct.can('leky') ? { leky: Lek.view } : {}, Acct.can('recepty') ? { recepty: Rec.view } : {}, typeof Fit !== 'undefined' && Acct.can('fitness') ? { fitness: Fit.view } : {}, typeof Prace !== 'undefined' && Prace.can() ? { prace: Prace.view } : {}, { souhrn: Souhrn.view }, Acct.isAdmin() ? { prehled: Souhrn.adminView } : {}, (Shop.joined || Sync.ready) && Acct.canShop() ? { shop: Shop.view } : {}, (Skola.visible() || p.age === 'adult') && Acct.can('skola') ? { skola: Skola.view } : {}) : M ? Object.assign({ family: vFamily, me: vMe }, M.views) : { route: vRoute, review: vReview, read: vRead, talk: vTalk, family: vFamily, me: vMe };
  if (!views[V.tab]) V.tab = hub ? 'home' : M ? M.home : 'route';
  const svT = M && M.pod && M.pod[V.tab] || V.tab; $$('.nav [data-tab]').forEach(b => { if (b.dataset.tab === svT) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  main.innerHTML = views[V.tab](p);
  if (V.tab === 'route' && V.scrollCur) { V.scrollCur = false; requestAnimationFrame(() => { const n = $('.node.cur'); if (n && n.getBoundingClientRect().top > innerHeight * 1.6) n.scrollIntoView({ block: 'center' }); }); }
  if (V.tab === 'review') bindWordSearch(p);
  Shop.mounted();
  navNote();
}
/* ---------- tlačítko Zpět (Android, gesto, prohlížeč): o krok zpátky v aplikaci, ne zavření ---------- */
const NAV = [];
let navCur = '', navBack = false;
/* zapamatovat si obrazovku, ze které člověk odešel (záložka, předmět) */
function navNote() {
  const k = CURPID ? CURPID + '|' + V.lang + '|' + V.tab : '';
  if (k === navCur) return;
  if (navCur && !navBack && navCur.split('|')[0] === CURPID) { const i = NAV.indexOf(navCur); if (i >= 0) NAV.splice(i, 1); NAV.push(navCur); if (NAV.length > 30) NAV.shift(); }
  if (navCur.split('|')[0] !== CURPID) NAV.length = 0;
  navBack = false; navCur = k;
}
const Back = (() => {
  let armed = false, exitT = 0;
  function arm() { if (armed) return; try { history.pushState({ jxBack: 1 }, ''); armed = true; } catch (e) { /* nic */ } }
  /* jeden krok zpět: dialog → lekce nebo cvičení → předchozí obrazovka → rozcestník */
  function step() {
    if (typeof Duo !== 'undefined' && Duo.on()) { Duo.back(); return true; }
    if ($('#dlg').firstChild) { closeDlg(); return true; }
    if ($('#layer').firstChild) { const b = $('#layer .lx-top .icon-btn'); if (b) b.click(); else { closeOverlay(); render(); } return true; }
    if (V.pick && CUR()) { V.pick = false; render(); window.scrollTo(0, 0); return true; }
    if (!CUR()) return false;
    if (V.lang === 'hub' && V.tab === 'prace' && (V.prF || V.prFb || V.prShip)) { V.prF = ''; V.prM = ''; V.prFb = false; V.prShip = false; renderTab(); window.scrollTo(0, 0); return true; }
    if (V.lang === 'hub' && V.tab === 'recepty' && V.rcId) { V.rcId = ''; try { speechSynthesis.cancel(); } catch (e) { /* nic */ } renderTab(); window.scrollTo(0, 0); return true; }
    if (V.lang === 'dp' && V.tab === 'kuhome' && V.kuS) { V.kuS = ''; renderTab(); window.scrollTo(0, 0); return true; }
    /* v předmětu nejdřív na jeho hlavní stránku, odtud tam, odkud člověk do předmětu přišel */
    const M = modOf(V.lang), home = M ? M.home : 'route';
    if (V.lang !== 'hub' && V.tab !== home) { navBack = true; V.tab = home; renderTab(); window.scrollTo(0, 0); return true; }
    while (NAV.length) {
      const k = NAV.pop(), [pid, l, t] = k.split('|');
      if (pid !== CURPID || k === navCur || (V.lang !== 'hub' && l === V.lang)) continue;
      navBack = true; V.lang = l; V.tab = t; render(); window.scrollTo(0, 0); return true;
    }
    if (V.lang !== 'hub' || V.tab !== 'home') { navBack = true; V.tab = V.lang !== 'hub' ? 'hub' : 'home'; V.lang = 'hub'; render(); window.scrollTo(0, 0); return true; }
    return false;
  }
  addEventListener('popstate', () => {
    armed = false; clearTimeout(exitT);
    if (step()) { arm(); return; }
    /* na Domů: další stisknutí do pár vteřin aplikaci opravdu zavře */
    toast('Aplikaci zavřete dalším stisknutím Zpět.');
    exitT = setTimeout(arm, 2500);
  });
  return { arm, step };
})();
function afterSession() {
  if (typeof Remind !== 'undefined') Remind.seen();
  if (PWA.pendingReload) { PWA.pendingReload(); return; }
  V.scrollCur = V.tab === 'route'; render(); Drive.auto();
  /* týdenní záloha: jednou za týden po lekci sama nabídne uložení */
  if (Backup.due() && !(Drive.ready && Drive.linked) && lsGet('jx1:bkask') !== String(dayNum())) { lsSet('jx1:bkask', String(dayNum())); setTimeout(() => { if (!$('#dlg').firstChild && !$('#layer').firstChild) dlgBackup(true); }, 450); }
}

/* ---------- uvítání a výběr profilu ---------- */
function linesSVG() {
  const de = [[70, 250, 'Drážďany', 92, 268, 'start'], [140, 180, 'Berlín', 140, 160, 'middle'], [290, 180, 'Mnichov', 290, 214, 'middle'], [370, 100, 'Vídeň', 370, 80, 'middle'], [462, 100, 'Curych', 462, 80, 'middle']];
  const en = [[160, 330, 'Londýn', 160, 366, 'middle'], [244, 330, 'Edinburgh', 244, 366, 'middle'], [312, 262, 'New York', 312, 242, 'middle'], [450, 262, 'Sydney', 450, 242, 'middle']];
  const st = a => a.map(([x, y, t, lx, ly, an]) => `<circle class="st" cx="${x}" cy="${y}" r="10"/><text x="${lx}" y="${ly}" text-anchor="${an}">${t}</text>`).join('');
  return `<figure style="margin:0"><svg class="lines" viewBox="0 0 520 400" role="img" aria-label="Mapa tras z Prahy: červená linka do německy mluvících měst, modrá do anglicky mluvících">
  <path d="M70 330V250l70-70h150l80-80h92" fill="none" stroke="#cc2235" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M70 330h174l68-68h138" fill="none" stroke="#2f5b9a" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  ${st(de)}${st(en)}
  <circle cx="70" cy="330" r="17" fill="var(--bg)" stroke="var(--ink)" stroke-width="6"/><text x="70" y="378" text-anchor="middle" class="big">Praha</text>
  <svg x="184" y="122" width="62" height="62" viewBox="0 0 120 120">${mascotInner('happy')}</svg>
  </svg><figcaption class="row wrap small" style="justify-content:center;gap:18px;margin-top:6px"><span class="row" style="gap:6px">${flag('de')} Němčina: 12 stanic</span><span class="row" style="gap:6px">${flag('en')} Angličtina: 12 stanic</span></figcaption></figure>`;
}
function renderWelcome(root) {
  document.body.dataset.lang = 'de';
  root.innerHTML = `<div class="welcome">
  <div class="brand">${trainLogo()}<span>${APP_NAME}</span></div>
  <h1>Němčina a angličtina pro celou rodinu</h1>
  ${linesSVG()}
  <p class="lead">Krátké lekce jako ve hře, chytré opakování přesně ve chvíli, kdy začínáte zapomínat, poslech, mluvení, příběhy a rozhovory. Zdarma, bez reklam a i bez internetu.</p>
  <div class="acts0">${Shop.joined ? '<p class="note-box" style="margin-bottom:12px">Nákupní seznam je připojený. Vytvořte si profil (stačí jméno) – ostatní pak uvidí, kdo co přidal, a seznam se rovnou otevře.</p>' : ''}<div class="row wrap"><button class="btn" data-act="newProfile">${ic('plus')} Vytvořit první profil</button><button class="btn ghost" data-act="restore">Obnovit ze zálohy</button>${Sync.ready ? '<button class="btn ghost" data-act="acctLogin">Přihlásit se</button>' : ''}</div>
  ${!STORAGE_OK ? '<p class="note-box" style="margin-top:16px">Tento prohlížeč teď nedovoluje ukládat data (např. anonymní režim). Postup by se neuložil.</p>' : ''}</div>
  <div class="facts">
    <div>${ic('rail')}<span>12 stanic v každém jazyce – od pozdravů po cestování (úroveň A1–A2)</span></div>
    <div>${ic('review')}<span>Opakování podle algoritmu FSRS: slovíčko se vrátí, právě když se vytrácí z paměti</span></div>
    <div>${ic('speaker')}<span>Výslovnost hlasem zařízení, diktáty, mluvení, příběhy a hotové rozhovory</span></div>
    <div>${ic('people')}<span>Profil pro každého, rodinný žebříček a společná týdenní výzva</span></div>
    <div>${ic('math')}<span>Navíc matematika a čeština pro 7. ročník: zlomky, rovnice, pravopis, pády a vzory – s vysvětlením každé chyby</span></div>
    <div>${ic('device')}<span>Funguje offline, data zůstávají ve vašem zařízení, týdenní záloha na Disk Google</span></div>
  </div></div>`;
}
function renderPicker(root) {
  document.body.dataset.lang = 'de';
  const ps = profilesList();
  root.innerHTML = `<div class="welcome" style="display:block;max-width:900px"><div class="brand">${trainLogo()}<span>${APP_NAME}</span></div>${V.pickMsg ? `<p class="note-box" style="margin-top:14px">${esc(V.pickMsg)}</p>` : V.after === 'shop' ? '<p class="note-box" style="margin-top:14px">Vyberte, kdo jste – pak se otevře nákupní seznam.</p>' : ''}<div class="picker-head">${mascot('wink', 84, 'bob')}<h1>Kdo jste?</h1></div>
  <div class="pcards">${ps.map(p => `<button class="pcard" data-act="pick" data-id="${p.id}">${avatar(p, 'lg')}<b>${esc(p.name)}</b>${Acct.mayOpen(p.id) ? '' : `<span class="meta pclock">${ic('lock')} zamčeno</span>`}<span class="meta"><span style="color:#e8590c">${ic('flame')}${liveStreak(p)}</span><span>${todayXP(p)} z ${p.goal} XP</span></span><span class="meta">${p.langs.map(flag).join(' ')}</span></button>`).join('')}
  ${!Acct.mine() ? `<button class="pcard add" data-act="newProfile">${ic('plus')}<b>Přidat člena</b></button>` : ''}</div>${V.pick && CUR() ? `<div style="margin-top:18px"><button class="btn ghost" data-act="unpick">${ic('back')} Zpět</button></div>` : ''}</div>`;
}

/* ---------- Rozcestník předmětů (nový předmět = nová položka v SUBJECTS) ---------- */
const SUBJECTS = [
  { id: 'de', kind: 'lang', name: 'Němčina', sub: 'Jazyk · úroveň A1–A2', color: '#cc2235', dark: '#7d1420' },
  { id: 'en', kind: 'lang', name: 'Angličtina', sub: 'Jazyk · úroveň A1–A2', color: '#2f5b9a', dark: '#173560' },
  { id: 'ma', kind: 'math', name: 'Matematika', sub: '7. ročník · zlomky, celá a racionální čísla', color: '#6a4fb0', dark: '#3f2b80' },
  { id: 'cz', kind: 'cz', name: 'Čeština', sub: '7. ročník · pravopis, tvarosloví, skladba', color: '#2e7d5b', dark: '#1d4d38' },
  { id: 'dj', kind: 'quiz', name: 'Dějepis', sub: '7. ročník · středověk a raný novověk', color: '#9a5427', dark: '#6b3a18' },
  { id: 'pr', kind: 'quiz', name: 'Přírodopis', sub: '7. ročník · obratlovci a rostliny', color: '#5b7f1f', dark: '#34531a' },
  { id: 'mo', kind: 'motor', name: 'Motory', sub: 'Benzin, nafta, dvoutakt, elektro a převodovka ve 3D', color: '#3c5468', dark: '#22303c' },
  { id: 'ho', kind: 'hod', name: 'Hodinky', sub: 'Čtení ručiček a strojek ve 3D', color: '#14555c', dark: '#0c3338' },
  { id: 'dp', kind: 'dom', name: 'Domácí práce', sub: 'Prádlo a kuchyň krok za krokem', color: '#2a66a8', dark: '#1b4c80' },
  { id: 'vy', kind: 'vyz', name: 'Výživa', sub: 'Jídlo, pití a doplňky bez pověr', color: '#8a6a00', dark: '#5c4700' },
  { id: 'cd', kind: 'cd', name: 'Čeština pro dospělé', sub: 'Opakování všeho podstatného · pravopis, tvary, čárky', color: '#2a6f85', dark: '#1d4a5a' },
  { id: 'vo', kind: 'quiz', grp: 'adult', name: 'Být v obraze', sub: 'Pro dospělé · moderní témata a všeobecný přehled', color: '#93325f', dark: '#5f2140' }
];
function langStat(p, l) {
  const units = COURSE[l].units, g = S.progress[p.id + '_' + l] || { done: {} };
  let done = 0, st = 0, total = 0;
  units.forEach(u => { const d = u.lessons.filter((_, li) => g.done[u.key + 'l' + li]).length; total += u.lessons.length; done += d; if (d === u.lessons.length) st++; });
  return { done, total, st, sts: units.length };
}
function subjInfo(p, s) {
  if (s.kind === 'math') {
    const m = MATH.summary(p);
    return { on: !!m.started, pct: m.pct, line: m.started ? `Témata na 2 hvězdy: ${m.done} z ${m.total} · připravenost na test ${m.ready} %` : `${m.total} témat podle učebnice, test nanečisto, tahák`, next: m.test ? `Poslední test nanečisto: známka ${m.test}` : 'Příklady ze sešitu krok za krokem', go: m.started ? 'Pokračovat' : 'Začít' };
  }
  if (s.kind === 'quiz') {
    const M = MODS[s.id], c = M.summary(p), I = M.info || {};
    return { on: !!c.started, pct: c.pct, line: c.started ? `Témata na 2 hvězdy: ${c.done} z ${c.total}` : `${c.total} ${I.intro || 'témat'}`, next: c.now ? `${(M.txt && M.txt.now) || 'Teď ve škole: '}${c.now}` : c.test ? `Poslední test: známka ${c.test}` : (I.def || ''), go: c.started ? 'Pokračovat' : 'Začít' };
  }
  if (s.kind === 'motor') {
    const c = MOTORY.summary(p);
    return { on: !!c.started, pct: c.pct, line: c.started ? `Kapitoly: ${c.done} z ${c.total}` : 'Podívej se dovnitř motoru a zkus řadit', next: c.done ? `Hotovo ${c.done} z ${c.total} kapitol` : 'Benzin, nafta, dvoutakt, elektro, převodovka', go: c.started ? 'Pokračovat' : 'Začít' };
  }
  if (s.kind === 'hod') {
    const c = HODINKY.summary(p);
    return { on: !!c.started, pct: c.pct, line: c.started ? `Lekce: ${c.done} z ${c.total}` : 'Čti ručičky a podívej se dovnitř strojku', next: `Hotovo ${c.done} z ${c.total} lekcí`, go: c.started ? 'Pokračovat' : 'Začít' };
  }
  if (s.kind === 'dom') {
    const c = DOMACI.summary(p);
    return { on: !!c.started, pct: c.pct, line: 'Prádlo, trouba, myčka, deska a robot', next: `Umíš ${c.done} z ${c.total} věcí`, go: c.started ? 'Pokračovat' : 'Začít' };
  }
  if (s.kind === 'vyz') {
    const c = VYZIVA.summary(p);
    return { on: !!c.started, pct: c.pct, line: c.started ? `Témata: ${c.done} z ${c.total}` : p.age === 'adult' ? 'Co jíst, co pít a které doplňky mají smysl' : 'Co jíst, co pít a co je jen pověra', next: `Přečteno ${c.done} z ${c.total} témat`, go: c.started ? 'Pokračovat' : 'Začít' };
  }
  if (s.kind === 'cd') {
    const c = CESTINA_D.summary(p);
    return { on: !!c.started, pct: c.pct, line: c.started ? `Témata na 2 hvězdy: ${c.done} z ${c.total}` : `${c.total} témat: vyjmenovaná slova, čárky, jsi/si, velká písmena…`, next: c.now ? `Teď opakuji: ${c.now}` : c.test ? `Poslední test: známka ${c.test}` : 'Pravopis, správné tvary, čárky a mluvnice', go: c.started ? 'Pokračovat' : 'Začít' };
  }
  if (s.kind === 'cz') {
    const c = CESTINA.summary(p);
    return { on: !!c.started, pct: c.pct, line: c.started ? `Témata na 2 hvězdy: ${c.done} z ${c.total}` : `${c.total} témat podle učebnice Český jazyk 7`, next: c.now ? `Teď ve škole: ${c.now}` : c.test ? `Poslední test: známka ${c.test}` : 'Mě/mně, vzory, pády, velká písmena…', go: c.started ? 'Pokračovat' : 'Začít' };
  }
  const has = p.langs.includes(s.id), st = langStat(p, s.id);
  if (!has) return { on: false, pct: 0, line: '12 stanic od pozdravů po cestování', next: 'Přidá se k tvému profilu, ostatní postup zůstane.', go: 'Začít' };
  const nx = nextLesson(p, s.id), due = dueList(p.id, s.id).length;
  return { on: st.done > 0, due, pct: Math.round(100 * st.done / st.total), line: `${st.st} z ${st.sts} stanic · ${st.done} z ${st.total} lekcí`, next: nx ? `Další zastávka: ${nx.unit.station}, lekce ${nx.li + 1}` : 'Trasa je projetá – opakuj a čti', badge: due ? `${due} slovíček k opakování` : '', go: st.done ? 'Pokračovat' : 'Začít' };
}
/* ---------- Domů: rozcestník celé aplikace – Učení, Škola, Nákup a Rodina každé zvlášť ---------- */
const DAYN = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'];
const MONG = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
function areaTile(o) {
  return `<button class="atile" id="home-${o.id}" style="--ac:${o.col}" ${o.subj ? `data-act="subj" data-id="${o.subj}"` : `data-act="tab" data-tab="${o.tab}"`}><span class="atico" aria-hidden="true">${ic(o.ic || 'grid')}</span>${o.n ? `<span class="abadge" aria-label="${o.n} nové">${o.n > 99 ? '99+' : o.n}</span>` : ''}<b>${esc(o.name)}</b>${o.sub ? `<span class="asub">${esc(o.sub)}</span>` : ''}${(o.lines || []).filter(x => x && x.t).slice(0, 2).map(x => `<span class="aln${x.hot ? ' hot' : ''}">${esc(x.t)}</span>`).join('')}</button>`;
}
/* jedna dlaždice (také pro obnovení na místě, když se změní nákup nebo čas) */
function homeTileHTML(id) {
  const p = CUR(); if (!p) return '';
  if (id === 'learn') {
    const tx = todayXP(p), goal = p.goal || 20, st = liveStreak(p), due = p.langs.reduce((a, l) => a + dueList(p.id, l).length, 0);
    return areaTile({ id, tab: 'hub', ic: 'grid', name: 'Učení', col: '#cc2235', lines: [{ t: tx >= goal ? `Dnes ${tx} XP – cíl splněný ✓` : `Dnes ${tx} z ${goal} XP` }, due ? { t: `${due} ${plural(due, 'slovíčko', 'slovíčka', 'slovíček')} k opakování`, hot: true } : { t: st ? `Série ${st} ${plural(st, 'den', 'dny', 'dní')} v řadě` : 'Jazyky a školní předměty' }] });
  }
  if (id === 'ukoly') { if (!Acct.can('ukoly')) return ''; const x = Uk.homeInfo(p); return areaTile({ id, tab: 'ukoly', ic: 'task', name: 'Úkoly', col: '#0b7285', lines: x.lines, n: x.n }); }
  if (id === 'skola') { if (!Acct.can('skola')) return ''; if (!Skola.visible()) return p.age === 'adult' ? areaTile({ id, tab: 'skola', ic: 'book', name: 'Škola', col: '#6a4fb0', lines: [{ t: 'Přidejte dítě: rozvrh, úkoly do školy a známky z Bakalářů' }] }) : ''; const x = Skola.homeInfo(p); return areaTile({ id, tab: 'skola', ic: 'book', name: 'Škola', sub: x.sub, col: '#6a4fb0', lines: x.lines, n: x.n }); }
  if (id === 'shop') { if (!Acct.canShop()) return ''; const x = Shop.homeInfo(); if (!x && !Sync.ready) return ''; return areaTile({ id, tab: 'shop', ic: 'cart', name: 'Nákup', col: '#1d7f47', lines: x ? x.lines : [{ t: 'Založte společný nákupní seznam' }], n: x ? x.n : 0 }); }
  if (id === 'darky') { if (!Acct.can('darky') || !Sync.ready) return ''; const x = Dk.homeInfo(); return areaTile({ id, tab: 'darky', ic: 'gift', name: 'Dárky', col: '#b5179e', lines: x ? x.lines : [{ t: 'Soukromé tipy na dárky – po přihlášení' }] }); }
  if (id === 'kal') { if (!Acct.can('kalendar')) return ''; const x = Kal.homeInfo(); return areaTile({ id, tab: 'kal', ic: 'cal', name: 'Kalendář', col: '#cc2235', lines: x.lines.length ? x.lines : [{ t: 'Narozeniny, svátky, prázdniny a rodinné události' }] }); }
  if (id === 'leky') { if (!Acct.can('leky')) return ''; const x = Lek.homeInfo(p); return areaTile({ id, tab: 'leky', ic: 'pill', name: 'Léky', col: '#2a6fdb', lines: x.lines, n: x.n }); }
  if (id === 'recepty') { if (!Acct.can('recepty')) return ''; const x = Rec.homeInfo(); return areaTile({ id, tab: 'recepty', ic: 'pot', name: 'Recepty', col: '#a8601e', lines: x.lines }); }
  if (id === 'fitness') { if (typeof Fit === 'undefined' || !Acct.can('fitness')) return ''; const x = Fit.homeInfo(p); return areaTile({ id, tab: 'fitness', ic: 'dumb', name: 'Fitness', col: Fit.COL, lines: x.lines, n: x.n }); }
  if (id === 'domaci') { const h = DOMACI.hromady(), n = h.reduce((a, x) => a + x.n, 0); return areaTile({ id, subj: 'dp', ic: 'shirt', name: 'Domácí práce', col: '#2a66a8', lines: [{ t: n ? `Roztříděno ${n} ${plural(n, 'kus', 'kusy', 'kusů')}` : 'Prádlo, trouba, myčka, deska a robot' }, { t: n ? h.map(x => DomData.KOSE[x.k].n).join(', ') : '' }] }); }
  if (id === 'vyziva') { const c = VYZIVA.summary(p); return areaTile({ id, subj: 'vy', ic: 'plate', name: 'Výživa', col: '#8a6a00', lines: [{ t: p.age === 'adult' ? 'Jídlo a doplňky bez pověr' : 'Co jíst, co pít a proč' }, { t: c.started ? `Přečteno ${c.done} z ${c.total} témat` : '' }] }); }
  if (id === 'prace') { if (typeof Prace === 'undefined' || !Prace.can()) return ''; const x = Prace.homeInfo(); return areaTile({ id, tab: 'prace', ic: 'brief', name: 'Práce', col: '#3b5b92', lines: x.lines, n: x.n }); }
  if (id === 'family') {
    const n = profilesList().length, goal = S.family.goal || 600;
    return areaTile({ id, tab: 'family', ic: 'people', name: 'Rodina', col: '#d9480f', lines: [{ t: `${n} ${plural(n, 'člen', 'členové', 'členů')}` }, { t: `Výzva týdne: ${familyWeek()} z ${goal} XP` }] });
  }
  return '';
}
/* nastavení na začátek: vždy jen jedna věc, ať Domů zůstane čisté */
function setupNotice(p) {
  if (!PWA.standalone && !PWA.embedded && lsGet('jx1:noinst') !== '1') return `<div class="notice">${ic('device')}<div class="grow"><b>Přidejte si aplikaci na plochu</b><p class="small mut">Pak funguje i bez internetu jako běžná aplikace.</p></div><button class="btn sm" data-act="install">Přidat</button><button class="icon-btn" data-act="noinst" aria-label="Skrýt">${ic('x')}</button></div>`;
  if (Backup.due() && !(Drive.ready && Drive.linked)) return `<div class="notice">${ic('cloud')}<div class="grow"><b>${S.family.lastBackup ? 'Záloha je starší než týden' : 'Data ještě nemají zálohu'}</b><p class="small mut">Uložte data celé rodiny na Disk Google nebo do souboru.</p></div><button class="btn sm" data-act="backup">Zálohovat</button></div>`;
  return '';
}
/* přehledy dětí (Max): rodiče a babička vidí všechny děti, dítě jen svoje. Bez dítěte radí dlaždice Škola „Přidejte dítě“. */
function kidsHTML(p) {
  if (typeof Skola === 'undefined' || !Acct.can('skola')) return '';
  const ks = profilesList().filter(x => x.age !== 'adult'), list = p.age === 'adult' ? ks : ks.filter(x => x.id === p.id);
  return list.map(k => Skola.homeKidHTML(p, k)).join('');
}
/* všechny aplikace z Učení rovnou na Domů: jazyky, předměty, poznávačka, focení úloh a aplikace pro dospělé */
function appsHTML(p) {
  const app = o => `<button class="app" style="--sc:${o.col}" ${o.attrs} aria-label="${esc(o.name)}${o.n ? `, ${o.n} k opakování` : ''}"><span class="aico">${o.ico}${o.n ? `<span class="adue" aria-hidden="true">${o.n > 99 ? '99+' : o.n}</span>` : ''}</span><span class="anm" aria-hidden="true">${esc(o.name)}</span></button>`;
  const subj = s => app({ col: s.color, attrs: `data-act="subj" data-id="${s.id}"`, ico: s.kind === 'lang' ? flag(s.id) : MODS[s.id].badge(), name: s.name, n: s.kind === 'lang' && p.langs.includes(s.id) ? dueList(p.id, s.id).length : 0 });
  const lang = SUBJECTS.filter(s => s.kind === 'lang').map(subj);
  const school = SUBJECTS.filter(s => ['math', 'cz', 'quiz', 'motor', 'hod'].includes(s.kind) && s.grp !== 'adult').map(subj);
  if (typeof Pz !== 'undefined') school.push(app({ col: '#5b7f1f', attrs: 'data-act="pzOpen" data-m="home"', ico: '<span class="aemo2" aria-hidden="true">🐦</span>', name: 'Poznávačka ptáků' }));
  if (typeof Foto !== 'undefined') school.push(app({ col: '#495057', attrs: 'data-act="foto" data-subj="auto"', ico: ic('device'), name: 'Vyfotit úlohu' }));
  const adult = SUBJECTS.filter(s => s.kind === 'cd' || s.grp === 'adult').map(subj);
  const zdr = SUBJECTS.filter(s => s.kind === 'vyz' || s.kind === 'dom').map(subj);
  const all = (p.age !== 'adult' ? [school, lang, zdr, adult] : [lang, adult, zdr, school]).flat();
  return `<section class="sec homeapps"><h2 class="hubh">Aplikace <span class="hubsub">jazyky, škola a pro dospělé</span></h2><div class="agrid">${all.join('')}</div></section>`;
}
/* Domů v režimu soustředění: jedna věc teď (velké tlačítko), pod ní nejvýš tři další, zbytek schovaný */
function focusNext(p) {
  const out = typeof Lek !== 'undefined' ? Lek.focusItems(p) : [];
  if (typeof Rz !== 'undefined' && Acct.can('ukoly')) out.push(...Rz.focusItems(p));
  if (typeof Uk !== 'undefined' && Acct.can('ukoly')) {
    const it = Uk._.itemsFor(p.id).filter(x => !Uk._.acked(x.t) || ['todo', 'back'].includes(Uk._.stat(Uk._.stOf(x.t, x.k)))).slice(0, 3);
    for (const x of it) out.push({ k: 'uk', t: x.t.title || 'Úkol', sub: Uk._.acked(x.t) ? 'Úkol na dnešek' : 'Nový úkol – potvrď ho', btn: 'Otevřít úkol', act: 'data-act="tab" data-tab="ukoly"', ico: 'task' });
  }
  const tx = todayXP(p), goal = p.goal || 20, M = modOf(p.cur), lang = p.langs.includes(p.cur) || M ? p.cur : p.langs[0];
  if (tx < goal) {
    const nm = M ? M.name : LANGS[lang] ? LANGS[lang].name : 'učení', due = LANGS[lang] ? dueList(p.id, lang).length : 0;
    out.splice(out.length ? 1 : 0, 0, { k: 'learn', t: `5 minut: ${nm}`, sub: due ? `${due} ${plural(due, 'slovíčko', 'slovíčka', 'slovíček')} k opakování` : `Dnes ${tx} z ${goal} XP`, btn: 'Začít', act: `data-act="focusGo" data-l="${esc(lang)}"`, ico: 'train' });
  }
  if (typeof Kal !== 'undefined' && Acct.can('kalendar')) for (const e of Kal.events({ days: 2 }).filter(e => !['st', 'fun'].includes(e.k)).slice(0, 2)) out.push({ k: 'kal', t: e.t, sub: Kal._.when(e).txt, btn: 'Kalendář', act: 'data-act="tab" data-tab="kal"', ico: 'cal' });
  return out;
}
function vHomeFocus(p) {
  const L = focusNext(p), a = L[0];
  let h = `<section class="homehead fhead"><div class="grow"><h1>${p.auto ? 'Vítejte!' : `Ahoj, ${esc(sklon(p.name, 5))}!`}</h1>${typeof Pocasi !== 'undefined' ? Pocasi.headHTML() : ''}</div></section>`;
  h += a ? `<section class="fnow"><p class="fnl">Teď</p><div class="row" style="gap:12px;align-items:flex-start">${ic(a.ico)}<div class="grow"><h2>${esc(a.t)}</h2><p class="mut">${esc(a.sub)}</p></div></div><button class="btn wide fbig" ${a.act}>${esc(a.btn)}</button></section>`
    : `<section class="fnow"><p class="fnl">Teď</p><h2>Na dnešek máš hotovo 🎉</h2><p class="mut">Nic nečeká. Klidně si odpočiň.</p></section>`;
  const rest = L.slice(1, 4);
  if (rest.length) h += `<section class="fthen"><p class="fnl">Potom</p>${rest.map(x => `<button class="frow" ${x.act}>${ic(x.ico)}<span class="grow"><b>${esc(x.t)}</b><span class="small mut">${esc(x.sub)}</span></span>${ic('next')}</button>`).join('')}</section>`;
  return h + `<button class="link fall" data-act="focusAll">Ukázat všechno</button>`;
}
function vHome(p) {
  if (focusOn(p) && !V.focusAll) return vHomeFocus(p);
  const d = new Date(), date = `${DAYN[d.getDay()]} ${d.getDate()}. ${MONG[d.getMonth()]}`;
  let h = `<section class="homehead">${mascot('happy', 60, 'bob')}<div class="grow"><h1>${p.auto ? 'Vítejte!' : `Ahoj, ${esc(sklon(p.name, 5))}!`}</h1><p class="mut">${date.charAt(0).toUpperCase() + date.slice(1)}</p>${!p.auto && typeof Pocasi !== 'undefined' ? Pocasi.headHTML() : ''}</div></section>`;
  if (p.auto) h += `<div class="notice hinote">${ic('user')}<div class="grow"><b>Jak se jmenujete?</b><div class="row" style="margin-top:8px;gap:8px"><input class="inp" id="hiName" maxlength="30" placeholder="Jméno" autocomplete="given-name" style="min-height:44px"><button class="btn sm" data-act="hiName">Uložit</button></div>${Sync.ready ? '<p class="small mut" style="margin-top:12px">Používáte aplikaci už na jiném zařízení? Přihlaste se – bude tu všechno jako tam.</p><button class="btn sm ghost" data-act="acctLogin" style="margin-top:8px">Přihlásit se</button>' : ''}</div></div>`;
  else h += Acct.noticeHTML(p);
  if (!p.auto && typeof Tema !== 'undefined') h += Tema.homeHTML(p);
  if (Acct.can('ukoly')) h += Uk.homeHTML(p);
  h += typeof Live !== 'undefined' && Acct.can('dohled') ? Live.hubHTML() : '';
  /* rodiče a babička: nahoře přehledy dětí; dítě má nahoře svoje oblasti a přehled pod nimi */
  const kids = p.auto ? '' : kidsHTML(p), adult = p.age === 'adult';
  if (!p.auto) h += Kal.homeHTML(p);
  if (adult) h += kids;
  h += `<div class="atiles">${['learn', 'ukoly', 'skola', 'shop', 'darky', 'kal', 'leky', 'recepty', 'fitness', 'vyziva', 'domaci', 'prace', 'family'].map(homeTileHTML).join('')}</div>`;
  if (!adult) h += kids;
  const sn = setupNotice(p);
  if (sn) h += `<div style="margin-top:18px">${sn}</div>`;
  h += appsHTML(p);
  return h;
}

/* ---------- Učení: rozcestník předmětů ---------- */
function vHub(p) {
  const tx = todayXP(p), goal = p.goal || 20, st = liveStreak(p), kid = p.age !== 'adult';
  let h = `<section class="today hubhero ulhero"><div class="today-body"><div class="today-top"><div class="row" style="gap:12px;align-items:center">${mascot(tx >= goal ? 'cheer' : 'happy', 56, 'bob')}<div><h2>Učení</h2><p>${tx >= goal ? 'Denní cíl máš splněný. Paráda!' : 'Co se dnes budeme učit?'}${st ? ` Série: ${st} ${plural(st, 'den', 'dny', 'dní')}.` : ''}</p></div></div>${ring(Math.min(1, tx / goal), tx, goal)}</div></div></section>`;
  h += typeof Remind !== 'undefined' ? Remind.hubHTML() : '';
  const row = s => {
    const x = subjInfo(p, s), txt = x.on ? x.next : x.line;
    return `<button class="urow" style="--sc:${s.color}" data-act="subj" data-id="${s.id}"><span class="ubadge">${s.kind === 'lang' ? flag(s.id) : MODS[s.id].badge()}</span><span class="grow"><b>${esc(s.name)}</b><span class="uln">${esc(txt || x.line)}</span>${x.on ? `<span class="mbar"><i style="width:${x.pct}%"></i></span>` : ''}</span>${x.due ? `<span class="udue" title="${esc(x.badge || '')}">${ic('review')}${x.due > 99 ? '99+' : x.due}</span>` : ''}<span class="ugo">${ic('next')}</span></button>`;
  };
  const foto = typeof Foto !== 'undefined' ? `<button class="urow" style="--sc:#495057" data-act="foto" data-subj="auto"><span class="ubadge">${ic('device')}</span><span class="grow"><b>Vyfotit úlohu</b><span class="uln">Příklad nebo cvičení ze sešitu – pozná učivo a pomůže</span></span><span class="ugo">${ic('next')}</span></button>` : '';
  const grp = (t, sub, list, extra) => `<h2 class="hubh">${t}${sub ? ` <span class="hubsub">${sub}</span>` : ''}</h2><div class="ulist">${list.map(row).join('')}${extra || ''}</div>`;
  const G = {
    lang: grp('Jazykový expres', 'němčina a angličtina', SUBJECTS.filter(s => s.kind === 'lang')),
    school: grp('Škola', '7. ročník', SUBJECTS.filter(s => ['math', 'cz', 'quiz'].includes(s.kind) && s.grp !== 'adult'), foto),
    tech: grp('Jak věci fungují', 'motory a hodinky ve 3D', SUBJECTS.filter(s => s.kind === 'motor' || s.kind === 'hod')),
    jidlo: grp('Jídlo a zdraví', 'krátce a bez pověr', SUBJECTS.filter(s => s.kind === 'vyz')),
    doma: grp('Doma', 'aby se nic nezničilo', SUBJECTS.filter(s => s.kind === 'dom')),
    adult: grp('Pro dospělé', 'čeština a přehled', SUBJECTS.filter(s => s.kind === 'cd' || s.grp === 'adult'))
  };
  h += (kid ? ['tech', 'school', 'lang', 'jidlo', 'doma', 'adult'] : ['lang', 'adult', 'jidlo', 'doma', 'tech', 'school']).map(k => G[k]).join('');
  return h;
}
function subjChips(x) {
  const out = [];
  for (const l of ['de', 'en']) if (x.langs.includes(l)) { const st = langStat(x, l); out.push(`<span class="schip">${flag(l)}${st.st}/${st.sts} stanic</span>`); }
  const m = MATH.summary(x);
  if (m.started) out.push(`<span class="schip">${MATH.badge()}${m.done}/${m.total} témat${m.test ? ` · test ${m.test}` : ''}</span>`);
  for (const id of QMODS) { const M = MODS[id], c = M.summary(x); if (c.started) out.push(`<span class="schip">${M.badge()}${c.done}/${c.total} ${id === 'mo' ? 'kapitol' : id === 'ho' ? 'lekcí' : 'témat'}${c.test ? ` · test ${c.test}` : ''}</span>`); }
  return out.join('');
}
function boardHTML(p, mode, limit) {
  const ws = weekStart();
  const rows = profilesList().map(x => ({ id: x.id, n: x.name, c: x.color, w: weekXP(x.days, ws), t: x.xp || 0, d: todayXP(x), s: liveStreak(x), chips: subjChips(x) }));
  for (const r of Object.values(S.remote)) if (Date.now() - r.at < 21 * 864e5 && !S.profiles[r.id]) rows.push({ id: r.id, n: r.n, c: r.c, w: weekXP(r.d, ws), t: 0, d: 0, s: r.s, chips: (r.l || []).map(flag).join(''), at: r.at });
  const val = r => (mode === 't' ? r.t : r.w);
  rows.sort((a, b) => val(b) - val(a));
  const max = Math.max(1, ...rows.map(val));
  return `<div class="board2">${rows.slice(0, limit || 99).map((r, i) => `<div class="lrow${r.id === p.id ? ' me' : ''}"><span class="pos${i < 3 && val(r) ? ' p' + (i + 1) : ''}">${i + 1}</span>${avatar({ name: r.n, color: r.c })}<div class="grow"><div class="row" style="gap:8px;flex-wrap:wrap"><b>${esc(r.n)}</b>${r.s ? `<span class="fl">${ic('flame')}${r.s}</span>` : ''}${r.d ? `<span class="small mut">dnes ${r.d} XP</span>` : ''}${r.at ? `<span class="small mut">${esc(ago(r.at))}</span>` : ''}</div><div class="mbar"><i style="width:${Math.round(100 * val(r) / max)}%"></i></div><div class="chips">${r.chips}</div></div><div class="bxp"><b>${val(r)}</b><span>${mode === 't' ? 'XP celkem' : 'XP za týden'}</span></div></div>`).join('')}</div>`;
}
/* automatický profil „Já“, který se nepoužil, do rodiny nepatří */
function dropAuto(keepCur) {
  for (const x of profilesList()) if (x.auto && !(x.xp > 0) && !(keepCur && x.id === CURPID)) { delete S.profiles[x.id]; for (const k of Object.keys(S.progress)) if (S.progress[k].pid === x.id) delete S.progress[k]; if (CURPID === x.id) setCur(null); }
  flushLocal();
}
function dlgSyncJoin(pre) {
  openDlg(`<h2>Připojit se k rodině</h2><p>Vložte odkaz nebo kód z jiného zařízení, kde už je rodina propojená.</p><input class="inp" id="sjC" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="např. 7K3M-Q9XD-2HTP-W4NA-8RBE" value="${esc(pre || '')}" style="margin-top:12px"><p class="small mut" style="margin-top:8px">Nejlépe na zařízení, kde ještě nejsou žádné profily. Pokud tu už nějaké jsou, spojí se s rodinnými.</p><div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="sjGo">Připojit</button></div>`, d => {
    const go = async () => {
      const raw = $('#sjC', d).value, m = raw.match(/rodina=([0-9A-Za-z-]+)/), b = $('#sjGo', d);
      b.disabled = true; b.textContent = 'Připojuji…';
      try { await Sync.join(m ? m[1] : raw, () => dropAuto()); closeDlg(); toast('Připojeno – profily rodiny jsou tady.'); afterJoin(); }
      catch (e) { toast(e.message || 'Připojení se nepovedlo.'); b.disabled = false; b.textContent = 'Připojit'; }
    };
    $('#sjGo', d).onclick = go; $('#sjC', d).addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  }, 'Připojit se k rodině');
}
function afterJoin() { if (typeof Live !== 'undefined') Live.start(); const ps = profilesList(); if (!CUR()) { if (ps.length === 1) setCur(ps[0].id); } V.lang = 'hub'; V.tab = CUR() && V.after ? V.after : 'home'; if (CUR()) V.after = ''; render(); window.scrollTo(0, 0); }

/* ---------- Trasa ---------- */
function nextLesson(p, lang) {
  const g = prog(p.id, lang);
  for (const u of COURSE[lang].units) for (let li = 0; li < u.lessons.length; li++) if (!g.done[u.key + 'l' + li]) return { ui: u.idx, li, unit: u };
  return null;
}
function vRoute(p) {
  const lang = V.lang, g = prog(p.id, lang), units = COURSE[lang].units, nx = nextLesson(p, lang);
  const due = dueList(p.id, lang).length, tx = todayXP(p), goal = p.goal || 20, started = Object.keys(g.done).length > 0;
  const artI = nx ? nx.ui : units.length - 1;
  let h = `<section class="today" aria-label="Dnes"><div class="today-art">${scene(lang, artI, { train: tx >= goal ? 'cheer' : 'happy', label: 'Další zastávka: ' + units[artI].station })}<span class="sign">${esc(nx ? units[artI].station : 'Cíl trasy')}</span></div><div class="today-body"><div class="today-top"><div>
  <h2>${tx >= goal ? 'Denní cíl splněný!' : started ? `Ahoj, ${esc(sklon(p.name, 5))}!` : `Vítej na palubě, ${esc(sklon(p.name, 5))}!`}</h2>
  <p>${tx >= goal ? 'Paráda. Opakováním si to ještě upevníš.' : nx ? `Další zastávka: ${esc(nx.unit.station)}, lekce ${nx.li + 1}. Do denního cíle chybí ${goal - tx} XP.` : `Do denního cíle chybí ${goal - tx} XP.`}</p></div>${ring(Math.min(1, tx / goal), tx, goal)}</div>
  <div class="acts">${nx ? `<button class="btn" data-act="go" data-u="${nx.ui}" data-l="${nx.li}">${ic('train')} ${started ? 'Pokračovat' : 'Začít první lekci'}</button>` : ''}${due ? `<button class="btn tr" data-act="rev" data-mode="due">${ic('review')} Opakovat (${due})</button>` : ''}</div></div></section>`;
  h += `<div class="row wrap" style="margin-top:14px">${nx ? `<button class="pill" data-act="duo">${ic('skip')} Úroveň z Duolinga</button>` : ''}<button class="pill" data-act="hand">${ic('book')} Příručka gramatiky</button><button class="pill" data-act="custom">${ic('plus')} Vlastní slovíčka</button>${typeof Foto !== 'undefined' ? Foto.btn(lang, 'Slovíčka z fotky') : ''}</div>`;
  h += `<ol class="route" aria-label="Trasa – ${LANGS[lang].name}">`;
  units.forEach((u, ui) => {
    const dc = u.lessons.filter((_, li) => g.done[u.key + 'l' + li]).length, full = dc === u.lessons.length, locked = nx ? ui > nx.ui : false;
    h += `<li class="rt station${locked ? '' : ' past'}${ui === 0 ? ' first' : ''}"><div class="node stn${full ? ' done' : ''}" aria-hidden="true">${u.n}</div><div class="lbl">${postcard(lang, ui, u.station)}<b>${esc(u.title)}</b><span class="mut">${dc} z ${u.lessons.length} lekcí${full ? ' · hotovo' : ''}</span><div class="unit-acts"><button class="pill" data-act="guide" data-u="${ui}">${ic('book')} Průvodce</button>${locked ? `<button class="pill" data-act="testout" data-u="${ui}">${ic('skip')} Přeskočit sem</button>` : ''}</div></div></li>`;
    u.lessons.forEach((les, li) => {
      const st = g.done[u.key + 'l' + li], cur = !!nx && nx.ui === ui && nx.li === li, open = !!st || cur;
      h += `<li class="rt${st ? ' past' : ''}">` + (open
        ? `<button class="node ${cur ? 'cur' : 'done'}" data-act="go" data-u="${ui}" data-l="${li}" aria-label="Lekce ${li + 1}${st ? ', hotová' : ''}">${cur ? mascot('happy', 52) : ic('check')}</button><button class="lbl" data-act="go" data-u="${ui}" data-l="${li}"><b>Lekce ${li + 1} ${st ? starsHTML(st) : ''}</b><span class="mut">${esc(preview(les))}</span>${cur ? `<span class="go">${started ? 'Pokračovat' : 'Začít'} ${ic('next')}</span>` : ''}</button>`
        : `<span class="node" aria-hidden="true">${ic('lock')}</span><div class="lbl"><b class="mut">Lekce ${li + 1}</b><span class="mut">${esc(preview(les))}</span></div>`) + '</li>';
    });
    const story = COURSE[lang].stories.find(s => s.after === u.n), dl = COURSE[lang].dialogs.find(d => d.after === u.n);
    if (story || dl) h += `<li class="rt${full ? ' past' : ''}"><span class="node${full ? ' done' : ''}" aria-hidden="true">${ic(full ? 'star' : 'lock')}</span><div class="lbl"><div class="unit-acts">${story ? `<button class="pill" data-act="story" data-id="${story.id}"${full ? '' : ' disabled'}>${ic('book')} Příběh: ${esc(story.title)}</button>` : ''}${dl ? `<button class="pill" data-act="dialog" data-id="${dl.id}"${full ? '' : ' disabled'}>${ic('chat')} Rozhovor: ${esc(dl.title)}</button>` : ''}</div>${full ? '' : '<span class="mut small">Odemkne se po dokončení stanice.</span>'}</div></li>`;
  });
  h += `<li class="rt last${nx ? '' : ' past'}"><span class="node${nx ? '' : ' done'}" aria-hidden="true">${ic('star')}</span><div class="lbl"><b>Cíl trasy</b><span class="mut">${nx ? 'Až sem dojedete, zvládnete běžné situace na úrovni A2.' : 'Trasa je projetá! Opakujte, čtěte a přidávejte vlastní lekce.'}</span></div></li></ol>`;
  return h + customHTML(p, lang, g);
}
function customHTML(p, lang, g) {
  const cu = customUnits(lang, p.id);
  let h = `<div class="custom-head"><div><h2>Vlastní lekce</h2><p class="mut small">Slovíčka ze školy, z práce nebo na dovolenou – pro celou rodinu nebo jen pro někoho.</p></div><button class="btn sm soft" data-act="custom">${ic('plus')} Přidat</button></div>`;
  if (!cu.length) return h + `<div class="empty">${mascot('sleep', 76)}<p>Zatím tu nic není. Přidejte třeba slovíčka na písemku.</p></div>`;
  h += '<ol class="route">';
  cu.forEach((u, i) => {
    const dc = u.lessons.filter((_, li) => g.done[u.key + 'l' + li]).length;
    h += `<li class="rt station past${i === 0 ? ' first' : ''}"><div class="node stn${dc && dc === u.lessons.length ? ' done' : ''}" aria-hidden="true">${ic('star')}</div><div class="lbl">${postcard(lang, i, u.title, { custom: true })}<span class="mut">${u.lessons.flat().length} položek · ${dc} z ${u.lessons.length} lekcí${u.for !== 'all' ? ' · jen pro ' + esc(sklon((S.profiles[u.for] || {}).name || '?', 4)) : ''}</span><div class="unit-acts"><button class="pill" data-act="custom" data-id="${u.id}">${ic('edit')} Upravit</button></div></div></li>`;
    u.lessons.forEach((les, li) => {
      const st = g.done[u.key + 'l' + li];
      h += `<li class="rt past"><button class="node ${st ? 'done' : 'open'}" data-act="go" data-c="${u.id}" data-l="${li}" aria-label="Lekce ${li + 1}">${st ? ic('check') : li + 1}</button><button class="lbl" data-act="go" data-c="${u.id}" data-l="${li}"><b>Lekce ${li + 1} ${st ? starsHTML(st) : ''}</b><span class="mut">${esc(preview(les))}</span></button></li>`;
    });
  });
  return h + '</ol>';
}

/* ---------- Opakování a slovníček ---------- */
function vReview(p) {
  const lang = V.lang, g = prog(p.id, lang), due = dueList(p.id, lang), cards = Object.values(g.cards), t = dayNum();
  const learn = cards.filter(c => c[0] < 7).length, know = cards.filter(c => c[0] >= 7 && c[0] < 21).length, mat = cards.filter(c => c[0] >= 21).length;
  const fc = [0, 1, 2, 3, 4, 5, 6].map(i => cards.filter(c => i === 0 ? c[2] <= t : c[2] === t + i).length), mx = Math.max(1, ...fc);
  const dn = ['Dnes', 'Zítra'].concat([2, 3, 4, 5, 6].map(i => dayDate(t + i).toLocaleDateString('cs-CZ', { weekday: 'short' })));
  return `<h1>Opakování</h1>
  <section class="card sec" style="margin-top:14px"><div class="row" style="align-items:flex-end;gap:14px"><b class="disp" style="font-size:64px;line-height:.9;color:var(--cT)">${due.length}</b><p class="grow">${due.length ? `${plural(due.length, 'slovo nebo fráze čeká', 'slova a fráze čekají', 'slov a frází čeká')} na zopakování.` : cards.length ? 'Dnes je všechno zopakované. Další várka přijde, až to bude potřeba.' : 'Projeďte první lekci a slovíčka se tu začnou objevovat.'}</p></div>
  <div class="row wrap" style="margin-top:16px"><button class="btn" data-act="rev" data-mode="due"${due.length ? '' : ' disabled'}>${ic('review')} Opakovat${due.length > 15 ? ' 15' : ''}</button><button class="btn ghost" data-act="rev" data-mode="weak"${cards.length ? '' : ' disabled'}>Slabá místa</button><button class="btn ghost" data-act="rev" data-mode="mix"${cards.length ? '' : ' disabled'}>Náhodný mix</button></div></section>
  <p class="mut small" style="margin-top:12px">Každé slovo má vlastní „paměťovou křivku“ (algoritmus FSRS). Co umíte dobře, vrací se za delší dobu, co zapomínáte, uvidíte brzy znovu – a cvičení se postupně ztěžují od výběru k psaní a mluvení.</p>
  <div class="kpis sec">${kpi(learn, 'učím se')}${kpi(know, 'umím')}${kpi(mat, 'upevněno')}${kpi(g.ans ? Math.round(100 * g.ok / g.ans) + ' %' : '–', 'úspěšnost')}</div>
  <section class="sec"><h2>Příštích 7 dní</h2><div class="bars7" role="img" aria-label="Počet slov k opakování na příštích 7 dní">${fc.map((n, i) => `<div><b>${n}</b><i style="height:${Math.round(85 * n / mx)}%"></i><span class="mut">${dn[i]}</span></div>`).join('')}</div></section>
  <section class="sec"><h2>Slovníček</h2><input class="inp" id="wq" type="search" placeholder="Hledat česky nebo ${LANGS[lang].adv}…" value="${esc(V.wq)}" aria-label="Hledat ve slovníčku" style="margin-bottom:12px"><div class="words" id="wlist"></div></section>`;
}
function bindWordSearch(p) {
  const inp = $('#wq'), list = $('#wlist'); if (!inp || !list) return;
  const lang = V.lang, g = prog(p.id, lang);
  const all = Object.entries(g.cards).map(([id, c]) => ({ it: itemById(lang, id), c })).filter(x => x.it).sort((a, b) => a.it.cz.localeCompare(b.it.cz, 'cs'));
  const draw = () => {
    const q = foldCZ(V.wq.toLowerCase().trim());
    const rows = all.filter(x => !q || foldCZ(x.it.cz.toLowerCase()).includes(q) || foldCZ(x.it.disp.toLowerCase()).includes(q)).slice(0, 250);
    list.innerHTML = rows.length ? rows.map(x => { const s = strength(x.c); return `<div class="wrow">${spk(x.it.disp, lang) || '<span></span>'}<div><div class="t" lang="${lang}">${wordHTML(x.it)}</div><div class="c">${esc(x.it.cz)}</div></div><div class="str" role="img" aria-label="Síla ${s} z 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div></div>`; }).join('') : `<div class="empty">${all.length ? '' : mascot('sleep', 70)}<p>${all.length ? 'Nic nenalezeno.' : 'Zatím prázdný – plní se s každou lekcí.'}</p></div>`;
  };
  inp.addEventListener('input', () => { V.wq = inp.value; draw(); });
  draw();
}

/* ---------- Čtení: příběhy ---------- */
function vRead(p) {
  const lang = V.lang, g = prog(p.id, lang);
  const unitDone = n => { const u = COURSE[lang].units.find(x => x.n === n); return u && u.lessons.every((_, li) => g.done[u.key + 'l' + li]); };
  let h = `<h1>Příběhy</h1><p class="mut" style="margin-top:6px">Krátké příběhy z dosavadních slovíček. Čtěte, poslouchejte a pak odpovězte na otázky. Klepnutím na větu uvidíte překlad.</p><div class="storyl sec">`;
  COURSE[lang].stories.forEach((s, i) => {
    const open = unitDone(s.after), best = g.stories[s.id], u = COURSE[lang].units.find(x => x.n === s.after);
    h += `<button class="sitem${open ? '' : ' locked'}" data-act="story" data-id="${s.id}"${open ? '' : ' disabled'}><span class="thumb">${scene(lang, Math.max(0, s.after - 1))}</span><span><b>${esc(s.title)}</b><span class="small mut" style="display:block">${open ? `${s.lines.length} vět${best != null ? ` · otázky ${best}/${s.qs.length}` : ''}` : `Odemkne se po stanici ${esc(u ? u.station : '')}`}</span></span>${open ? (best != null ? ic('check') : ic('next')) : ic('lock')}</button>`;
  });
  h += '</div>';
  if (AI.on) h += `<section class="sec card"><h2>${ic('spark')} Příběh na míru</h2><p class="mut small" style="margin:6px 0 12px">AI napíše nový příběh hlavně ze slovíček, která už znáte.</p><button class="btn" data-act="aistory">Napsat nový příběh</button></section>`;
  h += `<section class="sec"><button class="pill" data-act="hand">${ic('book')} Příručka gramatiky</button></section>`;
  return h;
}
function overlayShell(title, id) {
  $('#layer').innerHTML = `<div class="lx" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="lx-top"><button class="icon-btn" id="${id}Close" aria-label="Zavřít">${ic('x')}</button><div class="bar"><i id="${id}Bar"></i></div></div><div class="lx-body" id="${id}Body"></div><div class="lx-foot" id="${id}Foot"><div class="fb" id="${id}Fb" aria-live="polite"></div><div class="foot-row" id="${id}Row"></div></div></div>`;
  document.body.style.overflow = 'hidden';
}
function closeOverlay() { TTS.stop(); if (typeof Fun !== 'undefined') Fun.clear(); $('#layer').innerHTML = ''; document.body.style.overflow = ''; }
function openStory(id, data) {
  const p = CUR(), lang = V.lang, st = data || COURSE[lang].stories.find(s => s.id === id);
  if (!st || !st.lines.length) return;
  overlayShell(st.title, 'st');
  const body = $('#stBody'), row = $('#stRow'), foot = $('#stFoot'), fb = $('#stFb');
  body.innerHTML = `<h1>${esc(st.title)}</h1><p class="mut" style="margin:6px 0 10px">Klepněte na větu pro překlad.</p><div id="stLines"></div><div id="stQ"></div>`;
  const linesEl = $('#stLines'), qEl = $('#stQ');
  let i = 0, qi = 0, ok = 0, phase = 'read';
  const bar = () => { $('#stBar').style.width = Math.round(100 * (i + qi) / (st.lines.length + st.qs.length)) + '%'; };
  const setBtn = (label, fn, cls) => { row.innerHTML = `<button class="btn ${cls || ''}" id="stBtn">${esc(label)}</button>`; const b = $('#stBtn'); b.onclick = fn; setTimeout(() => b.focus({ preventScroll: true }), 30); };
  linesEl.addEventListener('click', e => { const b = e.target.closest('[data-tr]'); if (b) { const cz = $('.cz', b); cz.hidden = !cz.hidden; } });
  const nextLine = () => {
    const l = st.lines[i];
    linesEl.insertAdjacentHTML('beforeend', `<div class="sline new">${spk(l.t, lang) || '<span></span>'}<button class="tr" data-tr><div class="t" lang="${lang}">${esc(l.t)}</div><div class="cz" hidden>${esc(l.cz)}</div></button></div>`);
    say(l.t, lang); i++; bar();
    const last = linesEl.lastElementChild; if (last) last.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (i >= st.lines.length) setBtn(st.qs.length ? 'Na otázky' : 'Dokončit', st.qs.length ? showQ : end);
  };
  const showQ = () => {
    phase = 'q'; fb.innerHTML = ''; foot.className = 'lx-foot';
    const q = st.qs[qi], opts = shuffle(q.opts.map((o, k) => ({ o, k })));
    qEl.innerHTML = `<h2 class="ex-q" style="margin-top:24px">${esc(q.q)}</h2><div class="opts">${opts.map((x, j) => `<button class="opt" data-j="${j}"><kbd>${j + 1}</kbd><span>${esc(x.o)}</span></button>`).join('')}</div>`;
    qEl.scrollIntoView({ block: 'start', behavior: 'smooth' });
    row.innerHTML = '';
    $('.opts', qEl).addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      const j = +b.dataset.j, right = opts.findIndex(x => x.k === 0), good = j === right;
      $$('.opt', qEl).forEach((x, n) => { x.disabled = true; if (n === right) x.classList.add('right'); else if (n === j) x.classList.add('wrong'); });
      if (good) ok++;
      SFX.play(good ? 'ok' : 'bad');
      foot.className = 'lx-foot ' + (good ? 'ok' : 'bad');
      fb.innerHTML = `<h3>${ic(good ? 'check' : 'x')} ${good ? esc(pick(OKS)) : 'Ne tak docela'}</h3>${good ? '' : `<p class="ans"><b>Správně:</b> ${esc(q.opts[0])}</p>`}`;
      qi++; bar();
      setBtn(qi < st.qs.length ? 'Další otázka' : 'Dokončit', qi < st.qs.length ? showQ : end, good ? 'okb' : 'badb');
    });
  };
  const end = () => {
    const g = prog(p.id, lang), xp = 8 + 2 * ok;
    if (st.id !== 'ai') g.stories[st.id] = Math.max(g.stories[st.id] || 0, ok);
    p.stats.stories++; addXP(p, xp); const fresh = checkAch(p); touch(g); touch(p);
    SFX.play('win'); foot.className = 'lx-foot'; fb.innerHTML = ''; $('#stBar').style.width = '100%';
    body.innerHTML = `<div class="done"><div class="done-hero">${mascot('cheer', 120, 'hop')}</div><div class="ticket"><div class="t1">Příběh přečtený!</div><div class="t2">${esc(st.title)}</div><div class="perf"></div><div class="st"><div><b>+${xp}</b><span>XP</span></div><div><b>${ok}/${st.qs.length}</b><span>otázky</span></div><div><b>${st.lines.length}</b><span>vět</span></div></div></div>${fresh.length ? `<div class="stamps" style="width:100%">${fresh.map(a => stampHTML(a, true)).join('')}</div>` : ''}</div>`;
    setBtn('Hotovo', () => { closeOverlay(); afterSession(); }); confetti();
  };
  $('#stClose').onclick = () => { closeOverlay(); if (phase === 'q' || i > 0) render(); };
  bar(); setBtn('Začít číst', nextLine);
  const b0 = $('#stBtn'); b0.onclick = () => { setBtn('Další věta', nextLine); nextLine(); };
}

/* ---------- Mluvit: hotové rozhovory + AI ---------- */
const SCEN = [
  { id: 'meet', t: 'Seznámení', d: 'Potkáte nového kamaráda a povídáte si o sobě.', desc: 'Student potkává v parku nového kamaráda nebo kamarádku a seznamují se.', role: 'přátelský vrstevník studenta' },
  { id: 'cafe', t: 'V kavárně', d: 'Objednáte si pití a něco k jídlu.', desc: 'Student si v kavárně objednává pití a jídlo a pak platí.', role: 'číšník nebo servírka' },
  { id: 'shop', t: 'V obchodě', d: 'Kupujete oblečení a ptáte se na cenu.', desc: 'Student si v obchodě vybírá oblečení, ptá se na velikost, barvu a cenu.', role: 'prodavač nebo prodavačka' },
  { id: 'way', t: 'Na nádraží', d: 'Kupujete jízdenku a ptáte se na cestu.', desc: 'Student kupuje jízdenku na nádraží a ptá se, odkud a kdy jede vlak.', role: 'pracovník u pokladny' },
  { id: 'doc', t: 'U lékaře', d: 'Popíšete, co vás bolí.', desc: 'Student přichází k lékaři a popisuje, co ho bolí a jak se cítí.', role: 'laskavý lékař nebo lékařka' },
  { id: 'hotel', t: 'V hotelu', d: 'Ubytujete se a ptáte se na snídani.', desc: 'Student se ubytovává v hotelu a ptá se na pokoj, snídani a okolí.', role: 'recepční' },
  { id: 'free', t: 'Volný čas', d: 'Povídáte si o koníčcích a víkendu.', desc: 'Kamarádi si povídají o koníčcích, sportu, filmech a o tom, co dělali o víkendu.', role: 'kamarád nebo kamarádka' },
  { id: 'own', t: 'Vlastní téma', d: 'Zadejte, o čem chcete mluvit.', own: true }
];
function vTalk(p) {
  const lang = V.lang, g = prog(p.id, lang);
  const unitDone = n => { const u = COURSE[lang].units.find(x => x.n === n); return u && u.lessons.every((_, li) => g.done[u.key + 'l' + li]); };
  let h = `<h1>Mluvit</h1><p class="mut" style="margin-top:6px">Hotové rozhovory fungují i offline: aplikace mluví, vy vybíráte, co odpovíte – a slyšíte to nahlas.</p><div class="storyl sec">`;
  COURSE[lang].dialogs.forEach((d, i) => {
    const open = unitDone(d.after), u = COURSE[lang].units.find(x => x.n === d.after), best = g.stories['d:' + d.id];
    h += `<button class="sitem${open ? '' : ' locked'}" data-act="dialog" data-id="${d.id}"${open ? '' : ' disabled'}><span class="thumb">${scene(lang, Math.max(0, d.after - 1), { train: 'happy', trainX: 128 })}</span><span><b>${esc(d.title)}</b><span class="small mut" style="display:block">${open ? esc(d.desc) + (best != null ? ' · hotovo' : '') : `Odemkne se po stanici ${esc(u ? u.station : '')}`}</span></span>${open ? (best != null ? ic('check') : ic('next')) : ic('lock')}</button>`;
  });
  h += `</div><section class="sec"><h2>${ic('spark')} Volná konverzace s AI</h2><p class="mut small" style="margin:6px 0 14px">${AI.on ? 'AI hraje roli, píše vaší úrovní, opravuje chyby česky a napoví, co odpovědět.' : 'AI chat (Claude, ChatGPT, Gemini…) zahraje roli a opraví vaše chyby. Aplikace vám připraví zadání přesně pro vaši úroveň – stačí ho vložit do chatu.'}</p><div class="scen">${SCEN.map(s => `<button data-act="scen" data-id="${s.id}"><b>${esc(s.t)}</b><span class="small mut">${esc(s.d)}</span></button>`).join('')}</div></section>`;
  return h;
}
function openDialog(id) {
  const p = CUR(), lang = V.lang, d = COURSE[lang].dialogs.find(x => x.id === id);
  if (!d) return;
  overlayShell(d.title, 'dl');
  const body = $('#dlBody'), row = $('#dlRow'), fb = $('#dlFb'), foot = $('#dlFoot');
  body.innerHTML = `<h1>${esc(d.title)}</h1><p class="mut" style="margin:6px 0 16px">${esc(d.desc)} Klepnutím na bublinu uvidíte překlad.</p><div class="chatwin" id="dlWin"></div>`;
  const win = $('#dlWin'), total = d.turns.filter(t => t.who === 'me').length;
  let i = 0, good = 0, done = 0, missed = false;
  win.addEventListener('click', e => { const b = e.target.closest('.msg'); if (b && !e.target.closest('button')) { const t = $('.tr', b); if (t) t.hidden = !t.hidden; } });
  const bubble = (t, who) => { win.insertAdjacentHTML('beforeend', `<div class="msg ${who}"><div lang="${lang}">${esc(t.t)}</div><div class="tr" hidden>${esc(t.cz)}</div>${who === 'ai' && TTS.can(lang) ? `<div class="mrow"><button data-say="${esc(t.t)}" data-lang="${lang}">${ic('speaker')} Přehrát</button></div>` : ''}</div>`); win.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  const step = () => {
    fb.innerHTML = ''; foot.className = 'lx-foot';
    while (i < d.turns.length && d.turns[i].who === 'npc') { bubble(d.turns[i], 'ai'); say(d.turns[i].t, lang); i++; }
    $('#dlBar').style.width = Math.round(100 * done / total) + '%';
    if (i >= d.turns.length) return end();
    const t = d.turns[i], opts = shuffle([{ t: t.t, ok: true }].concat(t.x.map(x => ({ t: x, ok: false }))));
    missed = false;
    row.innerHTML = `<div class="opts" style="width:100%" lang="${lang}">${opts.map((o, j) => `<button class="opt" data-j="${j}"><kbd>${j + 1}</kbd><span>${esc(o.t)}</span></button>`).join('')}</div>`;
    $('.opts', row).addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      const o = opts[+b.dataset.j];
      if (o.ok) {
        SFX.play('ok'); if (!missed) good++; done++;
        bubble(t, 'me'); say(t.t, lang); i++; row.innerHTML = '';
        setTimeout(step, 650);
      } else {
        missed = true; SFX.play('bad'); b.disabled = true; b.classList.add('wrong', 'shake');
        foot.className = 'lx-foot bad'; fb.innerHTML = `<p class="note"><b>Nápověda:</b> česky by to bylo „${esc(t.cz)}“.</p>`;
      }
    });
  };
  const end = () => {
    const g = prog(p.id, lang), xp = 5 + 2 * good;
    g.stories['d:' + d.id] = Math.max(g.stories['d:' + d.id] || 0, good);
    p.stats.talks++; addXP(p, xp); const fresh = checkAch(p); touch(g); touch(p);
    SFX.play('win'); $('#dlBar').style.width = '100%';
    win.insertAdjacentHTML('beforeend', `<div class="done"><div class="done-hero">${mascot('cheer', 110, 'hop')}</div><div class="ticket"><div class="t1">Rozhovor zvládnutý!</div><div class="t2">${esc(d.title)}</div><div class="perf"></div><div class="st"><div><b>+${xp}</b><span>XP</span></div><div><b>${good}/${total}</b><span>napoprvé</span></div><div><b>${d.turns.length}</b><span>replik</span></div></div></div>${fresh.length ? `<div class="stamps" style="width:100%">${fresh.map(a => stampHTML(a, true)).join('')}</div>` : ''}</div>`);
    win.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    row.innerHTML = '<button class="btn" id="dlEnd">Hotovo</button>'; $('#dlEnd').onclick = () => { closeOverlay(); afterSession(); }; confetti();
  };
  $('#dlClose').onclick = () => { closeOverlay(); };
  step();
}
function scenarioFor(id, own) { const s = SCEN.find(x => x.id === id); return own ? { t: own, desc: `Rozhovor na téma: ${own}.`, role: 'postava, která se k tématu hodí' } : s; }
function openChat(scn) {
  const p = CUR(), lang = V.lang, L = LANGS[lang];
  const RULES = promptChat(p, lang, scn) + `\nNa každou zprávu odpověz jen jedním JSON objektem:\n{"oprava": "…", "odpoved": "…", "preklad": "…", "napovedy": ["…", "…"]}\n- oprava: česky a stručně oprav chyby v poslední zprávě studenta (gramatika, slovosled, slovíčka) a uveď správné znění; drobnosti s velkými písmeny a interpunkcí ignoruj; když je vše v pořádku nebo jde o první repliku, dej prázdný řetězec.\n- odpoved: tvoje další replika v roli (${L.adv}).\n- preklad: český překlad tvé repliky.\n- napovedy: dvě krátké jednoduché odpovědi, které by student mohl napsat (${L.adv}).`;
  overlayShell(scn.t, 'ch');
  const body = $('#chBody'), row = $('#chRow');
  body.innerHTML = `<h1>${esc(scn.t)}</h1><p class="mut" style="margin:6px 0 16px">Pište ${L.adv}. Když nevíte, napište česky – AI poradí. Klepnutím na bublinu uvidíte překlad.</p><div class="chatwin" id="chWin"></div><div class="sugg" id="chSug"></div>`;
  row.innerHTML = `<div style="width:100%"><div class="composer"><textarea id="chIn" rows="1" lang="${lang}" placeholder="Napište ${L.adv}…" aria-label="Vaše zpráva" autocapitalize="sentences"></textarea>${Recog.available() ? `<button class="spk slow" id="chMic" aria-label="Diktovat">${ic('mic')}</button>` : ''}<button class="spk" id="chSend" aria-label="Odeslat">${ic('send')}</button></div>${lang === 'de' ? charsHTML() : ''}</div>`;
  const win = $('#chWin'), inp = $('#chIn'), sug = $('#chSug');
  bindChars(row, inp);
  const turns = []; let busy = false, sent = 0, ctl = null, rec = null;
  win.addEventListener('click', e => { const b = e.target.closest('.msg'); if (b && !e.target.closest('button')) { const t = $('.tr', b); if (t) t.hidden = !t.hidden; } });
  const add = (cls, text, tr) => {
    const el = document.createElement('div'); el.className = 'msg ' + cls;
    const a = document.createElement('div'); a.textContent = text; if (cls === 'ai') a.lang = lang; el.appendChild(a);
    if (tr) { const t = document.createElement('div'); t.className = 'tr'; t.hidden = true; t.textContent = tr; el.appendChild(t); }
    if (cls === 'ai' && TTS.can(lang)) { const m = document.createElement('div'); m.className = 'mrow'; m.innerHTML = `<button data-say="" data-lang="${lang}">${ic('speaker')} Přehrát</button>`; m.firstChild.dataset.say = text; el.appendChild(m); }
    win.appendChild(el); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return el;
  };
  const ask = async () => {
    busy = true; sug.innerHTML = '';
    const typing = document.createElement('div'); typing.className = 'msg ai typing'; typing.innerHTML = '<i></i><i></i><i></i>'; typing.setAttribute('aria-label', 'AI píše'); win.appendChild(typing);
    ctl = new AbortController();
    try {
      const input = [{ role: 'user', content: RULES }].concat(turns.length ? turns.slice(-16) : [{ role: 'user', content: '(Začni rozhovor první replikou v roli.)' }]);
      if (input[1] && input[1].role === 'assistant' && turns.length > 16) input.splice(1, 1);
      const v = await AI.json(input, { modelTier: 'quick', cache: false, signal: ctl.signal });
      const reply = String((v && v.odpoved) || '').trim();
      if (!reply) throw { code: 'empty_completion' };
      turns.push({ role: 'assistant', content: JSON.stringify({ oprava: v.oprava || '', odpoved: reply, preklad: v.preklad || '' }) });
      typing.remove();
      if (v.oprava && String(v.oprava).trim()) { const f = document.createElement('div'); f.className = 'fix'; f.innerHTML = '<b>Oprava:</b> '; f.appendChild(document.createTextNode(String(v.oprava))); const mine = win.querySelector('.msg.me:last-of-type'); win.insertBefore(f, typing.isConnected ? typing : null); if (mine) mine.after(f); }
      add('ai', reply, v.preklad ? String(v.preklad) : '');
      say(reply, lang);
      (Array.isArray(v.napovedy) ? v.napovedy : []).slice(0, 3).forEach(s => { const b = document.createElement('button'); b.textContent = String(s); b.onclick = () => { inp.value = String(s); inp.focus(); }; sug.appendChild(b); });
    } catch (e) {
      typing.remove();
      if (e && e.code === 'cancelled') return;
      const el = add('ai', aiErr(e)); const r = document.createElement('button'); r.className = 'link'; r.textContent = 'Zkusit znovu'; r.onclick = () => { el.remove(); ask(); }; el.appendChild(r);
    } finally { busy = false; }
  };
  const send = () => {
    const text = inp.value.trim(); if (!text || busy) return;
    inp.value = ''; add('me', text); turns.push({ role: 'user', content: text }); sent++; ask();
  };
  $('#chSend').onclick = send;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  const mic = $('#chMic');
  if (mic) mic.onclick = () => {
    if (rec) { rec.stop(); return; }
    TTS.stop(); mic.classList.add('on');
    rec = Recog.start(lang, ev => { if (ev.partial != null) inp.value = ev.partial; if (ev.end) { rec = null; mic.classList.remove('on'); if (ev.text) inp.value = ev.text; else if (ev.error) toast('Diktování teď nejde.'); } });
  };
  $('#chClose').onclick = () => {
    if (ctl) ctl.abort(); if (rec) rec.stop();
    closeOverlay();
    if (sent) { p.stats.talks++; addXP(p, Math.min(20, sent * 2)); checkAch(p); touch(p); afterSession(); }
  };
  ask();
}
function dlgPrompt(title, text, note) {
  openDlg(`<h2>${esc(title)}</h2><p class="mut small">${esc(note)}</p><textarea class="inp" id="pTxt" rows="9" readonly style="margin-top:12px;font-size:14px">${esc(text)}</textarea>
  <div class="row wrap" style="margin-top:12px"><button class="btn" id="pCopy">${ic('copy')} Kopírovat zadání</button><a class="btn ghost sm" href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a><a class="btn ghost sm" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a><a class="btn ghost sm" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a></div>
  <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, d => {
    $('#pCopy', d).onclick = async () => { if (await copyText(text)) toast('Zkopírováno – vložte zadání do AI chatu.'); else { const t = $('#pTxt', d); t.focus(); t.select(); toast('Označeno – zkopírujte ručně.'); } };
  }, title);
}

/* ---------- Rodina ---------- */
function vFamily(p) {
  const ws = weekStart(), left = 6 - (dayNum() - ws), goal = S.family.goal || 600, total = familyWeek(), won = S.family.won.includes(ws);
  const mem = x => `<div class="mrow${x.id === p.id ? ' me' : ''}">${avatar(x)}<div class="grow"><b>${esc(x.name)}</b><span class="small mut">${AGES[x.age]}${x.id === p.id ? ' · toto zařízení' : ''}${Acct.loginOf(x.id) ? ' · přihlašuje se jako ' + esc(Acct.showL(Acct.loginOf(x.id))) : ''}</span></div>${Acct.canEdit(x) ? `<button class="icon-btn" data-act="editProfile" data-id="${x.id}" aria-label="${x.id === p.id ? 'Upravit můj profil' : 'Upravit: ' + esc(x.name)}">${ic('edit')}</button>` : ''}<div class="mbtns">${Acct.memberBtn(x)}${Acct.switchBtn(x)}</div></div>`;
  return `<h1>Rodina</h1>
  <section class="sec" style="margin-top:14px"><div class="mlist">${profilesList().map(mem).join('')}</div>
  ${Sync.ready && Acct.mine() ? `<p class="small mut" style="margin-top:8px">${Acct.isAdmin() ? 'Každému nastavte přihlášení a co smí tlačítkem <b>Přístupy</b>.' : 'Přihlášení a práva členů nastavuje správce rodiny.'}</p>` : ''}
  ${Acct.can('rodina') ? `<button class="btn ghost" data-act="newProfile" style="margin-top:12px">${ic('plus')} Přidat člena rodiny</button>` : ''}</section>
  ${Acct.cardHTML()}
  ${Sync.linked && Acct.isAdmin() && Acct.mine() && Acct.mine().t ? `<section class="card sec"><div class="row"><h2 class="grow">Zálohy na serveru</h2><button class="pill" data-act="srvBackups">${ic('cloud')} Zálohy</button></div><p class="small mut" style="margin-top:6px">Každou noc se celá rodina sama uloží na server – postup, úkoly, rozvrh, kalendář, Dárky i nákupní seznam, 30 dní zpět. Obnovíte jedním klepnutím.</p></section>` : ''}
  ${Acct.isAdmin() ? `<section class="card sec"><div class="row"><h2 class="grow">Přehled nastavení rodiny</h2><button class="pill" data-act="tab" data-tab="prehled">${ic('people')} Přehled</button></div><p class="small mut" style="margin-top:6px">Všichni členové, jejich přihlášení, nastavení, léky a tabulka práv na jednom místě.</p></section>` : ''}
  ${typeof Live !== 'undefined' && Sync.linked && Acct.can('dohled') ? Live.cardHTML() : ''}
  <section class="card sec"><div class="row"><h2 class="grow">Rodinná výzva týdne</h2><button class="pill" data-act="famGoal">${ic('edit')} Cíl</button></div>
  <p class="mut small" style="margin:6px 0 12px">Společně nasbírejte ${goal} XP do neděle${left > 0 ? ` – zbývá ${left} ${plural(left, 'den', 'dny', 'dní')}` : ' – dnes je poslední den'}.</p>
  <div class="meter" style="height:16px"><i style="width:${Math.min(100, Math.round(100 * total / goal))}%"></i></div>
  <p style="margin-top:8px"><b class="disp" style="font-size:30px">${total}</b> z ${goal} XP${won ? ' · výzva splněná!' : ''}</p></section>
  <section class="sec"><div class="row"><h2 class="grow">Žebříček</h2><div class="seg" role="group"><button data-act="famMode" data-v="w" aria-pressed="${(V.fam || 'w') === 'w'}">Tento týden</button><button data-act="famMode" data-v="t" aria-pressed="${V.fam === 't'}">Celkem</button></div></div>${boardHTML(p, V.fam || 'w')}</section>
  ${!Shop.joined && p.age === 'adult' ? Shop.cardHTML() : ''}
  ${Sync.ready ? '' : `<section class="sec card"><h2>Rodina na více zařízeních</h2><p class="mut small" style="margin:6px 0 12px">Každý telefon si ukládá svoje data. Do společného žebříčku si výsledky pošlete krátkým kódem, třeba přes WhatsApp, a druhý telefon je vloží.</p>
  <div class="row wrap"><button class="btn" data-act="shareRes">${ic('send')} Poslat moje výsledky</button><button class="btn ghost" data-act="addRes">${ic('plus')} Vložit výsledky</button></div>
  ${Object.keys(S.remote).length ? '<button class="link" data-act="clearRemote">Smazat výsledky z jiných zařízení</button>' : ''}</section>`}`;
}

/* ---------- zálohy na serveru (každou noc, 30 dní): seznam, záloha hned, obnova ----------
   Obnova vrátí všechno ze zálohy (smazané i přepsané věci); body a dny učení se nesníží, novější věci, které v záloze nejsou, zůstanou. */
function restoreServer(o) {
  if (!o || !o.profiles) throw new Error('Záloha je prázdná.');
  const now = Date.now(); let n = 0;
  for (const kind of ['profiles', 'progress', 'custom']) for (const [k, v] of Object.entries(o[kind] || {})) {
    const inc = Object.assign(JSON.parse(JSON.stringify(v)), { updatedAt: now }), cur = S[kind][k];
    S[kind][k] = cur ? mergeEntry(kind, cur, inc) : inc; n++;
  }
  if (o.family) S.family = Object.assign({}, S.family, JSON.parse(JSON.stringify(o.family)), { updatedAt: now, won: Array.from(new Set([].concat(S.family.won || [], o.family.won || []))) });
  for (const id of Object.keys(o.profiles || {})) delete S.remote[id];
  rebuildCustom(); flushLocal(); save();
  return n;
}
async function dlgSrvBackups() {
  const m = Acct.mine(); if (!m || !m.t || !Acct.isAdmin()) { toast('Zálohy spravuje správce rodiny.'); return; }
  const day = s => { const [y, mo, d] = String(s).split('-').map(Number), x = new Date(y, mo - 1, d); return `${['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'][x.getDay()]} ${d}. ${mo}. ${y}`; };
  openDlg(`<h2>Zálohy na serveru</h2><p class="small mut" style="margin-top:4px">Každou noc ve 2:41 se celá rodina uloží na server. Drží se 30 dní.</p><div id="sbL" style="margin-top:12px"><p class="small mut">Načítám…</p></div><p class="small" id="sbE" role="alert" style="color:var(--bad);margin-top:8px"></p>
    <div class="acts"><button class="btn ghost" id="sbNow">${ic('cloud')} Zálohovat teď</button><button class="btn" data-act="dlgClose">Zavřít</button></div>`, async d => {
    const args = { p_login: m.l, p_tok: m.t, p_code: Sync.code }, er = $('#sbE', d);
    const load = async () => {
      try {
        const r = await Sync.rpc('expres_backup_list', args);
        if (!r || !r.ok) throw new Error(r && r.err === 'auth' ? 'Přihlášení vypršelo – přihlaste se znovu.' : 'Zálohy se nepodařilo načíst.');
        const L = r.list || [];
        $('#sbL', d).innerHTML = L.length ? `<ul class="sklst plain">${L.map((b, i) => `<li><div class="grow"><b>${esc(day(b.day))}${i === 0 ? ' · nejnovější' : ''}</b><span class="small mut">${b.n} ${plural(b.n, 'člen', 'členové', 'členů')} · ${Math.max(1, Math.round((b.size || 0) / 1024))} kB · uloženo ${esc(new Date(b.at).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }))}</span></div><button class="btn sm ghost" data-sbr="${esc(b.day)}">Obnovit</button></li>`).join('')}</ul>` : '<p class="small mut">Zatím žádná záloha – první vznikne dnes v noci, nebo klepněte na Zálohovat teď.</p>';
        $$('[data-sbr]', d).forEach(b => b.onclick = () => {
          const dd = b.dataset.sbr;
          confirmDlg(`Obnovit zálohu z ${day(dd)}?`, 'Vrátí se všechno, co v záloze bylo – i smazaní členové, úkoly a události. Body a dny učení se nesníží a novější věci zůstanou.', 'Obnovit', async () => {
            try {
              const g = await Sync.rpc('expres_backup_get', Object.assign({ p_day: dd }, args));
              if (!g || !g.ok) throw new Error('Zálohu se nepodařilo stáhnout.');
              const n = restoreServer(g.data); await Sync.run(); render(); toast(`Obnoveno ze zálohy z ${day(dd)} (${n} položek).`);
            } catch (e) { toast(e.message || 'Obnova se nepovedla.'); }
          }, 'Nechat', true);
        });
      } catch (e) { er.textContent = e.message; }
    };
    $('#sbNow', d).onclick = async () => {
      const b = $('#sbNow', d); b.disabled = true; b.textContent = 'Zálohuji…'; er.textContent = '';
      try { await Sync.run(); const r = await Sync.rpc('expres_backup_now', args); if (!r || !r.ok) throw new Error('Záloha se nepovedla.'); toast('Záloha je uložená na serveru.'); await load(); }
      catch (e) { er.textContent = e.message; }
      finally { b.disabled = false; b.innerHTML = `${ic('cloud')} Zálohovat teď`; }
    };
    await load();
  }, 'Zálohy');
}

/* ---------- Já: statistiky, pas, nastavení, data ---------- */
function heatHTML(p) {
  const t = dayNum(), s = weekStart() - 77, goal = p.goal || 20;
  let h = '<div class="heat" role="img" aria-label="Aktivita za posledních 12 týdnů">';
  for (let d = 0; d < 84; d++) { const n = s + d, x = p.days[n] || 0, lv = !x ? '' : x < goal / 2 ? 'l1' : x < goal ? 'l2' : 'l3'; h += `<i class="${lv}"${n > t ? ' style="visibility:hidden"' : ''} title="${dayDate(n).toLocaleDateString('cs-CZ')}: ${x} XP"></i>`; }
  return h + '</div><p class="small mut" style="margin-top:6px">Sloupec = týden. Nejtmavší políčko = splněný denní cíl.</p>';
}
function langCard(p, l) {
  const g = prog(p.id, l), cards = Object.values(g.cards), units = COURSE[l].units, ud = unitsDone(p, l), mat = cards.filter(c => c[0] >= 21).length;
  return `<div class="card"><div class="row">${flag(l)}<h3 class="grow">${LANGS[l].name}</h3><span class="chip">${level(p, l)}</span></div><div class="meter" style="margin:14px 0 8px"><i style="width:${Math.round(100 * ud / units.length)}%"></i></div><p class="small mut">${ud} z ${units.length} stanic · ${cards.length} slov a frází · ${mat} upevněných${g.ans ? ` · úspěšnost ${Math.round(100 * g.ok / g.ans)} %` : ''}</p></div>`;
}
function driveHTML() {
  if (!Drive.available) return '';
  if (!Drive.ready) return `<div class="card stack"><h3>${ic('cloud')} Automatická záloha na Google Disk</h3><p class="small mut">Po každé lekci se postup sám uloží do skryté složky aplikace na Disku Google. Potřebuje jednorázové nastavení zdarma.</p><button class="btn sm ghost" data-act="driveSetup">Nastavit</button></div>`;
  if (!Drive.linked) return `<div class="card stack"><h3>${ic('cloud')} Google Disk</h3><p class="small mut">Připojte účet Google a záloha poběží sama po každé lekci.</p><div class="row wrap"><button class="btn sm" data-act="driveLink">Připojit Google Disk</button><button class="btn sm ghost" data-act="driveRestore">Obnovit z Disku</button></div></div>`;
  const d = S.family.drive || {};
  return `<div class="card stack"><h3>${ic('cloud')} Google Disk ${ic('check')}</h3><p class="small mut">Automatická záloha je zapnutá.${d.last ? ' Naposledy ' + esc(ago(d.last)) + '.' : ''}${d.err && d.err > (d.last || 0) ? ' Poslední pokus se nepovedl, zkusím to po další lekci.' : ''}</p><div class="row wrap"><button class="btn sm" data-act="driveNow">Zálohovat teď</button><button class="btn sm ghost" data-act="driveRestore">Obnovit</button><button class="btn sm ghost" data-act="driveOff">Vypnout</button></div></div>`;
}
function vMe(p) {
  const st = liveStreak(p);
  const inst = PWA.standalone ? `<p>${ic('check')} Aplikace je nainstalovaná na tomto zařízení.</p>` : PWA.embedded ? '<p class="small mut">Teď běží uvnitř Claude. Na plochu a do offline režimu ji dostanete z její vlastní webové adresy – postup je v souboru NAVOD.md.</p>' : `<button class="btn sm" data-act="install">${ic('device')} Přidat na plochu</button>`;
  return `<section class="row" style="gap:16px;align-items:center;flex-wrap:wrap">${avatar(p, 'xl')}<div class="grow"><h1>${esc(p.name)}</h1><p class="mut">${AGES[p.age]} · ${p.langs.map(l => LANGS[l].name).join(' a ')}</p><div class="row wrap" style="margin-top:8px"><button class="btn sm ghost" data-act="editProfile" data-id="${p.id}">${ic('edit')} Upravit</button>${Acct.canSwitch() ? `<button class="btn sm ghost" data-act="switch">${ic('people')} Přepnout člena</button>` : ''}</div></div></section>
  <div class="kpis sec">${kpi(p.xp || 0, 'XP celkem')}${kpi(st, 'série dní')}${kpi(p.best || 0, 'nejdelší série')}${kpi(p.freezes || 0, 'ochrany série')}</div>
  <section class="sec"><h2>Pokrok v jazycích</h2><div class="grid2">${p.langs.map(l => langCard(p, l)).join('')}</div></section>
  <section class="sec"><h2>Posledních 12 týdnů</h2>${heatHTML(p)}</section>
  <section class="sec"><h2>Cestovní pas</h2><p class="mut small" style="margin:-4px 0 14px">${Object.keys(p.ach).length} z ${ACH.length} razítek</p><div class="stamps">${ACH.map(a => stampHTML(a, !!p.ach[a.id])).join('')}</div></section>
  <section class="sec"><h2>Nastavení</h2><div class="card stack">
    <div><b>Denní cíl</b>${seg('goal', p.goal, [[10, 'Lehký · 10 XP'], [20, 'Běžný · 20 XP'], [30, 'Vážný · 30 XP'], [50, 'Intenzivní · 50 XP']])}</div>
    <div><b>Psaní odpovědí</b><p class="small mut">Jak často psát odpověď místo výběru z možností.</p>${seg('type', p.set.type || 'auto', [['less', 'Méně'], ['auto', 'Běžně'], ['more', 'Hodně']])}</div>
    <div><b>Rychlost hlasu</b>${seg('rate', p.set.rate || 1, [[0.8, 'Pomalu'], [1, 'Normálně'], [1.15, 'Rychleji']])}</div>
    <div><b>Výslovnost angličtiny</b>${seg('accent', p.set.accent || 'gb', [['gb', 'Britská'], ['us', 'Americká']])}</div>
    <div><b>Režim soustředění (ADHD)</b><p class="small mut">Na Domů jen jedna věc, kterou je teď potřeba udělat. Krátká kola po 5 úkolech, odpočet 5 minut, zadání přečtené nahlas, větší písmo a nic poskakujícího.</p><div class="seg">${tog('focus', 'Zapnuto', focusOn(p))}</div></div>
    <div><b>Vzhled podle svátků</b><p class="small mut">${esc(Tema.status(p))}. Vánoce od 1. 12. do 9. 1., ostatní svátky 5 dní předem.</p><div class="seg"><button data-act="set" data-k="tema" data-v="auto" aria-pressed="${(p.set.tema || 'auto') === 'auto'}">${(p.set.tema || 'auto') === 'auto' ? ic('check') : ''}Automaticky</button><button data-act="set" data-k="tema" data-v="off" aria-pressed="${p.set.tema === 'off'}">${p.set.tema === 'off' ? ic('check') : ''}Vypnuto</button></div><div class="tpick" role="group" aria-label="Vyzkoušet vzhled">${Tema.LIST().map(([k, l, e]) => `<button data-act="set" data-k="tema" data-v="${k}" aria-pressed="${p.set.tema === k}">${e} ${esc(l)}</button>`).join('')}</div></div>
    <div><b>Cvičení a zvuky</b><div class="seg">${tog('listen', 'Poslech', p.set.listen !== false)}${tog('speak', 'Mluvení', p.set.speak !== false)}${tog('sfx', 'Zvukové efekty', p.set.sfx !== false)}${tog('fun', 'Vtipné animace', p.set.fun !== false)}</div></div>
    ${AI.state !== 'off' ? `<div><b>Úroveň pro AI</b>${seg('ai', p.set.ai || 'auto', [['auto', 'Automaticky'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']])}</div>` : ''}
    <p class="small mut">${!TTS.ok ? 'Tento prohlížeč neumí číst nahlas.' : TTS.can('de') && TTS.can('en') ? 'Výslovnost používá hlasy tohoto zařízení – fungují i offline.' : 'Některý hlas v zařízení chybí. Stáhnete ho v nastavení telefonu (Převod textu na řeč / Mluvený obsah).'}</p>
  </div></section>
  <button class="btn ghost wide sn-sum" data-act="tab" data-tab="souhrn">${ic('cog')} Souhrn mého nastavení</button>
  ${Acct.isAdmin() ? `<button class="btn ghost wide sn-sum" data-act="tab" data-tab="prehled">${ic('lock')} Kdo co smí – přístupy členů</button>` : ''}
  ${typeof Upoz !== 'undefined' ? Upoz.sectionHTML(p) : typeof Remind !== 'undefined' ? `<section class="sec"><h2>Připomínky</h2>${Remind.cardHTML()}</section>` : ''}
  <section class="sec"><h2>Aplikace a data</h2><div class="grid2">
    <div class="card stack"><h3>${ic('device')} Instalace a offline</h3>${inst}<p class="small mut">${PWA.persisted ? 'Úložiště je trvalé, prohlížeč data sám nesmaže.' : 'Postup se ukládá v tomto zařízení.'}${navigator.onLine === false ? ' Teď jste offline – funguje vše kromě AI.' : ''}</p></div>
    <div class="card stack"><h3>${ic('cloud')} Záloha postupu</h3><p class="small mut">${S.family.lastBackup ? 'Poslední záloha ' + esc(ago(S.family.lastBackup)) + '.' : 'Zatím žádná záloha.'} Záloha obsahuje všechny členy na tomto zařízení.</p><div class="row wrap"><button class="btn sm" data-act="backup">Zálohovat</button><button class="btn sm ghost" data-act="restore">Obnovit</button></div></div>
    ${driveHTML()}
  </div>${Acct.mine() ? '' : '<button class="link" data-act="wipe" style="margin-top:10px">Smazat všechna data v tomto zařízení</button>'}</section>`;
}

/* ---------- dialogy ---------- */
/* profil si upravuje každý sám; jméno člena s přihlášením se nemění a smazat ho nejde (acct.js: canEdit, canRename, canDelete) */
function dlgProfile(p, pre) {
  if (p && !Acct.canEdit(p)) { toast('Profil si každý upravuje sám, na svém zařízení.'); return; }
  const ren = !p || Acct.canRename(p), ages = Object.entries(AGES).filter(([k]) => k !== 'adult' || Acct.canAdult(p));
  const edit = !!p, cur = p || Object.assign({ name: '', color: COLORS[profilesList().length % COLORS.length], age: profilesList().length ? 'kid' : 'adult', langs: ['de', 'en'], goal: 20 }, pre || {});
  const st = { color: cur.color, age: cur.age, langs: cur.langs.slice(), goal: cur.goal };
  openDlg(`<h2${ren ? '' : ' tabindex="-1" autofocus style="outline:none"'}>${edit ? (ren ? 'Upravit profil' : `Upravit profil: ${esc(cur.name)}`) : 'Nový člen rodiny'}</h2>
  ${ren ? `<label class="field"><span>Jméno</span><input class="inp" id="pfName" maxlength="24" value="${esc(cur.name)}" placeholder="Třeba Ema" autocomplete="off" autofocus></label>` : ''}
  <label class="field"><span>Narozeniny <span class="small mut" style="font-weight:400">– nepovinné, pro kalendář a odpočet</span></span><input class="inp" id="pfBday" maxlength="12" value="${esc(cur.bday ? Kal.showDay(cur.bday) : '')}" placeholder="20. 4. 2012" inputmode="numeric" autocomplete="off"></label>
  <div class="field"><span>Barva</span><div class="swatches" id="pfCol">${COLORS.map(c => `<button type="button" data-c="${c}" style="background:${c}" aria-label="Barva ${c}" aria-pressed="${c === st.color}"></button>`).join('')}</div></div>
  <div class="field"><span>Věk</span><div class="seg" id="pfAge">${ages.map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${k === st.age}">${l}</button>`).join('')}</div></div>
  <div class="field"><span>Co se učí</span><div class="seg" id="pfLang">${['de', 'en'].map(l => `<button type="button" data-v="${l}" aria-pressed="${st.langs.includes(l)}">${flag(l)} ${LANGS[l].name}</button>`).join('')}</div></div>
  <div class="field"><span>Denní cíl</span><div class="seg" id="pfGoal">${[[10, 'Lehký · 5 min'], [20, 'Běžný · 10 min'], [30, 'Vážný · 15 min'], [50, 'Intenzivní · 25 min']].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === st.goal}">${l}</button>`).join('')}</div></div>
  <label class="pzchk" style="margin-top:14px"><input type="checkbox" id="pfFocus"${focusOn(cur) ? ' checked' : ''}> <b>Režim soustředění (ADHD)</b> <span class="small mut">– méně věcí naráz, krátká kola, odpočet 5 minut</span></label>
  ${edit ? '' : `<div class="field"><span>Odkud začínáte?</span><div class="seg" id="pfStart"><button type="button" data-v="0" aria-pressed="true">Od nuly</button><button type="button" data-v="1" aria-pressed="false">Už něco umím (Duolingo, škola)</button></div></div>`}
  <div class="acts">${edit && Acct.canDelete(p) ? '<button class="btn ghost" id="pfDel" style="margin-right:auto">Smazat</button>' : ''}<button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="pfSave">${edit ? 'Uložit' : 'Vytvořit profil'}</button></div>`, d => {
    const press = (box, fn) => box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) fn(b, box); });
    press($('#pfCol', d), (b, box) => { st.color = b.dataset.c; $$('button', box).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    press($('#pfAge', d), (b, box) => { st.age = b.dataset.v; $$('button', box).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    press($('#pfGoal', d), (b, box) => { st.goal = +b.dataset.v; $$('button', box).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    const pst = $('#pfStart', d); if (pst) press(pst, (b, box) => { st.start = b.dataset.v === '1'; $$('button', box).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    press($('#pfLang', d), b => { const l = b.dataset.v, on = st.langs.includes(l); if (on && st.langs.length === 1) { toast('Aspoň jeden jazyk musí zůstat.'); return; } st.langs = on ? st.langs.filter(x => x !== l) : st.langs.concat(l); b.setAttribute('aria-pressed', String(!on)); });
    $('#pfSave', d).onclick = () => {
      const name = ren ? $('#pfName', d).value.trim() : p.name;
      if (!name) { toast('Napište jméno.'); $('#pfName', d).focus(); return; }
      const bday = Kal.parseDay($('#pfBday', d).value);
      if (bday === null) { toast('Narozeniny napište třeba jako 20. 4. 2012.'); $('#pfBday', d).focus(); return; }
      const langs = ['de', 'en'].filter(l => st.langs.includes(l));
      let stay = false, np = null;
      const focus = $('#pfFocus', d).checked;
      if (edit) { Object.assign(p, { name, color: st.color, age: st.age, langs, goal: st.goal }); p.set = Object.assign({}, p.set, { focus }); if (bday) p.bday = bday; else delete p.bday; delete p.auto; if (!langs.includes(p.cur)) p.cur = langs[0]; touch(p); }
      else {
        np = newProfile({ name, color: st.color, age: st.age, langs, goal: st.goal });
        if (bday) np.bday = bday;
        if (focus) np.set.focus = true;
        if (bday || focus) touch(np);
        /* přihlášený člen přidává někoho dalšího (třeba Maxe): zařízení zůstane jeho, nový člen se přihlásí na svém */
        stay = !!(CUR() && Acct.mine());
        if (stay) toast(`${name} je v rodině.`);
        else { setCur(np.id); V.lang = 'hub'; V.tab = V.after || 'home'; V.after = ''; V.scrollCur = true; }
        PWA.persist();
      }
      closeDlg(); render();
      if (!edit && st.start && !stay) setTimeout(dlgDuo, 120);
      /* správce přidal člena v Rodině: rovnou nabídnout přihlášení pro něj (odkaz zprávou nebo e-mailem) */
      else if (np && stay && V.tab === 'family' && Sync.ready && Acct.isAdmin()) setTimeout(() => Acct.acts.acctMember({ dataset: { id: np.id } }), 150);
    };
    const del = $('#pfDel', d);
    if (del) del.onclick = () => { closeDlg(); confirmDlg(`Smazat profil ${p.name}?`, 'Smaže se i jeho postup v tomto zařízení. Nejde to vrátit (leda ze zálohy).', 'Smazat', () => { p.deleted = true; touch(p); if (CURPID === p.id) setCur(null); render(); }, 'Nechat', true); };
  }, edit ? 'Upravit profil' : 'Nový profil');
}
/* ---------- skok na úroveň z Duolinga ---------- */
/* Duolingo Score: 0–9 velmi rané A1, 10–19 rané A1, 20–29 vyšší A1, 30–59 A2, 60+ B1 a výš. Trasa tu pokrývá A1–A2 ve 12 stanicích. */
const DUO_ANCHORS = [[0, 0], [10, 2], [20, 4], [30, 7], [45, 10], [60, 12]];
const CEFR_PICK = [['a1s', 'Úplné začátky A1', 1], ['a1', 'A1', 3], ['a1e', 'Konec A1', 5], ['a2', 'A2', 8], ['a2e', 'Konec A2, B1 a výš', 12]];
function scoreToStations(s) {
  s = Math.max(0, Math.min(160, +s || 0));
  for (let i = 1; i < DUO_ANCHORS.length; i++) { const [x1, y1] = DUO_ANCHORS[i - 1], [x2, y2] = DUO_ANCHORS[i]; if (s <= x2) return Math.floor(y1 + (y2 - y1) * (s - x1) / (x2 - x1)); }
  return 12;
}
function placeTo(p, lang, n) {
  const g = prog(p.id, lang), units = COURSE[lang].units, now = Date.now();
  let k = 0, added = 0;
  for (let ui = 0; ui < Math.min(n, units.length); ui++) units[ui].lessons.forEach((les, li) => {
    const key = units[ui].key + 'l' + li; if (!g.done[key]) g.done[key] = 1;
    for (const it of les) if (!g.cards[it.id]) { g.cards[it.id] = [+(3 + Math.random() * 3).toFixed(3), 5, dayNum() + 1 + (k++ % 10), Math.round(now / 6e4), 1, 0]; added++; }
  });
  touch(g);
  return added;
}
function dlgDuo() {
  const p = CUR(); let lang = V.lang, n = 0, src = '';
  const units = () => COURSE[lang].units;
  const doneN = () => { const g = prog(p.id, lang); let c = 0; for (const u of units()) { if (u.lessons.every((_, li) => g.done[u.key + 'l' + li])) c++; else break; } return c; };
  openDlg(`<h2>Skočit na úroveň z Duolinga</h2>
  <p class="mut">Máte už něco za sebou v Duolingu nebo ve škole? Nemusíte začínat od nuly.</p>
  ${p.langs.length > 1 ? `<div class="field"><span>Jazyk</span><div class="seg" id="duL">${p.langs.map(l => `<button type="button" data-v="${l}" aria-pressed="${l === lang}">${flag(l)} ${LANGS[l].name}</button>`).join('')}</div></div>` : ''}
  <label class="field"><span>Duolingo Score</span><input class="inp" id="duS" type="number" inputmode="numeric" min="0" max="160" placeholder="Třeba 24"><span class="small mut">Číslo najdete v Duolingu vedle vlajky kurzu nahoře na obrazovce.</span></label>
  <div class="field"><span>Nebo úroveň, kterou Duolingo píše v záhlaví vaší sekce</span><div class="seg" id="duC">${CEFR_PICK.map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="false">${l}</button>`).join('')}</div></div>
  <div class="note-box" id="duOut" style="margin-top:16px" aria-live="polite">Zadejte skóre, nebo vyberte úroveň.</div>
  <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn ghost" id="duTest" disabled>Nejdřív test</button><button class="btn" id="duGo" disabled>${ic('skip')} Skočit</button></div>`, d => {
    const out = $('#duOut', d), go = $('#duGo', d), test = $('#duTest', d), inp = $('#duS', d);
    const upd = () => {
      const U = units(), have = doneN();
      if (!src) { out.textContent = 'Zadejte skóre, nebo vyberte úroveň.'; go.disabled = test.disabled = true; return; }
      if (n <= have) { out.textContent = n === 0 ? 'To je úplný začátek – začněte první stanicí.' : `Tak daleko už jste (${have} ${plural(have, 'stanice', 'stanice', 'stanic')} hotovo). Pokračujte na trase.`; go.disabled = test.disabled = true; return; }
      const cards = U.slice(0, n).reduce((a, u) => a + u.lessons.flat().length, 0);
      out.textContent = (n >= U.length
        ? `Odemkne se celá trasa (A1–A2, ${U.length} stanic).${src === 'score' && +inp.value >= 60 ? ' Vaše úroveň je ještě vyšší – další posun vám dají vlastní lekce a konverzace.' : ''}`
        : `Odemknou se stanice 1–${n} (${U[0].station} → ${U[n - 1].station}). Pokračovat budete stanicí ${U[n].station}: ${U[n].title}.`)
        + ` Asi ${cards} slov a vět z přeskočených stanic se během 10 dnů objeví v opakování – co neznáte, to vás aplikace doučí.`;
      go.disabled = test.disabled = false;
    };
    const lg = $('#duL', d);
    if (lg) lg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; lang = b.dataset.v; $$('#duL button', d).forEach(x => x.setAttribute('aria-pressed', String(x === b))); upd(); });
    inp.addEventListener('input', () => { if (inp.value === '') { src = ''; n = 0; } else { src = 'score'; n = scoreToStations(inp.value); $$('#duC button', d).forEach(x => x.setAttribute('aria-pressed', 'false')); } upd(); });
    $('#duC', d).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const c = CEFR_PICK.find(x => x[0] === b.dataset.v); src = 'cefr'; n = c[2]; inp.value = ''; $$('#duC button', d).forEach(x => x.setAttribute('aria-pressed', String(x === b))); upd(); });
    go.onclick = () => {
      const added = placeTo(p, lang, n);
      p.flags = p.flags || {}; p.flags.placed = Math.max(p.flags.placed || 0, n); touch(p);
      closeDlg(); V.lang = lang; p.cur = lang; V.tab = 'route'; V.scrollCur = true; render();
      toast(`Hotovo – jste ve stanici ${n >= units().length ? 'cíl' : units()[n].station}. ${added} položek čeká na postupné opakování.`);
    };
    test.onclick = () => {
      closeDlg(); V.lang = lang; render();
      const ui = Math.min(n, units().length) - 1, u = units()[ui];
      startSession({ kind: 'test', lang, ui, unit: u, title: 'Ověření úrovně' });
    };
  }, 'Úroveň z Duolinga');
}
function switchLang(l) {
  const p = CUR(); V.lang = l; p.cur = l;
  const M = modOf(l), inMod = Object.values(MODS).some(x => x.isTab(V.tab));
  if (M) { p.flags = p.flags || {}; p.flags[l + 'Seen'] = 1; if (!M.isTab(V.tab)) V.tab = M.home; } else if (inMod) V.tab = 'route';
  touch(p); V.scrollCur = true; V.wq = ''; render(); window.scrollTo(0, 0);
}
function dlgSubj(p) {
  const it = (l, name, sub) => `<button class="subj${V.lang === l ? ' on' : ''}" data-subj="${l}">${modOf(l) ? MODS[l].badge() : flag(l)}<span class="grow"><b>${name}</b><span class="small mut">${sub}</span></span>${V.lang === l ? ic('check') : ''}</button>`;
  const lsub = l => p.langs.includes(l) ? '12 stanic – od pozdravů po cestování' : 'Přidat – ostatní postup zůstane';
  openDlg(`<h2>Co se budeme učit?</h2><div class="subjs">${it('de', 'Němčina', lsub('de'))}${it('en', 'Angličtina', lsub('en'))}${it('ma', 'Matematika – 7. ročník', 'Zlomky, celá a racionální čísla, příprava na test')}${it('cz', 'Čeština – 7. ročník', 'Pravopis, tvarosloví a skladba podle učebnice')}${it('dj', 'Dějepis – 7. ročník', 'Středověk a raný novověk podle učebnice')}${it('pr', 'Přírodopis – 7. ročník', 'Obratlovci a rostliny, s obrázky')}${it('mo', 'Motory', 'Benzin, nafta, dvoutakt, elektro a převodovka')}${it('ho', 'Hodinky', 'Čtení ručiček a strojek ve 3D')}${it('dp', 'Domácí práce', 'Prádlo: kam s ním, praní a sušení')}${it('vy', 'Výživa', 'Jídlo, pití a doplňky bez pověr')}${it('cd', 'Čeština pro dospělé', 'Opakování všeho podstatného: pravopis, tvary, čárky')}${it('vo', 'Být v obraze', 'Moderní témata a všeobecný přehled pro dospělé')}</div><div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, d => {
    d.querySelectorAll('[data-subj]').forEach(b => { b.onclick = () => { const l = b.dataset.subj; closeDlg(); if (!modOf(l) && !p.langs.includes(l)) p.langs = p.langs.concat(l); switchLang(l); }; });
  }, 'Vybrat předmět');
}
function dlgLang(p) {
  const other = p.langs[0] === 'de' ? 'en' : 'de';
  openDlg(`<h2>Přidat ${LANGS[other].acc}?</h2><p>Postup v ${LANGS[p.langs[0]].ins === 'v němčině' ? 'němčině' : 'angličtině'} zůstane. Mezi jazyky pak přepnete klepnutím na vlajku.</p><div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="lgAdd">${flag(other)} Přidat ${LANGS[other].acc}</button></div>`, d => {
    $('#lgAdd', d).onclick = () => { p.langs = ['de', 'en']; closeDlg(); switchLang(other); };
  }, 'Přidat jazyk');
}
function dlgGuide(ui) {
  const u = COURSE[V.lang].units[ui], lang = V.lang; if (!u) return;
  openDlg(`<div class="guide-art">${postcard(lang, ui, u.station)}</div><h2>${esc(u.title)}</h2><p class="tip note-box">${esc(u.tip)}</p><h3 style="margin:18px 0 10px">Slovíčka a věty</h3><div class="words">${u.lessons.flat().map(it => `<div class="wrow">${spk(it.disp, lang) || '<span></span>'}<div><div class="t" lang="${lang}">${wordHTML(it)}</div><div class="c">${esc(it.cz)}${it.note ? ' · ' + esc(it.note) : ''}</div></div><span></span></div>`).join('')}</div><div class="acts"><button class="btn" data-act="dlgClose">Zavřít</button></div>`, null, 'Průvodce stanicí');
}
function dlgTest(ui) {
  const u = COURSE[V.lang].units[ui]; if (!u) return;
  openDlg(`<h2>Přeskočit až za ${esc(u.station)}?</h2><p>Čeká vás 12 otázek z této a předchozích stanic. Když jich zvládnete aspoň 80 %, odemknete všechno až po ${esc(u.station)} a slovíčka se zařadí do opakování.</p><div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="tGo">${ic('skip')} Začít test</button></div>`, d => {
    $('#tGo', d).onclick = () => { closeDlg(); startSession({ kind: 'test', lang: V.lang, ui, unit: u, title: 'Test: ' + u.station }); };
  }, 'Test na přeskočení');
}
function dlgHand() {
  const lang = V.lang, H = COURSE[lang].hand;
  const block = b => b.t === 'p' ? `<p style="margin:8px 0">${esc(b.text)}</p>` : `<div class="scroll"><table class="tbl"><thead><tr>${b.rows[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.slice(1).map(r => `<tr>${r.map((c, i) => `<td${i ? ` lang="${lang}"` : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  openDlg(`<h2>Příručka: ${LANGS[lang].name}</h2><p class="mut small">Funguje offline. Tipy ke každé stanici najdete i pod tlačítkem Průvodce.</p>
  ${H.map(c => `<details class="hand"><summary>${esc(c.title)}</summary>${c.blocks.map(block).join('')}</details>`).join('')}
  <details class="hand"><summary>Tipy ze všech stanic</summary>${COURSE[lang].units.map(u => `<p style="margin:10px 0"><b>${u.n}. ${esc(u.title)}:</b> ${esc(u.tip)}</p>`).join('')}</details>
  <div class="acts"><button class="btn" data-act="dlgClose">Zavřít</button></div>`, null, 'Příručka gramatiky');
}
function dlgCustom(id) {
  const p = CUR(), c = id ? S.custom[id] : null;
  const st = { lang: c ? c.lang : V.lang };
  const ps = profilesList();
  openDlg(`<h2>${c ? 'Upravit vlastní lekci' : 'Vlastní slovíčka'}</h2>
  <label class="field"><span>Název</span><input class="inp" id="cuT" maxlength="40" value="${esc(c ? c.title : '')}" placeholder="Např. Písemka – zvířata"></label>
  <div class="field"><span>Jazyk</span><div class="seg" id="cuL">${['de', 'en'].map(l => `<button type="button" data-v="${l}" aria-pressed="${l === st.lang}">${flag(l)} ${LANGS[l].name}</button>`).join('')}</div></div>
  <label class="field"><span>Pro koho</span><select class="inp" id="cuF"><option value="all">Celá rodina</option>${ps.map(x => `<option value="${x.id}"${c && c.for === x.id ? ' selected' : ''}>Jen ${esc(x.name)}</option>`).join('')}</select></label>
  <label class="field"><span>Jeden řádek = jedna položka: česky = cizí jazyk</span><textarea class="inp" id="cuX" rows="9" placeholder="jablko = der Apfel&#10;pes = der Hund&#10;Mám hlad. = Ich habe Hunger.">${esc(c ? c.items.map(r => r.cz + ' = ' + r.t).join('\n') : '')}</textarea></label>
  <p class="small mut" id="cuN" style="margin-top:6px"></p>
  <div class="note-box" style="margin-top:14px"><b>${ic('spark')} Pomocník AI</b><p class="small mut" style="margin:4px 0 10px">Zadejte téma a AI připraví slovíčka i věty pro úroveň tohoto profilu.</p><div class="row"><input class="inp grow" id="cuTopic" placeholder="Např. fotbalový trénink, pohovor, zoo"><button class="btn sm" id="cuAI">${AI.on ? 'Vytvořit' : 'Zadání pro AI chat'}</button></div></div>
  <div class="acts">${c ? '<button class="btn ghost" id="cuDel" style="margin-right:auto">Smazat</button>' : ''}<button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="cuSave">Uložit</button></div>`, d => {
    const x = $('#cuX', d), n = $('#cuN', d);
    const count = () => { const k = parseLines(x.value).length; n.textContent = k ? `${k} ${plural(k, 'položka', 'položky', 'položek')} · ${Math.ceil(k / 6)} ${plural(Math.ceil(k / 6), 'lekce', 'lekce', 'lekcí')}` : 'Zatím žádná položka. Oddělujte rovnítkem: česky = překlad.'; };
    x.addEventListener('input', count); count();
    $('#cuL', d).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.lang = b.dataset.v; $$('#cuL button', d).forEach(y => y.setAttribute('aria-pressed', String(y === b))); });
    $('#cuAI', d).onclick = async () => {
      const topic = $('#cuTopic', d).value.trim() || $('#cuT', d).value.trim();
      if (!topic) { toast('Napište téma.'); $('#cuTopic', d).focus(); return; }
      const prompt = promptLesson(p, st.lang, topic);
      if (!AI.on) { closeDlg(); dlgPrompt('Zadání pro AI chat', prompt, 'Zkopírujte zadání do AI chatu. Jeho odpověď (řádky „česky = překlad“) pak vložte do Vlastních slovíček.'); return; }
      const b = $('#cuAI', d); b.disabled = true; b.textContent = 'Píšu…';
      try {
        const r = await AI.text(prompt, { modelTier: 'default' });
        const items = parseLines(r.text);
        if (!items.length) throw { code: 'invalid_json' };
        x.value = (x.value.trim() ? x.value.trim() + '\n' : '') + items.map(i => i.cz + ' = ' + i.t).join('\n');
        if (!$('#cuT', d).value.trim()) $('#cuT', d).value = topic.slice(0, 40);
        count(); toast('Hotovo – zkontrolujte a uložte.');
      } catch (e) { toast(aiErr(e)); }
      b.disabled = false; b.textContent = 'Vytvořit';
    };
    $('#cuSave', d).onclick = () => {
      const title = $('#cuT', d).value.trim(), items = parseLines(x.value);
      if (!title) { toast('Doplňte název.'); $('#cuT', d).focus(); return; }
      if (!items.length) { toast('Přidejte aspoň jednu položku ve tvaru česky = překlad.'); x.focus(); return; }
      const o = c || { id: uid(), createdAt: Date.now(), by: p.id };
      Object.assign(o, { title, lang: st.lang, for: $('#cuF', d).value, items, deleted: false });
      S.custom[o.id] = o; touch(o); rebuildCustom();
      p.flags = p.flags || {}; p.flags.own = 1; checkAch(p); touch(p);
      closeDlg(); if (st.lang !== V.lang && p.langs.includes(st.lang)) V.lang = st.lang; render(); toast('Lekce uložená – najdete ji na konci trasy.');
    };
    const del = $('#cuDel', d);
    if (del) del.onclick = () => { closeDlg(); confirmDlg('Smazat vlastní lekci?', `„${c.title}“ zmizí z trasy všem členům.`, 'Smazat', () => { c.deleted = true; touch(c); rebuildCustom(); renderTab(); }, 'Nechat', true); };
  }, 'Vlastní lekce');
}
const APP_URL = 'myckakralupy-coder.github.io/jazykovy-expres';
function dlgInstall(kind) {
  const step = (n, html) => `<li><span class="sn">${n}</span><div>${html}</div></li>`;
  const sets = {
    ios: ['Přidat na plochu iPhonu', [
      'Otevřete tuto stránku v <b>Safari</b> (ne uvnitř jiné aplikace, např. Messengeru).',
      `Klepněte na <b>Sdílet</b> <span class="kbd">${ic('share')}</span> – dole uprostřed, na iPadu nahoře. V nejnovějším iOS je pod tlačítkem <b>⋯</b>.`,
      `Sjeďte níž a vyberte <b>Přidat na plochu</b> <span class="kbd">${ic('plussq')}</span>.`,
      'Nechte zapnuté <b>Otevřít jako webovou aplikaci</b> a klepněte na <b>Přidat</b>. Na ploše se objeví ikona Expres.'
    ], 'Důležité: na iPhonu má aplikace z plochy vlastní úložiště, oddělené od Safari. Učte se proto vždy přes ikonu na ploše. Pokud už máte postup v Safari, přeneste ho zálohou (Já → Zálohovat a v aplikaci z plochy Obnovit).'],
    android: ['Instalace na Android', [
      `Otevřete v <b>Chrome</b> adresu <b>${APP_URL}</b> (ne uvnitř WhatsAppu nebo jiné aplikace – tam klepněte na ⋮ a <b>Otevřít v Chrome</b>).`,
      'Klepněte na menu <b>⋮</b> vpravo nahoře.',
      'Vyberte <b>Instalovat aplikaci</b> (u některých telefonů <b>Přidat na plochu</b>) a potvrďte <b>Instalovat</b>.',
      'Aplikace Expres se objeví na ploše i mezi ostatními aplikacemi. Spouštějte ji odtud – funguje i bez internetu.'
    ], 'Samsung Internet: menu ☰ → <b>Přidat stránku na</b> → <b>Domovská obrazovka</b>. Postup zůstane v telefonu, jen se z prohlížeče přesune do aplikace – kdyby ne, přeneste ho zálohou (Já → Zálohovat, v aplikaci Obnovit).'],
    desktop: ['Nainstalovat do počítače', [
      'Otevřete stránku v <b>Chrome</b> nebo <b>Edge</b>.',
      'V adresním řádku klikněte na ikonu instalace (monitor se šipkou), nebo v menu <b>⋮</b> zvolte <b>Instalovat aplikaci</b>.',
      'Aplikace se otevře ve vlastním okně a najdete ji mezi programy.'
    ], 'Safari na Macu: Soubor → Přidat do Docku.'],
    embedded: ['Instalace do telefonu', [
      'Teď je aplikace otevřená uvnitř Claude – odtud ji nainstalovat nejde.',
      `V telefonu otevřete adresu <b>${APP_URL}</b> – na Androidu v Chrome, na iPhonu v Safari.`,
      'Na Androidu: menu <b>⋮</b> → <b>Instalovat aplikaci</b>. Na iPhonu: <b>Sdílet</b> → <b>Přidat na plochu</b>.'
    ], 'Postup odsud přenesete zálohou (Zálohovat → Kopírovat kód, v telefonu Obnovit).']
  };
  const [title, steps, note] = sets[kind];
  openDlg(`<h2>${title}</h2><ol class="steps">${steps.map((s, i) => step(i + 1, s)).join('')}</ol><p class="note-box small" style="margin-top:14px">${note}</p><div class="acts"><button class="btn" data-act="dlgClose">Rozumím</button></div>`, null, title);
}
async function doInstall() {
  if (PWA.standalone) { toast('Aplikace už je nainstalovaná.'); return; }
  if (PWA.embedded) { dlgInstall('embedded'); return; }
  if (PWA.deferred) { const ok = await PWA.install(); if (ok) { toast('Hotovo – aplikaci najdete na ploše.'); PWA.persist(); } render(); return; }
  dlgInstall(PWA.ios ? 'ios' : PWA.android ? 'android' : 'desktop');
}
function dlgBackup(weekly) {
  const embedded = PWA.embedded, shareFile = Backup.canShareFile();
  openDlg(`<h2>${weekly ? 'Čas na týdenní zálohu' : 'Záloha postupu'}</h2><p class="mut">${weekly ? (S.family.lastBackup ? `Poslední záloha je ${esc(ago(S.family.lastBackup))}. ` : 'Postup zatím nemá zálohu. ') + 'Jedním klepnutím ho uložíte mimo telefon – kdyby se telefon ztratil nebo rozbil, nic nepřijde nazmar.' : 'Záloha obsahuje všechny členy rodiny na tomto zařízení, jejich postup i vlastní lekce.'}</p>
  ${embedded ? '' : `<div class="card stack" style="margin-top:14px"><h3>${ic('cloud')} Uložit soubor</h3><p class="small mut">${shareFile ? (PWA.ios ? 'Otevře se nabídka Sdílet – zvolte Uložit do Souborů (iCloud) nebo Disk Google.' : 'Otevře se nabídka Sdílet – zvolte Disk Google, e-mail nebo jiné úložiště.') : 'Stáhne se soubor JSON, který si uložte třeba na Disk Google.'}</p><button class="btn" id="bkFile">${shareFile ? 'Uložit na Disk / do Souborů' : 'Stáhnout zálohu'}</button></div>`}
  <div class="card stack" style="margin-top:12px"><h3>${ic('copy')} Kopírovat jako text</h3><p class="small mut">Hodí se pro přenos do jiného zařízení: vložte ho tam v Já → Obnovit.</p><button class="btn ghost" id="bkCode">Kopírovat kód zálohy</button><textarea class="inp" id="bkTxt" rows="4" readonly hidden style="font-size:12px"></textarea></div>
  ${Drive.ready && Drive.linked ? `<p class="small mut" style="margin-top:12px">Automatická záloha na Google Disk je zapnutá – poslední ${esc(ago((S.family.drive || {}).last || 0))}.</p>` : ''}
  <div class="acts"><button class="btn ghost" data-act="dlgClose">${weekly ? 'Připomenout zítra' : 'Zavřít'}</button></div>`, d => {
    const f = $('#bkFile', d);
    if (f) f.onclick = async () => { const r = await Backup.share(); if (r === 'shared' || r === 'downloaded') { toast(r === 'shared' ? 'Záloha odeslaná.' : 'Záloha stažená.'); closeDlg(); renderTab(); } else if (r === 'fail') toast('Uložení se nepovedlo – zkuste kód.'); };
    $('#bkCode', d).onclick = async () => {
      const code = await packCode(backupObject(), 'JXB', true), t = $('#bkTxt', d);
      t.value = code; t.hidden = false;
      if (await copyText(code)) { toast('Kód zálohy zkopírovaný.'); Backup.mark('code'); } else { t.focus(); t.select(); toast('Kód je označený – zkopírujte ho ručně.'); }
    };
  }, 'Záloha');
}
function dlgRestore() {
  openDlg(`<h2>Obnovit ze zálohy</h2><p class="mut">Obnova nic nesmaže: doplní chybějící členy a u každého si nechá novější postup.</p>
  <div class="card stack" style="margin-top:14px"><h3>Ze souboru</h3><input type="file" id="rsFile" accept="application/json,.json" class="inp"></div>
  <div class="card stack" style="margin-top:12px"><h3>Z kódu</h3><textarea class="inp" id="rsCode" rows="4" placeholder="Vložte kód zálohy (začíná JXB)"></textarea><button class="btn ghost" id="rsGo">Obnovit z kódu</button></div>
  ${Drive.ready ? `<div class="card stack" style="margin-top:12px"><h3>${ic('cloud')} Z Google Disku</h3><button class="btn ghost" data-act="driveRestore">Načíst zálohu z Disku</button></div>` : ''}
  <div class="acts"><button class="btn ghost" data-act="dlgClose">Zavřít</button></div>`, d => {
    const done = n => { closeDlg(); toast(n ? `Obnoveno: ${n} ${plural(n, 'profil', 'profily', 'profilů')}.` : 'Obnoveno – data byla už aktuální.'); render(); };
    $('#rsFile', d).onchange = async e => { const file = e.target.files && e.target.files[0]; if (!file) return; try { done(await Backup.restoreFile(file)); } catch (err) { toast(err.message || 'Soubor nejde načíst.'); } };
    $('#rsGo', d).onclick = async () => {
      try { const m = $('#rsCode', d).value.match(/JX[BR][zj][A-Za-z0-9_-]+/); if (!m) throw new Error('Kód nenalezen.'); const r = await unpackCode(m[0]); if (r.kind === 'JXR') { const n = mergeResults(r.data); closeDlg(); toast(`Přidány výsledky: ${n}.`); render(); return; } done(mergeBackup(r.data)); }
      catch (err) { toast(err.message || 'Kód nejde načíst.'); }
    };
  }, 'Obnovit');
}
function dlgDriveSetup() {
  openDlg(`<h2>Automatická záloha na Google Disk</h2>
  <p class="mut small">Zdarma, jednorázově, asi 10 minut. Podrobný návod je v souboru NAVOD.md.</p>
  <ol class="steps">
    <li><span class="sn">1</span><div>Na <b>console.cloud.google.com</b> vytvořte projekt a zapněte <b>Google Drive API</b>.</div></li>
    <li><span class="sn">2</span><div>V části <b>Google Auth Platform</b> (dříve „Obrazovka souhlasu OAuth“) zvolte typ <b>Externí</b> a do <b>Testovacích uživatelů</b> přidejte Google účty rodiny.</div></li>
    <li><span class="sn">3</span><div>Vytvořte <b>ID klienta OAuth</b> typu <b>Webová aplikace</b> a do autorizovaných zdrojů JavaScriptu vložte:<br><code>${esc(location.origin)}</code></div></li>
    <li><span class="sn">4</span><div>ID klienta vložte sem – nebo natrvalo do souboru <b>config.js</b>, pak ho nemusíte zadávat na každém zařízení.</div></li>
  </ol>
  <label class="field"><span>ID klienta (končí na .apps.googleusercontent.com)</span><input class="inp" id="gcid" value="${esc(Drive.clientId())}" placeholder="123…apps.googleusercontent.com" autocomplete="off"></label>
  <div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="gcSave">Uložit</button></div>`, d => {
    $('#gcSave', d).onclick = () => { const v = $('#gcid', d).value.trim(); if (v && !/\.apps\.googleusercontent\.com$/.test(v)) { toast('Tohle nevypadá jako ID klienta Google.'); return; } lsSet('jx1:gcid', v); closeDlg(); renderTab(); if (v) toast('Uloženo. Teď klepněte na Připojit Google Disk.'); };
  }, 'Nastavení Google Disku');
}
function driveErr(e) {
  const m = String((e && e.message) || e || '');
  if (/popup_closed|access_denied/.test(m)) return 'Přihlášení Google bylo zrušené.';
  if (/popup/.test(m)) return 'Prohlížeč zablokoval okno přihlášení – povolte vyskakovací okna.';
  if (/idpiframe|origin|invalid_client|redirect/.test(m)) return 'Google odmítl ID klienta – zkontrolujte adresu v autorizovaných zdrojích.';
  return m || 'Záloha na Google Disk se nepovedla.';
}

/* ---------- akce ---------- */
const ACT = {
  tab(el) { V.tab = el.dataset.tab; if (V.tab === 'route') V.scrollCur = true; renderTab(); window.scrollTo(0, 0); },
  lang() { ACT.hub(); },
  hub() { if (!CUR()) return; V.lang = 'hub'; V.tab = 'hub'; render(); window.scrollTo(0, 0); },
  home() { if (!CUR()) return; V.lang = 'hub'; V.tab = 'home'; render(); window.scrollTo(0, 0); },
  subj(el) { const p = CUR(), id = el.dataset.id; if (!modOf(id) && !p.langs.includes(id)) p.langs = p.langs.concat(id); switchLang(id); },
  subjMa() { switchLang('ma'); },
  famMode(el) { V.fam = el.dataset.v; renderTab(); },
  syncJoin: () => dlgSyncJoin(),
  async syncNow(el) { el.disabled = true; await Sync.run(); toast(Sync.err ? Sync.err : 'Synchronizováno.'); renderTab(); },
  go(el) {
    const p = CUR(), li = +el.dataset.l;
    const unit = el.dataset.c ? customUnits(V.lang, p.id).find(u => u.id === el.dataset.c) : COURSE[V.lang].units[+el.dataset.u];
    if (!unit || !unit.lessons[li]) return;
    startSession({ kind: 'lesson', lang: V.lang, unit, li, title: `${unit.station} · lekce ${li + 1}` });
  },
  rev(el) {
    const p = CUR(), m = el.dataset.mode;
    const list = m === 'weak' ? weakList(p.id, V.lang) : m === 'mix' ? randomList(p.id, V.lang) : dueList(p.id, V.lang).slice(0, 15);
    if (!list.length) { toast(m === 'due' ? 'Teď není nic k opakování. Skvělé!' : 'Nejdřív projeďte pár lekcí.'); return; }
    startSession({ kind: 'review', lang: V.lang, list, title: m === 'weak' ? 'Slabá místa' : m === 'mix' ? 'Náhodný mix' : 'Opakování' });
  },
  guide: el => dlgGuide(+el.dataset.u),
  testout: el => dlgTest(+el.dataset.u),
  story: el => openStory(el.dataset.id),
  dialog: el => openDialog(el.dataset.id),
  hand: () => dlgHand(),
  duo: () => dlgDuo(),
  custom: el => dlgCustom(el.dataset.id),
  install: () => doInstall(),
  noinst() { lsSet('jx1:noinst', '1'); renderTab(); },
  backup: () => dlgBackup(),
  restore() { closeDlg(); dlgRestore(); },
  dlgClose: () => closeDlg(),
  hiName() { const p = CUR(), i = $('#hiName'), v = i ? i.value.trim().slice(0, 30) : ''; if (!p || !v) { if (i) i.focus(); return; } p.name = v; delete p.auto; touch(p); render(); toast(`Ahoj, ${sklon(v, 5)}!`); },
  /* otevřít člena: kdo má vlastní přihlášení, jen jeho heslem (acct.js) */
  pick(el) { const id = el.dataset.id; Acct.openAs(id, () => { if (id !== CURPID) V.lkWho = ''; setCur(id); V.pick = false; V.pickMsg = ''; V.lang = 'hub'; V.tab = V.after || 'home'; V.after = ''; V.scrollCur = true; V.wq = ''; render(); window.scrollTo(0, 0); }); },
  switch() { if (!Acct.canSwitch()) return; V.pick = true; render(); window.scrollTo(0, 0); },
  unpick() { V.pick = false; render(); window.scrollTo(0, 0); },
  newProfile: () => dlgProfile(),
  addKid: () => dlgProfile(null, { age: 'teen' }),
  editProfile: el => dlgProfile(S.profiles[el.dataset.id] || CUR()),
  set(el) {
    const p = CUR(), k = el.dataset.k, v = el.dataset.v;
    if (k === 'goal') p.goal = +v;
    else if (k === 'rate' || k === 'n') p.set[k] = +v;
    else if (k === 'sfx' || k === 'listen' || k === 'speak' || k === 'fun' || k === 'focus') p.set[k] = v === '1';
    else p.set[k] = v;
    if (k === 'accent') TTS.cache = {};
    if (k === 'focus') { touch(p); V.focusAll = false; render(); toast(p.set.focus ? 'Režim soustředění je zapnutý.' : 'Režim soustředění je vypnutý.'); return; }
    if (k === 'tema') { touch(p); render(); toast(v === 'off' ? 'Sváteční vzhled je vypnutý.' : v === 'auto' ? 'Vzhled se mění podle svátků.' : `Vzhled: ${(Tema.T[v] || {}).t || v}.`); return; }
    touch(p); renderTab();
    if (k === 'rate' || k === 'accent') say(V.lang === 'de' ? 'Guten Tag! Wie geht es dir?' : 'Hello! How are you today?', k === 'accent' ? 'en' : V.lang);
  },
  scen(el) {
    const id = el.dataset.id, p = CUR();
    const go = scn => { if (AI.on) openChat(scn); else dlgPrompt('Konverzace s AI: ' + scn.t, promptChat(p, V.lang, scn) + '\nPo každé mé zprávě nejdřív krátce česky oprav moje chyby (pokud nějaké jsou) a pak odpověz v roli. Začni ty první replikou.', 'Zkopírujte zadání a vložte ho do libovolného AI chatu. Pak už jen odpovídejte ' + LANGS[V.lang].adv + '.'); };
    if (id !== 'own') { go(scenarioFor(id)); return; }
    openDlg(`<h2>Vlastní téma</h2><label class="field"><span>O čem chcete mluvit?</span><input class="inp" id="ownT" maxlength="80" placeholder="Např. Minecraft, pracovní pohovor, dovolená v Rakousku" autofocus></label><div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="ownGo">Začít</button></div>`, d => {
      const run = () => { const t = $('#ownT', d).value.trim(); if (!t) return; closeDlg(); go(scenarioFor('own', t)); };
      $('#ownGo', d).onclick = run; $('#ownT', d).addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
    }, 'Vlastní téma');
  },
  async aistory(el) {
    const p = CUR(), lang = V.lang, L = LANGS[lang];
    const topic = pick(['výlet do přírody', 'narozeninová oslava', 'záhada ve škole', 'nový mazlíček', 'vaření s babičkou', 'sportovní zápas', 'nákupy na trhu', 'cesta vlakem', 'zimní prázdniny', 'návštěva zoo']);
    const ctl = new AbortController();
    openDlg(`<h2>Píšu příběh…</h2><div class="row" style="margin:16px 0"><div class="spin"></div><p class="mut">Téma: ${esc(topic)}. Může to trvat až minutu.</p></div><div class="acts"><button class="btn ghost" id="asStop">Zrušit</button></div>`, d => { $('#asStop', d).onclick = () => { ctl.abort(); closeDlg(); }; }, 'Příběh na míru');
    try {
      const v = await AI.json(`Napiš krátký příběh ${L.ins === 'v němčině' ? 'v němčině' : 'v angličtině'} pro česky mluvícího studenta (${AGE_AI[p.age]}, úroveň ${level(p, lang)} – ${LEVELS[level(p, lang)]}).\nPoužívej hlavně slova, která student zná: ${knownWords(p, lang).join(', ') || 'základní slovíčka'}. Nových slov použij nejvýš 6.\nTéma: ${topic}. 8 až 10 krátkých vět.\nVrať jen JSON: {"nazev": "český název", "vety": [{"t": "věta ${L.adv}", "cz": "český překlad"}], "otazky": [{"q": "otázka česky", "moznosti": ["správná", "špatná", "špatná"]}]}\nTři otázky na porozumění, správná možnost je vždy první.`, { modelTier: 'default', signal: ctl.signal });
      const lines = (Array.isArray(v && v.vety) ? v.vety : []).map(x => ({ t: String((x && x.t) || '').trim(), cz: String((x && x.cz) || '').trim() })).filter(x => x.t).slice(0, 14);
      const qs = (Array.isArray(v && v.otazky) ? v.otazky : []).map(q => ({ q: String((q && q.q) || ''), opts: (Array.isArray(q && q.moznosti) ? q.moznosti : []).slice(0, 3).map(String) })).filter(q => q.q && q.opts.length >= 2).slice(0, 4);
      if (lines.length < 3) throw { code: 'invalid_json' };
      closeDlg(); openStory(null, { id: 'ai', title: String(v.nazev || 'Příběh na míru').slice(0, 60), lines, qs });
    } catch (e) { if (e && e.code === 'cancelled') return; closeDlg(); toast(aiErr(e)); }
  },
  srvBackups: () => dlgSrvBackups(),
  focusAll() { V.focusAll = true; renderTab(); window.scrollTo(0, 0); },
  focusGo(el) {
    const p = CUR(), l = el.dataset.l, M = modOf(l);
    if (M) { switchLang(l); return; }
    if (!p.langs.includes(l)) return;
    V.lang = l; render();
    const nx = nextLesson(p, l), due = dueList(p.id, l);
    if (due.length >= 5 || !nx) { if (due.length) startSession({ kind: 'review', lang: l, list: due.slice(0, 8), title: 'Opakování' }); else toast('Trasa je projetá – zkus Číst nebo Mluvit.'); return; }
    startSession({ kind: 'lesson', lang: l, unit: nx.unit, li: nx.li, title: `${nx.unit.station} · lekce ${nx.li + 1}` });
  },
  famGoal() {
    openDlg(`<h2>Cíl rodinné výzvy</h2><p class="mut">Kolik XP chcete společně nasbírat za týden? Jedna lekce je zhruba 15–25 XP.</p><div class="seg" id="fgS" style="margin-top:14px">${[300, 600, 1000, 1500, 2500].map(v => `<button data-v="${v}" aria-pressed="${v === (S.family.goal || 600)}">${v} XP</button>`).join('')}</div><div class="acts"><button class="btn" data-act="dlgClose">Hotovo</button></div>`, d => {
      $('#fgS', d).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.family.goal = +b.dataset.v; touch(S.family); $$('#fgS button', d).forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderTab(); });
    }, 'Cíl rodinné výzvy');
  },
  async shareRes() {
    const code = await packCode(resultsObject(), 'JXR', false);
    const text = `Moje výsledky z aplikace ${APP_NAME} – vlož je v aplikaci (Rodina → Vložit výsledky):\n${code}`;
    if (!PWA.embedded && navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    if (await copyText(text)) toast('Zkopírováno – pošlete to rodině.');
    else dlgPrompt('Moje výsledky', text, 'Zkopírujte text a pošlete ho rodině.');
  },
  addRes() {
    openDlg(`<h2>Vložit výsledky</h2><p class="mut">Vložte zprávu s kódem, který vám poslal někdo z rodiny.</p><textarea class="inp" id="arT" rows="4" placeholder="Kód začíná JXR…" style="margin-top:12px" autofocus></textarea><div class="acts"><button class="btn ghost" data-act="dlgClose">Zrušit</button><button class="btn" id="arGo">Vložit</button></div>`, d => {
      $('#arGo', d).onclick = async () => {
        try { const m = $('#arT', d).value.match(/JX[BR][zj][A-Za-z0-9_-]+/); if (!m) throw new Error('Kód nenalezen.'); const r = await unpackCode(m[0]); if (r.kind !== 'JXR') throw new Error('Tohle je kód zálohy – použijte Já → Obnovit.'); const n = mergeResults(r.data); closeDlg(); toast(n ? `Přidáno: ${n} ${plural(n, 'člen', 'členové', 'členů')}.` : 'Žádné nové výsledky.'); renderTab(); }
        catch (e) { toast(e.message || 'Kód nejde načíst.'); }
      };
    }, 'Vložit výsledky');
  },
  clearRemote() { confirmDlg('Smazat výsledky z jiných zařízení?', 'Zmizí jen ze žebříčku na tomto zařízení.', 'Smazat', () => { S.remote = {}; flushLocal(); renderTab(); }); },
  async driveLink(el) { el.disabled = true; try { await Drive.link(); toast('Google Disk je připojený a záloha hotová.'); } catch (e) { toast(driveErr(e)); } renderTab(); },
  async driveNow(el) { el.disabled = true; try { await Drive.auth(false); await Drive.upload(); toast('Zálohováno na Google Disk.'); } catch (e) { toast(driveErr(e)); } renderTab(); },
  async driveRestore(el) { el.disabled = true; try { const n = await Drive.restore(); closeDlg(); toast(n ? `Obnoveno z Disku: ${n} ${plural(n, 'profil', 'profily', 'profilů')}.` : 'Obnoveno – data už byla aktuální.'); render(); } catch (e) { toast(driveErr(e)); el.disabled = false; } },
  driveOff() { confirmDlg('Vypnout zálohu na Disk?', 'Záloha, která už na Disku je, tam zůstane.', 'Vypnout', () => { Drive.unlink(); renderTab(); }); },
  driveSetup: () => dlgDriveSetup(),
  wipe() { confirmDlg('Smazat všechna data?', 'Smažou se všichni členové a jejich postup v tomto zařízení. Bez zálohy to nejde vrátit.', 'Smazat vše', () => { try { localStorage.removeItem(LS_KEY); localStorage.removeItem('jx1:last'); localStorage.removeItem('jx1:fam'); localStorage.removeItem('jx1:famt'); localStorage.removeItem('jx1:shop'); } catch (e) { /* nic */ } location.reload(); }, 'Nechat', true); }
};

Object.assign(ACT, Acct.acts, Uk.acts, typeof Rz !== 'undefined' ? Rz.acts : {}, typeof Pocasi !== 'undefined' ? Pocasi.acts : {}, typeof Upoz !== 'undefined' ? Upoz.acts : {}, typeof Pis !== 'undefined' ? Pis.acts : {}, typeof Prace !== 'undefined' ? Prace.acts : {}, Dk.acts, Kal.acts, Lek.acts, Rec.acts, typeof Fit !== 'undefined' ? Object.assign({}, Fit.acts, FitDech.acts, FitJidlo.acts) : {}, Hledat.acts, MATH.acts, CESTINA.acts, CESTINA_D.acts, DEJEPIS.acts, PRIRODOPIS.acts, OBRAZ.acts, MOTORY.acts, VYZIVA.acts, HODINKY.acts, DOMACI.acts, Shop.acts, Skola.acts, typeof Pz !== 'undefined' ? Pz.acts : {}, typeof Baka !== 'undefined' ? Baka.acts : {});

/* ---------- globální události ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  if (t.matches && t.matches('[data-dlgbg]')) { closeDlg(); return; }
  const s = t.closest && t.closest('[data-say]');
  if (s) { e.preventDefault(); say(s.dataset.say, s.dataset.lang, s.dataset.slow === '1'); return; }
  const a = t.closest && t.closest('[data-act]');
  if (a && !a.disabled && ACT[a.dataset.act]) { e.preventDefault(); ACT[a.dataset.act](a, e); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#dlg').firstChild) { e.preventDefault(); e.stopPropagation(); closeDlg(); } }, true);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'hiName') { e.preventDefault(); ACT.hiName(); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { TTS.stop(); flushLocal(); } else Sync.run(); });
addEventListener('online', () => Sync.run());
BUS.addEventListener('sync', () => {
  if ($('#layer').firstChild || $('#dlg').firstChild) return;
  if (Sync.changed) render(); else if (CUR() && V.tab === 'family') renderTab();
});
BUS.addEventListener('ai', () => { if (CUR() && !$('#layer').firstChild && ['talk', 'read', 'me'].includes(V.tab)) renderTab(); });
BUS.addEventListener('net', () => { if (CUR() && !$('#layer').firstChild) render(); });
BUS.addEventListener('pwa', () => { if (CUR() && !$('#layer').firstChild && (V.tab === 'me' || V.tab === 'route')) renderTab(); });
BUS.addEventListener('backup', () => { if (CUR() && !$('#layer').firstChild && V.tab === 'me') renderTab(); });

/* ---------- start ---------- */
/* osobní odkaz: telefon se připojí k rodině a rovnou se otevře jako daný člen (babička nic nenastavuje) */
async function personalJoin(code, pid, shopRaw) {
  if (!Sync.ready) { toast('Propojení zařízení tady není dostupné.'); return; }
  if (navigator.onLine === false) { toast('Pro připojení je potřeba internet. Otevřete odkaz znovu, až bude signál.'); return; }
  const go = async () => {
    try {
      if (code !== Sync.code) {
        if (Sync.linked) Sync.leave();
        await Sync.join(code, () => dropAuto());
      } else await Sync.run();
    } catch (e) { toast(e.message || 'Připojení se nepovedlo.'); return; }
    /* na přihlášeném zařízení odkaz profil nemění; jinde neotevře toho, kdo má vlastní přihlášení – ten potřebuje heslo nebo nový odkaz od správce */
    await Acct.refresh(); const m = Acct.mine(), ok = !m && Acct.mayOpen(pid), jm = (S.profiles[pid] || {}).name;
    if (ok) setCur(pid); Acct.guard(); V.pick = false;
    if (typeof Live !== 'undefined') Live.start();
    V.lang = 'hub'; V.tab = 'home'; V.after = '';
    render(); window.scrollTo(0, 0);
    const p = CUR();
    toast(m && p ? `Tohle zařízení už je přihlášené – otevřený zůstává profil ${p.name}.` : !ok && jm ? `Profil ${jm} má vlastní přihlášení. Nový odkaz pošle správce rodiny.` : p ? `Hotovo – aplikace je připravená pro: ${p.name}.` : 'Zařízení je připojené k rodině. Vyberte, kdo jste.');
    if (shopRaw) await Shop.fromLink(shopRaw, '');
  };
  if (Sync.linked && code !== Sync.code) confirmDlg('Připojit k jiné rodině?', 'Tenhle telefon je propojený s jinou rodinou. Odkaz ho připojí k nové – profily z obou se spojí.', 'Připojit', go);
  else go();
}
/* odkazy: …#heslo=ODKAZ (přihlášení nebo pozvánka z e-mailu), …#rodina=KÓD (připojit zařízení k rodině), …#nakup=KÓD[.KÓD] (nákupní seznam), …?nakup (zkratka z plochy, upozornění).
   Funguje při otevření aplikace i když už běží a odkaz jen změní adresu. */
function openLinks() {
  /* …#heslo=… z e-mailu: přihlášení odkazem nebo pozvánka do rodiny */
  const hm = location.hash.match(/heslo=([0-9a-f]{64})/);
  if (hm) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* nic */ } Acct.openLink(hm[1]); return; }
  const fm = location.hash.match(/rodina=([0-9A-Za-z-]+)/), sm = location.hash.match(/nakup=([0-9A-Za-z.-]+)/), so = /[?&]nakup\b/.test(location.search), jm = location.hash.match(/[#&]ja=([0-9a-z]+)/), ko = /[?&]skola\b/.test(location.search), uo = /[?&]ukoly\b/.test(location.search), po = /[?&]prace\b/.test(location.search), fo = /[?&]fitness\b/.test(location.search);
  const lo = location.search.match(/[?&]leky(?:=([a-z0-9]+))?(?=&|$)/), vz = location.search.match(/[?&]vzato=([^&]+)/);
  if (fm || sm || so || ko || uo || lo || po || fo) { try { history.replaceState(null, '', location.pathname + (so || ko || uo || lo || po || fo ? '' : location.search)); } catch (e) { /* nic */ } }
  if (lo && !fm) { Lek.open(lo[1] || '', vz ? decodeURIComponent(vz[1]) : ''); return; }
  if (ko && !fm) { Skola.open(); return; }
  if (uo && !fm) { if (CUR()) { V.lang = 'hub'; V.tab = 'ukoly'; render(); } return; }
  if (po && !fm) { if (CUR() && typeof Prace !== 'undefined' && Prace.can()) { V.lang = 'hub'; V.tab = 'prace'; V.prF = ''; render(); } return; }
  if (fo && !fm) { if (CUR() && typeof Fit !== 'undefined' && Acct.can('fitness')) { V.lang = 'hub'; V.tab = 'fitness'; render(); } return; }
  if (fm && jm) { personalJoin(famNorm(fm[1]), jm[1], sm ? sm[1] : ''); return; }
  if (sm) Shop.fromLink(sm[1], fm ? famNorm(fm[1]) : '');
  else if (so) Shop.open();
  if (fm && !sm) {
    const c = famNorm(fm[1]);
    if (!Sync.ready) toast('Propojení zařízení tady není dostupné.');
    else if (c !== Sync.code) { if (!profilesList().length) Sync.join(c).then(() => { toast('Zařízení je připojené k rodině.'); afterJoin(); }).catch(e => toast(e.message)); else dlgSyncJoin(famFmt(c)); }
  }
}
(function boot() {
  loadLocal(); rebuildCustom(); TTS.init(); PWA.init(); Shop.init(); Skola.init(); Acct.init(); Uk.init(); Dk.init(); Lek.init(); if (typeof Tm !== 'undefined') Tm.init(); if (typeof Baka !== 'undefined') Baka.init(); if (typeof Prace !== 'undefined') Prace.init();
  if (!profilesList().length && !/rodina=|nakup=|heslo=/.test(location.hash)) { const np = newProfile({ name: 'Já', color: COLORS[0], age: 'adult', langs: ['de', 'en'], goal: 20 }); np.auto = 1; setCur(np.id); flushLocal(); }
  const last = lsGet('jx1:last'), ps = profilesList();
  if (last && S.profiles[last] && !S.profiles[last].deleted) CURPID = last;
  else if (ps.length === 1) CURPID = ps[0].id;
  const back = Acct.guard();
  if (CUR()) { V.lang = 'hub'; V.tab = 'home'; }
  render();
  if (back && Acct.guardTxt()) toast(Acct.guardTxt());
  openLinks();
  addEventListener('hashchange', openLinks);
  Back.arm();
  if (Sync.linked) Sync.run();
  setInterval(() => { if (document.visibilityState === 'visible') Sync.run(); }, 120000);
  AI.init();
  if (Drive.ready && Drive.linked && navigator.onLine !== false) Drive.load().catch(() => {});
})();
