/* Rodinný expres – Výživa: výcuc podcastu Institutu moderní výživy (IMV) po tématech.
   Téma = hlavní sdělení, pár vět co platí, pomůcka na vyzkoušení, mýtus, malý úkol a odkaz na díl. Doplňky mají vlastní záložku:
   základ, podle potřeby, zbytečné a pozor, s dávkou a formou. Dětem se neukazují dávky doplňků, hubnutí ani alkohol.
   Obsah je ve vyzdata.js, kresby ve vyzobr.js, otázky jedou přes společný motor QUIZ. */
'use strict';
const VYZIVA = (() => {
  const D = VyzData, O = VyzObr;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), cz = (n, d) => Number(n).toLocaleString('cs-CZ', { maximumFractionDigits: d || 0 });
  const nb1 = t => t.replace(/(^|[\s(>„])([KkSsVvZzOoUuAaIi]) (?=\S)/g, '$1$2\u00a0'), nb = t => nb1(nb1(String(t).replace(/(\d) (?=[^\s<])/g, '$1\u00a0')));
  const hod = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  const MES = ['', 'leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
  const kdyz = d => { const [r, m] = d.split('-'); return m ? `${MES[+m]} ${r}` : r; };

  /* ===================== kdo se dívá a co má hotové ===================== */
  function kdo(p) {
    p = p || CUR(); const q = p && typeof Fit !== 'undefined' ? Fit.P(p.id) : null, dite = !p || p.age !== 'adult', vek = q ? q.age : dite ? 13 : 45;
    const kid = dite || vek < 18; return { p, kid, vek, f: !!(q && q.f), kg: q ? Math.round(q.kg) : kid ? 50 : 80, zna: !!(q && q.set) };
  }
  function zaz() { const p = CUR(); if (!p) return null; const k = p.id + '_vy', x = S.progress[k] || (S.progress[k] = { pid: p.id, lang: 'vy', topics: {}, tests: [], now: null, updatedAt: 0 }); x.seen = x.seen || {}; return x; }
  const sn = k => { const p = CUR(), x = p && S.progress[p.id + '_vy']; return (x && x.seen && x.seen[k]) || 0; }, ma = k => !!sn(k);
  function zapis(k, xp) { const x = zaz(), p = CUR(); if (!x || x.seen[k]) return 0; x.seen[k] = Date.now(); x.updatedAt = Date.now(); if (xp) addXP(p, xp); touch(p); save(); return xp || 0; }
  /* přepínače: sloučení mezi zařízeními bere vyšší čas, proto sudý čas = zapnuto, lichý = vypnuto */
  const je = k => { const v = sn(k); return v > 0 && v % 2 === 0; };
  function prepni(k) { const x = zaz(), z = !je(k); if (!x) return z; let t = Math.max(Date.now(), (x.seen[k] || 0) + 1); if (t % 2 === (z ? 1 : 0)) t++; x.seen[k] = t; x.updatedAt = Date.now(); touch(CUR()); save(); return z; }
  /* dítě, nebo dospělý: ptají se na to i otázky, proto na chvíli zapamatované */
  let _d = {}; const dite = () => { const p = CUR(), t = Date.now(); if (!p) return true; if (_d.p !== p.id || t - _d.t > 1500) _d = { p: p.id, t, v: kdo(p).kid }; return _d.v; };
  const TX = (t, w) => { const x = w.kid && t.kid ? Object.assign({}, t, t.kid) : Object.assign({}, t); x.b = x.b.slice(); if (!w.kid && t.sen && w.vek >= 60) x.b.unshift(t.sen); return x; };
  const temata = w => D.TEM.filter(t => !(w.kid && t.ad)), hot = id => ma('v:' + id);

  /* ===================== díl podcastu ===================== */
  const dil = x => D.DILY.find(r => r[0] === x || r[1] === x), url = r => 'https://www.youtube.com/watch?v=' + r[1];
  const zdroj = x => { const r = dil(x); return r ? `<a class="vzzd" href="${url(r)}" target="_blank" rel="noopener">${ic('play')}<span>${/^S\d/.test(r[0]) ? esc(r[0]) + ' · ' : ''}${kdyz(r[2])}</span></a>` : ''; };
  /* díly o hubnutí a alkoholu se dětem nenabízejí */
  const DOSPD = /hubnut|GLP|alkohol|menopauz|autofág/i, proNej = x => { const r = dil(x); return r && !(dite() && DOSPD.test(r[3])); };
  const zdroje = d0 => zdr2(d0.filter(proNej)), zdr2 = d => (d && d.length ? `<div class="vzzdr"><span class="small mut">Odkud to je</span><div class="chips">${d.map(zdroj).join('')}</div></div>` : '');

  /* ===================== celoobrazovková vrstva ===================== */
  let L = null;
  function vrstva(nadpis, telo, pata, tr) {
    uklid(); $('#layer').innerHTML = `<div class="lx vzx ${tr || ''}" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(nadpis)}"><div class="lx-top"><button class="icon-btn" id="vzX" aria-label="Zavřít">${ic('x')}</button><span class="grow vzttl">${esc(nadpis)}</span></div><div class="lx-body" id="vzB">${telo}</div>${pata ? `<div class="lx-foot"><div class="foot-row">${pata}</div></div>` : ''}</div>`;
    document.body.style.overflow = 'hidden'; $('#vzX').onclick = zavri; L = { kl: e => { $('.vzx').classList.add('kb'); if (e.key === 'Escape' && !$('#dlg').firstChild) { e.preventDefault(); zavri(); } } }; addEventListener('keydown', L.kl, true); $('#vzB').scrollTop = 0; $('.vzx').focus({ preventScroll: true });
  }
  function uklid() { if (!L) return; removeEventListener('keydown', L.kl, true); clearInterval(L.iv); clearTimeout(L.to); L = null; }
  function zavri() { uklid(); $('#layer').innerHTML = ''; document.body.style.overflow = ''; if (V.lang === 'vy') { const y = scrollY; renderTab(); scrollTo(0, y); } }

  /* ===================== téma ===================== */
  function otevri(id) {
    const w = kdo(), T = D.TEM.find(t => t.id === id); if (!T || (w.kid && T.ad)) return; const t = TX(T, w), li = temata(w), i = li.findIndex(x => x.id === id);
    let dal = null; for (let j = 1; j < li.length; j++) { const x = li[(i + j) % li.length]; if (!hot(x.id)) { dal = x; break; } }
    vrstva(t.n, `<div class="vzhl"><span class="vzob b${i % 5}">${O.tema(t.i || id)}</span><h1>${nb(t.h)}</h1></div>
      <ul class="vzpl">${t.b.map(x => `<li>${nb(x)}</li>`).join('')}</ul>
      ${t.drv ? `<div class="vzdt"><div><span>Dřív říkali</span><s>${nb(esc(t.drv[0]))}</s></div>${ic('next')}<div><span>Teď platí</span><b>${nb(esc(t.drv[1]))}</b></div></div>` : ''}
      ${(t.w || []).filter(x => W[x] && !(w.kid && W[x].ad)).map(x => `<section class="vzw" data-w="${x}">${W[x].h(w, t)}</section>`).join('')}
      ${t.my ? mytus(t.my) : ''}
      <button class="vzzk" id="vzZk" aria-pressed="${je('z:' + id)}"><span class="vzck">${ic('check')}</span><span><b>Zkus to</b>${nb(esc(t.zk))}</span></button>
      ${t.dl && typeof Fit !== 'undefined' && Acct.can('fitness') ? `<button class="btn soft wide vzdl" data-act="vyFit" data-t="${t.dl[0]}">${ic('dumb')} ${esc(t.dl[1])}</button>` : ''}
      ${t.of ? `<p class="vzof">${nb(esc(t.of))}</p>` : ''}${zdroje(t.d)}`,
    `<button class="btn" id="vzOk">${dal ? `${hot(id) ? 'Další' : 'Hotovo, další'}: ${esc(TX(dal, w).n)}` : 'Hotovo'}</button>`);
    svaz($('#vzB'), w, t);
    $('#vzZk').onclick = e => { const z = prepni('z:' + id); e.currentTarget.setAttribute('aria-pressed', String(z)); if (z) { SFX.play('ok'); if (zapis('zx:' + id, 2)) toast('Výborně! +2 XP'); } };
    $('#vzOk').onclick = () => { const n = zapis('v:' + id, 5); if (n) { SFX.play('win'); if (temata(w).every(x => hot(x.id))) { confetti(); toast('Všechna témata máš přečtená. Paráda!'); } } if (dal) otevri(dal.id); else zavri(); };
  }
  function mytus(m) { return `<section class="vzmy"><p class="vzlab">Pravda, nebo mýtus?</p><p class="vztv">${nb(esc(m[0]))}</p><div class="vzpm"><button data-a="1">Pravda</button><button data-a="0">Mýtus</button></div><p class="vzod" hidden></p></section>`; }
  function svaz(B, w, t) {
    B.querySelectorAll('.vzw').forEach(e => { const x = W[e.dataset.w]; if (x && x.b) x.b(e, w, t); });
    const m = B.querySelector('.vzmy'); if (m) m.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { const ok = +b.dataset.a === t.my[1]; m.querySelectorAll('[data-a]').forEach(q => { q.disabled = true; q.classList.toggle('sp', +q.dataset.a === t.my[1]); q.classList.toggle('no', q === b && !ok); }); const o = m.querySelector('.vzod'); o.hidden = false; o.innerHTML = `<b>${ok ? 'Přesně tak.' : t.my[1] ? 'Je to pravda.' : 'Je to mýtus.'}</b> ${nb(esc(t.my[2]))}`; SFX.play(ok ? 'ok' : 'bad'); zapis('m:' + t.id, ok ? 1 : 0); }; });
  }
  /* samotná pomůcka ze stránky Výživa */
  function pomucka(id) { const w = kdo(), x = W[id]; if (!x || (w.kid && x.ad)) return; vrstva((w.kid && x.nk) || x.n, `<section class="vzw sam" data-w="${id}">${x.h(w, {})}</section>`, '', 'pom'); svaz($('#vzB'), w, {}); }

  /* ===================== pomůcky ===================== */
  const pruh = (p, t) => `<div class="vzpr"><i style="width:${cl(p, 0, 100)}%"></i><span>${t}</span></div>`;
  const posuv = (id, n, a, b, k, v, vy) => `<label class="vzsl"><span>${n}</span><b id="${id}V">${vy}</b><input type="range" id="${id}" min="${a}" max="${b}" step="${k}" value="${v}"></label>`;
  const zeton = (x, h, tr) => `<button class="vzje${tr || ''}" data-j="${x.id}"><i aria-hidden="true">${x.e}</i><b>${esc(x.n)}</b><span>${h}</span></button>`;
  const W = {
    /* talíř: přidávej jídla a uvidíš, co chybí */
    talir: { n: 'Slož si talíř', i: 'talir',
      h: () => `<h2>Slož si talíř</h2><div class="vztal"><svg viewBox="0 0 220 200" aria-hidden="true"><circle cx="100" cy="104" r="92" fill="rgba(60,40,0,.12)"/><circle cx="96" cy="98" r="92" fill="#fffdf8" stroke="#e4d9c6" stroke-width="2"/><g class="zn"><path data-z="z" d="M93 20A78 78 0 0 0 93 176Z"/><path data-z="b" d="M99 20A78 78 0 0 1 174 95H99Z"/><path data-z="p" d="M99 101H174A78 78 0 0 1 99 176Z"/></g></svg><div class="vztok"></div></div><p class="vzver" aria-live="polite"></p><div class="seg vzreg" role="group" aria-label="Druh jídla">${[['b', 'Bílkoviny'], ['p', 'Příloha'], ['z', 'Zelenina, ovoce'], ['t', 'Tuky'], ['d', 'Pití']].map(([k, n], i) => `<button data-r="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div><div class="vzjl"></div>`,
      b: (e, w) => {
        const st = { r: 'b', a: [] }, M = { z: [[25, 37], [36, 57], [21, 61], [37, 26], [32, 79]], b: [[57, 32], [71, 41], [58, 45]], p: [[57, 62], [71, 61], [58, 79]], t: [[94, 62], [94, 84]], d: [[94, 15], [94, 37]] };
        const kresli = () => {
          e.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.r === st.r)));
          e.querySelector('.vzjl').innerHTML = D.JID.filter(x => x.k === st.r).map(x => zeton(x, x.g, st.a.includes(x) ? ' on' : '')).join('');
          const n = {}; e.querySelector('.vztok').innerHTML = st.a.map(x => { const i = n[x.k] = (n[x.k] || 0) + 1, m = M[x.k][i - 1]; return m ? `<button class="vzt" style="left:${m[0]}%;top:${m[1]}%" data-x="${x.id}" aria-label="Vrátit: ${esc(x.n)}">${x.e}</button>` : ''; }).join('');
          for (const z of ['z', 'b', 'p']) e.querySelector(`[data-z="${z}"]`).classList.toggle('pl', st.a.some(x => x.k === z));
          const je2 = k => st.a.some(x => x.k === k), B = st.a.reduce((s, x) => s + x.b, 0), F = st.a.reduce((s, x) => s + x.v, 0), Z = st.a.reduce((s, x) => s + x.z, 0), ch = [!je2('z') && 'zelenina nebo ovoce', !je2('b') && 'něco s bílkovinou', !je2('p') && 'příloha'].filter(Boolean), kola = st.a.some(x => x.id === 'kola');
          let t = !st.a.length ? 'Začni třeba kuřetem nebo vejcem.' : ch.length ? `Chybí ještě ${ch.length > 1 ? ch.slice(0, -1).join(', ') + ' a ' + ch[ch.length - 1] : ch[0]}.` : Z < 150 ? 'Skoro. Zeleniny přidej, má zabrat půlku talíře.' : 'Tohle je vyvážený talíř.';
          const ok = !ch.length && Z >= 150; if (ok && !w.kid) t += ` Má asi ${B} g bílkovin a ${F} g vlákniny.`; if (kola) t += ' Kola k němu přidá 13 kostek cukru, voda žádnou.';
          const v = e.querySelector('.vzver'); v.textContent = nb(t); v.className = 'vzver' + (ok && !kola ? ' ok' : ''); if (ok && !kola && !st.h) { st.h = 1; SFX.play('ok'); zapis('w:talir', 2); }
        };
        e.onclick = ev => { const r = ev.target.closest('[data-r]'), j = ev.target.closest('[data-j]'), x = ev.target.closest('[data-x]'); if (r) st.r = r.dataset.r; else if (j) { const q = D.JID.find(z => z.id === j.dataset.j), i = st.a.indexOf(q), mx = M[q.k].length; if (i >= 0) st.a.splice(i, 1); else { if (st.a.filter(z => z.k === q.k).length >= mx) st.a.splice(st.a.findIndex(z => z.k === q.k), 1); st.a.push(q); SFX.play('tap'); } } else if (x) st.a = st.a.filter(q => q.id !== x.dataset.x); else return; kresli(); }; kresli();
      } },
    bilk: { n: 'Kolik bílkovin potřebuješ', i: 'bilk', ad: 1,
      h: w => `<h2>Kolik bílkovin potřebuješ</h2>${posuv('vzKg', 'Váha', 40, 150, 1, w.kg, w.kg + ' kg')}<div class="seg" role="group" aria-label="Situace">${[['den', 'Běžný den'], ['sila', 'Posiluju'], ['hub', 'Hubnu'], ['sen', 'Je mi přes 60']].map(([k, n]) => `<button data-m="${k}" aria-pressed="${k === (w.vek >= 60 ? 'sen' : 'den')}">${n}</button>`).join('')}</div><p class="vzcis"><b id="vzBm"></b><span id="vzBp"></span></p><p class="vzp2">Co už dnes bylo na talíři?</p><div class="vzjl">${D.JID.filter(x => x.b >= 4 && x.id !== 'hran').map(x => zeton(x, x.b + ' g')).join('')}</div><div id="vzBr"></div><p class="vzof">${nb('S větší nadváhou počítej ze zdravé váhy, ne z té na vahách.')}</p>`,
      b: (e, w) => {
        const R = { den: [1.2, 1.6], sila: [1.6, 2.1], hub: [1.4, 2], sen: [1.2, 2] }, st = { m: w.vek >= 60 ? 'sen' : 'den', kg: w.kg, a: {} };
        const kresli = () => { const [a, b] = R[st.m].map(x => Math.round(x * st.kg)), s = D.JID.reduce((q, x) => q + (st.a[x.id] || 0) * x.b, 0); $('#vzKgV', e).textContent = st.kg + ' kg'; $('#vzBm', e).textContent = `${a}–${b} g denně`; $('#vzBp', e).textContent = nb(`to je třikrát ${Math.round(a / 3)} až ${Math.round(b / 3)} g`); e.querySelectorAll('[data-m]').forEach(q => q.setAttribute('aria-pressed', String(q.dataset.m === st.m))); e.querySelectorAll('[data-j]').forEach(q => { const n = st.a[q.dataset.j] || 0; q.classList.toggle('on', !!n); q.dataset.n = n || ''; }); $('#vzBr', e).innerHTML = pruh(100 * s / a, s ? `${s} g ${s >= a ? '· máš splněno' : `· chybí ${a - s} g`}` : 'Klepni na jídla nahoře') + (s ? '<button class="link" data-nul>Začít znovu</button>' : ''); if (s >= a) zapis('w:bilk', 2); };
        $('#vzKg', e).oninput = q => { st.kg = +q.target.value; kresli(); }; e.onclick = q => { const m = q.target.closest('[data-m]'), j = q.target.closest('[data-j]'); if (m) st.m = m.dataset.m; else if (j) { st.a[j.dataset.j] = (st.a[j.dataset.j] || 0) + 1; SFX.play('tap'); } else if (q.target.closest('[data-nul]')) st.a = {}; else return; kresli(); }; kresli();
      } },
    vlak: { n: 'Vláknina za den', i: 'vlak',
      h: () => `<h2>Kolik vlákniny dnes máš?</h2><div class="vzjl">${D.JID.filter(x => x.v >= 1).sort((a, b) => b.v - a.v).map(x => zeton(x, x.v + ' g')).join('')}</div><div id="vzVr"></div>`,
      b: (e, w) => { const c = w.kid ? Math.min(25, w.vek + 5) : 30, a = {}; const kresli = () => { const s = D.JID.reduce((q, x) => q + (a[x.id] || 0) * x.v, 0); e.querySelectorAll('[data-j]').forEach(q => { const n = a[q.dataset.j] || 0; q.classList.toggle('on', !!n); q.dataset.n = n || ''; }); $('#vzVr', e).innerHTML = pruh(100 * s / c, s ? `${s} z ${c} g ${s >= c ? '· máš splněno' : ''}` : `Cíl je ${c} g`) + (s ? '<button class="link" data-nul>Začít znovu</button>' : ''); if (s >= c && zapis('w:vlak', 2)) SFX.play('ok'); }; e.onclick = q => { const j = q.target.closest('[data-j]'); if (j) { a[j.dataset.j] = (a[j.dataset.j] || 0) + 1; SFX.play('tap'); } else if (q.target.closest('[data-nul]')) for (const k in a) delete a[k]; else return; kresli(); }; kresli(); } },
    piti: { n: 'Co je v pití', i: 'cukr',
      h: w => `<h2>Co dnes piješ?</h2><div class="vzjl">${D.NAP.filter(x => !(w.kid && x.ad)).map(x => zeton(x, x.g)).join('')}</div><div class="vzkos" id="vzKo" aria-hidden="true"></div><p class="vzver" id="vzPv" aria-live="polite"></p><button class="link" data-nul hidden>Začít znovu</button>`,
      b: (e, w) => {
        const a = {}; const kresli = () => {
          const s = k => D.NAP.reduce((q, x) => q + (a[x.id] || 0) * x[k], 0), c = s('c'), k = s('k'), f = s('f'), n = Math.round(c / 4), pi = Object.keys(a).length, alk = ['pivo', 'vino', 'pana', 'punc'].reduce((q, i) => q + (a[i] || 0), 0);
          e.querySelectorAll('[data-j]').forEach(q => { const m = a[q.dataset.j] || 0; q.classList.toggle('on', !!m); q.dataset.n = m || ''; }); e.querySelector('[data-nul]').hidden = !pi;
          $('#vzKo', e).innerHTML = Array.from({ length: Math.min(n, 78) }, () => '<i></i>').join('');
          const t = []; if (!pi) t.push('Klepni na všechno, co dnes piješ.'); else if (c < 3) t.push('Bez cukru. Nejlepší volba je voda.'); else t.push(`${c} g cukru, to je ${n} ${plural(n, 'kostka', 'kostky', 'kostek')}. Každý den by to bylo ${cz(c * .365, c * .365 < 10 ? 1 : 0)} kg cukru za rok.`);
          if (!w.kid && k > 20) t.push(`Energie: ${cz(k)} kcal.`); const lim = w.kid ? 3 * w.kg : 400;
          if (f > 60) t.push(w.kid ? (f >= lim * .8 ? `Kofein ${f} mg. Pro tvoji váhu je to celý denní strop nebo víc.` : `Kofein ${f} mg. Pro děti je i to dost.`) : `Kofein ${f} mg${f > 400 ? ', to je nad denní strop 400 mg.' : ' z denního stropu 400 mg.'}`);
          if (alk) t.push(alk > 1 ? 'Mezi skleničky dej vodu a předem se najez.' : 'K alkoholu si nalij i sklenici vody.');
          $('#vzPv', e).textContent = nb(t.join(' ')); $('#vzPv', e).className = 'vzver' + (pi && c < 3 && !alk && !(w.kid && f) ? ' ok' : c > 50 || (w.kid && f > 100) ? ' ne' : ''); if (pi) zapis('w:piti', 2);
        };
        e.onclick = q => { const j = q.target.closest('[data-j]'); if (j) { a[j.dataset.j] = (a[j.dataset.j] || 0) + 1; SFX.play('tap'); } else if (q.target.closest('[data-nul]')) for (const k in a) delete a[k]; else return; kresli(); }; kresli();
      } },
    moc: { n: 'Piješ dost?', i: 'piti',
      h: () => `<h2>Piješ dost? Prozradí to barva</h2><div class="vzbar">${[['#fbf7dc', 'skoro čirá'], ['#f5e07a', 'světle žlutá'], ['#e0a92f', 'tmavě žlutá'], ['#9a5a1c', 'hnědá']].map(([c, n], i) => `<button data-c="${i}" aria-pressed="false"><i style="background:${c}"></i>${n}</button>`).join('')}</div><p class="vzver" aria-live="polite">Klepni na barvu své moči.</p>`,
      b: e => { const T = [['Piješ hodně, víc už nepřidávej. Po sportu doplň i něco slaného.', ''], ['Akorát. Tak to má být.', ' ok'], ['Napij se. A další sklenici si dej za hodinu.', ' ne'], ['Hned se napij. Když zůstane hnědá nebo je v ní krev, jdi k lékaři. Červenou umí udělat i řepa.', ' ne']]; e.onclick = q => { const b = q.target.closest('[data-c]'); if (!b) return; e.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const v = e.querySelector('.vzver'); v.textContent = nb(T[+b.dataset.c][0]); v.className = 'vzver' + T[+b.dataset.c][1]; SFX.play('tap'); }; } },
    sulk: { n: 'Kde se schovává sůl', i: 'sul',
      h: () => `<h2>Kolik soli v tom je?</h2><p class="vzp2">Tipni si a klepni. Červená čára je celá denní dávka.</p><div class="vzsk">${D.SULK.map(([n], i) => `<button data-i="${i}"><b>${esc(n)}</b><span class="vzsb"><i></i></span><em>?</em></button>`).join('')}</div>`,
      b: e => { e.onclick = q => { const b = q.target.closest('[data-i]'); if (!b || b.classList.contains('on')) return; const g = D.SULK[+b.dataset.i][1]; b.classList.add('on'); b.querySelector('i').style.width = cl(g / 6 * 100, 0, 100) + '%'; b.querySelector('em').textContent = cz(g, 1) + ' g'; SFX.play('tap'); if (e.querySelectorAll('.on').length === D.SULK.length) zapis('w:sulk', 2); }; } },
    tlak: { n: 'Co znamená můj tlak', i: 'prev', ad: 1,
      h: () => `<h2>Co znamená můj tlak</h2>${posuv('vzTs', 'Horní', 85, 220, 1, 125, '125')}${posuv('vzTd', 'Dolní', 45, 130, 1, 78, '78')}<p class="vzcis"><b id="vzTn"></b><span id="vzTp"></span></p><p class="vzof">${nb('Měř vsedě, po pěti minutách klidu, ráno a večer. Jedno číslo nic neznamená, důležitý je průměr z několika dní.')}</p>`,
      b: e => { const f = () => { const s = +$('#vzTs', e).value, d = +$('#vzTd', e).value; $('#vzTsV', e).textContent = s; $('#vzTdV', e).textContent = d; const r = s >= 180 || d >= 110 ? ['Velmi vysoký', 'Chvíli počkej v klidu a změř se znovu. Když zůstane, volej lékaři. S bolestí na hrudi, dušností, poruchou řeči nebo ochrnutím volej 155.', 3] : s >= 140 || d >= 90 ? ['Vysoký', 'Měř se pár dní a s čísly běž k lékaři.', 3] : s >= 120 || d >= 70 ? ['Zvýšený', 'Ještě to není nemoc, ale pracuj na tom: míň soli, víc zeleniny a pohybu, shodit kila navíc.', 2] : s < 95 || d < 55 ? ['Nízký', 'Když se ti nemotá hlava, většinou to nevadí. Pij dost a vstávej pomalu.', 1] : ['Ideální', 'Jen tak dál. Přeměř se zase za pár měsíců.', 0]; $('#vzTn', e).textContent = r[0]; $('#vzTp', e).textContent = nb(r[1]); $('.vzcis', e).className = 'vzcis t' + r[2]; }; $('#vzTs', e).oninput = f; $('#vzTd', e).oninput = f; f(); } },
    /* den podle spánku: poslední káva, energeťák, večeře, mobil */
    hod: { n: 'Poslední káva a večeře', nk: 'Tvůj večer a spánek', i: 'kdy',
      h: w => `<h2>${w.kid ? 'Tvůj večer podle spánku' : 'Tvůj den podle spánku'}</h2>${posuv('vzSp', 'Jdu spát', 1140, 1560, 15, w.kid ? 1290 : 1350, '')}${posuv('vzVs', 'Vstávám', 270, 660, 15, w.kid ? 390 : 375, '')}<div class="vzosa" id="vzOs" aria-hidden="true"></div><ul class="vzcas" id="vzCa"></ul>`,
      b: (e, w) => { const N = w.vek < 14 ? [540, 660] : w.vek < 18 ? [480, 600] : w.vek >= 65 ? [420, 480] : [420, 540]; const f = () => { const s = +$('#vzSp', e).value, v = +$('#vzVs', e).value, d = v + 1440 - s; $('#vzSpV', e).textContent = hod(s); $('#vzVsV', e).textContent = hod(v);
        const R = [...(w.kid ? [] : [['kava', '⚡', 'Energeťák a nakopávač', s - 780, 'nejpozději'], ['kava', '☕', 'Poslední káva', s - 540, 'nejpozději']]), ['jidlo', '🍽️', w.kid ? 'Večeře' : 'Poslední větší jídlo', s - 150, 'do'], ['mobil', '📵', 'Mobil a jasná světla pryč', s - 60, 'od']];
        $('#vzOs', e).innerHTML = `<i class="noc" style="left:${100 * (s - v) / (s - v + d)}%"></i>` + R.filter(r => r[3] > v).map(r => `<i class="b" style="left:${100 * (r[3] - v) / (s - v + d)}%">${r[1]}</i>`).join('');
        const ok = d >= N[0] && d <= N[1] + 30; $('#vzCa', e).innerHTML = R.map(r => `<li><i aria-hidden="true">${r[1]}</i><span>${r[2]}</span><b>${r[3] <= v ? 'dnes už ne' : `${r[4]} ${hod(r[3])}`}</b></li>`).join('') + `<li class="${ok ? 'ok' : 'ne'}"><i aria-hidden="true">😴</i><span>Spánek</span><b>${Math.floor(d / 60)} h${d % 60 ? ` ${d % 60} min` : ''}</b></li><li class="tx">${nb(ok ? 'Délka spánku je v pořádku.' : d < N[0] ? `Spíš málo. Potřebuješ aspoň ${N[0] / 60} hodin.` : `Víc než ${N[1] / 60} hodin už většinou nepomáhá.`)}</li>`; }; $('#vzSp', e).oninput = f; $('#vzVs', e).oninput = f; f(); } },
    trid: { n: 'Funguje to na hubnutí?', i: 'hub', ad: 1,
      h: () => `<h2>Funguje to na hubnutí?</h2><div class="vztr">${D.TRID.map(([n], i) => `<div class="r" data-i="${i}"><span>${esc(n)}</span><button data-a="1">Ano</button><button data-a="0">Ne</button><p hidden></p></div>`).join('')}</div>`,
      b: e => { let n = 0, ok = 0; e.onclick = q => { const b = q.target.closest('[data-a]'), r = q.target.closest('.r'); if (!b || r.classList.contains('h')) return; const x = D.TRID[+r.dataset.i], s = +b.dataset.a === x[1]; r.classList.add('h', x[1] ? 'fu' : 'nf'); r.querySelectorAll('button').forEach(z => { z.disabled = true; z.classList.toggle('sp', +z.dataset.a === x[1]); z.classList.toggle('no', z === b && !s); }); const p = r.querySelector('p'); p.hidden = false; p.textContent = nb(x[2]); n++; if (s) ok++; SFX.play(s ? 'ok' : 'bad'); if (n === D.TRID.length) { toast(`Hotovo: ${ok} z ${n} správně.`); zapis('w:trid', 3); } }; } },
    vymen: { n: 'Vyměň to za lepší', i: 'tuky',
      h: () => `<h2>Vyměň to za lepší</h2><div class="vzvy">${D.VYMEN.map(([a], i) => `<button data-i="${i}"><s>${esc(a)}</s>${ic('swap')}</button>`).join('')}</div>`,
      b: e => { e.onclick = q => { const b = q.target.closest('[data-i]'); if (!b || b.classList.contains('on')) return; const x = D.VYMEN[+b.dataset.i]; b.classList.add('on'); b.innerHTML = `<s>${esc(x[0])}</s><b>${nb(esc(x[1]))}</b><span>${nb(esc(x[2]))}</span>`; SFX.play('tap'); if (e.querySelectorAll('.on').length === D.VYMEN.length) zapis('w:vymen', 2); }; } },
    cvic: { n: 'Můžu s tím cvičit?', i: 'imu',
      h: () => `<h2>Můžu s tím cvičit?</h2><div class="vzpz" role="group" aria-label="Příznaky">${[['r', 'rýma'], ['k', 'škrábe v krku'], ['s', 'kašel'], ['h', 'horečka'], ['m', 'bolí svaly, slabost'], ['b', 'břicho, průjem'], ['x', 'bolí na hrudi, dusím se']].map(([k, n]) => `<button class="pill" data-p="${k}" aria-pressed="false">${n}</button>`).join('')}</div><p class="vzver" aria-live="polite">Vyber, co ti je.</p>`,
      b: e => { const s = new Set(); e.onclick = q => { const b = q.target.closest('[data-p]'); if (!b) return; const k = b.dataset.p; s.has(k) ? s.delete(k) : s.add(k); b.setAttribute('aria-pressed', String(s.has(k))); const v = e.querySelector('.vzver'), r = s.has('x') ? ['Necvič a hned to řekni doma nebo lékaři. Při silné bolesti nebo dušnosti volejte 155.', ' ne'] : ['s', 'h', 'm', 'b'].some(z => s.has(z)) ? ['Dnes ne. Lež a hodně pij. K tréninku se vrať pomalu, až budeš den dva bez příznaků.', ' ne'] : s.size ? ['Lehký pohyb ano, třeba procházka. Když se to zhorší, přestaň.', ' ok'] : ['Vyber, co ti je.', '']; v.textContent = nb(r[0]); v.className = 'vzver' + r[1]; }; } },
    zidle: { n: 'Test ze židle', i: 'po50', ad: 1,
      h: () => `<h2>Test ze židle</h2><p class="vzp2">${nb('Židli opři o zeď. Sedni si, ruce zkřiž na prsou. Pětkrát vstaň a sedni bez pomoci rukou.')}</p><p class="vzhod" id="vzZc">0,0 s</p><button class="btn wide" id="vzZb">${ic('play')} Začít</button><p class="vzver" id="vzZv" aria-live="polite" hidden></p>`,
      b: e => { let t0 = 0; const b = $('#vzZb', e), c = $('#vzZc', e), v = $('#vzZv', e); b.onclick = () => { if (!t0) { t0 = performance.now(); v.hidden = true; b.textContent = 'Hotovo, sedím popáté'; SFX.play('tap'); clearInterval(L && L.iv); if (L) L.iv = setInterval(() => { c.textContent = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100); } else { const s = (performance.now() - t0) / 1000; if (L) clearInterval(L.iv); t0 = 0; c.textContent = s.toFixed(1).replace('.', ',') + ' s'; b.innerHTML = `${ic('review')} Znovu`; v.hidden = false; v.className = 'vzver ' + (s <= 15 ? 'ok' : 'ne'); v.textContent = nb(s < 4 ? 'To bylo podezřele rychlé. Zkus to znovu a každé vstání dotáhni do rovných nohou.' : s <= 15 ? 'Výborně, nohy máš silné. Zkus to zase za měsíc.' : 'Nad 15 sekund potřebují nohy posílit. Začni vstáváním ze židle třikrát týdně, a když se motáš nebo padáš, řekni to lékaři.'); SFX.play(s <= 15 ? 'win' : 'ok'); zapis('w:zidle', 2); } }; } },
    svac: { n: 'Svačina na tři', i: 'deti',
      h: () => `<h2>Svačina na tři</h2><div class="vzau">${['Pečivo', 'Bílkovina', 'Ovoce, zelenina'].map((n, i) => `<button data-s="${i}" aria-label="Vyměnit: ${n}"><span>${n}</span><i></i><b></b></button>`).join('')}</div><button class="btn wide" id="vzMi">${ic('review')} Zamíchat</button><p class="vzp2 vzst">Klepnutím na kartu vyměníš jen ji.</p>`,
      b: e => { const P = ['a', 'b', 'c'], st = [0, 0, 0], sl = () => D.SVAC.a[st[0]][2], ok = (i, x) => i === 0 || x[2] === 2 || x[2] === sl(); const dalsi = (i, n) => { const A = D.SVAC[P[i]]; let j = st[i]; for (let q = 0; q < A.length; q++) { j = (j + (q ? 1 : n)) % A.length; if (ok(i, A[j])) break; } st[i] = j; }; const kresli = tr => { P.forEach((k, i) => { const x = D.SVAC[k][st[i]], b = e.querySelector(`[data-s="${i}"]`); b.querySelector('i').textContent = x[0]; b.querySelector('b').textContent = x[1]; if (tr != null && (tr === 9 || tr === i)) { b.classList.remove('sk'); void b.offsetWidth; b.classList.add('sk'); } }); };
        const mich = () => { st[0] = Math.floor(Math.random() * D.SVAC.a.length); for (const i of [1, 2]) { st[i] = Math.floor(Math.random() * D.SVAC[P[i]].length); if (!ok(i, D.SVAC[P[i]][st[i]])) dalsi(i, 1); } }; e.onclick = q => { const b = q.target.closest('[data-s]'); if (b) { const i = +b.dataset.s; dalsi(i, 1); if (i === 0) for (const j of [1, 2]) if (!ok(j, D.SVAC[P[j]][st[j]])) dalsi(j, 1); SFX.play('tap'); kresli(i === 0 ? 9 : i); } else if (q.target.closest('#vzMi')) { mich(); SFX.play('tap'); kresli(9); zapis('w:svac', 1); } }; mich(); kresli(); } },
    kuch: { n: 'Najdi pět chyb v kuchyni', i: 'bezp',
      h: () => `<h2>Najdi v kuchyni pět chyb</h2><div class="vzkw">${O.kuchyn()}</div><p class="vzver" aria-live="polite">Klepni na místo, které se ti nezdá.</p><button class="link" data-tip>Napověz</button>`,
      b: e => { const n = new Set(), v = e.querySelector('.vzver'), f = g => { const k = g.dataset.ch, x = D.CHYBY[k]; if (!x) return; if (!n.has(k)) { n.add(k); g.classList.remove('tip'); g.classList.add('na'); SFX.play('ok'); } v.className = 'vzver ok'; v.innerHTML = `<b>${esc(x[0])}.</b> ${nb(esc(x[1]))} <span class="small">${n.size} z 5</span>`; if (n.size === 5 && !e.dataset.h) { e.dataset.h = 1; confetti(); SFX.play('win'); zapis('w:kuch', 5); v.innerHTML += '<br><b>Máš všechny.</b>'; e.querySelector('[data-tip]').hidden = true; } }; e.querySelector('[data-tip]').onclick = () => { const g = [...e.querySelectorAll('.vzch:not(.na)')][0]; if (!g) return; g.classList.remove('tip'); void g.getBoundingClientRect(); g.classList.add('tip'); }; e.querySelectorAll('[data-ch]').forEach(g => { g.onclick = () => f(g); g.onkeydown = q => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); f(g); } }; }); } },
    plan: { n: 'Co si nechat zkontrolovat', i: 'prev', ad: 1,
      h: w => { const v = w.vek, P = [['prak', 'Praktický lékař', 'Prohlídka jednou za 2 roky: tlak, krev, moč, pas a očkování.']]; if (v >= 40) P.push(['ekg', 'EKG', 'Od čtyřiceti po 4 letech. I před tím, než začneš po letech naplno sportovat.']); if (v >= 45) P.push(['strev', 'Tlusté střevo', 'Vyšetření zdarma od 45 let. Řekni si o něj u praktika.']); if (w.f) P.push(['gyn', 'Gynekolog', 'Jednou za rok.']); if (w.f && v >= 45) P.push(['mam', 'Mamograf', 'Od 45 let jednou za 2 roky. Když měla rakovinu prsu máma nebo sestra, dřív.']); if (!w.f && v >= 40) P.push(['psa', 'Prostata', v >= 50 ? 'Test PSA z krve od padesáti let.' : 'Od padesáti test PSA z krve. Když ji měl táta nebo bratr, zeptej se už teď.']); P.push(['zub', 'Zubař', 'Aspoň jednou za rok. Zanícené dásně škodí i srdci.'], ['tet', 'Tetanus', 'Přeočkovat po 10 až 15 letech.'], ['lpa', 'Lipoprotein(a)', 'Stačí jednou za život. Praktik ho přidá k odběru.']); if (v >= 60) P.push(['chr', 'Očkování proti chřipce', 'Každý podzim.']); P.push(['zna', 'Znaménka', 'Jednou za čas se prohlédni. Co se mění nebo krvácí, ukaž lékaři.']); return `<h2>Co si nechat zkontrolovat v ${v} letech</h2><p class="vzp2">Odškrtni, co máš v pořádku.</p><div class="vzpln">${P.map(([k, n, t]) => `<button data-k="${k}" aria-pressed="${je('p:' + k)}"><span class="vzck">${ic('check')}</span><span><b>${n}</b>${nb(t)}</span></button>`).join('')}</div>`; },
      b: e => { e.onclick = q => { const b = q.target.closest('[data-k]'); if (!b) return; const z = prepni('p:' + b.dataset.k); b.setAttribute('aria-pressed', String(z)); SFX.play(z ? 'ok' : 'tap'); }; } }
  };

  /* ===================== hra Pravda, nebo mýtus ===================== */
  const PMQ = () => D.all().filter(q => q.o.length === 2 && !(q.ad && dite()));
  let H = null;
  function hra() {
    const A = PMQ(), mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    /* napřed nové a minule špatně zodpovězené, pak ostatní */
    const L0 = mix(A).sort((a, b) => (je('q:' + kl(a)) ? 1 : 0) - (je('q:' + kl(b)) ? 1 : 0)).slice(0, 10); H = { q: mix(L0), i: 0, ok: 0, sp: [], x: 0 };
    vrstva('Pravda, nebo mýtus?', '<div class="vzhr" id="vzHr"></div>', '<button class="btn no" id="vzHm">Mýtus</button><button class="btn ano" id="vzHp">Pravda</button>', 'hra'); karta();
    L.k2 = L.kl; removeEventListener('keydown', L.kl, true); L.kl = e => { $('.vzx').classList.add('kb'); if (e.key === 'ArrowLeft') odp(0); else if (e.key === 'ArrowRight') odp(1); else if (e.key === 'Enter' && H && H.od && !/BUTTON/.test(e.target.tagName)) dale(); else L.k2(e); }; addEventListener('keydown', L.kl, true);
  }
  const kl = q => { let h = 5381; for (const c of q.q) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  function karta() {
    const q = H.q[H.i], B = $('#vzHr'); H.od = 0; if (!q) { konecHry(); return; }
    B.innerHTML = `<div class="vztc" aria-hidden="true">${H.q.map((x, i) => `<i class="${i < H.i ? (H.sp.includes(x) ? 'n' : 'o') : i === H.i ? 'a' : ''}"></i>`).join('')}</div><div class="vzka" id="vzKa"><p class="vztv">${nb(esc(q.q))}</p><span class="raz l">Mýtus</span><span class="raz p">Pravda</span></div><p class="small mut vzst">Přetáhni kartu doleva nebo doprava, nebo klepni dole.</p>`;
    $('.foot-row', $('#layer')).innerHTML = '<button class="btn no" id="vzHm">Mýtus</button><button class="btn ano" id="vzHp">Pravda</button>'; $('#vzHm').onclick = () => odp(0); $('#vzHp').onclick = () => odp(1);
    const k = $('#vzKa'); let x0 = null, dx = 0; const pus = () => { if (x0 == null) return; x0 = null; k.style.transition = ''; if (Math.abs(dx) > 70) odp(dx > 0 ? 1 : 0); else { k.style.transform = ''; k.style.setProperty('--r', 0); } dx = 0; };
    k.onpointerdown = e => { if (H.od) return; x0 = e.clientX; k.setPointerCapture(e.pointerId); k.style.transition = 'none'; }; k.onpointermove = e => { if (x0 == null) return; dx = e.clientX - x0; k.style.transform = `translateX(${dx}px) rotate(${dx / 24}deg)`; k.style.setProperty('--r', cl(dx / 90, -1, 1)); k.classList.toggle('vp', dx > 24); k.classList.toggle('vl', dx < -24); }; k.onpointerup = pus; k.onpointercancel = pus;
  }
  function odp(a) {
    if (!H || H.od || !H.q[H.i]) return; const q = H.q[H.i], ok = (q.a === 'pravda') === !!a, z = je('q:' + kl(q)); H.od = 1; if (ok) { H.ok++; H.x++; } else H.sp.push(q); if (ok !== z) prepni('q:' + kl(q)); SFX.play(ok ? 'ok' : 'bad');
    const B = $('#vzHr'); B.querySelector('.vztc').children[H.i].className = ok ? 'o' : 'n';
    const k = $('#vzKa'); k.style.transform = ''; k.className = 'vzka ' + (ok ? 'ok' : 'ne'); k.innerHTML = `<p class="vzlab">${ok ? 'Správně' : 'Vedle'} · je to ${q.a}</p><p class="vztv">${nb(esc(q.q))}</p><p class="vzdu">${nb(esc(q.w))}</p>`; const s = B.querySelector('.vzst'); if (s) s.remove();
    $('.foot-row', $('#layer')).innerHTML = `<button class="btn" id="vzHd">${H.i === H.q.length - 1 ? 'Výsledek' : 'Další'}</button>`; $('#vzHd').onclick = dale; $('#vzHd').focus({ preventScroll: true });
  }
  function dale() { H.i++; karta(); }
  function konecHry() {
    const n = H.q.length, x = H.x, p = CUR(); if (x) { addXP(p, x); touch(p); save(); } zapis('v:hra', 0); const vse = PMQ().length, um = PMQ().filter(q => je('q:' + kl(q))).length; if (H.ok >= n - 1) confetti(); SFX.play('win');
    $('#vzHr').innerHTML = `<div class="vzkon"><p class="vzvel">${H.ok} z ${n}</p><h1>${H.ok === n ? 'Nic tě nenachytalo' : H.ok >= n * .7 ? 'Tebe jen tak něco neoblafne' : H.ok >= n * .4 ? 'Něco nového už víš' : 'Teď už víš víc než před chvílí'}</h1><p class="mut">Zatím umíš ${um} z ${vse} tvrzení${x ? ` · +${x} XP` : ''}</p>${H.sp.length ? `<h2>Tohle si zapamatuj</h2><ul class="vzpl">${H.sp.map(q => `<li><b>${esc(q.q)}</b> ${nb(esc(q.w))}</li>`).join('')}</ul>` : ''}</div>`;
    $('.foot-row', $('#layer')).innerHTML = '<button class="btn ghost" id="vzHz">Zavřít</button><button class="btn" id="vzHn">Dalších deset</button>'; $('#vzHz').onclick = zavri; $('#vzHn').onclick = hra; H = null;
  }

  /* ===================== stránka Výživa ===================== */
  const CAST = { zel: ['Zelenina a ovoce', 'Půlka talíře. Aspoň 400 g denně, líp 600 g.', 'talir'], bil: ['Bílkoviny', 'Čtvrtka talíře. Ryba, vejce, maso, mléčné nebo luštěniny v každém jídle.', 'bilk'], pri: ['Příloha', 'Čtvrtka talíře. Brambory, celozrnný chléb, vločky, rýže.', 'vlak'], vod: ['Voda', 'Základ je kohoutek. Sladké pití je největší zdroj cukru.', 'piti'], tuk: ['Dobrý tuk', 'Olivový a řepkový olej, ořechy a ryby. Másla a tučného míň.', 'tuky'] };
  function vHome(p) {
    const w = kdo(p), T = temata(w), n = T.filter(t => hot(t.id)).length, dal = T.find(t => !hot(t.id)), c = V.vyC || 'zel', um = PMQ().filter(q => je('q:' + kl(q))).length;
    const karta2 = (t, i) => { const x = TX(t, w); return `<button class="vzkar${hot(t.id) ? ' h' : ''}" data-act="vyTema" data-id="${t.id}"><span class="vzob b${i % 5}">${O.tema(x.i || t.id)}${hot(t.id) ? `<em>${ic('check')}</em>` : ''}</span><b>${esc(x.n)}</b><span class="small mut">${nb(esc(x.k))}</span></button>`; };
    const pom = (w.kid ? ['svac', 'piti', 'kuch', 'talir', 'hod', 'cvic'] : ['talir', 'hod', 'bilk', 'piti', 'vlak', 'kuch', 'plan', 'tlak', w.vek >= 50 ? 'zidle' : 'cvic']);
    return `<section class="vzhero"><div class="vztx"><h1>Výživa</h1><p>${n === T.length ? 'Všechna témata máš přečtená.' : n ? `Přečteno ${n} z ${T.length} témat.` : 'Co jíst a co ne, bez pověr.'}</p></div>${O.stul()}<div class="vzcp" aria-live="polite">${cast(c)}</div>${dal ? `<button class="btn" data-act="vyTema" data-id="${dal.id}">${ic('play')} ${n ? 'Pokračovat' : 'Začít'}: ${esc(TX(dal, w).n)}</button>` : `<button class="btn" data-act="vyHra">${ic('play')} Pravda, nebo mýtus?</button>`}</section>
      <div class="vzdva"><button class="vzvel2 a" data-act="tab" data-tab="vydopl"><span class="vzfr">${['kap', 'kapky', 'pra'].map(O.forma).join('')}</span><b>Doplňky</b><span>${w.kid ? 'Co si dát místo prášku' : 'Co brát, kolik a v jaké formě'}</span></button><button class="vzvel2 b" data-act="vyHra"><span class="vzfr" aria-hidden="true"><i class="ne">${ic('x')}</i><i class="ok">${ic('check')}</i></span><b>Pravda, nebo mýtus?</b><span>${um ? `Umíš ${um} z ${PMQ().length} tvrzení` : 'Deset tvrzení na dvě minuty'}</span></button></div>
      ${D.SK.map(([g, t, s]) => { const li = T.filter(x => x.g === g); return li.length ? `<h2 class="hubh">${t} <span class="hubsub">${s}</span></h2><div class="vzgrd">${li.map(x => karta2(x, T.indexOf(x))).join('')}</div>` : ''; }).join('')}
      <h2 class="hubh">Zkus si <span class="hubsub">malé pomůcky</span></h2><div class="vzpom">${pom.filter(x => W[x]).map(x => `<button data-act="vyPom" data-id="${x}"><span>${O.tema(W[x].i)}</span><b>${esc((w.kid && W[x].nk) || W[x].n)}</b></button>`).join('')}</div>
      <p class="vzpat">${nb('Vlastní stručné shrnutí podcastu Institutu moderní výživy. U každého tématu platí nejnovější díl. Podcast sponzoruje firma, která prodává doplňky (teď Brainmarket, dřív Mixit). Lékaře nenahrazuje.')} <button class="link" data-act="tab" data-tab="vydily">${w.kid ? 'Odkud to je' : 'Všechny díly'}</button></p>`;
  }
  const cast = c => { const x = CAST[c], w = kdo(), t = D.TEM.find(q => q.id === x[2]); return `<b>${x[0]}</b><span>${nb(esc(x[1]))} </span>${t && !(w.kid && t.ad) ? `<button class="link" data-act="vyTema" data-id="${x[2]}">Víc</button>` : ''}`; };
  function vyberCast(g) { V.vyC = g.dataset.s; const s = $('.vzstul'); if (!s) return; s.querySelectorAll('.vzs').forEach(x => x.classList.toggle('a', x === g)); s.classList.add('v'); $('.vzcp').innerHTML = cast(V.vyC); SFX.play('tap'); }

  /* ===================== stránka Doplňky ===================== */
  const TY = [['z', 'Základ', 'Pět věcí, u kterých se vyplatí zkontrolovat, jestli máš dost. Kdo je má z jídla, nepotřebuje je.'], ['p', 'Podle potřeby', 'Jen když máš konkrétní důvod.'], ['n', 'Zbytečné', 'Tady si peníze nech.'], ['x', 'Pozor', 'Tohle může ublížit.']];
  const bez = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const pol = (n, v) => (v ? `<div><dt>${n}</dt><dd>${nb(esc(v))}</dd></div>` : '');
  function dopl(x, w, bezNa) {
    if (x.t === 'n') return `<div class="vzne" data-id="${x.id}"><span class="vzik n">${ic('x')}</span><div class="grow"><b>${esc(x.n)}</b><p>${nb(esc(x.proc))}</p>${x.misto ? `<p class="mis">Radši ${nb(esc(x.misto))}</p>` : ''}</div>${w.kid ? '' : beru(x)}</div>`;
    if (x.t === 'x') return `<div class="vzne p" data-id="${x.id}"><span class="vzik x">!</span><div class="grow"><b>${esc(x.n)}</b><p>${nb(esc(x.proc))}</p></div></div>`;
    return `<details class="vzdp" data-id="${x.id}"${V.vyO === x.id ? ' open' : ''}><summary><span class="vzik">${O.forma(x.ik)}</span><span class="grow">${x.na && !bezNa ? `<em>${x.na}</em>` : ''}<b>${esc(x.n)}</b><span class="kol">${nb(esc(x.kolik))}</span>${x.forma ? `<span class="fo">${nb(esc(x.forma))}</span>` : ''}</span>${ic('next')}</summary><div class="vzdd"><p>${nb(esc(x.proc))}</p>${x.drv ? `<div class="vzdt"><div><span>Dřív říkali</span><s>${nb(esc(x.drv[0]))}</s></div>${ic('next')}<div><span>Teď platí</span><b>${nb(esc(x.drv[1]))}</b></div></div>` : ''}<dl>${pol('Nekupuj', x.ne)}${pol('Kdy', x.kdy)}${pol('Strop', x.lim)}${x.sen && w.vek >= 60 ? pol('Pro tebe', x.sen) : ''}${x.zen && w.f && w.vek >= 45 ? pol('Pro tebe', x.zen) : ''}${x.poz ? `<div class="poz"><dt>Pozor</dt><dd>${nb(esc(x.poz))}</dd></div>` : ''}</dl>${beru(x, 1)}${zdroje(x.d)}</div></details>`;
  }
  const beru = (x, v) => `<button class="vzbe${v ? ' v' : ''}" data-act="vyBeru" data-id="${x.id}" aria-pressed="${je('s:' + x.id)}">${ic('check')}<span>Beru</span></button>`;
  function police(w) {
    const A = D.DOP.filter(x => je('s:' + x.id)); if (!A.length) return `<p class="vzpol pr">${nb('U doplňku klepni na Beru. Nahoře pak uvidíš, co z tvé police má smysl a kde se dá ušetřit.')}</p>`;
    const g = k => A.filter(x => x.t === k), jm = a => a.map(x => esc(x.n)).join(', '), R = [];
    if (g('z').length) R.push(['ok', `Ze základu: ${jm(g('z'))}.`]); if (g('p').length) R.push(['', `Podle potřeby: ${jm(g('p'))}. Víš, proč to bereš?`]); if (g('n').length) R.push(['ne', `Můžeš přestat kupovat: ${jm(g('n'))}.`]);
    const m = id => je('s:' + id); if (m('d3') && m('mult')) R.push(['ne', 'Vitamin D je i v multivitaminu. Dávky sečti.']); if (m('krea')) R.push(['', 'Před odběrem krve řekni, že bereš kreatin.']); if (m('mg')) R.push(['', 'Hořčík ne spolu s antibiotiky, léky na žaludek a štítnou žlázu.']); if (m('mg') && m('trea')) R.push(['ne', 'Dva hořčíky najednou nepotřebuješ.']); if (m('kofein') && m('spal')) R.push(['ne', 'Spalovač je hlavně kofein. Dohromady se dostaneš nad denní strop.']); if (m('omega') || m('klou') || m('kurk')) R.push(['', 'S léky na ředění krve se na omega-3, chondroitin a kurkumin zeptej lékaře.']); if (A.length >= 6) R.push(['', `Bereš ${A.length} věcí. Ukaž seznam lékárníkovi.`]);
    return `<section class="vzpol"><h2>Moje police <span>${A.length}</span></h2><ul>${R.map(([c, t]) => `<li class="${c}">${nb(t)}</li>`).join('')}</ul></section>`;
  }
  function vDopl(p) {
    const w = kdo(p), q = bez(V.vyQ || '').trim(), t = V.vyT || 'z', F = D.DOP.filter(x => !w.kid || (x.kid && x.t !== 'z' && x.t !== 'p'));
    if (w.kid) return `<h1 class="ph1">Doplňky</h1><p class="vzuv">${nb('Do šestnácti let je nepotřebuješ. Všechno potřebné je v jídle, a navíc to líp chutná.')}</p><h2 class="hubh">Místo prášku</h2><div class="vzms">${D.MISTO.map(([a, b]) => `<div><s>${esc(a)}</s>${ic('next')}<b>${nb(esc(b))}</b></div>`).join('')}</div><p class="note-box">${nb('Vitamin D nebo železo ti může předepsat doktor, když ti podle krve chybí. Dávku řekne on.')}</p><h2 class="hubh">Tohle nech být</h2><div class="vzse">${F.map(x => dopl(x, w)).join('')}</div>`;
    const N = F.filter(x => bez(x.n + ' ' + (x.s || '') + ' ' + (x.na || '')).includes(q)), sez = q ? N : F.filter(x => x.t === t), TT = TY.find(x => x[0] === t);
    return `<h1 class="ph1">Doplňky</h1><p class="vzuv">${nb('Nejdřív jídlo, pohyb a spánek. Doplňky přidají jen pár procent.')}</p>
      ${w.vek >= 60 ? `<p class="note-box vzlek">${nb('Bereš léky? Než cokoli přidáš, ukaž to lékárníkovi nebo lékaři.')}</p>` : ''}
      <label class="vzhle">${ic('search')}<input type="search" id="vzQ" placeholder="Najdi doplněk, třeba kolagen" value="${esc(V.vyQ || '')}" autocomplete="off" aria-label="Najdi doplněk"></label>
      <div id="vzSez">${q ? `<div class="vzse">${sez.length ? sez.map(x => `<div class="vzna"><span class="vzty ${x.t}">${TY.find(z => z[0] === x.t)[1]}</span>${dopl(x, w)}</div>`).join('') : `<p class="mut">${nb('Tohle v podcastu nebylo, nebo to má jiné jméno. Zeptej se lékárníka.')}</p>`}</div>` : `<div class="vztab" role="tablist">${TY.map(([k, n]) => `<button role="tab" class="${k}" data-act="vyTyp" data-t="${k}" aria-selected="${k === t}">${n}<i>${F.filter(x => x.t === k).length}</i></button>`).join('')}</div>${police(w)}<p class="vzpod">${nb(TT[2])}</p><div class="vzse">${sez.map((x, i) => (x.na && (!i || sez[i - 1].na !== x.na) ? `<h3 class="vzgr">${x.na}</h3>` : '') + dopl(x, w, 1)).join('')}</div>`}</div>
      <section class="card vznak"><h3>Než něco koupíš</h3><ul class="vzpl">${D.NAKUP.map(x => `<li>${nb(esc(x))}</li>`).join('')}</ul></section>
      <p class="vzpat">${nb('Dávky jsou z podcastu a pro zdravé dospělé, stropy podle evropského úřadu EFSA. Podcast sponzoruje Brainmarket, který doplňky sám prodává. V těhotenství, při nemoci a s léky rozhoduje lékař.')}</p>`;
  }
  function hledej() { const i = $('#vzQ'); V.vyQ = i.value; const b = document.createElement('div'); b.innerHTML = vDopl(CUR()); $('#vzSez').innerHTML = b.querySelector('#vzSez').innerHTML; }

  /* ===================== stránka Kvíz ===================== */
  function vKviz(p) {
    const g = (S.progress[p.id + '_vy'] || {}), ts = (g.tests || []).slice().reverse().slice(0, 5), um = PMQ().filter(q => je('q:' + kl(q))).length, w = kdo(p);
    return `<h1 class="ph1">Kvíz</h1><button class="vzvel2 b sir" data-act="vyHra"><span class="vzfr" aria-hidden="true"><i class="ne">${ic('x')}</i><i class="ok">${ic('check')}</i></span><span><b>Pravda, nebo mýtus?</b><span>${um ? `Umíš ${um} z ${PMQ().length} tvrzení` : 'Deset tvrzení na dvě minuty'}</span></span></button>
      <h2 class="hubh">Otázky podle tématu</h2><div class="vzqt">${Object.entries(D.TOP).filter(([, T]) => !(w.kid && T.ad)).map(([id, t]) => { const st = (g.topics || {})[id]; return `<button data-act="vyGo" data-id="${id}"><span class="grow"><b>${esc(t.t)}</b><span class="small mut">${esc(t.d)}</span></span>${starsHTML((st && st.stars) || 0)}${ic('next')}</button>`; }).join('')}</div>
      <div class="row wrap vzqb"><button class="btn" data-act="vyMix">${ic('spark')} Všechno dohromady</button><button class="btn ghost" data-act="vyTest">${ic('check')} Test na známku</button></div>
      ${ts.length ? `<h2 class="hubh">Moje testy</h2><div class="thist">${ts.map(t => `<div class="trow"><span class="grade sm g${t.grade}">${t.grade}</span><span class="grow"><b>${t.pts} z ${t.max} bodů</b><span class="mut small">${esc(ago(t.at))}</span></span></div>`).join('')}</div>` : ''}`;
  }

  /* ===================== stránka Díly ===================== */
  const STAV = { c: ['celý přepis', 'ok'], v: ['velká část', 'ok'], s: ['výtah z přepisu', 'ok'], t: ['nemá titulky', ''], '': ['zatím jen název', ''] };
  function vDily() {
    const w = kdo(), K = w.kid ? new Set(temata(w).flatMap(t => t.d).filter(proNej).map(dil)) : null, f = w.kid ? 'vse' : V.vyF || 'vse', q = bez(V.vyD || '').trim(), P = D.DILY.filter(r => r[4] && r[4] !== 't').length, R = D.DILY.filter(r => (!K || K.has(r)) && (f === 'vse' || (f === 'ano') === !!(r[4] && r[4] !== 't')) && (!q || bez(r[3] + ' ' + r[0]).includes(q)));
    let rok = ''; return `<h1 class="ph1">${w.kid ? 'Díly' : 'Všechny díly'}</h1><p class="vzuv">${nb(w.kid ? 'Z těchhle dílů podcastu Institut moderní výživy jsou tvoje témata.' : `Institut moderní výživy, ${D.DILY.length} dílů od roku 2019. Obsah je tu z ${P} z nich, hlavně z posledních dvou let. U ostatních je zatím název a odkaz.`)}</p>
      <label class="vzhle">${ic('search')}<input type="search" id="vzDq" placeholder="Hledat v názvech" value="${esc(V.vyD || '')}" autocomplete="off" aria-label="Hledat v názvech dílů"></label>
      ${w.kid ? '' : `<div class="seg vzsf" role="group" aria-label="Které díly">${[['vse', 'Všechny'], ['ano', 'Zpracované'], ['ne', 'Jen název']].map(([k, n]) => `<button data-act="vyDf" data-f="${k}" aria-pressed="${k === f}">${n}</button>`).join('')}</div>`}
      <div class="vzdi" id="vzDi">${R.length ? R.map(r => { const y = r[2].slice(0, 4), h = y !== rok ? `<h2>${rok = y}</h2>` : ''; return `${h}<a href="${url(r)}" target="_blank" rel="noopener"><span class="c">${esc(r[0] || '')}</span><span class="grow"><b>${esc(r[3])}</b><span class="small ${STAV[r[4]][1] ? 'zp' : 'mut'}">${r[2].length > 4 ? kdyz(r[2]).split(' ')[0] + ' · ' : ''}${STAV[r[4]][0]}</span></span>${ic('play')}</a>`; }).join('') : '<p class="mut">Nic takového v názvech není.</p>'}</div>`;
  }
  function hledejDil() { V.vyD = $('#vzDq').value; const b = document.createElement('div'); b.innerHTML = vDily(); $('#vzDi').innerHTML = b.querySelector('#vzDi').innerHTML; }

  /* ===================== napojení na aplikaci ===================== */
  document.addEventListener('input', e => { if (e.target.id === 'vzQ') hledej(); else if (e.target.id === 'vzDq') hledejDil(); });
  document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('.vzhero .vzs'); if (g) vyberCast(g); });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('vzs')) { e.preventDefault(); vyberCast(e.target); } });
  document.addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('vzdp') && d.open) V.vyO = d.dataset.id; }, true);
  const QM = QUIZ.build({ id: 'vy', A: 'vy', TOP: D.TOP, CHS: D.CHS, KEYS: D.KEYS, elim: true, retrySame: true, noFoto: true, tabs: ['vyhome', 'vytest', 'vysheet'], badge: () => `<span class="mbadge vzb" aria-hidden="true">${ic('plate')}</span>`, all: D.all,
    info: { sub: 'Jídlo, pití a doplňky', intro: 'témat', def: 'Co jíst, co pít a které doplňky mají smysl' },
    txt: { sign: 'Kuchyň', heroH: 'Výživa', heroP: '', now: 'Teď: ', whereH: '', whereP: '', ph: '', empty: '', found: '', testAll: 'Test z výživy', testH: 'Kvíz', sheetH: 'Výpisky', sheetTab: 'Výpisky', sheetP: 'To nejdůležitější z každého tématu.', how: 'Učivo', hintH: 'Nápověda', testTip: 'Otázky k jednomu tématu najdeš na stránce Kvíz.' } });
  QM.tabs.splice(0, QM.tabs.length, ['vyhome', 'plate', 'Výživa'], ['vydopl', 'pill', 'Doplňky'], ['vytest', 'check', 'Kvíz'], ['vydily', 'play', 'Díly'], ['me', 'user', 'Já']);
  Object.assign(QM.views, { vyhome: vHome, vydopl: vDopl, vytest: vKviz, vydily: vDily }); QM.isTab = t => ['vyhome', 'vydopl', 'vytest', 'vydily', 'vysheet'].includes(t);
  /* děti mají vlastní názvy, výpisky a jen otázky, které se jich týkají; doplňky se jim nedostanou ani do testu */
  for (const T of Object.values(D.TOP)) { const o = Object.assign({}, T), det = o.items.filter(q => !q.ad); for (const k of ['t', 'd', 'h', 'rules']) Object.defineProperty(T, k, { enumerable: true, get: () => (o.kid && o.kid[k] && dite() ? o.kid[k] : o[k]) }); Object.defineProperty(T, 'items', { enumerable: true, get: () => (det.length && dite() ? det : o.items) }); }
  Object.defineProperty(D.TOP.vqd, 'noTest', { get: dite });
  Object.assign(QM.acts, {
    vyTema: el => otevri(el.dataset.id), vyPom: el => pomucka(el.dataset.id), vyHra: () => hra(), vyTyp: el => { V.vyT = el.dataset.t; V.vyO = ''; const y = scrollY; renderTab(); scrollTo(0, y); }, vyDf: el => { V.vyF = el.dataset.f; renderTab(); },
    vyBeru: el => { const z = prepni('s:' + el.dataset.id), y = scrollY; SFX.play(z ? 'ok' : 'tap'); if (V.vyQ) { hledej(); toast(z ? 'Přidáno na polici.' : 'Pryč z police.'); return; } renderTab(); scrollTo(0, y); toast(z ? 'Přidáno na polici, přehled je nahoře.' : 'Pryč z police.'); },
    vyDopl: el => { V.vyQ = ''; V.vyO = el.dataset.id; V.vyT = (D.DOP.find(x => x.id === el.dataset.id) || {}).t || 'z'; V.tab = 'vydopl'; renderTab(); const d = $(`[data-id="${el.dataset.id}"]`, $('#main')); if (d) d.scrollIntoView({ block: 'center' }); },
    vyMix: () => QM.mix(Object.keys(D.TOP).filter(k => !(dite() && D.TOP[k].ad))),
    vyFit: el => { uklid(); $('#layer').innerHTML = ''; document.body.style.overflow = ''; Fit.open(el.dataset.t); window.scrollTo(0, 0); }
  });
  QM.summary = p => { const w = kdo(p), T = temata(w), g = S.progress[p.id + '_vy'], s = (g && g.seen) || {}, h = T.filter(t => s['v:' + t.id]).length, ts = (g && g.tests) || [], lt = ts[ts.length - 1]; return { started: Object.keys(s).length > 0 || !!(g && g.topics && Object.keys(g.topics).length), pct: Math.round(100 * h / T.length), done: h, total: T.length, now: null, test: lt ? lt.grade : null }; };
  return Object.assign(QM, { otevri, pomucka, hra, zavri, kdo, temata, TX, W, je, ma, bez, _v: { H: () => H, odp, dale, prepni, zapis } });
})();
