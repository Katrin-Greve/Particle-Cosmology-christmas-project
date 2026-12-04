/*
 * Szene 3: Elektroschwacher Crossover (~160 GeV). (Spieltexte auf Englisch, Entwürfe.)
 *
 * Physik (Notizen Kap. 7):
 *  - T_EW ~ 160 GeV: EW-Crossover (kein echter Phasenübergang im SM), Higgs-Kondensat, v ≈ 246 GeV
 *  - Massen: Fermionen m = y v/√2, W/Z über Eichkopplungen; Photon (und Gluonen) bleiben masselos
 *  - Sphaleronen frieren bei ~130 GeV aus → Baryonasymmetrie bleibt erhalten
 *
 * Ablauf:
 *  1. Alles ist masselos. Higgs erklärt, Lin lässt das Feld „sich setzen“ → Crossover (keine Blasen).
 *  2. Minispiel „Weigh them“: Teilchen von schwer nach leicht ordnen, das Photon als masselos erkennen.
 *  3. Sphaleron verabschiedet sich (friert aus) – optional.
 *  4. Top-Quark prahlt → Haltungsentscheidung.
 */
(function () {
  'use strict';

  // ---------- Minispiel: Teilchen nach Masse ordnen ----------
  const MASSEN = [
    { l: 't', name: 'top quark', m: '173 GeV' },
    { l: 'Z', name: 'Z boson', m: '91.2 GeV' },
    { l: 'W', name: 'W boson', m: '80.4 GeV' },
    { l: 'b', name: 'bottom quark', m: '4.18 GeV' },
    { l: 'τ', name: 'tau', m: '1.78 GeV' },
    { l: 'e', name: 'electron', m: '0.511 MeV' },
  ];

  function wiegen(g) {
    return g.overlay((root, finish) => {
      const order = ['e', 'W', 'γ', 't', 'τ', 'Z', 'b']; // gemischt
      root.innerHTML = `
        <h2>${GAME.t('Weigh them', 'Wiegen')}</h2>
        <p>${GAME.t(`Every particle's mass is proportional to its coupling to the Higgs field times v ≈ 246 GeV.
           Click the particles from <b>heaviest to lightest</b>. One of them does not couple to the Higgs at all – put it aside.`,
           `Die Masse jedes Teilchens ist proportional zu seiner Kopplung an das Higgs-Feld mal v ≈ 246 GeV.
           Klicke die Teilchen <b>vom schwersten zum leichtesten</b> an. Eines koppelt gar nicht an das Higgs – leg es beiseite.`)}</p>
        <div class="overlay-row" id="pool" style="flex-wrap:wrap"></div>
        <div class="overlay-row"><span class="val">${GAME.t('heaviest →', 'am schwersten →')}</span><span id="reihe" style="flex:1"></span></div>
        <div class="overlay-row"><span class="val">${GAME.t('massless:', 'masselos:')}</span><span id="masselos"></span></div>
        <p id="msg" style="min-height:2.9em"></p>
        <button class="overlay-ok" id="ok" disabled>${GAME.t('Done', 'Fertig')}</button>`;
      const $ = (id) => root.querySelector('#' + id);
      let next = 0, photon = false;
      order.forEach((l) => {
        const b = document.createElement('button');
        b.textContent = l;
        b.dataset.p = l;
        b.style.cssText = 'font-size:20px;min-width:52px;font-family:serif;font-weight:700';
        b.addEventListener('click', () => {
          if (l === 'γ') {
            photon = true;
            b.disabled = true;
            $('masselos').textContent = GAME.t('γ (photon)', 'γ (Photon)');
            $('msg').textContent = GAME.tr('Right – the photon does not couple to the Higgs. It stays massless (so do the gluons).');
          } else if (l === MASSEN[next].l) {
            const x = MASSEN[next++];
            b.disabled = true;
            $('reihe').innerHTML += `<span style="margin-right:14px"><b>${x.l}</b> ${num(x.m)}</span>`;
            $('msg').textContent = `${GAME.tr(x.name)}: ${num(x.m)}.`;
          } else {
            const x = MASSEN.find((y) => y.l === l);
            $('msg').textContent = GAME.t(`Not yet – something heavier than the ${x.name} is still left.`,
              `Noch nicht – es ist noch etwas Schwereres übrig als ${GAME.tr('the ' + x.name)}.`);
          }
          $('ok').disabled = !(photon && next === MASSEN.length);
        });
        $('pool').appendChild(b);
      });
      $('ok').addEventListener('click', () => finish(true));
    });
  }

  // ---------- Dialoge ----------
  GAME.dialogues.higgsEW = {
    start: {
      speaker: 'Higgs',
      text: 'You again. It is cooler now – about 160 GeV. My field is about to settle.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'What happens when your field settles?', next: 'was', once: true },
        { text: 'Will there be bubbles this time?', next: 'blasen', once: true },
        { text: 'Go ahead. Settle.', next: 'an', if: (g) => !g.flag('higgsAn') },
        { text: '(Leave.)', next: 'end' },
      ],
    },
    was: {
      speaker: 'Higgs',
      text: 'I take on a value everywhere – v ≈ 246 GeV. Everything that couples to me gets a mass: the more strongly it couples, the heavier it becomes.',
      next: 'menu',
    },
    blasen: {
      speaker: 'Higgs',
      text: 'No. In the Standard Model this is a crossover: smooth and gradual, everywhere at once. No bubbles, no walls.',
      next: 'menu',
    },
    an: {
      speaker: '',
      text: 'Slowly and without any sudden jump, the Higgs field takes on a value everywhere. The particles around Lin suddenly have weight.',
      run: (g) => { g.flag('higgsAn', true); g.redraw(); },
      next: 'an2',
    },
    an2: {
      speaker: 'Lin',
      text: "They're slowing down. Some much more than others. I should weigh them.",
      next: 'end',
    },
  };

  GAME.dialogues.top = {
    start: {
      speaker: 'Top quark',
      text: 'Did you see? Heaviest of all. Heavier than the Higgs, heavier than W and Z. Number one.',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: "Heaviest – and you decay before you can even form a bound state. Rankings don't make anyone last.", tend: 'wut', next: 'a_wut' },
        { text: "Your mass is just your coupling to the Higgs times v. It says how strongly you feel the Higgs field, not what you're worth.", tend: 'klug', next: 'a_klug' },
        { text: "(To the photon) And you got nothing – but you're the one who will carry light across the universe.", tend: 'herz', next: 'a_herz' },
      ],
    },
    a_wut: { speaker: 'Top quark', text: '… That was unnecessary. True, but unnecessary.', next: 'ende' },
    a_klug: { speaker: 'Top quark', text: 'A Yukawa coupling of almost exactly one. I still think that is remarkable.', next: 'ende' },
    a_herz: { speaker: 'Photon', text: 'Nobody has ever said that to me before.', next: 'ende' },
    ende: { run: (g) => g.flag('ewHaltung', true), next: 'end' },
  };

  GAME.scenes.ewcrossover = {
    devItems: ['thermometer'],
    title: 'Electroweak crossover',
    epoch: { T: '~160 GeV', t: '~10<sup>−11</sup> s', logT: 2.2 },
    background: (g) => GAME.art.ewcrossover(g),

    canCool: (g) => g.flag('ewHaltung'),
    notYet: 'Not yet. The particles here still need me.',
    async onCool(g) {
      await g.say('', 'Lin turns the thermometer. The plasma cools from a hundred GeV to a few GeV.');
      await g.goto('wimp', { transition: 'fade' });
    },

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'The universe has cooled to about 160 GeV. No particle here has a mass from the Higgs yet – everything races around at nearly the speed of light.');
      await g.say('Lin', 'Nothing weighs anything. Not yet.');
    },

    hotspots: [
      {
        name: 'Higgs', x: 440, y: 100, w: 80, h: 80, round: true,
        look: 'The Higgs. Its field ripples through the whole plasma.',
        onClick: (g) => g.dialogue('higgsEW'),
      },
      {
        name: 'Particles', x: 340, y: 380, w: 430, h: 100,
        look: 'Top, Z, W, bottom, tau, electron.',
        async onClick(g) {
          if (!g.flag('higgsAn')) return g.say('Lin', 'They all race past at nearly the speed of light. None of them has a mass from the Higgs yet.');
          if (!g.flag('massen')) {
            if (await wiegen(g)) {
              g.flag('massen', true);
              await g.say('Lin', 'From 173 GeV down to half an MeV – a factor of more than 300,000. All from one field.');
            }
            return;
          }
          if (!g.flag('ewHaltung')) return g.dialogue('top');
          return g.say('Lin', 'Each one carries its own weight now.');
        },
      },
      {
        name: 'Top quark', x: 262, y: 362, w: 76, h: 76, round: true,
        look: 'The top quark. Big and pleased with itself.',
        async onClick(g) {
          if (!g.flag('massen')) return g.say('Top quark', 'Just wait until the Higgs settles and someone weighs us. You will see.');
          if (!g.flag('ewHaltung')) return g.dialogue('top');
          return g.say('Top quark', 'Still the heaviest.');
        },
      },
      {
        name: 'Photon', x: 596, y: 280, w: 98, h: 44, round: true,
        look: 'A photon. It does not feel the Higgs at all.',
        onClick: (g) => g.say('Photon', 'Everyone is getting heavier. I am not. I do not couple to the Higgs.'),
      },
      {
        name: 'Sphaleron', x: 100, y: 168, w: 40, h: 40, round: true,
        visible: (g) => !g.flag('sphaleronWeg'),
        look: 'The sphaleron, still hopping – but more and more slowly.',
        async onClick(g) {
          if (!g.flag('higgsAn')) return g.say('Sphaleron', 'Still hopping. But I can feel the Higgs field getting ready.');
          await g.say('Sphaleron', 'Now that the Higgs field is on, the ridges between the vacua grow higher. Below about 130 GeV I cannot hop anymore.');
          await g.say('Sphaleron', 'The baryon excess you made stays as it is. Goodbye, Lin.');
          g.flag('sphaleronWeg', true);
          g.redraw();
        },
      },
      {
        name: 'Lin', x: 815, y: 210, w: 85, h: 222,
        look: 'Still here.',
      },
    ],
  };
})();
