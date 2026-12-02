# Evil OS

Y2K-Duotone-Betriebssystem als **Desktop-Widget** (Tauri, ohne Fensterrahmen und mit transparentem Hintergrund). Ein halbtransparentes Handy im BlackBerry-Querformat mit Uhr, Todo, Notizen, Musik, Chat, Mail, KI, Zwischenablage, Reader, Rechner, Übersetzer, Wetter und einem Pixel-Hasen als Maskottchen.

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
mods/               Beispiel für das spätere Mod-Format
scripts/            bundle.py (Einzeldatei), push-to-github.sh
```

Wichtig: Die Module sind **klassische Skripte mit gemeinsamem globalem Gültigkeitsbereich**. Die Dateinamen-Nummern bestimmen die Ladereihenfolge. Details in `docs/ARCHITECTURE.md`.

## Status

Prototyp. Konten (WhatsApp, Discord, Gmail, Notion, Apple Music, SoundCloud) sind Demo-Oberflächen. Siehe `docs/ROADMAP.md` für den Stand und die offenen Punkte.
