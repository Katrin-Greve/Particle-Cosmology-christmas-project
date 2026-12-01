/*
 * Szene 0: Hörsaal KP 304, Mittwoch früh.
 *
 * Ablauf:
 *  1. Lin ist zu müde, um zuzuhören.
 *  2. Kaffee vom schlafenden Ben nehmen und trinken (Kaffee auswählen → auf Lin klicken).
 *  3. Dozent erklärt das metastabile EW-Vakuum (Dialog).
 *  4. Thermometer vom Pult nehmen (zeigt 2,725 K).
 *  5. Neben Lin nukleiert eine Vakuumblase → anklicken → Inflation.
 */
(function () {
  'use strict';

  // Prüft nach jeder Aktion, ob die Blase erscheinen soll.
  async function vielleichtBlase(g) {
    if (g.flag('erklaert') && g.has('thermometer') && !g.flag('blase')) {
      g.flag('blase', true);
      g.redraw();
      await g.wait(400);
      await g.say('', 'Plötzlich flimmert die Luft direkt neben Lin.');
      await g.say('Lin', 'Was … ist das? Eine Seifenblase? Hier drin?');
      await g.say('Dozent', '… also keine Sorge: Innerhalb unserer Lebenszeit passiert da garantiert nichts.');
    }
  }

  GAME.dialogues.dozent = {
    start: {
      speaker: 'Dozent',
      text: 'Lässt man die Higgs-Selbstkopplung λ mit der Energieskala laufen, wird sie – je nach Top-Masse – bei riesigen Feldwerten negativ.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: 'Was frage ich?',
      choices: [
        { text: 'Was heißt das, wenn λ negativ wird?', next: 'negativ', once: true },
        { text: 'Und warum gibt es uns dann noch?', next: 'tunneln', once: true },
        { text: 'Was ist eine kritische Blase?', next: 'blase', once: true, if: (g) => g.flag('erklaert') },
        { text: 'Danke, ich höre weiter zu.', next: 'end' },
      ],
    },
    negativ: {
      speaker: 'Dozent',
      text: 'Dann fällt das Potential bei großen Feldwerten unter unser Minimum. Wir sitzen nur in einem lokalen Tal. Man sagt: Unser Vakuum ist <b>metastabil</b>.',
      next: 'menu',
    },
    tunneln: {
      speaker: 'Dozent',
      text: 'Um ins tiefere Tal zu kommen, müsste das Feld durch einen Potentialwall <b>tunneln</b>. Dazu muss irgendwo spontan eine Blase des neuen Vakuums entstehen.',
      next: 'tunneln2',
    },
    tunneln2: {
      speaker: 'Dozent',
      text: 'Die Rate ist exponentiell unterdrückt. Für unser gesamtes beobachtbares Universum seit dem Urknall kommt man grob auf eine Wahrscheinlichkeit von e<sup>−330</sup>.',
      next: 'tunneln3',
    },
    tunneln3: {
      speaker: 'Lin',
      text: 'Also passiert das praktisch nie.',
      next: 'tunneln4',
    },
    tunneln4: {
      speaker: 'Dozent',
      text: 'Praktisch nie. Wobei „praktisch nie“ nicht ganz dasselbe ist wie „nie“ … Ach, und nehmen Sie ruhig mal das Thermometer vorne vom Pult. Es misst nicht die Raumtemperatur.',
      run: (g) => g.flag('erklaert', true),
      next: 'menu',
    },
    blase: {
      speaker: 'Dozent',
      text: 'Eine Blase gewinnt Energie durch ihr Volumen und zahlt für ihre Wand. Unterhalb eines <b>kritischen Radius</b> fällt sie wieder in sich zusammen – darüber wächst sie, fast mit Lichtgeschwindigkeit.',
      next: 'menu',
    },
  };

  GAME.scenes.hoersaal = {
    title: 'Hörsaal KP 304 · Mittwoch, 8:17 Uhr',
    epoch: { T: '2,725 K', t: '13,8 Mrd. Jahre' },
    background: (g) => GAME.art.hoersaal(g),

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'Mittwoch, 8:17 Uhr. Hörsaal KP 304. Draußen ist es noch stockdunkel.');
      await g.say('Dozent', '… und damit kommen wir zur Frage: Ist unser Vakuum eigentlich stabil?');
      await g.say('Lin', 'Viertel nach acht. Warum muss das frühe Universum immer so früh stattfinden?');
      await g.say('Lin', 'Ich kann kaum die Augen offen halten. Ich brauche dringend Kaffee.');
      await g.say('', 'Tipp: Fahr mit der Maus über den Raum. Linksklick = benutzen/reden, Rechtsklick = ansehen.');
    },

    hotspots: [
      {
        name: 'Dozent', x: 430, y: 225, w: 90, h: 170,
        look: 'Unser Dozent. Er ist um diese Uhrzeit erstaunlich wach.',
        async onClick(g) {
          if (!g.flag('wach')) {
            await g.say('Lin', 'Ich verstehe nur „Vakuum“ und „Lambda“. Erst Kaffee, dann Physik.');
            return;
          }
          await g.dialogue('dozent');
          await vielleichtBlase(g);
        },
      },
      {
        name: 'Tafel', x: 260, y: 40, w: 160, h: 200,
        look: 'Ein Potential mit einer kleinen Mulde – „wir“ – und dahinter geht es steil bergab.',
        async onClick(g) {
          await g.say('Lin', 'V(φ). Unser Vakuum ist nur die kleine Mulde links. Daneben steht: „P ~ e<sup>−330</sup> → passiert (fast) nie“.');
        },
      },
      {
        name: 'Tafelanschrieb', x: 560, y: 50, w: 195, h: 160,
        look: '„λ(φ) < 0 ?! – metastabil – P ~ e^(−330)“',
        async onClick(g) {
          await g.say('Lin', '„Metastabil.“ Klingt wie mein Zustand um diese Uhrzeit.');
        },
      },
      {
        name: 'Fenster', x: 40, y: 60, w: 160, h: 200,
        look: 'Münster im Dezember, kurz nach acht. Dunkel. Und es nieselt bestimmt.',
      },
      {
        name: 'Uhr', x: 814, y: 44, w: 72, h: 72, round: true,
        look: '8:17 Uhr. Die Vorlesung geht noch bis zehn.',
      },
      {
        name: 'Ben', x: 110, y: 365, w: 95, h: 70,
        async onClick(g) {
          if (g.flag('becherZurueck')) return g.say('Lin', 'Ben schläft selig. Er wird nie erfahren, was passiert ist.');
          if (g.flag('kaffeeGenommen')) return g.say('Lin', 'Er hat nichts gemerkt. Er schläft wie ein entkoppeltes Neutrino.');
          return g.say('Lin', 'Ben schläft tief und fest. Neben ihm dampft ein voller Kaffeebecher …');
        },
        look: 'Ben, mein Sitznachbar. Er schläft.',
        onUse: {
          async becher(g) {
            g.take('becher');
            g.flag('becherZurueck', true);
            g.redraw();
            await g.say('Lin', 'Ich stelle ihm den leeren Becher zurück. Das perfekte Verbrechen.');
          },
          async kaffee(g) {
            await g.say('Lin', 'Zurückgeben? Nein. Ich brauche den dringender als er.');
          },
        },
      },
      {
        name: 'Kaffeebecher', x: 208, y: 382, w: 40, h: 44,
        visible: (g) => !g.flag('kaffeeGenommen') || g.flag('becherZurueck'),
        async onClick(g) {
          if (g.flag('becherZurueck')) return g.say('Lin', 'Leer. Beweisstück A.');
          g.flag('kaffeeGenommen', true);
          g.give('kaffee');
          g.redraw();
          await g.say('Lin', 'Entschuldige, Ben. Notfall.');
          await g.say('', 'Tipp: Klick im Inventar auf den Kaffee und dann auf Lin, um ihn zu trinken.');
        },
        look: 'Ein voller, dampfender Kaffee.',
      },
      {
        name: 'Lin (ich)', x: 290, y: 345, w: 90, h: 80,
        async onClick(g) {
          if (!g.flag('wach') && g.has('kaffee')) {
            return g.say('Lin', 'Ich sollte den Kaffee trinken. (Erst den Kaffee im Inventar anklicken, dann mich.)');
          }
          if (!g.flag('wach')) return g.say('Lin', 'Müde. So müde.');
          return g.say('Lin', 'Hellwach. Jetzt kann kommen, was will.');
        },
        onUse: {
          async kaffee(g) {
            g.take('kaffee');
            g.give('becher');
            g.flag('wach', true);
            g.redraw();
            await g.say('', 'Lin trinkt den Kaffee in einem Zug.');
            await g.say('Lin', 'Ahh. Koffein: der einzige Phasenübergang, den ich um acht Uhr verstehe. Jetzt kann ich zuhören.');
          },
        },
      },
      {
        name: 'Thermometer', x: 640, y: 225, w: 90, h: 60,
        visible: (g) => !g.flag('thermometerGenommen'),
        look: 'Ein altes Thermometer auf dem Pult.',
        async onClick(g) {
          if (!g.flag('wach')) return g.say('Lin', 'Da liegt irgendwas auf dem Pult. Zu weit weg für meine müden Beine.');
          g.flag('thermometerGenommen', true);
          g.give('thermometer');
          g.redraw();
          g.setThermo('2,725 K', '13,8 Mrd. Jahre', { flash: true });
          await g.say('Lin', '2,725 Kelvin?! Das ist ja … die Temperatur der kosmischen Hintergrundstrahlung.');
          await g.say('Lin', 'Und darunter steht das Alter des Universums. Was ist das für ein Ding?');
          await vielleichtBlase(g);
        },
      },
      {
        name: 'Pult', x: 570, y: 285, w: 190, h: 80,
        look: 'Das Pult des Dozenten.',
      },
      {
        name: 'Seltsame Blase', x: 398, y: 348, w: 64, h: 64, round: true,
        visible: (g) => g.flag('blase') && !g.flag('gesprungen'),
        look: 'Sie schimmert. Und sie wird größer.',
        async onClick(g) {
          const c = await g.choose('Lin', 'Die Blase schimmert. Sie scheint größer zu werden …', [
            'Berühren.',
            'Lieber nicht.',
          ]);
          if (c === 1) return g.say('Lin', 'Vielleicht verschwindet sie ja von selbst. Wenn sie kleiner als der kritische Radius ist …');
          await g.say('Lin', 'Sie ist größer als der kritische Radius. Sie wächst! Sie –');
          g.flag('gesprungen', true);
          await g.goto('inflation', { transition: 'bubble', x: 430, y: 380 });
        },
      },
    ],
  };
})();
