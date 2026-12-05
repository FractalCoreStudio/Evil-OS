/* The main window owns the focus timer. A separate window displays its state and sends user actions. */
const desktopWidgetKind = new URLSearchParams(location.search).get("widget");
const isDesktopWidget = desktopWidgetKind==="clock"||desktopWidgetKind==="timer";
function previewOwner() {
  const query=new URLSearchParams(location.search);
  if(isDesktopWidget)return query.get("owner")||"unconnected";
  const fresh=Math.random().toString(36).slice(2);
  try{
    const previous=sessionStorage.getItem("evilos-widget-owner");
    if(previous)return previous;
    sessionStorage.setItem("evilos-widget-owner",fresh);
  }catch{}
  return fresh;
}
const focusOwner = TAURI?"native":previewOwner();
const focusChannel = !TAURI&&typeof BroadcastChannel==="function" ? new BroadcastChannel("evilos-focus-"+focusOwner) : null;
const focusPresets = {preset_short:15,preset_standard:25,preset_long:50};
let desktopFocusSubscribed=false, publishedFocus="";

function focusAction(action) {
  if(action==="toggle")tmToggle();
  else if(action==="reset")tmStop();
  else if(Object.hasOwn(focusPresets,action)){
    S.tm.fm=focusPresets[action];
    tmStart();
  } else return;
  save();
  render();
}

function widgetFocusAction(action,value) {
  if(action==="focus-preset")return Object.keys(focusPresets).find(key=>focusPresets[key]===+value);
  return action==="focus-toggle"?"toggle":"reset";
}

function publishDesktopFocus(force=false) {
  if(!desktopFocusSubscribed)return;
  const {fm,bm,left,act,run,brk}=S.tm;
  const state={fm,bm,left,act:!!act,run:!!run,brk:!!brk}, signature=JSON.stringify(state);
  if(!force&&signature===publishedFocus)return;
  publishedFocus=signature;
  if(TAURI?.core)nativeCall("desktop_focus_state",{state}).catch(()=>{});
  else focusChannel?.postMessage({state});
}

function listenForDesktopFocus() {
  const receive=action=>{
    if(action==="connect"){
      desktopFocusSubscribed=true;
      publishDesktopFocus(true);
    }else{
      focusAction(action);
    }
  };
  if(TAURI?.event)TAURI.event.listen("evilos:focus-action",event=>receive(event.payload)).catch(()=>{});
  else focusChannel?.addEventListener("message",event=>{if(event.data.action)receive(event.data.action);});
}

async function openDesktopWidget(widget) {
  if(TAURI?.core){
    try{await nativeCall("open_desktop_widget",{widget});}
    catch{notify({force:1,ico:"power",t:"Widget-Fenster konnte nicht geöffnet werden"});}
    return;
  }
  const url=new URL(location.href);
  url.searchParams.set("widget",widget);
  url.searchParams.set("owner",focusOwner);
  if(!window.open(url,"evilos-widget-"+widget,"popup,width=360,height=225")){
    notify({force:1,ico:"pin",t:"Widget-Fenster vom Browser blockiert",x:"Erlaube Pop-ups für die Vorschau."});
  }
}

function startDesktopWidget() {
  const clock=desktopWidgetKind==="clock";
  const name=clock?"Uhr":"Fokus";
  load();
  document.documentElement.classList.add("desktop-widget");
  document.body.classList.toggle("light",!!S.light);
  applyTheme();
  document.title=`Evil OS · ${name}`;
  document.body.innerHTML=`<main class="desktop-panel">
    <header class="desktop-panel-title" data-tauri-drag-region>
      <span data-tauri-drag-region>${TAURI?'<span class="desktop-drag-handle" data-tauri-drag-region aria-hidden="true">⠿</span> ':""}${name}</span>
      <button type="button" class="widget-button" id="desktop-close" aria-label="Widget schließen">×</button>
    </header>
    <div class="desktop-panel-body" id="desktop-output">${clock?widgetClock(1,3,3):'<p role="status">Fokus-Timer wird verbunden …</p>'}</div>
  </main>`;
  $("desktop-close").onclick=()=>TAURI?.window?TAURI.window.getCurrentWindow().close():window.close();

  if(clock){
    widgetClockTick();
    setInterval(widgetClockTick,500);
    return;
  }

  let renderedState="";
  const receive=state=>{
    if(!state)return;
    const {fm,act,run,brk}=state, signature=JSON.stringify([fm,act,run,brk]);
    if(renderedState!==signature){
      renderedState=signature;
      const previous=document.activeElement?.dataset.widgetAction;
      $("desktop-output").innerHTML=widgetFocus(state,1,3,2,true);
      if(previous)$("desktop-output").querySelector(`[data-widget-action="${previous}"]`)?.focus();
    }
    widgetFocusTick(state);
  };
  const send=action=>{
    if(TAURI?.core)return nativeCall("desktop_focus_action",{action});
    focusChannel?.postMessage({action});
    return Promise.resolve();
  };
  $("desktop-output").onclick=event=>{
    const button=event.target.closest("[data-widget-action]");
    if(button)send(widgetFocusAction(button.dataset.widgetAction,button.dataset.widgetValue)).catch(()=>{});
  };

  if(TAURI?.event)TAURI.event.listen("evilos:focus-state",event=>receive(event.payload))
    .then(()=>send("connect")).catch(()=>{});
  else focusChannel?.addEventListener("message",event=>receive(event.data.state));
  const connect=setInterval(()=>{if(renderedState)clearInterval(connect);else send("connect").catch(()=>{});},700);
  if(!TAURI)send("connect");
  setTimeout(()=>{
    if(!renderedState)$("desktop-output").innerHTML='<p role="status">Öffne das Evil-OS-Dashboard, um den Fokus-Timer zu verbinden.</p>';
  },4500);
}
