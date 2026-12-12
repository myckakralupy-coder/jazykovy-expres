/* Jazykový expres – připomínky učení. Telefon se přihlásí k upozorněním (Web Push), server (Supabase, každých 5 minut)
   pošle v nastavený čas prázdné upozornění – jen ve dny, kdy se tu ještě nikdo neučil. Text si složí service worker
   podle stavu, který mu sem aplikace ukládá (jméno, série, dnešní XP). */
'use strict';
const Remind = (() => {
  const LS = 'jx1:push', DAYS = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
  const get = () => { try { return JSON.parse(lsGet(LS) || 'null') || {}; } catch (e) { return {}; } };
  const put = o => lsSet(LS, JSON.stringify(o));
  const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
  const today = () => new Date().toLocaleDateString('sv-SE');
  const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && Sync.ready;
  const u8 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
  const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Prague'; } catch (e) { return 'Europe/Prague'; } };
  const state = () => { const s = get(); return { on: !!s.on, at: s.at || '17:00', days: s.days == null ? 127 : s.days, streak: s.streak !== false }; };
  function cfg(s) { const p = CUR(); return { tz: tz(), at: s.at || '17:00', days: s.days == null ? 127 : s.days, main: true, streak: s.streak !== false, sat: '19:30', name: p ? p.name : '', n: p ? liveStreak(p) : 0 }; }
  /* co si service worker přečte, až přijde upozornění */
  async function note() {
    try {
      const p = CUR(); if (!p || !('caches' in window)) return;
      const c = await caches.open('jx-keep-notify');
      await c.put('state', new Response(JSON.stringify({ name: p.name, voc: sklon(p.name, 5), streak: liveStreak(p), xp: todayXP(p), goal: p.goal || 20, day: today(), subj: p.cur || V.lang })));
    } catch (e) { /* nic */ }
  }
  /* přihlásí telefon k upozorněním – připomínky učení i nákupní seznam sdílí jedno přihlášení.
     s.on říká, jestli chce připomínky; když ne, server je nepošle (upozornění na nákup ano). */
  async function register(s) {
    if (!supported()) throw new Error('Tenhle prohlížeč upozornění neumí. Zkuste Chrome.');
    if (PWA.ios && !PWA.standalone) throw new Error('Na iPhonu fungují upozornění jen v aplikaci přidané na plochu: v Safari Sdílet → Přidat na plochu, pak aplikaci otevřete z plochy.');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error(perm === 'denied' ? 'Upozornění jsou v prohlížeči zakázaná. Povolte je u téhle stránky (zámek vedle adresy → Oznámení), pak to zkuste znovu.' : 'Upozornění nebyla povolena.');
    const key = await Sync.rpc('expres_push_key', {});
    if (!key) throw new Error('Server upozornění ještě není připravený. Zkuste to za chvíli.');
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    const appKey = u8(key);
    if (sub && sub.options && sub.options.applicationServerKey) { const k = new Uint8Array(sub.options.applicationServerKey); if (k.length !== appKey.length || k.some((v, i) => v !== appKey[i])) { await sub.unsubscribe(); sub = null; } }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: appKey });
    const fresh = get(); s.dev = s.dev || fresh.dev || rnd(8); s.secret = s.secret || fresh.secret || rnd(24);
    const c = s.on ? cfg(s) : Object.assign(cfg(s), { main: false, streak: false });
    let ok = await Sync.rpc('expres_push_put', { p_dev: s.dev, p_secret: s.secret, p_sub: sub.toJSON(), p_cfg: c });
    if (!ok) { s.dev = rnd(8); s.secret = rnd(24); ok = await Sync.rpc('expres_push_put', { p_dev: s.dev, p_secret: s.secret, p_sub: sub.toJSON(), p_cfg: c }); }
    if (!ok) throw new Error('Upozornění se nepodařilo uložit.');
    put(s);
    return s;
  }
  async function enable(opt) {
    const s = get(); Object.assign(s, opt || {}, { on: true });
    await register(s);
    s.seenDay = ''; put(s); note(); seen();
    return true;
  }
  async function update(opt) { const s = get(); Object.assign(s, opt); put(s); if (s.on) return enable(); return true; }
  async function disable() {
    const s = get(); s.on = false; put(s);
    /* upozornění na nákup běží dál – jen se přestanou posílat připomínky */
    if (othersWant()) { try { await register(s); } catch (e) { /* offline – nevadí */ } return; }
    await release(true);
  }
  /* pro nákupní seznam */
  async function ensure() { const s = get(); await register(s); return { dev: s.dev, secret: s.secret }; }
  function ident() { const s = get(); return s.dev && s.secret ? { dev: s.dev, secret: s.secret } : null; }
  /* upozornění chce i nákupní seznam nebo škola – přihlášení telefonu pak zůstane */
  const othersWant = () => (typeof Shop !== 'undefined' && Shop.wantsPush()) || (typeof Skola !== 'undefined' && Skola.wantsPush());
  async function release(force) {
    const s = get(); if (!force && (s.on || othersWant())) return;
    try { if (s.dev && s.secret) await Sync.rpc('expres_push_del', { p_dev: s.dev, p_secret: s.secret }); } catch (e) { /* offline – nevadí */ }
    try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { /* nic */ }
    const t = get(); t.on = false; put(t);
  }
  /* po každém cvičení: když už dnes přibyly XP, server ten den nepřipomíná */
  async function seen() {
    note();
    const s = get(), p = CUR(); if (!s.on || !p || !s.dev || !todayXP(p)) return;
    const d = today(); if (s.seenDay === d || navigator.onLine === false) return;
    try { if (await Sync.rpc('expres_push_seen', { p_dev: s.dev, p_secret: s.secret, p_day: d, p_streak: liveStreak(p) })) { s.seenDay = d; put(s); } } catch (e) { /* zkusí se příště */ }
  }
  async function test() {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification('Takhle vypadá připomínka 📚', { body: 'Až přijde čas, upozornění se objeví tady – i když bude aplikace zavřená.', icon: 'icons/icon-192.png', tag: 'jx-test' });
  }
  const daysText = d => { if (d === 127) return 'každý den'; if (d === 31) return 'v pracovní dny'; return DAYS.filter((_, i) => d & (1 << i)).join(', ') || 'žádný den'; };
  function cardHTML() {
    const s = state();
    if (!supported()) return Sync.ready ? `<div class="card stack remcard"><h3>${ic('bolt')} Připomínky učení</h3><p class="small mut">Tenhle prohlížeč upozornění neumí. Na Androidu použijte Chrome, na iPhonu aplikaci přidanou na plochu.</p></div>` : '';
    const ios = PWA.ios && !PWA.standalone;
    const perm = Notification.permission;
    return `<div class="card stack remcard"><h3>${ic('bolt')} Připomínky učení</h3>
      <p class="small mut">${s.on ? `Zapnuto: ${esc(daysText(s.days))} v ${esc(s.at)}${s.streak ? ', večer ještě hlídání série' : ''}. Když se ten den už učíte, upozornění nepřijde.` : 'Telefon připomene, že je čas se učit – i když je aplikace zavřená. Když se ten den už učíte, nepřijde nic.'}</p>
      ${ios ? '<p class="small note-box">Na iPhonu fungují upozornění jen v aplikaci přidané na plochu (Safari → Sdílet → Přidat na plochu).</p>' : ''}
      ${perm === 'denied' ? '<p class="small note-box">Upozornění jsou v prohlížeči zakázaná. Povolte je u téhle stránky (zámek vedle adresy → Oznámení).</p>' : ''}
      <div class="row wrap" style="gap:10px;align-items:center"><label class="small" for="remAt">V kolik:</label><input class="inp remat" type="time" id="remAt" min="06:00" max="21:30" step="900" value="${esc(s.at)}"></div>
      <div class="seg remdays" role="group" aria-label="Dny">${DAYS.map((d, i) => `<button type="button" data-d="${i}" aria-pressed="${!!(s.days & (1 << i))}">${d}</button>`).join('')}</div>
      <label class="row small" style="gap:8px;align-items:center"><input type="checkbox" id="remStreak"${s.streak ? ' checked' : ''}> Večer (19:30) připomenout, když ještě chybí lekce a hrozí ztráta série</label>
      <div class="row wrap" style="gap:8px">${s.on ? `<button class="btn" data-act="remSave">${ic('check')} Uložit změny</button><button class="btn ghost" data-act="remTest">Vyzkoušet</button><button class="btn ghost" data-act="remOff">Vypnout</button>` : `<button class="btn" data-act="remOn"${ios ? ' disabled' : ''}>${ic('bolt')} Zapnout připomínky</button>`}</div></div>`;
  }
  const readForm = () => { const at = ($('#remAt') || {}).value || '17:00'; let days = 0; $$('.remdays [data-d]').forEach(b => { if (b.getAttribute('aria-pressed') === 'true') days |= 1 << +b.dataset.d; }); return { at, days: days || 127, streak: !!($('#remStreak') || {}).checked }; };
  const acts = {
    async remOn(el) { el.disabled = true; el.textContent = 'Zapínám…'; try { await enable(readForm()); toast('Připomínky jsou zapnuté.'); } catch (e) { toast(e.message || 'Nepovedlo se.'); } renderTab(); },
    async remSave(el) { el.disabled = true; try { await update(readForm()); toast('Uloženo.'); } catch (e) { toast(e.message || 'Nepovedlo se.'); } renderTab(); },
    async remOff() { await disable(); toast('Připomínky jsou vypnuté.'); renderTab(); },
    async remTest() { try { await test(); } catch (e) { toast('Upozornění se nepodařilo zobrazit.'); } }
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.remdays [data-d]'); if (b) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
  /* nabídka na rozcestníku (jen jednou, dokud se nezapnou nebo neodmítnou) */
  function hubHTML() {
    if (!supported() || state().on || lsGet('jx1:remno') === '1' || (PWA.ios && !PWA.standalone)) return '';
    return `<div class="notice remnote">${ic('bolt')}<div class="grow"><b>Připomínat učení?</b><p class="small mut">Telefon se ozve, když se ten den ještě neučíte.</p></div><button class="btn sm" data-act="remGo">Nastavit</button><button class="icon-btn" data-act="remNo" aria-label="Nechci">${ic('x')}</button></div>`;
  }
  acts.remGo = () => { V.tab = 'me'; renderTab(); setTimeout(() => { const c = $('.remcard'); if (c) c.scrollIntoView({ block: 'center' }); }, 60); };
  acts.remNo = () => { lsSet('jx1:remno', '1'); renderTab(); };
  return { enable, disable, update, seen, note, cardHTML, hubHTML, acts, state, ensure, ident, release };
})();
Object.assign(ACT, Remind.acts);
setTimeout(() => Remind.seen(), 1500);
