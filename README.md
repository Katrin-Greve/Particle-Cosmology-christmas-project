# Lin and the Beginning of Everything

Ein kleines Point-and-Click-Adventure (Spielsprache: Englisch) im Browser zur Vorlesung **Particle Cosmology** (WiSe 26/27, Uni Münster) –
Weihnachts-Bonusprojekt (Set 11).

Lin sitzt früh morgens in der Kosmologie-Vorlesung, als genau das passiert, was „praktisch nie“ passiert:
Neben ihr nukleiert eine Blase des wahren Vakuums. Plötzlich steht sie am Anfang des Universums und muss sich
mit Teilchen unterhalten, um Epoche für Epoche zurück nach Hause zu kommen. Ihr Thermometer ist ihre Zeitmaschine.

## Spielen

Sprache: Flaggen oben rechts (🇩🇪 / 🇬🇧), die Wahl wird im Browser gespeichert.

`index.html` im Browser öffnen – per Doppelklick, ohne Server oder Installation.

- **Linksklick:** benutzen / reden
- **Rechtsklick:** ansehen
- **Gegenstand anwenden:** im Inventar anklicken, dann auf das Ziel klicken
- **Thermometer oben anklicken:** Universum abkühlen lassen (sobald der Raum gelöst ist)
- Haltungsentscheidungen sind markiert: ✊ Wut · 🧠 Klugheit · ❤️ Herz

## Testhilfen

- **Button „Developer mode“ oben links** blendet die Raumleiste links ein/aus. Klick auf einen Raum springt direkt dorthin und startet ihn frisch. Die vier „Ending“-Einträge zeigen die Enden mit vorgegebener Haltung. Für die fertige Version `GAME.DEV = false` in `js/main.js` setzen – dann verschwinden Button und Leiste. Neue Räume in `GAME.roomOrder` (`js/dev.js`) eintragen und in der Szene `devItems` angeben (z. B. `['thermometer']`).

- `index.html?debug` – zeigt die klickbaren Bereiche und die Haltungszähler
- `index.html?scene=inflation&items=thermometer` – springt direkt in eine Szene (mit Gegenständen)
- „Restart“ oben rechts löscht den Spielstand

## Aufbau

```
index.html            Seite
css/style.css         Aussehen
js/engine.js          Mini-Engine: Szenen, Hotspots, Inventar, Dialoge, Thermometer, Speichern
js/art.js             Platzhalter-Grafiken (SVG, Strichmännchen) + Inventar-Icons
js/art-rooms.js       Grafiken der Räume 3–9
js/i18n-de.js         deutsche Übersetzung aller Texte (englischer Text → deutscher Text)
js/items.js           Gegenstände
js/scenes/*.js        eine Datei pro Raum (Hintergrund, Hotspots, Dialoge, Rätsel)
js/dev.js             Entwicklungsleiste (Raumliste links)
js/main.js            Start
```

### Neuen Raum anlegen

1. `js/scenes/<raum>.js` anlegen (Vorlage: `inflation.js`) und in `index.html` vor `main.js` einbinden.
2. `GAME.scenes.<raum> = { title, epoch: { T, t }, background, hotspots: [...] }`
3. Hotspots in Koordinaten der 960 × 540-Bühne angeben (`?debug` hilft beim Ausrichten).
4. Hintergrund kann ein SVG-String oder ein Bild sein (`background: 'img/<raum>.png'`).

### Skript-API (in `onClick`, `onUse`, `onEnter`, Dialogknoten)

| Aufruf | Wirkung |
|---|---|
| `await g.say(sprecher, text)` | Textzeile zeigen, auf Klick warten |
| `await g.choose(sprecher, text, [optionen])` | Auswahl, liefert Index |
| `await g.dialogue(id)` | Dialogbaum aus `GAME.dialogues[id]` abspielen |
| `g.give(id)` / `g.take(id)` / `g.has(id)` | Inventar |
| `g.flag(name)` / `g.flag(name, wert)` | Spielzustand lesen / setzen |
| `g.tend('wut' \| 'klug' \| 'herz')` | Lins Haltung zählen (bei Dialogoptionen einfach `tend: 'herz'` angeben) |
| `g.dominant()` | überwiegende Haltung oder `null` bei Gleichstand – fürs Ende |
| `await g.goto(szene, { transition: 'fade' \| 'bubble' })` | Raumwechsel |
| `g.setThermo(T, t, { flash, logT })` | Thermometer-Anzeige; `logT` = log10(T/GeV) setzt die Markierung im Farbbalken (rot = heiß, blau = kalt; `null` = kein Plasma). In der Szene einfach `epoch: { T, t, logT }` angeben. |
| `await g.overlay((root, finish) => …)` | Minispiel über der Bühne; `finish(wert)` schließt es |
| `canCool(g)` / `onCool(g)` / `notYet` (in der Szene) | Klick auf das Thermometer: Universum abkühlen lassen → nächster Raum |
| `g.redraw()` | Szene neu zeichnen (nach Zustandsänderung) |

### Übersetzung

Texte stehen im Code auf Englisch. `js/i18n-de.js` ordnet jedem englischen Text den deutschen zu.
Neue Texte: englisch in die Szene schreiben und in `js/i18n-de.js` ergänzen. Für Texte mit Variablen
`GAME.t(`englisch ${x}`, `deutsch ${x}`)` verwenden, für Dezimalzahlen `num('2.7')` (wird auf Deutsch zu 2,7).
In der Browser-Konsole zeigt `GAME.missing` alle Texte, die im deutschen Spiel noch ohne Übersetzung angezeigt wurden.
