/*
 * Szene 6: Neutrino-Entkopplung und e±-Annihilation (~1 MeV, ~1 s). (Spieltexte auf Englisch, Entwürfe.)
 *
 * Physik (Notizen Kap. 4):
 *  - Γν ~ G_F² T⁵, H ~ T²/M_Pl → Γ/H ~ (T / T_dec)³, Entkopplung bei T_dec ~ 1 MeV (t ~ 1 s)
 *  - danach e± -Annihilation (T ~ m_e): Entropie geht nur an die Photonen
 *    → Tν/Tγ = (4/11)^(1/3) ≈ 0.71, heute Tν ≈ 1.95 K; Neff ≈ 3.044
 *
 * Ablauf: Neutrinos → Minispiel „Let go“ (T einstellen, bei der Γ = H) → Elektronen/Positronen:
 *         Quiz, wer die Energie bekommt + Temperaturverhältnis → Abschied der Neutrinos (Haltung).
 */
(function () {
  'use strict';

  function entkoppeln(g) {
    return g.overlay((root, finish) => {
      root.innerHTML = `
        <h2>${GAME.t('Let go', 'Loslassen')}</h2>
        <p>${GAME.t(`Apart from gravity, neutrinos only feel the weak force. Their interaction rate falls like Γ ∝ T⁵, the expansion rate only like H ∝ T².
           Cool the universe until the neutrinos can no longer keep up – where Γ = H – and press “Decouple”.`,
           `Abgesehen von der Gravitation spüren Neutrinos nur die schwache Kraft. Ihre Wechselwirkungsrate fällt wie Γ ∝ T⁵, die Expansionsrate nur wie H ∝ T².
           Kühle das Universum ab, bis die Neutrinos nicht mehr mithalten können – dort, wo Γ = H – und drücke „Entkoppeln“.`)}</p>
        <svg viewBox="0 0 800 230" id="plot">
          <line x1="60" y1="200" x2="780" y2="200" stroke="#a49db3"/><line x1="60" y1="10" x2="60" y2="200" stroke="#a49db3"/>
          <text x="420" y="225" fill="#a49db3" font-size="13" text-anchor="middle">${GAME.t('temperature T (log scale, hotter ←)', 'Temperatur T (logarithmisch, heißer ←)')}</text>
          <text x="20" y="105" fill="#a49db3" font-size="13" transform="rotate(-90 20 105)" text-anchor="middle">${GAME.t('rate (log)', 'Rate (log.)')}</text>
          <path id="gam" stroke="#f2a541" stroke-width="3" fill="none"/>
          <path id="hub" stroke="#6fc3df" stroke-width="3" fill="none"/>
          <text x="90" y="30" fill="#f2a541" font-size="14">${GAME.t('Γ ∝ T⁵ (neutrino interactions)', 'Γ ∝ T⁵ (Neutrino-Wechselwirkungen)')}</text>
          <text x="90" y="50" fill="#6fc3df" font-size="14">${GAME.t('H ∝ T² (expansion)', 'H ∝ T² (Expansion)')}</text>
          <line id="cur" y1="10" y2="200" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>
        </svg>
        <div class="overlay-row"><span>10 MeV</span><input id="t" type="range" min="-1" max="1" step="0.02" value="-1"><span>${num('0.1')} MeV</span></div>
        <div class="overlay-row"><span class="val" id="tval"></span><span class="val" id="rval"></span></div>
        <p id="msg" style="min-height:2.9em"></p>
        <button class="overlay-ok" id="ok">${GAME.t('Decouple', 'Entkoppeln')}</button>`;
      const $ = (id) => root.querySelector('#' + id);
      // x-Achse: log10(T/MeV) von +1 (links) bis −1 (rechts)
      const X = (lt) => 60 + (1 - lt) / 2 * 720;
      // y: log-Rate relativ zu H bei 1 MeV; Γ/H = T³ → Γ ~ 5 lt, H ~ 2 lt
      const Y = (v) => 110 - v * 18;
      let dg = '', dh = '';
      for (let lt = 1; lt >= -1.001; lt -= 0.05) {
        dg += (dg ? 'L' : 'M') + X(lt) + ' ' + Y(5 * lt);
        dh += (dh ? 'L' : 'M') + X(lt) + ' ' + Y(2 * lt);
      }
      $('gam').setAttribute('d', dg);
      $('hub').setAttribute('d', dh);
      function update() {
        const lt = -(+$('t').value); // Schieberegler links = heiß
        const T = Math.pow(10, lt);
        $('cur').setAttribute('x1', X(lt)); $('cur').setAttribute('x2', X(lt));
        $('tval').textContent = `T ≈ ${num(T.toFixed(2))} MeV  (t ≈ ${num((1 / (T * T)).toFixed(2))} s)`;
        $('rval').textContent = `Γ / H ≈ ${num(Math.pow(T, 3).toFixed(2))}`;
      }
      $('t').addEventListener('input', () => { $('msg').textContent = ''; update(); });
      $('ok').addEventListener('click', () => {
        const T = Math.pow(10, -(+$('t').value));
        const r = Math.pow(T, 3);
        if (r > 1.6) $('msg').textContent = GAME.tr('Too early: here Γ is still larger than H. The neutrinos still collide often enough to stay in equilibrium.');
        else if (r < 0.6) $('msg').textContent = GAME.tr('Too late: they stopped keeping up a while ago. Find the moment where Γ = H.');
        else finish(true);
      });
      update();
    });
  }

  GAME.dialogues.nu = {
    start: {
      speaker: 'Neutrinos',
      text: 'We still bump into electrons now and then. But every collision takes longer than the last.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Why are you changing colour while you talk?', next: 'osz', once: true },
        { text: 'When will you stop interacting?', next: 'spiel', if: (g) => !g.flag('nuEntkoppelt') },
        { text: '(Leave.)', next: 'end' },
      ],
    },
    osz: {
      speaker: 'Neutrinos',
      text: 'Flavour and mass are not the same thing for us. Each of us is a mix of mass states – so who we are keeps oscillating.',
      next: 'menu',
    },
    spiel: {
      run: async (g) => { if (await entkoppeln(g)) { g.flag('nuEntkoppelt', true); g.redraw(); } },
      next: (g) => (g.flag('nuEntkoppelt') ? 'weg' : 'menu'),
    },
    weg: {
      speaker: '',
      text: 'At about 1 MeV, one second after the beginning, the neutrinos stop colliding. They keep flying – straight on, untouched by anything.',
      next: 'weg2',
    },
    weg2: {
      speaker: 'Lin',
      text: 'The electrons and positrons are still here. They won\'t last much longer either.',
      next: 'end',
    },
  };

  GAME.dialogues.ee = {
    start: {
      speaker: '',
      text: 'The temperature drops towards the electron mass. Electrons and positrons annihilate into photons, pair after pair.',
      next: 'q1',
    },
    q1: {
      speaker: 'Lin',
      text: 'Who gets their energy?',
      next: 'q1w',
    },
    q1w: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'The photons and the neutrinos, equally.', next: 'q1f' },
        { text: 'Only the photons.', next: 'q1r' },
        { text: 'Only the neutrinos.', next: 'q1f' },
      ],
    },
    q1f: { speaker: '', text: 'Not quite. The neutrinos have already decoupled – they no longer exchange energy with anything.', next: 'q1w' },
    q1r: {
      speaker: '',
      text: 'Right. The entropy of the electrons and positrons goes entirely into the photons. The photons are heated, the neutrinos are not.',
      run: (g) => { g.flag('eAnnihiliert', true); g.redraw(); },
      next: 'q2',
    },
    q2: {
      speaker: 'Lin',
      text: 'So afterwards, how warm are the neutrinos compared to the photons?',
      next: 'q2w',
    },
    q2w: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Tν / Tγ = 1', next: 'q2f1' },
        { text: 'Tν / Tγ = (4/11)^(1/3) ≈ 0.71', next: 'q2r' },
        { text: 'Tν / Tγ = (11/4)^(1/3) ≈ 1.40', next: 'q2f2' },
      ],
    },
    q2f1: { speaker: '', text: 'That was true before the annihilation. But the photons just got extra entropy.', next: 'q2w' },
    q2f2: { speaker: '', text: 'The other way round: the photons were heated, so the neutrinos end up colder.', next: 'q2w' },
    q2r: {
      speaker: '',
      text: 'Right. Today the photons are at 2.725 K – and the neutrinos at about 1.95 K. Still out there, everywhere.',
      run: (g) => g.flag('nuTemp', true),
      next: 'end',
    },
  };

  GAME.dialogues.nuAbschied = {
    start: {
      speaker: 'Neutrinos',
      text: 'So that\'s it. We missed the warmth. We\'ll fly on, colder than everyone else, and nobody will ever notice us.',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Then go. Everyone leaves eventually.', tend: 'wut', next: 'a_wut' },
        { text: 'People will notice. Your energy still shows up in the expansion – it\'s why N_eff is about 3.04 and not 0.', tend: 'klug', next: 'a_klug' },
        { text: 'I\'ll remember you were here. Even if you never touch anything again.', tend: 'herz', next: 'a_herz' },
      ],
    },
    a_wut: { speaker: 'Neutrinos', text: 'We know.', next: 'ende' },
    a_klug: { speaker: 'Neutrinos', text: 'Three point zero four. That\'s us. Huh.', next: 'ende' },
    a_herz: { speaker: 'Neutrinos', text: 'Thank you, Lin. Don\'t decouple too, okay?', next: 'ende' },
    ende: { run: (g) => g.flag('nuHaltung', true), next: 'end' },
  };

  GAME.scenes.neutrinos = {
    devItems: ['thermometer'],
    title: 'Neutrino decoupling',
    epoch: (g) => g.flag('eAnnihiliert')
      ? { T: '~0.2 MeV', t: '~30 s', logT: -3.7 }
      : { T: '~1 MeV', t: '~1 s', logT: -3 },
    background: (g) => GAME.art.neutrinos(g),

    canCool: (g) => g.flag('nuHaltung'),
    notYet: 'Not yet. Something here is still unfinished.',
    async onCool(g) {
      await g.say('', 'Lin turns the thermometer. A few minutes pass. Protons and neutrons are drifting around her.');
      await g.goto('bbn', { transition: 'fade' });
    },

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'A few MeV. The plasma is almost bright enough to see. Ghost-like particles slip through everything.');
      await g.say('Lin', 'Neutrinos. One second after the beginning, they let go of everything.');
    },

    hotspots: [
      {
        name: 'Neutrinos', x: 500, y: 120, w: 120, h: 230,
        visible: (g) => !g.flag('nuEntkoppelt'),
        look: 'Three neutrinos. Their colour keeps shifting.',
        onClick: (g) => g.dialogue('nu'),
      },
      {
        name: 'Departing neutrinos', x: 790, y: 120, w: 120, h: 230,
        visible: (g) => g.flag('nuEntkoppelt'),
        look: 'The neutrinos, flying on without touching anything.',
        async onClick(g) {
          if (!g.flag('nuTemp')) return g.say('Neutrinos', 'We can still hear you. Barely.');
          if (!g.flag('nuHaltung')) return g.dialogue('nuAbschied');
          return g.say('Lin', 'They\'re almost gone.');
        },
      },
      {
        name: 'Electrons and positrons', x: 360, y: 60, w: 420, h: 330,
        look: 'Electrons and positrons – still in equilibrium with the photons.',
        async onClick(g) {
          if (!g.flag('nuEntkoppelt')) return g.say('Lin', 'They\'re busy keeping the neutrinos company. For now.');
          if (!g.flag('nuTemp')) return g.dialogue('ee');
          return g.say('Lin', 'Only a tiny excess of electrons is left – one for every proton.');
        },
      },
      {
        name: 'Lin', x: 180, y: 210, w: 85, h: 222,
        look: 'Still here.',
      },
    ],
  };
})();
