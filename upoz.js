'use strict';
/* ---------- Rodinný expres – všechna upozornění na jednom místě (Já → Upozornění) ----------
   U každého druhu je vidět, jestli je zapnutý, a jde přepnout jedním klepnutím. Upozornění se zapínají na každém telefonu zvlášť;
   co chodí komu (připomínky rozvrhu, léků, známky), je u člena. Podrobné nastavení připomínky učení zůstává pod přehledem. */
const Upoz = (() => {
  const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && typeof Sync !== 'undefined' && Sync.ready;
  const perm = () => ('Notification' in window ? Notification.permission : 'none');
  const ios = () => typeof PWA !== 'undefined' && PWA.ios && !PWA.standalone;
  const fam = () => typeof Skola !== 'undefined' && Skola.wantsPush();
  const shop = () => (typeof Shop !== 'undefined' && Shop.joined && Shop._.notifState ? Shop._.notifState() : null);
  const baka = () => (typeof Baka !== 'undefined' && Baka.st && Baka.st.kid ? Baka.st : null);
  const sw = (act, on, label, dis) => `<button type="button" class="upsw" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" data-act="${act}"${dis ? ' disabled' : ''}><span></span></button>`;
  const row = (ico, t, sub, right) => `<div class="uprow"><span class="upic" aria-hidden="true">${ico}</span><div class="grow"><b>${esc(t)}</b>${sub ? `<span class="small mut">${sub}</span>` : ''}</div>${right || ''}</div>`;
  const chip = on => `<span class="upst ${on ? 'on' : 'off'}">${on ? 'zapnuto' : 'vypnuto'}</span>`;

  function phoneHTML() {
    if (!supported()) return `<p class="small note-box">Tenhle prohlížeč upozornění neumí. Na Androidu použijte Chrome, na iPhonu aplikaci přidanou na plochu.</p>`;
    if (ios()) return `<p class="small note-box">Na iPhonu fungují upozornění jen v aplikaci přidané na plochu (Safari → Sdílet → Přidat na plochu) – pak ji otevřete z plochy.</p>`;
    const p = perm();
    if (p === 'denied') return `<p class="small note-box">⛔ Upozornění jsou pro tuhle stránku v prohlížeči <b>zakázaná</b>. Povolte je (zámek vedle adresy → Oznámení → Povolit) a pak tady přepněte, co chcete.</p>`;
    return `<p class="small mut">Tento telefon: ${p === 'granted' ? '✓ upozornění povolená' : 'upozornění zatím nepovolená – telefon se zeptá při prvním zapnutí'}.</p>`;
  }
  function sectionHTML(p) {
    if (!p) return '';
    const on = fam(), S1 = shop(), B = baka(), dis = !supported() || ios() || perm() === 'denied';
    const parts = [];
    const myRz = typeof Rz !== 'undefined' ? Rz._.items().filter(i => i.rem && (i.who || []).includes(p.id)).length : 0;
    const myLek = typeof Lek !== 'undefined' && Acct.can('leky') ? (Lek.itemsOf(p.id) || []).filter(it => it && !it.deleted && it.remind !== false).length : 0;
    const what = ['úkoly (nový, potvrzený, hotovo, pochvala)'];
    if (myRz) what.push(`rozvrh (${myRz} ${plural(myRz, 'připomínka', 'připomínky', 'připomínek')})`);
    if (typeof Skola !== 'undefined' && Skola.kids().length) what.push('škola (otázky po škole, písemky)');
    if (myLek) what.push(`léky (${myLek} ${plural(myLek, 'připomínka', 'připomínky', 'připomínek')})`);
    if (B && (B.notify || []).includes(p.id)) what.push('známky z Bakalářů');
    if (typeof Rz !== 'undefined' && Rz.canManage(p)) what.push('žádosti o odměnu');
    if (S1 && Shop._.remOn && Shop._.remOn(p.id)) what.push('letáky v pátek');
    parts.push(row('👨‍👩‍👦', 'Rodinná upozornění na tomhle telefonu', `${esc(what.join(', '))}.`, sw('upFam', on, 'Rodinná upozornění na tomhle telefonu', dis)));
    if (B) { const me = (B.notify || []).includes(p.id); parts.push(row('📝', 'Nové známky z Bakalářů', `${me ? 'chodí i vám' : 'vám nechodí'}${me && !on ? ' – zapněte i rodinná upozornění nahoře' : ''}`, sw('upBaka', me, 'Nové známky z Bakalářů'))); }
    if (typeof Rz !== 'undefined' && (myRz || Rz.has(p.id) || Rz.canManage(p))) parts.push(row('🗓️', 'Připomínky denního rozvrhu', myRz ? `${myRz} ${plural(myRz, 'položka', 'položky', 'položek')} s 🔔 – přijdou v ten čas${on ? '' : ' (zapněte rodinná upozornění)'}` : 'u položek jde zapnout 🔔', Rz.canManage(p) ? '<button class="pill" data-act="rzEditor">Upravit</button>' : chip(!!myRz && on)));
    if (myLek || (typeof Lek !== 'undefined' && Acct.can('leky'))) parts.push(row('💊', 'Léky a vitamíny', myLek ? `${myLek} ${plural(myLek, 'položka připomíná', 'položky připomínají', 'položek připomíná')}${on ? '' : ' (zapněte rodinná upozornění)'}` : 'žádná položka nepřipomíná', '<button class="pill" data-act="tab" data-tab="leky">Otevřít</button>'));
    if (S1) {
      parts.push(row('🛒', 'Nákup: někdo přidal věci', 'jedno upozornění, až dopíše', sw('upShopAdd', S1.on && S1.add, 'Nákup: někdo přidal věci', dis)));
      parts.push(row('🛍️', 'Nákup: někdo jde nakupovat nebo nakoupil', '', sw('upShopGo', S1.on && S1.go, 'Nákup: někdo jde nakupovat nebo nakoupil', dis)));
      if (Shop._.remOn) parts.push(row('🏷️', 'Letáky na příští týden', 'v pátek v 17:00, když hlídáte akce', sw('upWatch', Shop._.remOn(p.id), 'Letáky na příští týden')));
    }
    if (typeof Remind !== 'undefined') { const r = Remind.state(); parts.push(row('📚', 'Připomínka učení', r.on ? `v ${esc(r.at)}, když se ten den ještě neučíte` : 'telefon připomene, když se ten den ještě neučíte', sw('upRem', r.on, 'Připomínka učení', dis))); }
    return `<section class="sec" id="upz"><h2>🔔 Upozornění</h2><div class="card stack upz">${phoneHTML()}<div class="uplist">${parts.join('')}</div>
      <p class="small mut">Přepínače platí pro tenhle telefon – na každém telefonu se zapínají zvlášť.</p>
      ${supported() && perm() === 'granted' ? '<div class="row wrap" style="gap:8px"><button class="btn ghost sm" data-act="remTest">Vyzkoušet upozornění</button></div>' : ''}</div>
      ${typeof Remind !== 'undefined' ? `<details class="updet"><summary>Nastavení připomínky učení (čas, dny)</summary>${Remind.cardHTML()}</details>` : ''}</section>`;
  }
  const run = async (fn, okMsg) => { try { await fn(); if (okMsg) toast(okMsg); } catch (e) { toast(e && e.message ? e.message : 'Nepovedlo se – zkuste to za chvíli.'); } renderTab(); };
  const acts = {
    upFam: el => { el.disabled = true; run(async () => { if (fam()) await Skola.pushOff(); else await Skola.pushOn(); }, fam() ? 'Rodinná upozornění jsou vypnutá.' : 'Rodinná upozornění jsou zapnutá.'); },
    upShopAdd: el => { el.disabled = true; const s = shop(); run(async () => { const add = !(s.on && s.add), go = s.on && s.go; if (!add && !go) await Shop._.notifOff(); else await Shop._.notifSet(add, go); }); },
    upShopGo: el => { el.disabled = true; const s = shop(); run(async () => { const go = !(s.on && s.go), add = s.on && s.add; if (!add && !go) await Shop._.notifOff(); else await Shop._.notifSet(add, go); }); },
    upWatch: () => { const p = CUR(); if (!p) return; const on = !Shop._.remOn(p.id); Shop._.remSet(p.id, on); toast(on ? 'V pátek v 17:00 přijde připomínka letáků.' : 'Připomínka letáků je vypnutá.'); renderTab(); },
    upRem: el => { el.disabled = true; run(async () => { const r = Remind.state(); if (r.on) await Remind.disable(); else await Remind.enable({ at: r.at, days: r.days, streak: r.streak }); }, Remind.state().on ? 'Připomínka učení je vypnutá.' : 'Připomínka učení je zapnutá.'); },
    upBaka: el => {
      const p = CUR(), B = baka(); if (!p || !B) return; el.disabled = true;
      const who = new Set(B.notify || []); if (who.has(p.id)) who.delete(p.id); else who.add(p.id);
      run(async () => { await Sync.rpc('expres_baka_set', { p_code: Sync.code, p_kid: B.kid, p_notify: [...who] }); Baka._.set(Object.assign({}, B, { notify: [...who] })); }, who.has(p.id) ? 'Nové známky vám budou chodit.' : 'Nové známky vám chodit nebudou.');
    }
  };
  return { sectionHTML, acts };
})();
