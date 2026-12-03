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
      await g.say('Lin', GAME.t(`It reads ${T}. Not the temperature of the room – the temperature of the universe.`,
        `Es zeigt ${T}. Nicht die Temperatur des Raums – die Temperatur des Universums.`));
    },
  };

  // Baryogenese: Lins Notiz mit den drei Sakharov-Bedingungen. Der Stand hängt an Flags.
  I.sakharov = {
    name: 'Sakharov\'s list',
    icon: icons.sakharov,
    async onLook(g) {
      const f = (n) => g.flag(n);
      const z1 = f('s1') ? '✔ sphalerons (but they conserve B − L)' : '?';
      const z2 = f('nZerfallen') ? '✔ decays of the heavy neutrino N'
        : f('s2sm') ? '✗ Standard Model: far too little CP violation' : '?';
      const z3 = f('nZerfallen') ? '✔ N decays out of equilibrium'
        : f('s3sm') ? '✗ Standard Model: no bubbles, only a crossover' : '?';
      const tr = GAME.tr;
      await g.say('', GAME.t(`<b>Sakharov's conditions for making more matter than antimatter</b><br>
        1. Baryon number violation – ${z1}<br>
        2. C and CP violation – ${z2}<br>
        3. Departure from thermal equilibrium – ${z3}`,
        `<b>Sakharows Bedingungen, um mehr Materie als Antimaterie zu erzeugen</b><br>
        1. Verletzung der Baryonenzahl – ${tr(z1)}<br>
        2. C- und CP-Verletzung – ${tr(z2)}<br>
        3. Abweichung vom thermischen Gleichgewicht – ${tr(z3)}`));
    },
  };

  I.leptonen = {
    name: 'Lepton asymmetry',
    icon: icons.leptonen,
    desc: 'A few more antileptons than leptons, left behind by N. Not baryons – not yet.',
  };
})();
