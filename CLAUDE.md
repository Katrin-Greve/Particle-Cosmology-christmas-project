# Hinweise für Claude

- Arbeite ausschließlich in diesem Repository (`Katrin-Greve/Particle-Cosmology-christmas-project`), an keinem anderen.
- Konzept, Raumliste, Entscheidungen und Stand stehen im Design-Dokument im claude.ai-Projekt
  „Particle Cosmology project“ (`claude/design-dokument-point-and-click.md`). Dort nach jeder Sitzung aktualisieren.
- Die Vorlesungsnotizen sind privat („do not share“): nie ins Repo legen und keine Texte wörtlich übernehmen.
- Das Spiel muss per Doppelklick auf `index.html` laufen: keine ES-Module, kein Build-Schritt, keine externen Abhängigkeiten.
- Das Spiel ist **zweisprachig (Englisch/Deutsch)**, umschaltbar über die Flaggen oben rechts. Im Code stehen die Texte auf Englisch
  (Zahlen mit Punkt: 2.725 K). **Jeder neue sichtbare Text braucht einen deutschen Eintrag in `js/i18n-de.js`**
  (Schlüssel = exakt der englische Text, deutsch mit Dezimalkomma: 2,725 K). Zusammengesetzte Texte mit `GAME.t('english', 'deutsch')`,
  Texte in Grafiken/Minispielen mit `GAME.tr(...)`, Dezimalzahlen mit `num(...)`. Fehlende Übersetzungen zeigt `GAME.missing`.
  Code-Kommentare dürfen deutsch sein.
- Haltungsentscheidungen immer mit `tend: 'wut' | 'klug' | 'herz'` anlegen – die Engine zeigt dann automatisch ✊ / 🧠 / ❤️ an.
- Physik korrekt halten (Crossover ≠ Phasenübergang usw.).
- Dialogtexte sind Entwürfe; die Nutzerin überarbeitet sie später – nicht ungefragt umformulieren.
