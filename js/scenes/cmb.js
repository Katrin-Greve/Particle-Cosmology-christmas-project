/*
 * Szene 9: Letzte Streuung / CMB – und das Ende. (Spieltexte auf Englisch, ENTWÜRFE – besonders die Enden.)
 *
 * Physik (Notizen Kap. 1 und 3): nach der letzten Streuung fliegen die Photonen frei; z ≈ 1100,
 * Abkühlung von ~3000 K auf 2.725 K heute. Horizontproblem: ~10^4 kausal getrennte Flecken mit derselben
 * Temperatur (bis auf ~10^-5) → Verweis auf Inflation (Raum 1).
 *
 * Ende: Rückkehr nach KP 304; Ausgang nach überwiegender Haltung (g.dominant()):
 *   herz → „Lunch with Ben“, klug → „A question of her own“, wut → „Not quietly“, Gleichstand → „Curious again“.
 */
(function () {
  'use strict';

  GAME.dialogues.photonCMB = {
    start: {
      speaker: 'Photon',
      text: 'Look – the others, in every direction. All of us have exactly the same temperature, to one part in a hundred thousand.',
      next: 'frage',
    },
    frage: {
      speaker: 'Photon',
      text: 'But most of us have never met. Without help, the sky we will form would consist of about ten thousand patches that light never had time to connect. How can we all be the same?',
      next: 'antwort',
    },
    antwort: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Coincidence.', next: 'f1' },
        { text: 'Before inflation, all of you were inside one tiny, causally connected region.', next: 'r' },
        { text: 'You exchanged heat later, on the way.', next: 'f2' },
      ],
    },
    f1: { speaker: 'Photon', text: 'To one part in a hundred thousand, in every direction? I do not believe in coincidences that good.', next: 'antwort' },
    f2: { speaker: 'Photon', text: 'We stopped scattering at the moment we became free. Nothing has touched us since.', next: 'antwort' },
    r: {
      speaker: 'Lin',
      text: 'I was there. I watched the inflaton stretch space by more than sixty e-folds. Whatever is far apart today was close together then.',
      next: 'r2',
    },
    r2: {
      speaker: 'Photon',
      text: 'So we were neighbours once. All of us.',
      run: (g) => g.flag('horizontBeantwortet', true),
      next: 'end',
    },
  };

  GAME.scenes.cmb = {
    devItems: ['thermometer'],
    title: 'Last scattering',
    epoch: { T: '~3000 K, cooling', t: '370,000 years → today', logT: -9.59 },
    background: (g) => GAME.art.cmb(g),

    canCool: (g) => g.flag('horizontBeantwortet'),
    notYet: 'Not yet. The photon asked me something.',
    async onCool(g) {
      await g.say('', 'Lin turns the thermometer one last time. 3000 K. 300 K. 30 K. The light stretches, from orange to infrared to microwaves.');
      await g.say('', '2.725 K.');
      await g.goto('ende', { transition: 'fade' });
    },

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'The light is free. Lin flies with it – through a dark, transparent universe, towards a time 13.8 billion years away.');
      await g.say('Lin', 'Behind us, the glowing wall we came from. Someone will see it one day as a map.');
    },

    hotspots: [
      {
        name: 'Photon', x: 315, y: 125, w: 50, h: 50, round: true,
        look: 'A CMB photon, flying next to Lin.',
        async onClick(g) {
          if (!g.flag('horizontBeantwortet')) return g.dialogue('photonCMB');
          return g.say('Photon', 'Neighbours once. I like that.');
        },
      },
      {
        name: 'Surface of last scattering', x: 350, y: 120, w: 500, h: 260, round: true,
        look: 'Warmer and colder spots – differences of only one part in a hundred thousand.',
        onClick: (g) => g.say('Lin', 'These tiny differences will grow. Into clusters, galaxies, stars. Into everything.'),
      },
      {
        name: 'Lin', x: 180, y: 210, w: 85, h: 222,
        look: 'Still here. Almost home.',
      },
    ],
  };

  // ---------- Das Ende ----------
  const ENDEN = {
    herz: {
      titel: 'Lunch with Ben',
      async run(g) {
        await g.say('Ben', 'You okay? You looked like you were somewhere else for a second.');
        await g.say('Lin', 'Somewhere very far away. I\'ll tell you at lunch.');
        await g.say('', 'Whoever gets the position – lunch is theirs either way. Outside, the sky over Münster is turning light.');
      },
    },
    klug: {
      titel: 'A question of her own',
      async run(g) {
        await g.say('', 'Lin opens her notebook and writes, fast: “What if N were much lighter? How low could the scale of leptogenesis go?”');
        await g.say('', 'After the lecture, she shows it to the lecturer. She reads it twice. “That,” she says, “is a thesis topic.”');
        await g.say('Lin', 'No program asked that question. I did.');
      },
    },
    wut: {
      titel: 'Not quietly',
      async run(g) {
        await g.say('Lin', 'Seventy applications for one position. A billion pairs for one leftover. I\'m done pretending that\'s normal.');
        await g.say('', 'That afternoon, Lin writes to the student council about how PhD positions are advertised and awarded. It is not a solution. But it is the first time she has said it out loud.');
      },
    },
    gemischt: {
      titel: 'Curious again',
      async run(g) {
        await g.say('Lin', 'I don\'t know yet what I\'ll do. But for the first time in months, I want to know how it all works. Just because.');
        await g.say('', 'She opens her notebook to a blank page.');
      },
    },
  };

  function abspann(g, titel) {
    const t = g.tend();
    return g.overlay((root) => {
      root.innerHTML = `
        <div style="margin:auto;text-align:center;display:flex;flex-direction:column;gap:14px;align-items:center">
          <div style="color:var(--muted);letter-spacing:.2em;text-transform:uppercase;font-size:13px">${GAME.t('The end', 'Ende')}</div>
          <h2 style="font-size:30px">${GAME.tr(titel)}</h2>
          <p>${GAME.t("Lin's choices on her journey:", 'Lins Entscheidungen auf ihrer Reise:')}</p>
          <p style="font-size:24px">✊ ${t.wut} &nbsp;&nbsp; 🧠 ${t.klug} &nbsp;&nbsp; ❤️ ${t.herz}</p>
          <p style="color:var(--muted);max-width:520px">${GAME.t('Lin and the Beginning of Everything – a Particle Cosmology bonus project, WS 2026/27, Münster.',
            'Lin und der Anfang von allem – ein Bonusprojekt zur Vorlesung Particle Cosmology, WiSe 2026/27, Münster.')}</p>
          <p style="color:var(--muted);font-size:12px">${GAME.t('CMB map: ESA and the Planck Collaboration.', 'CMB-Karte: ESA und die Planck-Kollaboration.')}</p>
          <button id="again">${GAME.t('Play again', 'Nochmal spielen')}</button>
        </div>`;
      root.querySelector('#again').addEventListener('click', () => GAME.restart());
    });
  }

  GAME.scenes.ende = {
    devItems: ['thermometer'],
    title: 'Lecture hall KP 304 · Wednesday, 8:17 a.m.',
    epoch: { T: '2.725 K', t: '13.8 billion years', logT: -12.63 },
    // Hörsaal-Grafik, aber Lin ist wach, die Blase ist weg und draußen dämmert es
    background: (g) => GAME.art.hoersaal({
      flag: (n) => (n === 'zurueck' || n === 'wach' || n === 'thermometerGenommen' || n === 'gesprungen' ? true : g.flag(n)),
    }),

    async onEnter(g) {
      await g.say('', 'Wednesday, 8:17 a.m. Lecture hall KP 304.');
      await g.say('Lecturer', '… so, reassuringly: nothing will happen within our lifetimes.');
      await g.say('Lin', 'Barely a second has passed. The thermometer in my hand reads 2.725 K.');
      const d = g.dominant();
      const ende = ENDEN[d] || ENDEN.gemischt;
      await ende.run(g);
      await abspann(g, ende.titel);
    },

    hotspots: [],
  };
})();
