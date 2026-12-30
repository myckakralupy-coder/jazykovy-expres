/* Rodinný expres – souhrny nastavení.
   Já → Souhrn mého nastavení: profil, přihlášení, co smím, upozornění na tomhle zařízení, léky, receptář, data.
   Rodina → Přehled nastavení rodiny (jen správce): všichni členové, jejich přihlášení a nastavení, tabulka práv a stav služeb.
   U každé řádky je odkaz, kde se dá věc změnit. */
'use strict';
const Souhrn = (() => {
  const yes = (v, t = 'Zapnuto', f = 'Vypnuto') => `<span class="sn-s ${v ? 'on' : 'off'}">${v ? ic('check') + ' ' + esc(t) : esc(f)}</span>`;
  const row = (l, v, act) => `<div class="sn-r"><span class="sn-l">${esc(l)}</span><span class="sn-v">${v}</span>${act ? `<button class="link sn-go" ${act}>Změnit</button>` : ''}</div>`;
  const card = (t, ico, rows, foot) => `<section class="card sec sn-card"><h2>${ic(ico)} ${esc(t)}</h2>${rows.join('')}${foot || ''}</section>`;
  const txt = s => esc(s == null || s === '' ? '–' : String(s));
  const langs = p => (p.langs || []).map(l => (LANGS[l] || {}).name || l).join(', ') || '–';
  const GOAL = { 10: 'Lehký (10 XP)', 20: 'Běžný (20 XP)', 30: 'Vážný (30 XP)', 50: 'Intenzivní (50 XP)' };
  const TYPE = { less: 'Méně', auto: 'Běžně', more: 'Hodně' };
  const RATE = { 0.8: 'Pomalu', 1: 'Normálně', 1.15: 'Rychleji' };
  const DAYS = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
  const daysTxt = d => (d === 127 ? 'každý den' : d === 31 ? 'v pracovní dny' : DAYS.filter((_, i) => d & (1 << i)).join(', ') || 'žádný den');
  const acctOf = pid => (Acct.acctOf ? Acct.acctOf(pid) : null);
  const kalG = () => { try { const o = JSON.parse(lsGet('jx1:kalg') || 'null'); return o && o.code === Sync.code ? o : null; } catch (e) { return null; } };
  const go = (tab, extra) => `data-act="tab" data-tab="${tab}"${extra || ''}`;
  const lekInfo = pid => {
    if (typeof Lek === 'undefined') return null;
    const its = Lek.itemsOf(pid), cfg = Lek._.cfgOf(pid), sl = Lek._.dayPlan(pid, new Date().toLocaleDateString('sv-SE'));
    return { n: its.length, rem: its.filter(x => x.remind !== false).length, priv: its.filter(x => x.priv).length, watch: (cfg.watch || []).map(w => (S.profiles[w] || {}).name).filter(Boolean), ok: sl.filter(s => Lek._.slotState(s) === 'ok').length, all: sl.length };
  };

  /* ---------- můj souhrn ---------- */
  function view(p) {
    const m = Acct.mine(), a = m ? acctOf(m.p) : null, s = p.set || {}, R = typeof Remind !== 'undefined' ? Remind.state() : null;
    let h = `<section class="lkhead"><button class="icon-btn" data-act="tab" data-tab="me" aria-label="Zpět">${ic('back')}</button><h1 class="grow">Souhrn mého nastavení</h1></section><p class="mut small" style="margin:4px 0 6px">${avatar(p)} ${esc(p.name)} · na tomhle zařízení</p>`;
    h += card('Profil', 'user', [
      row('Jméno', txt(p.name), Acct.canRename(p) ? `data-act="editProfile" data-id="${esc(p.id)}"` : ''),
      row('Věk', txt(AGES[p.age])),
      row('Narozeniny', p.bday ? esc(Kal.showDay(p.bday)) : '<span class="mut">nevyplněné</span>', `data-act="editProfile" data-id="${esc(p.id)}"`),
      row('Barva', `<span class="sn-sw" style="background:${esc(p.color || '#888')}"></span>`),
      row('Učí se', esc(langs(p))),
      row('Denní cíl', txt(GOAL[p.goal] || (p.goal + ' XP')), go('me')),
      row('Režim soustředění (ADHD)', yes(focusOn(p)), go('me')),
      row('Vzhled podle svátků', esc(typeof Tema !== 'undefined' ? Tema.status(p) : '–'), go('me')),
      row('Psaní odpovědí', txt(TYPE[s.type || 'auto'])),
      row('Rychlost hlasu', txt(RATE[s.rate || 1])),
      row('Výslovnost angličtiny', s.accent === 'us' ? 'Americká' : 'Britská'),
      row('Příkladů v kole', txt(roundN(p))),
      row('Poslech, mluvení, zvuky, animace', [s.listen !== false ? 'poslech' : '', s.speak !== false ? 'mluvení' : '', s.sfx !== false ? 'zvuky' : '', s.fun !== false ? 'animace' : ''].filter(Boolean).join(', ') || 'všechno vypnuté', go('me'))
    ]);
    h += card('Přihlášení', 'lock', [
      row('Účet', m ? `${esc(a && a.email ? a.email : Acct.showL(m.l))}${a && a.email ? ` <span class="small mut">(nebo jménem ${esc(Acct.showL(m.l))})</span>` : ''}` : '<span class="mut">nepřihlášeno</span>', go('family')),
      row('Role', m ? (m.r === 'admin' ? 'Správce rodiny' : 'Člen rodiny') : '–'),
      row('E-mail pro přihlašovací odkaz', a && a.email ? yes(true, 'Vyplněný') : '<span class="sn-s bad">Chybí</span>', m ? 'data-act="acctEmail"' : ''),
      row('Rodina na více zařízeních', yes(Sync.linked, 'Propojeno', 'Jen toto zařízení')),
      row('Poslední synchronizace', Sync.last ? esc(ago(Sync.last)) + (Sync.err ? ` <span class="sn-s bad">${esc(Sync.err)}</span>` : '') : '–')
    ]);
    h += card('Co smím', 'shield', [`<div class="sn-grid">${Acct.AREAS.filter(([k]) => !(k === 'nakupVl' && m && m.r === 'admin')).map(([k, l]) => `<span class="sn-a ${Acct.can(k, p) ? 'on' : 'off'}">${Acct.can(k, p) ? ic('check') : ic('x')} ${esc(l)}</span>`).join('')}</div>`, `<p class="small mut" style="margin-top:8px">${m && m.r === 'admin' ? 'Jste správce – smíte všechno.' : 'Práva nastavuje správce rodiny.'}</p>`]);
    const famPush = typeof Skola !== 'undefined' && Skola.wantsPush(), perm = 'Notification' in window ? Notification.permission : 'none';
    h += card('Upozornění na tomhle zařízení', 'bolt', [
      row('Povolení v prohlížeči', perm === 'granted' ? yes(true, 'Povoleno') : perm === 'denied' ? '<span class="sn-s bad">Zakázáno v prohlížeči</span>' : perm === 'none' ? '<span class="mut">tenhle prohlížeč neumí</span>' : '<span class="mut">zatím nepovoleno</span>'),
      row('Připomínky učení', R && R.on ? yes(true, `${daysTxt(R.days)} v ${R.at}`) : yes(false), go('me')),
      row('Úkoly, škola a léky (rodinná upozornění)', yes(famPush), go('leky')),
      row('Nákupní seznam', yes(typeof Shop !== 'undefined' && Shop.wantsPush()), typeof Shop !== 'undefined' && Shop.joined ? go('shop') : '')
    ]);
    const L = lekInfo(p.id);
    if (L && Acct.can('leky', p)) h += card('Léky a vitamíny', 'pill', [
      row('V rozvrhu', L.n ? `${L.n} ${plural(L.n, 'položka', 'položky', 'položek')}${L.priv ? ` (z toho ${L.priv} soukromé)` : ''}` : '<span class="mut">nic</span>', go('leky')),
      row('Připomínat', L.n ? `${L.rem} z ${L.n}` : '–'),
      row('Dnes vzato', L.all ? `${L.ok} z ${L.all} ${plural(L.all, 'dávky', 'dávek', 'dávek')}` : '–'),
      row('Hlídání (kdo dostane zprávu)', L.watch.length ? esc(L.watch.join(', ')) : '<span class="mut">nikdo</span>', go('leky'))
    ]);
    if (typeof Rec !== 'undefined' && Acct.can('recepty', p)) {
      const all = Rec.all(), mine = all.filter(r => !r.sb && !r.priv && r.by === p.id).length, priv = all.filter(r => r.priv).length, fav = all.filter(r => Rec._.isFav(r, p.id)).length;
      h += card('Receptář', 'pot', [row('Moje recepty pro rodinu', String(mine), go('recepty')), row('Skryté (jen pro mě)', String(priv)), row('Oblíbené', String(fav))]);
    }
    h += card('Aplikace a data', 'device', [
      row('Nainstalovaná na ploše', yes(PWA.standalone, 'Ano', 'Ne'), PWA.standalone ? '' : 'data-act="install"'),
      row('Trvalé úložiště', yes(!!PWA.persisted, 'Ano', 'Ne')),
      row('Záloha postupu', S.family.lastBackup ? esc(ago(S.family.lastBackup)) : '<span class="mut">zatím žádná</span>', 'data-act="backup"'),
      row('Disk Google', yes(Drive.ready && Drive.linked, 'Propojený', 'Nepropojený')),
      row('Verze aplikace', '<span id="sVer">…</span>')
    ]);
    if (m && m.r === 'admin') h += `<button class="btn ghost wide" data-act="tab" data-tab="prehled" style="margin-top:14px">${ic('people')} Přehled nastavení celé rodiny</button>`;
    setTimeout(fillVer, 0);
    return h;
  }
  async function fillVer() { const el = $('#sVer'); if (!el) return; try { const k = (await caches.keys()).find(x => /^expres-v\d+/.test(x)); el.textContent = k ? k.replace('expres-', '') : '–'; } catch (e) { el.textContent = '–'; } }

  /* ---------- přehled pro správce ---------- */
  const SHORT = { ukoly: 'Úkoly', ukolyZadat: 'Zadávat', skola: 'Škola', znamky: 'Známky', nakup: 'Nákup', nakupP: 'Nákup soukr.', nakupVl: 'Vlastní nákup', darky: 'Dárky', kalendar: 'Kalendář', leky: 'Léky', lekyDeti: 'Léky dětí', recepty: 'Recepty', fitness: 'Fitness', dohled: 'Kdo se učí', rodina: 'Přidávat členy', prace: 'Práce' };
  function adminView(p) {
    if (!Acct.isAdmin()) return `<h1>Přehled nastavení rodiny</h1><p class="mut" style="margin-top:8px">Přehled vidí jen správce rodiny.</p>`;
    const ps = profilesList(), g = kalG(), bk = typeof Baka !== 'undefined' ? Baka.st : null;
    let h = `<section class="lkhead"><button class="icon-btn" data-act="tab" data-tab="family" aria-label="Zpět">${ic('back')}</button><h1 class="grow">Přehled nastavení rodiny</h1></section><p class="mut small" style="margin-top:4px">${ps.length} ${plural(ps.length, 'člen', 'členové', 'členů')} · přihlášení, nastavení a práva na jednom místě.</p>`;
    h += `<section class="sec"><h2 class="lkh">Členové</h2><div class="sn-mem">${ps.map(x => {
      const a = acctOf(x.id), L = lekInfo(x.id), s = x.set || {};
      const facts = [
        ['Přihlášení', a ? esc(a.email || Acct.showL(a.login)) + (a.role === 'admin' ? ' · <b>správce</b>' : '') : '<span class="sn-s off">bez přihlášení</span>'],
        ['Naposledy přihlášen', a && a.last ? esc(ago(new Date(a.last).getTime())) : '–'],
        ['Věk', esc(AGES[x.age] || '–')], ['Narozeniny', x.bday ? esc(Kal.showDay(x.bday)) : '<span class="mut">chybí</span>'],
        ['Učí se', esc(langs(x))], ['Denní cíl', esc(String(x.goal || 20)) + ' XP'],
        ['Režim soustředění', yes(focusOn(x))], ['Sváteční vzhled', esc(s.tema === 'off' ? 'vypnutý' : s.tema && s.tema !== 'auto' ? 'ručně: ' + ((Tema.T[s.tema] || {}).t || s.tema) : 'automaticky')],
        ['Léky', L && L.n ? `${L.n} ${plural(L.n, 'položka', 'položky', 'položek')}${L.watch.length ? ` · hlídá ${esc(L.watch.join(', '))}` : ''}` : '<span class="mut">nic</span>'],
        ['Práva', a ? (a.role === 'admin' ? 'všechno' : `${Acct.AREAS.filter(([k]) => Acct.can(k, x)).length} z ${Acct.AREAS.length}`) : 'výchozí']
      ];
      return `<div class="card sn-mc"><div class="row" style="gap:10px;align-items:center">${avatar(x)}<b class="grow" style="font-size:18px">${esc(x.name)}</b></div><div class="row wrap" style="gap:8px;margin-top:10px">${Acct.canEdit(x) ? `<button class="btn sm ghost" data-act="editProfile" data-id="${esc(x.id)}">${ic('edit')} Profil</button>` : ''}${Acct.memberBtn(x)}</div><dl class="sn-facts">${facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl></div>`;
    }).join('')}</div></section>`;
    h += `<section class="sec"><h2 class="lkh">Kdo co smí</h2><div class="sn-tblw"><table class="sn-tbl"><thead><tr><th>Oblast</th>${ps.map(x => `<th>${acctOf(x.id) && acctOf(x.id).role !== 'admin' ? `<button class="link sn-who" data-act="acctMember" data-id="${esc(x.id)}" title="Upravit, kam má ${esc(x.name)} přístup">${esc(x.name)} ${ic('edit')}</button>` : esc(x.name)}</th>`).join('')}</tr></thead><tbody>${Acct.AREAS.map(([k, l]) => `<tr><th scope="row">${esc(SHORT[k] || l)}</th>${ps.map(x => `<td class="${Acct.can(k, x) ? 'on' : 'off'}" aria-label="${Acct.can(k, x) ? 'smí' : 'nesmí'}">${Acct.can(k, x) ? ic('check') : ic('x')}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="small mut" style="margin-top:6px">Přístupy změníte klepnutím na jméno v záhlaví tabulky (nebo u člena tlačítkem Přístupy). Správce smí všechno – vlastní nákupní seznam má jen ten, komu ho zapnete.</p></section>`;
    h += card('Služby a data', 'cloud', [
      row('Synchronizace rodiny', Sync.linked ? (Sync.last ? 'naposledy ' + esc(ago(Sync.last)) : 'propojeno') + (Sync.err ? ` <span class="sn-s bad">${esc(Sync.err)}</span>` : '') : '<span class="sn-s off">nepropojeno</span>'),
      row('Noční zálohy na serveru', yes(Sync.linked, 'Každou noc, 30 dní zpět', 'Bez propojení'), 'data-act="srvBackups"'),
      row('Kalendář Google', g && g.set ? (g.err ? `<span class="sn-s bad">${esc(g.err === 'private' ? 'neveřejná adresa – vložte tajnou adresu iCal' : g.err)}</span>` : yes(true, 'Napojený')) : '<span class="mut">nenapojený</span>', go('kal')),
      row('Bakaláři', bk ? (bk.status === 'ok' ? yes(true, 'Připojeno') + (bk.notify && bk.notify.length ? ` · upozornění: ${esc(bk.notify.map(i => (S.profiles[i] || {}).name).filter(Boolean).join(', '))}` : '') : `<span class="sn-s bad">${esc(bk.err || 'nepřipojeno')}</span>`) : '<span class="mut">nepřipojeno</span>', go('skola')),
      row('Nákupní seznam', yes(typeof Shop !== 'undefined' && Shop.joined, 'Založený', 'Nezaložený'), go('shop')),
      row('Kalendář vidí', esc(ps.filter(x => Acct.can('kalendar', x)).map(x => x.name).join(', ') || 'nikdo')),
      row('Rodinná výzva', `${S.family.goal || 600} XP týdně`, 'data-act="famGoal"'),
      row('Verze aplikace', '<span id="sVer">…</span>')
    ]);
    setTimeout(fillVer, 0);
    return h;
  }
  return { view, adminView };
})();
