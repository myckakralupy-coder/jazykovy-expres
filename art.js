/* Jazykový expres – grafika: maskot Expresík a pohlednice stanic.
   Vše je kreslené v SVG přímo v aplikaci, takže funguje offline a nic se nestahuje. */
'use strict';
let ART_ID = 0;

/* ---------- maskot: veselá lokomotiva, barva podle jazyka (--mc) ---------- */
const MOOD = {
  eyes: {
    happy: '<ellipse cx="47" cy="55" rx="6" ry="7.5" fill="#1d1d24"/><ellipse cx="73" cy="55" rx="6" ry="7.5" fill="#1d1d24"/><circle cx="49" cy="52" r="2.3" fill="#fff"/><circle cx="75" cy="52" r="2.3" fill="#fff"/>',
    cheer: '<path d="M40 57q7-9 14 0M66 57q7-9 14 0" stroke="#1d1d24" stroke-width="4" fill="none" stroke-linecap="round"/>',
    oops: '<circle cx="47" cy="56" r="5.5" fill="#1d1d24"/><circle cx="73" cy="56" r="5.5" fill="#1d1d24"/><circle cx="48.5" cy="54" r="1.8" fill="#fff"/><circle cx="74.5" cy="54" r="1.8" fill="#fff"/><path d="M40 47l11-4M80 47l-11-4" stroke="#1d1d24" stroke-width="3" stroke-linecap="round"/>',
    sleep: '<path d="M41 56q6 5 12 0M67 56q6 5 12 0" stroke="#1d1d24" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    wink: '<ellipse cx="47" cy="55" rx="6" ry="7.5" fill="#1d1d24"/><circle cx="49" cy="52" r="2.3" fill="#fff"/><path d="M66 56q7-7 14 0" stroke="#1d1d24" stroke-width="4" fill="none" stroke-linecap="round"/>',
    dizzy: '<circle cx="47" cy="55" r="7" fill="none" stroke="#1d1d24" stroke-width="2.6"/><circle cx="48" cy="56" r="2.6" fill="#1d1d24"/><circle cx="73" cy="55" r="7" fill="none" stroke="#1d1d24" stroke-width="2.6"/><circle cx="72" cy="54" r="2.6" fill="#1d1d24"/>'
  },
  mouth: {
    happy: '<path d="M51 66q9 9 18 0" stroke="#1d1d24" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    cheer: '<path d="M48 64h24q-1 14-12 14t-12-14z" fill="#1d1d24"/><path d="M53 73q7-5 14 0q-3 5-7 5t-7-5z" fill="#ff7a7a"/>',
    oops: '<ellipse cx="60" cy="69" rx="4.5" ry="5.5" fill="#1d1d24"/>',
    sleep: '<path d="M54 68q6 3 12 0" stroke="#1d1d24" stroke-width="3" fill="none" stroke-linecap="round"/>',
    wink: '<path d="M50 65q10 11 20 0" stroke="#1d1d24" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    dizzy: '<path d="M49 70q4-5 8 0t8 0t7 0" stroke="#1d1d24" stroke-width="3" fill="none" stroke-linecap="round"/>'
  },
  extra: {
    cheer: '<path d="M8 32l4-9 4 9-9-4 9-4z" fill="#ffd23f"/><path d="M104 16l3-7 3 7-7-3 7-3z" fill="#ffd23f"/><circle cx="110" cy="40" r="3" fill="#ff8fab"/><circle cx="10" cy="54" r="2.5" fill="#7bdff2"/>',
    oops: '<path d="M93 38q4 7 0 10q-4-3 0-10z" fill="#7bdff2"/>',
    sleep: '<text x="92" y="27" font-size="16" font-weight="700" fill="#8a93b0" font-family="Figtree,sans-serif">z</text><text x="103" y="14" font-size="12" font-weight="700" fill="#8a93b0" font-family="Figtree,sans-serif">z</text>'
  }
};
function mascotInner(mood) {
  return `<ellipse cx="60" cy="113" rx="40" ry="5" fill="rgba(0,0,0,.15)"/>
  <circle cx="36" cy="101" r="11" fill="#2b2b33"/><circle cx="84" cy="101" r="11" fill="#2b2b33"/><circle cx="36" cy="101" r="4.5" fill="#a7adb7"/><circle cx="84" cy="101" r="4.5" fill="#a7adb7"/>
  <rect x="17" y="27" width="86" height="76" rx="24" style="fill:var(--mc,#e0322a)"/>
  <path d="M27 45a20 20 0 0 1 19-16h28a20 20 0 0 1 19 16z" fill="#fff" opacity=".18"/>
  <circle cx="60" cy="23" r="8.5" fill="#ffd23f" style="stroke:var(--mcd,#8e140e)" stroke-width="3"/>
  <rect x="28" y="38" width="64" height="42" rx="15" fill="#fff7e8"/>
  ${MOOD.eyes[mood] || MOOD.eyes.happy}
  <ellipse cx="37" cy="68" rx="5.5" ry="3.2" fill="#ff8a8a" opacity=".75"/><ellipse cx="83" cy="68" rx="5.5" ry="3.2" fill="#ff8a8a" opacity=".75"/>
  ${MOOD.mouth[mood] || MOOD.mouth.happy}
  <rect x="23" y="86" width="74" height="11" rx="5.5" fill="rgba(0,0,0,.24)"/>
  <circle cx="33" cy="91.5" r="3.2" fill="#ffd23f"/><circle cx="87" cy="91.5" r="3.2" fill="#ffd23f"/>
  ${MOOD.extra[mood] || ''}`;
}
function mascot(mood, size, cls) {
  return `<svg class="mascot ${cls || ''}" width="${size || 96}" height="${size || 96}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${mascotInner(mood || 'happy')}</svg>`;
}

