/*
 * Szene 0: Hörsaal KP 304, Mittwoch früh.
 *
 * Hintergrund: Lin ist erschöpft. Sie liebt Physik, aber der Konkurrenzdruck um wenige
 * Stellen, das Karrieresystem und die Unsicherheit durch KI zermürben sie.
 *
 * Ablauf:
 *  1. Lin kann sich nicht konzentrieren. Ben (Mitbewerber auf dieselbe Stelle) bietet Kaffee an.
 *     → Haltungsentscheidung 1 (wut / klug / herz)
 *  2. Dozentin erklärt das metastabile EW-Vakuum und stellt eine Frage an den Hörsaal.
 *     → Haltungsentscheidung 2
 *  3. Thermometer vom Pult nehmen (zeigt 2.725 K).
 *  4. Neben Lin nukleiert eine Vakuumblase → anklicken → Inflation.
 *  Optional: Handy (Bewerbungsbestätigung, KI-Schlagzeile).
 *
 * Spieltexte auf Englisch (Entwürfe – werden noch gemeinsam überarbeitet).
 */
(function () {
  'use strict';

  // Prüft nach jeder Aktion, ob die Blase erscheinen soll.
  async function vielleichtBlase(g) {
    if (g.flag('erklaert') && g.has('thermometer') && !g.flag('blase')) {
      g.flag('blase', true);
      g.redraw();
      await g.wait(500);
      await g.say('', 'Right next to Lin, the air begins to shimmer, as if space itself were folding.');
      await g.say('Lecturer', '… so, reassuringly: nothing will happen within our lifetimes.');
      await g.say('Lin', 'Nobody else notices. Of course not.');
    }
  }

  // ---------- Ben ----------
  GAME.dialogues.ben = {
    start: {
      speaker: 'Ben',
      text: 'Here, I got two. You look like you want one too.',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Ben. It\'s eight a.m. I slept three hours, my cover letter has fourteen versions, and you\'re applying for the same position. Just give me the coffee.', tend: 'wut', next: 'wut' },
        { text: 'Thanks. Say – did you get why the top mass matters so much here?', tend: 'klug', next: 'klug' },
        { text: 'Thanks. And you? You don\'t exactly look well-rested either.', tend: 'herz', next: 'herz' },
      ],
    },
    wut: {
      speaker: 'Ben',
      text: '… Okay. Wow.',
      run: (g) => g.flag('benHaltung', 'wut'),
      next: 'wut2',
    },
    wut2: {
      speaker: '',
      text: 'Ben holds out the cup at arm\'s length.',
      next: 'wut3',
    },
    wut3: {
      speaker: '',
      text: 'Lin takes it. She already feels bad about it. Almost.',
      next: 'ende',
    },
    klug: {
      speaker: 'Ben',
      text: 'A bit. The top quark couples most strongly to the Higgs. Its loop contributions drag λ down at high energies – the heavier the top, the earlier λ turns negative.',
      run: (g) => g.flag('benHaltung', 'klug'),
      next: 'klug2',
    },
    klug2: {
      speaker: 'Lin',
      text: 'So the stability of the whole vacuum hangs on a single particle.',
      next: 'klug3',
    },
    klug3: {
      speaker: 'Ben',
      text: 'Like our position hangs on a single reference letter.',
      next: 'klug4',
    },
    klug4: {
      speaker: 'Lin',
      text: 'Then I\'ll ask how close we are to the edge.',
      next: 'ende',
    },
    herz: {
      speaker: 'Ben',
      text: 'I was up until three. Cover letter. For the same position as you. I wrote “passionate” four times.',
      run: (g) => g.flag('benHaltung', 'herz'),
      next: 'herzA',
    },
    herzA: {
      speaker: 'Lin',
      text: 'Five, for me.',
      next: 'herz2',
    },
    herz2: {
      speaker: 'Lin',
      text: 'Whatever happens – let\'s get lunch afterwards. The two of us, not our applications.',
      next: 'herz3',
    },
    herz3: {
      speaker: 'Ben',
      text: 'Deal.',
      next: 'ende',
    },
    ende: {
      speaker: '',
      text: 'The coffee is hot and starting to kick in.',
      run: (g) => { g.flag('kaffee', true); g.flag('wach', true); g.redraw(); },
      next: 'end',
    },
  };

  // ---------- Dozentin ----------
  GAME.dialogues.dozent = {
    start: {
      speaker: 'Lecturer',
      text: 'If we let the Higgs self-coupling λ run with the energy scale, it turns negative at very large field values – depending on the top mass.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'What does it mean when λ turns negative?', next: 'negativ', once: true },
        { text: 'Then why do we still exist?', next: 'tunneln', once: true },
        { text: 'How close are we to the stability boundary?', next: 'grenze', once: true,
          if: (g) => g.flag('benHaltung') === 'klug' },
        { text: 'What is a critical bubble?', next: 'blase', once: true, if: (g) => g.flag('erklaert') },
        { text: '(Keep listening.)', next: 'end' },
      ],
    },
    negativ: {
      speaker: 'Lecturer',
      text: 'Then the potential drops below our minimum at large field values. We are only sitting in a local valley. Our vacuum is <b>metastable</b>.',
      next: 'menu',
    },
    grenze: {
      speaker: 'Lecturer',
      text: 'Surprisingly close. With the measured top mass and strong coupling we sit in the metastable region – not far from the stability boundary. Small shifts in the measurements change the picture noticeably.',
      next: 'menu',
    },
    tunneln: {
      speaker: 'Lecturer',
      text: 'To reach the deeper valley, the field would have to <b>tunnel</b> through a potential barrier. Somewhere, a bubble of the new vacuum would have to form spontaneously.',
      next: 'tunneln2',
    },
    tunneln2: {
      speaker: 'Lecturer',
      text: 'This process is exponentially suppressed. The probability for such a tunnelling event anywhere in our Hubble volume within one Hubble time is roughly 10<sup>−330</sup>.',
      next: 'frage',
    },
    frage: {
      speaker: 'Student',
      text: 'And why do we calculate this if it never happens anyway?',
      next: 'frage2',
    },
    frage2: {
      speaker: 'Lecturer',
      text: 'Good question. Would anyone like to answer?',
      next: 'frage3',
    },
    frage3: {
      speaker: '',
      text: 'Her gaze comes to rest on Lin.',
      next: 'antwort',
    },
    antwort: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: '(louder than planned) So we have one more paper. For the application. For the position that doesn\'t exist.', tend: 'wut', next: 'a_wut' },
        { text: 'Because the lifetime depends sensitively on the top mass and the couplings. It tests the Standard Model up to enormous energies.', tend: 'klug', next: 'a_klug' },
        { text: 'Because we want to know what ground we are standing on. Even if it holds.', tend: 'herz', next: 'a_herz' },
      ],
    },
    a_wut: {
      speaker: 'Lecturer',
      text: '… That is unfortunately not entirely wrong. But I hope it is not the only reason.',
      next: 'a_wut2',
    },
    a_wut2: {
      speaker: '',
      text: 'Twenty heads turn towards Lin. Ben takes notes very attentively.',
      next: 'thermo',
    },
    a_klug: {
      speaker: 'Lecturer',
      text: 'Exactly. A question that never becomes practical still puts real measurements to the test.',
      next: 'a_klug2',
    },
    a_klug2: {
      speaker: 'Lecturer',
      text: 'And it is the only calculation where 10<sup>−330</sup> is good news.',
      next: 'thermo',
    },
    a_herz: {
      speaker: 'Lecturer',
      text: 'That may be the best reason. Curiosity doesn\'t have to justify itself.',
      next: 'a_herz2',
    },
    a_herz2: {
      speaker: 'Lecturer',
      text: 'Except in a grant proposal.',
      next: 'thermo',
    },
    thermo: {
      speaker: 'Lecturer',
      text: 'Oh – and feel free to take a look at the thermometer on the desk up front. It doesn\'t measure the temperature of this room.',
      run: (g) => g.flag('erklaert', true),
      next: 'menu',
    },
    blase: {
      speaker: 'Lecturer',
      text: 'A bubble gains energy from its volume and has to pay for its wall. Below a <b>critical radius</b> it collapses – above it, it grows, almost at the speed of light.',
      next: 'menu',
    },
  };

  GAME.scenes.hoersaal = {
    title: 'Lecture hall KP 304 · Wednesday, 8:32 a.m.',
    epoch: { T: '2.725 K', t: '13.8 billion years', logT: -12.63 }, // 2.725 K ≈ 2.35 × 10^-13 GeV
    background: (g) => GAME.art.hoersaal(g),

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'Wednesday, 8:32 a.m. Lecture hall KP 304. Outside, it is still dark.');
      await g.say('', 'Lin got three hours of sleep. At four in the morning she sent off her application. One PhD position. Over seventy applications.');
      await g.say('Lecturer', '… which brings us to the real question: is our vacuum stable?');
      await g.say('Lin', 'Focus, Lin. This is the reason you do physics.');
      await g.say('', 'Left click: use or talk. Right click: look.');
    },

    hotspots: [
      {
        name: 'Lecturer', x: 438, y: 210, w: 90, h: 232,
        look: 'She explains it as if nothing were more natural than discussing the end of the universe at eight in the morning.',
        async onClick(g) {
          if (!g.flag('wach')) {
            await g.say('Lin', 'The words rush past me. I can barely keep my eyes open.');
            return;
          }
          await g.dialogue('dozent');
          await vielleichtBlase(g);
        },
      },
      {
        name: 'Blackboard', x: 278, y: 95, w: 170, h: 204,
        look: 'A potential with a small dip – labelled “us”. Beyond it, the curve drops steeply.',
      },
      {
        name: 'Notes on the board', x: 600, y: 105, w: 209, h: 163,
        look: '“λ(φ) < 0 ?! – metastable – P ~ 10^(−330) → (almost) never happens”',
      },
      {
        name: 'Window', x: 10, y: 0, w: 170, h: 340,
        look: 'Still dark over Münster. At least it isn\'t raining for once.',
      },
      {
        name: 'Clock', x: 847, y: 73, w: 90, h: 90, round: true,
        look: '8:32 a.m.',
      },
      {
        name: 'Ben', x: 105, y: 360, w: 95, h: 92,
        look: 'Ben. We started our studies together. Now we\'re applying for the same position.',
        async onClick(g) {
          if (!g.flag('kaffee')) return g.dialogue('ben');
          const h = g.flag('benHaltung');
          if (h === 'wut') {
            await g.say('Lin', 'He takes notes without looking up. Maybe I was too harsh.');
            return g.say('Lin', 'Or maybe not. No – I was.');
          }
          if (h === 'herz') return g.say('Ben', 'Lunch, right? Don\'t forget.');
          return g.say('Ben', 'If you find out how close we are to the edge, let me know.');
        },
      },
      {
        name: 'Phone', x: 255, y: 456, w: 32, h: 26,
        look: 'My phone. The screen is lit.',
        async onClick(g) {
          await g.say('', 'An email: “Thank you for your application. Due to the large number of applications (over 70), we ask for your patience.”');
          await g.say('', 'Below it, a push notification: “AI system does in one night what takes PhD students years.”');
          await g.say('Lin', 'Oof.');
          await g.say('', 'Lin turns the phone over and places it face down on the bench.');
        },
      },
      {
        name: 'Lin', x: 295, y: 360, w: 75, h: 92,
        async onClick(g) {
          if (!g.flag('wach')) return g.say('Lin', 'When did I last calculate something just out of curiosity?');
          return g.say('Lin', 'The coffee helps. A little.');
        },
        look: 'Lin. Exhausted, but still here.',
      },
      {
        name: 'Thermometer', x: 680, y: 300, w: 70, h: 45,
        visible: (g) => !g.flag('thermometerGenommen'),
        look: 'An old thermometer on the desk. The scale looks strange.',
        async onClick(g) {
          if (!g.flag('erklaert')) return g.say('Lin', 'A thermometer on the desk. I can\'t just walk up there in the middle of the lecture.');
          g.flag('thermometerGenommen', true);
          g.give('thermometer');
          g.redraw();
          g.setThermo('2.725 K', '13.8 billion years', { flash: true, logT: -12.63 });
          await g.say('', 'Lin walks to the front and picks up the thermometer. It is cold.');
          await g.say('', 'The lecturer nods at her, as if this were completely normal.');
          await g.say('Lin', '2.725 kelvin. The temperature of the cosmic microwave background. And below it: 13.8 billion years.');
          await g.say('Lin', 'It doesn\'t measure the temperature in this room. It measures the time and temperature of the universe.');
          await vielleichtBlase(g);
        },
      },
      {
        name: 'Desk', x: 537, y: 330, w: 347, h: 118,
        look: 'The lecturer\'s desk. Notes, chalk, a laptop. And a sticky note: “6 reference letters by Friday!!”',
      },
      {
        name: 'Shimmering bubble', x: 373, y: 383, w: 64, h: 64, round: true,
        visible: (g) => g.flag('blase') && !g.flag('gesprungen'),
        look: 'A sphere of light. Its wall is sharp as an edge.',
        async onClick(g) {
          const c = await g.choose('Lin', 'The bubble pulses. It hasn\'t shrunk.', [
            'Reach out.',
            'Step back.',
          ]);
          if (c === 1) return g.say('Lin', 'If it were smaller than the critical radius, it would collapse. It doesn\'t.');
          await g.say('Lin', 'Larger than the critical radius. It\'s growing – and it\'s taking me with it.');
          g.flag('gesprungen', true);
          await g.goto('inflation', { transition: 'bubble', x: 405, y: 415 });
        },
      },
    ],
  };
})();
