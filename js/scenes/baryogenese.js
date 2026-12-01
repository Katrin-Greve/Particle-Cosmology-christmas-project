/*
 * Szene 2: Baryogenese – PLATZHALTER.
 * Idee: Sakharov-Bedingungen als drei Schlüssel. Wird entworfen, sobald die Notizen zu Kap. 8 da sind.
 */
(function () {
  'use strict';

  GAME.scenes.baryogenese = {
    title: 'Baryogenese',
    epoch: { T: 'hoch (je nach Mechanismus)', t: '≪ 10<sup>−11</sup> s' },
    background: () => GAME.art.baustelle('Baryogenese', 'Dieser Raum ist noch im Bau.'),

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'Das Plasma ist abgekühlt. Teilchen und Antiteilchen entstehen und vernichten sich, überall, in fast gleicher Zahl.');
      await g.say('Lin', 'Fast. Wenn es genau gleich viele wären, gäbe es später nichts – keine Sterne, keine Menschen. Keinen Hörsaal.');
      await g.say('', 'Hier geht es bald weiter.');
    },

    hotspots: [
      { name: 'Lin', x: 185, y: 270, w: 80, h: 160, look: 'Ich bin noch da.' },
    ],
  };
})();
