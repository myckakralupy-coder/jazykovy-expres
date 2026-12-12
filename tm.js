/* Rodinný expres – čas učení (jak často a jak dlouho se kdo učí).
   Počítá se jen opravdové učení:
   - jen v předmětech (jazyky, matika, čeština, dějepis, přírodopis včetně poznávačky),
   - jen když je aplikace vidět (ne v pozadí, ne se zhasnutým telefonem),
   - jen do 90 s od posledního klepnutí, psaní nebo posunutí stránky. Když se nic neděje,
     hodiny stojí – otevřená aplikace bez akce se nezapočítá.
   Každý telefon si vede svůj záznam (žádné přepisování mezi telefony), přehled je sečte. */
'use strict';
const Tm = (() => {
  const IDLE = 90e3, TICK = 5e3, GAP = 10 * 60e3, KEEP_D = 120, KEEP_S = 300;
  const dev = (() => { let d = lsGet('jx1:tmdev'); if (!d || !/^[a-z0-9]{6,12}$/.test(d)) { d = Math.random().toString(36).slice(2, 10).replace(/[^a-z0-9]/g, 'x').padEnd(8, 'x'); lsSet('jx1:tmdev', d); } return d; })();
  const key = pid => `tm-${pid}-${dev}`;
  const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  let last = 0, over = null, lastFlush = Date.now(), sess = null, timer = 0;
  const pend = {}; /* pid → den → předmět → sekundy (ještě neuložené) */

  function ctx() {
    if (typeof CUR !== 'function' || !CUR() || document.visibilityState !== 'visible') return null;
    if (over) return over;
    return V.lang && V.lang !== 'hub' ? V.lang : null;
  }
  function rec(pid) {
    const r = S.custom[key(pid)];
    return r && r.d ? r : { id: key(pid), lang: 'school', t: 'tm', for: pid, dev, d: {}, s: [] };
  }
  function tick() {
    const c = ctx(), now = Date.now();
    if (!c || now - last > IDLE) { if (sess && now - sess.b > GAP) endSess(); return; }
    const pid = CUR().id;
    if (!sess || sess.pid !== pid || sess.s !== c || now - sess.b > GAP) { endSess(); sess = { pid, s: c, a: now - TICK, b: now, sec: 0 }; }
    sess.b = now; sess.sec += TICK / 1000;
    const day = dk(now), P = pend[pid] || (pend[pid] = {}), D = P[day] || (P[day] = {});
    D[c] = (D[c] || 0) + TICK / 1000;
    if (now - lastFlush > 60e3) flush();
  }
  function endSess() { if (sess) { flush(); sess = null; } }
  /* uložit (jednou za minutu, při odchodu z aplikace a při konci učení) */
  function flush() {
    lastFlush = Date.now();
    const pids = new Set(Object.keys(pend)); if (sess) pids.add(sess.pid);
    if (!pids.size) return;
    const cut = dk(Date.now() - KEEP_D * 864e5);
    for (const pid of pids) {
      const r = rec(pid), P = pend[pid] || {};
      for (const [day, subs] of Object.entries(P)) { const D = r.d[day] || (r.d[day] = {}); for (const [s, sec] of Object.entries(subs)) D[s] = Math.round((D[s] || 0) + sec); }
      for (const day of Object.keys(r.d)) if (day < cut) delete r.d[day];
      if (sess && sess.pid === pid && sess.sec >= 10) {
        const row = [sess.a, sess.b, sess.s, Math.round(sess.sec)], i = r.s.findIndex(x => x[0] === sess.a);
        if (i >= 0) r.s[i] = row; else r.s.push(row);
        if (r.s.length > KEEP_S) r.s = r.s.slice(-KEEP_S);
      }
      r.updatedAt = Date.now(); S.custom[r.id] = r; delete pend[pid];
    }
    save();
  }
  /* poznávačka a další okna mimo předmět: „teď se učí X“ */
  const enter = s => { over = s; last = Date.now(); };
  const leave = () => { over = null; flush(); };

  function init() {
    const poke = () => { last = Date.now(); };
    ['pointerdown', 'keydown', 'input', 'wheel', 'touchmove', 'scroll'].forEach(e => addEventListener(e, poke, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') flush(); });
    addEventListener('pagehide', flush);
    clearInterval(timer); timer = setInterval(tick, TICK);
  }

  /* ---------- přehledy (sečte všechny telefony) ---------- */
  function recs(pid) { return Object.values(S.custom).filter(r => r && r.t === 'tm' && r.for === pid && r.d); }
  function days(pid) {
    const out = {};
    const add = (day, s, sec) => { const D = out[day] || (out[day] = {}); D[s] = (D[s] || 0) + sec; };
    recs(pid).forEach(r => Object.entries(r.d).forEach(([day, subs]) => Object.entries(subs).forEach(([s, sec]) => add(day, s, sec))));
    Object.entries(pend[pid] || {}).forEach(([day, subs]) => Object.entries(subs).forEach(([s, sec]) => add(day, s, sec)));
    return out;
  }
  function sessions(pid) {
    const all = [];
    recs(pid).forEach(r => (r.s || []).forEach(x => all.push(x)));
    if (sess && sess.pid === pid && sess.sec >= 10 && !all.some(x => x[0] === sess.a)) all.push([sess.a, sess.b, sess.s, Math.round(sess.sec)]);
    return all.sort((a, b) => a[0] - b[0]);
  }
  const daySec = D => Object.values(D || {}).reduce((a, b) => a + b, 0);
  /* posledních n dní (nejstarší první) */
  function lastDays(pid, n) {
    const d = days(pid), out = [], now = Date.now();
    for (let i = n - 1; i >= 0; i--) { const t = now - i * 864e5, k = dk(t); out.push({ k, t, sec: daySec(d[k]), by: d[k] || {} }); }
    return out;
  }
  /* souhrn za týden (od pondělí) a za 7 dní zpět */
  function summary(pid) {
    const now = new Date(), wd = (now.getDay() + 6) % 7, mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - wd).getTime();
    const d = days(pid), week = {}, sess7 = sessions(pid).filter(x => x[0] >= now.getTime() - 7 * 864e5);
    let wsec = 0, wdays = 0, prev = 0;
    for (let i = 0; i <= wd; i++) { const D = d[dk(mon + i * 864e5)]; const s = daySec(D); wsec += s; if (s >= 120) wdays++; Object.entries(D || {}).forEach(([k, v]) => { week[k] = (week[k] || 0) + v; }); }
    for (let i = 0; i < 7; i++) prev += daySec(d[dk(mon - (7 - i) * 864e5)]);
    let streak = 0; for (let i = 0; i < 60; i++) { const s = daySec(d[dk(Date.now() - i * 864e5)]); if (s >= 120) streak++; else if (i > 0) break; }
    const avg = sess7.length ? Math.round(sess7.reduce((a, x) => a + x[3], 0) / sess7.length) : 0;
    return { wsec, wdays, wdOf: wd + 1, prev, week, streak, sess7: sess7.length, avg, today: daySec(d[dk(Date.now())]) };
  }
  const fmt = sec => { const m = Math.round(sec / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}`; };

  return { init, enter, leave, flush, days, sessions, lastDays, summary, fmt, dk, _: { tick, ctx, get last() { return last; }, set last(v) { last = v; }, pend, IDLE, TICK } };
})();
