/*
 * Szene 1: Inflation. (Spieltexte auf Englisch, Entwürfe.)
 *
 * Ablauf:
 *  1. Lin landet in einem leeren, exponentiell wachsenden Raum. Das Thermometer zeigt nichts (kein Plasma).
 *  2. Zwei weit entfernte Regionen A und B sind exakt gleich warm → Horizontproblem.
 *  3. Das Inflaton lässt Lin die Zeit zurückspulen (Minispiel, e-Folds), bis A und B in einen
 *     Hubble-Radius passen → sie waren einmal in kausalem Kontakt.
 *  4. Das Inflaton muss vom Plateau rollen und vergeht dabei → Haltungsentscheidung.
 *  5. Reheating: Plasma entsteht, das Thermometer zeigt eine Temperatur.
 *  6. Klick auf das Thermometer → Universum kühlt ab → Baryogenese.
 *
 * Die Physik zu Kap. 14 wird abgeglichen, sobald die Notizen da sind (Zahl der e-Folds usw.).
 */
(function () {
  'use strict';

  const N_NOETIG = 60; // grobe Zahl der e-Folds, um das Horizontproblem zu lösen

  // ---------- Minispiel: Zeit zurückspulen ----------
  // Logarithmische Achse: Abstand zu A in Hubble-Radien, 10^-5 … 10^27
  const LMIN = -5, LMAX = 27, XL = 130, XR = 770, Y = 125;
  const X = (l) => XL + (Math.max(LMIN, Math.min(LMAX, l)) - LMIN) * (XR - XL) / (LMAX - LMIN);
  function achse() {
    let ticks = '';
    for (let l = -5; l <= 25; l += 5) {
      const x = X(l);
      ticks += `<line x1="${x}" y1="${Y - 7}" x2="${x}" y2="${Y + 7}" stroke="#7a7290" stroke-width="1.5"/>
        <text x="${x}" y="${Y + 30}" fill="#a49db3" font-size="13" text-anchor="middle" font-family="sans-serif">${l === 0 ? '1' : `10<tspan dy="-6" font-size="10">${l}</tspan>`}</text>`;
    }
    for (let l = -5; l <= 27; l++) if (l % 5) {
      const x = X(l);
      ticks += `<line x1="${x}" y1="${Y - 3}" x2="${x}" y2="${Y + 3}" stroke="#4d4660" stroke-width="1"/>`;
    }
    return `
      <rect id="zone" x="${XL - 60}" y="${Y - 40}" width="${X(0) - XL + 60}" height="80" rx="6" fill="#6fc3df" fill-opacity=".12"/>
      <line id="zoneEdge" x1="${X(0)}" y1="${Y - 40}" x2="${X(0)}" y2="${Y + 12}" stroke="#6fc3df" stroke-width="2" stroke-dasharray="6 5"/>
      <text x="${(XL - 60 + X(0)) / 2}" y="${Y - 50}" fill="#6fc3df" font-size="13" text-anchor="middle" font-family="sans-serif">${GAME.t('within one Hubble radius', 'innerhalb eines Hubble-Radius')}</text>
      <line x1="${XL}" y1="${Y}" x2="${XR}" y2="${Y}" stroke="#3b2f7a" stroke-width="2"/>
      <line id="trail" x1="${XL - 40}" y1="${Y}" x2="${XR}" y2="${Y}" stroke="#f2a541" stroke-opacity=".35" stroke-width="3"/>
      ${ticks}
      <g transform="translate(${XL - 40} ${Y})"><circle r="11" fill="#f2a541"/><text y="-18" fill="#f3efe6" font-size="14" text-anchor="middle">A</text></g>
      <g id="ptB"><circle r="11" fill="#f2d7a5"/><text y="-18" fill="#f3efe6" font-size="14" text-anchor="middle">B</text></g>
      <text x="${(XL + XR) / 2}" y="${Y + 62}" fill="#a49db3" font-size="13" text-anchor="middle" font-family="sans-serif">${GAME.t('distance from A in Hubble radii (logarithmic)', 'Abstand zu A in Hubble-Radien (logarithmisch)')}</text>`;
  }

  function rueckspulen(g) {
    return g.overlay((root, finish) => {
      root.innerHTML = `
        <h2>${GAME.t('Rewind', 'Zurückspulen')}</h2>
        <p>${GAME.t(`During inflation the Hubble radius – the size of a causally connected region – stays almost constant.
           Distances, however, grow by a factor of e ≈ 2.7 with every <b>e-fold</b>.
           Rewind the expansion until A and B fit into the same causal region.`,
           `Während der Inflation bleibt der Hubble-Radius – die Größe eines kausal verbundenen Bereichs – fast konstant.
           Abstände wachsen dagegen mit jedem <b>e-Fold</b> um den Faktor e ≈ 2,7.
           Spule die Expansion zurück, bis A und B in denselben kausalen Bereich passen.`)}</p>
        <svg viewBox="0 0 800 260">${achse()}</svg>
        <div class="overlay-row">
          <span>${GAME.t('today', 'heute')}</span>
          <input id="slider" type="range" min="0" max="70" step="0.1" value="0">
          <span>${GAME.t('back', 'zurück')}</span>
        </div>
        <div class="overlay-row">
          <span class="val" id="nval"></span>
          <span class="val" id="dval"></span>
        </div>
        <p id="msg" style="min-height:2.9em"></p>
        <button class="overlay-ok" id="ok" disabled>${GAME.t('Got it', 'Verstanden')}</button>`;

      const $ = (id) => root.querySelector('#' + id);

      function fmt(x) {
        if (x >= 1000 || x < 0.01) {
          const e = Math.floor(Math.log10(x));
          return `${num((x / Math.pow(10, e)).toFixed(1))} × 10<sup>${e}</sup>`;
        }
        return num(x.toFixed(2));
      }
      function update() {
        const N = +$('slider').value;
        // Abstand A–B in Hubble-Radien: e^(N_NOETIG − N); auf der log-Achse wandert B gleichmäßig pro e-Fold
        const exp = N_NOETIG - N;
        const d = Math.exp(exp);
        const x = X(exp / Math.LN10);
        $('ptB').setAttribute('transform', `translate(${x} ${Y})`);
        $('trail').setAttribute('x2', x);
        const drin = d < 1;
        $('zone').setAttribute('fill-opacity', drin ? '.35' : '.12');
        $('zoneEdge').setAttribute('stroke', drin ? '#f2a541' : '#6fc3df');
        $('ptB').querySelector('circle').setAttribute('fill', drin ? '#f2a541' : '#f2d7a5');
        $('nval').textContent = GAME.t(`${num(N.toFixed(1))} e-folds rewound`, `${num(N.toFixed(1))} e-Folds zurückgespult`);
        $('dval').innerHTML = GAME.t(`distance ≈ e<sup>${num(exp.toFixed(1))}</sup> ≈ ${fmt(d)} Hubble radii`,
                                     `Abstand ≈ e<sup>${num(exp.toFixed(1))}</sup> ≈ ${fmt(d)} Hubble-Radien`);
        $('ok').disabled = !drin;
        $('msg').innerHTML = GAME.tr(drin
          ? 'A and B lie within the same Hubble radius. Before inflation pulled them apart, they could exchange heat – that is why they have the same temperature today.'
          : N > 30 ? 'Closer, but not yet in the same causal region.' : '');
      }
      $('slider').addEventListener('input', update);
      $('ok').addEventListener('click', () => finish(true));
      update();
    });
  }

  // ---------- Dialog mit dem Inflaton ----------
  GAME.dialogues.inflaton = {
    start: {
      speaker: 'Inflaton',
      text: 'You are here. That is unusual.',
      next: (g) => (g.flag('rollBereit') ? 'bereit' : 'menu'),
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Who are you?', next: 'wer', once: true },
        { text: 'Why is everything expanding so fast here?', next: 'warum', once: true },
        { text: 'Regions A and B have exactly the same temperature. But light could never have travelled from one to the other.',
          next: 'horizont', if: (g) => g.flag('sahA') && g.flag('sahB') && !g.flag('horizontGeloest') },
        { text: 'How do I get home?', next: 'heim', once: true },
        { text: '(Leave.)', next: 'end' },
      ],
    },
    wer: {
      speaker: 'Inflaton',
      text: 'A scalar field on a very flat plateau. There is only me here – no plasma, no particles. That is why your thermometer shows nothing.',
      next: 'menu',
    },
    warum: {
      speaker: 'Inflaton',
      text: 'As long as I roll slowly, my energy density stays almost constant – like vacuum energy. Then the Hubble rate is almost constant too, and space grows exponentially.',
      next: 'menu',
    },
    heim: {
      speaker: 'Inflaton',
      text: 'Between you and your lecture hall lie 13.8 billion years. The way leads through every epoch – and it only begins once I am done here.',
      next: 'menu',
    },
    horizont: {
      speaker: 'Inflaton',
      text: 'Not at the distance they have today. But I have stretched space – by a factor of e, many, many times over. Rewind time and see for yourself.',
      next: 'spiel',
    },
    spiel: {
      run: async (g) => {
        if (await rueckspulen(g)) g.flag('horizontGeloest', true);
      },
      next: (g) => (g.flag('horizontGeloest') ? 'geloest' : 'menu'),
    },
    geloest: {
      speaker: 'Inflaton',
      text: 'What is far apart today was close together before me. That is why the sky looks the same in every direction.',
      next: 'abschied',
    },
    abschied: {
      speaker: 'Inflaton',
      text: 'But I cannot stay up here forever. When I roll down, I give away all my energy – to particles, to heat. After that, I will be gone.',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'That\'s not fair. You made all of this possible, and in the end you just disappear.', tend: 'wut', next: 'a_wut' },
        { text: 'Your energy goes into the plasma during reheating. You don\'t disappear – you are in everything that comes after.', tend: 'klug', next: 'a_klug' },
        { text: 'Shall I stay with you until you reach the bottom?', tend: 'herz', next: 'a_herz' },
      ],
    },
    a_wut: { speaker: 'Inflaton', text: 'The universe does not know “fair”. But what I do remains.', next: 'bereit_setzen' },
    a_klug: { speaker: 'Inflaton', text: 'That is one way to see it. Perhaps even the most accurate one.', next: 'bereit_setzen' },
    a_herz: { speaker: 'Inflaton', text: 'Yes. I would like that.', next: 'bereit_setzen' },
    bereit_setzen: {
      run: (g) => g.flag('rollBereit', true),
      next: 'bereit',
    },
    bereit: {
      speaker: 'Inflaton',
      text: 'When you are ready, give me a push.',
      next: 'end',
    },
  };

  // ---------- Szene ----------
  GAME.scenes.inflation = {
    devItems: ['thermometer'],
    title: 'Inflation',
    epoch: (g) => g.flag('reheating')
      ? { T: 'very high (model-dependent)', t: '≪ 10<sup>−11</sup> s', logT: 15 } // Reheating: Größenordnung, modellabhängig
      : { T: '— (no plasma)', t: '≪ 10<sup>−11</sup> s', logT: null },
    background: (g) => GAME.art.inflation(g),

    canCool: (g) => g.flag('reheating'),
    notYet: 'There is nothing here that could cool down. Not yet.',
    async onCool(g) {
      await g.say('', 'Lin turns the thermometer. The reading begins to drop, and all around her the plasma expands.');
      await g.goto('baryogenese', { transition: 'fade' });
    },

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'Silence. No light, no particles. Only space, expanding unimaginably fast.');
      await g.say('Lin', 'Where am I?');
      if (g.has('thermometer')) {
        await g.say('Lin', 'The thermometer shows no temperature. As if there were nothing here that could be warm.');
      }
    },

    hotspots: [
      {
        name: 'Inflaton', x: 585, y: 100, w: 140, h: 60,
        visible: (g) => !g.flag('reheating'),
        look: 'A glowing sphere on an almost flat potential.',
        async onClick(g) {
          if (!g.flag('rollBereit')) return g.dialogue('inflaton');
          const c = await g.choose('Lin', 'The inflaton is waiting.', ['Give it a push.', 'Wait a moment longer.']);
          if (c === 1) return g.say('Inflaton', 'I will wait.');
          await g.say('', 'Lin places her hand on the sphere. It is warm.');
          await g.transition('fade');
          g.flag('reheating', true);
          g.redraw();
          g.setThermo('very high (model-dependent)', '≪ 10<sup>−11</sup> s', { flash: true, logT: 15 });
          await g.say('', 'The inflaton rolls off the plateau, oscillates in the minimum – and decays. Its energy becomes particles. Everywhere.');
          await g.say('Lin', 'The thermometer shows a temperature. For the first time.');
          await g.say('', 'Click the thermometer at the top to let the universe cool down.');
        },
      },
      {
        name: 'What is left of the inflaton', x: 865, y: 272, w: 80, h: 80, round: true,
        visible: (g) => g.flag('reheating'),
        look: 'Only a faint glow in the minimum.',
        async onClick(g) {
          const t = g.tend();
          if (t.herz >= t.wut && t.herz >= t.klug) return g.say('Lin', 'I stayed with you until the end.');
          if (t.klug >= t.wut) return g.say('Lin', 'You are in every particle here now.');
          return g.say('Lin', 'It is simply gone. And everything else is here.');
        },
      },
      {
        name: 'Potential', x: 650, y: 140, w: 220, h: 150,
        look: 'A very flat plateau – and then a steep drop into the minimum.',
      },
      {
        name: 'Region A', x: 50, y: 50, w: 80, h: 105, round: true,
        visible: (g) => !g.flag('reheating'),
        async onClick(g) {
          g.flag('sahA', true);
          await g.say('Lin', 'A glowing region, far away. Its temperature is exactly the same as that of Region B.');
          if (g.flag('sahB')) await zweifel(g);
        },
      },
      {
        name: 'Region B', x: 820, y: 430, w: 80, h: 105, round: true,
        visible: (g) => !g.flag('reheating'),
        async onClick(g) {
          g.flag('sahB', true);
          await g.say('Lin', 'Another region, at the far end. Exactly as warm as Region A.');
          if (g.flag('sahA')) await zweifel(g);
        },
      },
      {
        name: 'Lin', x: 180, y: 210, w: 85, h: 222,
        look: 'I\'m still here.',
      },
    ],
  };

  async function zweifel(g) {
    await g.say('Lin', 'But they are so far apart that no signal could ever have travelled from one to the other. How can they have the same temperature?');
    if (!g.flag('horizontGeloest')) await g.say('Lin', 'Maybe the inflaton knows something.');
  }
})();
