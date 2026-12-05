# Stand und nächste Schritte

## Dashboard und lokale Funktionen

Die Vorschau enthält das durchsichtige Gehäuse, das Steuerkreuz, Themes, den ausfahrbaren Launcher und ein konfigurierbares Dashboard. Aufgaben, Notizen, Focus-Timer, lokale Medien, Reader und Rechner sind lokal bedienbar. Wetter lädt nach der Ortswahl und kennzeichnet fehlende oder zwischengespeicherte Daten.

Im Bearbeitungsmodus bleiben die Kacheln auf dem Dashboard. Kacheln ziehen, um sie zu verschieben. Die untere rechte Ecke ziehen, um die Größe zu ändern. Das Kachelmenü bietet dieselben Änderungen per Tastatur. Neue projektinterne Widgets können sich bei der Registry anmelden. Ein Importformat für von Nutzern geteilte Widgets ist eine spätere Ausbaustufe.

## Verbindungen

| Dienst | Stand | Nächster Schritt |
| --- | --- | --- |
| Notion | Lesende Liste freigegebener Seiten per internem Token | Bei breiter Verteilung öffentlichen OAuth-Fluss und passende Berechtigungen festlegen. |
| Gumroad | Lesende Produktliste per Verkäufer-Token | Bei Bedarf Verkäufe als eigene, ausdrücklich autorisierte Ansicht ergänzen. |
| Gmail | Web-App und lokale Demo | Google OAuth und den Umfang für ungelesene Nachrichten klären. Google zählt Gmail-Lesezugriff zu den eingeschränkten Berechtigungen. [Google](https://developers.google.com/workspace/gmail/api/auth/scopes) |
| Discord und WhatsApp | Web-Apps und lokale Demos | Nur unterstützte Rollen und APIs verwenden. WhatsApp Business ist ein Produkt für Geschäftsnachrichten. [Meta](https://developers.facebook.com/docs/whatsapp/cloud-api/) |
| Apple Music, SoundCloud, Spotify | Web-App-Links und lokaler Player | Pro Anbieter entscheiden, ob Metadaten oder Wiedergabe gebraucht werden. |
| KI und Übersetzer | Ältere direkte API-Aufrufe | Anbieter und Modelle mit echten Konten verifizieren. KI-Schlüssel in den System-Schlüsselbund verschieben und vor Übersetzungen den externen Dienst sichtbar machen. |

## Windows-Veröffentlichung

1. Einen Windows-Build auf Windows 10 und 11 installieren. Transparentes Fenster, WebView2, verschiedene DPI-Werte, Wiederöffnen, Deinstallation und die Windows-Anmeldeinformationsverwaltung testen. Notion und Gumroad mit realen Testkonten prüfen.
2. Datenschutzinformationen zu gespeicherten Inhalten und Datenübertragungen vorbereiten. Für einen kommerziellen Release auf eine kommerziell lizenzierte Wetter-API umstellen. [Open-Meteo](https://open-meteo.com/en/terms)
3. Den Microsoft Store zuerst prüfen. Für die bestehende Tauri-App kommen ein gehosteter, signierter MSI-/EXE-Installer und eine MSIX-Paketierung infrage. [Microsoft](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/choose-distribution-path)
4. Steam erst einplanen, wenn Evil OS in eine der akzeptierten Softwarekategorien fällt, etwa mit konkreten Funktionen als Player Tool. Valve entscheidet über die Aufnahme. [Steam Direct](https://partner.steamgames.com/steamdirect/)

## Ideen aus dem Prototyp

- Spracheingabe, Controller-Support und Bluetooth-Einstellungen.
- App-spezifische Optionen und Theme-Import/-Export.
- Lokale Steam-Spiele starten, Video-Unterstützung ausbauen und den Reader um lokale Stimmen ergänzen.
- Kalender, Weltzeit, Habit-Tracker, System-Monitor und weitere lokale Widgets.
