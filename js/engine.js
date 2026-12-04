/*
 * Mini-Engine für das Point-and-Click-Adventure.
 *
 * Grundidee:
 *  - Szenen, Gegenstände und Dialoge sind DATEN (js/scenes/*.js, js/items.js).
 *  - Die Engine kümmert sich um Darstellung, Klicks, Inventar, Textbox und Spielstand.
 *  - Skripte in den Szenen sind async-Funktionen, die die Engine-API `g` bekommen:
 *        async onClick(g) { await g.say('Lin', 'Hallo!'); g.give('kaffee'); }
 *
 * Koordinaten: Die Bühne hat ein logisches Format von 960 × 540 (16:9).
 * Hotspots werden in diesen Einheiten angegeben und automatisch skaliert.
 */
(function () {
  'use strict';

  const W = 960, H = 540;
  const SAVE_KEY = 'lin-cosmo-save-v1';

  const GAME = (window.GAME = {
    scenes: {},
    items: {},
    dialogues: {},
    art: {},
  });

  // ---------- Sprache (Englisch / Deutsch) ----------
  /*
   * Alle Texte stehen im Code auf Englisch. js/i18n-de.js füllt GAME.de mit
   * { "englischer Text": "deutscher Text" }. tr() übersetzt beim Anzeigen.
   * Für zusammengesetzte Texte (Minispiele): GAME.t('english', 'deutsch').
   */
  const LANG_KEY = 'lin-cosmo-lang';
  GAME.de = GAME.de || {};
  GAME.lang = (() => {
    try { return localStorage.getItem(LANG_KEY) === 'de' ? 'de' : 'en'; } catch (e) { return 'en'; }
  })();
  GAME.missing = new Set(); // zum Testen: fehlende Übersetzungen
  function tr(s) {
    if (GAME.lang !== 'de' || typeof s !== 'string' || !s) return s;
    if (Object.prototype.hasOwnProperty.call(GAME.de, s)) return GAME.de[s];
    if (/[A-Za-z]{2}/.test(s)) GAME.missing.add(s);
    return s;
  }
  GAME.tr = tr;
  GAME.t = (en, de) => (GAME.lang === 'de' ? de : en);
  // Dezimalzahl als Text im Sprachformat: 2.7 → „2,7“ auf Deutsch
  window.num = GAME.num = (x) => (GAME.lang === 'de' ? String(x).replace('.', ',') : String(x));

  // ---------- Spielzustand ----------
  const state = {
    scene: null,
    inventory: [],
    flags: {},
    visited: {},
    // Lins Haltungen: Jede Entscheidung zählt für eine davon.
    // Was am Ende überwiegt, bestimmt den Ausgang der Geschichte.
    tend: { wut: 0, klug: 0, herz: 0 },
  };
  let selectedItem = null;
  let busy = false;

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const el = {};

  function cacheDom() {
    ['scene-title', 'thermo', 'thermo-T', 'thermo-t', 'background', 'hotspots',
     'hover-label', 'transition', 'textbox', 'speaker', 'text', 'choices',
     'inventory', 'inv-hint', 'stage', 'btn-restart', 'overlay', 'thermo-mark', 'portrait'].forEach((id) => (el[id] = $(id)));
  }

  // ---------- Textbox ----------
  // Zeigt eine Zeile Text und wartet auf einen Klick.
  function say(speaker, text) {
    return new Promise((resolve) => {
      showTextbox(speaker, text);
      el.textbox.classList.remove('has-choices');
      el.choices.innerHTML = '';
      const done = (ev) => {
        if (ev) ev.stopPropagation();
        el.textbox.removeEventListener('click', done);
        document.removeEventListener('keydown', onKey);
        resolve();
      };
      const onKey = (ev) => {
        if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); done(); }
      };
      // kurz verzögern, damit der auslösende Klick nicht sofort weiterklickt
      setTimeout(() => {
        el.textbox.addEventListener('click', done);
        document.addEventListener('keydown', onKey);
      }, 120);
    });
  }

  // Zeigt Auswahlmöglichkeiten; liefert den Index der gewählten Option.
  function choose(speaker, text, options) {
    return new Promise((resolve) => {
      showTextbox(speaker, text);
      el.textbox.classList.add('has-choices');
      el.choices.innerHTML = '';
      // Optionen: Strings oder { text, tend } – tend zeigt ein Symbol und zählt für eine Haltung
      options.forEach((opt, i) => {
        const b = document.createElement('button');
        const label = typeof opt === 'string' ? opt : opt.text;
        b.dataset.raw = label;
        if (opt && opt.tend) {
          b.classList.add('tend', 'tend-' + opt.tend);
          b.innerHTML = `<span class="tend-icon" title="${TEND_LABEL[opt.tend]}">${TEND_ICON[opt.tend]}</span>`;
          b.appendChild(document.createTextNode(tr(label)));
        } else {
          b.textContent = tr(label);
        }
        b.addEventListener('click', (ev) => {
          ev.stopPropagation();
          el.choices.innerHTML = '';
          if (opt && opt.tend) {
            tend(opt.tend);
            // die nächsten Zeilen zeigen das passende Porträt
            lastTend = opt.tend;
          }
          resolve(i);
        });
        el.choices.appendChild(b);
      });
    });
  }

  // ---------- Dialogporträts (Lin, Ben, Dozentin) ----------
  // Lin: curious (Standard), tired (Hörsaal, bevor sie wach ist); nach einer Haltungsentscheidung
  //      bis zum Ende der Interaktion determined / curious / moved.
  // Ben: tired (vor dem Kaffee), sonst friendly; nach Lins Haltung: awkward (✊) / friendly (🧠) / warm (❤️).
  // Dozentin: explaining; nach Lins Antwort: surprised (✊) / amused (🧠, ❤️).
  const TEND_MOOD = {
    Lin: { wut: 'determined', klug: 'curious', herz: 'moved' },
    Ben: { wut: 'awkward', klug: 'friendly', herz: 'warm' },
    Lecturer: { wut: 'surprised', klug: 'amused', herz: 'amused' },
  };
  let lastTend = null;
  function portraitFor(speaker) {
    if (speaker === 'Lin') {
      if (lastTend) return 'lin-' + TEND_MOOD.Lin[lastTend];
      if (state.scene === 'hoersaal' && !state.flags.wach) return 'lin-tired';
      return 'lin-curious';
    }
    if (speaker === 'Ben') {
      if (lastTend) return 'ben-' + TEND_MOOD.Ben[lastTend];
      return state.flags.kaffee ? 'ben-friendly' : 'ben-tired';
    }
    if (speaker === 'Lecturer') {
      return 'lecturer-' + (lastTend ? TEND_MOOD.Lecturer[lastTend] : 'explaining');
    }
    return null;
  }

  let lastBox = null;
  function showTextbox(speaker, text) {
    lastBox = { speaker, text };
    el.textbox.classList.remove('hidden');
    el.speaker.textContent = tr(speaker || '');
    el.speaker.className = !speaker ? 'narrator' : speaker === 'Lin' ? 'lin' : 'other';
    el.text.innerHTML = tr(text);
    if (el.portrait) {
      const pic = portraitFor(speaker);
      el.textbox.classList.toggle('with-portrait', !!pic);
      if (pic) el.portrait.src = `img/chars/${pic}.png`;
    }
  }
  function relabelTextbox() {
    if (lastBox && !el.textbox.classList.contains('hidden')) {
      el.speaker.textContent = tr(lastBox.speaker || '');
      el.text.innerHTML = tr(lastBox.text);
    }
    el.choices.querySelectorAll('button').forEach((b) => {
      const span = b.querySelector('.tend-icon');
      b.textContent = tr(b.dataset.raw);
      if (span) b.prepend(span);
    });
  }

  function hideTextbox() {
    lastTend = null;
    el.textbox.classList.add('hidden');
    el.choices.innerHTML = '';
  }

  // ---------- Dialogbäume ----------
  /*
   * Ein Dialog ist ein Objekt aus Knoten:
   *   { start: { speaker, text, next } , frage: { speaker, text, choices: [...] }, ... }
   * Knotenfelder:
   *   speaker, text        – was gesagt wird (text darf HTML enthalten)
   *   next                 – Name des nächsten Knotens (oder 'end')
   *   choices              – [{ text, next, if?(g), once? }]
   *   run(g)               – optionales Skript beim Betreten des Knotens
   */
  async function runDialogue(dialogue, startNode) {
    let nodeName = startNode || 'start';
    const used = state.flags.__usedChoices || (state.flags.__usedChoices = {});
    while (nodeName && nodeName !== 'end') {
      const node = dialogue[nodeName];
      if (!node) { console.warn('Dialogknoten fehlt:', nodeName); break; }
      if (node.run) await node.run(api);
      if (node.choices) {
        const avail = node.choices.filter((c, i) => {
          const key = dialogue.__id + ':' + nodeName + ':' + i;
          c.__key = key;
          if (c.once && used[key]) return false;
          return !c.if || c.if(api);
        });
        // choose() zeigt das Haltungssymbol an und zählt die Haltung
        const idx = await choose(node.speaker, node.text || '', avail.map((c) => ({ text: c.text, tend: c.tend })));
        const picked = avail[idx];
        if (picked.once) used[picked.__key] = true;
        if (picked.run) await picked.run(api);
        nodeName = picked.next;
      } else {
        if (node.text) await say(node.speaker, node.text);
        nodeName = typeof node.next === 'function' ? node.next(api) : node.next;
      }
    }
    save();
  }

  // ---------- Inventar ----------
  function give(id) {
    if (!state.inventory.includes(id)) state.inventory.push(id);
    renderInventory();
    save();
  }
  function take(id) {
    state.inventory = state.inventory.filter((x) => x !== id);
    if (selectedItem === id) selectItem(null);
    renderInventory();
    save();
  }
  function has(id) { return state.inventory.includes(id); }

  function selectItem(id) {
    selectedItem = id;
    document.body.classList.toggle('item-selected', !!id);
    el['inv-hint'].textContent = id ? GAME.t(`Use ${tr(GAME.items[id].name)} with …`, `${tr(GAME.items[id].name)} benutzen mit …`) : '';
    renderInventory();
  }

  function renderInventory() {
    el.inventory.innerHTML = '';
    state.inventory.forEach((id) => {
      const item = GAME.items[id];
      if (!item) return;
      const d = document.createElement('div');
      d.className = 'inv-item' + (selectedItem === id ? ' selected' : '');
      d.innerHTML = item.icon;
      d.title = tr(item.name) + GAME.t(' (left click: select · right click: look)', ' (Linksklick: auswählen · Rechtsklick: ansehen)');
      d.addEventListener('click', () => {
        if (busy) return;
        // Ausgewählten Gegenstand auf anderen Gegenstand anwenden
        if (selectedItem && selectedItem !== id) {
          return guarded(() => combine(selectedItem, id));
        }
        selectItem(selectedItem === id ? null : id);
      });
      d.addEventListener('contextmenu', (ev) => {
        ev.preventDefault();
        if (busy) return;
        guarded(async () => {
          if (item.onLook) await item.onLook(api);
          else await say('Lin', item.desc || item.name);
        });
      });
      el.inventory.appendChild(d);
    });
  }

  async function combine(a, b) {
    const A = GAME.items[a], B = GAME.items[b];
    const fn = (A.combine && A.combine[b]) || (B.combine && B.combine[a]);
    selectItem(null);
    if (fn) await fn(api);
    else await say('Lin', GAME.t('Those don\'t go together.', 'Das passt nicht zusammen.'));
  }

  // ---------- Haltungen ----------
  // g.tend('herz') zählt eine Entscheidung; g.tend() liefert alle Zähler.
  const TENDS = ['wut', 'klug', 'herz'];
  // Symbole für Haltungsentscheidungen: Faust, Gehirn, Herz
  const TEND_ICON = { wut: '✊', klug: '🧠', herz: '❤️' };
  const TEND_LABEL = { wut: 'anger', klug: 'mind', herz: 'heart' };
  function tend(kind) {
    if (!state.tend) state.tend = { wut: 0, klug: 0, herz: 0 };
    if (kind) {
      if (!TENDS.includes(kind)) throw new Error('Unbekannte Haltung: ' + kind);
      state.tend[kind]++;
      save();
      showDebugTend();
    }
    return { ...state.tend };
  }
  // Welche Haltung überwiegt? Bei Gleichstand: null (gemischtes Ende).
  function dominant() {
    const t = tend();
    const max = Math.max(t.wut, t.klug, t.herz);
    const top = TENDS.filter((k) => t[k] === max);
    return top.length === 1 ? top[0] : null;
  }
  function showDebugTend() {
    if (!document.body.classList.contains('debug')) return;
    const t = tend();
    el['scene-title'].dataset.tend = `  [anger ${t.wut} · mind ${t.klug} · heart ${t.herz}]`;
  }

  // ---------- Flags ----------
  function flag(name, value) {
    // Lesen: liefert den gespeicherten Wert (true, Text, Zahl …) oder false
    if (value === undefined) return state.flags[name] ?? false;
    state.flags[name] = value;
    save();
    return value;
  }

  // ---------- Thermometer (HUD) ----------
  /*
   * Farbbalken: rot (heiß) → blau (kalt), logarithmisch in T.
   * logT = log10(T / GeV); Skala von 10^16 GeV (links) bis 10^-13 GeV ≈ 1 K (rechts).
   * logT = null → kein Plasma, keine Markierung.
   */
  const LOGT_HOT = 16, LOGT_COLD = -13;
  function setThermoBar(logT) {
    const mark = el['thermo-mark'];
    if (logT === null || logT === undefined || isNaN(logT)) {
      el.thermo.classList.add('no-temp');
      return;
    }
    el.thermo.classList.remove('no-temp');
    const x = Math.min(1, Math.max(0, (LOGT_HOT - logT) / (LOGT_HOT - LOGT_COLD)));
    mark.style.left = (x * 100).toFixed(1) + '%';
  }

  function setThermo(T, t, opts = {}) {
    el['thermo-T'].innerHTML = tr(T);
    el['thermo-t'].innerHTML = tr(t);
    if ('logT' in opts) setThermoBar(opts.logT);
    el.thermo.classList.toggle('hidden-thermo', !has('thermometer') && !opts.always);
    fitTopbar();
    if (opts.flash) {
      el.thermo.classList.add('flash');
      setTimeout(() => el.thermo.classList.remove('flash'), 900);
    }
  }
  function refreshThermo() {
    const s = GAME.scenes[state.scene];
    if (!s) return;
    const ep = typeof s.epoch === 'function' ? s.epoch(api) : s.epoch || {};
    setThermo(ep.T || '–', ep.t || '–', { logT: ep.logT }); // setThermo übersetzt selbst
    el.thermo.classList.toggle('ready', !!(s.canCool && s.canCool(api) && has('thermometer')));
  }

  // ---------- Szenen ----------
  async function goto(id, opts = {}) {
    const scene = GAME.scenes[id];
    if (!scene) throw new Error('Unbekannte Szene: ' + id);
    if (opts.transition) { hideTextbox(); await playTransition(opts.transition, opts); }
    state.scene = id;
    selectItem(null);
    renderScene();
    if (GAME.onSceneChange) GAME.onSceneChange(id);
    save();
    const first = !state.visited[id];
    state.visited[id] = true;
    if (scene.onEnter) {
      // Läuft schon ein Skript (z. B. Szenenwechsel aus einem Dialog heraus),
      // direkt weitermachen – sonst würde guarded() den Aufruf verschlucken.
      if (busy) await scene.onEnter(api, { first });
      else await guarded(() => scene.onEnter(api, { first }));
    }
  }

  function renderScene() {
    const s = GAME.scenes[state.scene];
    el['scene-title'].textContent = tr(s.title || '');
    showDebugTend();
    const bg = typeof s.background === 'function' ? s.background(api) : s.background;
    // Hintergrund: SVG-String oder Bildpfad (z. B. 'img/hoersaal.png')
    el.background.innerHTML = /^\s*</.test(bg) ? bg : `<img src="${bg}" alt="">`;
    renderHotspots();
    refreshThermo();
  }

  function renderHotspots() {
    const s = GAME.scenes[state.scene];
    el.hotspots.innerHTML = '';
    // Größere Bereiche zuerst einfügen, damit kleinere (z. B. eine Figur vor
    // einem Hintergrundobjekt) oben liegen und anklickbar bleiben.
    const list = (s.hotspots || []).slice().sort((p, q) => q.w * q.h - p.w * p.h);
    list.forEach((h) => {
      if (h.visible && !h.visible(api)) return;
      const d = document.createElement('div');
      d.className = 'hotspot';
      d.dataset.name = h.name || '';
      d.setAttribute('aria-label', h.name || '');
      d.style.left = (h.x / W) * 100 + '%';
      d.style.top = (h.y / H) * 100 + '%';
      d.style.width = (h.w / W) * 100 + '%';
      d.style.height = (h.h / H) * 100 + '%';
      if (h.round) d.style.borderRadius = '50%';
      d.addEventListener('mouseenter', () => showLabel(h));
      d.addEventListener('mouseleave', hideLabel);
      d.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (busy) return;
        hideLabel();
        guarded(() => interact(h));
      });
      d.addEventListener('contextmenu', (ev) => {
        ev.preventDefault();
        if (busy) return;
        hideLabel();
        guarded(() => (h.onLook ? h.onLook(api) : say('Lin', h.look || h.name)));
      });
      el.hotspots.appendChild(d);
    });
  }

  async function interact(h) {
    if (selectedItem) {
      const item = selectedItem;
      selectItem(null);
      const fn = h.onUse && (h.onUse[item] || h.onUse['*']);
      if (fn) return fn(api, item);
      return say('Lin', GAME.t(`${GAME.items[item].name} and ${h.name}? No, that won't help.`,
        `${tr(GAME.items[item].name)} und ${tr(h.name)}? Nein, das bringt nichts.`));
    }
    if (h.onClick) return h.onClick(api);
    return say('Lin', h.look || h.name);
  }

  function showLabel(h) {
    const it = selectedItem ? tr(GAME.items[selectedItem].name) : '';
    const verb = selectedItem ? GAME.t(`Use ${it} with `, `${it} benutzen mit `) : '';
    el['hover-label'].textContent = verb + tr(h.name || '');
    el['hover-label'].style.left = ((h.x + h.w / 2) / W) * 100 + '%';
    el['hover-label'].style.top = (h.y / H) * 100 + '%';
    el['hover-label'].style.display = 'block';
  }
  function hideLabel() { el['hover-label'].style.display = 'none'; }

  // Verhindert parallele Skripte (z. B. Doppelklicks während eines Dialogs).
  async function guarded(fn) {
    if (busy) return;
    busy = true;
    document.body.classList.add('busy');
    try { await fn(); }
    catch (e) { console.error(e); }
    finally {
      busy = false;
      document.body.classList.remove('busy');
      hideTextbox();
      renderHotspots();
      refreshThermo();
    }
  }

  // ---------- Minispiele (Overlay über der Bühne) ----------
  /*
   * await g.overlay((root, finish) => { ... })
   *   root   – leeres <div>, in das das Minispiel sein HTML schreibt
   *   finish – finish(wert) schließt das Overlay; overlay() liefert wert zurück
   * Ein Schließen-Knopf (✕) liefert null.
   */
  function overlay(build) {
    return new Promise((resolve) => {
      const o = el.overlay;
      o.innerHTML = '';
      o.classList.remove('hidden');
      const close = document.createElement('button');
      close.className = 'overlay-close';
      close.textContent = '✕';
      close.title = GAME.t('Close', 'Schließen');
      const root = document.createElement('div');
      root.className = 'overlay-body';
      const finish = (v) => {
        o.classList.add('hidden');
        o.innerHTML = '';
        resolve(v === undefined ? null : v);
      };
      close.addEventListener('click', () => finish(null));
      o.append(close, root);
      build(root, finish);
    });
  }

  // ---------- Thermometer als Zeitmaschine ----------
  // Klick auf die Thermometer-Anzeige → scene.onCool(g), falls die Szene es erlaubt.
  async function cool() {
    const s = GAME.scenes[state.scene];
    if (!has('thermometer')) return;
    if (s.canCool && s.canCool(api) && s.onCool) return s.onCool(api);
    return say('Lin', s.notYet || GAME.t('Not yet. There is still something to understand here.', 'Noch nicht. Hier gibt es noch etwas zu verstehen.'));
  }

  // ---------- Übergänge ----------
  function playTransition(kind, opts) {
    return new Promise((resolve) => {
      const t = el.transition;
      t.className = '';
      void t.offsetWidth; // Animation neu starten
      if (kind === 'bubble') {
        t.style.setProperty('--bx', ((opts.x ?? W / 2) / W) * 100 + '%');
        t.style.setProperty('--by', ((opts.y ?? H / 2) / H) * 100 + '%');
        t.className = 'bubble';
        setTimeout(() => { resolve(); setTimeout(() => (t.className = 'fade'), 0);
                           setTimeout(() => (t.className = ''), 1300); }, 2300);
      } else {
        t.className = 'fade';
        setTimeout(resolve, 600);
        setTimeout(() => (t.className = ''), 1250);
      }
    });
  }

  function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

  // ---------- Speichern / Laden ----------
  // localStorage kann in manchen Umgebungen fehlen oder werfen → immer try/catch.
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* egal */ }
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      Object.assign(state, JSON.parse(raw));
      return !!GAME.scenes[state.scene];
    } catch (e) { return false; }
  }
  function resetSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* egal */ }
  }

  // ---------- Öffentliche API für Szenen-Skripte ----------
  const api = {
    say, choose, wait, goto, give, take, has, flag, tend, dominant, overlay,
    dialogue: (id, node) => runDialogue(GAME.dialogues[id], node),
    refresh: () => { renderHotspots(); refreshThermo(); },
    redraw: () => renderScene(),
    setThermo,
    transition: playTransition,
    get state() { return state; },
  };
  GAME.api = api;

  // ---------- Sprachwechsel ----------
  const STATIC_UI = [
    ['btn-restart', 'Restart', 'Neu starten'],
    ['inv-title', 'Inventory', 'Inventar'],
    ['continue-hint', '▼ click', '▼ klicken'],
    ['cool-hint', '◂ cool down', '◂ abkühlen'],
    ['btn-dev', 'Developer mode', 'Entwicklermodus'],
  ];
  function applyStaticUI() {
    document.documentElement.lang = GAME.lang;
    STATIC_UI.forEach(([id, en, de]) => {
      document.querySelectorAll('#' + id + ', .' + id).forEach((n) => (n.textContent = GAME.t(en, de)));
    });
    el.thermo.title = GAME.t("Lin's thermometer – click to let the universe cool down",
      'Lins Thermometer – Klick: Universum abkühlen lassen');
    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === GAME.lang));
    document.title = GAME.t('Lin and the Beginning of Everything', 'Lin und der Anfang von allem');
  }
  GAME.setLang = function (lang) {
    GAME.lang = lang === 'de' ? 'de' : 'en';
    try { localStorage.setItem(LANG_KEY, GAME.lang); } catch (e) { /* egal */ }
    applyStaticUI();
    fitTopbar();
    if (state.scene) renderScene();
    renderInventory();
    if (selectedItem) selectItem(selectedItem);
    relabelTextbox();
    if (GAME.onLangChange) GAME.onLangChange();
  };

  // ---------- Kopfzeile: Thermometer bei Platzmangel in eine zweite Zeile ----------
  // Der Raumtitel soll mindestens TITLE_MIN Pixel behalten, nichts darf sich überlappen.
  const TITLE_MIN = 140;
  function fitTopbar() {
    const tb = $('topbar');
    if (!tb) return;
    const was = tb.classList.contains('two-rows');
    tb.classList.remove('two-rows');
    document.body.classList.remove('topbar-two-rows');
    const cs = getComputedStyle(tb);
    const inner = tb.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const gap = parseFloat(cs.columnGap) || 12;
    const dev = $('btn-dev');
    const devW = dev && dev.offsetParent ? dev.offsetWidth + 10 : 0;
    // Thermometer steht mittig: links und rechts bekommen je die Hälfte des restlichen Platzes
    const menuW = Array.from($('menu').children).reduce((w, c) => w + c.offsetWidth + 6, 0);
    const need = el.thermo.scrollWidth + 2 * gap + 2 * Math.max(devW + TITLE_MIN, menuW);
    const two = need > inner;
    tb.classList.toggle('two-rows', two);
    document.body.classList.toggle('topbar-two-rows', two);
    // Die Spielbreite hängt an der Zeilenzahl – nach einem Wechsel einmal neu messen
    if (two !== was) requestAnimationFrame(() => {
      const again = $('topbar').clientWidth;
      if (Math.abs(again - tb.clientWidth) > 1) fitTopbar();
    });
  }
  GAME.fitTopbar = fitTopbar;

  // ---------- Entwicklung: direkt in einen Raum springen ----------
  // Setzt den Spielstand zurück und startet den Raum frisch – mit den Gegenständen
  // aus scene.devItems (z. B. ['thermometer']), damit der Raum allein testbar ist.
  // tend (optional): überwiegende Haltung vorgeben, z. B. 'herz' – zum Testen der Enden.
  GAME.jump = function (id, tend) {
    if (!GAME.scenes[id]) return;
    const s = GAME.scenes[id];
    if (busy) {
      // Mitten in einem Dialog: Seite mit dem Zielraum neu laden (sauberster Neustart).
      const q = new URLSearchParams(location.search);
      q.set('scene', id);
      q.set('items', (s.devItems || []).join(','));
      if (tend) q.set('tend', tend); else q.delete('tend');
      location.search = q.toString();
      return;
    }
    state.inventory = (s.devItems || []).slice();
    state.flags = {};
    state.visited = {};
    state.tend = presetTend(tend);
    selectItem(null);
    renderInventory();
    goto(id);
  };
  GAME.currentScene = () => state.scene;
  function presetTend(t) {
    const z = { wut: 0, klug: 0, herz: 0 };
    if (t && t in z) z[t] = 3;
    return z;
  }
  // Spielstand löschen und von vorn beginnen (z. B. „Play again“ am Ende)
  GAME.restart = function () {
    resetSave();
    const q = new URLSearchParams(location.search);
    location.href = location.pathname + (q.has('debug') ? '?debug' : '');
  };

  // ---------- Start ----------
  GAME.start = function (startScene) {
    cacheDom();
    // Dialog-IDs merken (für "once"-Auswahlmöglichkeiten)
    Object.keys(GAME.dialogues).forEach((k) => (GAME.dialogues[k].__id = k));

    const params = new URLSearchParams(location.search);
    if (params.has('debug')) document.body.classList.add('debug');

    el['btn-restart'].addEventListener('click', () => GAME.restart());
    el.thermo.addEventListener('click', () => { if (!busy) guarded(cool); });
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => GAME.setLang(b.dataset.lang)));
    applyStaticUI();
    window.addEventListener('resize', fitTopbar);
    // Rechtsklick auf der Bühne nicht das Browsermenü öffnen lassen
    el.stage.addEventListener('contextmenu', (ev) => ev.preventDefault());
    // Klick ins Leere hebt die Gegenstandsauswahl auf
    el.stage.addEventListener('click', () => { if (!busy && selectedItem) selectItem(null); });

    // ?scene=inflation springt direkt in eine Szene (zum Testen)
    const jump = params.get('scene');
    if (jump && GAME.scenes[jump]) {
      (params.get('items') || '').split(',').filter(Boolean).forEach((i) => state.inventory.push(i));
      state.tend = presetTend(params.get('tend'));
      renderInventory();
      return goto(jump);
    }
    if (load()) {
      renderInventory();
      renderScene();
      return;
    }
    renderInventory();
    goto(startScene);
  };
})();
