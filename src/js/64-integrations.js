/* Each provider exposes the same read-only snapshot to its screen and dashboard widget. */
const PROVIDERS = {
  notion: {
    name:"Notion", icon:"notion", records:"Seiten", empty:"Keine freigegebenen Seiten gefunden.",
    setup:"Erstelle eine interne Integration mit Lesezugriff und gib die gewünschten Seiten für sie frei.",
    settings:"https://www.notion.so/my-integrations"
  },
  gumroad: {
    name:"Gumroad", icon:"bolt", records:"Produkte", empty:"Für dieses Konto wurden keine Produkte gefunden.",
    setup:"Erstelle in den Gumroad-Einstellungen einen API-Zugriff für deine eigenen Produkte.",
    settings:"https://gumroad.com/settings/advanced"
  }
};

const providerState = Object.fromEntries(Object.keys(PROVIDERS).map(id => [id, {
  phase:"idle", items:[], updated:0, error:""
}]));
const providerTime = stamp => new Date(stamp).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});

function providerStatus(id) {
  const state = providerState[id];
  if (!TAURI?.core) return "In der Desktop-App verfügbar";
  if (state.phase==="busy") return "Wird geladen …";
  if (state.error) return state.updated?"Datenstand "+providerTime(state.updated):"Verbindung prüfen";
  if (state.updated) return "Aktualisiert "+providerTime(state.updated);
  return state.phase==="idle"?"Status offen":"Einrichten";
}

function providerTile(id) {
  const state = providerState[id], meta = PROVIDERS[id];
  const body = state.updated ? `${state.items.length}${state.more?"+":""} ${meta.records}` : providerStatus(id);
  const detail = state.updated ? providerStatus(id) : "Lesender Zugriff";
  return `<div class="tv">${body}</div><div class="ts">${detail}</div>`;
}

function providerScreen(id) {
  const meta = PROVIDERS[id], state = providerState[id], native = !!TAURI?.core;
  const busy = state.phase==="busy";
  const controls = native ? `
    <div class="connection-actions">
      <button class="screen-button" data-provider="${id}" data-command="refresh"${busy?" disabled":""}>Aktualisieren</button>
      ${state.updated||state.phase==="error"?`<button class="screen-button" data-provider="${id}" data-command="forget"${busy?" disabled":""}>Lokalen Token löschen</button>`:""}
      <button class="screen-button" data-provider="${id}" data-command="setup">Token erstellen ↗</button>
    </div>
    ${!state.updated?`<p class="ts">${meta.setup} Evil OS speichert den Token im System-Schlüsselbund.</p>
    <form data-provider-form="${id}" autocomplete="off">
      <label for="provider-token-${id}">API-Token</label>
      <input id="provider-token-${id}" name="token" type="password" maxlength="1024" required${busy?" disabled":""}>
      <button class="screen-button" type="submit"${busy?" disabled":""}>Verbinden</button>
    </form>`:""}` : `<p>Die Desktop-App verbindet dein Konto und speichert den API-Token im System-Schlüsselbund.</p>
    <button class="screen-button" data-web-app="${id}">${meta.name} im Browser öffnen ↗</button>`;
  const records = state.items.length ? `<ul class="provider-records">${state.items.map((item,index) =>
    `<li>${item.url?`<button class="screen-button" data-provider="${id}" data-command="record" data-item="${index}">${esc(item.title)} ↗</button>`:esc(item.title)}</li>`
  ).join("")}</ul>${state.more?'<p class="ts">Es sind weitere Einträge beim Anbieter verfügbar.</p>':""}` : state.updated?`<p>${meta.empty}</p>`:"";
  return `<div class="connection-card">
    <header><span>${ic(meta.icon,18)} ${meta.name}</span><small role="status" class="connection-status">${providerStatus(id)}</small></header>
    ${state.error?`<p role="alert">${esc(state.error)}</p>`:""}${controls}${records}
  </div>`;
}

