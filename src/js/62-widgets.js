/* Widget definitions are built in. Layouts retain the persisted [type, width, height, view] format. */
const WGD = [["tasks",3,2,0],["clock",2,2,1],["music",2,1,0],["weather",2,1,1],["timer",1,1,1]];
const WGT = {
  tasks:["Aufgaben","todo",["Liste","Fortschritt"]],
  clock:["Uhr","alarm",["Analog","Digital","Minimal"]],
  music:["Musik","music",["Player","Mini"]],
  weather:["Wetter","cloud",["Groß","Kompakt"]],
  timer:["Fokus","timer",["Ring","Text"]],
  notes:["Notizen","note",["Letzte","Zähler"]],
  alarm:["Wecker","alarm",["Zeit"]],
  games:["Games","gamepad",["Highscore"]],
  mail:["Mail · Demo","mail",["Zähler"]],
  chat:["Chat · Demo","chat",["Zähler"]],
  spotify:["Spotify ↗","music",["Karte","Kompakt"]],
  netflix:["Netflix ↗","film",["Karte","Kompakt"]],
  youtube:["YouTube ↗","film",["Karte","Kompakt"]]
};
const widgetRenderers = Object.create(null);

function registerDashboardWidget(id, {name, icon, views, render}) {
  if (!/^[a-z][a-z0-9-]*$/.test(id)||Object.hasOwn(WGT,id)) {
    throw new Error("Widget-Kennung fehlt oder ist bereits vergeben: "+id);
  }
  WGT[id]=[name,icon,views];
  widgetRenderers[id]=render;
}

const wgList = () => S.wg || WGD;
const WIDGET_MAX_COLUMNS = 5, WIDGET_MAX_ROWS = 6;
const WIDGET_SIZES = [
  ["1×1","Mini"],["2×1","Breit"],["2×2","Kompakt"],["3×2","Groß"],
  ["5×1","Leiste"],["2×4","Hoch"],["4×3","Übersicht"],["5×6","Maximal"]
];

function clkSvg() {
  const ticks=Array.from({length:12},(_,i)=>
    `<path d="M50 7V${i%3?11:15}" transform="rotate(${i*30} 50 50)"/>`
  ).join("");
  return `<svg class="aclk" viewBox="0 0 100 100" aria-hidden="true">
    <circle class="rim" cx="50" cy="50" r="48"/><g class="tk">${ticks}</g>
    <line class="hh" x1="50" y1="50" x2="50" y2="27"/>
    <line class="mh" x1="50" y1="50" x2="50" y2="14"/>
    <line class="sh" x1="50" y1="57" x2="50" y2="10"/>
    <circle class="cp" cx="50" cy="50" r="3.5"/>
  </svg>`;
}

function widgetClock(view,w,h) {
  const analog=view===0, date=h>=2||w>=3, seconds=view!==2&&(w>=3||!analog&&w>=2&&h>=3);
  return `<div class="tile-clock${analog?" analog":""}">
    ${analog?clkSvg():""}
    <div><time class="widget-number" data-widget-time="${seconds?"seconds":"minutes"}"></time>
    ${date?'<div class="widget-caption" data-widget-date></div>':""}</div>
  </div>`;
}

function widgetClockTick() {
  const date=new Date(), sec=date.getSeconds(), min=date.getMinutes()+sec/60, hour=date.getHours()%12+min/60;
  const time=p2(date.getHours())+":"+p2(date.getMinutes());
  const day=date.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"short"});
  for(const node of document.querySelectorAll("[data-widget-time]")){
    const value=time+(node.dataset.widgetTime==="seconds"?":"+p2(sec):"");
    if(node.textContent!==value)node.textContent=value;
    node.dateTime=value;
  }
  for(const node of document.querySelectorAll("[data-widget-date]")){
    if(node.textContent!==day)node.textContent=day;
  }
  for(const node of document.querySelectorAll(".aclk")){
    for(const [hand,angle] of [["hh",hour*30],["mh",min*6],["sh",sec*6]]){
      node.querySelector("."+hand)?.setAttribute("transform",`rotate(${angle} 50 50)`);
    }
  }
}

