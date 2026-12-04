/*
 * Szene 7: Urknall-Nukleosynthese (BBN). (Spieltexte auf Englisch, Entwürfe.)
 *
 * Physik (Notizen Kap. 5):
 *  - Neutronen-Freeze-out bei T ≈ 0.75 MeV, n/p ≈ 0.18 ≈ 1/6
 *  - danach Neutronenzerfall, τn ≈ 878 s → n/p sinkt auf ≈ 1/7
 *  - Deuterium-Flaschenhals: zu viele Photonen (η ~ 6 × 10^-10) zerschlagen D, BBN erst bei T ≈ 75 keV, t ≈ 228 s
 *  - fast alle Neutronen landen in ⁴He: Y_p ≈ 2(n/p)/(1 + n/p) ≈ 0.25
 *  Minispiel-Modell: T(t) = 75 keV · √(228 s / t), n/p(t) = 0.18 · e^(−t/878 s).
 *
 * Ablauf: Neutron mit Uhr → Minispiel „Bottleneck“ (Zeitpunkt finden, ab dem Deuterium überlebt)
 *         → Helium → Haltungsentscheidung.
 */
(function () {
  'use strict';

  function flaschenhals(g) {
    return g.overlay((root, finish) => {
      root.innerHTML = `
        <h2>${GAME.t('The deuterium bottleneck', 'Der Deuterium-Flaschenhals')}</h2>
        <p>${GAME.t(`Neutron and proton can fuse into deuterium – the first step towards helium. But there are more than a billion photons
           per baryon, and enough of them have more than the 2.2 MeV binding energy to smash every deuteron apart.
           Meanwhile, the neutrons are decaying. Find the <b>first moment</b> when deuterium survives, and let it form.`,
           `Neutron und Proton können zu Deuterium verschmelzen – dem ersten Schritt zu Helium. Aber auf jedes Baryon kommen mehr als
           eine Milliarde Photonen, und genug davon haben mehr als die 2,2 MeV Bindungsenergie, um jedes Deuteron zu zerschlagen.
           Gleichzeitig zerfallen die Neutronen. Finde den <b>ersten Moment</b>, in dem Deuterium überlebt, und lass es entstehen.`)}</p>
        <div class="overlay-row"><span>1 s</span><input id="t" type="range" min="0" max="3.1" step="0.01" value="1"><span>20 min</span></div>
        <div class="overlay-row"><span class="val" id="tval"></span><span class="val" id="Tval"></span></div>
        <div class="overlay-row"><span class="val" id="np"></span><span class="val" id="dval"></span></div>
        <p id="msg" style="min-height:2.9em"></p>
        <button class="overlay-ok" id="ok">${GAME.t('Let deuterium form', 'Deuterium entstehen lassen')}</button>`;
      const $ = (id) => root.querySelector('#' + id);
      const werte = () => {
        const t = Math.pow(10, +$('t').value);
        const T = 75 * Math.sqrt(228 / t); // keV
        const np = 0.18 * Math.exp(-t / 878);
        return { t, T, np, Y: (2 * np) / (1 + np) };
      };
      function update() {
        const w = werte();
        $('tval').textContent = `t ≈ ${num(w.t < 100 ? w.t.toFixed(1) : w.t.toFixed(0))} s`;
        $('Tval').textContent = `T ≈ ${w.T < 1000 ? w.T.toFixed(0) + ' keV' : num((w.T / 1000).toFixed(2)) + ' MeV'}`;
        $('np').textContent = `n/p ≈ 1/${num((1 / w.np).toFixed(1))}`;
        $('dval').textContent = GAME.tr(w.T > 80 ? 'deuterium: destroyed by photons' : 'deuterium: survives');
      }
      $('t').addEventListener('input', () => { $('msg').textContent = ''; update(); });
      $('ok').addEventListener('click', () => {
        const w = werte();
        if (w.T > 80) {
          $('msg').textContent = GAME.tr('A flash – the deuteron is blasted apart again. Still too many energetic photons. Wait a little longer.');
        } else if (w.T < 65) {
          $('msg').textContent = GAME.tr('Deuterium could have survived earlier – and nature does not wait. Fusion starts as soon as the bottleneck opens. Go back a little.');
        } else {
          root.querySelector('#ok').disabled = true;
          $('msg').innerHTML = GAME.t(`The bottleneck opens. Soon almost every remaining neutron ends up in helium-4.<br>
            Helium mass fraction Y ≈ 2(n/p)/(1 + n/p) ≈ <b>${w.Y.toFixed(2)}</b> with n/p ≈ 1/${(1 / w.np).toFixed(1)} – about a quarter of all ordinary matter.`,
            `Der Flaschenhals öffnet sich. Bald landet fast jedes verbliebene Neutron in Helium-4.<br>
            Helium-Massenanteil Y ≈ 2(n/p)/(1 + n/p) ≈ <b>${num(w.Y.toFixed(2))}</b> mit n/p ≈ 1/${num((1 / w.np).toFixed(1))} – etwa ein Viertel aller gewöhnlichen Materie.`);
          setTimeout(() => finish(true), 2600);
        }
      });
      update();
    });
  }

  GAME.dialogues.neutron = {
    start: {
      speaker: 'Neutron',
      text: 'Ever since the weak interactions froze out, there has been about one of us for every six protons. And we are not stable on our own.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'How long do you have?', next: 'zeit', once: true },
        { text: 'Why don\'t you just fuse with a proton?', next: 'warum', once: true },
        { text: 'Let\'s get you into helium.', next: 'spiel', if: (g) => !g.flag('bbnGeloest') },
        { text: '(Leave.)', next: 'end' },
      ],
    },
    zeit: {
      speaker: 'Neutron',
      text: 'About 878 seconds, on average. A little under fifteen minutes. Then I turn into a proton, an electron and an antineutrino.',
      next: 'menu',
    },
    warum: {
      speaker: 'Neutron',
      text: 'I try. Every time, a photon comes and breaks the deuteron apart. There are just too many of them.',
      next: 'menu',
    },
    spiel: {
      run: async (g) => { if (await flaschenhals(g)) { g.flag('bbnGeloest', true); g.redraw(); } },
      next: (g) => (g.flag('bbnGeloest') ? 'danach' : 'menu'),
    },
    danach: {
      speaker: 'Neutron',
      text: 'Inside helium, I am safe. No clock anymore. But almost a quarter of us ran out of time before the bottleneck opened.',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Fifteen minutes, and then you\'re gone unless you get in somewhere. That\'s just a fixed-term contract.', tend: 'wut', next: 'a_wut' },
        { text: 'Your clock is the reason the universe is a quarter helium and not more. Your lifetime is written into every star.', tend: 'klug', next: 'a_klug' },
        { text: 'You made it. And the ones who didn\'t became protons – they\'re still part of everything.', tend: 'herz', next: 'a_herz' },
      ],
    },
    a_wut: { speaker: 'Neutron', text: 'I don\'t know what a contract is. But it sounds familiar.', next: 'ende' },
    a_klug: { speaker: 'Neutron', text: 'Measure the helium, and you have measured us. I like that.', next: 'ende' },
    a_herz: { speaker: 'Neutron', text: 'I hadn\'t thought of it that way.', next: 'ende' },
    ende: { run: (g) => g.flag('bbnHaltung', true), next: 'end' },
  };

  GAME.scenes.bbn = {
    devItems: ['thermometer'],
    title: 'Big Bang nucleosynthesis',
    epoch: (g) => g.flag('bbnGeloest')
      ? { T: '~75 keV', t: '~4 min', logT: -4.12 }
      : { T: '~0.1–0.7 MeV', t: '~1 s – 4 min', logT: -3.8 },
    background: (g) => GAME.art.bbn(g),

    canCool: (g) => g.flag('bbnHaltung'),
    notYet: 'Not yet. The neutron is running out of time.',
    async onCool(g) {
      await g.say('', 'Lin turns the thermometer – and keeps turning. Minutes become years, years become millennia.');
      await g.say('', 'Nothing much happens for a very long time. The plasma glows, and the light cannot get out.');
      await g.goto('rekombination', { transition: 'fade' });
    },

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'A few seconds after the beginning. Protons and neutrons drift through a flood of photons.');
      await g.say('Lin', 'One of the neutrons is carrying a clock.');
    },

    hotspots: [
      {
        name: 'Neutron', x: 525, y: 225, w: 100, h: 110, round: true,
        visible: (g) => !g.flag('bbnHaltung'),
        look: 'A neutron with a ticking clock.',
        onClick: (g) => g.dialogue('neutron'),
      },
      {
        name: 'Helium', x: 400, y: 270, w: 380, h: 110,
        visible: (g) => g.flag('bbnGeloest'),
        look: 'Helium-4 nuclei. About a quarter of all ordinary matter.',
        onClick: (g) => g.say('Lin', 'Two protons, two neutrons. These nuclei will still be here when the first stars form.'),
      },
      {
        name: 'Protons', x: 350, y: 60, w: 570, h: 160,
        look: 'Protons. Plenty of them.',
        onClick: (g) => g.say('Lin', 'For every proton and neutron, there are more than a billion photons.'),
      },
      {
        name: 'Lin', x: 180, y: 210, w: 85, h: 222,
        look: 'Still here.',
      },
    ],
  };
})();
