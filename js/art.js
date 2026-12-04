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
    if (o.seated) return sprite('lin-front', x, y + 160, 250);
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
  A.hoersaal = function (g) {
    const f = (n) => g.flag(n);
    let s = '';
    // Wand + Boden
    s += `<rect x="0" y="0" width="960" height="360" fill="#e9e1cf"/>`;
    s += `<rect x="0" y="360" width="960" height="180" fill="#b79b74"/>`;
    // Fenster: früher Morgen im Dezember (noch dunkel)
    // Am Ende (Rückkehr) dämmert es draußen
    const fenster = f('zurueck') ? '#e8b37a' : '#1c2747';
    s += `<rect x="40" y="60" width="160" height="200" fill="${fenster}" stroke="#555" stroke-width="6"/>
          <line x1="120" y1="60" x2="120" y2="260" stroke="#555" stroke-width="4"/>
          <line x1="40" y1="160" x2="200" y2="160" stroke="#555" stroke-width="4"/>
          <circle cx="80" cy="100" r="2" fill="#fff"/><circle cx="170" cy="85" r="1.5" fill="#fff"/>
          <circle cx="150" cy="130" r="1.5" fill="#fff"/>
          <path d="M40 250 q40 -18 80 -6 t80 -4 v20 h-160z" fill="#0d1428"/>`;
    // Tafel mit Higgs-Potential (metastabil)
    s += `<rect x="260" y="40" width="500" height="200" fill="#2f4a3a" stroke="#6b4f2d" stroke-width="8"/>
          <g stroke="#f4f4ee" stroke-width="2.5" fill="none" stroke-linecap="round">
            <line x1="300" y1="200" x2="560" y2="200"/>
            <line x1="310" y1="210" x2="310" y2="60"/>
            <path d="M310 195 q40 -5 70 -30 q25 -20 45 0 q30 28 50 45 q20 18 60 25"/>
          </g>
          <g fill="#f4f4ee" font-family="Comic Sans MS, Segoe Print, cursive">
            <text x="318" y="75" font-size="18">V(φ)</text>
            <text x="540" y="222" font-size="18">φ</text>
            <text x="306" y="182" font-size="14">${GAME.tr('us')}</text>
            <text x="575" y="80" font-size="20">λ(φ) &lt; 0 ?!</text>
            <text x="575" y="115" font-size="18">${GAME.tr('metastable')}</text>
            <text x="575" y="155" font-size="20">P ~ 10^(−330)</text>
            <text x="575" y="190" font-size="15">${GAME.tr('→ (almost) never happens')}</text>
          </g>
          <circle cx="322" cy="192" r="5" fill="#f2a541"/>`;
    // Uhr
    s += `<circle cx="850" cy="80" r="34" fill="#fff" stroke="#333" stroke-width="4"/>
          <line x1="850" y1="80" x2="858" y2="60" stroke="#333" stroke-width="4" stroke-linecap="round"/>
          <line x1="850" y1="80" x2="850" y2="54" stroke="#333" stroke-width="2.5" stroke-linecap="round"
                transform="rotate(102 850 80)"/>
          <text x="822" y="138" font-size="14" fill="#555" font-family="sans-serif">KP 304</text>`;
    // Dozent (Strichmännchen) an der Tafel
    s += stick(470, 250, { arms: 'point', color: '#222' });
    // Pult mit Thermometer
    s += `<rect x="580" y="285" width="170" height="80" fill="#8a6a45" stroke="#5a4229" stroke-width="4"/>
          <rect x="570" y="275" width="190" height="14" fill="#6e5236"/>`;
    if (!f('thermometerGenommen')) {
      s += `<g transform="translate(690 238) rotate(70)">
              <rect x="0" y="0" width="10" height="44" rx="5" fill="#eee" stroke="#333" stroke-width="2"/>
              <circle cx="5" cy="46" r="8" fill="#6fc3df" stroke="#333" stroke-width="2"/></g>`;
    }
    // Lin (sitzend, hinter der Sitzreihe)
    s += lin(330, 380, { seated: true });
    // Sitzreihen
    s += `<rect x="0" y="420" width="960" height="26" fill="#6e5236"/>
          <rect x="0" y="446" width="960" height="94" fill="#8a6a45"/>`;
    // Sitznachbar Ben – ebenfalls übermüdet
    s += stick(150, 392, { seated: true, tired: true, arms: 'desk', color: '#333' });
    // Kaffeebecher: erst bei Ben, später bei Lin
    const cup = (x) => `<path d="M${x} 400h22l-2 22h-18z" fill="#f3efe6" stroke="#333" stroke-width="2"/>
            <path d="M${x + 22} 405q7 0 6 6t-7 5" fill="none" stroke="#333" stroke-width="2"/>`;
    s += cup(196);
    s += f('kaffee') ? cup(372) : cup(222);
    // Handy vor Lin (leuchtet)
    s += `<rect x="262" y="408" width="18" height="12" rx="2" fill="#2b3550" stroke="#111" stroke-width="2"/>
          <rect x="265" y="410" width="12" height="8" fill="#9fd3ff" opacity=".85"/>`;
    // Tunnelblase
    if (f('blase') && !f('gesprungen')) {
      s += `<defs><radialGradient id="bub"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#c9f4ff"/>
              <stop offset=".8" stop-color="#5b3fb0" stop-opacity=".85"/><stop offset="1" stop-color="#1a0f3a" stop-opacity=".2"/></radialGradient></defs>
            <circle cx="430" cy="380" r="26" fill="url(#bub)">
              <animate attributeName="r" values="22;30;22" dur="1.6s" repeatCount="indefinite"/></circle>`;
    }
    return svg(s, '#e9e1cf');
  };

  // ---------- Szene: Inflation ----------
  A.inflation = function (g) {
    const heiss = g.flag('reheating');
    let s = '';
    if (heiss) {
      // Nach dem Reheating: heißes Plasma
      s += `<defs><radialGradient id="plasma" cx="50%" cy="50%" r="75%">
              <stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f29a3a"/>
              <stop offset="1" stop-color="#7a1f1f"/></radialGradient></defs>
            <rect width="960" height="540" fill="url(#plasma)"/>`;
      // viele kleine Teilchen
      let seed = 7;
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < 160; i++) {
        s += `<circle cx="${rnd() * 960}" cy="${rnd() * 540}" r="${1.5 + rnd() * 2.5}" fill="#fff" opacity="${0.4 + rnd() * 0.5}"/>`;
      }
    } else {
      // expandierendes Gitter
      s += `<g stroke="#3b2f7a" stroke-width="1.5">`;
      for (let i = -12; i <= 12; i++) {
        s += `<line x1="480" y1="270" x2="${480 + i * 120}" y2="560"/>`;
        s += `<line x1="480" y1="270" x2="${480 + i * 120}" y2="-20"/>`;
      }
      for (let k = 1; k <= 7; k++) {
        const d = Math.pow(1.7, k) * 6;
        s += `<rect x="${480 - d * 1.8}" y="${270 - d}" width="${d * 3.6}" height="${d * 2}" fill="none"/>`;
      }
      s += `</g>`;
      // zwei weit entfernte, gleich warme Regionen
      const region = (x, y, label) => `
        <circle cx="${x}" cy="${y}" r="34" fill="#f2a541" opacity=".25"/>
        <circle cx="${x}" cy="${y}" r="20" fill="#f2a541" opacity=".7"/>
        <text x="${x}" y="${y + 56}" fill="#c9c1e8" font-size="14" text-anchor="middle" font-family="sans-serif">${label}</text>`;
      s += region(90, 90, GAME.tr('Region A')) + region(860, 470, GAME.tr('Region B'));
    }
    // Potential mit Plateau und Kugel (Inflaton)
    const line = heiss ? '#3a1010' : '#f4f4ee';
    s += `<path d="M560 150 h220 q60 0 90 120 q20 70 60 70" stroke="${line}" stroke-width="4" fill="none"/>`;
    if (heiss) {
      s += `<circle cx="918" cy="322" r="14" fill="#f2a541" stroke="#3a1010" stroke-width="3" opacity=".5"/>`;
    } else {
      s += `<circle cx="620" cy="132" r="18" fill="#f2a541" stroke="#fff" stroke-width="3"/>
            <circle cx="614" cy="128" r="2" fill="#222"/><circle cx="626" cy="128" r="2" fill="#222"/>
            <text x="590" y="190" fill="#c9c1e8" font-size="16" font-family="sans-serif">${GAME.tr('V(φ) – a very flat plateau')}</text>`;
    }
    // Lin
    s += lin(220, 300);
    return svg(s, '#0b0818');
  };

  // ---------- Szene: Baryogenese ----------
  A.baryogenese = function (g) {
    const f = (n) => g.flag(n);
    let s = `<defs><radialGradient id="plasma2" cx="50%" cy="55%" r="80%">
               <stop offset="0" stop-color="#b8542a"/><stop offset=".6" stop-color="#6e2420"/>
               <stop offset="1" stop-color="#2a0c10"/></radialGradient></defs>
             <rect width="960" height="540" fill="url(#plasma2)"/>`;
    let seed = 11;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 90; i++) {
      s += `<circle cx="${rnd() * 960}" cy="${rnd() * 540}" r="${1 + rnd() * 2}" fill="#ffd9b0" opacity="${0.25 + rnd() * 0.4}"/>`;
    }
    // Sphaleron: periodisches Potential mit Hügeln, Figur auf einem Kamm
    s += `<path d="M30 220 q30 -80 60 0 q30 -80 60 0 q30 -80 60 0 q30 -80 60 0" stroke="#f3efe6" stroke-width="3" fill="none"/>
          <text x="40" y="250" fill="#f3efe6" font-size="13" font-family="sans-serif" opacity=".8">${GAME.tr('vacua of the weak force')}</text>
          <circle cx="150" cy="172" r="15" fill="#8fd18a" stroke="#fff" stroke-width="2"/>
          <circle cx="145" cy="168" r="2" fill="#222"/><circle cx="155" cy="168" r="2" fill="#222"/>
          <text x="133" y="140" fill="#cfeecb" font-size="13" font-family="sans-serif">B+L</text>`;
    // Waage (Materie / Antimaterie)
    const tilt = f('asymmetrie') ? -3 : 0; // übertrieben – echt wären 10^-9
    s += `<line x1="500" y1="200" x2="500" y2="430" stroke="#e8d9b8" stroke-width="6"/>
          <path d="M455 440 h90 l-15 -14 h-60z" fill="#e8d9b8"/>
          <g transform="rotate(${tilt} 500 210)">
            <line x1="370" y1="210" x2="630" y2="210" stroke="#e8d9b8" stroke-width="6" stroke-linecap="round"/>
            <g transform="translate(370 210) rotate(${-tilt})">
              <line x1="0" y1="0" x2="-30" y2="90" stroke="#e8d9b8" stroke-width="2"/><line x1="0" y1="0" x2="30" y2="90" stroke="#e8d9b8" stroke-width="2"/>
              <path d="M-45 90 h90 q-10 26 -45 26 q-35 0 -45 -26z" fill="#e8d9b8"/>
              <circle cx="-14" cy="82" r="8" fill="#f2a541"/><circle cx="2" cy="80" r="8" fill="#f2a541"/><circle cx="17" cy="83" r="8" fill="#f2a541"/>
              <text x="0" y="140" fill="#f3efe6" font-size="14" text-anchor="middle" font-family="sans-serif">${GAME.tr('matter')}</text>
            </g>
            <g transform="translate(630 210) rotate(${-tilt})">
              <line x1="0" y1="0" x2="-30" y2="90" stroke="#e8d9b8" stroke-width="2"/><line x1="0" y1="0" x2="30" y2="90" stroke="#e8d9b8" stroke-width="2"/>
              <path d="M-45 90 h90 q-10 26 -45 26 q-35 0 -45 -26z" fill="#e8d9b8"/>
              <circle cx="-14" cy="82" r="8" fill="#6fc3df"/><circle cx="2" cy="80" r="8" fill="#6fc3df"/><circle cx="17" cy="83" r="8" fill="#6fc3df"/>
              <text x="0" y="140" fill="#f3efe6" font-size="14" text-anchor="middle" font-family="sans-serif">${GAME.tr('antimatter')}</text>
            </g>
          </g>`;
    // CP-Spiegel
    s += `<rect x="770" y="90" width="140" height="230" rx="8" fill="#3c4a63" stroke="#d8c48a" stroke-width="6"/>
          <rect x="782" y="102" width="116" height="206" fill="#9fb6d6" opacity=".55"/>
          <path d="M800 130 l30 -20 M820 170 l40 -26" stroke="#fff" stroke-width="3" opacity=".6"/>
          <circle cx="868" cy="268" r="6" fill="#5a5a5a" opacity=".55"/>
          <text x="840" y="342" fill="#f3efe6" font-size="13" text-anchor="middle" font-family="sans-serif">${GAME.tr('CP mirror')}</text>`;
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