function widgetButton(action, label, icon, value="") {
  return `<button class="widget-button${icon?" icon":""}" type="button" data-widget-action="${action}"
    data-widget-value="${value}" aria-label="${esc(label)}" title="${esc(label)}">${icon?ic(icon,16):esc(label)}</button>`;
}

function widgetFocus(timer, view, w, h, desktop=false) {
  const action=timer.run?"Pausieren":timer.act?"Fortsetzen":"Fokus starten";
  const wide=w>=2, detailed=h>=2||desktop, dial=view===0&&detailed&&wide;
  const controls=`<div class="widget-controls">
    ${widgetButton("focus-toggle",action,timer.run?"pause":"play")}
    ${timer.act&&(wide||desktop)?widgetButton("focus-reset","Fokus zurücksetzen","reset"):""}
  </div>`;
  return `<div class="tile-focus${dial?" with-dial":""}">
    <div class="focus-readout">
      ${dial?`<svg class="focus-dial" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="focus-arc" cx="22" cy="22" r="18" pathLength="100"/></svg>`:""}
      <div><span class="widget-number" data-focus-time>${mm(timer.act?timer.left:timer.fm*60)}</span>
      ${detailed?`<div class="widget-caption">${timer.act?(timer.run?(timer.brk?"Pause läuft":"Fokus läuft"):"Angehalten"):"Fokuszeit"}</div>`:""}</div>
    </div>
    ${controls}
    ${detailed&&wide&&!dial?`<progress class="widget-meter" data-focus-progress max="100" value="0" aria-label="Fokusfortschritt"></progress>`:""}
    ${!timer.act&&(wide&&h>=2||desktop)?`<div class="widget-presets">${[15,25,50].map(n=>widgetButton("focus-preset",`${n} Min`,null,n)).join("")}</div>`:""}
  </div>`;
}

function widgetFocusTick(timer) {
  const total=(timer.brk?timer.bm:timer.fm)*60;
  const remaining=timer.act&&total?clampN(timer.left/total,0,1):1;
  for(const element of document.querySelectorAll("[data-focus-time]"))element.textContent=mm(timer.act?timer.left:timer.fm*60);
  for(const progress of document.querySelectorAll("[data-focus-progress]"))progress.value=(1-remaining)*100;
  for(const arc of document.querySelectorAll(".focus-arc"))arc.style.strokeDasharray=`${remaining*100} 100`;
}

function widgetMusic(view,w,h) {
  const track=cur(), detailed=h>=2&&w>=2, cover=h>=2&&w>=3&&view!==1;
  const playback=widgetButton("music-toggle",S.mu.play?"Wiedergabe pausieren":"Wiedergabe starten",S.mu.play?"pause":"play");
  return `<div class="tile-music">
    ${cover?'<canvas class="widget-cover" width="56" height="56" aria-hidden="true"></canvas>':""}
    <div class="music-info"><strong class="widget-ellipsis">${esc(track.t)}</strong>
      ${w>=2||h>=2?`<div class="widget-caption widget-ellipsis">${esc(track.a)}</div>`:""}
    </div>
    <div class="widget-controls">${w>=2&&view!==1?widgetButton("music-prev","Vorheriger Titel","prev"):""}
      ${playback}${w>=2&&view!==1?widgetButton("music-next","Nächster Titel","next"):""}
    </div>
    ${detailed?`<input type="range" min="0" max="100" value="0" class="widget-seek" aria-label="Wiedergabeposition" data-widget-seek>
      <div class="widget-controls music-files">${widgetButton("music-files","Dateien","folder")}</div>`:""}
  </div>`;
}

