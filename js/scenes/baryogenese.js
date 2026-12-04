/*
 * Szene 2: Baryogenese. (Spieltexte auf Englisch, Entwürfe.)
 *
 * Physik (Folien Vorlesung 15, Kap. 8.1):
 *  - Baryonenasymmetrie ηB ≈ 6.1 × 10^-10; nach Inflation ist ηB = 0 → es braucht Baryogenese
 *  - Sakharov: (1) B-Verletzung, (2) C- und CP-Verletzung, (3) Abweichung vom Gleichgewicht
 *  - SM: (1) Sphaleronen verletzen B+L (erhalten B−L), (2) C maximal verletzt, CP nur schwach (CKM),
 *        (3) nur bei FOPT – aber EW-Crossover (Higgs zu schwer) → neue Physik nötig
 *  - Lösung im Spiel: Leptogenese (Standardszenario, in den Folien bisher nur erwähnt):
 *    schweres rechtshändiges Neutrino N zerfällt außerhalb des Gleichgewichts und CP-verletzend
 *    → Antileptonüberschuss (L < 0, also B−L > 0) → Sphaleronen: B = 28/79 (B−L) ≈ ein Drittel, positiv.
 *    (Vorzeichen wichtig: ein Leptonüberschuss würde zu Antibaryonen führen.)
 *
 * Ablauf:
 *  1. Lin bekommt „Sakharov's list“ (Inventar, Rechtsklick zeigt den Stand).
 *  2. Sphaleron (Quiz: was bleibt erhalten? → B − L), CP-Spiegel (CKM zu schwach),
 *     Higgs (kein Phasenübergang erster Ordnung) → SM reicht nicht.
 *  3. Das schwere Neutrino N erscheint, erklärt sich, zerfällt → Gegenstand „Lepton excess“.
 *  4. Lepton excess auf das Sphaleron anwenden → Waage kippt um ~1 zu einer Milliarde.
 *  5. Waage ansehen → Haltungsentscheidung. Thermometer frei → EW-Crossover.
 */
