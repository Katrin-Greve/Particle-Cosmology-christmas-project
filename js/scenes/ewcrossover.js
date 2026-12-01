/*
 * Szene 3: Elektroschwacher Crossover – PLATZHALTER.
 */
(function () {
  'use strict';

  GAME.scenes.ewcrossover = {
    devItems: ['thermometer'],
    placeholder: true,
    title: 'Electroweak crossover',
    epoch: { T: '~160 GeV', t: '~10<sup>−11</sup> s', logT: 2.2 },
    background: () => GAME.art.baustelle('Electroweak crossover', 'This room is still under construction.'),

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'The universe has cooled to about 160 GeV. The Higgs field is about to switch on.');
      await g.say('', 'The story continues here soon.');
    },

    hotspots: [
      { name: 'Lin', x: 185, y: 270, w: 80, h: 160, look: 'I\'m still here.' },
    ],
  };
})();
