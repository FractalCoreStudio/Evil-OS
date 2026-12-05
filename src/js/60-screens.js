/* 60-screens: Bildschirm-Definitionen (SC). Jede App = ein Eintrag mit t, r, ol, ok, sr, nav */
/* Screens */
const pills = (screen) => {
  const tabs=TABS[screen];
  return `<div class="pills">${tabs.n.map(([label],index)=>{
    const active=index===S[tabs.k]&&(screen!=="weather"||S.wmore<0&&!S.wdd);
    return `<button class="pill ${active?"on":""}" aria-pressed="${active}" data-tb="${screen}:${index}">${label}</button>`;
  }).join("")}${screen==="weather"?`<button class="pill dd ${S.wdd||S.wmore>=0?"on":""}" data-wdd="1">Mehr ▾</button>`:""}</div>`;
};
const connR=k=>`<div class="connection-card"><p>${CONN[k][0]} ist als Web-App verfügbar.</p><button class="screen-button" data-web-app="${{wa:"whatsapp",dc:"discord",ml:"gmail"}[k]}">Im Browser öffnen ↗</button><p class="ts">Die Demo öffnest du mit Enter.</p></div>`;
const chatR=(ch,key)=>ch.m.map((m,i)=>`<div class="msg ${i===S.sel?"sel":""}" data-i="${i}"><b>${esc(m[0])}:</b> ${S.play===key+i?"▶ ":""}${esc(m[1])}</div>`).join("");
const playM=(ch,key)=>{const m=ch.m[S.sel];if(m&&isM(m[1])){const k=key+S.sel;S.play=S.play===k?"":k}};
const cw=(msgs,id,ph,off)=>`<div class="cw"${off?` style="height:calc(100% - ${off}px)"`:""}><div class="msgs">${msgs}</div><input class="fld" id="${id}" placeholder="${ph}" autocomplete="off"></div>`;
const chatDef=k=>{const arr=k==="wa"?CHW:CHD,ix=()=>k==="wa"?S.wc:S.dcc,key=()=>(k==="wa"?"w":"d")+ix()+"_";return{t:()=>arr[ix()].n,r:()=>cw(chatR(arr[ix()],key()),"fChat","Nachricht, Enter"),ol:"Play",ok(){playM(arr[ix()],key())},sr:[k==="wa"?"Video":"Voice",()=>go(k==="wa"?"wacall":"dcvoice")],nav(x,y){mv(y,arr[ix()].m.length)}}};
function homeItems() {
  const items = S.todos.filter(task => !task.d).slice(0,3).map(task => ({k:"t",t:task,txt:task.t}));
  return [...items,{k:"new"}];
}
function newNote(){S.notes.unshift({t:"",pin:0});S.ni=0;S.focusId="fNote";go("note")}
const quickR=()=>`<div class="btn ${S.sel===0?"sel":""}" data-i="0">${ic("plus")}Neue Notiz</div>`+list(sorted(),x=>`<span>${x[0].pin?ic("pin")+" ":""}${esc(x[0].t.split("\n")[0]||"Leere Notiz")}</span>`,1);
const SC={
home:{t:"Dashboard",r:()=>homeR(),
 ol:()=>{const x=(S.hmx||[])[S.sel];return !S.wge&&x?x.k==="t"?"Abhaken":x.k==="new"?"Neu":"Öffnen":""},ok(){const x=(S.hmx||[])[S.sel];if(S.wge||!x)return;if(x.k==="t"){togTodo(x.t);S.sel=0}else if(x.k==="new"){go("todo");S.adding=1;S.focusId="fTodo"}else openT(x.go)},sr:[()=>S.wge?"":"Apps",()=>{if(!S.wge)go("apps")}],nav(x,y){mv(y,(S.hmx||[1]).length)}},
apps:{t:"APPS",r:()=>`<div class="grid">${A.map((a,i)=>(a[0]==="home"?`<div class="gsep"></div>`:"")+`<button class="cell ${i===S.sel?"sel":""}" data-i="${i}">${ic(gl(a))}${a[1]}</button>`).join("")}</div>`,ol:"Öffnen",ok(){go(A[S.sel][0])},sr:["",noop],nav(x,y){S.sel=clamp(S.sel+x+y*4,0,A.length-1)}},
todo:{t:"TODO",r:()=>(S.adding?`<input class="fld" id="fTodo" placeholder="Neue Aufgabe, Enter" autocomplete="off">`:`<div class="btn ${S.sel===0?"sel":""}" data-i="0">${ic("plus")}Neue Aufgabe</div>`)+list(S.todos,t=>`<span>${t.d?"[x]":"[ ]"} ${esc(t.t)}</span>`,1),
 ol:()=>S.sel===0?"Neu":"Haken",ok(){if(S.sel===0){S.adding=1;S.focusId="fTodo"}else{const t=S.todos[S.sel-1];if(t)togTodo(t)}},sr:["Räumen",()=>{S.todos=S.todos.filter(t=>!t.d);S.sel=0}],nav(x,y){mv(y,S.todos.length+1)}},
clock:{t:()=>CT[S.ct][0],r:()=>pills("clock")+[alR,tmR,swR][S.ct](),
 ol:()=>S.ct===0?(S.al.li>=0?"An/Aus":S.al.f===5?"Hinzufügen":S.al.edit?"Fertig":"Ändern"):S.ct===1?(S.tm.act?(S.tm.run?"Pause":"Weiter"):S.tm.fs===2?"Start":S.tm.edit?"Fertig":"Ändern"):(S.sw.run?"Stopp":"Start"),ok:clockOk,
 sr:[()=>S.ct===0&&S.al.li>=0?"Löschen":S.ct===1&&S.tm.act?"Stopp":CT[(S.ct+1)%3][0],()=>{const a=S.al;if(S.ct===0&&a.li>=0){a.list.splice(a.li,1);a.li=a.list.length?Math.min(a.li,a.list.length-1):-1}else if(S.ct===1&&S.tm.act){S.tm.act=0;S.tm.run=0}else{S.ct=(S.ct+1)%3;S.sel=0}}],nav:clockNav},
notes:{t:"NOTIZEN",r:()=>pills("notes")+(S.ntab?providerScreen("notion"):quickR()),
 ol:()=>S.ntab?"":S.sel===0?"Neu":"Öffnen",
 ok(){if(S.ntab)return;if(S.sel===0)newNote();else{S.ni=sorted()[S.sel-1][1];go("note")}},
 sr:[()=>!S.ntab&&S.sel>0?"Pin":"",()=>{if(!S.ntab&&S.sel>0){const n=sorted()[S.sel-1][0];n.pin=n.pin?0:1}}],
 nav(x,y){if(x){S.ntab=S.ntab?0:1;S.sel=0;return}if(!S.ntab)mv(y,S.notes.length+1)}},
note:{t:"NOTIZ",r:()=>{const n=S.notes[S.ni];return`<div>${btn(n.pin?"Gelöst":"Anpinnen",'data-nn="pin"',n.pin,"pin")}${btn("Löschen",'data-nn="del"',0,"trash")}</div><textarea class="fld" id="fNote" placeholder="Schreib los…" autocomplete="off">${esc(n.t)}</textarea>`},
 ol:"Fertig",ok(){if(document.activeElement)document.activeElement.blur();backN()},sr:["Pin",()=>{const n=S.notes[S.ni];n.pin=n.pin?0:1}],nav(){}},
music:{t:()=>S.mu.src>0&&S.acc[S.mu.src===1?"am":"sc"]?"Musik · Demo":"Musik",r:musR,ol:()=>S.mu.src>0&&!S.acc[S.mu.src===1?"am":"sc"]?"Demo öffnen":"Abspielen",ok(){const ak=S.mu.src===1?"am":"sc";if(S.mu.src>0&&!S.acc[ak]){S.acc[ak]=1;return}S.mu.i=S.sel;S.mu.pos=0;musPlay()},sr:[()=>S.mu.play?"Pause":"Play",musToggle],nav(x,y){if(x)musNext(x);else mv(y,mlist().length)}},
chat:{t:()=>DT[S.dtab][0]+(S.dtab===1||(S.dtab===0?S.acc.dc:S.acc.wa)?" · Demo":""),r:()=>pills("chat")+(S.dtab===0?(S.acc.dc?list(CHD,c=>`<span>${esc(c.n)}</span><span>${c.u?"("+c.u+")":""}</span>`):connR("dc")):S.dtab===1?list(CALLS,c=>`<span>${ic(c[1]==="Audio"?"phone":"video")} ${esc(c[0])}</span><span>${c[1]}</span>`):(S.acc.wa?list(CHW,c=>`<span>${esc(c.n)}</span><span>${c.u?"("+c.u+")":""}</span>`):connR("wa"))),
 ol:()=>S.dtab===1?"Anrufen":(S.dtab===0?S.acc.dc:S.acc.wa)?"Öffnen":"Demo öffnen",
 ok(){if(S.dtab===1){S.callTo=CALLS[S.sel][0];go("wacall");return}const k=S.dtab===0?"dc":"wa";if(!S.acc[k]){S.acc[k]=1;return}if(k==="dc"){S.dcc=S.sel;CHD[S.sel].u=0;go("dcchat")}else{S.wc=S.sel;CHW[S.sel].u=0;go("wachat")}},
 sr:[()=>S.dtab===0?(S.acc.dc?"Voice":""):S.dtab===1?"Wählen":(S.acc.wa?"Anruf":""),()=>{if(S.dtab===0){if(S.acc.dc)go("dcvoice")}else if(S.dtab===2){if(S.acc.wa)go("wadial")}else go("wadial")}],
 nav(x,y){if(x){S.dtab=(S.dtab+x+3)%3;S.sel=0;return}mv(y,S.dtab===0?(S.acc.dc?CHD.length:0):S.dtab===1?CALLS.length:(S.acc.wa?CHW.length:0))}},
dcchat:chatDef("dc"),wachat:chatDef("wa"),
dcvoice:{t:"VOICE",r:()=>`<div class="c">#lobby · 3 im Call</div><div class="row"><span>Du</span><span>${S.mic?"○":"stumm"}</span></div><div class="row"><span>Lena</span><span>${S.f%2?"●":"○"}</span></div><div class="row"><span>Jonas</span><span>○</span></div>`,ol:()=>S.mic?"Stumm":"Mikro an",ok(){S.mic=!S.mic},nav(){}},
wadial:{t:"ANRUF",r:()=>`<div class="big">${S.dial||"…"}</div><div class="cg" style="grid-template-columns:repeat(6,1fr)">${["1","2","3","4","5","6","7","8","9","*","0","#"].map(k=>`<span class="btn" data-dg="${k}">${k}</span>`).join("")}</div>`,ol:"Anrufen",ok(){if(S.dial){S.callTo=S.dial;go("wacall")}},sr:["Löschen",()=>{S.dial=S.dial.slice(0,-1)}],nav(){}},
wacall:{t:"VIDEOANRUF",r:()=>`<canvas id="vd" width="40" height="40" style="width:150px;height:150px"></canvas><div class="c">${esc(S.callName)} · ${mm(S.callT)}</div><div class="c dim">${S.cam?"Kamera an":"Kamera aus"} · ${S.mic?"Mikro an":"stumm"}</div>`,ol:"Auflegen",ok(){backN()},sr:[()=>S.cam?"Kamera aus":"Kamera an",()=>{S.cam=!S.cam}],nav(x){if(x)S.mic=!S.mic}},
mail:{t:()=>S.acc.ml?"Mail · Demo":"Mail",r:()=>S.acc.ml?`<div class="btn ${S.sel===0?"sel":""}" data-i="0">${ic("plus")}Neue Mail</div>`+list(S.mails,m=>`<span>${m.u?"● ":""}${esc(m.f)}</span><span>${esc(m.s)}</span>`,1):connR("ml"),
 ol:()=>S.acc.ml?(S.sel===0?"Neu":"Lesen"):"Demo öffnen",ok(){if(!S.acc.ml){S.acc.ml=1;return}if(S.sel===0){S.mdr={to:"",sub:""};S.focusId="fMTo";go("mailnew")}else{S.mi=S.sel-1;S.mails[S.mi].u=0;go("mailread")}},sr:["",noop],nav(x,y){if(S.acc.ml)mv(y,S.mails.length+1)}},
mailread:{t:"MAIL",r:()=>{const m=S.mails[S.mi];return`<div style="color:var(--lcd-3)">${esc(m.s)}</div><div class="dim">von ${esc(m.f)}</div><div style="margin-top:6px">${esc(m.b).replace(/\n/g,"<br>")}</div>`},ol:"Antworten",ok(){const m=S.mails[S.mi];S.mdr={to:m.f,sub:"Re: "+m.s};S.focusId="fMBody";go("mailnew")},sr:["Löschen",()=>{S.mails.splice(S.mi,1);backN()}],nav(){}},
mailnew:{t:"NEUE MAIL",r:()=>`<input class="fld" id="fMTo" placeholder="An" value="${esc((S.mdr||{}).to||"")}" autocomplete="off"><input class="fld" id="fMSub" placeholder="Betreff" value="${esc((S.mdr||{}).sub||"")}" autocomplete="off"><textarea class="fld" id="fMBody" placeholder="Text" style="height:90px" autocomplete="off"></textarea>`,ol:"Senden",ok(){mailSend()},sr:["",noop],nav(){}},
weather:{t:"WETTER",r:()=>pills("weather")+(S.wdd?`<div class="sec">Weitere Ansichten</div>`+list(MORE,x=>`<span>${x}</span>`):wxR()),
 ol:()=>S.wdd?"Wählen":W.ok?"Standort":"Ort wählen",ok(){if(S.wdd){if(S.sel===5){S.wcity=1;S.wmore=0;S.focusId="fCity"}else S.wmore=S.sel;S.wdd=0;S.sel=0}else if(W.ok)wxLocate();else{S.wcity=1;S.focusId="fCity"}},sr:[()=>S.wdd?"Zu":"Mehr",()=>{if(S.wdd)S.wdd=0;else{S.wdd=1;S.sel=0}}],
 nav(x,y){if(S.wdd){mv(y,MORE.length);return}if(x){S.wtab=(S.wtab+x+3)%3;S.wmore=-1}}},
settings:{t:"OPTIONEN",r:()=>list(SET,(x,i)=>`<span>${x}</span><span>${SETV()[i]}</span>`),ol:"Ändern",ok(){chg(1)},sr:["",noop],nav(x,y){if(y)mv(y,SET.length);if(x)chg(x)}}
};
function musR(){const tr=cur(),L=mlist(),src=["Lokal","Apple Music","SoundCloud"][S.mu.src],ak=S.mu.src===1?"am":"sc";
if(S.mu.src>0&&!S.acc[ak])return`<div class="connection-card"><p>${src} ist als Web-App verfügbar.</p><button class="screen-button" data-web-app="${ak==="am"?"applemusic":"soundcloud"}">Im Browser öffnen ↗</button><p class="ts">Die Demo öffnest du mit Enter.</p></div>`;
const pos=musPos(),dur=musDur(),w=Math.round(pos/dur*24);
return`<div class="two" style="grid-template-columns:112px 1fr"><div><canvas id="cov" width="56" height="56" style="width:104px;height:104px;border:2px solid var(--lcd-1);border-radius:12px"></canvas></div><div><div style="color:var(--lcd-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(tr.t)}</div><div class="dim">${esc(tr.a)} · ${src}</div><canvas id="vz" width="300" height="34" style="width:100%;height:34px;margin:3px 0"></canvas><div class="seekb"><i style="width:${(pos/dur*100).toFixed(1)}%"></i></div><div style="display:flex;justify-content:space-between;align-items:center"><span>${mm(Math.floor(pos))}/${mm(Math.floor(dur))}</span><span><b class="ab" data-mu="prev">${ic("prev",18)}</b><b class="ab" data-mu="play">${ic(S.mu.play?"pause":"play",18)}</b><b class="ab" data-mu="next">${ic("next",18)}</b></span><span>${ic("vol",16)}<b class="ab" data-mu="vd">−</b>${bars5(S.mu.vol)}<b class="ab" data-mu="vu">+</b></span></div></div></div>`+(S.mu.src===0?`<div>${btn("Dateien",'data-mu="add"',0,"folder")}</div>`:"")+list(L,(t,i)=>`<span>${i===S.mu.i?"▶ ":""}${esc(t.t)}</span><span>${esc(t.a)}</span>`)}
function mailSend(){const to=($("fMTo")||{}).value||"",sub=($("fMSub")||{}).value||"";S.focusId=null;if(document.activeElement)document.activeElement.blur();backN();notify({force:1,kind:"mail",ico:"mail",t:"Mail gesendet (Demo)",x:to||"ohne Empfänger"})}