(function () {
  'use strict';

  async function vielleichtN(g) {
    if (g.flag('s1') && g.flag('s2sm') && g.flag('s3sm') && !g.flag('nDa')) {
      g.flag('nDa', true);
      g.redraw();
      await g.wait(400);
      await g.say('', 'Something heavy drifts in from the edge of the plasma – a particle Lin does not recognise.');
      await g.say('Lin', 'That\'s not in the Standard Model.');
    }
  }

  // ---------- Sphaleron ----------
  GAME.dialogues.sphaleron = {
    start: {
      speaker: 'Sphaleron',
      text: 'I live on the ridges between the vacua of the weak force. When it is hot enough, I can hop from one valley to the next.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'What happens when you hop?', next: 'hop', once: true },
        { text: 'So you can make more matter than antimatter?', next: 'quiz', if: (g) => g.flag('s1a') && !g.flag('s1') },
        { text: '(Leave.)', next: 'end' },
      ],
    },
    hop: {
      speaker: 'Sphaleron',
      text: 'Each hop creates or destroys three baryons and three leptons at once – one per generation. Baryon number is not sacred to me.',
      run: (g) => g.flag('s1a', true),
      next: 'menu',
    },
    quiz: {
      speaker: 'Sphaleron',
      text: 'Think about it. I always change B and L together, by the same amount. So what do I leave unchanged?',
      next: 'quizwahl',
    },
    quizwahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'B + L', next: 'falsch1' },
        { text: 'B − L', next: 'richtig' },
        { text: 'Nothing at all', next: 'falsch2' },
      ],
    },
    falsch1: { speaker: 'Sphaleron', text: 'No – B + L is exactly what I change.', next: 'quiz' },
    falsch2: { speaker: 'Sphaleron', text: 'Then I would not be very interesting.', next: 'quiz' },
    richtig: {
      speaker: 'Sphaleron',
      text: 'Right. I conserve B − L. If B − L is zero, I can only wash an asymmetry out, never create one. Bring me a nonzero B − L – an asymmetry between leptons and antileptons, for example – and I will turn part of it into a baryon asymmetry.',
      run: (g) => g.flag('s1', true),
      next: 'end',
    },
  };

  // ---------- Higgs ----------
  GAME.dialogues.higgs = {
    start: {
      speaker: 'Higgs',
      text: 'Not yet. Right now my field is zero everywhere. I will only switch on much later, around 160 GeV.',
      next: 'frage',
    },
    frage: {
      speaker: 'Lin',
      text: 'Could you do it with bubbles? Like in the lecture – a first-order phase transition would push the plasma out of equilibrium.',
      next: 'antwort',
    },
    antwort: {
      speaker: 'Higgs',
      text: 'With a much lighter Higgs, perhaps. But I weigh 125 GeV – more than the W boson. For me it is a smooth crossover. No bubbles, no departure from equilibrium.',
      run: (g) => g.flag('s3sm', true),
      next: 'lin',
    },
    lin: {
      speaker: 'Lin',
      text: 'So the Standard Model can\'t give me condition three.',
      next: 'end',
    },
  };

  // ---------- Schweres Neutrino N ----------
  GAME.dialogues.n = {
    start: {
      speaker: 'N',
      text: 'I am not in your Standard Model. A heavy right-handed neutrino – if I exist at all.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'What makes you different?', next: 'gg', once: true },
        { text: 'And CP?', next: 'cp', once: true },
        { text: 'What will happen to you?', next: 'zerfall', if: (g) => g.flag('nGG') && g.flag('nCP') },
        { text: '(Leave.)', next: 'end' },
      ],
    },
    gg: {
      speaker: 'N',
      text: 'I am heavy, and I interact only very weakly. Once the universe cools below my mass, I decay more slowly than it expands. I fall out of equilibrium.',
      run: (g) => g.flag('nGG', true),
      next: 'menu',
    },
    cp: {
      speaker: 'N',
      text: 'My couplings are complex. I decay into antileptons a little more often than into leptons. My CP mirror image would do the opposite.',
      run: (g) => g.flag('nCP', true),
      next: 'menu',
    },
    zerfall: {
      speaker: 'N',
      text: 'I will decay. I will leave behind a small excess of antileptons. What happens to it after that is up to the sphaleron.',
      next: 'weg',
    },
    weg: {
      speaker: '',
      text: 'N decays. Where it was, a faint glow remains: a few more antileptons than leptons.',
      run: (g) => { g.flag('nZerfallen', true); g.give('leptonen'); g.redraw(); },
      next: 'lin',
    },
    lin: {
      speaker: 'Lin',
      text: 'Leptogenesis. Now the sphaleron.',
      next: 'end',
    },
  };

  // ---------- Waage: Haltungsentscheidung ----------
  GAME.dialogues.waage = {
    start: {
      speaker: '',
      text: 'The scale has tipped – by about one part in a billion. When the plasma cools, every quark will find its antiquark and both will vanish. Only the excess will remain: everything that will ever be made of matter.',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'A billion pairs wiped out, and one leftover gets to be everything. That\'s not a universe, that\'s a lottery.', tend: 'wut', next: 'a' },
        { text: 'It\'s not luck. This tiny excess is what we still measure today – η ≈ 6 × 10⁻¹⁰ baryons per photon – and it follows from three conditions anyone can check.', tend: 'klug', next: 'a' },
        { text: 'All those pairs will vanish so that the rest of us can exist. Someone should remember them.', tend: 'herz', next: 'a' },
      ],
    },
    a: {
      speaker: '',
      text: 'Lin\'s thermometer begins to glow.',
      run: (g) => g.flag('waageGesehen', true),
      next: 'end',
    },
  };

  GAME.scenes.baryogenese = {
    devItems: ['thermometer'],
    title: 'Baryogenesis',
    epoch: { T: '~10<sup>9</sup> GeV (if leptogenesis)', t: '~10<sup>−25</sup> s', logT: 9 },
    background: (g) => GAME.art.baryogenese(g),

    canCool: (g) => g.flag('waageGesehen'),
    notYet: 'Not yet. Something here still needs my attention.',
    async onCool(g) {
      await g.say('', 'Lin turns the thermometer. The plasma cools and thins out around her.');
      await g.goto('ewcrossover', { transition: 'fade' });
    },

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'The plasma is hot and dense. Particles and antiparticles are created and annihilate, everywhere, in exactly equal numbers.');
      await g.say('Lin', 'Exactly equal. If it stays like that, there will be nothing later – no stars, no people. No lecture hall.');
      await g.say('', 'Lin pulls out her notebook. On the last page: three conditions, copied from a textbook late one night.');
      g.give('sakharov');
      await g.say('', 'Right click on Sakharov\'s list to check what is still missing.');
    },

    hotspots: [
      {
        name: 'Scale', x: 320, y: 195, w: 360, h: 260,
        look: 'Matter on one side, antimatter on the other.',
        async onClick(g) {
          if (!g.flag('asymmetrie')) return g.say('Lin', 'Perfectly balanced. As many quarks as antiquarks.');
          if (!g.flag('waageGesehen')) return g.dialogue('waage');
          return g.say('Lin', 'One part in a billion. You can barely see it.');
        },
      },
      {
        name: 'Sphaleron', x: 120, y: 118, w: 50, h: 50, round: true,
        look: 'A small creature balancing on a ridge between two valleys.',
        async onClick(g) {
          if (g.flag('umgewandelt')) return g.say('Sphaleron', 'I keep hopping. As long as it is hot enough.');
          await g.dialogue('sphaleron');
          await vielleichtN(g);
        },
        onUse: {
          async leptonen(g) {
            if (!g.flag('s1')) return g.say('Sphaleron', 'What would you like me to do with that?');
            g.take('leptonen');
            await g.say('Sphaleron', 'More antileptons than leptons – so B − L is no longer zero. Now I have something to work with.');
            g.flag('umgewandelt', true);
            g.flag('asymmetrie', true);
            g.redraw();
            await g.say('', 'The sphaleron hops, again and again. Each hop turns antileptons into baryons. In the end, about a third of the B − L asymmetry shows up as an excess of baryons over antibaryons.');
            await g.say('', 'Slowly, almost invisibly, the scale tips.');
          },
        },
      },
      {
        name: 'Potential ridges', x: 30, y: 140, w: 240, h: 90,
        look: 'The vacua of the weak force: many valleys, separated by ridges.',
      },
      {
        name: 'CP mirror', x: 770, y: 90, w: 140, h: 230,
        look: 'A tall mirror. There is a small smudge near the bottom.',
        async onClick(g) {
          await g.say('', 'In the mirror, every particle appears as its antiparticle, and left becomes right.');
          await g.say('Lin', 'If the mirror world behaves exactly like ours, every process that makes a quark has a twin that makes an antiquark. Nothing changes.');
          await g.say('Lin', 'C alone is broken completely by the weak force. But C and P together – CP – are almost perfect. Only this little smudge: the phase in the quark mixing matrix.');
          await g.say('Lin', 'Far too small. The Standard Model doesn\'t have enough CP violation.');
          g.flag('s2sm', true);
          await vielleichtN(g);
        },
      },
      {
        name: 'Higgs', x: 812, y: 412, w: 56, h: 56, round: true,
        look: 'The Higgs. Its field is still zero here.',
        async onClick(g) {
          await g.dialogue('higgs');
          await vielleichtN(g);
        },
      },
      {
        name: 'Heavy neutrino N', x: 640, y: 70, w: 80, h: 80, round: true,
        visible: (g) => g.flag('nDa') && !g.flag('nZerfallen'),
        look: 'Heavy, quiet and very weakly interacting.',
        onClick: (g) => g.dialogue('n'),
      },
      {
        name: 'Lin', x: 220, y: 240, w: 85, h: 222,
        look: 'Still here. Still curious, apparently.',
      },
    ],
  };
})();
