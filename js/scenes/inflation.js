/*
 * Szene 1: Inflation – PLATZHALTER.
 * Rätsel und Dialoge werden noch gemeinsam entworfen (siehe Design-Dokument).
 */
(function () {
  'use strict';

  GAME.dialogues.inflaton = {
    start: {
      speaker: 'Inflaton',
      text: 'Du bist hier. Das ist ungewöhnlich. Ich rolle – sehr langsam.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: 'Was frage ich?',
      choices: [
        { text: 'Wer bist du?', next: 'wer', once: true },
        { text: 'Warum dehnt sich hier alles so schnell aus?', next: 'warum', once: true },
        { text: 'Wie komme ich nach Hause?', next: 'heim', once: true },
        { text: 'Tschüss.', next: 'end' },
      ],
    },
    wer: {
      speaker: 'Inflaton',
      text: 'Das Inflaton. Ein Skalarfeld auf einem sehr flachen Plateau. Hier gibt es nur mich – kein Plasma, keine Teilchen. Deshalb zeigt dein Thermometer auch nichts an.',
      next: 'menu',
    },
    warum: {
      speaker: 'Inflaton',
      text: 'Solange ich langsam rolle, bleibt meine Energiedichte fast konstant. Wie Vakuumenergie mit w ≈ −1 – dann ist H fast konstant und a(t) wächst exponentiell.',
      next: 'menu',
    },
    heim: {
      speaker: 'Inflaton',
      text: 'Zwischen dir und deinem Hörsaal liegen 13,8 Milliarden Jahre Abkühlung. Der Weg führt durch jede Epoche. (Dieser Raum ist noch im Bau.)',
      next: 'menu',
    },
  };

  GAME.scenes.inflation = {
    title: 'Inflation · ganz am Anfang',
    epoch: { T: '— (kein Plasma)', t: '≪ 10<sup>−11</sup> s' },
    background: (g) => GAME.art.inflation(g),

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'Stille. Kein Licht, keine Teilchen. Nur Raum, der sich unfassbar schnell ausdehnt.');
      await g.say('Lin', 'Wo … bin ich? Und wo ist der Hörsaal?');
      if (g.has('thermometer')) {
        await g.say('Lin', 'Das Thermometer zeigt keine Temperatur an. Als gäbe es hier gar nichts, was warm sein könnte.');
      }
    },

    hotspots: [
      {
        name: 'Kugel auf dem Plateau', x: 595, y: 108, w: 50, h: 50, round: true,
        look: 'Eine leuchtende Kugel auf einem fast flachen Potential.',
        onClick: (g) => g.dialogue('inflaton'),
      },
      {
        name: 'Potential', x: 650, y: 140, w: 290, h: 210,
        look: 'Ein sehr flaches Plateau – und dann geht es steil bergab ins Minimum.',
      },
      {
        name: 'Lin (ich)', x: 185, y: 270, w: 80, h: 160,
        look: 'Ich bin noch da. Irgendwie.',
      },
      {
        name: 'Schild', x: 660, y: 440, w: 250, h: 70,
        look: 'Hier wird noch gebaut.',
      },
    ],
  };
})();
