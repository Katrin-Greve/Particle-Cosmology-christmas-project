/*
 * Szene 5: QCD-Crossover (~160 MeV). (Spieltexte auf Englisch, Entwürfe.)
 *
 * Physik (Notizen Kap. 7): T_QCD ~ 160 MeV, QCD-Crossover (kein echter Phasenübergang),
 * chirales Kondensat; Quarks und Gluonen werden in farbneutrale Hadronen eingeschlossen (Confinement).
 * Baryonen: drei Quarks mit Rot/Grün/Blau; Mesonen: Quark + Antiquark mit Farbe/Antifarbe.
 *
 * Ablauf: Quark-Dialog → Minispiel „Bind them“ (alle Quarks in farbneutrale Hadronen) → Haltungsentscheidung.
 */
(function () {
  'use strict';

  const FARBE = { r: '#e5534b', g: '#4fbf6a', b: '#4f8fe5', rbar: '#5fd6d6' };
  const NAME = { r: 'red', g: 'green', b: 'blue', rbar: 'anti-red' };
  // 8 Teilchen → genau ein Satz farbneutraler Hadronen möglich (z. B. Proton, Neutron, Pion)
  const TOKENS = [
    { f: 'u', c: 'r' }, { f: 'd', c: 'b' }, { f: 'u', c: 'g' }, { f: 'd', c: 'r' },
    { f: 'u', c: 'r' }, { f: 'd', c: 'g' }, { f: 'u', c: 'b' }, { f: 'd̄', c: 'rbar', anti: true },
  ];

  function name3(sel) {
    const nu = sel.filter((t) => t.f === 'u').length;
    return ['Δ⁻ (ddd)', 'neutron (udd)', 'proton (uud)', 'Δ⁺⁺ (uuu)'][nu];
  }

  function binden(g) {
    return g.overlay((root, finish) => {
      root.innerHTML = `
        <h2>${GAME.t('Bind them', 'Binde sie')}</h2>
        <p>${GAME.t(`Below about 160 MeV, quarks cannot be alone. Every group has to be <b>colour-neutral</b>:
           three quarks with red, green and blue – or a quark together with an antiquark of the matching anti-colour.
           Select quarks, then press “Bind”. Bind all of them.`,
           `Unterhalb von etwa 160 MeV können Quarks nicht allein sein. Jede Gruppe muss <b>farbneutral</b> sein:
           drei Quarks mit Rot, Grün und Blau – oder ein Quark zusammen mit einem Antiquark der passenden Antifarbe.
           Wähle Quarks aus und drücke „Binden“. Binde alle.`)}</p>
        <div class="overlay-row" id="pool" style="flex-wrap:wrap;gap:10px"></div>
        <div class="overlay-row"><button id="bind">${GAME.t('Bind', 'Binden')}</button><span class="val" id="hadronen" style="flex:1"></span></div>
        <p id="msg" style="min-height:2.9em"></p>
        <button class="overlay-ok" id="ok" disabled>${GAME.t('Done', 'Fertig')}</button>`;
      const $ = (id) => root.querySelector('#' + id);
      const sel = new Set();
      const used = new Set();
      const btns = TOKENS.map((t, i) => {
        const b = document.createElement('button');
        b.dataset.i = i;
        b.innerHTML = `<b style="font-family:serif;font-size:20px">${t.f}</b><br><span style="font-size:11px">${GAME.tr(NAME[t.c])}</span>`;
        b.style.cssText = `min-width:64px;border:3px solid ${FARBE[t.c]};background:${FARBE[t.c]}33`;
        b.addEventListener('click', () => {
          if (used.has(i)) return;
          sel.has(i) ? sel.delete(i) : sel.add(i);
          b.style.boxShadow = sel.has(i) ? '0 0 10px #fff' : '';
        });
        $('pool').appendChild(b);
        return b;
      });
      $('bind').addEventListener('click', () => {
        const s = [...sel].map((i) => TOKENS[i]);
        let ok = false, name = '';
        if (s.length === 3 && s.every((t) => !t.anti)) {
          const cs = new Set(s.map((t) => t.c));
          ok = cs.size === 3;
          name = name3(s);
          if (!ok) $('msg').textContent = GAME.tr('Not colour-neutral: a baryon needs one red, one green and one blue quark.');
        } else if (s.length === 2) {
          const q = s.find((t) => !t.anti), a = s.find((t) => t.anti);
          ok = !!(q && a && a.c === q.c + 'bar');
          name = q && q.f === 'u' ? 'π⁺ (u d̄)' : 'neutral meson (d d̄)';
          if (!ok) $('msg').textContent = GAME.tr('Not colour-neutral: a meson needs a quark and an antiquark with the matching anti-colour.');
        } else {
          $('msg').textContent = GAME.tr('Hadrons come as three quarks (baryons) or a quark and an antiquark (mesons).');
        }
        if (ok) {
          [...sel].forEach((i) => { used.add(i); btns[i].disabled = true; btns[i].style.boxShadow = ''; });
          $('hadronen').innerHTML += `<span style="margin-right:14px">${GAME.tr(name)}</span>`;
          $('msg').textContent = GAME.t(`Bound: ${name}. Colour-neutral.`, `Gebunden: ${GAME.tr(name)}. Farbneutral.`);
        }
        sel.clear();
        btns.forEach((b, i) => { if (!used.has(i)) b.style.boxShadow = ''; });
        $('ok').disabled = used.size !== TOKENS.length;
        if (used.size === TOKENS.length) $('msg').textContent = GAME.tr('Every quark is bound. Not one of them will ever be seen alone again.');
      });
      $('ok').addEventListener('click', () => finish(true));
    });
  }

  GAME.dialogues.quarks = {
    start: {
      speaker: 'Quarks',
      text: 'Until now we could go anywhere – a soup of quarks and gluons. But it is getting cold, and the gluon strings pull tighter.',
      next: 'menu',
    },
    menu: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'What happens to you below 160 MeV?', next: 'was', once: true },
        { text: 'Is this a phase transition?', next: 'pt', once: true },
        { text: 'Let me help you find your groups.', next: 'spiel', if: (g) => !g.flag('qcdGeloest') },
        { text: '(Leave.)', next: 'end' },
      ],
    },
    was: {
      speaker: 'Quarks',
      text: 'Confinement. None of us can exist on our own anymore. We have to join groups that are colour-neutral – protons, neutrons, pions …',
      next: 'menu',
    },
    pt: {
      speaker: 'Quarks',
      text: 'Not in the strict sense. Like the Higgs before, it is a crossover: smooth, without bubbles – but over a fairly narrow range of temperatures.',
      next: 'menu',
    },
    spiel: {
      run: async (g) => { if (await binden(g)) g.flag('qcdGeloest', true); g.redraw(); },
      next: (g) => (g.flag('qcdGeloest') ? 'danach' : 'menu'),
    },
    danach: {
      speaker: 'Proton',
      text: 'Three of us, bound together. We will never be alone again. Not one of us.',
      next: 'wahl',
    },
    wahl: {
      speaker: 'Lin',
      text: '',
      choices: [
        { text: 'Never alone and never free. That sounds like a trap, not a home.', tend: 'wut', next: 'a_wut' },
        { text: 'Pull one of you out and the energy in the gluon string just makes a new quark pair. Confinement is what the strong force does at low energy.', tend: 'klug', next: 'a_klug' },
        { text: 'Maybe that\'s not the worst fate – never having to face anything alone.', tend: 'herz', next: 'a_herz' },
      ],
    },
    a_wut: { speaker: 'Proton', text: 'Maybe. But we are stable. For longer than anyone has ever measured.', next: 'ende' },
    a_klug: { speaker: 'Proton', text: 'Exactly. The harder you pull, the more of us there are.', next: 'ende' },
    a_herz: { speaker: 'Proton', text: 'Yes. We think so too.', next: 'ende' },
    ende: { run: (g) => g.flag('qcdHaltung', true), next: 'end' },
  };

  GAME.scenes.qcd = {
    devItems: ['thermometer'],
    title: 'QCD crossover',
    epoch: { T: '~160 MeV', t: '~10<sup>−5</sup> s', logT: -0.8 },
    background: (g) => GAME.art.qcd(g),

    canCool: (g) => g.flag('qcdHaltung'),
    notYet: 'Not yet. The quarks still need me.',
    async onCool(g) {
      await g.say('', 'Lin turns the thermometer. A few MeV now – the protons and neutrons drift apart in the cooling plasma.');
      await g.goto('neutrinos', { transition: 'fade' });
    },

    async onEnter(g, { first }) {
      if (!first) return;
      await g.say('', 'About 160 MeV. Coloured quarks dart through a sea of gluons, connected by strings that keep pulling tighter.');
      await g.say('Lin', 'The quark–gluon plasma. It won\'t last much longer.');
    },

    hotspots: [
      {
        name: 'Quarks', x: 330, y: 60, w: 600, h: 400,
        look: 'Up and down quarks in red, green and blue.',
        async onClick(g) {
          if (g.flag('qcdHaltung')) return g.say('Lin', 'Protons, neutrons, pions. The quarks are gone – or rather, hidden inside.');
          return g.dialogue('quarks');
        },
      },
      {
        name: 'Lin', x: 180, y: 210, w: 85, h: 222,
        look: 'Still here.',
      },
    ],
  };
})();
