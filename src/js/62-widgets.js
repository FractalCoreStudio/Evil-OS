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
const MI = {prev:"previ",play:"playi",pause:"pausei",next:"nexti"};
function clkSvg(){const d=new Date(),s=d.getSeconds(),mi=d.getMinutes()+s/60,hr=d.getHours()%12+mi/60,tr=a=>`transform="rotate(${a.toFixed(1)} 50 50)"`,t=[...Array(12)].map((_,i)=>{const a=i*Math.PI/6,r1=i%3?40:35;return`<line x1="${(50+Math.sin(a)*r1).toFixed(1)}" y1="${(50-Math.cos(a)*r1).toFixed(1)}" x2="${(50+Math.sin(a)*45).toFixed(1)}" y2="${(50-Math.cos(a)*45).toFixed(1)}"/>`}).join("");return`<svg class="aclk" viewBox="0 0 100 100"><circle class="rim" cx="50" cy="50" r="48"/><g class="tk">${t}</g><line class="hh" ${tr(hr*30)} x1="50" y1="50" x2="50" y2="27"/><line class="mh" ${tr(mi*6)} x1="50" y1="50" x2="50" y2="14"/><line class="sh" ${tr(s*6)} x1="50" y1="57" x2="50" y2="10"/><circle class="cp" cx="50" cy="50" r="3.5"/></svg>`}
function clkTick(){const d=new Date(),s=d.getSeconds(),m=d.getMinutes()+s/60,h=d.getHours()%12+m/60;document.querySelectorAll(".aclk").forEach(e=>{const r=(c,a)=>{const l=e.querySelector(c);if(l)l.setAttribute("transform",`rotate(${a.toFixed(1)} 50 50)`)};r(".hh",h*30);r(".mh",m*6);r(".sh",s*6)});document.querySelectorAll(".wtime").forEach(e=>e.textContent=p2(d.getHours())+":"+p2(d.getMinutes()));document.querySelectorAll(".wdate").forEach(e=>e.textContent=d.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"}));document.querySelectorAll(".seekb i").forEach(e=>{e.style.width=(musDur()?musPos()/musDur()*100:0)+"%"})}
setInterval(clkTick,500);
const mbtn=(k)=>`<button data-mc="${k}" aria-label="${k}">${ic(MI[k==="play"&&S.mu.play?"pause":k])}</button>`;
function wgBody(t,v,w,h){if(widgetRenderers[t])return widgetRenderers[t](v,w,h);const d=new Date(),dt=d.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"});
 if(t==="clock"){if(v===1)return[`<div class="tv wtime big">${p2(d.getHours())}:${p2(d.getMinutes())}</div><div class="ts">Ortszeit</div>`,"clock:0"];if(v===2)return[`<div class="tv wtime">${p2(d.getHours())}:${p2(d.getMinutes())}</div>`,"clock:0"];return[`<div class="wc">${clkSvg()}${h>=2?`<div class="ts wdate">${dt}</div>`:""}</div>`,"clock:0"]}
 if(t==="weather"){if(!W.ok)return[`<div class="tv">Ort wählen</div><div class="ts">Wetter einrichten</div>`,"weather"];if(v===1)return[`<div class="tv">${W.t}° ${esc(W.c)}</div>`,"weather"];return[w<2?`<div class="tv big">${W.t}°</div><div class="ts">${esc(W.c)}</div>`:`<div class="wwx">${ic("cloud")}<div><div class="tv big">${W.t}°</div><div class="ts">${esc(W.c)} · ${esc(W.place)}</div></div></div>`,"weather"]}
 if(t==="music"){if(!S.mu.play)return[`<div class="tv">Player öffnen</div><div class="ts">Dateien oder Synth-Demo</div>`,"music"];const tr=cur(),pc=musDur()?musPos()/musDur()*100:0;if(v===1)return[`<div class="mw mini"><div class="mti"><b>${esc(tr.t)}</b></div><div class="mctl">${mbtn("play")}</div></div>`,"music"];return[`<div class="mw"><div class="mti"><b>${esc(tr.t)}</b><span>${esc(tr.a)}</span></div><div class="mctl">${mbtn("prev")}${mbtn("play")}${mbtn("next")}</div><div class="seekb"><i style="width:${pc}%"></i></div></div>`,"music"]}
 if(t==="timer"){const T=S.tm,on=T.act,tx=on?mm(T.left):p2(T.fm)+":00",tot=(T.brk?T.bm:T.fm)*60,fr=on&&tot?Math.max(0,T.left/tot):1;if(v===1)return[`<div class="tv wtim big">${tx}</div><div class="ts">${on?(T.brk?"Pause":"Fokus"):"bereit"}</div>`,"clock:1"];return[`<div class="wring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle class="pr" cx="22" cy="22" r="18" style="stroke-dasharray:${(fr*113).toFixed(0)} 113"/></svg><span class="wtim">${tx}</span></div>`,"clock:1"]}
 if(t==="mail")return[`<div class="tv big">${S.mails.filter(m=>m.u).length}</div><div class="ts">Demo · ungelesen</div>`,"mail"];
 if(t==="chat")return[`<div class="tv big">${CHW.reduce((a,c)=>a+c.u,0)+CHD.reduce((a,c)=>a+c.u,0)}</div><div class="ts">Demo · neu</div>`,"chat:0"];
 if(t==="alarm"){const a=S.al.list.filter(x=>x.on)[0];return[`<div class="tv big">${a?p2(a.h)+":"+p2(a.m):"Aus"}</div><div class="ts">Wecker</div>`,"clock:0"]}
 if(t==="notes"){const n=S.notes[0]||{t:""};return[v===1?`<div class="tv big">${S.notes.length}</div><div class="ts">Notizen</div>`:`<div class="tv">${esc((n.t||"").split("\n")[0])}</div><div class="ts">${S.notes.length} Notizen</div>`,"notes"]}
 if(t==="games")return[`<div class="tv big">${SN.best||0}</div><div class="ts">Snake Best</div>`,"games"];
 if(Object.hasOwn(SITES,t)){return[`<div class="wsite"><div class="tv ${v===1?"":"big"}">${WGT[t][0]}</div>${v===1?"":`<div class="ts">Im Browser öffnen</div>`}</div>`,"site:"+t]}
 return["",""]}

function widgetContent(id, view, width, height, preview = false) {
  if (id!=="tasks") return wgBody(id,view,width,height);
  const open = S.todos.filter(task => !task.d).length;
  if (view===1||preview) return [`<div class="tv big">${open}</div><div class="ts">offene Aufgaben</div>`,"todo"];
  return [`<div class="task-rows">${open===0?'<div class="ts">Keine offenen Aufgaben</div>':""}${S.hmx.map((x,n) =>
    `<button data-wa="task" data-i="${n}" class="${x.k==="new"?"task-add ":""}${n===S.sel?"sel":""}"${x.k==="t"?` aria-label="${esc(x.txt)} abhaken"`:""}>${x.k==="new"?"+ Neue Aufgabe":"□ "+esc(x.txt)}</button>`
  ).join("")}</div>`,""];
}

function widgetCatalog() {
  return `<div class="widget-catalog" aria-label="Widget-Auswahl">${Object.entries(WGT).map(([id,[name,glyph]]) => {
    const [,w,h,view] = WGD.find(item => item[0]===id)||[id,2,1,0];
    const [preview] = widgetContent(id,view,w,h,true);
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

  const hint = S.wge ? '<p class="widget-edit-hint">Kachel ziehen zum Verschieben · Ecke ziehen für die Größe</p>' : "";
  return hint+`<div class="bento">${layout.map(([id,w,h,view],i) => {
    const [name,glyph] = WGT[id], [body,target] = widgetContent(id,view,w,h);
    const contents = S.wge ? `
      <div class="widget-preview" inert>${body}</div>
      <button class="wx" data-wa="del" data-i="${i}" aria-label="${esc(name)} entfernen" title="Entfernen">×</button>
      <button class="widget-options" data-wa="options" data-i="${i}" aria-label="${esc(name)} anpassen" title="Ansicht, Größe oder Reihenfolge ändern" aria-haspopup="dialog">…</button>
      <span class="rz" data-widget-resize title="Ziehen zum Ändern der Größe" aria-hidden="true"></span>
    ` : body+(target?`<button class="tile-open" data-widget-go="${target}" aria-label="${esc(name)} öffnen"></button>`:"");
    return `<section class="tile${S.wge?" ed":""}" data-type="${id}" data-rows="${h}" data-wi="${i}" style="grid-column:span ${w};grid-row:span ${h}">
      <div class="tt">${ic(glyph)} ${esc(name)}</div>${contents}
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
      <label>Breite <select data-widget-attribute="1">${options(numbers(5),w)}</select></label>
      <label>Höhe <select data-widget-attribute="2">${options(numbers(4),h)}</select></label>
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
  const media = event.target.closest("[data-mc]");
  if (media) {
    if (media.dataset.mc==="play") musToggle();
    else musNext(media.dataset.mc==="next"?1:-1);
    render();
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

document.addEventListener("change",event => {
  const menu=event.target.closest("#widget-menu"), field=event.target.dataset.widgetAttribute;
  if (!menu||field===undefined) return;
  updateWidgetLayout(layout => { layout[+menu.dataset.index][+field]=+event.target.value; });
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
  const [,width,height]=wgList()[index], resizing=!!event.target.closest("[data-widget-resize]");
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
      nextWidth=clampN(width+Math.round(dx/column),1,5);
      nextHeight=clampN(height+Math.round(dy/row),1,4);
      tile.style.gridColumn=`span ${nextWidth}`;
      tile.style.gridRow=`span ${nextHeight}`;
      tile.classList.add("is-resizing");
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
