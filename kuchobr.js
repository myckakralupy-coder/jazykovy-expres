/* Rodinný expres – kresby pro Kuchyň: linka, trouba, deska, myčka, robot a nádobí.
   Obecné stroje kreslené v aplikaci (SVG), žádná kopie konkrétního výrobku a žádné obrázky odjinud. */
'use strict';
const KuchObr = (() => {
  const s = (d, w, c, o) => `<path d="${d}" fill="none" stroke="${c || 'currentColor'}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"${o ? ` opacity="${o}"` : ''}/>`;
  const OC = '#c6d0db', OCT = '#8b98a8', SK = '#1c222b', TEPLO = '#f0862a', VODA = '#7dbdec';
  const text = (x, y, t, v, c, a) => `<text x="${x}" y="${y}" font-size="${v || 14}" font-weight="800" font-family="Figtree,sans-serif" text-anchor="${a || 'middle'}" fill="${c || 'currentColor'}">${t}</text>`;
  const emo = (x, y, t, v) => `<text x="${x}" y="${y}" font-size="${v || 40}" text-anchor="middle">${t}</text>`;

  /* ---------- nádobí 100×100 ---------- */
  const TS = 'stroke="rgba(20,28,40,.5)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"', BI = '#f4f7fa', DR = '#c08a52';
  const N = {
    talir: `<circle cx="50" cy="50" r="38" fill="${BI}" ${TS}/><circle cx="50" cy="50" r="25" fill="#e4ebf2" ${TS}/>`,
    hluboky: `<circle cx="50" cy="50" r="38" fill="#dcebf7" ${TS}/><circle cx="50" cy="50" r="28" fill="#c3d9ec" ${TS}/><circle cx="50" cy="52" r="20" fill="#b2cce3"/>`,
    hrnec: `<path d="M10 40h12M78 40h12" fill="none" stroke="#3b4656" stroke-width="8" stroke-linecap="round"/><path d="M20 30h60v42q0 10-10 10H30q-10 0-10-10z" fill="${OC}" ${TS}/><path d="M16 30h68" stroke="#6b7888" stroke-width="6" stroke-linecap="round"/><path d="M29 42v26" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
    panev: `<path d="M64 60l30 22" stroke="#2b333f" stroke-width="10" stroke-linecap="round"/><circle cx="42" cy="44" r="32" fill="#3c4653" ${TS}/><circle cx="42" cy="44" r="23" fill="#566272"/><path d="M28 36q6-10 16-10" fill="none" stroke="#8a97a8" stroke-width="4" stroke-linecap="round"/>`,
    misa: `<path d="M8 40h84q-2 42-42 42T8 40z" fill="#8fc4b0" ${TS}/><ellipse cx="50" cy="40" rx="42" ry="9" fill="#b5dccd" ${TS}/>`,
    sklenice: `<path d="M28 14h44l-6 72H34z" fill="#d6ebf8" ${TS}/><path d="M31 46h38l-3 38H34z" fill="${VODA}" opacity=".75"/><path d="M37 22l3 52" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
    hrnek: `<path d="M66 36h12q10 0 10 11v6q0 12-12 12H66" fill="none" stroke="#c94b3d" stroke-width="8"/><path d="M16 24h52v48q0 10-10 10H26q-10 0-10-10z" fill="#e2604f" ${TS}/><path d="M26 34v36" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>`,
    salek: `<path d="M68 42h9q8 0 8 8t-9 9h-8" fill="none" stroke="#c9a243" stroke-width="5"/><path d="M24 34h46q0 34-16 38H40Q24 68 24 34z" fill="#f7ecd0" ${TS}/><path d="M14 80h66" stroke="#e5d3a4" stroke-width="7" stroke-linecap="round"/>`,
    miska: `<path d="M14 42h72q-1 38-36 38T14 42z" fill="#f0b64a" ${TS}/><path d="M12 42h76" stroke="#d1942b" stroke-width="6" stroke-linecap="round"/>`,
    krabicka: `<path d="M14 34h72l-6 46H20z" fill="#bfe3f2" ${TS}/><path d="M10 26h80v9H10z" fill="#3f9ec4" ${TS}/><path d="M28 46l3 24" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    naberacka: `<path d="M74 10L40 62" stroke="${OCT}" stroke-width="7" stroke-linecap="round"/><path d="M14 58h38q0 30-20 30T14 58z" fill="${OC}" ${TS}/>`,
    vidlicka: `<path d="M50 46v44" stroke="${OCT}" stroke-width="8" stroke-linecap="round"/><path d="M36 10v20q0 16 14 16t14-16V10M50 10v30" fill="none" stroke="${OCT}" stroke-width="6" stroke-linecap="round"/>`,
    lzice: `<path d="M50 44v46" stroke="${OCT}" stroke-width="8" stroke-linecap="round"/><ellipse cx="50" cy="28" rx="15" ry="20" fill="${OC}" ${TS}/>`,
    nuz: `<path d="M44 54h12v32q0 6-6 6t-6-6z" fill="#5c6877" ${TS}/><path d="M44 54V22q0-14 12-16v48z" fill="${OC}" ${TS}/>`,
    vareka: `<path d="M50 44l0 46" stroke="${DR}" stroke-width="8" stroke-linecap="round"/><ellipse cx="50" cy="28" rx="16" ry="21" fill="${DR}" ${TS}/><path d="M44 18q-3 10 0 20" fill="none" stroke="#8d5e30" stroke-width="2.500"/>`,
    prkenko: `<path d="M18 22h54q6 0 6 6v50q0 6-6 6H18q-6 0-6-6V28q0-6 6-6z" fill="${DR}" ${TS}/><path d="M78 44h10q4 0 4 4v10q0 4-4 4H78" fill="${DR}" ${TS}/><path d="M22 34h44M22 46h46M22 58h40M22 70h46" stroke="#93622f" stroke-width="2.500" opacity=".6"/>`,
    medeny: `<path d="M66 36h12q10 0 10 11v6q0 12-12 12H66" fill="none" stroke="#a35427" stroke-width="7"/><path d="M16 24h52v48q0 10-10 10H26q-10 0-10-10z" fill="#c9713a" ${TS}/><path d="M26 34v36" stroke="#f3bd92" stroke-width="5" stroke-linecap="round"/><path d="M16 32h52" stroke="#8d4720" stroke-width="3"/>`,
    zlata: `<path d="M32 10h36q2 34-18 36-20-2-18-36z" fill="#d9e8f3" ${TS}/><path d="M50 46v34M34 84h32" stroke="#9db4c6" stroke-width="6" stroke-linecap="round"/><path d="M32 14h36" stroke="#d9a521" stroke-width="6"/><path d="M36 28h28" stroke="#d9a521" stroke-width="2.600"/>`,
    popelnik: `<path d="M10 52h80q-2 28-24 28H34Q12 80 10 52z" fill="#7a8796" ${TS}/><ellipse cx="50" cy="52" rx="40" ry="12" fill="#a4afbc" ${TS}/><ellipse cx="50" cy="54" rx="28" ry="7" fill="#5b5f66"/><path d="M50 50l22-16" stroke="#f2f2f2" stroke-width="7"/><path d="M54 40c-6-8 5-10 0-20" fill="none" stroke="#9aa4b0" stroke-width="3" stroke-linecap="round"/>`
  };
  N.sklo = `<path d="M28 14h44l-6 72H34z" fill="#d6ebf8" ${TS}/><path d="M37 22l3 52" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
  const nad = (id, c) => `<svg class="kunad ${c || ''}" viewBox="0 0 100 100" aria-hidden="true">${N[id] || N.talir}</svg>`;
  const nadV = (id, x, y, m, uh) => `<g transform="translate(${x} ${y}) scale(${m})${uh ? ` rotate(${uh} 50 50)` : ''}">${N[id]}</g>`;

  /* ---------- pára a vlnky ---------- */
  const para = (x, y, n) => `<g class="kupar">${Array.from({ length: n || 3 }, (_, i) => `<path style="--i:${i}" d="M${x + i * 15} ${y}c-7-8 7-12 0-21s6-11 1-18" fill="none" stroke="var(--kupara,#fff)" stroke-width="4" stroke-linecap="round" opacity=".75"/>`).join('')}</g>`;

  /* ---------- kuchyňská linka: na každý stroj jde ťuknout ---------- */
  function linka() {
    return `<svg class="kulin" viewBox="0 0 400 262" aria-hidden="true">
      <defs><pattern id="kuob" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0 .5h44M0 11.500h44M.5 0v11M22.500 11v11" stroke="var(--kuspa)" stroke-width="1.500" fill="none"/></pattern><radialGradient id="kuza" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="#ffb757"/><stop offset=".55" stop-color="#c9591c"/><stop offset="1" stop-color="#3b1a10"/></radialGradient></defs>
      <path d="M0 0h400v126H0z" fill="var(--kuzed)"/><path d="M0 0h400v126H0z" fill="url(#kuob)"/>
      <path d="M22 26h104" stroke="#8b98a8" stroke-width="5" stroke-linecap="round"/><path d="M42 26v40" stroke="#5d6a7a" stroke-width="5" stroke-linecap="round"/><path d="M33 64h18v20q-9 6-18 0z" fill="#5d6a7a"/><path d="M74 26v34" stroke="#5d6a7a" stroke-width="5" stroke-linecap="round"/><circle cx="74" cy="70" r="12" fill="#5d6a7a"/><path d="M106 26v30" stroke="#b98148" stroke-width="6" stroke-linecap="round"/><ellipse cx="106" cy="68" rx="9" ry="14" fill="#b98148"/>
      <g transform="translate(26 98)"><path d="M0 20h58" stroke="#f4f7fa" stroke-width="7" stroke-linecap="round"/><path d="M3 12h52" stroke="#cfe0ee" stroke-width="7" stroke-linecap="round"/><path d="M6 4h46" stroke="#f4f7fa" stroke-width="7" stroke-linecap="round"/><path d="M68-8h20l-3 32H71z" fill="#d6ebf8" stroke="rgba(20,28,40,.35)" stroke-width="2"/></g>
      <g><path d="M150 116h100v9H150z" fill="${SK}"/><path d="M159 86h12M229 86h12" stroke="#2f3a48" stroke-width="7" stroke-linecap="round"/><path d="M168 76h64v32q0 8-8 8h-48q-8 0-8-8z" fill="${OC}" stroke="rgba(20,28,40,.45)" stroke-width="2"/><path d="M164 75h72" stroke="#6d7a8a" stroke-width="7" stroke-linecap="round"/><path d="M193 66h14" stroke="#2f3a48" stroke-width="7" stroke-linecap="round"/><path d="M178 86v20" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>${para(185, 58, 3)}</g>
      <g transform="translate(286 30)"><path d="M10 92q0-34 14-38h44q14 4 14 38z" fill="#eef2f6" stroke="rgba(20,28,40,.4)" stroke-width="2"/><path d="M30 68h32v15H30z" rx="3" fill="${SK}"/><path d="M34 75h10M50 75h8" stroke="#7fd0ff" stroke-width="3" stroke-linecap="round"/><circle cx="71" cy="76" r="5.500" fill="${OCT}"/><path d="M22 6h48l-5 48H27z" fill="${OC}" stroke="rgba(20,28,40,.45)" stroke-width="2"/><path d="M70 14q18 0 16 16-2 13-17 12" fill="none" stroke="#3b4656" stroke-width="7" stroke-linecap="round"/><path d="M18 4h56" stroke="#3b4656" stroke-width="8" stroke-linecap="round"/><path d="M39-6h14v7H39z" fill="#a9d6ef" stroke="rgba(20,28,40,.4)" stroke-width="2"/><path d="M33 14l3 32" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>
      <path d="M0 122h400v13H0z" fill="#d0a067"/><path d="M0 132h400v5H0z" fill="#a87a45"/>
      <path d="M0 137h400v106H0z" fill="var(--kusk)"/><path d="M0 243h400v12H0z" fill="#1b2735"/><path d="M0 255h400v7H0z" fill="var(--kupod)"/>
      <g><path d="M9 142h122v78H9z" fill="#4b5765"/><path d="M15 148h110v72H15z" fill="#6c7988"/>
        ${[28, 50, 72, 94].map(x => `<path d="M${x} 157h15l-2 15h-11z" fill="#d6ebf8" stroke="rgba(20,28,40,.35)" stroke-width="1.500"/>`).join('')}<path d="M18 175h104" stroke="#cfd8e2" stroke-width="3"/>
        ${[32, 48, 64, 80, 96].map(x => `<ellipse cx="${x + 5}" cy="197" rx="6" ry="15" fill="#f4f7fa" stroke="rgba(20,28,40,.35)" stroke-width="1.500"/>`).join('')}<path d="M18 213h104" stroke="#cfd8e2" stroke-width="3"/>
        <path d="M8 218h124l8 24H0z" fill="#dfe6ed" stroke="rgba(20,28,40,.4)" stroke-width="2"/><path d="M54 224h32v8H54z" fill="#aab6c3"/></g>
      <g><path d="M139 141h122v101H139z" fill="${SK}"/><path d="M139 141h122v17H139z" fill="#2c3541"/><circle cx="200" cy="150" r="6.500" fill="${OC}"/><path d="M156 147h22v6h-22z" fill="#57b6ff" opacity=".85"/><path d="M150 165h100" stroke="${OC}" stroke-width="5" stroke-linecap="round"/><path class="kuzar" d="M150 175h100v56H150z" fill="url(#kuza)"/><path d="M153 213h94" stroke="#20150f" stroke-width="3"/><path d="M174 212q0-18 26-18t26 18z" fill="#f4c26a"/><path d="M178 205q22-12 44 0" fill="none" stroke="#d8682a" stroke-width="5" stroke-linecap="round"/><path d="M156 180h18l-24 40v-34z" fill="#fff" opacity=".08"/></g>
      <g fill="none" stroke="rgba(10,20,32,.4)" stroke-width="2"><path d="M269 142h122v28H269zM269 174h122v32H269zM269 210h122v30H269z" fill="rgba(255,255,255,.06)"/></g><path d="M312 156h36M312 190h36M312 225h36" stroke="${OC}" stroke-width="5" stroke-linecap="round"/>
    </svg>`;
  }

  /* ---------- trouba zepředu: výšky 1 až 5 odspodu, odkud jde teplo a co je na plechu ---------- */
  const VY = [0, 196, 165, 134, 103, 72];
  const vetrak = (x, y, r) => `<g class="kuvet"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${TEPLO}" stroke-width="3" opacity=".75"/><g style="transform-origin:${x}px ${y}px" class="kutoc">${[0, 120, 240].map(a => `<path transform="rotate(${a} ${x} ${y})" d="M${x} ${y}q${r * .15}-${r * .75} ${r * .6}-${r * .7}q${r * .1} ${r * .5}-${r * .6} ${r * .7}" fill="${TEPLO}" opacity=".85"/>`).join('')}</g></g>`;
  const zar = (y, sm, x1, x2) => { const n = Math.round((x2 - x1) / 24); return `<g class="kuzr">${Array.from({ length: n }, (_, i) => `<path style="--i:${i}" d="M${x1 + 12 + i * ((x2 - x1 - 24) / Math.max(1, n - 1))} ${y}q-5 ${sm * 5} 0 ${sm * 10}t0 ${sm * 10}" fill="none" stroke="${TEPLO}" stroke-width="3.500" stroke-linecap="round"/>`).join('')}</g>`; };
  function nadoba(d, y, e, dva) {
    d = { rosth: 'rost', mist: 'misa', tepl: 'misa' }[d] || d;
    const x1 = 52, x2 = 268, ro = `<path d="M${x1} ${y}h${x2 - x1}" stroke="#d7dfe8" stroke-width="4" stroke-linecap="round"/><path d="${Array.from({ length: 11 }, (_, i) => `M${66 + i * 19} ${y}v5`).join('')}" stroke="#d7dfe8" stroke-width="2.500"/>`, pl = `<path d="M${x1} ${y - 3}h${x2 - x1}l-5 8H${x1 + 5}z" fill="#8b98a8" stroke="#d7dfe8" stroke-width="2"/>`, hl = `<path d="M${x1} ${y - 7}h7l4 13h${x2 - x1 - 22}l4-13h7" fill="#7b8898" stroke="#d7dfe8" stroke-width="3" stroke-linejoin="round"/>`;
    const j = (yy, v) => (e ? emo(160, yy, e, v || 40) : '');
    if (dva) return pl + (e ? emo(120, y - 7, e, 26) + emo(160, y - 7, e, 26) + emo(200, y - 7, e, 26) : '');
    if (d === 'plech') return j(y - 8, 38) + pl; if (d === 'hlub') return j(y - 5, 38) + hl; if (d === 'rost' || d === 'kulaty') return (d === 'kulaty' ? `<path d="M100 ${y - 5}h120" stroke="#8b98a8" stroke-width="6" stroke-linecap="round"/>` : '') + j(y - (d === 'kulaty' ? 11 : 6), 38) + ro;
    if (d === 'rostp') return j(y - 13, 40) + `<path d="M${x1 + 2} ${y - 7}h${x2 - x1 - 4}" stroke="#d7dfe8" stroke-width="3.500" stroke-linecap="round"/>` + hl; if (d === 'rostg') return j(y - 6, 36) + ro;
    if (d === 'forma') return j(y - 24, 32) + `<path d="M104 ${y - 28}h112l-8 25h-96z" fill="#3b4656" stroke="#8b98a8" stroke-width="2.500" stroke-linejoin="round"/>` + ro;
    if (d === 'misa') return j(y - 22, 32) + `<path d="M96 ${y - 26}h128q-2 23-14 23H110q-12 0-14-23z" fill="#e9eef3" stroke="#a9b6c4" stroke-width="2.500" stroke-linejoin="round"/>` + ro;
    return (d === 'pekacp' ? `<path d="M100 ${y - 27}q2-18 60-18t60 18z" fill="#56657a" stroke="#93a2b5" stroke-width="2.500"/><path d="M152 ${y - 46}h16" stroke="#93a2b5" stroke-width="5" stroke-linecap="round"/>` : j(y - 20, 36)) + `<path d="M92 ${y - 26}h136l-8 23H100z" fill="#3f4d60" stroke="#93a2b5" stroke-width="2.500" stroke-linejoin="round"/>` + ro;
  }
  /* o: { v:[výšky], d nádoba, e jídlo, obr odkud teplo, vyb: výška jde vybrat ťuknutím, no: špatně zvolená výška, popis } */
  function trouba(o) {
    o = o || {}; const B = o.obr || '', v = o.v || [], sm = v[1] ? v : v;
    return `<svg class="kutr" viewBox="0 0 320 236" role="img" aria-label="${o.popis || 'Trouba zepředu, výšky se počítají odspodu'}">
      <defs><linearGradient id="kutg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${/h|g|m/.test(B) ? '#7a3a1d' : '#39424e'}"/><stop offset=".5" stop-color="#2f3843"/><stop offset="1" stop-color="${/d/.test(B) ? '#7a3a1d' : '#39424e'}"/></linearGradient></defs>
      <rect x="2" y="2" width="316" height="232" rx="18" fill="${SK}"/><rect x="38" y="24" width="244" height="190" rx="10" fill="url(#kutg)" stroke="#4d5a69" stroke-width="3"/>
      ${/v/.test(B) ? vetrak(160, 108, 34) : ''}${/h/.test(B) ? zar(29, 1, 54, 266) : ''}${/d/.test(B) ? zar(210, -1, 54, 266) : ''}
      ${B[0] === 'g' || B[0] === 'm' ? (() => { const [x1, x2] = B[0] === 'g' ? [58, 262] : [112, 208], n = Math.round((x2 - x1) / 14), k = (x2 - x1) / n; return `<path class="kugr" d="M${x1} 40${Array.from({ length: n - 1 }, (_, i) => `L${(x1 + (i + 1) * k).toFixed(1)} ${i % 2 ? 31 : 49}`).join('')}L${x2} 40" fill="none" stroke="#ff9a3d" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`; })() : ''}
      ${[1, 2, 3, 4, 5].map(i => `<path d="M40 ${VY[i] + 4}h12M268 ${VY[i] + 4}h12" stroke="#76869a" stroke-width="4" stroke-linecap="round"/>${text(21, VY[i] + 9, i, 17, sm.includes(i) ? '#ffc46b' : '#a9b7c6')}`).join('')}
      ${v.slice().reverse().map((x, i) => { const dva = v.length > 1; return dva ? (x === v[0] ? nadoba('hlub', VY[x], o.e) : nadoba('plech', VY[x], o.e, 1)) : (o.d === 'rostg' ? nadoba('hlub', VY[Math.max(1, x - (x > 2 ? 2 : 1))], '') : '') + nadoba(o.d || 'rost', VY[x], o.e); }).join('')}
      ${o.vyb ? [1, 2, 3, 4, 5].map(i => `<g data-vy="${i}" role="button" tabindex="0" aria-label="Výška ${i}"><rect x="6" y="${VY[i] - 14}" width="308" height="30" rx="8" fill="${o.no === i ? 'rgba(229,72,77,.4)' : 'rgba(255,255,255,.05)'}" stroke="${o.no === i ? '#ff8a8a' : 'rgba(255,255,255,.34)'}" stroke-width="2" stroke-dasharray="6 6"/></g>`).join('') : ''}
    </svg>`;
  }

  /* ---------- deska shora ---------- */
  const ZO = { LZ: [77, 47], LP: [77, 113], PZ: [243, 47], PP: [243, 113] }, ZN = { LZ: 'levá vzadu', LP: 'levá vpředu', PZ: 'pravá vzadu', PP: 'pravá vpředu' };
  const HR = { voda: '#8cc8f2', polevka: '#e9a24a', panev: '#4a5665', '': '#c6d0db' };
  /* o: { z: { LP: { hr: druh hrnce, v: stupeň } }, vyb: jde ťuknout, cil: zóna, která má blikat, H: [zóny se zbytkovým teplem] } */
  function deska(o) {
    o = o || {}; const Z = o.z || {};
    return `<svg class="kude" viewBox="0 0 320 196" role="img" aria-label="Varná deska shora, čtyři plotny a uprostřed odsavač"><rect x="2" y="2" width="316" height="192" rx="14" fill="${SK}"/><path d="M20 14h114v132H20zM186 14h114v132H186z" fill="none" stroke="#5c6978" stroke-width="2" stroke-dasharray="3 5"/>
      ${Object.values(ZO).map(([x, y]) => `<path d="M${x - 7} ${y}h14M${x} ${y - 7}v14" stroke="#8796a7" stroke-width="2.500" stroke-linecap="round"/>`).join('')}
      <rect x="146" y="16" width="28" height="128" rx="6" fill="#0f1319" stroke="#4d5a69" stroke-width="2"/><path d="${[24, 36, 48, 60, 72, 84, 96, 108, 120, 132].map(y => `M151 ${y}h18`).join('')}" stroke="#5c6978" stroke-width="3" stroke-linecap="round"/>
      <path d="M112 164h52M176 164h6M190 164h6" stroke="#e5554a" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 5.500"/><path d="M112 178h52" stroke="#e5554a" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 5.500"/><circle cx="178" cy="178" r="4" fill="none" stroke="#e5554a" stroke-width="2"/><path d="M212 164h10M212 178h10M228 164h10M228 178h10" stroke="#e5554a" stroke-width="4"/>
      ${Object.entries(ZO).map(([k, [x, y]]) => { const q = Z[k], on = q && q.v && q.v !== '0'; return `<g>${on ? `<circle class="kuzh" cx="${x}" cy="${y}" r="34" fill="none" stroke="${TEPLO}" stroke-width="${q.v === 'P' ? 9 : 3 + +q.v * .6}" opacity=".9"/>` : ''}${q && q.hr != null ? `<path d="M${x - 40} ${y}h12M${x + 28} ${y}h12" stroke="#2f3a48" stroke-width="8" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="29" fill="#aab6c3" stroke="#e6ecf2" stroke-width="3"/><circle cx="${x}" cy="${y}" r="23" fill="${HR[q.hr] || HR['']}"/>` : ''}${q && q.v ? text(x, y + 9, q.v, 26, q.hr === 'panev' ? '#fff' : '#1c222b') : (o.H || []).includes(k) ? text(x, y + 9, 'H', 26, '#ff7a6b') : ''}${o.cil === k ? `<circle class="kucil" cx="${x}" cy="${y}" r="36" fill="none" stroke="#ffd36b" stroke-width="5"/>` : ''}${o.vyb ? `<g data-zo="${k}" role="button" tabindex="0" aria-label="Plotna ${ZN[k]}"><rect x="${x - 56}" y="${y - 32}" width="112" height="64" rx="8" fill="transparent"/></g>` : ''}</g>`; }).join('')}
    </svg>`;
  }
  /* panel desky ve skutečném rozložení, b = co má svítit (klíč z KuchData.PAN) */
  function pruh(b) {
    const P = KuchData.PAN, W = 330, H = 78, X = k => P[k][0] * W / 100, Y = k => P[k][1] * H / 100, c = '#ff8f84', cl = (k, d, w) => `<g transform="translate(${X(k)} ${Y(k)})">${s(d, w || 2, c)}</g>`, osm = (x, y) => text(x, y + 6, '8', 18, '#8a3a36');
    const hod = k => `<g transform="translate(${X(k)} ${Y(k)})"><circle r="5" fill="none" stroke="${c}" stroke-width="1.600"/>${s('M0-3v3h2.500', 1.6, c)}</g>`, cisl = k => osm(X(k), Y(k));
    const VR = { cisla: [[70, 36], [94, 36], [70, 80], [94, 80]], lista: null }, kr = b === 'cisla' ? VR.cisla.map(([x, y]) => `<circle class="kucil" cx="${x * W / 100}" cy="${y * H / 100}" r="13" fill="none" stroke="#ffd36b" stroke-width="3.500"/>`).join('') : b === 'lista' ? `<rect class="kucil" x="${X('lista') - 70}" y="${Y('lista') - 12}" width="140" height="24" rx="12" fill="none" stroke="#ffd36b" stroke-width="3.500"/>` : P[b] ? `<circle class="kucil" cx="${X(b)}" cy="${Y(b)}" r="${b === 'P' ? 8.5 : 14}" fill="none" stroke="#ffd36b" stroke-width="${b === 'P' ? 2.5 : 3.5}"/>` : '';
    return `<svg class="kupru" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kde to na panelu desky je"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${SK}"/>
      ${cl('pauza', 'M-6-2H6V4q0 2-2 2H-4q-2 0-2-2zM-8-2H8M-1.500.500v3M1.500.500v3M-2-5v-2M2-5v-2', 1.6)}${cl('klic', 'M-1 0h9M5 0v3M8 0v3')}<circle cx="${X('klic') - 4}" cy="${Y('klic')}" r="3.500" fill="none" stroke="${c}" stroke-width="2"/>${cl('vlnka', 'M-6 6H6M0 3c-4-4 4-5 0-10')}<g fill="${c}" transform="translate(${X('ctyr')} ${Y('ctyr')})"><circle cx="-3.500" cy="-3.500" r="3"/><circle cx="3.500" cy="-3.500" r="3"/><circle cx="-3.500" cy="3.500" r="3"/><circle cx="3.500" cy="3.500" r="3"/></g>
      ${[-15, 0, 15].map(d => osm(X('cas') + d, Y('cas')) + text(X('cas') + d, Y('cas') - 9, '+', 9, c) + text(X('cas') + d, Y('cas') + 17, '−', 9, c)).join('')}
      ${'0123456789P'.split('').map((z, i) => text(X('lista') - 65 + i * 13, Y('lista') + 5, z, 13, c)).join('')}
      <g transform="translate(${X('on')} ${Y('on')})"><circle r="6.500" fill="none" stroke="${c}" stroke-width="2"/>${s('M0-3v6', 2, c)}</g>${cl('kapka', 'M0-7c4 5 6 7 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z', 1.8)}
      ${['LZ', 'PZ', 'LP', 'PP'].map(cisl).join('')}${osm(X('hodO'), H * .8)}${['hodL', 'hodP', 'hodO'].map(hod).join('')}${text(X('A'), Y('A') + 4, 'A', 11, c)}<g transform="translate(${X('vetrak')} ${Y('vetrak') - 4})" fill="${c}"><circle r="1.600"/><path d="M0-1q-3-5 1-6 3 2-1 6zM1 1q6-1 5 3-4 1-5-3zM-1 1q-2 5-5 3 0-4 5-3z"/></g>${kr}</svg>`;
  }

  /* ---------- otevřená myčka zepředu: tři patra, dvířka dole ---------- */
  /* o: { hl: část, která má blikat, vec: [[id, x, y, m, úhel]], vyb: patra jdou ťuknout } */
  const CAST = { z: [38, 24, 244, 34], h: [38, 64, 244, 64], d: [38, 136, 244, 74], sitko: [136, 196, 48, 24], sul: [60, 200, 44, 22], rameno: [84, 180, 152, 16], tab: [104, 236, 62, 28], lest: [176, 236, 34, 28], start: [40, 268, 240, 20], kos: [38, 64, 244, 64], dvere: [22, 224, 276, 66] };
  function mycka(o) {
    o = o || {}; const c = CAST[o.hl];
    return `<svg class="kumy" viewBox="0 0 320 296" role="img" aria-label="Otevřená myčka: nahoře zásuvka na příbory, pod ní horní koš a dole dolní koš"><rect x="20" y="4" width="280" height="222" rx="12" fill="#8a97a6"/><rect x="32" y="14" width="256" height="212" rx="6" fill="#56626f"/><path d="M40 20v196M280 20v196" stroke="#6d7a88" stroke-width="3"/>
      <g fill="none" stroke="#cdd7e1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M42 32v18h236V32"/><path d="${Array.from({ length: 15 }, (_, i) => `M${56 + i * 15} 50v-8`).join('')}" stroke-width="2" opacity=".7"/><path d="M42 74v42q0 8 8 8h220q8 0 8-8V74"/><path d="M42 92h236" stroke-width="2" opacity=".45"/><path d="M42 150v44q0 9 9 9h218q9 0 9-9v-44"/><path d="${Array.from({ length: 16 }, (_, i) => `M${60 + i * 13.300} 203v-20`).join('')}" stroke-width="2" opacity=".6"/></g>
      <path d="M96 133h128" stroke="#e4eaf0" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M86 212h148" stroke="#e4eaf0" stroke-width="6" stroke-linecap="round"/><circle cx="160" cy="214" r="8" fill="#e4eaf0"/><path d="M144 220h32v6h-32z" fill="#39434f"/><circle cx="82" cy="218" r="8" fill="#39434f" stroke="#cdd7e1" stroke-width="2"/>
      ${(o.vec || []).map(v => nadV(v[0], v[1], v[2], v[3], v[4])).join('')}
      <path d="M20 226h280l16 60q1 6-6 6H10q-7 0-6-6z" fill="#dbe3ea" stroke="#8a97a6" stroke-width="3"/><rect x="108" y="240" width="54" height="22" rx="5" fill="#aab6c3" stroke="#6d7a88" stroke-width="2"/><rect x="116" y="245" width="24" height="12" rx="3" fill="#fff" stroke="#6d7a88" stroke-width="1.500"/><circle cx="193" cy="251" r="10" fill="#aab6c3" stroke="#6d7a88" stroke-width="2"/>${s('M193 246v10M188.500 248.500l9 5M197.500 248.500l-9 5', 1.8, '#39434f')}
      <path d="M40 278h12M64 278h8M80 278h8M96 278h8M112 278h8M150 278h26M196 278h8M212 278h8M228 278h8M262 278h14" stroke="#39434f" stroke-width="5" stroke-linecap="round"/>
      ${c ? `<rect class="kucil" x="${c[0]}" y="${c[1]}" width="${c[2]}" height="${c[3]}" rx="9" fill="none" stroke="#ffd36b" stroke-width="5"/>` : ''}
      ${o.vyb ? ['z', 'h', 'd'].map(k => `<g data-ka="${k}" role="button" tabindex="0" aria-label="${KuchData.KAM[k][0]}"><rect x="${CAST[k][0]}" y="${CAST[k][1]}" width="${CAST[k][2]}" height="${CAST[k][3]}" rx="9" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.6)" stroke-width="2.500" stroke-dasharray="7 7"/></g>`).join('') : ''}</svg>`;
  }

  /* ---------- robot: skládá se po dílech ---------- */
  const DR2 = { noze: '<path d="M-26 0q12-14 26-4 14-10 26 4-14-4-26 4-12-8-26-4z" fill="#dfe6ed" stroke="#7b8898" stroke-width="2"/><path d="M-6 0h12v16q-6 5-12 0z" fill="#3b4656"/>', odmerka: '<path d="M-15-13h30l-3 24h-24z" fill="#a9d6ef" stroke="rgba(20,28,40,.45)" stroke-width="2"/><path d="M-18-13h36" stroke="#6aa9cc" stroke-width="5" stroke-linecap="round"/>' };
  const nadobaR = pr => `<path d="M-48-54h96l-9 104h-78z" fill="${pr ? 'rgba(198,208,219,.55)' : OC}" stroke="rgba(20,28,40,.5)" stroke-width="2.500"/><path d="M46-38q30 0 27 28-3 22-29 22" fill="none" stroke="#3b4656" stroke-width="11" stroke-linecap="round"/><path d="M-34-40l5 78" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>`;
  const vikoR = '<path d="M-54 0q2-15 20-15h68q18 0 20 15z" fill="#3b4656"/><path d="M-57 2h114" stroke="#2b3440" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="-15" rx="15" ry="4" fill="#1c222b"/>';
  /* o: { d: počet nasazených dílů 0 až 5, e: jídlo uvnitř, pis: co svítí na displeji, par: parní nástavec, z: zvýrazněný díl } */
  function robot(o) {
    o = o || {}; const d = o.d == null ? 5 : o.d, P = [`<g transform="translate(130 158)">${DR2.noze}</g>`, `<g transform="translate(130 122)">${nadobaR(1)}</g>`, `<g>${emo(130, 142, o.e || '🥕', 40)}</g>`, `<g transform="translate(130 68)">${vikoR}</g>`, `<g transform="translate(130 46)">${DR2.odmerka}</g>`];
    const por = [0, 2, 1, 3, 4]; /* jídlo a nože jsou za průsvitnou nádobou */
    return `<svg class="kuro" viewBox="0 0 260 250" role="img" aria-label="Kuchyňský robot"><path d="M44 240q-4-68 26-76h120q30 8 26 76z" fill="#eef2f6" stroke="rgba(20,28,40,.4)" stroke-width="2.500"/><path d="M36 240h188" stroke="#aab6c3" stroke-width="8" stroke-linecap="round"/>
      ${o.par ? `<g transform="translate(130 122)">${nadobaR(0)}</g><g transform="translate(130 42)"><path d="M-66-14h132l-10 38h-112z" fill="#dbe3ea" stroke="rgba(20,28,40,.45)" stroke-width="2.500"/><path d="M-44 4h2M-22 4h2M0 4h2M22 4h2M42 4h2M-34 14h2M-12 14h2M10 14h2M32 14h2" stroke="#7b8898" stroke-width="5" stroke-linecap="round"/><path d="M-70-14q4-18 70-18t70 18z" fill="rgba(169,214,239,.75)" stroke="rgba(20,28,40,.45)" stroke-width="2.500"/></g>${para(112, 8, 3)}` : por.filter(i => i < d).map(i => `<g class="kudil d${i}${o.z === i ? ' novy' : ''}">${P[i]}</g>`).join('')}
      <rect x="82" y="184" width="70" height="42" rx="7" fill="${SK}"/>${o.pis ? text(117, 211, o.pis, 17, '#8fd6ff') : '<path d="M92 197h22M92 208h36" stroke="#8fd6ff" stroke-width="4" stroke-linecap="round"/>'}<circle cx="178" cy="205" r="17" fill="${OC}" stroke="#7fd08c" stroke-width="4"/><path d="M178 192v8" stroke="#3b4656" stroke-width="4" stroke-linecap="round"/></svg>`;
  }
  /* samostatné díly na tlačítka */
  const dil = k => `<svg class="kudi" viewBox="0 0 120 100" aria-hidden="true">${{ noze: `<g transform="translate(60 46) scale(1.7)">${DR2.noze}</g>`, nadoba: `<g transform="translate(50 52) scale(.78)">${nadobaR(0)}</g>`, jidlo: emo(38, 62, '🥕', 44) + emo(82, 66, '🧅', 40), viko: `<g transform="translate(60 60)">${vikoR}</g>`, odmerka: `<g transform="translate(60 52) scale(1.8)">${DR2.odmerka}</g>` }[k]}</svg>`;

  /* ---------- ohřevy jako znaky ---------- */
  const OZ = { v: '<circle cx="20" cy="20" r="8" fill="none" stroke="currentColor" stroke-width="2.600"/><path d="M20 20q0-6 4-6 1 4-4 6zM20 20q5 3 3 6-4 0-3-6zM20 20q-5 3-7 0 1-4 7 0z" fill="currentColor"/>', h: s('M9 9h22', 3), d: s('M9 31h22', 3), g: s('M8 9l3.500 4.500L15 9l3.500 4.500L22 9l3.500 4.500L29 9l3 4', 2.6), m: s('M13 9l3.500 4.500L20 9l3.500 4.500L27 9', 2.6) };
  const ohrev = obr => `<svg class="kuoz" viewBox="0 0 40 40" aria-hidden="true"><rect x="2.500" y="2.500" width="35" height="35" rx="7" fill="none" stroke="currentColor" stroke-width="2.600"/>${obr.split('').map(k => OZ[k]).join('')}</svg>`;

  return { N, nad, linka, trouba, deska, pruh, mycka, robot, dil, ohrev, ZO, ZN, VY };
})();