function widgetWeather(view,w,h,index) {
  if(!W.ok){
    if(w<2) return `<div class="weather-empty"><span class="widget-caption">Kein Ort</span>${widgetButton("open-weather","Ort wählen","loc")}</div>`;
    return `<form class="widget-form" data-inline-widget="weather">
      <input class="widget-field" id="widget-city-${index}" name="city" aria-label="Wetter-Ort" placeholder="Ort suchen" required maxlength="100">
      <button class="widget-button icon" type="submit" aria-label="Wetter abrufen">${ic("next",16)}</button>
    </form>${W.src!=="Demo"?`<div class="widget-caption widget-ellipsis" role="status">${esc(W.src)}</div>`:""}`;
  }
  const expanded=w>=2&&h>=2;
  const detail=expanded&&view!==1;
  return `<div class="tile-weather"><div class="weather-now">
    ${w>=2&&view!==1?ic("cloud",26):""}
    <span class="widget-number">${W.t}°</span>
    <div class="widget-caption widget-ellipsis">${esc(w>=2?W.place:W.c)}${w>=2?`<br>${esc(W.src.startsWith("Offline")?"Offline":W.c)}`:""}</div>
    ${w>=2&&S.loc?widgetButton("weather-refresh","Wetter aktualisieren","reload"):""}
    </div>
    ${expanded?`<div class="weather-range"><span>Gefühlt <b>${W.ft}°</b></span><span>Min / Max <b>${W.lo}° / ${W.hi}°</b></span>${detail?`<span>Wind <b>${W.w} km/h</b></span>`:""}</div>`:""}
    ${detail&&h>=3?`<div class="forecast-strip">${W.dd.slice(0,w>=3?5:3).map(([name,hi,lo])=>`<div><span>${esc(name)}</span><b>${hi}°</b><span>${lo}°</span></div>`).join("")}</div>`:""}
    ${expanded&&W.src!=="Live"?`<small class="widget-caption">${esc(W.src)}</small>`:""}
  </div>`;
}

function widgetTasks(view,w,h,index,preview) {
  const todos=S.todos.map((task,i)=>[task,i]).filter(([task])=>!task.d);
  const expanded=h>=2&&w>=2, list=view===0&&expanded&&!preview;
  return `<div class="tile-tasks">
    ${list?`<div class="task-rows">${todos.length?todos.slice(0,(h-1)*3).map(([task,i],row)=>`<button type="button" class="${row===S.sel?"sel":""}"
      data-widget-action="task-done" data-widget-value="${i}" aria-label="${esc(task.t)} abhaken" title="${esc(task.t)}"><span aria-hidden="true">□</span> ${esc(task.t)}</button>`
    ).join(""):'<div class="widget-caption">Keine offenen Aufgaben</div>'}</div>`:
      `<div class="task-count"><span class="widget-number">${todos.length}</span><span class="widget-caption">offen</span></div>`}
    ${expanded&&!preview?`<form class="widget-form" data-inline-widget="task">
      <input class="widget-field" id="widget-task-${index}" name="task" aria-label="Neue Aufgabe" placeholder="Neue Aufgabe" required maxlength="200">
      <button class="widget-button icon" type="submit" aria-label="Aufgabe hinzufügen">${ic("plus",16)}</button>
      </form>`:!preview?widgetButton("task-open","Neue Aufgabe","plus"):""}
  </div>`;
}

function wgBody(t,v,w,h,index,preview) {
  if(widgetRenderers[t])return widgetRenderers[t](v,w,h);
  if(t==="tasks")return [widgetTasks(v,w,h,index,preview),"todo"];
  if(t==="clock")return [widgetClock(v,w,h),"clock:0"];
  if(t==="weather")return [widgetWeather(v,w,h,index),"weather"];
  if(t==="music")return [widgetMusic(v,w,h),"music"];
  if(t==="timer")return [widgetFocus(S.tm,v,w,h),"clock:1"];
  if(t==="mail")return [`<div class="tv big">${S.mails.filter(m=>m.u).length}</div><div class="ts">Demo · ungelesen</div>`,"mail"];
  if(t==="chat")return [`<div class="tv big">${CHW.reduce((a,c)=>a+c.u,0)+CHD.reduce((a,c)=>a+c.u,0)}</div><div class="ts">Demo · neu</div>`,"chat:0"];
  if(t==="alarm"){
    const alarm=S.al.list.find(x=>x.on);
    return [`<div class="tv big">${alarm?p2(alarm.h)+":"+p2(alarm.m):"Aus"}</div>`,"clock:0"];
  }
  if(t==="notes"){
    const note=sorted()[0];
    if(v===0&&w>=2&&h>=2&&!preview){
      return [`<textarea class="widget-field widget-note" id="widget-note-${index}" data-widget-note="${note?.[1]??-1}"
        aria-label="Notiz bearbeiten" placeholder="Notiz schreiben …" spellcheck="true">${esc(note?.[0].t||"")}</textarea>`,"notes"];
    }
    const content=v===1?`<div class="tv big">${S.notes.length}</div><div class="ts">Notizen</div>`:
      `<div class="widget-caption widget-ellipsis">${esc(note?.[0].t.split("\n")[0]||"Keine Notizen")}</div>`;
    return [`<div class="tile-notes">${content}
      <div class="widget-controls">${widgetButton("note-new","Neue Notiz","plus")}
      ${note&&w>=2?widgetButton("note-open","Letzte Notiz bearbeiten","note",note[1]):""}</div></div>`,"notes"];
  }
  if(t==="games")return [`<div class="tv big">${SN.best||0}</div><div class="ts">Snake Best</div>`,"games"];
  if(Object.hasOwn(SITES,t))return [`<div class="wsite"><div class="tv ${v===1?"":"big"}">${WGT[t][0]}</div>${v===1?"":'<div class="ts">Im Browser öffnen</div>'}</div>`,"site:"+t];
  return ["",""];
}

