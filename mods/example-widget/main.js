// Platzhalter für das spätere Mod-Format (siehe docs/MODS.md).
// Ein Widget exportiert render(ctx) -> HTML-String und optional ok/sr/nav wie ein Screen in src/js/60-screens.js.
export default {
  render(ctx) { return `<div class="c">${ctx.settings.greeting}, Evil OS!</div>`; },
  ok(ctx) { ctx.notify({ title: "Beispiel", text: "Enter gedrückt" }); }
};
