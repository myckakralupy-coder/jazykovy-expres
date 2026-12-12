/* Jazykový expres – vtipné animace s maskotem Expresíkem: pochvala za správnou odpověď,
   povzbuzení po chybě a oslava série. Trvají chvilku, nic neblokují a dají se vypnout
   v Já → Nastavení → Cvičení a zvuky. Při omezení pohybu v systému se nehrají. */
'use strict';
const Fun = (() => {
  let combo = 0, last = 0, cur = null, tm = 0;
  const lastV = { ok: '', bad: '' };
  const P = a => a[Math.floor(Math.random() * a.length)];
  const off = () => {
    const p = CUR(); if (p && p.set && (p.set.fun === false || p.set.focus)) return true;
    try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  };
  const OKT = ['Paráda!', 'Výborně!', 'Za jedna!', 'Bomba!', 'Přesně tak!', 'Jsi jednička!', 'Tak tohle umíš!', 'Super!', 'Mazec!'];
  const BADT = ['Ups! Nevadí.', 'Skoro!', 'Chyba je kamarád.', 'Zkusíme to znovu!', 'Jejda! Teď už víš proč.', 'Tohle se ještě naučíme!'];

  /* ---------- rekvizity (SVG) ---------- */
  const STAR = c => `<svg viewBox="0 0 24 24"><path d="M12 1l3.1 7 7.6.7-5.8 5 1.8 7.5L12 17.3 5.3 21.2l1.8-7.5-5.8-5 7.6-.7z" fill="${c || '#ffd23f'}" stroke="#e0a800" stroke-width=".8"/></svg>`;
  const HEART = c => `<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3.1A4.6 4.6 0 0 1 20 10c0 5.8-8 11-8 11z" fill="${c || '#ff6b8b'}"/></svg>`;
  const GLASSES = '<svg class="fx-over fx-glasses" viewBox="0 0 120 120"><path d="M34 47h24q2 0 2 3v5q0 9-12 9h-4q-11 0-11-9v-5q0-3 1-3zM62 47h24q1 0 1 3v5q0 9-11 9h-4q-12 0-12-9v-5q0-3 2-3z" fill="#1d1d24"/><path d="M58 51h4" stroke="#1d1d24" stroke-width="3"/><path d="M38 50l6 0M66 50l6 0" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/></svg>';
  const CROWN = '<svg class="fx-over fx-crown" viewBox="0 0 120 120"><path d="M38 24l7-16 8 11 7-14 7 14 8-11 7 16z" fill="#ffd23f" stroke="#c98f00" stroke-width="2" stroke-linejoin="round"/><circle cx="45" cy="9" r="3" fill="#ff6b6b"/><circle cx="60" cy="5" r="3" fill="#4dabf7"/><circle cx="75" cy="9" r="3" fill="#51cf66"/></svg>';
  const FLAME = '<svg class="fx-flame" viewBox="0 0 60 40"><path d="M0 20Q20 2 54 12q-12 8 0 16Q20 38 0 20z" fill="#ff922b"/><path d="M14 20Q26 9 50 15q-8 5 0 10Q26 31 14 20z" fill="#ffd23f"/></svg>';
  const BANANA = '<svg class="fx-banana" viewBox="0 0 64 40"><path d="M4 30q26 14 56-16q-4 22-30 26q-18 2-26-10z" fill="#ffd43b" stroke="#c99a00" stroke-width="2"/><path d="M60 14l3-5" stroke="#6b4f00" stroke-width="3" stroke-linecap="round"/><path d="M10 31q-8 4-9-3M20 36q-6 6-11 2" stroke="#c99a00" stroke-width="3" fill="#ffd43b" stroke-linecap="round"/></svg>';
  const CLOUD = (c, cls) => `<svg class="${cls}" viewBox="0 0 100 60"><path d="M22 52a18 18 0 0 1 2-36 22 22 0 0 1 42-4 17 17 0 0 1 14 31 12 12 0 0 1-8 9z" fill="${c}"/></svg>`;
  const SUN = '<svg class="fx-sun" viewBox="0 0 80 80"><g stroke="#ffb703" stroke-width="5" stroke-linecap="round"><path d="M40 4v10M40 66v10M4 40h10M66 40h10M14 14l7 7M59 59l7 7M66 14l-7 7M21 59l-7 7"/></g><circle cx="40" cy="40" r="17" fill="#ffd23f"/><path d="M33 42q7 7 14 0" stroke="#7a4a00" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="34" cy="36" r="2.5" fill="#7a4a00"/><circle cx="46" cy="36" r="2.5" fill="#7a4a00"/></svg>';
  const M = mood => `<svg viewBox="0 0 120 120" aria-hidden="true">${mascotInner(mood)}</svg>`;
  const span = (cls, style, inner) => `<span class="${cls}" style="${style || ''}">${inner || ''}</span>`;

  /* ---------- scénky ---------- */
  const OK = {
    jump: t => ({ m: M('cheer'), props: [1, 2, 3, 4].map(i => span('fx-pop fx-star', `left:${[18, 76, 30, 66][i - 1]}%;top:${[34, 28, 70, 66][i - 1]}%;animation-delay:${0.5 + i * 0.08}s`, STAR(['#ffd23f', '#ff8fab', '#7bdff2', '#ffd23f'][i - 1]))).join(''), t }),
    cool: t => ({ m: M('happy') + GLASSES + span('fx-glint', '', STAR('#fff')), t: P(['Frajer!', 'Za jedna!', 'Machr!']) }),
    rocket: t => ({ m: FLAME + M('cheer'), props: [0, 1, 2, 3, 4].map(i => span('fx-trail fx-star', `left:${8 + i * 19}%;top:${78 - i * 15}%;animation-delay:${0.15 + i * 0.17}s`, STAR(i % 2 ? '#ffd23f' : '#ff922b'))).join(''), t: 'To je raketa!' }),
    dance: t => ({ m: M('cheer'), props: ['♪', '♫', '♪', '♫'].map((n, i) => span('fx-note', `left:${[30, 64, 40, 72][i]}%;animation-delay:${0.3 + i * 0.25}s;--dx:${[-30, 26, -14, 34][i]}px`, n)).join(''), t }),
    puff: t => ({ m: M('happy') + [0, 1, 2].map(i => span('fx-heart', `animation-delay:${0.35 + i * 0.28}s;--dx:${[-26, 18, -6][i]}px`, HEART(['#ff6b8b', '#ff8fab', '#ff4d6d'][i]))).join(''), t: 'Tú-tú! ' + t, snd: 'whistle' })
  };
  const BAD = {
    banana: t => ({ m: M('dizzy'), props: span('fx-ban', '', BANANA) + span('fx-dizzy', '', [0, 1, 2].map(i => span('fx-dz', `--a:${i * 120}deg`, STAR('#ffd23f'))).join('')), t, snd: 'slip' }),
    think: t => ({ m: M('oops'), props: ['?', '?', '?'].map((q, i) => span('fx-q', `left:${[30, 50, 68][i]}%;animation-delay:${0.25 + i * 0.22}s;font-size:${[30, 40, 28][i]}px`, q)).join(''), t: P(['Hmm… ještě jednou?', 'Hmm, tady něco nesedí.']) }),
    steam: t => ({ m: M('oops') + [0, 1, 2].map(i => span('fx-steam', `animation-delay:${0.2 + i * 0.22}s;--dx:${[-34, 22, -8][i]}px`, CLOUD('#c7ccd6', ''))).join(''), t: P(['Pšš… zkusíme to znovu!', 'Uf! Ještě jednou.']) }),
    boing: t => ({ m: M('oops'), props: span('fx-wall', '') + span('fx-boing', '', 'BOING!'), t: P(['Skoro!', 'Boing! Skoro!']), snd: 'boing' }),
    rain: t => ({ m: span('fx-sad', '', M('oops')) + span('fx-glad', '', M('happy')), props: CLOUD('#9aa5b8', 'fx-cloud') + [0, 1, 2, 3].map(i => span('fx-drop', `left:${40 + i * 6}%;animation-delay:${0.25 + i * 0.12}s`)).join('') + SUN, t: P(['Chyba je kamarád.', 'Nevadí, zase vysvitne sluníčko!']) })
  };
  const COMBO = {
    crown: (n, t) => ({ m: M('cheer') + CROWN, props: [0, 1, 2, 3, 4, 5].map(i => span('fx-pop fx-star', `left:${[12, 82, 22, 74, 46, 52][i]}%;top:${[40, 36, 74, 72, 6, 92][i]}%;animation-delay:${0.55 + i * 0.07}s`, STAR(i % 2 ? '#ffd23f' : '#ff922b'))).join(''), t }),
    fireworks: (n, t) => ({ m: M('cheer') + CROWN, props: [0, 1, 2].map(i => span('fx-burst', `left:${[16, 80, 50][i]}%;top:${[30, 24, 4][i]}%;animation-delay:${0.2 + i * 0.25}s;--c:${['#ff6b6b', '#4dabf7', '#ffd23f'][i]}`, Array.from({ length: 10 }, (_, k) => `<i style="--a:${k * 36}deg"></i>`).join(''))).join(''), t })
  };

  /* ---------- přehrání ---------- */
  function show(cls, sc, dur) {
    clear();
    const el = document.createElement('div');
    el.className = 'fun ' + cls; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `${sc.props || ''}<div class="fx-m">${sc.m}</div><div class="fx-b">${esc(sc.t)}</div>`;
    document.body.appendChild(el);
    cur = el;
    if (sc.snd) setTimeout(() => SFX.play(sc.snd), 260);
    tm = setTimeout(clear, dur || 2100);
  }
  function clear() { clearTimeout(tm); if (cur) { cur.remove(); cur = null; } }
  function pickV(map, kind) { const ks = Object.keys(map).filter(k => k !== lastV[kind]); const k = P(ks); lastV[kind] = k; return k; }
  function ok(o) {
    o = o || {};
    if (Date.now() - last > 180000) combo = 0;
    combo++; last = Date.now();
    if (off()) return;
    if (combo === 3 || combo === 5 || combo === 10 || (combo > 10 && combo % 10 === 0)) {
      const t = combo >= 10 ? `${combo} v řadě – neporazitelný!` : combo === 5 ? 'Jsi v ráži! 5 v řadě' : 'Série 3!';
      const v = combo >= 10 ? 'fireworks' : 'crown';
      show('v-' + v, COMBO[v](combo, t), 2300);
      if (combo >= 10) confetti();
      return;
    }
    const v = o.v || pickV(OK, 'ok');
    show('v-' + v, OK[v](P(OKT)));
  }
  function bad(o) {
    o = o || {};
    combo = 0; last = Date.now();
    if (off()) return;
    const v = o.v || pickV(BAD, 'bad');
    show('v-' + v, BAD[v](P(BADT)));
  }
  /* konec kola nebo testu: velká oslava, nebo povzbuzení */
  function big(kind, val) {
    if (off()) return;
    if (kind === 'grade') {
      if (val <= 2) show('v-fireworks', COMBO.fireworks(0, val === 1 ? 'Za jedna! Šampion!' : 'Za dva! Skvělá práce!'), 2600);
      else if (val === 3) show('v-dance', OK.dance('Dobrý základ! Ještě kousek.'), 2300);
      else show('v-rain', BAD.rain('Příště to bude lepší!'), 2400);
    } else if (kind === 'round') {
      if (val >= 3) show('v-crown', COMBO.crown(0, 'Mistrovské kolo!'), 2300);
      else if (val >= 2) show('v-dance', OK.dance('Hotovo! Dobrá práce.'), 2200);
    }
  }
  return { ok, bad, big, clear, get combo() { return combo; }, _: { OK, BAD, COMBO, show } };
})();
