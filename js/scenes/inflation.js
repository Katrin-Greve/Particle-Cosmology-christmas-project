/*
 * Szene 1: Inflation.
 *
 * Ablauf:
 *  1. Lin landet in einem leeren, exponentiell wachsenden Raum. Das Thermometer zeigt nichts (kein Plasma).
 *  2. Zwei weit entfernte Regionen A und B sind exakt gleich warm → Horizontproblem.
 *  3. Das Inflaton lässt Lin die Zeit zurückspulen (Minispiel, e-Folds), bis A und B in einen
 *     Hubble-Radius passen → sie waren einmal in kausalem Kontakt.
 *  4. Das Inflaton muss vom Plateau rollen und vergeht dabei → Haltungsentscheidung.
 *  5. Reheating: Plasma entsteht, das Thermometer zeigt eine Temperatur.
 *  6. Klick auf das Thermometer → Universum kühlt ab → Baryogenese.
 *
 * Die Physik zu Kap. 14 wird abgeglichen, sobald die Notizen da sind (Zahl der e-Folds usw.).
 */
(function () {
  'use strict';

  const N_NOETIG = 60; // grobe Zahl der e-Folds, um das Horizontproblem zu lösen

  // ---------- Minispiel: Zeit zurückspulen ----------
  function rueckspulen(g) {
    return g.overlay((root, finish) => {
      root.innerHTML = `
        <h2>Zurückspulen</h2>
        <p>Während der Inflation bleibt der Hubble-Radius – die Größe eines kausal verbundenen Bereichs – fast konstant.
           Abstände dagegen wachsen mit jedem <b>e-Fold</b> um den Faktor e ≈ 2,7.
           Spule die Expansion zurück, bis A und B in denselben kausalen Bereich passen.</p>
        <svg viewBox="0 0 800 260">
          <line x1="20" y1="130" x2="780" y2="130" stroke="#3b2f7a" stroke-width="1.5"/>
          <circle id="hub" cx="400" cy="130" r="70" fill="#6fc3df" fill-opacity=".08"
                  stroke="#6fc3df" stroke-width="2" stroke-dasharray="6 5"/>
          <text x="400" y="225" fill="#6fc3df" font-size="14" text-anchor="middle" font-family="sans-serif">Hubble-Radius</text>
          <g id="ptA"><circle r="11" fill="#f2a541"/><text y="-18" fill="#f3efe6" font-size="14" text-anchor="middle">A</text></g>
          <g id="ptB"><circle r="11" fill="#f2a541"/><text y="-18" fill="#f3efe6" font-size="14" text-anchor="middle">B</text></g>
          <text id="farL" x="26" y="112" fill="#a49db3" font-size="13">◀ weit außerhalb</text>
          <text id="farR" x="774" y="112" fill="#a49db3" font-size="13" text-anchor="end">weit außerhalb ▶</text>
        </svg>
        <div class="overlay-row">
          <span>heute</span>
          <input id="slider" type="range" min="0" max="70" step="1" value="0">
          <span>zurück</span>
        </div>
        <div class="overlay-row">
          <span class="val" id="nval"></span>
          <span class="val" id="dval"></span>
        </div>
        <p id="msg" style="min-height:2.9em"></p>
        <button class="overlay-ok" id="ok" disabled>Verstanden</button>`;

      const $ = (id) => root.querySelector('#' + id);
      const R = 70; // Hubble-Radius in Pixeln

      function fmt(x) {
        if (x >= 1000 || x < 0.01) {
          const e = Math.floor(Math.log10(x));
          return `${(x / Math.pow(10, e)).toFixed(1).replace('.', ',')} · 10<sup>${e}</sup>`;
        }
        return x.toFixed(2).replace('.', ',');
      }
      function update() {
        const N = +$('slider').value;
        // Abstand in Einheiten des Hubble-Radius: e^(N_NOETIG − N)
        const exp = N_NOETIG - N;
        const d = Math.exp(exp);
        const half = Math.min(R * d, 370);
        $('ptA').setAttribute('transform', `translate(${400 - half} 130)`);
        $('ptB').setAttribute('transform', `translate(${400 + half} 130)`);
        const weit = R * d > 370;
        $('farL').style.display = $('farR').style.display = weit ? '' : 'none';
        $('nval').textContent = `${N} e-Folds zurückgespult`;
        $('dval').innerHTML = `Abstand ≈ e<sup>${exp}</sup> ≈ ${fmt(d)} Hubble-Radien`;
        const drin = d < 1;
        $('hub').setAttribute('stroke', drin ? '#f2a541' : '#6fc3df');
        $('ok').disabled = !drin;
        $('msg').innerHTML = drin
          ? 'A und B liegen im selben Hubble-Radius. Bevor die Inflation sie auseinandergezogen hat, konnten sie Wärme austauschen – deshalb sind sie heute gleich warm.'
          : N > 30 ? 'Näher, aber noch nicht im selben kausalen Bereich.' : '';
      }
      $('slider').addEventListener('input', update);
      $('ok').addEventListener('click', () => finish(true));
      update();
    });
  }

  // ---------- Dialog mit dem Inflaton ----------
  GAME.dialogues.inflaton = {
    start: {
      speaker: 'Inflaton',
      text: 'Du bist hier. Das ist ungewöhnlich.',
      next: (g) => (g.flag('rollBereit') ? 'bereit' : 'menu'),
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Wer bist du?', next: 'wer', once: true },
        { text: 'Warum dehnt sich hier alles so schnell aus?', next: 'warum', once: true },
        { text: 'Region A und B sind exakt gleich warm. Aber Licht hätte nie von einer zur anderen gelangen können.',
          next: 'horizont', if: (g) => g.flag('sahA') && g.flag('sahB') && !g.flag('horizontGeloest') },
        { text: 'Wie komme ich nach Hause?', next: 'heim', once: true },
        { text: '(Gehen.)', next: 'end' },
      ],
    },
    wer: {
      speaker: 'Inflaton',
      text: 'Ein Skalarfeld auf einem sehr flachen Plateau. Hier gibt es nur mich – kein Plasma, keine Teilchen. Deshalb zeigt dein Thermometer nichts an.',
      next: 'menu',
    },
    warum: {
      speaker: 'Inflaton',
      text: 'Solange ich langsam rolle, bleibt meine Energiedichte fast konstant – wie Vakuumenergie. Dann ist auch die Hubble-Rate fast konstant, und der Raum wächst exponentiell.',
      next: 'menu',
    },
    heim: {
      speaker: 'Inflaton',
      text: 'Zwischen dir und deinem Hörsaal liegen 13,8 Milliarden Jahre. Der Weg führt durch jede Epoche – und er beginnt erst, wenn ich hier fertig bin.',
      next: 'menu',
    },
    horizont: {
      speaker: 'Inflaton',
      text: 'Nicht in dem Abstand, den sie heute haben. Aber ich habe den Raum gedehnt – viele, viele Male um den Faktor e. Spul die Zeit zurück und sieh selbst.',
      next: 'spiel',
    },
    spiel: {
      run: async (g) => {
        if (await rueckspulen(g)) g.flag('horizontGeloest', true);
      },
      next: (g) => (g.flag('horizontGeloest') ? 'geloest' : 'menu'),
    },
    geloest: {
      speaker: 'Inflaton',
      text: 'Was heute weit getrennt ist, lag vor mir dicht beieinander. Deshalb sieht der Himmel in alle Richtungen gleich aus.',
      next: 'abschied',
    },
    abschied: {
      speaker: 'Inflaton',
      text: 'Aber ich kann nicht ewig hier oben bleiben. Wenn ich hinunterrolle, gebe ich meine ganze Energie ab – an Teilchen, an Wärme. Danach gibt es mich nicht mehr.',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Das ist nicht fair. Du hast das alles möglich gemacht, und am Ende verschwindest du einfach.', tend: 'wut', next: 'a_wut' },
        { text: 'Deine Energie geht beim Reheating ins Plasma über. Du verschwindest nicht – du steckst in allem, was danach kommt.', tend: 'klug', next: 'a_klug' },
        { text: 'Soll ich bei dir bleiben, bis du unten bist?', tend: 'herz', next: 'a_herz' },
      ],
    },
    a_wut: { speaker: 'Inflaton', text: '„Fair“ kennt das Universum nicht. Aber was ich tue, bleibt.', next: 'bereit_setzen' },
    a_klug: { speaker: 'Inflaton', text: 'So kann man es sehen. Vielleicht ist es sogar die genaueste Art.', next: 'bereit_setzen' },
    a_herz: { speaker: 'Inflaton', text: 'Ja. Das wäre schön.', next: 'bereit_setzen' },
    bereit_setzen: {
      run: (g) => g.flag('rollBereit', true),
      next: 'bereit',
    },
    bereit: {
      speaker: 'Inflaton',
      text: 'Wenn du so weit bist, gib mir einen Stoß.',
      next: 'end',
    },
  };

  // ---------- Szene ----------
  GAME.scenes.inflation = {
    title: 'Inflation',
    epoch: (g) => g.flag('reheating')
      ? { T: 'sehr hoch (modellabhängig)', t: '≪ 10<sup>−11</sup> s' }
      : { T: '— (kein Plasma)', t: '≪ 10<sup>−11</sup> s' },
    background: (g) => GAME.art.inflation(g),

    canCool: (g) => g.flag('reheating'),
    notYet: 'Hier gibt es nichts, was abkühlen könnte. Noch nicht.',
    async onCool(g) {
      await g.say('', 'Lin dreht am Thermometer. Die Anzeige beginnt zu sinken, und um sie herum dehnt sich das Plasma aus.');
      await g.goto('baryogenese', { transition: 'fade' });
    },

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'Stille. Kein Licht, keine Teilchen. Nur Raum, der sich unfassbar schnell ausdehnt.');
      await g.say('Lin', 'Wo bin ich?');
      if (g.has('thermometer')) {
        await g.say('Lin', 'Das Thermometer zeigt keine Temperatur. Als gäbe es hier nichts, was warm sein könnte.');
      }
    },

    hotspots: [
      {
        name: 'Inflaton', x: 595, y: 108, w: 50, h: 50, round: true,
        visible: (g) => !g.flag('reheating'),
        look: 'Eine leuchtende Kugel auf einem fast flachen Potential.',
        async onClick(g) {
          if (!g.flag('rollBereit')) return g.dialogue('inflaton');
          const c = await g.choose('Lin', 'Das Inflaton wartet.', ['Anstoßen.', 'Noch einen Moment warten.']);
          if (c === 1) return g.say('Inflaton', 'Ich warte.');
          await g.say('', 'Lin legt die Hand an die Kugel. Sie ist warm.');
          await g.transition('fade');
          g.flag('reheating', true);
          g.redraw();
          g.setThermo('sehr hoch (modellabhängig)', '≪ 10<sup>−11</sup> s', { flash: true });
          await g.say('', 'Das Inflaton rollt vom Plateau, schwingt im Minimum hin und her – und zerfällt. Seine Energie wird zu Teilchen. Überall.');
          await g.say('Lin', 'Das Thermometer zeigt eine Temperatur. Zum ersten Mal.');
          await g.say('', 'Klick auf das Thermometer oben, um das Universum abkühlen zu lassen.');
        },
      },
      {
        name: 'Rest des Inflatons', x: 890, y: 295, w: 56, h: 56, round: true,
        visible: (g) => g.flag('reheating'),
        look: 'Nur noch ein schwaches Leuchten im Minimum.',
        async onClick(g) {
          const t = g.tend();
          if (t.herz >= t.wut && t.herz >= t.klug) return g.say('Lin', 'Ich war bis zum Schluss bei dir.');
          if (t.klug >= t.wut) return g.say('Lin', 'Du steckst jetzt in jedem Teilchen hier.');
          return g.say('Lin', 'Es ist einfach weg. Und alles andere ist da.');
        },
      },
      {
        name: 'Potential', x: 650, y: 140, w: 220, h: 150,
        look: 'Ein sehr flaches Plateau – und dann geht es steil bergab ins Minimum.',
      },
      {
        name: 'Region A', x: 50, y: 50, w: 80, h: 105, round: true,
        visible: (g) => !g.flag('reheating'),
        async onClick(g) {
          g.flag('sahA', true);
          await g.say('Lin', 'Eine leuchtende Region, weit weg. Ihre Temperatur ist exakt dieselbe wie die von Region B.');
          if (g.flag('sahB')) await zweifel(g);
        },
      },
      {
        name: 'Region B', x: 820, y: 430, w: 80, h: 105, round: true,
        visible: (g) => !g.flag('reheating'),
        async onClick(g) {
          g.flag('sahB', true);
          await g.say('Lin', 'Noch eine Region, am anderen Ende. Genau so warm wie Region A.');
          if (g.flag('sahA')) await zweifel(g);
        },
      },
      {
        name: 'Lin', x: 185, y: 270, w: 80, h: 160,
        look: 'Ich bin noch da.',
      },
    ],
  };

  async function zweifel(g) {
    await g.say('Lin', 'Aber die beiden sind so weit voneinander entfernt, dass nie ein Signal von der einen zur anderen gelangen konnte. Wie können sie gleich warm sein?');
    if (!g.flag('horizontGeloest')) await g.say('Lin', 'Vielleicht weiß das Inflaton etwas.');
  }
})();
