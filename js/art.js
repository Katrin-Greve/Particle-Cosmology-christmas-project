/*
 * Platzhalter-Grafiken im Strichmännchen-Stil, als SVG direkt im Code.
 * Später können hier einfach eigene Zeichnungen eingesetzt werden:
 * In der Szene statt background: GAME.art.hoersaal(g) z. B. background: 'img/hoersaal.png'
 * angeben – die Hotspot-Koordinaten (960 × 540) bleiben gleich.
 */
(function () {
  'use strict';
  const A = GAME.art;

  const svg = (inner, bg = '#000') =>
    `<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
       <rect width="960" height="540" fill="${bg}"/>${inner}</svg>`;

  // ---------- Strichmännchen ----------
  // x,y = Mitte des Kopfes; s = Skalierung
  function stick(x, y, o = {}) {
    const s = o.s || 1, c = o.color || '#222', w = 3 * s;
    const r = 16 * s;
    let g = `<g stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none">`;
    g += `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.face || '#fff'}"/>`;
    const neck = y + r, hip = y + r + 55 * s;
    g += `<line x1="${x}" y1="${neck}" x2="${x}" y2="${hip}"/>`;
    // Arme
    const arm = o.arms || 'down';
    if (arm === 'down') {
      g += `<line x1="${x}" y1="${neck + 15 * s}" x2="${x - 22 * s}" y2="${neck + 45 * s}"/>`;
      g += `<line x1="${x}" y1="${neck + 15 * s}" x2="${x + 22 * s}" y2="${neck + 45 * s}"/>`;
    } else if (arm === 'point') {
      g += `<line x1="${x}" y1="${neck + 15 * s}" x2="${x - 22 * s}" y2="${neck + 45 * s}"/>`;
      g += `<line x1="${x}" y1="${neck + 15 * s}" x2="${x + 40 * s}" y2="${neck - 5 * s}"/>`;
    } else if (arm === 'desk') {
      g += `<line x1="${x}" y1="${neck + 15 * s}" x2="${x - 26 * s}" y2="${neck + 30 * s}"/>`;
      g += `<line x1="${x}" y1="${neck + 15 * s}" x2="${x + 26 * s}" y2="${neck + 30 * s}"/>`;
    } else if (arm === 'wave') {
      g += `<line x1="${x}" y1="${neck + 15 * s}" x2="${x - 22 * s}" y2="${neck + 45 * s}"/>`;
      g += `<line x1="${x}" y1="${neck + 15 * s}" x2="${x + 30 * s}" y2="${neck - 20 * s}"/>`;
    }
    // Beine (nur wenn stehend)
    if (!o.seated) {
      g += `<line x1="${x}" y1="${hip}" x2="${x - 18 * s}" y2="${hip + 55 * s}"/>`;
      g += `<line x1="${x}" y1="${hip}" x2="${x + 18 * s}" y2="${hip + 55 * s}"/>`;
    }
    // Gesicht
    if (o.sleep) {
      g += `<path d="M${x - 8 * s} ${y} q4 4 8 0 M${x + 2 * s} ${y} q4 4 8 0" stroke-width="${2 * s}"/>`;
    } else {
      g += `<circle cx="${x - 6 * s}" cy="${y - 3 * s}" r="${1.5 * s}" fill="${c}"/>`;
      g += `<circle cx="${x + 6 * s}" cy="${y - 3 * s}" r="${1.5 * s}" fill="${c}"/>`;
      g += o.tired
        ? `<line x1="${x - 5 * s}" y1="${y + 7 * s}" x2="${x + 5 * s}" y2="${y + 7 * s}" stroke-width="${2 * s}"/>`
        : `<path d="M${x - 6 * s} ${y + 5 * s} q6 6 12 0" stroke-width="${2 * s}"/>`;
    }
    g += '</g>';
    if (o.extra) g += o.extra;
    return g;
  }

  // ---------- Figuren aus den Gemini-Sheets (img/chars/*.png, freigestellt) ----------
  // Seitenverhältnis Breite/Höhe je Bild (aus tools/cutout.py)
  const SPRITE = {
    'lin-front': 0.306, 'lin-three-quarter': 0.291,
    'photon-curious': 1.310, 'photon-free': 0.623, 'photon-hesitant': 1.529, 'photon-rushing': 2.675,
    'top-curious': 1.212, 'top-heavy': 2.036, 'top-light': 1.701, 'top-quiet': 1.344,
    'wimp-alone': 1.103, 'wimp-quiet': 1.620, 'wimp-together': 1.961,
    'higgs-restless': 0.963, 'higgs-settled': 1.004, 'z-light': 1.1, 'z-heavy': 1.012,
    'w-plus': 1.299, 'w-minus': 1.297,
    'quark-u-red': 1.531, 'quark-u-green': 1.381, 'quark-u-blue': 1.505,
    'quark-d-red': 1.771, 'quark-d-green': 1.758, 'quark-d-blue': 1.806, 'quark-dbar-antiblue': 1.774,
    'nu-e': 2.253, 'nu-mu': 1.936, 'nu-tau': 2.082, 'nu-e-far': 4.137, 'nu-mu-far': 3.118, 'nu-tau-far': 2.864,
    'proton': 1.025, 'neutron': 0.958, 'deuteron': 1.421, 'helium4': 1.025,
    'electron': 1.214, 'positron': 1.241, 'tau': 1.234, 'bottom': 1.149,
    'ben-front': 0.336, 'ben-three-quarter': 0.315,
    'lecturer-front': 0.29, 'lecturer-pointing': 0.416,
    'sphaleron-balancing': 0.713, 'sphaleron-hopping': 1.356, 'sphaleron-stuck': 1.314, 'sphaleron-farewell': 1.147,
  };
  // Bild mit Mittelpunkt unten bei (cx, bottom) und Höhe h.
  // o.flip spiegelt, o.opacity, o.cy: statt Unterkante den Mittelpunkt (cx, cy) verwenden, o.inner: SVG-Animation
  function sprite(name, cx, bottom, h, o = {}) {
    const w = h * (SPRITE[name] || 1);
    const y = o.cy !== undefined ? o.cy - h / 2 : bottom - h;
    const tf = o.flip ? ` transform="translate(${2 * cx} 0) scale(-1 1)"` : '';
    return `<image href="img/chars/${name}.png" x="${cx - w / 2}" y="${y}" width="${w}" height="${h}"
              preserveAspectRatio="none"${o.opacity !== undefined ? ` opacity="${o.opacity}"` : ''}${tf}>${o.inner || ''}</image>`;
  }

  // Lin (Character Sheet vom 04.12.). x,y = frühere Kopfmitte des Strichmännchens.
  // Stehend: Dreiviertelansicht, Füße bei y + 130; o.flip lässt sie nach links schauen.
  // Sitzend (Hörsaal): Frontansicht, die Sitzreihen davor verdecken den Unterkörper.
  function lin(x, y, o = {}) {
    if (o.seated) return sprite('lin-front', x, y + 232, 250);
    return sprite('lin-three-quarter', x, y + 132, 222, { flip: o.flip });
  }

  // ---------- Gegenstände ----------
  A.icons = {
    kaffee: `<svg viewBox="0 0 40 40"><path d="M9 12h18l-2 22H11z" fill="#f3efe6" stroke="#333" stroke-width="2"/>
      <path d="M27 17q7 0 6 7t-8 5" fill="none" stroke="#333" stroke-width="2"/>
      <path d="M14 8q2-3 0-6M19 8q2-3 0-6" stroke="#bbb" stroke-width="2" fill="none"/>
      <rect x="10" y="20" width="16" height="5" fill="#7a4a2a"/></svg>`,
    becher: `<svg viewBox="0 0 40 40"><path d="M9 12h18l-2 22H11z" fill="#f3efe6" stroke="#333" stroke-width="2"/>
      <path d="M27 17q7 0 6 7t-8 5" fill="none" stroke="#333" stroke-width="2"/></svg>`,
    thermometer: `<svg viewBox="0 0 40 40"><rect x="16" y="3" width="8" height="26" rx="4" fill="#eee" stroke="#333" stroke-width="2"/>
      <circle cx="20" cy="31" r="6" fill="#6fc3df" stroke="#333" stroke-width="2"/>
      <rect x="18.5" y="14" width="3" height="16" fill="#6fc3df"/>
      <path d="M24 9h4M24 14h3M24 19h4" stroke="#333" stroke-width="1.5"/></svg>`,
  };

  // ---------- Szene: Hörsaal KP 304 ----------
  // Gemalter Hintergrund (img/bg/hoersaal.jpg, Gemini 04.12.): Fenster links, leere Tafel
  // (x 278–815, y 95–299), Pult (x 537–884, y 330–448), Uhr (Mitte 892,118), Bankreihe vorn ab y ≈ 450.
  // Tafelanschrieb, Uhrzeiger und Thermometer kommen aus dem Code (übersetzbar bzw. anklickbar).
  A.hoersaal = function (g) {
    const f = (n) => g.flag(n);
    const BG = `<image href="img/bg/hoersaal.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="xMidYMid slice"`;
    let s = BG + '/>';
    // Am Ende (Rückkehr) dämmert es draußen
    if (f('zurueck')) {
      s += `<rect x="12" y="0" width="164" height="338" fill="#f0b47a" opacity=".55" style="mix-blend-mode:screen"/>`;
    }
    // Tafelanschrieb: Higgs-Potential (metastabil) – ursprünglich für eine Tafel bei (260,40) 500×200 gezeichnet
    s += `<g transform="matrix(1.074 0 0 1.02 -1.2 54.2)">
          <g stroke="#f4f4ee" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".9">
            <line x1="300" y1="200" x2="560" y2="200"/>
            <line x1="310" y1="210" x2="310" y2="60"/>
            <path d="M310 195 q40 -5 70 -30 q25 -20 45 0 q30 28 50 45 q20 18 60 25"/>
          </g>
          <g fill="#f4f4ee" font-family="Comic Sans MS, Segoe Print, cursive" opacity=".92">
            <text x="318" y="75" font-size="18">V(φ)</text>
            <text x="540" y="222" font-size="18">φ</text>
            <text x="306" y="182" font-size="14">${GAME.tr('us')}</text>
            <text x="575" y="80" font-size="20">λ(φ) &lt; 0 ?!</text>
            <text x="575" y="115" font-size="18">${GAME.tr('metastable')}</text>
            <text x="575" y="155" font-size="20">P ~ 10^(−330)</text>
            <text x="575" y="190" font-size="15">${GAME.tr('→ (almost) never happens')}</text>
          </g>
          <circle cx="322" cy="192" r="5" fill="#f2a541"/></g>`;
    // Uhrzeiger (8:17) auf der gemalten Uhr
    s += `<g stroke="#4a3a2a" stroke-linecap="round">
            <line x1="892" y1="118" x2="881" y2="102" stroke-width="4"/>
            <line x1="892" y1="118" x2="892" y2="86" stroke-width="2.5" transform="rotate(102 892 118)"/>
            <circle cx="892" cy="118" r="3" fill="#4a3a2a" stroke="none"/></g>
          <text x="892" y="182" font-size="13" fill="#6a5640" text-anchor="middle" font-family="sans-serif">KP 304</text>`;
    // Dozentin an der Tafel, zeigt auf den Anschrieb
    s += sprite('lecturer-pointing', 480, 442, 232);
    // Thermometer auf dem Pult
    if (!f('thermometerGenommen')) {
      s += `<g transform="translate(735 312) rotate(70)">
              <rect x="0" y="0" width="10" height="44" rx="5" fill="#eee" stroke="#333" stroke-width="2"/>
              <circle cx="5" cy="46" r="8" fill="#6fc3df" stroke="#333" stroke-width="2"/></g>`;
    }
    // Ben (sitzt links, schaut zu Lin) und Lin – hinter der Bankreihe
    s += sprite('ben-three-quarter', 150, 626, 262, { flip: true });
    s += lin(330, 380, { seated: true });
    // Bankreihe vorn noch einmal darüberlegen, damit sie die beiden verdeckt
    s += `<defs><clipPath id="bank"><rect x="0" y="449" width="960" height="91"/></clipPath></defs>
          <g clip-path="url(#bank)">${BG}/></g>`;
    // Kaffeebecher: erst bei Ben, später bei Lin; Handy vor Lin (leuchtet)
    const cup = (x) => `<path d="M${x} 455h22l-2 22h-18z" fill="#f3efe6" stroke="#333" stroke-width="2"/>
            <path d="M${x + 22} 460q7 0 6 6t-7 5" fill="none" stroke="#333" stroke-width="2"/>`;
    s += cup(196);
    s += f('kaffee') ? cup(372) : cup(222);
    s += `<rect x="262" y="463" width="18" height="12" rx="2" fill="#2b3550" stroke="#111" stroke-width="2"/>
          <rect x="265" y="465" width="12" height="8" fill="#9fd3ff" opacity=".85"/>`;
    // Tunnelblase
    if (f('blase') && !f('gesprungen')) {
      s += `<defs><radialGradient id="bub"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#c9f4ff"/>
              <stop offset=".8" stop-color="#5b3fb0" stop-opacity=".85"/><stop offset="1" stop-color="#1a0f3a" stop-opacity=".2"/></radialGradient></defs>
            <circle cx="405" cy="415" r="26" fill="url(#bub)">
              <animate attributeName="r" values="22;30;22" dur="1.6s" repeatCount="indefinite"/></circle>`;
    }
    return svg(s, '#e9e1cf');
  };

  // ---------- Szene: Inflation ----------
  A.inflation = function (g) {
    const heiss = g.flag('reheating');
    const INK = '#4a2a1e';
    // Gemalter Hintergrund (Gemini 04.12.): heller, sich nach außen dehnender Raum
    let s = `<image href="img/bg/inflation.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="xMidYMid slice"/>`;
    if (heiss) {
      // Nach dem Reheating: heißes Plasma als warmer Schleier über dem Bild
      s += `<defs><radialGradient id="plasma" cx="50%" cy="55%" r="80%">
              <stop offset="0" stop-color="#fff3c4" stop-opacity=".35"/><stop offset=".5" stop-color="#f29a3a" stop-opacity=".55"/>
              <stop offset="1" stop-color="#b8442a" stop-opacity=".75"/></radialGradient></defs>
            <rect width="960" height="540" fill="url(#plasma)"/>`;
      // viele kleine Teilchen
      let seed = 7;
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < 160; i++) {
        s += `<circle cx="${rnd() * 960}" cy="${rnd() * 540}" r="${1.5 + rnd() * 2.5}" fill="#fff" opacity="${0.4 + rnd() * 0.5}"/>`;
      }
    } else {
      // zwei weit entfernte, gleich warme Regionen
      const region = (x, y, label) => `
        <circle cx="${x}" cy="${y}" r="34" fill="#f2a541" opacity=".25"/>
        <circle cx="${x}" cy="${y}" r="20" fill="#f2a541" opacity=".8" stroke="${INK}" stroke-width="1.5"/>
        <text x="${x}" y="${y + 56}" fill="${INK}" font-size="14" text-anchor="middle" font-family="sans-serif">${label}</text>`;
      s += region(90, 90, GAME.tr('Region A')) + region(860, 470, GAME.tr('Region B'));
    }
    // Potential mit Plateau und Kugel (Inflaton)
    const line = heiss ? '#3a1010' : '#6a4422';
    s += `<path d="M560 150 h220 q60 0 90 120 q20 70 60 70" stroke="${line}" stroke-width="4" fill="none"/>`;
    if (heiss) {
      s += `<circle cx="918" cy="322" r="14" fill="#f2a541" stroke="#3a1010" stroke-width="3" opacity=".5"/>`;
    } else {
      s += `<circle cx="620" cy="132" r="18" fill="#f2a541" stroke="#6a4422" stroke-width="3"/>
            <circle cx="614" cy="128" r="2" fill="#222"/><circle cx="626" cy="128" r="2" fill="#222"/>
            <text x="590" y="190" fill="#4a2a1e" font-size="16" font-family="sans-serif">${GAME.tr('V(φ) – a very flat plateau')}</text>`;
    }
    // Lin
    s += lin(220, 300);
    return svg(s, '#0b0818');
  };

  // ---------- Szene: Baryogenese ----------
  A.baryogenese = function (g) {
    const f = (n) => g.flag(n);
    const INK = '#4a2a1e';
    // Gemalter Hintergrund (Gemini 04.12.): warme, dunstige Plasma-Landschaft
    let s = `<image href="img/bg/baryogenese.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="xMidYMid slice"/>`;
    let seed = 11;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    // Sphaleron: periodisches Potential (dieselben Hügel wie im EW-Crossover), Figur balanciert auf einem Kamm
    s += `<image href="img/props/sphaleron-hills.png" x="20" y="160" width="250" height="62" preserveAspectRatio="none"/>
          <text x="40" y="246" fill="${INK}" font-size="13" font-family="sans-serif" opacity=".85">${GAME.tr('vacua of the weak force')}</text>`;
    s += sprite('sphaleron-balancing', 20 + 0.4983 * 250, 163, 40);
    s += `<text x="133" y="112" fill="${INK}" font-size="13" font-family="sans-serif">B+L</text>`;
    // Waage (Materie / Antimaterie)
    const tilt = f('asymmetrie') ? -3 : 0; // übertrieben – echt wären 10^-9
    s += `<line x1="500" y1="200" x2="500" y2="430" stroke="#8a5a30" stroke-width="6"/>
          <path d="M455 440 h90 l-15 -14 h-60z" fill="#8a5a30"/>
          <g transform="rotate(${tilt} 500 210)">
            <line x1="370" y1="210" x2="630" y2="210" stroke="#8a5a30" stroke-width="6" stroke-linecap="round"/>
            <g transform="translate(370 210) rotate(${-tilt})">
              <line x1="0" y1="0" x2="-30" y2="90" stroke="#8a5a30" stroke-width="2"/><line x1="0" y1="0" x2="30" y2="90" stroke="#8a5a30" stroke-width="2"/>
              <path d="M-45 90 h90 q-10 26 -45 26 q-35 0 -45 -26z" fill="#8a5a30"/>
              <circle cx="-14" cy="82" r="8" fill="#f2a541"/><circle cx="2" cy="80" r="8" fill="#f2a541"/><circle cx="17" cy="83" r="8" fill="#f2a541"/>
              <text x="0" y="140" fill="#4a2a1e" font-size="14" text-anchor="middle" font-family="sans-serif">${GAME.tr('matter')}</text>
            </g>
            <g transform="translate(630 210) rotate(${-tilt})">
              <line x1="0" y1="0" x2="-30" y2="90" stroke="#8a5a30" stroke-width="2"/><line x1="0" y1="0" x2="30" y2="90" stroke="#8a5a30" stroke-width="2"/>
              <path d="M-45 90 h90 q-10 26 -45 26 q-35 0 -45 -26z" fill="#8a5a30"/>
              <circle cx="-14" cy="82" r="8" fill="#6fc3df"/><circle cx="2" cy="80" r="8" fill="#6fc3df"/><circle cx="17" cy="83" r="8" fill="#6fc3df"/>
              <text x="0" y="140" fill="#4a2a1e" font-size="14" text-anchor="middle" font-family="sans-serif">${GAME.tr('antimatter')}</text>
            </g>
          </g>`;
    // CP-Spiegel
    s += `<rect x="770" y="90" width="140" height="230" rx="8" fill="#3c4a63" stroke="#d8c48a" stroke-width="6"/>
          <rect x="782" y="102" width="116" height="206" fill="#9fb6d6" opacity=".55"/>
          <path d="M800 130 l30 -20 M820 170 l40 -26" stroke="#fff" stroke-width="3" opacity=".6"/>
          <circle cx="868" cy="268" r="6" fill="#5a5a5a" opacity=".55"/>
          <text x="840" y="342" fill="#4a2a1e" font-size="13" text-anchor="middle" font-family="sans-serif">${GAME.tr('CP mirror')}</text>`;
    // Higgs
    s += `<circle cx="840" cy="440" r="26" fill="#e7c35a" stroke="#fff" stroke-width="3"/>
          <text x="840" y="449" fill="#3a2a00" font-size="24" font-weight="700" text-anchor="middle" font-family="serif">H</text>`;
    // schweres Neutrino N
    if (f('nDa') && !f('nZerfallen')) {
      s += `<circle cx="680" cy="110" r="44" fill="#d9d2ff" opacity=".25"/>
            <circle cx="680" cy="110" r="30" fill="#b9a8ff" stroke="#fff" stroke-width="3">
              <animate attributeName="r" values="29;32;29" dur="2.4s" repeatCount="indefinite"/></circle>
            <text x="680" y="119" fill="#241a55" font-size="24" font-weight="700" text-anchor="middle" font-family="serif">N</text>`;
    }
    if (f('nZerfallen') && !f('umgewandelt')) {
      for (let i = 0; i < 8; i++) {
        s += `<circle cx="${650 + rnd() * 60}" cy="${85 + rnd() * 50}" r="3" fill="#fff" opacity=".8"/>`;
      }
    }
    // Lin
    s += lin(260, 330);
    return svg(s, '#2a0c10');
  };

  A.icons.sakharov = `<svg viewBox="0 0 40 40"><rect x="8" y="4" width="24" height="32" rx="2" fill="#f3efe6" stroke="#333" stroke-width="2"/>
      <text x="11" y="14" font-size="7" fill="#333">1</text><text x="11" y="23" font-size="7" fill="#333">2</text><text x="11" y="32" font-size="7" fill="#333">3</text>
      <path d="M16 12h12M16 21h12M16 30h12" stroke="#777" stroke-width="2"/></svg>`;
  A.icons.leptonen = `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#b9a8ff" opacity=".35"/>
      <circle cx="20" cy="20" r="9" fill="#d9d2ff" stroke="#333" stroke-width="2"/>
      <text x="20" y="25" font-size="12" font-weight="700" text-anchor="middle" fill="#241a55">L</text></svg>`;

  // ---------- Platzhalter für Räume im Bau ----------
  A.baustelle = function (title, sub) {
    let s = `<rect width="960" height="540" fill="#1a0d0d"/>`;
    s += lin(220, 300);
    s += `<g transform="translate(380 220)">
            <rect width="460" height="100" rx="8" fill="#f2a541"/>
            <text x="24" y="44" font-size="24" font-weight="700" fill="#222" font-family="sans-serif">${title}</text>
            <text x="24" y="76" font-size="16" fill="#222" font-family="sans-serif">${sub}</text>
          </g>`;
    return svg(s, '#1a0d0d');
  };
  // Helfer für weitere Grafikdateien (js/art-rooms.js)
  A.svg = svg;
  A.stick = stick;
  A.lin = lin;
  A.sprite = sprite;
})();
