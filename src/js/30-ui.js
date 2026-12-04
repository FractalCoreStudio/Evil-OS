/* 30-ui: Insel (Pills/Popups), Live-Chips, Lichteffekte, Quick-Menü, Desktop-Brücke */
/* Insel: Popups, Pills, Live-Chips, Lichteffekte */
const FXC={msg:"255,110,200",alarm:"255,185,60",timer:"110,230,255",mail:"120,160,255",feed:"176,255,130"};
function fx(kind,hold){const g=$("gevt");g.style.setProperty("--fc",FXC[kind]||FXC.msg);g.classList.remove("on","hold");void g.offsetWidth;g.classList.add(hold?"hold":"on");if(!hold)setTimeout(()=>g.classList.remove("on"),2800)}
function notify(o){if(o.kind)fx(o.kind,o.full&&o.kind==="alarm");if(o.ring)playTone(o.ring[0],o.ring[1]);
if(o.full||(!o.force&&Date.now()-S.lastAct>60000)){S.pop=o;showPop()}else{S.pill=o;S.pillT=Date.now()+5200;showPill()}}
function toggleMute(){S.silent=S.silent?0:1;setVol();notify({force:1,ico:S.silent?"mute":"vol",t:S.silent?"Stumm":"Ton an"})}
function showPill(){const p=S.pill;$("nt").innerHTML=ic(p.ico||"chat",16).replace("<svg",'<svg style="width:1em;height:1em;vertical-align:-2px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;margin-right:6px"')+esc(p.t)+(p.b!==undefined?'<span class="seg">'+Array.from({length:p.bm},(_,i)=>'<i'+(i<p.b?' class="on"':'')+'></i>').join("")+'</span>':"")+(p.x?" · "+esc(p.x):"");$("isl").classList.add("exp")}
function hidePill(){S.pill=null;S.pillT=0;$("isl").classList.remove("exp")}
function showPop(){const p=S.pop;$("pg").innerHTML=ic(p.ico||"chat");$("pt").textContent=p.t;$("px").textContent=p.x||"";$("pl").textContent="● "+(p.ol||"OK");$("pr").textContent=p.sr?p.sr[0]+" ◗":"";$("pop").classList.add("on")}
function dismiss(run){const p=S.pop;S.pop=null;$("pop").classList.remove("on");stopTone();$("gevt").classList.remove("hold");if(run&&p&&p.go)p.go();render()}
function openT(g){const[a,t]=g.split(":");if(t!==undefined){const tb=TABS[a];if(tb)S[tb.k]=+t}if(S.scr===a)render();else go(a)}
function liveUpd(){const it=[],t=S.tm;if(t.act)it.push([ "timer",mm(t.left),"clock:1"]);if(S.sw.run)it.push(["stop",fmt(swT()).slice(0,5),"clock:2"]);if(S.mu.play)it.push(["music",cur().t.slice(0,14),"music"]);
const h=it.map(x=>`<span class="chip" data-go="${x[2]}">${ic(x[0])}${esc(x[1])}</span>`).join("");if($("live").dataset.h!==h){$("live").dataset.h=h;$("live").innerHTML=h}}
function fireAlarm(a){notify({full:1,kind:"alarm",ico:"alarm",t:"Wecker",x:p2(a.h)+":"+p2(a.m),ol:"Aus",sr:["+5 Min",()=>{S.al.snz=Date.now()+300000}],ring:[a.tone||0,a.vol||3]})}
function alarmCheck(){const d=new Date(),k=d.toDateString()+d.getHours()+":"+d.getMinutes();S.al.list.forEach(a=>{if(a.on&&a.h===d.getHours()&&a.m===d.getMinutes()&&a.last!==k){a.last=k;fireAlarm(a)}});
if(S.al.snz&&Date.now()>=S.al.snz){S.al.snz=0;fireAlarm({h:d.getHours(),m:d.getMinutes(),tone:S.al.tone,vol:S.al.vol})}}
function feed(){}
function togTodo(t){if(t.d)t.d=0;else{t.d=1;if(!t.fed){t.fed=1;feed()}}}

/* Desktop-Brücke (Tauri) und Quick-Menü (Logo) */
const TAURI=window.__TAURI__||null;
function nativeCall(cmd,args){if(TAURI&&TAURI.core)return TAURI.core.invoke(cmd,args||{});notify({force:1,ico:"power",t:"Nur in der Desktop-App"});return null}
const QMI=()=>[["Optionen","gear",()=>go("settings")],["Theme","palette",()=>go("themes")],[S.silent?"Ton an":"Stumm","mute",toggleMute],[S.top?"Vordergrund aus":"Immer im Vordergrund","pin",()=>{S.top=S.top?0:1;nativeCall("set_always_on_top",{on:!!S.top})}],["Minimieren","minus",()=>nativeCall("minimize_window")],["Beenden","power",()=>nativeCall("quit_app")]];
function qmRender(){const q=$("qm");q.classList.toggle("on",!!S.qm);if(!S.qm)return;q.innerHTML=`<div class="qmp"><div class="qmt">Quick-Menü</div>`+QMI().map((x,i)=>`<div class="row ${i===S.qsel?"sel":""}" data-q="${i}"><span>${ic(x[1])} ${x[0]}</span></div>`).join("")+`</div>`}
function qmOpen(o){S.qm=o?1:0;S.qsel=0;qmRender()}
function qmDo(i){const x=QMI()[i];qmOpen(0);if(x)x[2]()}

function applyMode(){if(S.md===2){const h=new Date().getHours();S.light=h>=7&&h<19?1:0}else S.light=S.md===1?1:0;look()}
function setMode(m){S.md=m;applyMode();render();save();notify({force:1,ico:"mode",t:["Dunkel","Hell","Adaptiv"][m]+"-Modus"})}
function solarApply(){const el=document.querySelector(".shell");if(!el)return;if(!S.solar){el.style.filter="";return}const d=new Date(),t=d.getHours()+d.getMinutes()/60,g=(c,w)=>Math.exp(-(((t-c)/w)**2)),wm=Math.min(1,g(6.5,1.6)+g(19,1.8)),ni=t<5.5||t>21.5?1:t<7?(7-t)/1.5:t>20?(t-20)/1.5:0,no=g(13,3);el.style.filter=`brightness(${(1-.1*wm-.22*ni+.05*no).toFixed(2)}) sepia(${(.32*wm+.1*ni).toFixed(2)}) saturate(${(1+.15*wm).toFixed(2)}) hue-rotate(${(-8*no+4*ni).toFixed(0)}deg)`}
