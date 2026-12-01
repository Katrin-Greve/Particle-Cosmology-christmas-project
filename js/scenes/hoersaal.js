/*
 * Szene 0: Hörsaal KP 304, Mittwoch früh.
 *
 * Hintergrund: Lin ist erschöpft. Sie liebt Physik, aber der Konkurrenzdruck um wenige
 * Stellen, das Karrieresystem und die Unsicherheit durch KI zermürben sie.
 *
 * Ablauf:
 *  1. Lin kann sich nicht konzentrieren. Ben (Mitbewerber auf dieselbe Stelle) bietet Kaffee an.
 *     → Haltungsentscheidung 1 (wut / klug / herz)
 *  2. Dozent erklärt das metastabile EW-Vakuum und stellt eine Frage an den Hörsaal.
 *     → Haltungsentscheidung 2
 *  3. Thermometer vom Pult nehmen (zeigt 2,725 K).
 *  4. Neben Lin nukleiert eine Vakuumblase → anklicken → Inflation.
 *  Optional: Handy (Bewerbungsbestätigung, KI-Schlagzeile).
 */
(function () {
  'use strict';

  // Prüft nach jeder Aktion, ob die Blase erscheinen soll.
  async function vielleichtBlase(g) {
    if (g.flag('erklaert') && g.has('thermometer') && !g.flag('blase')) {
      g.flag('blase', true);
      g.redraw();
      await g.wait(500);
      await g.say('', 'Direkt neben Lin beginnt die Luft zu flimmern, als würde sich der Raum selbst falten.');
      await g.say('Dozent', '… es ist also beruhigend: Innerhalb unserer Lebenszeit passiert da nichts.');
      await g.say('Lin', 'Niemand sonst scheint es zu bemerken.');
    }
  }

  // ---------- Ben ----------
  GAME.dialogues.ben = {
    start: {
      speaker: 'Ben',
      text: 'Hier. Ich hab zwei geholt. Du siehst aus, als hättest du gar nicht geschlafen.',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Ich brauche kein Mitleid. Wir haben uns auf dieselbe Stelle beworben, schon vergessen?', tend: 'wut', next: 'wut' },
        { text: 'Danke. Sag mal – hast du verstanden, warum es dabei auf die Top-Masse ankommt?', tend: 'klug', next: 'klug' },
        { text: 'Danke. Und du? Du siehst auch nicht besser aus.', tend: 'herz', next: 'herz' },
      ],
    },
    wut: {
      speaker: 'Ben',
      text: 'Hab ich nicht vergessen. Der Kaffee ist trotzdem für dich.',
      run: (g) => g.flag('benHaltung', 'wut'),
      next: 'wut2',
    },
    wut2: {
      speaker: '',
      text: 'Lin nimmt den Becher, ohne ihn anzusehen.',
      next: 'ende',
    },
    klug: {
      speaker: 'Ben',
      text: 'Ein bisschen. Das Top-Quark koppelt am stärksten ans Higgs. Seine Schleifenbeiträge drücken λ bei hohen Energien nach unten – je schwerer das Top, desto früher wird λ negativ.',
      run: (g) => g.flag('benHaltung', 'klug'),
      next: 'klug2',
    },
    klug2: {
      speaker: 'Lin',
      text: 'Dann frage ich gleich, wie nah wir an der Grenze liegen.',
      next: 'ende',
    },
    herz: {
      speaker: 'Ben',
      text: 'Hab bis drei am Anschreiben gesessen. Für dieselbe Stelle wie du.',
      run: (g) => g.flag('benHaltung', 'herz'),
      next: 'herz2',
    },
    herz2: {
      speaker: 'Lin',
      text: 'Egal, wie es ausgeht – lass uns danach zusammen essen gehen. Wir zwei, nicht die Bewerbungen.',
      next: 'herz3',
    },
    herz3: {
      speaker: 'Ben',
      text: 'Abgemacht.',
      next: 'ende',
    },
    ende: {
      speaker: '',
      text: 'Der Kaffee ist heiß und bitter. Langsam wird Lins Kopf klarer.',
      run: (g) => { g.flag('kaffee', true); g.flag('wach', true); g.redraw(); },
      next: 'end',
    },
  };

  // ---------- Dozent ----------
  GAME.dialogues.dozent = {
    start: {
      speaker: 'Dozent',
      text: 'Lässt man die Higgs-Selbstkopplung λ mit der Energieskala laufen, wird sie – je nach Top-Masse – bei sehr großen Feldwerten negativ.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Was bedeutet es, wenn λ negativ wird?', next: 'negativ', once: true },
        { text: 'Warum existieren wir dann noch?', next: 'tunneln', once: true },
        { text: 'Wie nah liegen wir an der Grenze zur Stabilität?', next: 'grenze', once: true,
          if: (g) => g.flag('benHaltung') === 'klug' },
        { text: 'Was ist eine kritische Blase?', next: 'blase', once: true, if: (g) => g.flag('erklaert') },
        { text: '(Weiter zuhören.)', next: 'end' },
      ],
    },
    negativ: {
      speaker: 'Dozent',
      text: 'Dann fällt das Potential bei großen Feldwerten unter unser Minimum. Wir sitzen nur in einem lokalen Tal. Unser Vakuum ist <b>metastabil</b>.',
      next: 'menu',
    },
    grenze: {
      speaker: 'Dozent',
      text: 'Erstaunlich nah. Mit den gemessenen Werten für Top-Masse und starke Kopplung liegen wir im metastabilen Bereich – nicht weit von der Grenze zur Stabilität. Kleine Änderungen der Messwerte verschieben das Bild deutlich.',
      next: 'menu',
    },
    tunneln: {
      speaker: 'Dozent',
      text: 'Um ins tiefere Tal zu gelangen, müsste das Feld durch einen Potentialwall <b>tunneln</b>. Dazu muss irgendwo spontan eine Blase des neuen Vakuums entstehen.',
      next: 'tunneln2',
    },
    tunneln2: {
      speaker: 'Dozent',
      text: 'Dieser Prozess ist exponentiell unterdrückt. Für unser beobachtbares Universum über seine gesamte bisherige Geschichte kommt man grob auf eine Wahrscheinlichkeit von e<sup>−330</sup>.',
      next: 'frage',
    },
    frage: {
      speaker: 'Dozent',
      text: 'Eine Frage an Sie alle: Warum rechnen wir so etwas aus, wenn es praktisch nie passiert?',
      next: 'antwort',
    },
    antwort: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: '(leise) Weil sich damit Paper schreiben lassen. Und Paper bringen Stellen.', tend: 'wut', next: 'a_wut' },
        { text: 'Weil die Lebensdauer empfindlich von Top-Masse und Kopplungen abhängt. Man testet das Standardmodell bis zu enormen Energien.', tend: 'klug', next: 'a_klug' },
        { text: 'Weil wir wissen wollen, auf welchem Boden wir stehen – auch wenn er hält.', tend: 'herz', next: 'a_herz' },
      ],
    },
    a_wut: {
      speaker: 'Dozent',
      text: 'Das auch, leider. Aber ich hoffe, nicht nur.',
      next: 'thermo',
    },
    a_klug: {
      speaker: 'Dozent',
      text: 'Genau. Eine Frage, die nie praktisch wird, macht echte Messgrößen überprüfbar.',
      next: 'thermo',
    },
    a_herz: {
      speaker: 'Dozent',
      text: 'Das ist vielleicht der beste Grund. Neugier muss sich nicht erst rechtfertigen.',
      next: 'thermo',
    },
    thermo: {
      speaker: 'Dozent',
      text: 'Ach – und sehen Sie sich ruhig das Thermometer vorne auf dem Pult an. Es misst nicht die Temperatur dieses Raums.',
      run: (g) => g.flag('erklaert', true),
      next: 'menu',
    },
    blase: {
      speaker: 'Dozent',
      text: 'Eine Blase gewinnt Energie durch ihr Volumen und muss für ihre Wand bezahlen. Unterhalb eines <b>kritischen Radius</b> fällt sie in sich zusammen – darüber wächst sie, fast mit Lichtgeschwindigkeit.',
      next: 'menu',
    },
  };

  GAME.scenes.hoersaal = {
    title: 'Hörsaal KP 304 · Mittwoch, 8:17 Uhr',
    epoch: { T: '2,725 K', t: '13,8 Mrd. Jahre' },
    background: (g) => GAME.art.hoersaal(g),

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'Mittwoch, 8:17 Uhr. Hörsaal KP 304. Draußen ist es noch dunkel.');
      await g.say('', 'Lin hat drei Stunden geschlafen. Um vier Uhr morgens hat sie ihre Bewerbung abgeschickt – für eine der wenigen Promotionsstellen.');
      await g.say('Dozent', '… und damit zur eigentlichen Frage: Ist unser Vakuum stabil?');
      await g.say('Lin', 'Früher hätte mich so eine Frage die ganze Nacht wachgehalten. Jetzt hält mich etwas anderes wach.');
      await g.say('', 'Linksklick: benutzen oder ansprechen. Rechtsklick: ansehen.');
    },

    hotspots: [
      {
        name: 'Dozent', x: 430, y: 225, w: 90, h: 170,
        look: 'Er erklärt, als gäbe es nichts Selbstverständlicheres, als um acht Uhr über das Ende des Universums zu sprechen.',
        async onClick(g) {
          if (!g.flag('wach')) {
            await g.say('Lin', 'Die Worte rauschen an mir vorbei. Ich kriege kaum die Augen auf.');
            return;
          }
          await g.dialogue('dozent');
          await vielleichtBlase(g);
        },
      },
      {
        name: 'Tafel', x: 260, y: 40, w: 160, h: 200,
        look: 'Ein Potential mit einer kleinen Mulde – darin steht „wir“. Dahinter fällt die Kurve steil ab.',
      },
      {
        name: 'Tafelanschrieb', x: 560, y: 50, w: 195, h: 160,
        look: '„λ(φ) < 0 ?! – metastabil – P ~ e^(−330) → passiert (fast) nie“',
      },
      {
        name: 'Fenster', x: 40, y: 60, w: 160, h: 200,
        look: 'Noch kein Licht über Münster. Im Glas spiegelt sich der Hörsaal.',
      },
      {
        name: 'Uhr', x: 814, y: 44, w: 72, h: 72, round: true,
        look: '8:17 Uhr. Noch fast zwei Stunden.',
      },
      {
        name: 'Ben', x: 110, y: 365, w: 95, h: 70,
        look: 'Ben. Wir haben zusammen angefangen. Jetzt bewerben wir uns auf dieselbe Stelle.',
        async onClick(g) {
          if (!g.flag('kaffee')) return g.dialogue('ben');
          const h = g.flag('benHaltung');
          if (h === 'wut') return g.say('Lin', 'Er schreibt mit, ohne aufzusehen. Vielleicht war ich zu hart.');
          if (h === 'herz') return g.say('Ben', 'Mittagessen, ja? Nicht vergessen.');
          return g.say('Ben', 'Wenn du rausfindest, wie nah wir an der Grenze liegen, sag Bescheid.');
        },
      },
      {
        name: 'Handy', x: 255, y: 400, w: 32, h: 26,
        look: 'Mein Handy. Der Bildschirm leuchtet.',
        async onClick(g) {
          await g.say('', 'Eine Mail: „Vielen Dank für Ihre Bewerbung. Aufgrund der hohen Zahl von Bewerbungen (über 70) bitten wir um Geduld.“');
          await g.say('', 'Darunter eine Schlagzeile: „KI-System findet in einer Nacht, wofür Doktorand:innen Jahre brauchen.“');
          await g.say('Lin', 'Über siebzig. Und ein Programm, das nicht schlafen muss.');
          await g.say('', 'Lin legt das Handy mit dem Bildschirm nach unten auf den Tisch.');
        },
      },
      {
        name: 'Lin', x: 290, y: 345, w: 90, h: 80,
        async onClick(g) {
          if (!g.flag('wach')) return g.say('Lin', 'Wann habe ich zuletzt einfach nur aus Neugier gerechnet?');
          return g.say('Lin', 'Der Kaffee hilft. Ein bisschen.');
        },
        look: 'Lin. Erschöpft, aber noch da.',
      },
      {
        name: 'Thermometer', x: 640, y: 225, w: 90, h: 60,
        visible: (g) => !g.flag('thermometerGenommen'),
        look: 'Ein altes Thermometer auf dem Pult. Die Skala ist seltsam.',
        async onClick(g) {
          if (!g.flag('erklaert')) return g.say('Lin', 'Ein Thermometer auf dem Pult. Ich gehe da nicht einfach mitten in der Vorlesung hin.');
          g.flag('thermometerGenommen', true);
          g.give('thermometer');
          g.redraw();
          g.setThermo('2,725 K', '13,8 Mrd. Jahre', { flash: true });
          await g.say('', 'Lin geht nach vorne und nimmt das Thermometer in die Hand. Es ist kalt.');
          await g.say('Lin', '2,725 Kelvin. Die Temperatur der kosmischen Hintergrundstrahlung. Und darunter: 13,8 Milliarden Jahre.');
          await g.say('Lin', 'Es misst nicht diesen Raum. Es misst das Universum.');
          await vielleichtBlase(g);
        },
      },
      {
        name: 'Pult', x: 570, y: 285, w: 190, h: 80,
        look: 'Das Pult des Dozenten. Notizen, Kreide, ein Laptop.',
      },
      {
        name: 'Flimmernde Blase', x: 398, y: 348, w: 64, h: 64, round: true,
        visible: (g) => g.flag('blase') && !g.flag('gesprungen'),
        look: 'Eine Kugel aus Licht. Ihre Wand ist scharf wie eine Kante.',
        async onClick(g) {
          const c = await g.choose('Lin', 'Die Blase pulsiert. Sie ist nicht kleiner geworden.', [
            'Die Hand ausstrecken.',
            'Zurückweichen.',
          ]);
          if (c === 1) return g.say('Lin', 'Wenn sie kleiner als der kritische Radius wäre, würde sie in sich zusammenfallen. Das tut sie nicht.');
          await g.say('Lin', 'Größer als der kritische Radius. Sie wächst – und sie nimmt mich mit.');
          g.flag('gesprungen', true);
          await g.goto('inflation', { transition: 'bubble', x: 430, y: 380 });
        },
      },
    ],
  };
})();
