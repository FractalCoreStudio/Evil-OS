/* Widget definitions are built in. Layouts retain the persisted [type, width, height, view] format. */
const WGD = [["tasks",3,2,0],["clock",2,2,1],["music",2,1,0],["weather",2,1,1],["timer",1,1,1]];
const WGS = [[1,1],[2,1],[2,2],[3,1],[3,2],[2,3],[5,1]];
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

function widgetEditButton(action, index, label, name, disabled = false) {
  return `<button class="screen-button" data-wa="${action}" data-i="${index}" aria-label="${esc(name)}: ${esc(label)}"${disabled?" disabled":""}>${esc(label)}</button>`;
}

function widgetEditor() {
  const layout = wgList();
  if (S.wadd) {
    return `<div class="widget-catalog">${Object.entries(WGT).map(([id,[name,glyph]]) =>
      `<button class="screen-button" data-wa="pick" data-t="${id}"${layout.some(w => w[0]===id)?" disabled":""}>${ic(glyph,16)} ${name}</button>`
    ).join("")}</div>`;
  }
  if (!layout.length) return '<p>Dein Dashboard ist leer. Füge Widgets über „Hinzufügen“ hinzu.</p>';
  return `<div class="widget-editor">${layout.map(([id,w,h,view],i) => {
    const [name,,views] = WGT[id];
    return `<div class="widget-editor-row"><span>${name}</span><div class="edit-controls">
      ${widgetEditButton("up",i,"↑",name,i===0)}
      ${widgetEditButton("down",i,"↓",name,i===layout.length-1)}
      ${widgetEditButton("size",i,`${w}×${h}`,name)}
      ${views.length>1?widgetEditButton("view",i,views[view]||views[0],name):""}
      ${widgetEditButton("del",i,"Entfernen",name)}
      </div></div>`;
  }).join("")}</div>`;
}

function homeR() {
  S.hmx = wgList().some(widget => widget[0]==="tasks") ? homeItems() : [];
  if (S.sel>=S.hmx.length) S.sel=0;
  if (S.wge) return widgetEditor();

  return `<div class="bento">${wgList().map(([id,w,h,view],i) => {
    const [name,glyph] = WGT[id];
    let [body,target] = wgBody(id,view,w,h);
    if (id==="tasks") {
      const open = S.todos.filter(task => !task.d).length;
      body = view===1
        ? `<div class="tv big">${open}</div><div class="ts">offene Aufgaben</div>`
        : `<div class="task-rows">${open===0?'<div class="ts">Keine offenen Aufgaben</div>':""}${S.hmx.map((x,n) =>
          `<button data-wa="task" data-i="${n}" class="${x.k==="new"?"task-add ":""}${n===S.sel?"sel":""}"${x.k==="t"?` aria-label="${esc(x.txt)} abhaken"`:""}>${x.k==="new"?"+ Neue Aufgabe":"□ "+esc(x.txt)}</button>`
        ).join("")}</div>`;
      target = view===1 ? "todo" : "";
    }
    return `<section class="tile" data-type="${id}" data-wi="${i}" style="grid-column:span ${w};grid-row:span ${h}">
      <div class="tt">${ic(glyph)} ${name}</div>${body}
      ${target?`<button class="tile-open" data-widget-go="${target}" aria-label="${name} öffnen"></button>`:""}
    </section>`;
  }).join("")||'<p style="grid-column:1/-1">Füge über „Widgets“ deine erste Kachel hinzu.</p>'}</div>`;
}

function dashboardActions() {
  if (!S.wge) return `<button class="screen-button" data-wa="edit">Widgets</button>
    <button class="screen-button" data-screen="connections">Verbindungen</button>`;
  if (S.wadd) return '<button class="screen-button" data-wa="cancel">Zurück zur Auswahl</button>';
  return `<button class="screen-button" data-wa="add">+ Hinzufügen</button>
    <button class="screen-button" data-wa="done">Fertig</button>`;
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
  const {wa,i,t} = button.dataset;
  if (wa==="task") { S.sel=+i; act("ok"); return; }
  if (wa==="edit") S.wge=1;
  else if (wa==="done") { S.wge=0; S.wadd=0; }
  else if (wa==="add") S.wadd=1;
  else if (wa==="cancel") S.wadd=0;
  else {
    const layout = wgList().map(item => item.slice());
    const index = +i;
    if (wa==="pick") {
      const preferred = WGD.find(item => item[0]===t);
      layout.push(preferred?.slice()||[t,2,1,0]);
      S.wadd=0;
    } else if (wa==="del") layout.splice(index,1);
    else if (wa==="size") {
      const item=layout[index], current=WGS.findIndex(([w,h]) => w===item[1]&&h===item[2]);
      [item[1],item[2]]=WGS[(current+1)%WGS.length];
    } else if (wa==="view") {
      const item=layout[index];
      item[3]=((item[3]||0)+1)%WGT[item[0]][2].length;
    } else {
      const next = index+(wa==="up"?-1:1);
      [layout[index],layout[next]]=[layout[next],layout[index]];
    }
    S.wg=layout;
    save();
  }
  render();
  checkProviders();
  const nextIndex=wa==="up"?+i-1:wa==="down"?+i+1:i;
  const matching=i===undefined?null:document.querySelector(`[data-wa="${wa}"][data-i="${nextIndex}"]:not(:disabled)`);
  (matching||document.querySelector("#screen-actions button"))?.focus();
});

document.addEventListener("contextmenu",event => {
  if (!event.target.closest(".tile[data-wi]")) return;
  event.preventDefault();
  S.wge=1;
  render();
  document.querySelector("#screen-actions button")?.focus();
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
