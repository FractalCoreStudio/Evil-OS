/* 70-render: Navigation, Rendering, Quick-Controls (rechter Pod), Dock (Launcher + Extra-Display), Eingabefelder */
const dsr=()=>["",noop];
const SEL0={wachat:()=>CHW[S.wc].m.length-1,dcchat:()=>CHD[S.dcc].m.length-1};
function cleanNote(){if(S.scr==="note"){const n=S.notes[S.ni];if(n&&!n.t.trim())S.notes.splice(S.ni,1)}if(S.scr==="themeedit"&&S.tprev){S.tprev=null;applyTheme()}}
function go(s){closeWidgetMenu();if(S.pop){S.pop=null;$("pop").classList.remove("on");stopTone();$("gevt").classList.remove("hold")}if(s==="home"){home();return}if(s===S.scr)return;cleanNote();if(S.scr==="home")S.hsel=S.sel;S.qm=0;
if(s==="wacall"){S.callName=S.callTo||CHW[S.wc].n;S.callTo="";S.callT=0}if(s==="wadial")S.dial="";S.adding=s==="todo"?S.adding:0;
S.hist.push({s:S.scr,sel:S.sel});S.scr=s;S.sel=SEL0[s]?SEL0[s]():0;resetScroll();render();checkProviders()}
function backN(){closeWidgetMenu();cleanNote();const p=S.hist.pop();if(!p)return;S.scr=p.s;S.sel=p.sel;S.adding=0;resetScroll();render()}
function home(){closeWidgetMenu();cleanNote();S.hist=[];S.scr="home";S.sel=0;S.adding=0;S.qm=0;S.wge=0;S.wadd=0;resetScroll();render();checkProviders()}
const scrEl=()=>$("v").querySelector(".msgs")||$("v");
function resetScroll(){$("v").scrollTop=0}
function thumb(){const v=scrEl(),sb=$("sb"),i=sb.firstChild,sh=v.scrollHeight,ch=v.clientHeight;sb.style.visibility=sh>ch+2?"visible":"hidden";i.style.height=Math.max(12,ch/sh*100)+"%";i.style.top=v.scrollTop/sh*100+"%"}
function fit(){const v=scrEl(),s=v.querySelector(".sel"),fk=S.scr+":"+S.sel+":"+(S.ct||0)+(S.ntab||0)+(S.dtab||0);if(s&&fk!==S._fk){S._fk=fk;const t=s.offsetTop-(v===$("v")?0:v.offsetTop),b=t+s.offsetHeight;if(t<v.scrollTop)v.scrollTop=Math.max(0,t-4);else if(b>v.scrollTop+v.clientHeight)v.scrollTop=b-v.clientHeight+4}thumb()}
let tsig="",ksig="";
function ticker() {
  let label = new Date().toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"});
  let target = "";
  if (S.mu.play) { label=cur().t; target="music"; }
  else if (S.tm.act) { label=S.tm.brk?"Pause":"Fokus läuft"; target="clock:1"; }
  const sig=label+"|"+target;
  if (sig===tsig) return;
  tsig=sig;
  $("mq").innerHTML=target?`<button class="ti" data-go="${target}">${esc(label)}</button>`:esc(label);
}
function upTop(){const d=new Date(),alt=S.mu.play&&S.tm.act&&Math.floor(S.f/55)%2;$("time").textContent=alt?"◷ "+mm(S.tm.left):p2(d.getHours())+":"+p2(d.getMinutes());const e=$("tkp");if(e)e.textContent=mm(S.tm.left)}
/* Quick-Controls für die aktuelle App */
const qb=(ic,l,f,on)=>({ic,l,f,on});let QC=[];
function qcFor(){const s=S.scr,T=TABS[s],tabs=()=>T?T.n.map((n,i)=>qb(n[1],n[0],()=>{S[T.k]=i;S.sel=0;S.wmore=-1;S.wdd=0},S[T.k]===i&&!(s==="weather"&&(S.wmore>=0||S.wdd)))):[];let a=[];
if(s==="home")a=[qb("todo","Aufgabe",()=>{go("todo");S.adding=1;S.focusId="fTodo"}),qb("note","Notiz",newNote),qb("alarm","Wecker",()=>openT("clock:0")),qb("timer","Timer",()=>openT("clock:1")),qb("music","Musik",()=>go("music")),qb("cloud","Wetter",()=>go("weather"))];
else if(s==="clock"){a=tabs();if(S.ct===0)a.push(qb("plus","Wecker",alAdd),qb("play","Ton test",()=>playTone(S.al.tone,S.al.vol,1)),qb("trash","Alle aus",()=>S.al.list.forEach(x=>x.on=0)));
else if(S.ct===1)a.push(qb(S.tm.act&&S.tm.run?"pause":"play",S.tm.act?(S.tm.run?"Pause":"Weiter"):"Start",tmToggle),qb("stop","Stopp",tmStop),qb("plus","Pause",()=>{S.tm.hb=S.tm.hb?0:1;S.tm.bm=S.tm.bm||5},S.tm.hb));
else a.push(qb(S.sw.run?"pause":"play",S.sw.run?"Stopp":"Start",clockOk),qb("timer","Runde",()=>{if(S.sw.run)S.sw.laps.unshift(swT())}),qb("trash","Reset",()=>{if(!S.sw.run){S.sw.acc=0;S.sw.laps=[]}}))}
else if(s==="todo")a=[qb("plus","Neu",()=>{S.adding=1;S.focusId="fTodo"}),qb("trash","Räumen",()=>{S.todos=S.todos.filter(t=>!t.d)})];
else if(s==="notes"){a=tabs();if(!S.ntab)a.push(qb("plus","Neu",newNote),qb("pin","Pin",()=>{if(S.sel>0){const n=sorted()[S.sel-1][0];n.pin=n.pin?0:1}}))}
else if(s==="note")a=[qb("pin","Pin",()=>{const n=S.notes[S.ni];n.pin=n.pin?0:1},S.notes[S.ni]&&S.notes[S.ni].pin),qb("trash","Löschen",()=>{S.notes.splice(S.ni,1);backN()})];
else if(s==="music")a=[qb("prev","Zurück",()=>musNext(-1)),qb(S.mu.play?"pause":"play",S.mu.play?"Pause":"Play",musToggle,S.mu.play),qb("next","Weiter",()=>musNext(1)),qb("vol","Leiser",()=>volStep(-1)),qb("vol","Lauter",()=>volStep(1)),qb("folder","Dateien",()=>$("fileIn").click())];
else if(s==="chat")a=[...tabs(),qb("phone","Wählen",()=>go("wadial")),qb("video","Video",()=>{S.callTo=CALLS[0][0];go("wacall")})];
else if(s==="ai")a=[...tabs(),qb("trash","Leeren",()=>{S.ai.h[S.atab]=[]})];
else if(s==="weather")a=[...tabs(),qb("loc","Standort",wxLocate),qb("plus","Mehr",()=>{S.wdd=S.wdd?0:1;S.sel=0}),qb("folder","Ort suchen",()=>{S.wcity=1;S.focusId="fCity"})];
else if(s==="reader")a=[qb(S.rd.play?"pause":"play",S.rd.play?"Pause":"Lesen",rdToggle,S.rd.play),qb("prev","Zurück",()=>rdSkip(-1)),qb("next","Weiter",()=>rdSkip(1)),qb("plus","Schneller",()=>{S.rd.rate=clamp(S.rd.rate+1,1,5)}),qb("vol","Langsamer",()=>{S.rd.rate=clamp(S.rd.rate-1,1,5)}),qb("folder","Datei",()=>$("fileTxt").click())];
else if(s==="clip")a=[qb("plus","Einfügen",clipPaste),qb("trash","Leeren",()=>{S.clips=[]})];
else if(s==="calc")a=[qb("trash","C",()=>{S.calc.e=""}),qb("prev","Löschen",()=>{S.calc.e=S.calc.e.slice(0,-1)}),qb("plus","=",calcEnter)];
else if(s==="trans")a=[qb("translate","Tauschen",()=>{const t=S.tr.a;S.tr.a=S.tr.b;S.tr.b=t}),qb("clip","Kopieren",()=>{if(S.tr.out)clipCopy({t:S.tr.out})})];
else if(s==="mail"&&S.acc.ml)a=[qb("plus","Neu",()=>{S.mdr={to:"",sub:""};S.focusId="fMTo";go("mailnew")})];
else if(s==="themes"||s==="themeedit"||s==="settings")a=[qb("palette","Themes",()=>go("themes")),qb("gear","Optionen",()=>go("settings"))];

return a.slice(0,6).concat([qb("mode","Modus",mode,S.light),qb(S.silent?"mute":"vol","Stumm",toggleMute,S.silent)])}
function kp(){QC=qcFor();const sig=JSON.stringify(QC.map(x=>x?[x.ic,x.l,!!x.on]:0))+S.light+S.th;if(sig===ksig)return;ksig=sig;
$("qc").innerHTML=QC.map((x,i)=>x?`<button class="kk ${x.on?"on":""}" data-qc="${i}" aria-label="${esc(x.l)}"><div class="g1">${ic(x.ic)}<small>${esc(x.l)}</small></div></button>`:`<div class="kk off"></div>`).join("")}
/* Dock: Launcher (zwei Drittel) + Extra-Display (ein Drittel) */
function dockInit() {
  $("launch").innerHTML = A.map(([id,label,icon]) =>
    `<button class="dk" data-app="${id}" aria-label="${label}"><span class="di">${ic(lab(icon))}</span><small>${label}</small></button>`
  ).join("");
}
function dockUpd() {
  $("launch").querySelectorAll(".dk").forEach((button,index) => {
    const active=button.dataset.app===S.scr;
    button.classList.toggle("on",active);
    button.setAttribute("aria-current",active?"page":"false");
    const icon=lab(A[index][2]);
    if (button.dataset.icon!==icon) {
      button.firstElementChild.innerHTML=ic(icon);
      button.dataset.icon=icon;
    }
  });
}
function xdUpd(){const d=new Date(),tr=S.mu.play?cur():null,un=CHW.reduce((a,c)=>a+c.u,0)+S.mails.filter(m=>m.u).length,dn=CHD.reduce((a,c)=>a+c.u,0);
void `<div class="xt">${p2(d.getHours())}:${p2(d.getMinutes())}</div><div class="xs">${["So","Mo","Di","Mi","Do","Fr","Sa"][d.getDay()]} ${d.getDate()}.${d.getMonth()+1}.</div>`+(tr?`<div class="xs">♪ ${esc(tr.t.slice(0,18))}</div><canvas id="xv" width="128" height="22"></canvas>`:`<div class="xs">☁ ${W.t}° ${esc(W.c)}</div><div class="xs">${stars()}</div>`)+`<div class="xs">✉ ${un} · ☊ ${dn}</div>`}
function render(){if(S.scr==="home"&&widgetGesture)return;const c=SC[S.scr],v=$("v"),html=c.r(),ae=document.activeElement,keep=ae&&v.contains(ae)&&ae.classList&&ae.matches(".fld,.widget-field")?{id:ae.id,val:ae.value,s:ae.selectionStart,e:ae.selectionEnd}:null,st=scrEl().scrollTop,sr=c.sr||dsr(),m=lab(c.ol),r=lab(sr[0]);
$("t").textContent=(S.hist.length?"‹ ":"")+(S.scr==="home"&&S.wge?(S.wadd?"Widget hinzufügen":"Widgets bearbeiten"):lab(c.t));
$("t").classList.toggle("bk",S.hist.length>0);
$("t").disabled=!S.hist.length;
const actions=$("screen-actions"), nextActions=S.scr==="home"?dashboardActions():"";
if(actions.dataset.content!==nextActions){actions.innerHTML=nextActions;actions.dataset.content=nextActions}
v.innerHTML=html;
if(S.scr==="home")paintWidgetDetails(v);
publishDesktopFocus();
if(keep){const e=$(keep.id);if(e){e.value=keep.val;e.focus();try{e.setSelectionRange(keep.s,keep.e)}catch(x){}}}
if(S.scr==="mailnew"&&!keep){const b=$("fMBody");if(b&&S.mdr&&S.mdr.body)b.value=S.mdr.body}
scrEl().scrollTop=st;scrEl().onscroll=thumb;
const softLabels=[["sl",S.hist.length?"◖ Zurück":""],["sm",m?"● "+m:""],["sr",r?r+" ◗":""]];
for(const [id,label] of softLabels){const button=$(id);button.textContent=label;button.hidden=!label}
$("sl").parentElement.hidden=softLabels.every(([,label])=>!label);
$("hb").style.visibility=S.scr==="home"?"hidden":"visible";$("vw").classList.toggle("mm",S.scr!=="home");
if(S.scr==="music"&&$("cov"))drawCover($("cov"),cur());if(S.scr==="wacall")vid();
kp();dockUpd();xdUpd();qmRender();ticker();liveUpd();upTop();fit();if(S.focusId){const e=$(S.focusId);if(e){e.focus();S.focusId=null}}}
const mode=()=>setMode((S.md+1)%3);
function look(){document.body.classList.toggle("light",!!S.light);applyTheme();$("slot").classList.toggle("open",!!S.kb);setTimeout(()=>{fit();fitScale()},350)}
function act(n){if(S.pop){if(n==="ok")dismiss(true);else if(n==="sr"&&S.pop.sr){S.pop.sr[1]();dismiss(false)}else dismiss(false);return}
if(S.qm){const m=QMI().length;if(n==="up")S.qsel=(S.qsel+m-1)%m;else if(n==="dn")S.qsel=(S.qsel+1)%m;else if(n==="ok"){qmDo(S.qsel);render();return}else if(n==="sl"||n==="sr")qmOpen(0);qmRender();return}
const c=SC[S.scr];if(n==="ok")c.ok();else if(n==="sr")(c.sr||dsr())[1]();else if(n==="sl")backN();else c.nav(n==="lf"?-1:n==="rt"?1:0,n==="up"?-1:n==="dn"?1:0);render();checkProviders()}
function fsubmit(t){const v=t.value.trim(),id=t.id;
if(id==="fTodo"){if(v){S.todos.push({t:v,d:0});S.sel=S.todos.length}S.adding=0;t.blur()}
else if(id==="fChat"){if(!v)return;const ch=S.scr==="wachat"?CHW[S.wc]:CHD[S.dcc];ch.m.push(["Du",v]);S.sel=ch.m.length-1;S.focusId="fChat"}
else if(id==="fCity"){if(v)wxSearch(v);t.blur();return}
else if(id==="fAI"){if(!v)return;const p=S.atab;S.ai.h[p]=S.ai.h[p]||[];const e=[v,"…"];S.ai.h[p].push(e);S.focusId="fAI";aiAsk(p,v).then(a=>{e[1]=a}).catch(x=>{e[1]="Fehler: "+((x&&x.message)||x)}).then(()=>{render();save()})}
else if(id==="fKey"){if(v){S.ai.keys[S.atab]=v;save()}t.blur()}
else if(id==="fCalc"){S.calc.e=v;calcEnter();render();save();return}
else if(id==="fTr"){if(v)trDo(v);return}
else if(id==="fTName"){S.te.n=v||"Mein Theme";t.blur();return}
else if(id==="fMTo"||id==="fMSub"){$(id==="fMTo"?"fMSub":"fMBody").focus();return}
t.value="";render();save()}
