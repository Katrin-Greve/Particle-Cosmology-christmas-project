/*
 * Szene 4: WIMP-Freeze-out (~ein paar GeV). (Spieltexte auf Englisch, Entwürfe.)
 *
 * Physik (Notizen Kap. 6, Gl. 6.20–6.25):
 *  - Freeze-out, wenn Γ = n⟨σv⟩ unter H fällt; T_fo ≈ m/L, L ≈ 24
 *  - Ω ∝ L / ⟨σv⟩ – hängt vor allem vom Wirkungsquerschnitt ab, nur logarithmisch von der Masse
 *  - Referenz: m = 100 GeV, σ = 1/3 × 10^-8 GeV^-2, g* = 106.75 → L ≈ 24, Ω ≈ 0.26 („WIMP-Wunder“)
 *  Minispiel-Modell: Ω = 0.26 · (σ0/σ) · (L/24), L = 24 + ln((m/100 GeV)(σ/σ0)).
 *
 * Ablauf: einsamer WIMP → Dialog (warum findet er keine Partner mehr?) → Minispiel „Freeze-out“
 *         (σ und m einstellen, bis Ω ≈ 0.26) → Haltungsentscheidung.
 */
(function () {
  'use strict';

  const SIGMA0 = 1 / 3 * 1e-8; // GeV^-2
  const GEV2_TO_CM3S = 0.3894e-27 * 3e10; // 1 GeV^-2 → cm²·c

  function omega(sigma, m) {
    const L = 24 + Math.log((m / 100) * (sigma / SIGMA0));
    return { L, om: 0.26 * (SIGMA0 / sigma) * (L / 24), Tfo: m / L };
  }

  function freezeOut(g) {
    return g.overlay((root, finish) => {
      root.innerHTML = `
        <h2>${GAME.t('Freeze-out', 'Ausfrieren')}</h2>
        <p>${GAME.t(`The WIMPs stop annihilating once their rate Γ = n⟨σv⟩ drops below the Hubble rate H.
           Whatever is left then stays – forever. Today, dark matter makes up <b>Ω ≈ 0.26</b> of the universe.
           Choose the WIMP mass and annihilation cross section so that exactly that much is left over.`,
           `Die WIMPs hören auf zu annihilieren, sobald ihre Rate Γ = n⟨σv⟩ unter die Hubble-Rate H fällt.
           Was dann übrig ist, bleibt – für immer. Heute macht Dunkle Materie <b>Ω ≈ 0,26</b> des Universums aus.
           Wähle WIMP-Masse und Annihilations-Wirkungsquerschnitt so, dass genau so viel übrig bleibt.`)}</p>
        <div class="overlay-row"><span style="min-width:150px">${GAME.t('cross section σ', 'Wirkungsquerschnitt σ')}</span>
          <input id="s" type="range" min="-11" max="-6" step="0.05" value="-10"></div>
        <div class="overlay-row"><span class="val" id="sval"></span></div>
        <div class="overlay-row"><span style="min-width:150px">${GAME.t('WIMP mass m', 'WIMP-Masse m')}</span>
          <input id="m" type="range" min="1" max="3" step="0.02" value="2"></div>
        <div class="overlay-row"><span class="val" id="mval"></span></div>
        <div class="overlay-row"><span class="val" id="res" style="font-size:18px"></span></div>
        <p id="msg" style="min-height:2.9em"></p>
        <button class="overlay-ok" id="ok" disabled>${GAME.t('Freeze out', 'Ausfrieren')}</button>`;
      const $ = (id) => root.querySelector('#' + id);
      const sup = (x) => {
        const e = Math.floor(Math.log10(x));
        return `${num((x / Math.pow(10, e)).toFixed(1))} × 10<sup>${e}</sup>`;
      };
      function update() {
        const sigma = Math.pow(10, +$('s').value);
        const m = Math.pow(10, +$('m').value);
        const r = omega(sigma, m);
        $('sval').innerHTML = `σ ≈ ${sup(sigma)} GeV<sup>−2</sup> &nbsp;(⟨σv⟩ ≈ ${sup(sigma * GEV2_TO_CM3S)} cm³/s)`;
        $('mval').innerHTML = GAME.t(`m ≈ ${m.toFixed(0)} GeV &nbsp;→ freeze-out at T ≈ m/${r.L.toFixed(0)} ≈ ${r.Tfo.toFixed(1)} GeV`,
          `m ≈ ${m.toFixed(0)} GeV &nbsp;→ Ausfrieren bei T ≈ m/${r.L.toFixed(0)} ≈ ${num(r.Tfo.toFixed(1))} GeV`);
        $('res').innerHTML = `Ω<sub>DM</sub> ${GAME.t('today', 'heute')} ≈ ${r.om < 100 ? num(r.om.toFixed(2)) : sup(r.om)}`;
        const ok = r.om > 0.22 && r.om < 0.30;
        $('ok').disabled = !ok;
        $('msg').innerHTML = GAME.tr(ok
          ? 'That is the observed amount. Notice: changing the mass barely matters – the cross section decides.'
          : r.om >= 0.30
            ? 'Too much dark matter: with a small cross section the WIMPs stop annihilating too early.'
            : 'Too little: with a large cross section they keep annihilating for longer, and almost nothing is left.');
      }
      $('s').addEventListener('input', update);
      $('m').addEventListener('input', update);
      $('ok').addEventListener('click', () => finish(true));
      update();
    });
  }

  GAME.dialogues.wimp = {
    start: {
      speaker: 'WIMP',
      text: 'A moment ago I could find a partner anywhere. We met, we annihilated, new pairs appeared. Now … I keep looking and there is nobody.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Why can\'t you find anyone anymore?', next: 'warum', once: true },
        { text: 'Why don\'t new pairs appear?', next: 'neu', once: true },
        { text: 'How many of you will be left?', next: 'spiel', if: (g) => !g.flag('wimpGeloest') },
        { text: '(Leave.)', next: 'end' },
      ],
    },
    warum: {
      speaker: 'WIMP',
      text: 'There are fewer of us every moment, and space keeps stretching. My chance to meet someone, n⟨σv⟩, is now smaller than the Hubble rate.',
      next: 'menu',
    },
    neu: {
      speaker: 'WIMP',
      text: 'The plasma is only a few GeV warm. I weigh about a hundred. There is simply not enough energy around to make new ones like me.',
      next: 'menu',
    },
    spiel: {
      run: async (g) => { if (await freezeOut(g)) g.flag('wimpGeloest', true); g.redraw(); },
      next: (g) => (g.flag('wimpGeloest') ? 'danach' : 'menu'),
    },
    danach: {
      speaker: 'WIMP',
      text: 'So this is it. The ones who are left now stay. Forever, apparently.',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Then stop waiting for someone to come back. The universe moved on without asking you.', tend: 'wut', next: 'a_wut' },
        { text: 'You\'re not just left over – you\'re about a quarter of the universe. Without you, galaxies wouldn\'t form in time.', tend: 'klug', next: 'a_klug' },
        { text: 'I\'ll sit with you for a while. Being left over isn\'t the same as being forgotten.', tend: 'herz', next: 'a_herz' },
      ],
    },
    a_wut: { speaker: 'WIMP', text: 'It never asks, does it.', next: 'ende' },
    a_klug: { speaker: 'WIMP', text: 'A quarter. I did not know that.', next: 'ende' },
    a_herz: { speaker: '', text: 'Lin sits down next to the WIMP. For a while, neither of them says anything.', next: 'ende' },
    ende: { run: (g) => g.flag('wimpHaltung', true), next: 'end' },
  };

  GAME.scenes.wimp = {
    devItems: ['thermometer'],
    title: 'WIMP freeze-out',
    epoch: { T: '~4 GeV', t: '~10<sup>−7</sup> s', logT: 0.6 },
    background: (g) => GAME.art.wimp(g),

    canCool: (g) => g.flag('wimpHaltung'),
    notYet: 'Not yet. Someone here is waiting for an answer.',
    async onCool(g) {
      await g.say('', 'Lin turns the thermometer. The plasma cools towards a few hundred MeV.');
      await g.goto('qcd', { transition: 'fade' });
    },

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'A few GeV. All around Lin, pairs of heavy particles meet and annihilate in small flashes. Fewer and fewer.');
      await g.say('Lin', 'Dark matter. If it\'s made of WIMPs, this is when they stop disappearing.');
    },

    hotspots: [
      {
        name: 'Lonely WIMP', x: 470, y: 282, w: 100, h: 92, round: true,
        look: 'A heavy, quiet particle. It keeps looking around.',
        async onClick(g) {
          if (g.flag('wimpHaltung')) return g.say('WIMP', 'I will still be here in 13.8 billion years. Holding galaxies together.');
          return g.dialogue('wimp');
        },
      },
      {
        name: 'Annihilating pairs', x: 370, y: 50, w: 560, h: 220,
        look: 'WIMPs and anti-WIMPs, meeting and vanishing.',
        onClick: (g) => g.say('Lin', g.flag('wimpGeloest') ? 'Almost no flashes anymore.' : 'Every flash is a pair that found each other – and vanished.'),
      },
      {
        name: 'Lin', x: 180, y: 210, w: 85, h: 222,
        look: 'Still here.',
      },
    ],
  };
})();
