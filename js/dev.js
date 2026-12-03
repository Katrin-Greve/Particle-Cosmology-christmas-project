/*
 * Entwicklermodus: Button „Developer mode“ oben links blendet links die Raumleiste ein/aus.
 * In der Raumleiste: Klick = direkt in den Raum springen (Raum startet frisch).
 * Der Zustand (an/aus) wird im Browser gespeichert.
 * Für die fertige Version: in js/main.js  GAME.DEV = false  setzen → Button und Leiste verschwinden.
 */
(function () {
  'use strict';

  const DEV_KEY = 'lin-cosmo-dev';

  // Reihenfolge der Räume im Spiel. Noch nicht gebaute Räume erscheinen ausgegraut.
  GAME.roomOrder = [
    { id: 'hoersaal', en: 'Lecture hall', de: 'Hörsaal' },
    { id: 'inflation', en: 'Inflation', de: 'Inflation' },
    { id: 'baryogenese', en: 'Baryogenesis', de: 'Baryogenese' },
    { id: 'ewcrossover', en: 'EW crossover', de: 'EW-Crossover' },
    { id: 'wimp', en: 'WIMP freeze-out', de: 'WIMP-Freeze-out' },
    { id: 'qcd', en: 'QCD crossover', de: 'QCD-Crossover' },
    { id: 'neutrinos', en: 'Neutrino decoupling', de: 'Neutrino-Entkopplung' },
    { id: 'bbn', en: 'Nucleosynthesis', de: 'Nukleosynthese' },
    { id: 'rekombination', en: 'Recombination', de: 'Rekombination' },
    { id: 'cmb', en: 'Last scattering', de: 'Letzte Streuung' },
    { id: 'ende', en: 'Ending ✊', de: 'Ende ✊', tend: 'wut', end: true },
    { id: 'ende', en: 'Ending 🧠', de: 'Ende 🧠', tend: 'klug', end: true },
    { id: 'ende', en: 'Ending ❤️', de: 'Ende ❤️', tend: 'herz', end: true },
    { id: 'ende', en: 'Ending (mixed)', de: 'Ende (gemischt)', tend: '', end: true },
  ];

  function setDev(on) {
    document.body.classList.toggle('dev-on', on);
    if (GAME.fitTopbar) GAME.fitTopbar();
    try { localStorage.setItem(DEV_KEY, on ? '1' : '0'); } catch (e) { /* egal */ }
  }

  GAME.devPanel = function () {
    document.body.classList.add('dev');
    const nav = document.createElement('nav');
    nav.id = 'devbar';
    document.body.appendChild(nav);

    function build() {
      nav.innerHTML = `<div class="dev-title">${GAME.t('Rooms', 'Räume')}</div>`;
      GAME.roomOrder.forEach((r, i) => {
        const b = document.createElement('button');
        const scene = GAME.scenes[r.id];
        b.dataset.room = r.id;
        if (r.end) b.dataset.tend = r.tend || 'mixed';
        b.innerHTML = `<span class="dev-num">${r.end ? '' : i}</span>${GAME.t(r.en, r.de)}` +
          (!scene ? ` <span class="dev-tag">${GAME.t('planned', 'geplant')}</span>` : '');
        if (!scene) b.disabled = true;
        else b.addEventListener('click', () => GAME.jump(r.id, r.tend));
        nav.appendChild(b);
      });
      const hint = document.createElement('div');
      hint.className = 'dev-hint';
      hint.textContent = GAME.t('Jumping restarts the room.', 'Ein Sprung startet den Raum neu.');
      nav.appendChild(hint);
      mark(GAME.currentScene());
    }
    const mark = (id) => nav.querySelectorAll('button').forEach((b) =>
      b.classList.toggle('current', b.dataset.room === id));
    GAME.onSceneChange = mark;
    GAME.onLangChange = build;
    build();

    // Button „Developer mode“
    let on = false;
    try { on = localStorage.getItem(DEV_KEY) === '1'; } catch (e) { /* egal */ }
    setDev(on);
    document.getElementById('btn-dev').addEventListener('click', () => {
      setDev(!document.body.classList.contains('dev-on'));
    });
  };

  GAME.noDev = function () {
    document.body.classList.add('no-dev');
  };
})();
