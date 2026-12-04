/*
 * Platzhalter-Grafiken für die Räume 3–9 und das Ende (SVG, 960 × 540).
 * Alle Beschriftungen auf Englisch.
 */
(function () {
  'use strict';
  const A = GAME.art;
  const { svg, lin, sprite } = A;

  // ---------- Helfer ----------
  function rng(seed) {
    return () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  }
  // Plasma-Hintergrund mit radialem Verlauf und Punkten
  function plasma(id, c0, c1, c2, seed, n, dot) {
    const r = rng(seed);
    let s = `<defs><radialGradient id="${id}" cx="50%" cy="55%" r="80%">
               <stop offset="0" stop-color="${c0}"/><stop offset=".6" stop-color="${c1}"/>
               <stop offset="1" stop-color="${c2}"/></radialGradient></defs>
             <rect width="960" height="540" fill="url(#${id})"/>`;
    for (let i = 0; i < n; i++) {
      s += `<circle cx="${r() * 960}" cy="${r() * 540}" r="${1 + r() * 2}" fill="${dot}" opacity="${0.2 + r() * 0.45}"/>`;
    }
    return s;
  }
  // Gemalter Raumhintergrund (img/bg/<name>.jpg, Gemini 04.12.)
  const bgImg = (name) =>
    `<image href="img/bg/${name}.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="xMidYMid slice"/>`;
  A.bgImg = bgImg;
  const INK = '#4a2a1e'; // dunkle Linien/Schrift auf den hellen Bildern

  // Teilchen als Kreis mit Beschriftung; o.face = Gesicht, o.dashed = „masselos“
  function tok(x, y, r, label, fill, o = {}) {
    const ink = o.ink || '#1a1a1a';
    let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${o.stroke || INK}" stroke-width="${o.sw || 2.5}"
              ${o.dashed ? 'stroke-dasharray="5 4" fill-opacity=".35"' : ''} ${o.opacity ? `opacity="${o.opacity}"` : ''}/>`;
    if (o.face) {
      s += `<circle cx="${x - r * 0.3}" cy="${y - r * 0.15}" r="${Math.max(1.5, r * 0.09)}" fill="${ink}"/>
            <circle cx="${x + r * 0.3}" cy="${y - r * 0.15}" r="${Math.max(1.5, r * 0.09)}" fill="${ink}"/>`;
      if (o.face === 'sad') s += `<path d="M${x - r * 0.3} ${y + r * 0.45} q${r * 0.3} ${-r * 0.25} ${r * 0.6} 0" stroke="${ink}" stroke-width="2" fill="none"/>`;
      else s += `<path d="M${x - r * 0.25} ${y + r * 0.32} h${r * 0.5}" stroke="${ink}" stroke-width="2"/>`;
    }
    if (label) {
      const fy = o.face ? y + r + 18 : y + r * 0.35;
      const fs = o.face ? 16 : Math.max(12, r * 0.95);
      const col = o.face ? (o.labelColor || INK) : ink;
      s += `<text x="${x}" y="${fy}" fill="${col}" font-size="${fs}" font-weight="700" text-anchor="middle" font-family="serif">${label}</text>`;
    }
    return s;
  }
  A.tok = tok;
  const label = (x, y, t, col = INK) =>
    `<text x="${x}" y="${y}" fill="${col}" font-size="16" font-weight="700" text-anchor="middle" font-family="serif">${t}</text>`;

  // ---------- Sphaleron-Landschaft (Raum 3) ----------
  // Periodische Hügel = Vakua der schwachen Kraft (alle Täler gleich tief), Kämme = Sattelpunkte.
  // Vor dem Crossover: niedrige Kämme, der Sphaleron hüpft von Tal zu Tal.
  // Nach dem Crossover: Die Barriere wächst mit dem Higgs-Feld (~ v(T)), der Sphaleron sitzt fest
  // und verabschiedet sich (Ausfrieren bei ~130 GeV).
  const HILLS = {
    x: -20, w: 300, bottom: 374, low: 36, high: 82,
    crests: [0.1065, 0.2977, 0.4983, 0.6957, 0.8920], // Anteil der Breite (aus dem Bild gemessen)
    valleys: [0.2011, 0.3985, 0.5944, 0.7912],
    valleyDepth: 0.477, // Tal liegt 47,7 % der Höhe unter dem Kamm
  };
  let hillsGrown = false;     // Wachsen nur einmal pro Sitzung abspielen
  let farewellShown = false;  // Abschied nur einmal pro Sitzung abspielen
  function sphaleronHills(g) {
    const H = HILLS, an = g.flag('higgsAn'), weg = g.flag('sphaleronWeg');
    const vx = H.valleys.map((f) => H.x + f * H.w);
    const cx = H.crests.map((f) => H.x + f * H.w);
    const valleyY = (h) => H.bottom - h + H.valleyDepth * h;
    let s = '';
    if (!an) {
      // niedrige Kämme, Sphaleron hüpft über die Sattelpunkte
      s += `<image href="img/props/sphaleron-hills.png" x="${H.x}" y="${H.bottom - H.low}" width="${H.w}" height="${H.low}" preserveAspectRatio="none"/>`;
      const y0 = valleyY(H.low) - 15;
      let path = `M${vx[0]} ${y0}`;
      for (let i = 1; i < vx.length; i++) path += ` Q${cx[i]} ${y0 - 62} ${vx[i]} ${y0}`;
      s += `<g opacity="0">${sprite('sphaleron-hopping', 0, 0, 30, { cy: 0 })}
              <animateMotion dur="7s" repeatCount="indefinite" path="${path}" keyPoints="0;1;1" keyTimes="0;0.85;1" calcMode="linear"/>
              <animate attributeName="opacity" dur="7s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.06;0.8;0.86;1"/>
            </g>`;
      return s;
    }
    // Kämme wachsen (einmal animiert)
    const grow = !hillsGrown;
    hillsGrown = true;
    const anim = (attr, from, to) => grow
      ? `<animate attributeName="${attr}" from="${from}" to="${to}" dur="3s" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1" keyTimes="0;1"/>` : '';
    s += `<image href="img/props/sphaleron-hills.png" x="${H.x}" y="${H.bottom - H.high}" width="${H.w}" height="${H.high}" preserveAspectRatio="none">
            ${anim('y', H.bottom - H.low, H.bottom - H.high)}${anim('height', H.low, H.high)}</image>`;
    const vy = valleyY(H.high) + 3, vyLow = valleyY(H.low) + 3;
    if (!weg) {
      // sitzt im Tal fest
      const h = 28, w = h * 1.314;
      s += `<image href="img/chars/sphaleron-stuck.png" x="${vx[1] - w / 2}" y="${vy - h}" width="${w}" height="${h}" preserveAspectRatio="none">
              ${anim('y', vyLow - h, vy - h)}</image>`;
    } else if (!farewellShown) {
      // Abschied: steigt auf und verblasst
      farewellShown = true;
      s += `<g>${sprite('sphaleron-farewell', vx[1], vy, 34)}
              <animateTransform attributeName="transform" type="translate" from="0 0" to="0 -70" dur="3s" fill="freeze"/>
              <animate attributeName="opacity" from="0.9" to="0" dur="3s" fill="freeze"/></g>`;
    }
    return s;
  }

  // ---------- Raum 3: EW-Crossover ----------
  A.ewcrossover = function (g) {
    const an = g.flag('higgsAn');
    const ink = '#4a2a1e'; // dunkle Schrift/Linien auf dem hellen, gemalten Hintergrund
    // Gemalter Hintergrund (Gemini, 04.12.): warme Plasma-Landschaft, Boden ab y ≈ 345
    let s = `<image href="img/bg/ewcrossover.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="xMidYMid slice"/>`;
    if (an) s += `<rect width="960" height="540" fill="#f0c95a" opacity=".16"/>`;
    // Higgs mit Feldwellen (das Bild hat oben schon eine sanfte Welle)
    for (let k = 1; k <= 4; k++) {
      s += `<circle cx="480" cy="140" r="${40 + k * 26}" fill="none" stroke="#fff3d6" stroke-width="2" opacity="${an ? 0.55 / k : 0.2 / k}"/>`;
    }
    // Higgs: vor dem Crossover unruhig, danach hat sich das Feld gesetzt
    s += an ? sprite('higgs-settled', 480, 0, 84, { cy: 140 }) : sprite('higgs-restless', 480, 0, 92, { cy: 140 });
    s += label(480, 205, 'H');
    s += sphaleronHills(g);
    // Teilchen – vor dem Crossover ohne Masse vom Higgs (gestrichelt), danach gefüllt, Größe ~ Masse
    const P = [
      ['t', 322, 400, 34, '#a98bd9'],
      ['Z', 420, 430, 27, '#7fb7e6'],
      ['W', 520, 440, 26, '#7fb7e6'],
      ['b', 610, 410, 12, '#a98bd9'],
      ['τ', 680, 445, 10, '#e89ab2'],
      ['e', 745, 420, 6, '#e89ab2'],
      ['γ', 640, 300, 16, '#fff6c9'],
    ];
    P.forEach(([l, x, y, r, c]) => {
      if (l === 't') {
        // Top-Quark: vor dem Crossover leicht und schwebend, danach schwer am Boden
        s += an ? sprite('top-heavy', x, y + 40, 62) + label(x, y + 60, 't', ink)
                : sprite('top-light', x, y - 22, 58, { opacity: 0.75 }) + label(x, y + 16, 't', ink);
        return;
      }
      if (l === 'Z') {
        // Z: ohne Masse vom Higgs leicht und durchscheinend, danach schwer
        s += an ? sprite('z-heavy', x, y + 30, 60) + label(x, y + 50, 'Z')
                : sprite('z-light', x, y - 4, 54, { opacity: 0.8 }) + label(x, y + 14, 'Z');
        return;
      }
      if (l === 'W') {
        s += an ? sprite('w-plus', x, y + 30, 54) + label(x, y + 50, 'W')
                : sprite('w-plus', x, y - 4, 50, { opacity: 0.45 }) + label(x, y + 14, 'W');
        return;
      }
      if (l === 'γ') {
        s += sprite('photon-rushing', x, 0, 48, { cy: y }) + label(x + 10, y + 42, 'γ', ink);
        return;
      }
      // b, τ, e: vorher alle gleich klein und durchscheinend, danach Größe grob nach Masse
      const SPR = { b: ['bottom', 34], 'τ': ['tau', 30], e: ['electron', 18] };
      if (SPR[l]) {
        const [name, h] = SPR[l];
        s += an ? sprite(name, x, y + h / 2, h) + label(x, y + h / 2 + 18, l)
                : sprite(name, x, y + 2, 26, { opacity: 0.5 }) + label(x, y + 20, l);
        return;
      }
      const masselos = !an;
      const rr = masselos ? 16 : r;
      s += tok(x, y, rr, l, c, { dashed: masselos, stroke: ink, sw: 2, ink });
    });
    s += lin(860, 300, { flip: true });
    return svg(s, '#e8a07e');
  };

  // ---------- Raum 4: WIMP-Freeze-out ----------
  A.wimp = function (g) {
    const fo = g.flag('wimpGeloest');
    let s = bgImg('wimp');
    const r = rng(7);
    // Paare, die sich vernichten (vor dem Freeze-out viele, danach kaum)
    const n = fo ? 2 : 9;
    for (let i = 0; i < n; i++) {
      const x = 380 + r() * 520, y = 60 + r() * 330;
      s += sprite('wimp-together', x + 11, y + 16, 36, { opacity: 0.85 });
      s += `<path d="M${x + 4} ${y - 24} l6 -8 l4 6 l6 -9" stroke="#fff7d0" stroke-width="2.5" fill="none" opacity=".9"/>`;
    }
    // Ein Photon fliegt immer wieder ungehindert durch den einsamen WIMP:
    // Dunkle Materie wechselwirkt nicht elektromagnetisch. (Photon liegt HINTER dem WIMP.)
    s += sprite('photon-rushing', 520, 0, 40, {
      cy: 332,
      inner: `<animateTransform attributeName="transform" type="translate" dur="6s" repeatCount="indefinite"
                values="-260 0; 460 0; 460 0" keyTimes="0; 0.45; 1"/>
              <animate attributeName="opacity" dur="6s" repeatCount="indefinite"
                values="0; 1; 1; 0; 0" keyTimes="0; 0.06; 0.38; 0.45; 1"/>`,
    });
    // der einsame WIMP (durchscheinend)
    s += sprite('wimp-alone', 520, 372, 92, { opacity: 0.88 }) + label(520, 392, 'χ');
    if (fo) {
      for (let i = 0; i < 6; i++) s += sprite('wimp-quiet', 120 + r() * 760, 52 + r() * 140, 22, { opacity: 0.6 });
    }
    s += lin(220, 300);
    return svg(s, '#220a10');
  };

  // ---------- Raum 5: QCD-Crossover ----------
  A.qcd = function (g) {
    const fertig = g.flag('qcdGeloest');
    let s = bgImg('qcd');
    const r = rng(5);
    const COL = ['red', 'green', 'blue'];
    // Quark-Figur: Flavour u/d, Farbladung red/green/blue (Fleck auf dem Körper), Antiquark d̄ mit Anti-Blau
    const quark = (fl, c, x, y, h) =>
      sprite(fl === 'd̄' ? 'quark-dbar-antiblue' : `quark-${fl}-${c}`, x, 0, h, { cy: y }) + label(x, y + h / 2 + 14, fl);
    if (!fertig) {
      // freie Quarks mit Gluon-Federn
      for (let i = 0; i < 14; i++) {
        const x = 340 + r() * 560, y = 70 + r() * 360;
        s += quark(i % 2 ? 'u' : 'd', COL[i % 3], x, y, 30);
        if (i % 2) s += `<path d="M${x} ${y} q20 -25 45 -5 t40 10" stroke="#8a5a1a" stroke-width="2" fill="none" stroke-dasharray="3 3" opacity=".7"/>`;
      }
    } else {
      // Hadronen: Proton, Neutron, Pion
      const had = (x, y, name, fl) => {
        // farbneutral: rot + grün + blau (Baryon) bzw. Farbe + Antifarbe (Meson)
        let h = `<circle cx="${x}" cy="${y}" r="46" fill="#fff" fill-opacity=".3" stroke="${INK}" stroke-width="2"/>`;
        fl.forEach(([f, c], i) => {
          const a = (i / fl.length) * Math.PI * 2 - Math.PI / 2;
          h += sprite(f === 'd̄' ? 'quark-dbar-antiblue' : `quark-${f}-${c}`, x + Math.cos(a) * 20, 0, 22, { cy: y + Math.sin(a) * 18 });
        });
        return h + `<text x="${x}" y="${y + 62}" fill="${INK}" font-size="15" text-anchor="middle" font-family="sans-serif">${name}</text>`;
      };
      s += had(450, 180, GAME.tr('proton'), [['u', 'red'], ['u', 'green'], ['d', 'blue']])
         + had(640, 180, GAME.tr('neutron'), [['u', 'red'], ['d', 'green'], ['d', 'blue']])
         + had(820, 300, GAME.tr('pion'), [['u', 'blue'], ['d̄', 'antiblue']]);
    }
    s += lin(220, 300);
    return svg(s, '#1a0812');
  };

  // ---------- Raum 6: Neutrino-Entkopplung ----------
  A.neutrinos = function (g) {
    const weg = g.flag('nuEntkoppelt');
    const ann = g.flag('eAnnihiliert');
    let s = bgImg('neutrinos');
    const r = rng(9);
    // Elektronen/Positronen (verschwinden nach der Annihilation)
    if (!ann) {
      for (let i = 0; i < 8; i++) s += sprite(i % 2 ? 'positron' : 'electron', 380 + r() * 500, 0, 24, { cy: 80 + r() * 300 });
    }
    // Photonen
    for (let i = 0; i < (ann ? 26 : 14); i++) s += tok(340 + r() * 580, 60 + r() * 400, 6, '', '#fff6c9', { sw: 0.8 });
    // Neutrinos als Geister mit Spur
    const nx = weg ? 860 : 560;
    for (let i = 0; i < 3; i++) {
      const y = 150 + i * 90;
      const nu = ['nu-e', 'nu-mu', 'nu-tau'][i];
      // fast durchsichtig; nach der Entkopplung noch blasser und weiter weg
      s += weg ? sprite(nu + '-far', nx - 40, 0, 30, { cy: y }) : sprite(nu, nx - 40, 0, 46, { cy: y });
      s += label(nx - 30, y + (weg ? 30 : 38), ['νₑ', 'νμ', 'ντ'][i]);
    }
    s += lin(220, 300);
    return svg(s, '#26100f');
  };

  // ---------- Raum 7: BBN ----------
  A.bbn = function (g) {
    const fertig = g.flag('bbnGeloest');
    let s = bgImg('bbn');
    const r = rng(3);
    for (let i = 0; i < 10; i++) s += tok(360 + r() * 540, 70 + r() * 330, 12, 'p', '#f2a541', { sw: 1.5 });
    if (!fertig) {
      // Neutron mit Uhr
      s += tok(560, 300, 28, 'n', '#c9c9c9', { face: 'neutral' });
      s += `<g transform="translate(600 248)"><circle r="16" fill="#fff" stroke="#333" stroke-width="2"/>
              <line x1="0" y1="0" x2="0" y2="-11" stroke="#333" stroke-width="2"/><line x1="0" y1="0" x2="8" y2="4" stroke="#333" stroke-width="2"/></g>`;
      s += tok(700, 200, 16, 'D', '#d7b8ff', { sw: 1.5, dashed: true });
    } else {
      for (let i = 0; i < 4; i++) s += tok(430 + i * 110, 300 + (i % 2) * 40, 22, '⁴He', '#9fe0c4', { sw: 2 });
    }
    s += lin(220, 300);
    return svg(s, '#2b1410');
  };

  // ---------- Raum 8: Rekombination ----------
  A.rekombination = function (g) {
    const klar = g.flag('rekGeloest');
    let s = '';
    if (!klar) {
      // vor der Rekombination: heißes, undurchsichtiges Plasma als warmer Nebel über dem Bild
      s += bgImg('rekombination');
      s += `<rect width="960" height="540" fill="#f0b386" opacity=".72"/>`;
      const rf = rng(81);
      for (let i = 0; i < 60; i++) s += `<circle cx="${rf() * 960}" cy="${rf() * 540}" r="${1 + rf() * 2}" fill="#fff4e4" opacity="${0.3 + rf() * 0.4}"/>`;
      s += tok(520, 260, 14, 'p', '#f2a541') + sprite('electron', 640, 0, 24, { cy: 200 });
      s += sprite('photon-hesitant', 760, 0, 54, { cy: 330 });
    } else {
      s += bgImg('rekombination');
      const r = rng(2);
      for (let i = 0; i < 12; i++) {
        const x = 380 + r() * 520, y = 60 + r() * 380;
        s += `<circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#e89ab2" stroke-width="1.5" opacity=".7"/>` + tok(x, y, 6, '', '#f2a541', { sw: 1 });
      }
      s += sprite('photon-free', 760, 0, 96, { cy: 300 });
    }
    s += lin(220, 300);
    return svg(s, '#0d0a18');
  };

  // ---------- Raum 9: Letzte Streuung ----------
  A.cmb = function (g) {
    let s = bgImg('cmb');
    // Ellipse: die „Oberfläche der letzten Streuung“ als CMB-Karte
    const r = rng(17);
    s += `<ellipse cx="600" cy="250" rx="250" ry="130" fill="#7a2f2a" stroke="#f3efe6" stroke-width="2" opacity=".85"/>`;
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      s += `<circle cx="${600 + Math.cos(a) * d * 235}" cy="${250 + Math.sin(a) * d * 118}" r="${6 + r() * 12}"
               fill="${r() > 0.5 ? '#d9773a' : '#4a6fb0'}" opacity=".35"/>`;
    }
    s += `<text x="600" y="410" fill="#c9c1e8" font-size="15" text-anchor="middle" font-family="sans-serif">${GAME.tr('surface of last scattering')}</text>`;
    // Photonen fliegen mit Lin nach rechts
    for (let i = 0; i < 9; i++) s += `<path d="M${120 + i * 30} ${120 + i * 37} h60" stroke="#fff6c9" stroke-width="2" opacity=".4"/>`;
    s += sprite('photon-rushing', 350, 0, 50, { cy: 150 });
    s += lin(220, 300);
    return svg(s, '#07060f');
  };
})();
