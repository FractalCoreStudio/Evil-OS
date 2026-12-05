# Themes

Ein Theme besteht aus vier Werten: `h` (Farbton des Gehäuses/Displays), `s` (Sättigung 0-100), `h2` (Farbton der LEDs/Akzente) und optional `ls` (LED-Sättigung, 0 = weiß). `themeVars(t, hell)` berechnet daraus alle CSS-Variablen für Dunkel und Hell. Presets stehen in `THEMES` (`10-theme.js`): Grün, Blau, Pink, Amber, Violett, Gameboy, Cyber, Sakura, Lava, Mono.

Eigene Themes: Optionen, Theme, "Eigenes Theme". Der Editor zeigt Änderungen live; Speichern legt sie in `S.cth` ab (bleibt erhalten). Presets lassen sich bearbeiten (sie werden als Kopie gespeichert).

Geplant: Export/Import als JSON, Theme-Teilen, freie Wahl einzelner Farben, tageszeitabhängiges Shading (Solar-UI).