SC.connections = {
  t:"Verbindungen", ol:"", ok:noop, nav:noop,
  r:() => `<div class="connection-list">
    ${Object.entries(PROVIDERS).map(([id,meta]) => `<div class="connection-card">
      <header><span>${ic(meta.icon,18)} ${meta.name}</span><small class="connection-status">${providerStatus(id)}</small></header>
      <p class="ts">${meta.records} · Lesender Zugriff</p>
      <button class="screen-button" data-screen="${id}">Öffnen</button>
    </div>`).join("")}
    <div class="connection-card"><header>Web-Apps</header><p class="ts">Diese Dienste öffnen im Systembrowser.</p>
      <div class="connection-actions">
        ${[["gmail","Gmail"],["discord","Discord"],["whatsapp","WhatsApp"],["applemusic","Apple Music"],["soundcloud","SoundCloud"],["spotify","Spotify"]].map(([id,name]) =>
          `<button class="screen-button" data-web-app="${id}">${name} ↗</button>`).join("")}
      </div>
    </div>
  </div>`
};
for (const [id,meta] of Object.entries(PROVIDERS)) {
  SC[id]={t:meta.name,r:()=>providerScreen(id),ol:"",ok:noop,nav:noop};
  registerDashboardWidget(id,{
    name:meta.name, icon:meta.icon, views:[meta.records],
    render:()=>[providerTile(id),id]
  });
}

function redrawProvider(id) {
  if (S.scr===id||S.scr==="connections"||(id==="notion"&&S.scr==="notes"&&S.ntab)||
      (S.scr==="home"&&!S.wge&&wgList().some(widget=>widget[0]===id))) render();
}

async function syncProvider(id, token) {
  const state = providerState[id];
  if (!TAURI?.core||state.phase==="busy") return;
  state.phase="busy";
  state.error="";
  redrawProvider(id);
  try {
    const result = await nativeCall("integration_snapshot",{provider:id, token:token||null});
    Object.assign(state,{phase:result?"ready":"setup",items:result?.items||[],more:!!result?.more,updated:result?Date.now():0});
  } catch (error) {
    Object.assign(state,{phase:"error",error:typeof error==="string"?error:"Der Dienst konnte nicht geladen werden."});
  }
  redrawProvider(id);
}

async function forgetProvider(id) {
  const state=providerState[id];
  if (state.phase==="busy") return;
  state.phase="busy";
  state.error="";
  redrawProvider(id);
  try {
    await nativeCall("integration_forget",{provider:id});
    Object.assign(state,{phase:"setup",items:[],more:false,updated:0});
  } catch (error) {
    Object.assign(state,{phase:"error",error:typeof error==="string"?error:"Der Token konnte nicht gelöscht werden."});
  }
  redrawProvider(id);
}

function checkProviders() {
  const ids = PROVIDERS[S.scr] ? [S.scr] :
    S.scr==="notes"&&S.ntab ? ["notion"] :
    S.scr==="home" ? wgList().map(widget => widget[0]).filter(id => PROVIDERS[id]) : [];
  for (const id of ids) {
    if (providerState[id].phase==="idle") syncProvider(id);
  }
}

document.addEventListener("submit",event => {
  const id = event.target.dataset.providerForm;
  if (!PROVIDERS[id]) return;
  event.preventDefault();
  const field = event.target.elements.token, token = field.value.trim();
  field.value="";
  if (token) syncProvider(id,token);
});
document.addEventListener("click",event => {
  const button = event.target.closest("[data-provider][data-command]");
  if (!button) return;
  const {provider,command,item} = button.dataset;
  if (command==="setup") openExternal(PROVIDERS[provider].settings);
  if (command==="refresh") syncProvider(provider);
  if (command==="forget") forgetProvider(provider);
  if (command==="record") {
    const url = providerState[provider].items[+item]?.url;
    if (url) openExternal(url);
  }
});
