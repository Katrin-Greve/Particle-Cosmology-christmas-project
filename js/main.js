// Entwicklermodus erlauben (Button „Developer mode“ oben links + Raumleiste).
// Für die fertige Version auf false setzen: dann gibt es weder Button noch Leiste.
GAME.DEV = true;

// Startpunkt: Alle Szenen sind registriert – los geht's im Hörsaal.
GAME.start('hoersaal');
if (GAME.DEV) GAME.devPanel();
else GAME.noDev();
