/* 90-main: Ereignisse, Zeitgeber, Start */
const clampAdj=d=>{if(S.ct===0&&S.al.li<0)alAdj(d);else if(S.ct===1&&!S.tm.act)tmAdj(d)};
let et=0;
$("en").onclick=()=>{if(et){clearTimeout(et);et=0;S.pop?act("ok"):home();return}et=setTimeout(()=>{et=0;act("ok")},250)};
["up","dn","lf","rt"].forEach(n=>$(n).onclick=()=>act(n));
$("sl").onclick=()=>act("sl");$("sm").onclick=()=>$("en").click();$("sr").onclick=()=>act("sr");
$("gp").onclick=()=>{S.kb=S.kb?0:1;look()};$("logo").onclick=()=>{qmOpen(!S.qm)};$("hb").onclick=home;
$("t").onclick=()=>{if(S.hist.length)backN()};
$("pop").onclick=()=>dismiss(true);$("pr").onclick=e=>{e.stopPropagation();const p=S.pop;if(p&&p.sr){p.sr[1]();dismiss(false)}else dismiss(false)};
$("isl").onclick=()=>{const p=S.pill;if(p){hidePill();if(p.go)p.go()}};
$("qm").onclick=e=>{const r=e.target.closest("[data-q]");if(r){qmDo(+r.dataset.q);render()}else if(e.target===$("qm"))qmOpen(0)};
$("qc").onclick=e=>{const b=e.target.closest("[data-qc]");if(b&&QC[+b.dataset.qc]){QC[+b.dataset.qc].f();render();checkProviders()}};
$("launch").onclick=e=>{const b=e.target.closest("[data-app]");if(!b)return;const id=b.dataset.app,T=TABS[id];if(T&&S.scr===id){S[T.k]=(S[T.k]+1)%T.n.length;S.sel=0;render();checkProviders()}else go(id)};
$("mq").onclick=e=>{const b=e.target.closest("[data-go]");if(b)openT(b.dataset.go)};$("live").onclick=$("mq").onclick;
$("vu").onclick=()=>volStep(1);$("vd").onclick=()=>volStep(-1);$("vp").onclick=()=>{musToggle();render()};
$("fileIn").onchange=e=>{if(e.target.files.length)addFiles([...e.target.files])};
$("fileTxt").onchange=e=>{if(e.target.files[0])rdLoad(e.target.files[0])};
$("v").onclick=e=>{const T=s=>e.target.closest(s);let a;
if(a=T("[data-n]")){const n=a.dataset.n;if(S.scr==="clock"&&(n==="up"||n==="dn")){clampAdj(n==="up"?1:-1);render();return}act(n);return}
if(a=T("[data-tb]")){const[sc,i]=a.dataset.tb.split(":");S[TABS[sc].k]=+i;S.sel=0;S.wmore=-1;S.wdd=0;render();checkProviders();return}
if(a=T("[data-weather]")){if(a.dataset.weather==="locate")wxLocate();else{S.wcity=1;S.focusId="fCity";render()}return}
if(a=T("[data-wdd]")){S.wdd=S.wdd?0:1;S.sel=0;render();return}
if(a=T("[data-mu]")){const m=a.dataset.mu;if(m==="prev")musNext(-1);else if(m==="next")musNext(1);else if(m==="play")musToggle();else if(m==="vd")volStep(-1);else if(m==="vu")volStep(1);else if(m==="add")$("fileIn").click();render();return}
if(a=T("[data-tm]")){if(a.dataset.tm==="stop"){S.tm.act=0;S.tm.run=0}else{S.tm.hb=0;S.tm.fs=0}render();return}
if(a=T("[data-sw]")){if(a.dataset.sw==="lap"){if(S.sw.run)S.sw.laps.unshift(swT())}else if(!S.sw.run){S.sw.acc=0;S.sw.laps=[]}render();return}
if(a=T("[data-nn]")){const n=S.notes[S.ni];if(a.dataset.nn==="pin")n.pin=n.pin?0:1;else{S.notes.splice(S.ni,1);backN();return}render();return}
if(a=T("[data-cl]")){if(a.dataset.cl==="paste")clipPaste();else S.clips=[];render();return}
if(a=T("[data-cb]")){calcPress(a.dataset.cb);render();return}
if(a=T("[data-rd]")){const m=a.dataset.rd,r=S.rd;if(m==="prev")rdSkip(-1);else if(m==="next")rdSkip(1);else if(m==="play")rdToggle();else if(m==="rate")r.rate=r.rate%5+1;else if(m==="voice"){r.vi++;if(r.play)rdSpeak()}else if(m==="open")$("fileTxt").click();else if(m==="note"){const n=sorted()[0];if(n)Object.assign(r,{t:n[0].t,i:0,play:0,title:n[0].t.split("\n")[0]||"Notiz"})}render();return}
if(a=T("[data-tr]")){const m=a.dataset.tr;if(m==="a")S.tr.a=(S.tr.a+1)%LG.length;else if(m==="b")S.tr.b=(S.tr.b+1)%LG.length;else{const t=S.tr.a;S.tr.a=S.tr.b;S.tr.b=t}render();return}
if(a=T("[data-te]")){const m=a.dataset.te;if(m==="save")teSave();else if(m==="del")teDel();else if(m==="sync")teSync();else if(m.slice(0,2)==="md")setMode(+m[2]);else if(m==="solar"){S.solar=S.solar?0:1;solarApply();save()}else{const[r,d]=m.split(":");S.sel=+r;teAdj(+r,+d)}render();return}
if(a=T("[data-dg]")){S.dial=(S.dial+a.dataset.dg).slice(0,16);render();return}
if(a=T("[data-f]")){const f=+a.dataset.f;if(S.ct===0){S.al.f=f;S.al.li=-1;if(f===5)alAdd()}else{S.tm.fs=f;if(f===2)tmStart();else if(f===1&&!S.tm.hb){S.tm.hb=1;S.tm.bm=S.tm.bm||5}}render();return}
if(a=T("[data-ai]")){S.al.li=+a.dataset.ai;render();return}
if(T("#cv")){S.react={t0:performance.now()/1000,k:(S.rk=((S.rk||0)+1)%3)};return}
if(a=T(".cell[data-i]")){S.sel=+a.dataset.i;go(A[S.sel][0]);return}
if((a=T(".row,.msg,.btn"))&&a.dataset.i!==undefined){S.sel=+a.dataset.i;if(a.classList.contains("btn"))act("ok");else render()}};
$("v").onscroll=thumb;
["pointerdown","keydown"].forEach(ev=>addEventListener(ev,()=>{S.lastAct=Date.now()},true));
document.addEventListener("input",e=>{const i=e.target.id;if(i==="fNote"&&S.notes[S.ni])S.notes[S.ni].t=e.target.value;else if(i==="fMBody"&&S.mdr)S.mdr.body=e.target.value;else if(i==="fCalc")S.calc.e=e.target.value;else if(i==="fTr")S.tr.q=e.target.value;else if(i==="fTName"&&S.te)S.te.n=e.target.value});
document.addEventListener("keydown",e=>{const t=e.target;if(t.classList&&t.classList.contains("fld")){if(e.key==="Escape"){S.adding=0;S.wcity=0;t.blur();render()}else if(e.key==="Enter"&&t.tagName==="INPUT"){e.preventDefault();fsubmit(t)}e.stopPropagation()}},true);
addEventListener("keydown",e=>{const k=e.key,m={ArrowUp:"up",ArrowDown:"dn",ArrowLeft:"lf",ArrowRight:"rt",Enter:"ok"," ":"ok"};
if(k==="Escape"){if(closeWidgetMenu(true))return;if(S.scr==="home"&&S.wge){(document.querySelector(S.wadd?'[data-wa="cancel"]':'[data-wa="done"]'))?.click();return}if(S.qm)qmOpen(0);else S.pop?dismiss(false):backN()}
else if(S.scr==="wadial"&&/^[0-9*#]$/.test(k)){S.dial=(S.dial+k).slice(0,16);render()}
else if(k==="Backspace"&&S.scr==="wadial"){S.dial=S.dial.slice(0,-1);render()}
else if(m[k]&&!e.target.closest?.("button,a,input,select,textarea,video,[contenteditable]")){e.preventDefault();act(m[k])}});
const typing=()=>{const a=document.activeElement;return a&&a.classList&&a.classList.contains("fld")};
function sunUpd(){const d=new Date(),h=d.getHours()+d.getMinutes()/60,x=clamp((h-5)/16,0,1)*80+10,a=h>6&&h<20?.12+.22*Math.sin((h-6)/14*Math.PI):.05,r=document.documentElement.style;r.setProperty("--sun-x",x.toFixed(0)+"%");r.setProperty("--sun-a",a.toFixed(2))}
function fitScale(){const f=$("fit");if(TAURI){f.style.transform="";f.style.margin="0";f.style.height="";return}const s=Math.min(1,(innerWidth-20)/960);f.style.transform=`scale(${s})`;f.style.margin="0 "+(-(960*(1-s)/2))+"px";f.style.height=($("dev").offsetHeight*s)+"px"}
addEventListener("resize",fitScale);if(window.ResizeObserver)new ResizeObserver(fitScale).observe($("dev"));
setInterval(()=>{const t=S.tm, wasActive=t.act;
if(t.act&&t.run&&--t.left<=0){playTone(0,S.rv,1);if(!t.brk){t.n++;feed();if(t.hb&&t.bm>0){t.brk=1;t.left=t.bm*60;notify({kind:"timer",ico:"timer",t:"Fokus geschafft",x:"Pause "+t.bm+" Min",ol:"OK",go:()=>openT("clock:1")})}else{t.act=0;t.run=0;notify({kind:"timer",ico:"timer",t:"Fokus geschafft",x:"Gut gemacht",ol:"OK"})}}else{t.act=0;t.run=0;notify({kind:"timer",ico:"timer",t:"Pause vorbei",ol:"OK"})}}
if(S.scr==="wacall")S.callT++;
if(++S.hsec>=60){S.hsec=0;if(S.hg>0&&Math.random()<1/45)S.hg--}
alarmCheck();if(S.pillT&&Date.now()>S.pillT)hidePill();
if(S.scr==="home"&&t.act)document.querySelectorAll(".wtim").forEach(el=>el.textContent=mm(t.left));
const dyn=(S.scr==="home"&&wasActive!==t.act)||["music","wacall"].includes(S.scr)||(S.scr==="clock"&&S.ct===1&&S.tm.act);
if(dyn&&!typing())render();else{ticker();liveUpd();upTop();xdUpd()}},1000);
setInterval(()=>{S.f++;if(S.scr==="dcvoice"&&S.f%5===0)render();else if(S.scr==="wacall")vid();upTop();if(S.scr==="clock"&&S.ct===2&&S.sw.run){const b=$("v").querySelector(".big");if(b)b.textContent=fmt(swT())}},110);
setInterval(()=>{viz()},70);
setInterval(sunUpd,60000);setInterval(save,3000);addEventListener("pagehide",save);document.addEventListener("visibilitychange",()=>{if(document.hidden)save()});
if(TAURI)document.documentElement.classList.add("native");
load();
if(Array.isArray(S.wg))S.wg=S.wg.filter(item=>Array.isArray(item)&&Object.hasOwn(WGT,item[0]))
  .map(([id,w,h,v])=>[id,clampN(parseInt(w)||1,1,5),clampN(parseInt(h)||1,1,4),clampN(parseInt(v)||0,0,WGT[id][2].length-1)]);
else S.wg=null;
dockInit();look();sunUpd();fitScale();render();checkProviders();
if(S.loc)wxFetch(S.loc.lat,S.loc.lon,S.loc.name);

$("vw").addEventListener("wheel",e=>{if(e.target.closest&&e.target.closest("textarea,.widget-catalog"))return;const v=scrEl();if(v.scrollHeight<=v.clientHeight+2)return;v.scrollTop+=e.deltaY*(e.deltaMode===1?18:1);thumb();e.preventDefault()},{passive:false});
document.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest("button,.row,.cell,.soft span,.pill,.sb2,.ab");if(t)uiClick(t.closest(".row")?"row":t.closest(".dock,#dock")?"dock":"")},true);
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest(".sb2");if(!b)return;e.preventDefault();const r=+b.dataset.i,mvf=ev=>{const q=b.getBoundingClientRect();teSet(r,Math.min(1,Math.max(0,(ev.clientX-q.left)/q.width)));const u=b.firstChild;u.style.left=teMarker(r)+"%";u.classList.remove("inh")},up=()=>{document.removeEventListener("pointermove",mvf);document.removeEventListener("pointerup",up);render()};mvf(e);document.addEventListener("pointermove",mvf);document.addEventListener("pointerup",up)});

if(S.md===undefined)S.md=S.light?1:0;applyMode();solarApply();setInterval(()=>{solarApply();if(S.md===2){const o=S.light;applyMode();if(o!==S.light)render()}},60000);

document.addEventListener("click",e=>{const i=e.target.closest&&e.target.closest(".sws i");if(!i)return;const r=+i.parentNode.dataset.i;S.te[TE_K[r]]=+i.dataset.v;S.sel=r;applyTheme();render()});

$("clk").onclick=()=>home();$("vf").onchange=e=>{const f=e.target.files[0];if(f){S.vurl=URL.createObjectURL(f);render()}};
/* Event-Licht: Gehäuse leuchtet in der Farbe des Events mit */
new MutationObserver(()=>{const g=$("gevt"),s=document.querySelector(".shell"),on=g.classList.contains("on")||g.classList.contains("hold");s.classList.toggle("fxon",on);const c=g.style.getPropertyValue("--fc").trim();if(c)s.style.setProperty("--fcc",c.replace(/^rgba?\(|\)$/g,"").split(",").slice(0,3).join(","))}).observe($("gevt"),{attributes:true,attributeFilter:["class","style"]});