/* ---------- pohlednice stanic ---------- */
/* paleta: [nebe nahoře, nebe dole, vzdálené kopce, dominanty, tráva, slunce] */
const PALS = [
  ['#bfe6ff', '#fff4d6', '#a9d2ec', '#4c6a93', '#86c06c', '#ffd166'],
  ['#8fd3ff', '#e9f8ff', '#9ed8cf', '#2f6b8c', '#7cb45f', '#fff3a6'],
  ['#ffb48c', '#ffe7c7', '#efa98f', '#7a4a6b', '#c9a25b', '#ffd36b'],
  ['#8a97ff', '#ffd1df', '#a9afe9', '#47488a', '#7b9e5c', '#ffe59a'],
  ['#c9f0ff', '#f3ffe9', '#b9e4ab', '#3f6f59', '#6fae58', '#ffe27a'],
  ['#1f2a57', '#46559b', '#36427c', '#1a2047', '#2b4a39', '#f6f1c7']
];
const GROUND = 92;
const LM = {
  dome: () => '<rect x="-17" y="-30" width="34" height="30"/><rect x="-12" y="-38" width="24" height="8"/><path d="M-14 -38C-14 -54 -7 -62 0 -62S14 -54 14 -38Z"/><rect x="-2.2" y="-76" width="4.4" height="15"/><rect x="-25" y="-18" width="8" height="18"/><rect x="17" y="-18" width="8" height="18"/>',
  spires: () => '<rect x="-30" y="-26" width="60" height="26"/><rect x="-26" y="-56" width="15" height="56"/><rect x="11" y="-56" width="15" height="56"/><path d="M-26 -56L-18.5 -92L-11 -56Z"/><path d="M11 -56L18.5 -92L26 -56Z"/><path d="M-6 -26L0 -40L6 -26Z"/>',
  clock: () => '<rect x="-26" y="-22" width="52" height="22"/><rect x="-8" y="-64" width="16" height="64"/><rect x="-10" y="-80" width="20" height="16"/><circle cx="0" cy="-72" r="5.5" fill="#fff7d6"/><path d="M-10 -80L0 -100L10 -80Z"/><rect x="-1" y="-108" width="2" height="9"/>',
  tv: () => '<rect x="-7" y="-8" width="14" height="8"/><path d="M-3 0L-2 -74H2L3 0Z"/><ellipse cx="0" cy="-60" rx="9" ry="8"/><rect x="-1" y="-100" width="2" height="30"/>',
  cn: () => '<path d="M-5 0L-1.6 -104H1.6L5 0Z"/><ellipse cx="0" cy="-74" rx="8" ry="5"/><rect x="-5" y="-82" width="10" height="5"/><rect x="-0.8" y="-124" width="1.6" height="22"/>',
  gate: () => '<rect x="-32" y="-5" width="64" height="5"/>' + [-28, -18, -8, 4, 14, 24].map(x => `<rect x="${x}" y="-28" width="4.5" height="23"/>`).join('') + '<rect x="-34" y="-36" width="68" height="8"/><rect x="-14" y="-43" width="28" height="7"/><path d="M-6 -43l3 -8h6l3 8z"/>',
  skyline: (L, lit) => {
    const b = [[-44, 30, 16], [-26, 58, 14], [-10, 44, 14], [6, 76, 12], [20, 50, 16], [38, 36, 14]];
    let s = b.map(([x, h, w]) => `<rect x="${x}" y="${-h}" width="${w}" height="${h}"/>`).join('') + '<rect x="11" y="-92" width="2" height="16"/>';
    if (lit) for (const [x, h, w] of b) for (let yy = -h + 6; yy < -6; yy += 8) for (let xx = x + 3; xx < x + w - 3; xx += 5) if (Math.sin(xx * 7 + yy * 3) > -0.2) s += `<rect x="${xx}" y="${yy}" width="2" height="3" fill="#ffd97a"/>`;
    return s;
  },
  castle: () => '<path d="M-60 0Q-40 -26 -4 -28Q34 -26 60 0Z"/><rect x="-30" y="-44" width="60" height="18"/>' + [-30, -20, -10, 0, 10, 20].map(x => `<rect x="${x}" y="-49" width="6" height="5"/>`).join('') + '<rect x="-38" y="-60" width="13" height="34"/><path d="M-40 -60L-31.5 -74L-23 -60Z"/><rect x="22" y="-56" width="12" height="30"/><path d="M20 -56L28 -68L36 -56Z"/><rect x="-7" y="-70" width="14" height="28"/><path d="M-9 -70L0 -86L9 -70Z"/>',
  onion: () => '<rect x="-28" y="-30" width="56" height="30"/><rect x="-24" y="-66" width="14" height="66"/><rect x="10" y="-66" width="14" height="66"/><path d="M-26 -66C-26 -80 -8 -80 -8 -66Z"/><path d="M8 -66C8 -80 26 -80 26 -66Z"/><rect x="-18" y="-84" width="2" height="9"/><rect x="16" y="-84" width="2" height="9"/>',
  wheel: L => {
    let s = `<g fill="none" stroke="${L}" stroke-width="3"><circle cx="0" cy="-40" r="30"/><circle cx="0" cy="-40" r="4"/>`;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += `<line x1="0" y1="-40" x2="${(30 * Math.cos(a)).toFixed(1)}" y2="${(-40 + 30 * Math.sin(a)).toFixed(1)}"/>`; }
    s += '<path d="M-18 0L0 -40L18 0"/></g>';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; s += `<rect x="${(30 * Math.cos(a) - 3).toFixed(1)}" y="${(-40 + 30 * Math.sin(a) - 2).toFixed(1)}" width="6" height="6" rx="1.5"/>`; }
    return s;
  },
  bridge: L => {
    let s = `<rect x="-92" y="-20" width="184" height="5"/><rect x="-50" y="-70" width="7" height="70"/><rect x="43" y="-70" width="7" height="70"/><rect x="-52" y="-58" width="11" height="3"/><rect x="41" y="-58" width="11" height="3"/><path d="M-92 -20Q-70 -24 -46.5 -68Q0 -24 46.5 -68Q70 -24 92 -20" fill="none" stroke="${L}" stroke-width="2.2"/>`;
    for (let x = -38; x <= 38; x += 8) { const yc = -46 - 22 * Math.pow(x / 46.5, 2); s += `<rect x="${x}" y="${yc.toFixed(1)}" width="1" height="${(-20 - yc).toFixed(1)}"/>`; }
    return s;
  },
  arches: () => '<path d="M-64 0V-26H64V0H50A14 14 0 0 0 22 0H14A14 14 0 0 0 -14 0H-22A14 14 0 0 0 -50 0Z"/><rect x="-66" y="-30" width="132" height="4"/>',
  mountains: (L, far) => `<path d="M-170 0L-120 -50L-95 -30L-60 -74L-20 -26L20 -66L60 -20L100 -58L140 -24L170 -40V0Z" fill="${far}"/><path d="M-60 -74L-69 -63L-63 -65L-58 -60L-54 -64L-50 -62Z" fill="#fff"/><path d="M20 -66L12 -56L18 -58L23 -53L27 -57L30 -55Z" fill="#fff"/><path d="M100 -58L93 -49L98 -50L103 -46L106 -50L109 -49Z" fill="#fff"/><path d="M-120 -50L-127 -42L-122 -43L-117 -39L-114 -43Z" fill="#fff"/>`,
  cranes: () => '<rect x="-52" y="-62" width="4" height="62"/><rect x="-74" y="-64" width="50" height="4"/><rect x="-72" y="-60" width="1.5" height="20"/><rect x="-12" y="-54" width="4" height="54"/><rect x="-30" y="-56" width="44" height="4"/><rect x="-28" y="-52" width="1.5" height="15"/><rect x="10" y="-12" width="22" height="12" fill="#e4572e"/><rect x="34" y="-12" width="22" height="12" fill="#2a9d8f"/><rect x="18" y="-24" width="22" height="12" fill="#f0a202"/><rect x="42" y="-24" width="18" height="12" fill="#3a86ff"/>',
  pier: () => '<rect x="-92" y="-18" width="154" height="4"/>' + Array.from({ length: 14 }, (_, i) => `<rect x="${-88 + i * 11}" y="-14" width="2.5" height="14"/>`).join('') + '<rect x="32" y="-34" width="28" height="16"/><path d="M30 -34C30 -48 62 -48 62 -34Z"/><rect x="45" y="-56" width="2" height="12"/><path d="M47 -56l9 3-9 3z" fill="#e4572e"/><rect x="-60" y="-28" width="16" height="10"/><path d="M-62 -28l10 -8 10 8z"/>',
  sails: () => '<rect x="-50" y="-8" width="104" height="8" fill="#e9e3d6"/><path d="M-44 -8Q-38 -40 -14 -46Q-26 -26 -24 -8Z" fill="#fbfaf6"/><path d="M-22 -8Q-12 -50 14 -56Q0 -30 2 -8Z" fill="#f2eee5"/><path d="M4 -8Q14 -40 36 -44Q26 -24 26 -8Z" fill="#fbfaf6"/><path d="M28 -8Q34 -26 50 -28Q42 -18 44 -8Z" fill="#f2eee5"/>',
  harbour: L => `<path d="M-110 -16Q-20 -84 70 -16" fill="none" stroke="${L}" stroke-width="5"/><path d="M-110 -16Q-20 -70 70 -16" fill="none" stroke="${L}" stroke-width="2"/><rect x="-118" y="-18" width="196" height="4"/><rect x="-120" y="-34" width="10" height="34"/><rect x="66" y="-34" width="10" height="34"/>`,
  gables: () => {
    const cols = ['#f4a259', '#e76f51', '#f6bd60', '#84a59d', '#bc4749', '#90be6d'];
    return [[-46, 30, 's'], [-28, 38, 't'], [-10, 32, 's'], [8, 42, 't'], [26, 34, 's']].map(([x, h, t], i) => {
      const c = cols[i % cols.length];
      return `<rect x="${x}" y="${-h}" width="18" height="${h}" fill="${c}"/>` +
        (t === 't' ? `<path d="M${x} ${-h}L${x + 9} ${-h - 12}L${x + 18} ${-h}Z" fill="#7b3f36"/>` : `<path d="M${x} ${-h}h3v-4h3v-4h6v4h3v4h3z" fill="${c}"/>`) +
        `<rect x="${x + 4}" y="${-h + 8}" width="4" height="5" fill="#fff6dc"/><rect x="${x + 10}" y="${-h + 8}" width="4" height="5" fill="#fff6dc"/><rect x="${x + 7}" y="-9" width="4" height="9" fill="#5a3b2e"/>`;
    }).join('');
  },
  trees: () => [[-20, 1], [0, 1.2], [22, 0.9]].map(([x, k]) => `<rect x="${x - 1.5}" y="${-10 * k}" width="3" height="${10 * k}" fill="#6b4f3a"/><circle cx="${x}" cy="${-16 * k}" r="${9 * k}" fill="#4f9d5b"/><circle cx="${x - 4 * k}" cy="${-19 * k}" r="${5 * k}" fill="#6dbb6f"/>`).join(''),
  colleges: () => '<rect x="-44" y="-30" width="88" height="30"/>' + [-40, -24, 24, 40].map(x => `<rect x="${x - 3}" y="-50" width="6" height="20"/><path d="M${x - 3} -50L${x} -64L${x + 3} -50Z"/>`).join('') + '<rect x="-12" y="-44" width="24" height="14"/><path d="M-14 -44C-14 -60 14 -60 14 -44Z"/><rect x="-1.5" y="-66" width="3" height="10"/>',
  minster: () => '<rect x="-36" y="-38" width="72" height="38"/><rect x="-34" y="-64" width="18" height="64"/><rect x="16" y="-64" width="18" height="64"/><rect x="-9" y="-62" width="18" height="24"/>' + [-34, -27, -20, 16, 23, 30].map(x => `<rect x="${x}" y="-70" width="4" height="6"/>`).join(''),
  twin: () => '<rect x="-26" y="-30" width="52" height="30"/><rect x="-22" y="-62" width="13" height="62"/><rect x="9" y="-62" width="13" height="62"/><path d="M-23 -62C-23 -73 -8 -73 -8 -62Z"/><path d="M8 -62C8 -73 23 -73 23 -62Z"/><rect x="-16.5" y="-81" width="2" height="12"/><rect x="14.5" y="-81" width="2" height="12"/>',
  balloon: () => '<g transform="translate(0 -62)"><ellipse cx="0" cy="0" rx="18" ry="22" fill="#ff6b6b"/><path d="M-6 -21.5Q0 -24 6 -21.5V21.5Q0 23 -6 21.5Z" fill="#ffd23f"/><path d="M-14 12L-5 30M14 12L5 30" stroke="#6b4f3a" stroke-width="1.2"/><rect x="-6" y="30" width="12" height="9" rx="2" fill="#8a5a3c"/></g>'
};
const SC = {
  de: [
    { pal: 0, water: 1, parts: [['gables', 70, 1], ['dome', 172, 1.05], ['gables', 262, 0.85]] },
    { pal: 1, parts: [['gables', 64, 1], ['skyline', 186, 0.88], ['trees', 286, 1]] },
    { pal: 2, parts: [['tv', 96, 0.82], ['gate', 196, 1.15], ['trees', 290, 0.9]] },
    { pal: 1, water: 1, parts: [['gables', 72, 1], ['cranes', 226, 1.1]] },
    { pal: 3, water: 1, parts: [['gables', 56, 0.8], ['spires', 158, 0.9], ['gables', 262, 0.85]] },
    { pal: 0, water: 1, parts: [['gables', 62, 0.9], ['skyline', 186, 0.9]] },
    { pal: 2, water: 1, parts: [['castle', 98, 0.95], ['arches', 236, 0.95]] },
    { pal: 4, parts: [['mountains', 160, 1], ['onion', 150, 1], ['gables', 262, 0.85]] },
    { pal: 3, parts: [['mountains', 160, 1], ['castle', 116, 0.95], ['dome', 246, 0.85]] },
    { pal: 0, parts: [['wheel', 96, 1.1], ['spires', 226, 0.88]] },
    { pal: 4, parts: [['mountains', 160, 1.1], ['gables', 160, 1]] },
    { pal: 5, water: 1, parts: [['mountains', 160, 1.05], ['twin', 150, 1], ['gables', 256, 0.85]] }
  ],
  en: [
    { pal: 0, water: 1, parts: [['clock', 98, 0.78], ['wheel', 226, 1.05]] },
    { pal: 2, water: 1, parts: [['pier', 170, 1.15]] },
    { pal: 1, parts: [['colleges', 150, 1.15], ['trees', 280, 1]] },
    { pal: 4, water: 1, parts: [['colleges', 120, 1], ['arches', 244, 0.9]] },
    { pal: 3, parts: [['minster', 150, 1.15], ['gables', 266, 0.85]] },
    { pal: 2, parts: [['castle', 150, 0.97], ['gables', 276, 0.75]] },
    { pal: 1, water: 1, parts: [['gables', 70, 1], ['arches', 206, 1.05]] },
    { pal: 0, water: 1, parts: [['cn', 112, 0.68], ['skyline', 220, 0.85]] },
    { pal: 5, water: 1, parts: [['skyline', 110, 0.88, null, 1], ['skyline', 226, 0.9, null, 1]] },
    { pal: 3, water: 1, parts: [['skyline', 120, 0.9], ['skyline', 232, 0.8]] },
    { pal: 2, water: 1, parts: [['bridge', 160, 1.15, '#d9482b']] },
    { pal: 1, water: 1, parts: [['harbour', 220, 1], ['sails', 136, 1.15]] }
  ]
};
const CUSTOM_SC = { pal: 4, parts: [['trees', 70, 1], ['gables', 160, 1], ['balloon', 250, 1]] };
const cloud = (x, y, k, c) => `<g fill="${c}" transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="0" r="9"/><circle cx="11" cy="-5" r="11"/><circle cx="24" cy="0" r="8"/><rect x="0" y="0" width="24" height="8"/></g>`;
/* o: {custom, train (nálada maskota), label} */
function scene(lang, idx, o) {
  o = o || {};
  const conf = o.custom ? CUSTOM_SC : ((SC[lang] || [])[idx] || CUSTOM_SC);
  const P = PALS[(conf.pal != null ? conf.pal : idx) % PALS.length], night = P === PALS[5];
  const id = 'sk' + (++ART_ID), sx = 40 + ((idx + (o.custom ? 3 : 0)) * 71) % 240;
  let s = `<svg class="scene" viewBox="0 0 320 120" preserveAspectRatio="xMidYMax slice"${o.label ? ` role="img" aria-label="${esc(o.label)}"` : ' aria-hidden="true"'} focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset="1" stop-color="${P[1]}"/></linearGradient></defs><rect width="320" height="120" fill="url(#${id})"/>`;
  if (night) {
    for (let i = 0; i < 14; i++) s += `<circle cx="${(i * 53 + 17) % 320}" cy="${(i * 29 + 7) % 60 + 6}" r="${i % 3 ? 0.9 : 1.4}" fill="#fff" opacity=".85"/>`;
    s += `<circle cx="${sx}" cy="26" r="12" fill="${P[5]}"/><circle cx="${sx + 6}" cy="22" r="10" fill="${P[0]}"/>`;
  } else {
    s += `<circle cx="${sx}" cy="28" r="22" fill="${P[5]}" opacity=".35"/><circle cx="${sx}" cy="28" r="13" fill="${P[5]}"/>`;
    s += cloud((sx + 110) % 290 + 8, 22 + (idx % 3) * 6, 1, '#fff') + cloud((sx + 190) % 280 + 10, 44, 0.7, 'rgba(255,255,255,.85)');
  }
  if (!conf.parts.some(p => p[0] === 'mountains')) s += `<path d="M0 74C50 58 90 80 150 66S260 54 320 70V92H0Z" fill="${P[2]}"/>`;
  for (const [name, x, k, col, extra] of conf.parts) {
    const L = col || P[3];
    s += name === 'mountains'
      ? `<g transform="translate(${x} ${GROUND}) scale(${k})">${LM.mountains(L, P[2])}</g>`
      : `<g transform="translate(${x} ${GROUND}) scale(${k})" fill="${L}">${LM[name](L, extra)}</g>`;
  }
  if (conf.water) s += `<rect x="0" y="84" width="320" height="9" fill="${night ? '#2d3f80' : '#6cb6e8'}"/><path d="M10 88h18M60 90h24M120 87h16M190 89h22M250 87h18M296 90h14" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>`;
  s += `<rect x="0" y="${GROUND}" width="320" height="28" fill="${P[4]}"/>`;
  for (let x = 4; x < 320; x += 14) s += `<rect x="${x}" y="99" width="7" height="12" rx="1" fill="#7a5a43"/>`;
  s += '<rect x="0" y="101" width="320" height="2.4" fill="#dfe3e8"/><rect x="0" y="107" width="320" height="2.4" fill="#dfe3e8"/>';
  if (o.train) s += `<svg x="${o.trainX || 14}" y="47" width="64" height="64" viewBox="0 0 120 120">${mascotInner(o.train)}</svg>`;
  return s + '</svg>';
}
function postcard(lang, idx, label, o) {
  o = o || {};
  return `<div class="postcard${o.cls ? ' ' + o.cls : ''}">${scene(lang, idx, Object.assign({ label: label ? 'Ilustrace: ' + label : '' }, o))}${label && !o.nosign ? `<span class="sign">${esc(label)}</span>` : ''}</div>`;
}

/* ---------- oslava ---------- */
function confetti() {
  if (focusOn(CUR())) return;
  try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) { /* nic */ }
  const cols = ['#ffd23f', '#ff6b6b', '#4dabf7', '#51cf66', '#cc5de8', '#ff922b'];
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 46; i++) {
    const p = document.createElement('i');
    p.style.left = (Math.random() * 100).toFixed(1) + '%';
    p.style.background = cols[i % cols.length];
    p.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's';
    p.style.animationDuration = (1.7 + Math.random() * 1.3).toFixed(2) + 's';
    p.style.setProperty('--dx', (Math.random() * 180 - 90).toFixed(0) + 'px');
    p.style.setProperty('--rot', (Math.random() * 900 - 450).toFixed(0) + 'deg');
    if (i % 3 === 0) p.style.borderRadius = '50%';
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3600);
}
