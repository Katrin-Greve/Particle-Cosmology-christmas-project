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

  I.kaffee = {
    name: 'Bens Kaffee',
    icon: icons.kaffee,
    desc: 'Noch warm. Ben wird es mir verzeihen. Hoffentlich.',
  };

  I.becher = {
    name: 'Leerer Becher',
    icon: icons.becher,
    desc: 'Leer. Ich sollte Ben einen neuen ausgeben.',
  };

  I.thermometer = {
    name: 'Thermometer',
    icon: icons.thermometer,
    async onLook(g) {
      const T = document.getElementById('thermo-T').textContent;
      await g.say('Lin', `Es zeigt ${T}. Komisch – nicht die Raumtemperatur, sondern … die Temperatur des Universums?`);
    },
  };
})();