function widgetTick() {
  widgetClockTick();
  widgetFocusTick(S.tm);
  const duration=musDur(), position=duration?musPos()/duration:0;
  for(const range of document.querySelectorAll("[data-widget-seek]")){
    if(document.activeElement!==range)range.value=position*100;
  }
  for(const bar of document.querySelectorAll(".seekb i"))bar.style.width=position*100+"%";
}

function paintWidgetDetails(root) {
  widgetTick();
  for(const cover of root.querySelectorAll(".widget-cover"))drawCover(cover,cur());
}

function widgetCatalog() {
  return `<div class="widget-catalog" aria-label="Widget-Auswahl">${Object.entries(WGT).map(([id,[name,glyph]]) => {
    const [,w,h,view] = WGD.find(item => item[0]===id)||[id,2,1,0];
    const [preview] = wgBody(id,view,w,h,"sample-"+id,true);
    return `<div class="widget-sample">
      <div class="tt">${ic(glyph,16)} ${esc(name)}</div>
      <span class="sample-add" aria-hidden="true">+</span>
      <div class="widget-preview" inert>${preview}</div>
      <button class="tile-open" data-wa="pick" data-t="${id}" aria-label="${esc(name)} hinzufügen"></button>
    </div>`;
  }).join("")}</div>`;
}

function homeR() {
  const layout = wgList();
  S.hmx = layout.some(widget => widget[0]==="tasks") ? homeItems() : [];
  if (S.sel>=S.hmx.length) S.sel=0;
  if (S.wadd) return widgetCatalog();

  const hint = S.wge ? '<p class="widget-edit-hint">Am Griff verschieben · an der Ecke skalieren · im Menü Größe wählen</p>' : "";
  return hint+`<div class="bento">${layout.map(([id,w,h,view],i) => {
    const [name,glyph] = WGT[id], [body,target] = wgBody(id,view,w,h,i);
    const inline = ["tasks","weather","music","timer","notes","clock"].includes(id);
    const tools = S.wge ? `
      <button class="wx" data-wa="del" data-i="${i}" aria-label="${esc(name)} entfernen" title="Entfernen">×</button>
      <button class="widget-options" data-wa="options" data-i="${i}" aria-label="${esc(name)} anpassen" title="Ansicht, Größe oder Reihenfolge ändern" aria-haspopup="dialog">…</button>
      <span class="rz" data-widget-resize title="Ziehen zum Ändern der Größe" aria-hidden="true"></span>
    ` : "";
    const editGrip = S.wge?'<span class="widget-drag-grip" data-widget-drag title="Ziehen zum Verschieben" aria-hidden="true">⠿</span>':"";
    const desktop = !S.wge&&(id==="clock"||id==="timer")?widgetButton("desktop",TAURI?"Als Desktop-Widget öffnen":"Separates Widget-Fenster ansehen","pin",id):"";
    const shortcut = !S.wge&&target?`<button class="${inline?"widget-open":"tile-open"}" data-widget-go="${target}" aria-label="${esc(name)} öffnen" title="${esc(name)} öffnen">${inline?"↗":""}</button>`:"";
    return `<section class="tile${S.wge?" ed":""}" data-type="${id}" data-cols="${w}" data-rows="${h}" data-wi="${i}" style="grid-column:span ${w};grid-row:span ${h}">
      <header class="tt">${editGrip}${ic(glyph)} <span>${esc(name)}</span>${desktop}${inline?shortcut:""}</header>
      <div class="widget-preview"${S.wge?" inert":""}>${body}</div>
      ${!inline?shortcut:""}${tools}
    </section>`;
  }).join("")||'<p style="grid-column:1/-1">Dein Dashboard ist leer. Füge über „Widgets bearbeiten“ Kacheln hinzu.</p>'}</div>`;
}

