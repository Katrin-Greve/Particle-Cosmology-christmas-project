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
      await g.say('Lin', `Es zeigt ${T}. Nicht die Temperatur des Raums, sondern die des Universums.`);
    },
  };
})();
