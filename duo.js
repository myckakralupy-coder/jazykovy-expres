/* Rodinný expres – obrazovka s vlastním zámkem (PIN).
   Obsah i texty dává server až po odemčení (funkce expres_duo), drží se jen v paměti: po zamčení, přepnutí
   do jiné aplikace nebo třech minutách klidu zmizí a v telefonu po nich nic nezůstane.
   Má vlastní vrstvu mimo #layer, ať ji neřeší okna ani živé sledování. */
'use strict';
const Duo = (() => {
  const HOLD = 900, IDLE = 18e4, POLL = 2e4;
  let box = null, pin = '', S = null, U = null, idleT = 0, pollT = 0, sending = 0;
  const acc = () => { const m = typeof Acct !== 'undefined' ? Acct.mine() : null; return m && m.t && Sync.ready && !(Acct.foreign() && CUR().age !== 'adult') ? m : null; };
  const rpc = (act, x, p) => { const m = acc(); return m ? Sync.rpc('expres_duo', { p_login: m.l, p_tok: m.t, p_pin: p === undefined ? pin || null : p, p_do: act, p_x: x || null }) : Promise.resolve(null); };
  const pick = (a, not) => { const b = (a || []).filter(x => x !== not); return b.length ? b[Math.floor(Math.random() * b.length)] : (a || [])[0] || ''; };
  /* krátká slova nezůstanou viset na konci řádku */
  const nb = t => String(t || '').replace(/(^|\s)(\S{1,3}) (?=\S)/g, '$1$2\u00a0');
  const wait = s => (s >= 5400 ? Math.ceil(s / 3600) + ' h' : Math.max(1, Math.ceil(s / 60)) + ' min');

  /* ---------- dny (místní datum jako text, ať se nic neposouvá časovými pásmy) ---------- */
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const add = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
  const diff = (a, b) => Math.round((day(b) - day(a)) / 864e5);
  const today = () => iso(new Date());
  /* do čtyř ráno se nabídne včerejšek – večer patří ke dni, kdy začal */
  const tonight = () => (new Date().getHours() < 4 ? add(today(), -1) : today());
  const monday = s => add(s, -((day(s).getDay() + 6) % 7));
  const fmt = (s, o) => day(s).toLocaleDateString('cs-CZ', o);
  const WD = ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota', 'neděle'];
  const MS = ['led', 'úno', 'bře', 'dub', 'kvě', 'čvn', 'čvc', 'srp', 'zář', 'říj', 'lis', 'pro'];
  const monName = m => { const t = day(m + '-01').toLocaleDateString('cs-CZ', { month: 'long', year: 'numeric' }); return t.charAt(0).toUpperCase() + t.slice(1); };

  /* ---------- vrstva přes celou obrazovku ---------- */
  function layer(cls, html) {
    if (!box) {
      box = document.createElement('div'); box.id = 'duo'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      box.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-d]'); if (b && !b.disabled && ACTS[b.dataset.d]) ACTS[b.dataset.d](b); });
      document.body.appendChild(box); document.body.style.overflow = 'hidden'; touch();
    }
    box.className = 'duo ' + cls; box.innerHTML = html;
    return box;
  }
  function close() {
    $$('.duoburst').forEach(x => x.remove()); clearTimeout(idleT); clearInterval(pollT); pin = ''; S = null; U = null; P = null;
    if (!box) return; box.innerHTML = ''; box.remove(); box = null;
    document.body.style.overflow = $('#layer').firstChild || $('#dlg').firstChild ? 'hidden' : '';
  }
  function touch() { clearTimeout(idleT); if (box) idleT = setTimeout(close, IDLE); }
  /* krok zpět (tlačítko Zpět v telefonu, Esc): z rozdělaného zápisu na den, jinak zamknout */
  function back() { if (S && U && (U.mode || U.set || U.many)) { if (U.many && U.many.busy) return; if (!U.mode) U.many = null; U.mode = ''; U.set = false; draw(); } else close(); }

  /* ---------- PIN ---------- */
  let P = null; /* rozdělané zadávání: { t: nadpis, v: číslice, msg, go: co s nimi, forgot } */
  function pad(o) {
    P = Object.assign({ v: '', msg: '' }, o);
    layer('pin', `<div class="duopin"><b class="duot">${esc(P.t)}</b><div class="duodots" aria-live="polite"></div><p class="duomsg" role="alert"></p>
      <div class="duokeys">${['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(n => `<button data-d="key" data-v="${n}">${n}</button>`).join('')}<button data-d="del" aria-label="Smazat číslici">⌫</button><button data-d="key" data-v="0">0</button><button data-d="ok" class="ok" aria-label="Potvrdit">${ic('check')}</button></div>
      <div class="row duopf">${P.forgot ? '<button class="link" data-d="forgot">Zapomenutý PIN</button>' : ''}<button class="link" data-d="close">Zavřít</button></div></div>`);
    dots();
  }
  function dots() {
    const d = $('.duodots', box); d.innerHTML = P.v ? '<i></i>'.repeat(P.v.length) : '<i class="e"></i>'; d.setAttribute('aria-label', P.v ? `Zadáno číslic: ${P.v.length}` : 'Zatím nic');
    $('.duomsg', box).textContent = P.msg; $('[data-d=ok]', box).disabled = P.v.length < 4 || P.busy;
  }
  async function padOk() {
    if (!P || P.busy || P.v.length < 4) return;
    P.busy = true; dots(); const p = P; let r;
    try { r = await p.go(p.v); } catch (e) { r = { err: 'net' }; }
    if (P !== p || !box) return;
    p.busy = false; if (r === true) return; /* postaral se sám */
    if (!r) { close(); return; }
    p.v = ''; p.msg = errTxt(r); dots(); const w = $('.duopin', box); w.classList.remove('no'); void w.offsetWidth; w.classList.add('no');
  }
  const errTxt = r => (r.err === 'bad' ? `To není ono.${r.left < 4 ? ` Zbývá ${r.left} ${plural(r.left, 'pokus', 'pokusy', 'pokusů')}.` : ''}` : r.err === 'locked' ? `Moc pokusů. Zkuste to za ${wait(r.wait)}.` : r.err === 'net' ? 'Teď to nejde, zkontrolujte připojení.' : r.err === 'pin' ? 'PIN má mít 4 až 8 číslic.' : r.msg || 'Nepovedlo se, zkuste to znovu.');
  function padOpen(msg) {
    pad({ t: 'PIN', forgot: true, msg: msg || '', go: async v => {
      const r = await rpc('open', null, v); if (!r || r.err) return r;
      if (r.st === 'choose') { padNew(v); return true; }
      pin = v; enterIn(r); return true;
    } });
  }
  /* nový PIN dvakrát po sobě; old = kód z pozvánky nebo dosavadní PIN */
  function padNew(old, then) {
    pad({ t: 'Zvolte si vlastní PIN', msg: '', go: async a => {
      if (a === old) return { err: 'x', msg: 'Zvolte si jiný, než je tenhle.' };
      pad({ t: 'Ještě jednou', msg: '', go: async b => {
        if (a !== b) { padNew(old, then); P.msg = 'Nebylo to stejné. Zkuste to znovu.'; dots(); return true; }
        const r = await rpc('pin', { pin: a }, old); if (!r || r.err) return r;
        pin = a; enterIn(r); if (then) then(); return true;
      } }); return true;
    } });
  }
  /* první nastavení a zapomenutý PIN: heslem k účtu */
  function formNew() {
    const m = acc(); if (!m) { close(); return; }
    layer('pin', `<form class="duopin duof" id="duoF"><b class="duot">Nový PIN</b>
      <label for="duoH">Heslo k účtu ${esc(Acct.showL(m.l))}</label><input class="inp" id="duoH" type="password" autocomplete="current-password" required>
      <label for="duoA">PIN (4 až 8 číslic)</label><input class="inp" id="duoA" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="off" required>
      <label for="duoB">PIN ještě jednou</label><input class="inp" id="duoB" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="off" required>
      <p class="duomsg" role="alert"></p><div class="row duopf"><button class="btn ghost" type="button" data-d="close">Zavřít</button><button class="btn" id="duoS">Uložit</button></div></form>`);
    const f = $('#duoF', box), msg = t => { $('.duomsg', box).textContent = t; };
    f.onsubmit = async e => {
      e.preventDefault(); const h = $('#duoH', f).value, a = $('#duoA', f).value, b = $('#duoB', f).value, s = $('#duoS', f);
      if (!/^\d{4,8}$/.test(a)) { msg('PIN má mít 4 až 8 číslic.'); return; } if (a !== b) { msg('PINy nejsou stejné.'); return; }
      s.disabled = true; msg('Ověřuji…'); let r;
      try { const k = await Acct._.keys(m.l, h); r = await rpc('reset', { pin: a, ver: k.ver }, null); } catch (x) { r = { err: 'net' }; }
      if (!box || !f.isConnected) return; s.disabled = false;
      if (!r) { close(); return; } if (r.err) { msg(r.err === 'bad' ? 'Heslo nesouhlasí.' + (r.left < 4 ? ` Zbývá ${r.left} ${plural(r.left, 'pokus', 'pokusy', 'pokusů')}.` : '') : errTxt(r)); return; }
      pin = a; enterIn(r);
    };
    setTimeout(() => { const i = $('#duoH'); if (i) i.focus(); }, 50);
  }
  async function open() {
    if (box || !acc()) return;
    let r; try { r = await rpc('open', null, null); } catch (e) { return; }
    if (!r || box || document.visibilityState !== 'visible') return;
    try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) { /* nic */ }
    if (r.err === 'locked') padOpen(errTxt(r)); else if (r.st === 'new') formNew(); else padOpen();
  }
  /* u „ne“ se nikdo neptá: přišel s tím ten, kdo to zapsal (jde opravit v záznamu) */
  const fix = r => { if (r && r.marks) r.marks.forEach(x => { if (!x.y && !x.i) x.i = x.b; }); return r; };
  function enterIn(r) {
    P = null; S = fix(r); U = { tab: 'cal', d: tonight(), m: '', mode: '', per: 'r', msg: '' }; U.m = U.d.slice(0, 7); U.q = pick(T().ask);
    clearInterval(pollT); pollT = setInterval(poll, POLL); draw();
  }
  /* druhý telefon mezitím něco zapsal */
  async function poll() { if (!S || !S.me.joined || sending || U.set === 'why' || document.visibilityState !== 'visible') return; let r; try { r = await rpc('open'); } catch (e) { return; } if (S && !sending) take(r); }
  function take(r) {
    if (!r) { close(); return false; } if (!box) return false;
    if (r.err === 'bad' || r.err === 'locked') { pin = ''; S = null; U = null; clearInterval(pollT); padOpen(errTxt(r)); return false; }
    if (r.err) { U.msg = r.err === 'full' ? 'Na jeden den už je toho zapsáno dost.' : r.err === 'future' ? 'Budoucnost se zapisovat nedá.' : errTxt(r); draw(); return false; }
    fix(r); const same = JSON.stringify([S.marks, S.me, S.other, S.txt.why]) === JSON.stringify([r.marks, r.me, r.other, r.txt.why]); S = r; if (!same) draw(); return true;
  }
  async function send(act, x, undo) {
    sending++; U.msg = ''; let r;
    try { r = await rpc(act, x); } catch (e) { r = { err: 'net' }; } finally { sending--; }
    if (!S) return false; if (!r || r.err) { if (undo) undo(); if (r && r.err === 'net') { U.msg = 'Neuložilo se – zkontrolujte připojení a zkuste to znovu.'; draw(); return false; } }
    return take(r);
  }

  /* ---------- obrazovka ---------- */
  const T = () => S.txt, whyOn = () => T().why.filter(w => !w.h), WHY = k => T().why.find(x => x.k === k) || T().why[T().why.length - 1];
  const of = d => S.marks.filter(x => x.d === d);
  const face = x => x.f || (x.y ? T().y.faces[0] : WHY(x.w).e);
  const name = l => (l === 'oba' ? T().ini.both : Acct.showL(l));
  /* kresby posílá server (jen obrázek, bez skriptů) */
  const svg = (x, t) => { const h = String(x || ''); return /^<svg[\s>]/.test(h) && !/<script|\son\w+\s*=/i.test(h) ? h.replace(/@@T@@/g, esc(t || '')) : ''; };
  const heads = l => (l === 'oba' ? Object.keys(T().ini.who) : [l]).map(x => svg((T().heads || {})[T().ini.who[x]])).join('');
  function draw() {
    if (!box || !S) return;
    const isNew = !$('.duosc', box);
    if (isNew) layer('in', `<div class="duob"><h1 class="duovh">${esc(T().title)}</h1><div class="duosc" data-s="idle" data-r="1">${svg(T().art, T().title) || `<div class="duoalt" aria-hidden="true"><b>${esc(T().title)}</b><span class="duohs">${heads('oba')}</span></div>`}</div><div class="duotop"><button class="duoi" data-d="set" data-k="set" aria-label="Nastavení">${ic('cog')}</button><button class="duolock" data-d="close" aria-label="Zamknout">${ic('lock')}<span>Zamknout</span></button></div><div class="duow" id="duoW"></div></div>`);
    if (isNew && svg(T().bg)) $('.duob', box).style.setProperty('--duobg', `url("data:image/svg+xml,${encodeURIComponent(svg(T().bg))}")`);
    const W = $('#duoW', box), a = document.activeElement, k = a && box.contains(a) && a.dataset ? a.dataset.k : '';
    W.innerHTML = !S.me.joined ? invHTML() : U.set === 'why' ? whyHTML() : U.set ? setHTML() : `<div class="duotabs" role="tablist">${T().tabs.map((t, i) => `<button role="tab" data-d="tab" data-v="${i ? 'st' : 'cal'}" data-k="t${i}" aria-selected="${(U.tab === 'st') === !!i}">${esc(t)}</button>`).join('')}</div>${U.tab === 'st' ? statHTML() : calHTML()}`;
    scene();
    if (k) { const f = $(`[data-k="${k}"]`, box); if (f) f.focus({ preventScroll: true }); }
    if (U.tab === 'st' && !U.set) requestAnimationFrame(() => { const n = box && $('.duoneed', box); if (n) n.style.transform = `rotate(${n.dataset.r}deg)`; });
  }
  /* stav kresby: podle vybraného dne, u statistik podle skóre */
  function scene() {
    const c = $('.duosc', box); if (!c) return; let v = 'idle', r = 1;
    if (!S.me.joined) v = 'join';
    else if (U.set || (U.many && U.tab !== 'st' && U.mode !== 'why')) v = U.many && U.many.ok ? 'yes' : 'idle';
    else if (U.tab === 'st') { const o = calc(U.per); v = !o.n ? 'idle' : o.rate >= 60 ? 'yes' : o.rate < 20 ? 'no' : 'idle'; }
    else if (U.mode === 'why') v = 'no';
    else { const ms = of(U.d), x = ms.find(m => m.id === U.last) || ms[ms.length - 1]; if (x) { v = x.y ? 'yes' : WHY(x.w).s || WHY(x.w).k; r = 1 + [...x.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 2; } }
    const key = v + r + (U.hop || 0); if (c.dataset.key === key) return;
    c.dataset.s = ''; void c.offsetWidth; c.dataset.r = r; c.dataset.s = v; c.dataset.key = key;
  }
  const invHTML = () => `<section class="duoc duoinv"><h2 class="duofun">${esc(name(S.other ? S.other.login : ''))} ${esc(T().inv.ask)}</h2><p>${esc(T().inv.what)}</p>${U.msg ? `<p class="duowarn" role="alert">${esc(U.msg)}</p>` : ''}<div class="duoacts"><button class="duobtn y" data-d="join">${esc(T().inv.yes)}</button><button class="duobtn" data-d="close">${esc(T().inv.no)}</button></div></section>`;
  function setHTML() {
    return `<section class="duoc"><h2 class="duofun">Nastavení</h2>${U.ok ? `<p class="duook">${ic('check')} ${esc(U.ok)}</p>` : ''}<p class="duom">Po zavření, přepnutí do jiné aplikace nebo třech minutách klidu se sekce sama zamkne. V telefonu z ní nic nezůstává.</p>
      <div class="duoset"><button class="duobtn" data-d="wEd">Upravit důvody</button><button class="duobtn" data-d="chpin">Změnit PIN</button>${S.other ? `<button class="duobtn" data-d="leave">${U.sure ? 'Opravdu odpojit?' : 'Odpojit společný kalendář'}</button>` : ''}<button class="duobtn g" data-d="set">Zpět</button></div>${U.sure ? '<p class="duom">Každý pak uvidí jen to, co zapsal sám. Propojit se jde kdykoli znovu.</p>' : ''}</section>`;
  }

  /* vlastní důvody: rozepsaný seznam je v U.wl */
  const whyHTML = () => `<section class="duoc"><h2 class="duofun">Důvody</h2><p class="duom">Smajlík i text jde přepsat. U starších záznamů se změní taky, smazaný důvod u nich zůstane.</p>${U.msg ? `<p class="duowarn" role="alert">${esc(U.msg)}</p>` : ''}
      <div class="duowl2">${U.wl.map((w, i) => `<div class="row"><input class="inp duoem" data-w="${i}" data-f="e" data-k="we${i}" maxlength="12" value="${esc(w.e)}" aria-label="Smajlík"><input class="inp grow" data-w="${i}" data-f="t" data-k="wt${i}" maxlength="40" value="${esc(w.t)}" placeholder="Nový důvod" aria-label="Důvod"><button class="duoi" data-d="wRm" data-v="${i}" aria-label="Smazat důvod ${esc(w.t)}">${ic('trash')}</button></div>`).join('')}</div>
      ${U.wl.length < 20 ? `<button class="link" data-d="wAdd">${ic('plus')} Přidat důvod</button>` : ''}<div class="duoacts"><button class="duobtn" data-d="wX">Zrušit</button><button class="duobtn y" data-d="wOk">Uložit</button></div></section>`;

  /* ---------- kalendář ---------- */
  const badge = i => (i ? `<span class="duodi ${i === 'oba' ? 'o' : esc(T().ini.who[i] || '')}">${i === 'oba' ? '♥' : esc(name(i).charAt(0))}</span>` : '');
  function calHTML() {
    const o = S.other, start = monday(U.m + '-01'), end = iso(new Date(+U.m.slice(0, 4), +U.m.slice(5), 0, 12)), n = Math.ceil((diff(start, end) + 1) / 7) * 7, t = today();
    const cells = Array.from({ length: n }, (_, i) => add(start, i)).map(d => {
      if (d.slice(0, 7) !== U.m) return '<span></span>';
      const ms = of(d), y = ms.some(x => x.y), sh = ms.length > 2 ? ms.filter(x => x.y === y).slice(0, 1) : ms, by = [...new Set(ms.map(x => x.i).filter(Boolean))], b = by.length > 1 ? 'oba' : by[0];
      const lab = `${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}${ms.length ? ': ' + ms.map(x => (x.y ? T().y.lab : `${T().n.lab}, ${WHY(x.w).t}`) + (x.i ? `, ${T().ini.by} ${name(x.i)}` : '')).join('; ') : ''}`;
      return `<button class="duodc${ms.length ? (y ? ' y' : ' n') : ''}${d === t ? ' duotd' : ''}" data-d="day" data-v="${d}" data-k="${d}" aria-pressed="${U.many ? U.many.days.includes(d) : d === U.d}" aria-label="${esc(lab)}"${d > t ? ' disabled' : ''}><span class="duodn">${+d.slice(8)}</span>${ms.length ? `<span class="duode${sh.length > 1 ? ' two' : ''}">${sh.map(x => esc(face(x))).join('')}</span>${ms.length > 2 ? `<span class="duodx">${ms.length}×</span>` : ''}${badge(b)}` : ''}</button>`;
    }).join('');
    const mm = S.marks.filter(x => x.d.slice(0, 7) === U.m), y = mm.filter(x => x.y).length, who = Object.keys(T().ini.who).concat('oba');
    const cal = `<section class="duoc"><div class="duomh"><button class="duoi" data-d="mon" data-v="-1" data-k="m-" aria-label="Předchozí měsíc">${ic('back')}</button><h2 class="duofun" aria-live="polite">${esc(monName(U.m))}</h2><button class="duoi" data-d="mon" data-v="1" data-k="m+" aria-label="Další měsíc"${U.m >= t.slice(0, 7) ? ' disabled' : ''}>${ic('next')}</button></div>
      <div class="duodg" role="group" aria-label="${esc(monName(U.m))}">${['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'].map(x => `<span class="duodw" aria-hidden="true">${x}</span>`).join('')}${cells}</div>
      ${mm.length ? `<p class="duosum"><span class="duoky"></span>${esc(T().st.y)} <b>${y}×</b><span class="duokn"></span>${esc(T().st.n)} <b>${mm.length - y}×</b></p>${mm.some(x => x.i) ? `<p class="duosum sm">${esc(T().ini.by)}: ${who.map(i => `${badge(i)} ${esc(name(i))}`).join(' ')}</p>` : ''}` : ''}${U.many ? '' : `<button class="link" data-d="many" data-k="many">${ic('plus')} Zapsat víc dní najednou</button>`}</section>`;
    if (U.many) return cal + manyHTML();
    return `${o && !o.joined ? `<section class="duoc duoinvc"><p><b>${esc(name(o.login))} ${esc(T().inv.wait)}</b> ${o.code ? esc(T().inv.how) : ''}</p>${o.code ? `<p class="duocode" aria-label="Kód ${esc(o.code.split('').join(' '))}">${esc(o.code.slice(0, 3))} ${esc(o.code.slice(3))}</p>` : ''}<p class="duom">${esc(T().inv.note)}</p></section>` : ''}
      ${dayHTML()}${cal}`;
  }
  /* víc dní najednou: klepáním v kalendáři se vyberou dny a zapíšou se stejně */
  const nDays = n => `${n} ${plural(n, 'den', 'dny', 'dní')}`;
  function manyHTML() {
    const t = T(), m = U.many, n = m.days.length, off = n && !m.busy ? '' : ' disabled', back = `<button class="link" data-d="${U.mode ? 'cancel' : 'manyX'}"${m.busy ? ' disabled' : ''}>${U.mode ? 'Zpět' : 'Hotovo'}</button>`;
    const head = `<h2 class="duodh" aria-live="polite">${m.busy ? `Zapisuji ${m.done} z ${m.all}…` : n ? `Vybráno: ${nDays(n)}` : 'Klepněte v kalendáři na dny'}</h2>${U.msg ? `<p class="duowarn" role="alert">${esc(U.msg)}</p>` : ''}`;
    const ok = m.ok && !m.busy ? `<p class="duook duomid">${ic('check')} ${esc(m.ok)}</p>${m.ids.length ? '<button class="link" data-d="manyU">Vrátit</button>' : ''}` : '';
    if (U.mode === 'why') return `<section class="duoc duoday">${head}<p class="duoq">${esc(t.n.why)}</p><div class="duowhy">${whyOn().map(w => `<button data-d="why" data-v="${esc(w.k)}" data-k="w${esc(w.k)}"${off}><span aria-hidden="true">${esc(w.e)}</span>${esc(w.t)}</button>`).join('')}</div><button class="link" data-d="wEd">Upravit důvody</button> ${back}</section>`;
    if (U.mode === 'who') return `<section class="duoc duoday">${head}${whoHTML('')}<button class="link" data-d="ini" data-v="">Nevyplňovat</button> ${back}</section>`;
    return `<section class="duoc duoday">${head}${ok}${n ? '' : '<p class="duom">Měsíce jde přepínat, výběr zůstane.</p>'}
      <div class="duoacts"><button class="duobtn y" data-d="yes" data-k="yes"${off}><span aria-hidden="true">${esc(t.y.faces[0])}</span>${esc(t.y.btn)}</button><button class="duobtn n" data-d="no" data-k="no"${off}><span aria-hidden="true">${esc(t.n.faces[0])}</span>${esc(t.n.btn)}</button></div>${back}</section>`;
  }
  /* zapisuje se po jednom; co se nepovede, zůstane vybrané */
  async function runMany(list, act) {
    const m = U.many, left = []; let full = 0, net = 0; m.busy = true; m.done = 0; m.all = list.length; m.ok = ''; U.mode = ''; U.msg = ''; const done = []; sending++; draw();
    try {
      for (const x of list) {
        let r = null; if (!net) { try { r = await rpc(act, act === 'del' ? { id: x.id } : { id: x.id, d: x.d, y: x.y, w: x.w || null, f: x.f, i: x.i || null }); } catch (e) { net = 1; } }
        if (!S || !U || U.many !== m) return;
        if (net) { left.push(x); continue; }
        if (!r || r.err === 'bad' || r.err === 'locked') { take(r); return; }
        if (r.err) { if (r.err === 'full') full++; left.push(x); } else { S = fix(r); done.push(x); }
        m.done++; const h = $('.duoday .duodh', box); if (h) h.textContent = `Zapisuji ${m.done} z ${m.all}…`;
      }
    } finally { sending--; m.busy = false; }
    if (act === 'del') { m.ids = left; m.ok = left.length ? '' : 'Vráceno.'; m.days = [...new Set(done.map(x => x.d))]; }
    else { m.ids = done; m.days = left.map(x => x.d); m.ok = done.length ? `Zapsáno: ${nDays(done.length)}.` : ''; }
    if (net) U.msg = `${nDays(left.length)} se nepovedlo uložit. Zkontrolujte připojení a zkuste to znovu.`; else if (full) U.msg = 'Na některé dny už je toho zapsáno dost. Zůstaly vybrané.';
    if (act === 'put' && done.length && done[0].y) { U.hop = (U.hop || 0) + 1; burst(done[0].f); }
    draw();
  }
  const many = o => { const t = Date.now(); runMany(U.many.days.slice().sort().map((d, n) => { const x = mk(Object.assign({ d }, o())); x.t = t + n; return x; }), 'put'); };
  const whoHTML = sel => `<p class="duoq">${esc(T().ini.q)}</p><div class="duoini" role="group" aria-label="${esc(T().ini.q)}">${Object.keys(T().ini.who).concat('oba').map(i => `<button data-d="ini" data-v="${esc(i)}" data-k="i${esc(i)}" aria-pressed="${sel === i}"><span class="duohs">${heads(i)}</span>${esc(name(i))}</button>`).join('')}</div>`;
  function dayHTML() {
    const ms = of(U.d), t = T(), h = fmt(U.d, { weekday: 'long', day: 'numeric', month: 'long' }), head = `<h2 class="duodh">${esc(h.charAt(0).toUpperCase() + h.slice(1))}${U.d === today() ? ' <span>dnes</span>' : U.d === add(today(), -1) ? ' <span>včera</span>' : ''}</h2>`;
    const two = `<div class="duoacts"><button class="duobtn y" data-d="yes" data-k="yes"><span aria-hidden="true">${esc(t.y.faces[0])}</span>${esc(t.y.btn)}</button><button class="duobtn n" data-d="no" data-k="no"><span aria-hidden="true">${esc(t.n.faces[0])}</span>${esc(t.n.btn)}</button></div>`;
    const warn = U.msg ? `<p class="duowarn" role="alert">${esc(U.msg)}</p>` : '';
    if (U.mode === 'why') return `<section class="duoc duoday" id="duoD">${head}<p class="duoline"><span aria-hidden="true">${esc(U.face)}</span> ${esc(nb(U.line))}</p><p class="duoq">${esc(t.n.why)}</p><div class="duowhy">${whyOn().map(w => `<button data-d="why" data-v="${esc(w.k)}" data-k="w${esc(w.k)}"><span aria-hidden="true">${esc(w.e)}</span>${esc(w.t)}</button>`).join('')}</div><button class="link" data-d="wEd">Upravit důvody</button> <button class="link" data-d="cancel">Zpět</button></section>`;
    const show = U.mode === 'done' && ms.find(x => x.id === U.last);
    const top = show ? `${U.line ? `<p class="duoline" aria-live="polite"><span aria-hidden="true">${esc(face(show))}</span> ${esc(nb(U.line))}</p>` : ''}${show.y || U.edit ? whoHTML(show.i) : ''}${show.y ? `<div class="duofaces" role="group" aria-label="Smajlík">${t.y.faces.map(f => `<button data-d="face" data-v="${esc(f)}" data-k="f${esc(f)}" aria-pressed="${f === face(show)}" aria-label="Smajlík ${esc(f)}">${esc(f)}</button>`).join('')}</div>` : ''}` : '';
    const rows = ms.map(x => `<li${show && show.id === x.id ? ' class="on"' : ''}><button class="duorw" data-d="edit" data-v="${esc(x.id)}" data-k="r${esc(x.id)}" aria-label="Upravit záznam"><span class="duore" aria-hidden="true">${esc(face(x))}</span><span class="grow"><b>${esc(x.y ? t.y.lab : t.n.lab)}</b>${x.y ? '' : `, ${esc(low1(WHY(x.w).t))}`}<small>${x.i ? `${esc(t.ini.by)}: ${esc(name(x.i))}<br>` : ''}zapsáno: ${esc(name(x.b))}, ${new Date(x.t).toLocaleString('cs-CZ', iso(new Date(x.t)) === x.d ? { hour: 'numeric', minute: '2-digit' } : { day: 'numeric', month: 'numeric', hour: 'numeric', minute: '2-digit' })}</small></span></button><button class="duoi" data-d="rm" data-v="${esc(x.id)}" aria-label="Smazat záznam">${ic('trash')}</button></li>`).join('');
    return `<section class="duoc duoday" id="duoD">${head}${warn}${top}${rows ? `<ul class="duorows">${rows}</ul>` : ''}${ms.length ? (U.more ? two : `<button class="link" data-d="more" data-k="more">${ic('plus')} Přidat další záznam</button>`) : `<p class="duoline">${esc(nb(U.q))}</p>${two}`}${U.undo ? '<p class="duom">Záznam je smazaný. <button class="link" data-d="undo">Vrátit</button></p>' : ''}</section>`;
  }
  const low1 = x => x.charAt(0).toLowerCase() + x.slice(1);
  /* smajlíci vyletí přes obrazovku */
  function burst(f) {
    try { if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) { /* nic */ }
    const b = document.createElement('div'); b.className = 'duoburst'; b.setAttribute('aria-hidden', 'true'); const all = [f, f, f].concat(T().y.faces);
    for (let i = 0; i < 34; i++) { const s = document.createElement('span'); s.textContent = all[i % all.length]; s.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;font-size:${(20 + Math.random() * 26).toFixed(0)}px;--x:${(Math.random() * 120 - 60).toFixed(0)}px;--y:${(-55 - Math.random() * 50).toFixed(0)}vh;--r:${(Math.random() * 240 - 120).toFixed(0)}deg;animation-delay:${(Math.random() * .45).toFixed(2)}s;animation-duration:${(1.5 + Math.random() * 1.1).toFixed(2)}s`; b.appendChild(s); }
    document.body.appendChild(b); setTimeout(() => b.remove(), 3200);
  }

  /* ---------- statistiky ---------- */
  function period(per) { const t = today(); return per === 'm' ? [t.slice(0, 7) + '-01', t] : per === 'r' ? [t.slice(0, 4) + '-01-01', t] : ['0000-01-01', t]; }
  function calc(per) {
    const [a, b] = period(per), ms = S.marks.filter(x => x.d >= a && x.d <= b), ys = ms.filter(x => x.y), yd = [...new Set(ys.map(x => x.d))].sort(), t = today();
    const o = { n: ms.length, y: ys.length, no: ms.length - ys.length, rate: ms.length ? Math.round(ys.length / ms.length * 100) : 0 };
    o.last = yd.length ? diff(yd[yd.length - 1], t) : null;
    /* nejdelší pauza = dny bez záznamu „ano“ mezi dvěma záznamy; ta poslední ještě běží */
    o.gap = 0; o.run = 0; yd.forEach((d, i) => { const g = diff(d, yd[i + 1] || t) - (yd[i + 1] ? 1 : 0); if (g > o.gap) { o.gap = g; o.gapNow = !yd[i + 1]; } });
    const wk = [...new Set(yd.map(monday))]; let r = 0; wk.forEach((w, i) => { r = i && diff(wk[i - 1], w) === 7 ? r + 1 : 1; o.run = Math.max(o.run, r); });
    const top = (list, key) => { const c = {}; list.forEach(x => { const k = key(x); c[k] = (c[k] || 0) + 1; }); return Object.entries(c).sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1))[0] || null; };
    o.wd = top(ys, x => (day(x.d).getDay() + 6) % 7); o.mon = top(ys, x => x.d.slice(0, 7));
    o.why = T().why.map(w => ({ w, n: ms.filter(x => !x.y && WHY(x.w).k === w.k).length })).filter(x => x.n || !x.w.h).sort((p, q) => q.n - p.n);
    /* kdo s tím přišel a jak to dopadlo */
    o.ini = Object.keys(T().ini.who).concat('oba').map(i => { const q = ms.filter(x => x.i === i), y = q.filter(x => x.y).length; return { i, y, n: q.length - y, s: q.length, r: q.length ? Math.round(y / q.length * 100) : 0 }; });
    o.b = buckets(per, ms); return o;
  }
  function buckets(per, ms) {
    const t = today(), out = [], put = (lab, full, f) => { const q = ms.filter(f); out.push({ lab, full, y: q.filter(x => x.y).length, n: q.filter(x => !x.y).length }); };
    if (per === 'm') {
      const m = t.slice(0, 7), end = iso(new Date(+m.slice(0, 4), +m.slice(5), 0, 12));
      for (let a = m + '-01'; a <= end;) { const z = add(monday(a), 6) > end ? end : add(monday(a), 6), s = a; put(+s.slice(8) === +z.slice(8) ? `${+s.slice(8)}.` : `${+s.slice(8)}.–${+z.slice(8)}.`, `${+s.slice(8)}. – ${fmt(z, { day: 'numeric', month: 'long' })}`, x => x.d >= s && x.d <= z); a = add(z, 1); }
      return out;
    }
    const ys = [...new Set(ms.map(x => +x.d.slice(0, 4)))].sort(), y0 = ys.length ? ys[0] : +t.slice(0, 4), y1 = +t.slice(0, 4);
    if (per === 'v' && y1 > y0) { for (let y = y0; y <= y1; y++) put(String(y), 'rok ' + y, x => x.d.slice(0, 4) === String(y)); return out; }
    for (let m = 0; m < 12; m++) { const k = `${y1}-${String(m + 1).padStart(2, '0')}`; put(MS[m], monName(k), x => x.d.slice(0, 7) === k); }
    return out;
  }
  /* budík s ručičkou: pět pásem */
  function meter(rate) {
    const z = T().st.ver.slice().reverse(), P2 = (r, a) => [130 + r * Math.cos(Math.PI * (1 - a)), 122 - r * Math.sin(Math.PI * (1 - a))].map(v => v.toFixed(1)).join(' ');
    const arc = (i, r0, r1) => { const a = i / 5 + .006, b = (i + 1) / 5 - .006; return `M${P2(r1, a)}A${r1} ${r1} 0 0 1 ${P2(r1, b)}L${P2(r0, b)}A${r0} ${r0} 0 0 0 ${P2(r0, a)}Z`; };
    const on = Math.min(4, Math.floor(rate / 20));
    return `<svg class="duogau" viewBox="0 0 260 138" role="img" aria-label="${esc(`${T().st.meter}: ${rate} %, ${z[on][2]}`)}">${z.map((x, i) => `<path d="${arc(i, 70, 92)}" class="duogz${i === on ? ' on' : ''}" style="--i:${i}"/><text x="${P2(109, i / 5 + .1).split(' ')[0]}" y="${(+P2(109, i / 5 + .1).split(' ')[1] + 7).toFixed(1)}" text-anchor="middle" font-size="${i === on ? 25 : 19}" opacity="${i === on ? 1 : .6}">${x[1]}</text>`).join('')}<g transform="translate(130 122)"><g class="duoneed" data-r="${(rate * 1.8 - 90).toFixed(1)}"><path d="M-6 0 0-80 6 0Z"/></g><circle r="11"/><circle r="4.500" class="duoc2"/></g></svg>`;
  }
  function statHTML() {
    const t = T().st, per = U.per, o = calc(per), seg = `<div class="duoseg" role="group" aria-label="Období">${['m', 'r', 'v'].map((p, i) => `<button data-d="per" data-v="${p}" data-k="p${p}" aria-pressed="${p === per}">${esc(t.per[i])}</button>`).join('')}</div>`;
    if (!o.n) return `${seg}<section class="duoc duohero"><span class="duobig" aria-hidden="true">${esc(t.none[0])}</span><h2 class="duofun">${esc(t.none[1])}</h2><p class="duom">${esc(t.none[2])}</p></section>`;
    const v = t.ver.find(x => o.rate >= x[0]), last = o.last == null ? '–' : o.last === 0 ? 'dnes' : o.last === 1 ? 'včera' : `před ${o.last} dny`;
    const max = Math.max(1, ...o.b.map(x => x.y + x.n)), step = max <= 4 ? 1 : max <= 8 ? 2 : max <= 20 ? 5 : max <= 50 ? 10 : Math.ceil(max / 40) * 10, hi = Math.ceil(max / step) * step, ticks = Array.from({ length: hi / step + 1 }, (_, i) => i * step);
    const many = per === 'v' && o.b[0].full.startsWith('rok'), ct = per === 'm' ? t.chart.m : many ? t.chart.v : t.chart.r, wm = Math.max(1, ...o.why.map(x => x.n)), H = 150, pil = hi <= 16, uh = H / hi;
    /* sloupec: do šestnácti záznamů po jednom dílku, pak plný */
    const col = b => (pil ? ['y', 'n'].map(c => `<i class="${c} duopl" style="height:${uh.toFixed(2)}px"></i>`.repeat(b[c])).join('') : ['y', 'n'].map(c => (b[c] ? `<i class="${c}" style="height:${(b[c] * uh - (b.y && b.n ? 1 : 0)).toFixed(1)}px"></i>` : '')).join(''));
    const rec = [[t.run, o.run ? `${o.run} ${plural(o.run, 'týden', 'týdny', 'týdnů')} v řadě` : '–'], [t.gap, o.y ? (o.gap ? `${o.gap} ${plural(o.gap, 'den', 'dny', 'dní')}${o.gapNow ? ' a běží dál' : ''}` : 'žádná') : '–'], [t.day, o.wd ? `${WD[o.wd[0]]} (${o.wd[1]}×)` : '–']].concat(per === 'm' ? [] : [[t.max, o.mon ? `${low1(monName(o.mon[0]))} (${o.mon[1]}×)` : '–']]);
    const im = Math.max(1, ...o.ini.map(x => x.s)), best = o.ini.filter(x => x.s > 1).sort((a, b) => b.r - a.r)[0];
    return `${seg}<section class="duoc duohero"><h3>${esc(t.meter)}</h3>${meter(o.rate)}<p class="duorate"><b>${o.rate} %</b></p><h2 class="duofun">${esc(v[2])}</h2></section>
      <div class="duotiles"><div><small>${esc(t.y)}</small><b>${o.y}×</b></div><div><small>${esc(t.n)}</small><b>${o.no}×</b></div><div><small>${esc(t.last)}</small><b class="w">${last}</b></div></div>
      <section class="duoc"><h3>${esc(T().ini.stT)}</h3>${best || o.ini.some(x => x.s) ? `<ul class="duowho">${o.ini.map(x => `<li><span class="duohs" aria-hidden="true">${heads(x.i)}</span><span class="grow"><span class="duowl">${esc(name(x.i))}<small>${x.s ? `${esc(low1(t.y))} ${x.y} z ${x.s}` : 'zatím nic'}</small></span><span class="duowb" aria-hidden="true">${x.y ? `<i class="y" style="width:${(x.y / im * 100).toFixed(1)}%"></i>` : ''}${x.n ? `<i class="n" style="width:${(x.n / im * 100).toFixed(1)}%"></i>` : ''}</span></span></li>`).join('')}</ul>${best && best.r ? `<p class="duoline sm">${esc(best.i === 'oba' ? T().ini.bestBoth : `${T().ini.best} ${name(best.i)}`)} (${best.r} %).</p>` : ''}` : `<p class="duom">${esc(T().ini.none)}</p>`}</section>
      <section class="duoc"><h3>${esc(ct)}</h3><p class="duoleg"><span class="duoky"></span>${esc(t.y)}<span class="duokn"></span>${esc(t.n)}${pil ? `<small>${esc(t.unit)}</small>` : ''}</p>
        <div class="duoch" style="--h:${H}px"><div class="duocy" aria-hidden="true">${ticks.map(x => `<i style="bottom:${x / hi * 100}%"><em>${x}</em></i>`).join('')}</div><div class="duocb">${o.b.map(b => `<button class="duocc" data-d="bar" aria-label="${esc(`${b.full}: ${t.y} ${b.y}×, ${t.n} ${b.n}×`)}" data-t="${esc(b.full)}" data-y="${b.y}" data-n="${b.n}"><span class="duocs">${col(b)}</span><small>${esc(b.lab)}</small></button>`).join('')}</div><div class="duotip" hidden></div></div>
        <details class="duotab"><summary>Zobrazit jako tabulku</summary><table><thead><tr><th scope="col">Období</th><th scope="col">${esc(t.y)}</th><th scope="col">${esc(t.n)}</th></tr></thead><tbody>${o.b.map(b => `<tr><th scope="row">${esc(b.full)}</th><td>${b.y}</td><td>${b.n}</td></tr>`).join('')}</tbody></table></details></section>
      <section class="duoc"><h3>${esc(t.whyT)}</h3>${o.no ? `<ul class="duorace">${o.why.map((x, i) => `<li><span class="duorl">${esc(x.w.t)}</span><span class="duort"><i style="width:${(x.n / wm * 100).toFixed(1)}%"></i><span class="duorr" style="left:${(x.n / wm * 100).toFixed(1)}%" aria-hidden="true">${esc(x.w.e)}</span></span><b>${x.n}×${x.n && x.n === wm && i === 0 ? ' <span aria-hidden="true">🥇</span>' : ''}</b></li>`).join('')}</ul>` : `<p class="duom">${esc(t.whyN)}</p>`}</section>
      <section class="duoc"><h3>${esc(t.recT)}</h3><dl class="duorec">${rec.map(([a, b], i) => `<div><span aria-hidden="true">${esc((t.recE || [])[i] || '')}</span><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>`;
  }
  /* hodnoty sloupce: myší, klávesnicí i klepnutím */
  function tip(b) {
    const c = b && b.closest('.duoch'), t = c && $('.duotip', c); if (!t) return;
    t.textContent = ''; const row = (cls, v, l) => { const p = document.createElement('p'), i = document.createElement('i'), s = document.createElement('b'); if (cls) { i.className = cls; p.append(i); } s.textContent = v; p.append(s, ' ' + l); t.append(p); };
    const h = document.createElement('small'); h.textContent = b.dataset.t; t.append(h); row('y', b.dataset.y + '×', T().st.y.toLowerCase()); row('n', b.dataset.n + '×', T().st.n.toLowerCase());
    t.hidden = false; const r = b.getBoundingClientRect(), q = c.getBoundingClientRect(), w = t.offsetWidth; t.style.left = Math.max(0, Math.min(q.width - w, r.left - q.left + r.width / 2 - w / 2)) + 'px';
    $$('.duocc', c).forEach(x => x.classList.toggle('on', x === b));
  }
  function tipOff() { if (!box) return; const t = $('.duotip', box); if (t) t.hidden = true; $$('.duocc.on', box).forEach(x => x.classList.remove('on')); }

  /* ---------- akce ---------- */
  const up = () => { const b = box && $('.duob', box); if (b && b.scrollTop > 40) b.scrollTo({ top: 0, behavior: 'smooth' }); };
  const reset = () => { U.mode = ''; U.edit = false; U.more = false; U.undo = null; U.msg = ''; U.last = ''; U.q = pick(T().ask, U.q); };
  const local = (x, del) => { S.marks = S.marks.filter(m => m.id !== x.id).concat(del ? [] : [x]).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.t - b.t)); };
  function save(x) {
    const prev = S.marks; local(x); U.last = x.id; U.mode = 'done'; U.more = false; U.undo = null; draw();
    send('put', { id: x.id, d: x.d, y: x.y, w: x.w || null, f: x.f, i: x.i || null }, () => { if (S) { S.marks = prev; U.mode = ''; U.last = ''; } });
  }
  const mk = o => Object.assign({ id: uid(), d: U.d, b: acc().l, t: Date.now() }, o.y ? {} : { i: acc().l }, o);
  const ACTS = {
    close, forgot: formNew, ok: padOk,
    key(b) { if (P && !P.busy && P.v.length < 8) { P.v += b.dataset.v; P.msg = ''; dots(); } },
    del() { if (P && !P.busy) { P.v = P.v.slice(0, -1); dots(); } },
    set() { if (U.many && U.many.busy) return; U.many = null; U.mode = ''; U.msg = ''; U.set = !U.set; U.sure = false; U.ok = ''; up(); draw(); },
    chpin() { const old = pin; padNew(old, () => { U.set = true; U.ok = 'PIN je změněný.'; draw(); }); },
    leave() { if (!U.sure) { U.sure = true; draw(); return; } U.sure = false; U.set = false; send('leave'); },
    join() { send('join'); },
    wEd() { if (U.many && U.many.busy) return; U.wl = whyOn().map(w => ({ k: w.k, e: w.e, t: w.t })); U.msg = ''; U.ok = ''; U.back = U.set; U.set = 'why'; draw(); $('.duob', box).scrollTo({ top: 0 }); },
    wX() { U.set = U.back; U.msg = ''; draw(); },
    wAdd() { let k = 'v'; while (k.length < 9) k += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]; U.wl.push({ k, e: '💬', t: '' }); draw(); const f = $(`[data-k="wt${U.wl.length - 1}"]`, box); if (f) f.focus(); },
    wRm(b) { U.wl.splice(+b.dataset.v, 1); draw(); },
    async wOk(b) {
      const l = U.wl.map(w => ({ k: w.k, e: w.e.trim() || '💬', t: w.t.trim() })).filter(w => w.t), bad = t => { U.msg = t; draw(); };
      if (!l.length) { bad('Aspoň jeden důvod tu musí zůstat.'); return; }
      b.disabled = true; const m = acc(); let r; sending++;
      try { r = await Sync.rpc('expres_duo_why', { p_login: m.l, p_tok: m.t, p_pin: pin, p_list: l }); } catch (e) { r = { err: 'net' }; } finally { sending--; }
      if (!S || !U) return; if (r && (r.err === 'net' || r.err === 'data')) { bad(r.err === 'net' ? 'Neuložilo se. Zkontrolujte připojení a zkuste to znovu.' : 'Tohle uložit nejde. Zkuste kratší text a jeden smajlík.'); return; }
      U.set = U.back; U.msg = ''; if (U.set) U.ok = 'Důvody jsou uložené.'; if (take(r)) draw();
    },
    many() { reset(); U.many = { days: [], ids: [], ok: '' }; draw(); },
    manyX() { U.many = null; reset(); draw(); up(); },
    manyU() { const l = U.many.ids; if (l.length) runMany(l, 'del'); },
    tab(b) { if (U.many && U.many.busy) return; U.many = null; U.tab = b.dataset.v; reset(); draw(); },
    per(b) { U.per = b.dataset.v; draw(); },
    mon(b) { const d = day(U.m + '-15'); d.setMonth(d.getMonth() + +b.dataset.v); const m = iso(d).slice(0, 7), t = tonight(); if (m > today().slice(0, 7)) return; U.m = m; if (U.many) { draw(); return; } U.d = m === t.slice(0, 7) ? t : iso(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12)); reset(); draw(); },
    day(b) { const m = U.many; if (m) { if (m.busy) return; const d = b.dataset.v; m.days = m.days.includes(d) ? m.days.filter(x => x !== d) : m.days.concat(d); m.ok = ''; U.msg = ''; draw(); return; } U.d = b.dataset.v; reset(); draw(); up(); },
    edit(b) { const on = U.mode === 'done' && U.edit && U.last === b.dataset.v; reset(); if (!on) { U.last = b.dataset.v; U.mode = 'done'; U.edit = true; U.line = ''; } draw(); },
    ini(b) { if (U.many) { many(() => ({ y: true, f: pick(T().y.faces), i: b.dataset.v || null })); return; } const x = S.marks.find(m => m.id === U.last); if (x) save(Object.assign({}, x, { i: x.i !== b.dataset.v ? b.dataset.v : x.y ? null : x.b })); },
    yes() { if (U.many) { U.mode = 'who'; U.many.ok = ''; draw(); return; } const n = of(U.d).filter(x => x.y).length; U.line = pick(n ? T().y.more : T().y.lines, U.line); const x = mk({ y: true, f: pick(T().y.faces, U.face) }); U.face = x.f; U.hop = (U.hop || 0) + 1; save(x); up(); burst(x.f); },
    no() { if (U.many) { U.mode = 'why'; U.many.ok = ''; draw(); return; } U.mode = 'why'; U.msg = ''; U.undo = null; U.face = pick(T().n.faces, U.face); U.line = pick(T().n.lines, U.line); draw(); up(); },
    cancel() { U.mode = ''; draw(); },
    why(b) { const w = WHY(b.dataset.v); if (U.many) { many(() => ({ y: false, w: w.k, f: w.e })); return; } U.line = pick(w.tips && w.tips.length ? w.tips : T().n.lines, U.line); save(mk({ y: false, w: w.k, f: w.e })); },
    face(b) { const x = S.marks.find(m => m.id === U.last); if (x && x.f !== b.dataset.v) save(Object.assign({}, x, { f: b.dataset.v })); },
    more() { U.more = true; U.mode = ''; U.undo = null; draw(); },
    rm(b) { const x = S.marks.find(m => m.id === b.dataset.v), prev = S.marks; if (!x) return; local(x, true); U.mode = ''; U.more = false; U.undo = x; draw(); send('del', { id: x.id }, () => { if (S) { S.marks = prev; U.undo = null; } }); },
    undo() { const x = U.undo; if (x) { U.line = ''; save(x); U.mode = ''; draw(); } },
    bar(b) { if (b.classList.contains('on') && b.dataset.s) tipOff(); else tip(b); }
  };

  /* ---------- otevření: podržet logo ---------- */
  function init() {
    let t = 0, x0 = 0, y0 = 0, fired = 0; const off = () => { clearTimeout(t); t = 0; };
    const logo = e => e.target.closest && e.target.closest('.hubbrand,.navtop');
    document.addEventListener('pointerdown', e => { off(); if (box) { touch(); return; } if (!logo(e) || e.button > 0 || !acc()) return; x0 = e.clientX; y0 = e.clientY; t = setTimeout(() => { t = 0; fired = Date.now(); open(); }, HOLD); }, true);
    document.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - x0, e.clientY - y0) > 14) off(); }, true);
    for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, off, true);
    document.addEventListener('click', e => { if (fired && Date.now() - fired < 4000 && logo(e)) { fired = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    document.addEventListener('contextmenu', e => { if (logo(e) && (t || Date.now() - fired < 4000)) e.preventDefault(); }, true);
    document.addEventListener('keydown', e => {
      if (!box) return; touch();
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); back(); return; }
      if (P && $('.duokeys', box)) { if (/^\d$/.test(e.key)) ACTS.key({ dataset: { v: e.key } }); else if (e.key === 'Backspace') ACTS.del(); else if (e.key === 'Enter') padOk(); else return; e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    document.addEventListener('input', e => { const i = e.target, w = box && U && U.wl && i.dataset && i.dataset.w; if (w) U.wl[+w][i.dataset.f] = i.value; });
    document.addEventListener('pointerover', e => { if (!box) return; const b = e.target.closest && e.target.closest('.duocc'); if (b && e.pointerType === 'mouse') tip(b); else if (!b && e.pointerType === 'mouse') tipOff(); });
    document.addEventListener('focusin', e => { if (box && e.target.classList && e.target.classList.contains('duocc')) tip(e.target); });
    /* odchod z aplikace = zamknout; přepnutí okna obsah aspoň zakryje */
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') close(); });
    addEventListener('pagehide', close);
    addEventListener('blur', () => { if (box && S) box.classList.add('cover'); }); addEventListener('focus', () => { if (box) box.classList.remove('cover'); });
  }
  init();
  return { on: () => !!box, back, close, _: { open, calc, get S() { return S; }, get U() { return U; }, take, draw } };
})();