function dashboardActions() {
  if (!S.wge) return `<button class="screen-button" data-wa="edit">Widgets bearbeiten</button>
    <button class="screen-button" data-screen="connections">Verbindungen</button>`;
  if (S.wadd) return '<button class="screen-button" data-wa="cancel">Zurück zum Dashboard</button>';
  return `<button class="screen-button" data-wa="add">+ Widget hinzufügen</button>
    <button class="screen-button" data-wa="done">Fertig</button>`;
}

let widgetGesture = null;
let widgetBoardScroll = 0;

function updateWidgetLayout(change) {
  const layout = wgList().map(item => item.slice());
  change(layout);
  S.wg=layout;
  save();
}

function focusWidgetAction(action,index) {
  const button = Number.isInteger(index)
    ? document.querySelector(`[data-wa="${action}"][data-i="${index}"]`)
    : document.querySelector(`#screen-actions [data-wa="${action}"]`);
  if (!button) return;
  button.focus({preventScroll:!Number.isInteger(index)});
}

function closeWidgetMenu(restoreFocus = false) {
  const menu=$("widget-menu");
  if (!menu) return false;
  const tileIndex=+menu.dataset.index;
  menu.remove();
  if (restoreFocus) focusWidgetAction(S.wge?"options":"edit",S.wge?tileIndex:undefined);
  return true;
}

function openWidgetMenu(index, x, y) {
  closeWidgetMenu();
  const layout=wgList(), [id,w,h,v]=layout[index], [name,,views]=WGT[id];
  const options = (values,selected) => values.map(([value,label]) =>
    `<option value="${value}"${value===selected?" selected":""}>${esc(label)}</option>`
  ).join("");
  const numbers = count => Array.from({length:count},(_,i)=>[i+1,i+1]);
  const menu=document.createElement("div");
  menu.className="widget-menu";
  menu.id="widget-menu";
  menu.dataset.index=index;
  menu.setAttribute("role","dialog");
  menu.setAttribute("aria-label",`${name} anpassen`);
  menu.innerHTML=`<h2>${esc(name)}</h2>
    <div class="widget-fields">
      ${views.length>1?`<label>Ansicht <select data-widget-attribute="3">${options(views.map((view,i)=>[i,view]),v)}</select></label>`:""}
      <label>Format <select data-widget-size>${options([["custom","Individuell"],...WIDGET_SIZES.map(([size,label])=>[size,`${label} · ${size}`])],WIDGET_SIZES.some(([size])=>size===`${w}×${h}`)?`${w}×${h}`:"custom")}</select></label>
      <label>Breite <select data-widget-attribute="1">${options(numbers(WIDGET_MAX_COLUMNS),w)}</select></label>
      <label>Höhe <select data-widget-attribute="2">${options(numbers(WIDGET_MAX_ROWS),h)}</select></label>
    </div>
    <div class="widget-commands">
      <button class="screen-button" data-wa="up" data-i="${index}"${index===0?" disabled":""}>Nach vorne</button>
      <button class="screen-button" data-wa="down" data-i="${index}"${index===layout.length-1?" disabled":""}>Nach hinten</button>
      <button class="screen-button" data-wa="del" data-i="${index}">Entfernen</button>
      <button class="screen-button" data-wa="close-menu">Schließen</button>
    </div>`;
  document.body.appendChild(menu);
  menu.style.left=clampN(x,8,Math.max(8,innerWidth-menu.offsetWidth-8))+"px";
  menu.style.top=clampN(y,8,Math.max(8,innerHeight-menu.offsetHeight-8))+"px";
  menu.querySelector("select").focus({preventScroll:true});
}

