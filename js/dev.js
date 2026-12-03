/*
 * Entwicklungsleiste: links alle Räume, Klick = direkt dorthin springen (Raum startet frisch).
 * Abschalten für die fertige Version: in js/main.js  GAME.DEV = false  setzen.
 */
(function () {
  'use strict';

  // Reihenfolge der Räume im Spiel. Noch nicht gebaute Räume erscheinen ausgegraut.
  GAME.roomOrder = [
    { id: 'hoersaal', label: 'Lecture hall' },
    { id: 'inflation', label: 'Inflation' },
    { id: 'baryogenese', label: 'Baryogenesis' },
    { id: 'ewcrossover', label: 'EW crossover' },
    { id: 'wimp', label: 'WIMP freeze-out' },
    { id: 'qcd', label: 'QCD crossover' },
    { id: 'neutrinos', label: 'Neutrino decoupling' },
    { id: 'bbn', label: 'Nucleosynthesis' },
    { id: 'rekombination', label: 'Recombination' },
    { id: 'cmb', label: 'Last scattering' },
    { id: 'ende', label: 'Ending ✊', tend: 'wut', end: true },
    { id: 'ende', label: 'Ending 🧠', tend: 'klug', end: true },
    { id: 'ende', label: 'Ending ❤️', tend: 'herz', end: true },
    { id: 'ende', label: 'Ending (mixed)', tend: '', end: true },
  ];

  GAME.devPanel = function () {
    document.body.classList.add('dev');
    const nav = document.createElement('nav');
    nav.id = 'devbar';
    nav.innerHTML = '<div class="dev-title">Rooms (dev)</div>';
    GAME.roomOrder.forEach((r, i) => {
      const b = document.createElement('button');
      const scene = GAME.scenes[r.id];
      const placeholder = scene && scene.placeholder;
      b.dataset.room = r.id;
      if (r.end) b.dataset.tend = r.tend || 'mixed';
      b.innerHTML = `<span class="dev-num">${r.end ? '' : i}</span>${r.label}` +
        (!scene ? ' <span class="dev-tag">planned</span>' : placeholder ? ' <span class="dev-tag">stub</span>' : '');
      if (!scene) b.disabled = true;
      else b.addEventListener('click', () => GAME.jump(r.id, r.tend));
      nav.appendChild(b);
    });
    const hint = document.createElement('div');
    hint.className = 'dev-hint';
    hint.textContent = 'Jumping restarts the room.';
    nav.appendChild(hint);
    document.body.appendChild(nav);

    const mark = (id) => nav.querySelectorAll('button').forEach((b) =>
      b.classList.toggle('current', b.dataset.room === id));
    GAME.onSceneChange = mark;
    mark(GAME.currentScene());
  };
})();
