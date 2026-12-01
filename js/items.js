/*
 * Gegenstände.
 *   name     – Anzeigename
 *   icon     – SVG/Emoji fürs Inventar
 *   desc     – Text beim Ansehen (Rechtsklick)
 *   onLook   – optional: eigenes Skript statt desc
 *   combine  – { andererGegenstand: async (g) => … }
 */
(function () {
  'use strict';
  const I = GAME.items;
  const icons = GAME.art.icons;

  I.thermometer = {
    name: 'Thermometer',
    icon: icons.thermometer,
    async onLook(g) {
      const T = document.getElementById('thermo-T').textContent;
      await g.say('Lin', `It reads ${T}. Not the temperature of the room – the temperature of the universe.`);
    },
  };
})();
