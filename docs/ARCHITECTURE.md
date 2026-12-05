# Architektur

## Frontend ohne Build-Schritt

`src/index.html` lädt die CSS-Dateien und danach die JS-Dateien **in Dateinamen-Reihenfolge**. Alle Skripte teilen sich den globalen Gültigkeitsbereich (`const`/`function` auf oberster Ebene sind überall sichtbar). Das hält die Module klein und kompatibel mit Tauri, Browser und Artifact-Bundle. Später kann auf ES-Module + Vite umgestellt werden.

| Datei | Inhalt |
|---|---|
| `00-core.js` | Helfer (`$`, `esc`, `ic`), SVG-Icons `IC`, Daten (Töne, Demo-Chats), Zustand `S`, `save()`/`load()` (localStorage `evilos.v14`) |
| `10-theme.js` | Farbschemata, `themeVars`, `applyTheme`, Theme-Editor-Logik |
| `20-audio.js` | WebAudio: Klingeltöne (`TONES`, `playTone`), Musik-Engine (Synth-Demo + lokale Dateien), ID3-Tags, Cover (monochrom gedithert), Visualizer + 3-Band-Licht (`--bass/--mid/--high`) |
| `30-ui.js` | Dynamic-Island-Logik: `notify`, Pills, Popups, Live-Chips, Lichteffekte, Quick-Menü, Desktop-Brücke `nativeCall` |
| `50-weather.js` | Wetter (Open-Meteo), Standort, Ansichten |
| `51-clock.js` | Wecker, Timer (Fokus/Pause getrennt), Stoppuhr |
| `52-tools.js` | Rechner, Zwischenablage, Reader (Sprachausgabe), KI-Anbieter, Übersetzer, Einstellungen (`SET`, `chg`) |
| `60-screens.js` | Screen-Tabelle `SC` (Home, Todo, Notizen, Musik, Chat, Mail, Wetter ...) |
| `61-screens-extra.js` | Weitere Screens per `Object.assign(SC, {...})` (KI, Clip, Reader, Rechner, Übersetzer, Themes, Optionen) |
| `62-widgets.js` | Widget-Registry, Dashboard, Editor, Web-App-Links |
| `63-games.js` | Spiele und Media-Launcher |
| `64-integrations.js` | Notion und Gumroad: Verbindungszustände, Listen und Kacheln |
| `70-render.js` | Navigation (`go`, `backN`, `home`), `render()`, Quick-Controls (rechter Pod), Dock, `act()`, `fsubmit()` |
| `90-main.js` | Event-Verdrahtung, Zeitgeber, Start (`load → dockInit → look → render`) |

## Screens

Ein Screen ist ein Eintrag in `SC`:

```js
meinScreen: {
  t: "TITEL" | () => "TITEL",     // Kopfzeile
  r: () => "<html>",               // Inhalt (String)
  ol: "Bestätigen-Label" | fn,     // Mitte der unteren Leiste
  ok() {},                         // Enter / Mitte
  sr: ["Label" | fn, () => {}],    // rechte Leiste ("Weiter")
  nav(x, y) {}                     // Pfeile: x=-1/1, y=-1/1
}
```

Zurück ist immer die linke Leiste/History (`S.hist`). Tabs (Pills) laufen über die Tabelle `TABS` (`S[T.k]` hält den aktiven Reiter).

## Zustand und Speicherung

Alles Laufende liegt in `S`. `KEYS` in `00-core.js` listet die dauerhaft gespeicherten Felder, `save()` schreibt alle 3 s und bei `pagehide`. Notion und Gumroad nutzen den System-Schlüsselbund über Tauri. Ihre Ergebnisse liegen nur im laufenden Prozess. Die ältere KI-Ansicht verwaltet ihre Schlüssel weiterhin im localStorage.

## Eingabefelder

Felder haben die Klasse `fld` und eine feste `id` (z. B. `fTodo`, `fChat`). `render()` merkt sich Inhalt, Fokus und Cursor und stellt sie wieder her. Enter wird zentral in `fsubmit(t)` (`70-render.js`) verarbeitet.

## Desktop-Hülle (Tauri)

`src-tauri/tauri.conf.json`: `transparent: true`, `decorations: false`, `shadow: false`, `withGlobalTauri: true`. Das Frontend erkennt Tauri über `window.__TAURI__` (Klasse `native` am `<html>`), blendet den Hinweistext aus und skaliert nicht. Rust-Befehle für Fensteraktionen, externe Browser-Links und lesende Notion-/Gumroad-Abfragen. Ziehen des Fensters: Attribut `data-tauri-drag-region` auf dem Gehäuse (Berechtigung `core:window:allow-start-dragging`).

## Vorschau-Bundle

`python3 scripts/bundle.py ziel.html` inlined alle CSS/JS-Dateien in eine HTML-Datei (z. B. für Claude-Artifacts). Ob Browser-Netzwerk und Standort funktionieren, hängt vom jeweiligen Vorschaukontext ab. Tauri-Befehle stehen im HTML-Bundle nicht zur Verfügung.
