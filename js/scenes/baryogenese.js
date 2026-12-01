/*
 * Szene 2: Baryogenese – PLATZHALTER.
 * Idee: Sakharov-Bedingungen als drei Schlüssel. Wird entworfen, sobald die Notizen zu Kap. 8 da sind.
 */
(function () {
  'use strict';

  GAME.scenes.baryogenese = {
    title: 'Baryogenesis',
    epoch: { T: 'high (depends on the mechanism)', t: '≪ 10<sup>−11</sup> s' },
    background: () => GAME.art.baustelle('Baryogenesis', 'This room is still under construction.'),

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'The plasma has cooled. Particles and antiparticles are created and annihilate, everywhere, in almost equal numbers.');
      await g.say('Lin', 'Almost. If the numbers were exactly equal, there would be nothing later – no stars, no people. No lecture hall.');
      await g.say('', 'The story continues here soon.');
    },

    hotspots: [
      { name: 'Lin', x: 185, y: 270, w: 80, h: 160, look: 'I\'m still here.' },
    ],
  };
})();
