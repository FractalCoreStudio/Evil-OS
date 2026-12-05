# Evil OS

Y2K-Duotone-Betriebssystem als **Desktop-Widget** (Tauri, ohne Fensterrahmen und mit transparentem Hintergrund). Ein halbtransparentes Handy im BlackBerry-Querformat mit anpassbarem Dashboard, Uhr, Aufgaben, Notizen, Musik, Wetter und weiteren lokalen Tools.

## Schnellstart

Vorschau im Browser (keine Installation nötig):

```bash
npm run serve        # http://localhost:8080
```

Desktop-App (Tauri 2):

```bash
# Voraussetzungen: Node 20+, Rust (rustup), plattformspezifische Tauri-Abhängigkeiten
# https://v2.tauri.app/start/prerequisites/
npm install
npm run dev          # Fenster ohne Rahmen, transparent
npm run build        # Installer in src-tauri/target/release/bundle
```

Einzelne HTML-Datei für Vorschauen (z. B. Claude-Artifacts):

```bash
npm run preview      # schreibt dist/evil-os.single.html
```

## Projektstruktur

```
src/                Frontend (reines HTML/CSS/JS, kein Build-Schritt)
  index.html        Gerät, Screen, Pods, Dock; lädt css/ und js/ der Reihe nach
  css/              base, device, lcd, controls, dock
  js/               Module in Ladereihenfolge (00-core ... 90-main)
src-tauri/          Desktop-Hülle (Rust): Fenster, Quick-Menü-Befehle
docs/               ARCHITECTURE, ROADMAP, THEMES, MODS
mods/               Früherer Entwurf für importierbare Widgets
scripts/            bundle.py (Einzeldatei)
```

Wichtig: Die Module sind **klassische Skripte mit gemeinsamem globalem Gültigkeitsbereich**. Die Dateinamen-Nummern bestimmen die Ladereihenfolge. Details in `docs/ARCHITECTURE.md`.

## Widgets

Über **Widgets bearbeiten** lassen sich Kacheln am Griff verschieben und durch Ziehen an der Ecke skalieren. Die Vorschau passt sich beim Ziehen an. Im Kachelmenü gibt es Formatvorlagen und individuelle Größen von einer bis fünf Spalten und einer bis sechs Zeilen.

Aufgaben, Notizen, Musik, Wetter und Fokus haben je nach Größe eigene Bedienelemente auf dem Dashboard. Öffne über das Stecknadel-Symbol an **Uhr** oder **Fokus** ein separates Fenster. In der Tauri-App sind diese Fenster verschieb- und skalierbar. Der Fokus-Timer wird vom Dashboard gesteuert und im separaten Fenster gespiegelt. Die Browser-Vorschau bildet das mit einem zusätzlichen Browserfenster ab.

## Verbindungen

- **Notion** zeigt die zuletzt bearbeiteten Seiten, die für eine interne Integration mit Lesezugriff freigegeben sind. Die Verbindung findest du unter **Verbindungen → Notion** oder im Notion-Reiter der Notizen.
- **Gumroad** zeigt Produkte des verbundenen Verkäuferkontos. Lege in den erweiterten Gumroad-Einstellungen eine API-Anwendung an und nutze einen Token mit Produkt-Lesezugriff (`view_public`).
- Füge beide Kacheln über **Widgets → Hinzufügen** zum Dashboard hinzu. Die Desktop-App speichert verifizierte Tokens im System-Schlüsselbund. Unter Linux muss ein Secret Service verfügbar sein. Ergebnisse liegen bis zum Beenden in der App und lassen sich manuell aktualisieren.
- **Gmail, Discord, WhatsApp, Apple Music, SoundCloud und Spotify** lassen sich im Systembrowser öffnen. Die beispielhaften Mail-, Chat- und Musikansichten sind als Demo gekennzeichnet.

Eigene Widgets im Quellcode sind in [docs/MODS.md](docs/MODS.md) beschrieben. Den Stand der Store-Veröffentlichung und der übrigen Anbindungen findest du in [docs/ROADMAP.md](docs/ROADMAP.md).
