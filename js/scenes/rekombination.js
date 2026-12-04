/*
 * Szene 8: Rekombination (~0.26 eV, ~370 000 Jahre). (Spieltexte auf Englisch, Entwürfe.)
 *
 * Physik (Notizen Kap. 3):
 *  - Saha: Rekombination erst bei T_rec ≈ 0.26 eV ≈ 3000 K (nicht 13.6 eV), weil η ~ 6 × 10^-10:
 *    die wenigen Photonen im hochenergetischen Schwanz reichen, um jedes Atom wieder zu ionisieren
 *  - Peebles-Drei-Niveau-Atom: direkter Einfang nach 1s ineffizient (Lyman-Kontinuum-Photon ionisiert das nächste Atom);
 *    2p → 1s: Lyman-α (10.2 eV) wird sofort wieder absorbiert, entkommt nur durch Rotverschiebung;
 *    2s → 1s: Zwei-Photonen-Zerfall, Γ ≈ 8.2 s^-1
 *  - danach keine Thomson-Streuung mehr → letzte Streuung, t ≈ 370 kyr, z ≈ 1100
 *
 * Ablauf: gefangenes Photon (warum so spät?) → Minispiel „Down the ladder“ → Universum wird durchsichtig
 *         → Haltungsentscheidung mit dem befreiten Photon.
 */
