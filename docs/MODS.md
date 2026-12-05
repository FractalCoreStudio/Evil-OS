# Eigene Dashboard-Widgets

Die Widget-Auswahl verwendet `registerDashboardWidget` in `src/js/62-widgets.js`. Eigene Module im Projekt können darüber Kacheln registrieren. Die App speichert je Kachel Kennung, Breite, Höhe und Ansicht. Die Kennung sollte nach Veröffentlichung stabil bleiben.

Ein lokales Widget, das offene Aufgaben zählt:

```js
registerDashboardWidget("offene-aufgaben", {
  name: "Offene Aufgaben",
  icon: "todo",
  views: ["Zähler"],
  render: () => [
    `<div class="tv big">${S.todos.filter(task => !task.d).length}</div>`,
    "todo"
  ]
});
```

Speichere das Modul unter `src/js/` und lade es in `src/index.html` nach `62-widgets.js` und vor `90-main.js`. Der Renderer erhält die aktuelle Ansicht, die Breite in einer bis fünf Spalten und die Höhe in einer bis sechs Zeilen. Während der Nutzer die Ecke zieht, erhält der Renderer die jeweils aktuelle Vorschaugröße. Der zweite Rückgabewert ist die Kennung des Screens beim Öffnen, etwa `todo` oder `clock:1`. Texte aus externen Quellen mit `esc` maskieren. Notion und Gumroad in `64-integrations.js` zeigen, wie sich dieselbe Verbindung für Widget und Detailansicht verwenden lässt.

Der Beispielordner unter `mods/` zeigt einen früheren Entwurf für importierbare Widgets. Import und Ausführung fremder Skripte waren Teil dieses Entwurfs. Für eine spätere Freigabe bietet sich ein deklaratives Format mit expliziten Datenquellen und Berechtigungen an.