const SITES = {
  spotify:"https://open.spotify.com", netflix:"https://www.netflix.com",
  youtube:"https://www.youtube.com", disney:"https://www.disneyplus.com",
  prime:"https://www.primevideo.com", twitch:"https://www.twitch.tv",
  notion:"https://www.notion.so", gmail:"https://mail.google.com",
  discord:"https://discord.com/app", whatsapp:"https://web.whatsapp.com",
  applemusic:"https://music.apple.com", soundcloud:"https://soundcloud.com",
  gumroad:"https://gumroad.com/dashboard"
};

function openSite(id) {
  if (Object.hasOwn(SITES,id)) openExternal(SITES[id]);
}

function openExternal(url) {
  if (TAURI?.core) {
    nativeCall("open_external",{url}).catch(() =>
      notify({force:1,ico:"power",t:"Link konnte nicht geöffnet werden"}));
  } else {
    window.open(url,"_blank","noopener,noreferrer");
  }
}

function clampN(value,min,max) { return Math.min(max,Math.max(min,value)); }

document.addEventListener("click",event => {
  const web = event.target.closest("[data-web-app]");
  if (web) { openSite(web.dataset.webApp); return; }
  const screen = event.target.closest("[data-screen]");
  if (screen) { go(screen.dataset.screen); return; }
  const tile = event.target.closest("[data-widget-go]");
  if (tile) {
    const target = tile.dataset.widgetGo;
    if (target.startsWith("site:")) openSite(target.slice(5));
    else openT(target);
    return;
  }
  if(isDesktopWidget)return;
  const inline=event.target.closest("[data-widget-action]");
  if(inline){
    const value=inline.dataset.widgetValue, action=inline.dataset.widgetAction;
    if(action.startsWith("focus-"))focusAction(widgetFocusAction(action,value));
    else if(action==="desktop")openDesktopWidget(value);
    else if(action==="task-done"){const todo=S.todos[+value];if(todo)togTodo(todo);save();render();}
    else if(action==="task-open"){go("todo");S.adding=1;S.focusId="fTodo";render();}
    else if(action==="open-weather"){go("weather");S.wcity=1;S.focusId="fCity";render();}
    else if(action==="weather-refresh"&&S.loc)wxFetch(S.loc.lat,S.loc.lon,S.loc.name);
    else if(action==="music-toggle"){musToggle();render();}
    else if(action==="music-prev"||action==="music-next"){musNext(action==="music-next"?1:-1);render();}
    else if(action==="music-files")$("fileIn").click();
    else if(action==="note-new")newNote();
    else if(action==="note-open"){S.ni=+value;go("note");}
    return;
  }
  const button = event.target.closest("[data-wa]");
  if (!button) return;
  const {wa,i,t} = button.dataset, index=+i;
  if (wa==="task") { S.sel=index; act("ok"); return; }
  if (wa==="close-menu") { closeWidgetMenu(true); return; }
  if (wa==="options") {
    const bounds=button.getBoundingClientRect();
    openWidgetMenu(index,bounds.left,bounds.bottom+4);
    return;
  }
  closeWidgetMenu();
  const view=$("v");
  if (wa==="edit") S.wge=1;
  else if (wa==="done") { S.wge=0; S.wadd=0; }
  else if (wa==="add") {
    widgetBoardScroll=view.scrollTop;
    S.wadd=1;
  } else if (wa==="cancel") S.wadd=0;
  else if (wa==="pick") {
    const widget=WGD.find(item => item[0]===t);
    updateWidgetLayout(layout => layout.push(widget?.slice()||[t,2,1,0]));
    S.wadd=0;
  } else if (wa==="del") updateWidgetLayout(layout => layout.splice(index,1));
  else if (wa==="up"||wa==="down") updateWidgetLayout(layout => {
    const next=index+(wa==="up"?-1:1);
    layout.splice(next,0,...layout.splice(index,1));
  });
  render();
  checkProviders();
  if (wa==="add") {
    view.scrollTop=0;
    view.querySelector("[data-wa=pick]")?.focus({preventScroll:true});
  } else if (wa==="pick") {
    const last=wgList().length-1;
    view.querySelector(`.tile[data-wi="${last}"]`)?.scrollIntoView({block:"nearest"});
    focusWidgetAction("options",last);
  } else if (wa==="cancel") {
    view.scrollTop=widgetBoardScroll;
    focusWidgetAction("add");
  } else if (wa==="up"||wa==="down") {
    focusWidgetAction(S.wge?"options":"edit",S.wge?index+(wa==="up"?-1:1):undefined);
  } else {
    focusWidgetAction(S.wge?"add":"edit");
  }
});