(function () {
  'use strict';

  function leiter(g) {
    const tr = GAME.tr;
    return g.overlay((root, finish) => {
      root.innerHTML = `
        <h2>${GAME.t('Down the ladder', 'Die Leiter hinunter')}</h2>
        <p>${GAME.t('Help the electron settle into the ground state of hydrogen – without releasing a photon that immediately undoes the work.',
          'Hilf dem Elektron in den Grundzustand des Wasserstoffs – ohne ein Photon freizusetzen, das die Arbeit sofort wieder zunichtemacht.')}</p>
        <svg viewBox="0 0 800 200">
          <line x1="80" y1="30" x2="720" y2="30" stroke="#a49db3" stroke-dasharray="5 5"/>
          <text x="730" y="35" fill="#a49db3" font-size="13">${GAME.t('free (ionised)', 'frei (ionisiert)')}</text>
          <line x1="80" y1="95" x2="360" y2="95" stroke="#f3efe6" stroke-width="3"/><text x="200" y="85" fill="#f3efe6" font-size="14">2s</text>
          <line x1="440" y1="95" x2="720" y2="95" stroke="#f3efe6" stroke-width="3"/><text x="570" y="85" fill="#f3efe6" font-size="14">2p</text>
          <line x1="80" y1="175" x2="720" y2="175" stroke="#f2a541" stroke-width="4"/><text x="370" y="195" fill="#f2a541" font-size="14">${GAME.t('1s (ground state)', '1s (Grundzustand)')}</text>
          <text x="730" y="100" fill="#a49db3" font-size="12">${num('−3.4')} eV</text><text x="730" y="180" fill="#a49db3" font-size="12">${num('−13.6')} eV</text>
          <circle id="el" cx="400" cy="30" r="9" fill="#e89ab2" stroke="#fff" stroke-width="2"/>
        </svg>
        <div class="overlay-row" id="opts" style="flex-wrap:wrap"></div>
        <p id="msg" style="min-height:3.6em"></p>
        <button class="overlay-ok" id="ok" disabled>${GAME.t('Done', 'Fertig')}</button>`;
      const $ = (id) => root.querySelector('#' + id);
      const el = $('el');
      const setEl = (x, y) => { el.setAttribute('cx', x); el.setAttribute('cy', y); };
      function show(opts) {
        $('opts').innerHTML = '';
        opts.forEach(([label, fn]) => {
          const b = document.createElement('button');
          b.textContent = tr(label);
          b.dataset.raw = label;
          b.addEventListener('click', fn);
          $('opts').appendChild(b);
        });
      }
      function frei() {
        setEl(400, 30);
        show([
          ['Capture directly into 1s', () => {
            $('msg').textContent = tr('The electron drops straight to 1s and emits a photon with more than 13.6 eV – which immediately ionises the next atom. Nothing gained.');
          }],
          ['Capture into n = 2', () => {
            setEl(220, 95);
            $('msg').textContent = tr('Captured into the second level. The photon released here is too weak to ionise ground-state hydrogen. Now the last step.');
            zwei();
          }],
        ]);
      }
      function zwei() {
        show([
          ['2p → 1s: emit a Lyman-α photon', () => {
            setEl(580, 95);
            $('msg').textContent = tr('The 10.2 eV Lyman-α photon is absorbed by the very next hydrogen atom, which jumps up to 2p. The universe is full of them – the photon is trapped.');
            show([
              ['Wait for the photon to redshift', () => fertig('While the universe expands, the Lyman-α photon is slowly redshifted out of the line. Now nothing can absorb it anymore – it escapes. Slow, but it works.')],
              ['Try the 2s level instead', () => { setEl(220, 95); zwei(); }],
            ]);
          }],
          ['2s → 1s: emit two photons', () => fertig('The 2s state decays by emitting two photons that share the 10.2 eV. Neither can excite another atom. Slow – about 8 times per second – but it works.')],
        ]);
      }
      function fertig(text) {
        setEl(400, 175);
        $('msg').textContent = tr(text) + tr(' The electron is in the ground state.');
        show([]);
        $('ok').disabled = false;
      }
      $('ok').addEventListener('click', () => finish(true));
      $('msg').textContent = tr('The electron is still free.');
      frei();
    });
  }

  GAME.dialogues.photonRek = {
    start: {
      speaker: 'Photon',
      text: 'Three hundred and seventy thousand years. I fly a little way, hit a free electron, change direction. Fly, hit, turn. Forever.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Hydrogen binds with 13.6 eV. Why aren\'t the atoms forming yet? It\'s been colder than that for ages.', next: 'warum', once: true },
        { text: 'What would set you free?', next: 'frei', once: true },
        { text: '(Leave.)', next: 'end' },
      ],
    },
    warum: {
      speaker: 'Photon',
      text: 'Because we are so many – more than a billion of us for every electron. Even at 0.26 eV, the few of us in the energetic tail are enough to ionise every atom that tries to form.',
      next: 'menu',
    },
    frei: {
      speaker: 'Photon',
      text: 'If the electrons were bound in atoms, I would have nothing to scatter off. I could just … fly.',
      next: 'menu',
    },
  };

  GAME.dialogues.photonFrei = {
    start: {
      speaker: 'Photon',
      text: 'I am not hitting anything. I am just flying. Is this what free feels like?',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'You were trapped for 370,000 years by something that was never your fault. You should be angry.', tend: 'wut', next: 'a_wut' },
        { text: 'Once the electrons are in atoms, Thomson scattering stops and your mean free path becomes longer than the universe. That\'s last scattering.', tend: 'klug', next: 'a_klug' },
        { text: 'Go. Fly. Someone will see you in 13.8 billion years – and learn everything from you.', tend: 'herz', next: 'a_herz' },
      ],
    },
    a_wut: { speaker: 'Photon', text: 'Maybe. But I would rather fly than be angry.', next: 'ende' },
    a_klug: { speaker: 'Photon', text: 'Longer than the universe. That is a long way.', next: 'ende' },
    a_herz: { speaker: 'Photon', text: 'Then I will carry it carefully.', next: 'ende' },
    ende: { run: (g) => g.flag('rekHaltung', true), next: 'end' },
  };

  GAME.scenes.rekombination = {
    devItems: ['thermometer'],
    title: 'Recombination',
    epoch: { T: '~0.26 eV (~3000 K)', t: '~370,000 years', logT: -9.59 },
    background: (g) => GAME.art.rekombination(g),

    canCool: (g) => g.flag('rekHaltung'),
    notYet: 'Not yet. The light is still trapped.',
    async onCool(g) {
      await g.say('', 'Lin turns the thermometer and lets go. Together with the light, she starts to fly.');
      await g.goto('cmb', { transition: 'fade' });
    },

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'Three hundred and seventy thousand years. The plasma glows orange, like the inside of a flame. Lin cannot see further than a few steps.');
      await g.say('Lin', 'It\'s like fog. The light keeps bouncing off the free electrons.');
    },

    hotspots: [
      {
        name: 'Trapped photon', x: 718, y: 300, w: 84, h: 60, round: true,
        look: 'A photon that cannot get anywhere.',
        async onClick(g) {
          if (!g.flag('rekGeloest')) return g.dialogue('photonRek');
          if (!g.flag('rekHaltung')) return g.dialogue('photonFrei');
          return g.say('Photon', 'Come with me.');
        },
      },
      {
        name: 'Electron', x: 620, y: 180, w: 40, h: 40, round: true,
        visible: (g) => !g.flag('rekGeloest'),
        look: 'A free electron, circling a proton without settling down.',
        async onClick(g) {
          if (await leiter(g)) {
            g.flag('rekGeloest', true);
            g.redraw();
            await g.say('', 'All around Lin, electrons settle into atoms. The fog lifts. For the first time, she can see far – very far.');
            await g.say('Lin', 'The universe just became transparent.');
          }
        },
      },
      {
        name: 'Proton', x: 500, y: 240, w: 40, h: 40, round: true,
        visible: (g) => !g.flag('rekGeloest'),
        look: 'A proton, waiting for its electron.',
        onClick: (g) => g.say('Lin', 'The electron keeps getting knocked away before it can settle. Maybe I can help it.'),
      },
      {
        name: 'Lin', x: 180, y: 210, w: 85, h: 222,
        look: 'Still here.',
      },
    ],
  };
})();
