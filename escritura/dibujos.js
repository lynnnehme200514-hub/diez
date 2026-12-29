// Un dibujo SVG por familia (200 × 210). La luz viene de arriba a la izquierda.
const DIBUJOS = (() => {
  const K = '#23101c';
  const rango = n => [...Array(n).keys()];
  const ladrillo = (x, y, c = ['#e8694a', '#c94a30', '#a83a24']) =>
    `<path fill="${c[0]}" d="M${x} ${y}l44-22 36 18-44 22z"/><path fill="${c[1]}" d="M${x} ${y}l36 18v24l-36-18z"/><path fill="${c[2]}" d="M${x + 36} ${y + 18}l44-22v24l-44 22z"/>`;
  const penca = (x, y, rx, ry, g) =>
    `<g transform="translate(${x} ${y}) rotate(${g})"><ellipse rx="${rx}" ry="${ry}" fill="#2f9e58"/><path d="M0 ${-ry}a${rx} ${ry} 0 0 1 0 ${2 * ry}a${rx * .55} ${ry} 0 0 0 0 ${-2 * ry}" fill="#1f7a42"/>` +
    [[-.45, -.35], [.1, -.55], [-.1, 0], [-.5, .25], [.25, .1], [0, .5]].map(([a, b]) => `<path d="M${a * rx - 3} ${b * ry - 3}l3 4 3-4" stroke="#eafbe0" stroke-width="1.6" fill="none"/>`).join('') + '</g>';

  const art = {
    parametrico: ['#0077a8',
      rango(11).map(i => `<path d="M-10 ${40 + i * 15}C50 ${-20 + i * 24} 120 ${190 - i * 4} 210 ${30 + i * 14}" fill="none" stroke="${i % 2 ? '#fff' : '#ffd23f'}" stroke-width="${2 + i * .45}"/>`).join('') +
      `<path d="M28 176L70 60 134 158 176 44" fill="none" stroke="${K}" stroke-width="2" stroke-dasharray="5 5"/>` +
      [[28, 176], [70, 60], [134, 158], [176, 44]].map(([x, y]) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="#ff4d8d" stroke="${K}" stroke-width="2.5"/>`).join('')],
    robotica: ['#ffb61e',
      `<path d="M0 176h200v34H0z" fill="#e08a00"/><path d="M100 34V18" stroke="${K}" stroke-width="5"/><circle cx="100" cy="15" r="8" fill="#e4007c"/>
      <rect x="58" y="34" width="84" height="58" rx="14" fill="#eaf4f8"/><path d="M118 34h10a14 14 0 0 1 14 14v30a14 14 0 0 1-14 14h-10z" fill="#b9ccd6"/>
      <circle cx="82" cy="62" r="11" fill="${K}"/><circle cx="118" cy="62" r="11" fill="${K}"/><circle cx="79" cy="58" r="4" fill="#fff"/><circle cx="115" cy="58" r="4" fill="#fff"/><path d="M84 80h32" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
      <rect x="66" y="98" width="68" height="62" rx="8" fill="#0092b8"/><path d="M114 98h12a8 8 0 0 1 8 8v46a8 8 0 0 1-8 8h-12z" fill="#006d8f"/><rect x="78" y="110" width="30" height="20" rx="3" fill="#ffe9a8"/><path d="M82 124l6-8 6 6 8-8" stroke="#e4007c" stroke-width="3" fill="none"/>
      <path d="M66 108q-24 6-26 34M134 108q24 4 26 26" stroke="#b9ccd6" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M80 160v20M120 160v20" stroke="${K}" stroke-width="12"/>
      <path d="M142 138h36v24h-36z" fill="#fff"/><path d="M136 140l24-20 24 20z" fill="#e4007c"/><path d="M154 148h12v14h-12z" fill="${K}"/>`],
    ia: ['#12a08f',
      `<path d="M0 168h200v42H0z" fill="#0b7568"/><path d="M84 138h32l8 34H76z" fill="#d7e3e6"/><path d="M60 170h80v10H60z" fill="#fff"/>
      <rect x="24" y="34" width="152" height="108" rx="12" fill="#fff"/><path d="M160 34h4a12 12 0 0 1 12 12v84a12 12 0 0 1-12 12h-4z" fill="#c9d8dc"/><rect x="36" y="46" width="120" height="84" rx="5" fill="${K}"/>
      <path d="M62 82q10-14 20 0M112 74v14" stroke="#ffd23f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M76 104q20 18 42 0" stroke="#ffd23f" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      [[152, 96, '#e4007c'], [18, 118, '#ffb61e'], [160, 20, '#fff']].map(([x, y, c]) => `<path transform="translate(${x} ${y})" d="M0 0l0 30 8-7 6 13 7-3-6-13 10-1z" fill="${c}" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')],
    comic: ['#ffd23f',
      rango(56).map(i => `<circle cx="${(i % 8) * 27 + (i / 8 & 1 ? 13 : 0)}" cy="${(i / 8 | 0) * 32 + 8}" r="6" fill="#ffb000"/>`).join('') +
      `<path d="M20 122h160v72H20z" fill="#fff" stroke="${K}" stroke-width="5"/><path d="M22 192l44-48 26 24 34-40 52 64z" fill="#0092b8"/><circle cx="50" cy="142" r="9" fill="#e4007c"/>
      <path d="M100 14c48 0 80 18 80 46s-32 44-72 45l-34 26 6-29C42 96 20 82 20 60c0-28 32-46 80-46z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M68 38l5 34M98 34v38M130 36l-5 36" stroke="#e4007c" stroke-width="11" stroke-linecap="round"/><circle cx="75" cy="87" r="6" fill="#e4007c"/><circle cx="98" cy="88" r="6" fill="#e4007c"/><circle cx="123" cy="87" r="6" fill="#e4007c"/>
      <g transform="translate(148 196) rotate(-48)"><path d="M0-8h58V8H0z" fill="#ff7a3d"/><path d="M0 2h58v6H0z" fill="#d4541c"/><path d="M0-8L-20 0 0 8z" fill="#ffe3c2"/><path d="M-13-3L-20 0l7 3z" fill="${K}"/></g>`],
    caligrafia: ['#8fdcf0',
      `<path d="M14 186c30-40 52 10 78-14s-34-40-24-6 74 40 118-12" fill="none" stroke="${K}" stroke-width="10" stroke-linecap="round"/>
      <g transform="translate(66 158) rotate(32)"><path d="M0 0C-14-22-26-44-24-70h48C26-44 14-22 0 0z" fill="#ffc531"/><path d="M0 0C14-22 26-44 24-70H6z" fill="#d99200"/><path d="M0-4v-38" stroke="${K}" stroke-width="3"/><circle cy="-46" r="6" fill="${K}"/><path d="M-24-70h48l6-70h-60z" fill="#e4007c"/><path d="M8-70h16l6-70H10z" fill="#a8005a"/><path d="M-25-80h50" stroke="#ffd23f" stroke-width="6"/></g><circle cx="160" cy="188" r="6" fill="${K}"/><circle cx="178" cy="176" r="4" fill="${K}"/>`],
    skate: ['#ff6f4e',
      `<path d="M0 210v-34h46v-26h46v-26h46V98h62v112z" fill="#ffe3d6"/><path d="M0 176h46v7H0zM46 150h46v7H46zM92 124h46v7H92zM138 98h62v7h-62z" fill="#d9a48f"/>
      <g transform="translate(96 82) rotate(-28)"><path d="M-84-10q8 14 26 14H58q18 0 26-14" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M-80-12q8 11 22 11H58q14 0 22-11" fill="none" stroke="#12a08f" stroke-width="6" stroke-linecap="round"/><path d="M-46 10h20M26 10h20" stroke="#8a8f99" stroke-width="8"/><circle cx="-36" cy="22" r="13" fill="#ffd23f" stroke="${K}" stroke-width="4"/><circle cx="36" cy="22" r="13" fill="#ffd23f" stroke="${K}" stroke-width="4"/><circle cx="-36" cy="22" r="3" fill="${K}"/><circle cx="36" cy="22" r="3" fill="${K}"/></g>
      <path d="M14 96l22 10M22 74l20 8M10 120l16 6" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`],
    correr: ['#ff9ec4',
      `<path d="M0 168h200v42H0z" fill="#c9443f"/><path d="M0 182h200M0 198h200" stroke="#fff" stroke-width="3"/>
      <path d="M42 96C22 92 8 74 6 52c16 4 24 8 30 16-2-14 2-26 10-36 8 14 14 28 14 44z" fill="#fff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M20 62l20 20M44 44l4 30" stroke="${K}" stroke-width="2.5"/>
      <path d="M34 146L36 88c10 8 26 8 38-6l12-14c8 4 14 10 18 18 14 24 34 28 58 34 18 4 24 14 22 28z" fill="#0092b8"/><path d="M34 146l1-22c40 12 100 14 148 14 2 4 2 6 1 10z" fill="#006d8f"/>
      <path d="M92 108l14-10M102 116l14-10M114 122l12-10" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M52 104l18 34M70 98l22 40" stroke="#ffd23f" stroke-width="8"/>
      <path d="M30 144h156q6 0 5 8-2 16-18 16H42q-13 0-13-14z" fill="#fff"/><path d="M29 158q2 10 13 10h131q13 0 17-10z" fill="#d9dfe6"/>`],
    espacio: ['#2a2f7d',
      [[24, 30], [62, 58], [96, 22], [40, 92], [120, 70], [182, 104], [16, 128], [84, 100]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 + 1.5}" fill="#fff"/>`).join('') +
      `<circle cx="152" cy="50" r="27" fill="#4cc4ee"/><path d="M132 40q12-14 26-10-2 12-12 14-2 12-12 8zM150 62q14-8 24 0-6 12-18 14z" fill="#35a867"/><path d="M160 24a27 27 0 0 1-12 53 27 27 0 0 0 12-53" fill="#1b1e55" opacity=".45"/>
      <path d="M-10 210v-40q110-46 220 0v40z" fill="#f3eef8"/><path d="M110 148q60 2 100 22v40h-90z" fill="#cfc4de"/><ellipse cx="36" cy="184" rx="16" ry="5" fill="#cfc4de"/><ellipse cx="166" cy="190" rx="20" ry="6" fill="#a99bc0"/>
      <path d="M52 164a46 46 0 0 1 92 0z" fill="#fff"/><path d="M104 119a46 46 0 0 1 40 45h-26c0-20-4-34-14-45z" fill="#d5cbe4"/><path d="M84 164v-20a12 12 0 0 1 24 0v20z" fill="#ffc531"/><circle cx="68" cy="146" r="7" fill="#ffc531"/><path d="M98 118V98" stroke="#fff" stroke-width="3"/><path d="M98 98l18 6-18 6z" fill="#e4007c"/>`],
    materiales: ['#a7dcf2',
      `<circle cx="164" cy="38" r="22" fill="#ffc531"/><path d="M0 176q100-22 200 0v34H0z" fill="#7dbb4a"/>` +
      ladrillo(16, 168) + ladrillo(94, 164, ['#f0b04a', '#cf8a26', '#a86a14']) + ladrillo(56, 134, ['#f2879f', '#d65a78', '#b03d5c']) +
      `<path d="M100 116C98 90 104 70 96 46" stroke="#1f7a42" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M99 84C76 84 62 72 58 52c24-2 38 10 41 32z" fill="#2f9e58"/><path d="M99 70c20 0 34-10 38-30-22-2-36 8-38 30z" fill="#1f7a42"/><path d="M96 48C82 40 78 28 84 14c14 6 18 20 12 34z" fill="#46b86e"/>`],
    trenes: ['#7fd3c4',
      `<path d="M0 60l30-20 26 20 34-34 40 34 30-16 40 22v110H0z" fill="#56b5a5"/><path d="M0 160h200v50H0z" fill="#7a5a4a"/><path d="M78 160L34 210M122 160l44 50" stroke="#f1e6df" stroke-width="7"/><path d="M66 176h68M54 192h92" stroke="#4d352a" stroke-width="7"/>
      <path d="M52 48q0-22 24-22h48q24 0 24 22v104q0 16-16 16H68q-16 0-16-16z" fill="#e4007c"/><path d="M126 26q22 2 22 22v104q0 16-16 16h-8z" fill="#a8005a"/><rect x="64" y="52" width="72" height="44" rx="7" fill="${K}"/><path d="M70 58h26l-18 32h-8z" fill="#5d4356"/><rect x="78" y="34" width="44" height="11" rx="3" fill="#ffd23f"/>
      <circle cx="70" cy="126" r="10" fill="#fff6c9"/><circle cx="130" cy="126" r="10" fill="#fff6c9"/><path d="M52 108h96" stroke="#fff" stroke-width="6"/><path d="M84 144h32" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M60 168h80l-8 14H68z" fill="${K}"/>`],
    mexico: ['#57c1e8',
      `<circle cx="38" cy="42" r="20" fill="#ffd23f"/><path d="M0 182l40-12 60 8 56-10 44 10v32H0z" fill="#e0793a"/><path d="M0 196l70-6 60 8 70-6v18H0z" fill="#b9551e"/>` +
      penca(100, 142, 30, 42, 0) + penca(62, 96, 21, 32, -32) + penca(140, 92, 23, 34, 30) + penca(98, 74, 20, 30, -4) + penca(168, 52, 14, 22, 24) +
      [[40, 66, -30], [54, 62, -14], [92, 40, -8], [106, 41, 10], [150, 58, 28], [180, 30, 26], [80, 104, -40]].map(([x, y, g]) => `<g transform="translate(${x} ${y}) rotate(${g})"><ellipse rx="7" ry="10" fill="#e4007c"/><path d="M2-10a7 10 0 0 1 0 20 12 14 0 0 0 0-20" fill="#a8005a"/><path d="M-4-10l4-5 4 5z" fill="#ffd23f"/></g>`).join('')],
    absurdo: ['#8c2f86',
      `<path d="M0 180h200v30H0z" fill="#5d1b59"/><path d="M36 14h128v168H36z" fill="#ffd23f"/><path d="M48 26h104v156H48z" fill="#12a08f"/><path d="M130 26h22v156h-22z" fill="#0b7568"/>
      <path d="M60 38h34v36H60zM106 38h34v36h-34z" fill="#0b7568"/><path d="M60 38h34v5H60zM106 38h34v5h-34z" fill="#075a50"/>
      <path d="M100 86a30 30 0 0 1 17 55l9 31H74l9-31a30 30 0 0 1 17-55z" fill="${K}"/><path d="M76 118q24-24 48 0-24 24-48 0z" fill="#fff"/><circle cx="102" cy="118" r="10" fill="#e4007c"/><circle cx="102" cy="118" r="4.500" fill="${K}"/><circle cx="98" cy="114" r="3" fill="#fff"/><circle cx="142" cy="128" r="6" fill="#ffd23f"/>
      <path d="M48 182l-14 20h132l-14-20z" fill="#e4007c"/><path d="M42 192h116" stroke="#ffb3d6" stroke-width="3"/>`]
  };
  return Object.fromEntries(Object.entries(art).map(([id, [fondo, s]]) =>
    [id, `<svg viewBox="0 0 200 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="210" fill="${fondo}"/>${s}</svg>`]));
})();