document.addEventListener("submit",event=>{
  const form=event.target, kind=form.dataset.inlineWidget;
  if(!kind)return;
  event.preventDefault();
  const field=form.elements[kind==="task"?"task":"city"], value=field.value.trim();
  if(!value)return;
  field.value="";
  if(kind==="weather"){wxSearch(value);return}
  S.todos.push({t:value,d:0});
  S.focusId=field.id;
  save();
  render();
});
document.addEventListener("input",event=>{
  const field=event.target;
  if(!field.matches("[data-widget-note]"))return;
  const index=+field.dataset.widgetNote;
  if(S.notes[index])S.notes[index].t=field.value;
  else if(field.value.trim()){
    S.notes.unshift({t:field.value,pin:0});
    field.dataset.widgetNote=0;
  }
  save();
});
document.addEventListener("change",event => {
  if(event.target.matches("[data-widget-seek]")){
    musSeek(+event.target.value/100);
    return;
  }
  const menu=event.target.closest("#widget-menu"), field=event.target.dataset.widgetAttribute;
  if (!menu) return;
  if (event.target.hasAttribute("data-widget-size")&&event.target.value!=="custom") {
    const [w,h]=event.target.value.split("×").map(Number);
    updateWidgetLayout(layout => { [layout[+menu.dataset.index][1],layout[+menu.dataset.index][2]]=[w,h]; });
    menu.querySelector('[data-widget-attribute="1"]').value=w;
    menu.querySelector('[data-widget-attribute="2"]').value=h;
  } else if (field!==undefined) {
    updateWidgetLayout(layout => { layout[+menu.dataset.index][+field]=+event.target.value; });
    const [,w,h]=wgList()[+menu.dataset.index];
    const size=`${w}×${h}`;
    menu.querySelector("[data-widget-size]").value=WIDGET_SIZES.some(([key])=>key===size)?size:"custom";
  }
  render();
});

document.addEventListener("contextmenu",event => {
  const tile=event.target.closest(".tile[data-wi]");
  if (!tile) return;
  event.preventDefault();
  openWidgetMenu(+tile.dataset.wi,event.clientX,event.clientY);
});

document.addEventListener("pointerdown",event => {
  if (!event.target.closest("#widget-menu")) closeWidgetMenu();
  const tile=event.target.closest(".tile.ed");
  if (!tile||widgetGesture||event.button!==0||event.target.closest("button")) return;

  const grid=tile.parentElement, view=$("v"), index=+tile.dataset.wi;
  const [id,width,height,variant]=wgList()[index], resizing=!!event.target.closest("[data-widget-resize]");
  if (event.pointerType==="touch"&&!resizing&&!event.target.closest("[data-widget-drag]")) return;
  const style=getComputedStyle(grid), scale=grid.getBoundingClientRect().width/grid.offsetWidth;
  const column=parseFloat(style.gridTemplateColumns)+parseFloat(style.columnGap);
  const row=parseFloat(style.gridAutoRows)+parseFloat(style.rowGap);
  const {pointerId,clientX,clientY}=event;
  const startScroll=view.scrollTop;
  let moved=false, drop=null, nextWidth=width, nextHeight=height, frame=0;
  let x=clientX, y=clientY;
  const listeners=new AbortController(), {signal}=listeners;
  widgetGesture=tile;
  tile.setPointerCapture(pointerId);

  const followPointer=()=>{
    const dx=(x-clientX)/scale, dy=(y-clientY)/scale+view.scrollTop-startScroll;
    tile.style.transform=`translate(${dx}px,${dy}px)`;
    const hit=document.elementFromPoint(x,y)?.closest(".tile.ed");
    if (hit===drop) return;
    drop?.classList.remove("is-drop-target");
    drop=hit||null;
    drop?.classList.add("is-drop-target");
  };
  const scrollAtEdge=()=>{
    frame=0;
    const bounds=view.getBoundingClientRect();
    if (x<bounds.left||x>bounds.right||y<bounds.top-24||y>bounds.bottom+24) return;
    const before=view.scrollTop;
    if (y<bounds.top+24) view.scrollTop-=8;
    else if (y>bounds.bottom-24) view.scrollTop+=8;
    if (view.scrollTop===before) return;
    followPointer();
    frame=requestAnimationFrame(scrollAtEdge);
  };
  const move=e=>{
    if (e.pointerId!==pointerId) return;
    x=e.clientX;
    y=e.clientY;
    const dx=(x-clientX)/scale, dy=(y-clientY)/scale;
    if (!moved&&Math.hypot(dx,dy)<5) return;
    moved=true;
    if (resizing) {
      const w=clampN(width+Math.round(dx/column),1,WIDGET_MAX_COLUMNS);
      const h=clampN(height+Math.round(dy/row),1,WIDGET_MAX_ROWS);
      if (w===nextWidth&&h===nextHeight) return;
      nextWidth=w;
      nextHeight=h;
      tile.style.gridColumn=`span ${w}`;
      tile.style.gridRow=`span ${h}`;
      tile.dataset.cols=w;
      tile.dataset.rows=h;
      tile.querySelector(".widget-preview").innerHTML=wgBody(id,variant,w,h,index)[0];
      tile.classList.add("is-resizing");
      paintWidgetDetails(tile);
      return;
    }
    tile.classList.add("is-dragging");
    followPointer();
    if (!frame) frame=requestAnimationFrame(scrollAtEdge);
  };
  const finish=e=>{
    if (e.pointerId!==pointerId) return;
    listeners.abort();
    cancelAnimationFrame(frame);
    widgetGesture=null;
    if (e.type==="pointerup"&&moved) {
      if (resizing && (nextWidth!==width||nextHeight!==height)) {
        updateWidgetLayout(layout => { [layout[index][1],layout[index][2]]=[nextWidth,nextHeight]; });
      } else if (!resizing&&drop) {
        const target=+drop.dataset.wi;
        updateWidgetLayout(layout => layout.splice(target,0,...layout.splice(index,1)));
      }
    }
    if (S.scr==="home") render();
  };

  tile.addEventListener("pointermove",move,{signal});
  for (const type of ["pointerup","pointercancel","lostpointercapture"]) {
    tile.addEventListener(type,finish,{signal});
  }
});

document.addEventListener("pointerdown",event => {
  const bar = event.target.closest(".seekb");
  if (!bar) return;
  event.preventDefault();
  const seek = e => {
    const bounds = bar.getBoundingClientRect();
    const progress = clampN((e.clientX-bounds.left)/bounds.width,0,1);
    musSeek(progress);
    bar.firstChild.style.width=progress*100+"%";
  };
  const end = () => {
    document.removeEventListener("pointermove",seek);
    document.removeEventListener("pointerup",end);
    document.removeEventListener("pointercancel",end);
  };
  seek(event);
  document.addEventListener("pointermove",seek);
  document.addEventListener("pointerup",end);
  document.addEventListener("pointercancel",end);
});
document.addEventListener("click",e=>{const q=e.target.closest&&e.target.closest("[data-qt]");if(q){e.stopPropagation();go(QT[+q.dataset.qt][0])}},true);
const QT=[["calc","Rechner","calc"],["trans","Übersetzer","translate"],["clip","Clip","clip"]];
Object.assign(SC,{quick:{t:"QUICKTOOLS",r:()=>`<div class="grid">${QT.map((a,i)=>`<button class="cell ${i===S.sel?"sel":""}" data-i="${i}" data-qt="${i}">${ic(a[2])}${a[1]}</button>`).join("")}</div>`,ol:"Öffnen",ok(){go(QT[S.sel][0])},sr:["",noop],nav(x,y){S.sel=clamp(S.sel+x+y*4,0,QT.length-1)}}});
