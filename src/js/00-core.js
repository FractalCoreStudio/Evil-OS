/* 00-core: Helfer, Icons, Daten, Zustand (S), Speichern/Laden */
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LS="evilos.v14",noop=()=>{};
/* Icons */
const IC={
alarm:'<circle cx="12" cy="13" r="7"/><path d="M12 9v4l3 2M5 5 3 7M19 5l2 2"/>',
timer:'<path d="M8 3v3l4 6-4 6v3M16 3v3l-4 6 4 6v3M6 3h12M6 21h12"/>',
stop:'<circle cx="12" cy="14" r="7"/><path d="M12 14l3-3M10 3h4M12 3v4"/>',
todo:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12l3 3 5-6"/>',
note:'<path d="M5 20l1-4 10-10 3 3-10 10zM14 8l3 3"/>',
notion:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 16V8l6 8V8"/>',
music:'<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',
chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/>',
mail:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M4 8l8 6 8-6"/>',
spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z"/>',
cloud:'<path d="M7 18h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6-1A4.5 4.5 0 0 0 7 18z"/>',
bunny:'<path d="M9 3c-1.6 3-1.2 6 0 9M15 3c1.6 3 1.2 6 0 9"/><circle cx="12" cy="16" r="5"/><path d="M10 15.5h.01M14 15.5h.01M11 18.5q1 .8 2 0"/>',
mode:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
home:'<path d="M4 11l8-7 8 7M6 10v10h12V10"/>',
play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',
pause:'<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',
next:'<path d="M5 5v14l9-7zM18 5v14" stroke-width="2.4"/>',
prev:'<path d="M19 5v14l-9-7zM6 5v14" stroke-width="2.4"/>',
pin:'<path d="M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
reload:'<path d="M19 11a7 7 0 1 0-2 6M19 5v6h-6"/>',
reset:'<rect x="7" y="7" width="10" height="10" rx="1"/>',
trash:'<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
vol:'<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6"/>',
phone:'<path d="M6 4l3 1 1 4-2 1.5a10 10 0 0 0 5.5 5.5L15 14l4 1 1 3-2 2C10 21 3 14 4 6z"/>',
video:'<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 10l6-3v10l-6-3"/>',
folder:'<path d="M3 7h6l2 2h10v10H3z"/>',
send:'<path d="M4 12l16-8-6 16-3-7z"/>',
loc:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
bolt:'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
grain:'<path d="M5 5h.01M12 5h.01M19 5h.01M8 12h.01M16 12h.01M5 19h.01M12 19h.01M19 19h.01"/>',
glass:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 14 14 4M9 20 20 9"/>',
eye:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
sat:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
bulb:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12c.6.6 1 1.4 1 2h6c0-.6.4-1.4 1-2a7 7 0 0 0-4-12z"/>',
shell:'<rect x="3" y="6" width="18" height="12" rx="6"/>',
horn:'<path d="M5 20c0-8 3-13 7-16-1 4 0 8 4 10M19 20c0-6-1-9-3-11"/>',
pad:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>',
joy:'<circle cx="12" cy="9" r="5"/><path d="M12 14v7M8 21h8"/>',
pillic:'<rect x="2" y="8" width="20" height="8" rx="4"/>',
gamepad:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5M16 11h.01M18 14h.01"/>',
film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M8 4v16M16 4v16"/>',
previ:'<path d="M6 5v14M19 5 9 12l10 7z"/>',playi:'<path d="M7 4v16l13-8z"/>',pausei:'<path d="M8 5v14M16 5v14"/>',nexti:'<path d="M18 5v14M5 5l10 7-10 7z"/>',
gear:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
clip:'<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V3h6v2M9 11h6M9 15h4"/>',
book:'<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
translate:'<path d="M4 6h9M8.5 4v2M6 6c0 4 3 7 6 8M12 6c-1 4-4 7-7 8M14 20l4-9 4 9M15.5 17h5"/>',
mute:'<path d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6"/>',
power:'<path d="M12 3v8M7 6a8 8 0 1 0 10 0"/>',
palette:'<circle cx="12" cy="12" r="9"/><path d="M8 10h.01M12 7h.01M16 10h.01M14 17a2 2 0 0 0 0-4"/>',
minus:'<path d="M5 12h14"/>'
};
const ic=(n,s)=>`<svg viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:""}>${IC[n]}</svg>`;
const CT=[["Wecker","alarm"],["Timer","timer"],["Stoppuhr","stop"]],NT=[["Quicknotes","note"],["Notion","notion"]],DT=[["Discord","chat"],["Anrufe","phone"],["WhatsApp","chat"]],WT=[["Allgemein","cloud"],["Regen","cloud"],["Luft","cloud"]];
const AIT=[["Claude","spark"],["ChatGPT","spark"],["Gemini","spark"],["Lokal","spark"]];
const TABS={ai:{n:AIT,k:"atab"},clock:{n:CT,k:"ct"},notes:{n:NT,k:"ntab"},chat:{n:DT,k:"dtab"},weather:{n:WT,k:"wtab"}};
const A=[["clock","Uhr",()=>CT[S.ct][1]],["todo","Todo","todo"],["notes","Notizen",()=>NT[S.ntab][1]],["music","Musik","music"],["chat","Chat","chat"],["mail","Mail","mail"],["ai","KI","spark"],["reader","Reader","book"],["quick","Quicktools","bolt"],["games","Games","gamepad"],["video","Video","film"],["weather","Wetter","cloud"],["home","Home","home"],["settings","Optionen","gear"],["connections","Verbindungen","notion"]];
const MAP=A.map(a=>a[0]),gl=a=>typeof a[2]==="function"?a[2]():a[2];
/* Daten */
const TONES=[["Klassik","triangle",150,[[72,.5],[76,.5],[79,.5],[84,1],[0,.5],[84,.5],[79,.5],[76,.5],[72,1],[0,1]]],["Pixel","square",180,[[72,.25],[76,.25],[79,.25],[84,.25],[79,.25],[76,.25],[72,.25],[0,.25],[72,.25],[76,.25],[79,.25],[84,.25],[0,.5],[0,.5]]],["Sakura","sine",100,[[69,1],[72,1],[76,1],[72,.5],[69,.5],[67,1],[69,1],[0,1]]],["Evil","sawtooth",130,[[57,.5],[58,.5],[57,.5],[60,.5],[57,.5],[58,.5],[55,1],[0,.5]]],["Digital","square",200,[[84,.25],[0,.25],[84,.25],[0,.25],[84,.25],[0,.75],[88,.25],[0,.25],[88,.25],[0,.25],[88,.25],[0,.75]]],["Sanft","sine",80,[[72,2],[76,2],[79,2],[0,2]]],["Eigener","sine",120,[]]];
const MTR=[{t:"Neon Drive",a:"Demo Synth",bpm:118,w:"square",root:[57,53,60,55],arp:[0,4,7,12,7,4],dur:96,seed:3},{t:"Pixel Rain",a:"Demo Synth",bpm:96,w:"triangle",root:[60,55,57,53],arp:[0,7,12,7,4,7],dur:120,seed:7},{t:"Night Shift",a:"Demo Synth",bpm:132,w:"sawtooth",root:[53,57,55,60],arp:[0,3,7,10,7,3],dur:84,seed:11}];
const CHW=[{n:"Lena",u:2,m:[["Lena","Call später?"],["Du","Klar, 18 Uhr"],["Lena","♪ Sprachnachricht 0:12"]]},{n:"Jonas",u:0,m:[["Jonas","Bis Sonntag!"]]},{n:"Uni-Gruppe",u:5,m:[["Mara","Abgabe verschoben"],["Tim","▣ Video 0:30"]]}];
const CHD=[{n:"#allgemein",u:3,m:[["Mara","Build ist durch"],["Tim","Nice!"]]},{n:"#dev",u:0,m:[["Tim","Pad testen?"]]},{n:"Lena (DM)",u:1,m:[["Lena","Hast du Zeit?"]]}];
const CALLS=[["Lena","Video"],["Team-Call","Discord"],["Jonas","Audio"]];
const MAILS=[{f:"Mara",s:"Abgabe verschoben",b:"Hi, die Abgabe wurde auf Freitag verschoben.\nSag Bescheid, falls das nicht passt.",u:1},{f:"GitHub",s:"Neuer Commit in evil-os",b:"Ein neuer Commit wurde gepusht.\nBranch: main",u:1},{f:"Tim",s:"Moodboard",b:"Hab ein paar neue Referenzen gefunden.",u:0}];
const CONN={wa:["WhatsApp","Gerät koppeln per QR-Code (Demo)"],dc:["Discord","Mit Discord anmelden per OAuth (Demo)"],ml:["Gmail","Mit Google anmelden per OAuth (Demo)"]};
const W={ok:0,src:"Demo",place:"Demo-Ort",t:14,ft:12,c:"bewölkt",w:12,h:68,hi:17,lo:9,uv:3,sr:"07:12",ss:"18:03",hp:[10,20,40,60,70,50,30,20,10,5,5,10],ht:[14,14,13,13,12,12,11,11,10,10,10,11],dd:[["Heute",17,9],["Morgen",18,10],["Mi",16,8],["Do",15,7],["Fr",19,10],["Sa",21,11],["So",20,10]],aq:null,wc:2};
const S={scr:"home",sel:0,hsel:0,hist:[],light:0,md:0,solar:0,wg:null,blue:0,kb:1,f:0,
acc:{wa:0,dc:0,nt:0,ml:0},ct:0,ntab:0,dtab:0,wtab:0,wdd:0,wmore:-1,wcity:0,wc:0,dcc:0,play:"",dial:"",callName:"",callT:0,cam:1,mic:1,ni:0,mi:0,adding:0,
tm:{fm:25,bm:5,hb:1,left:0,act:0,run:0,brk:0,n:0,fs:0,edit:0},sw:{run:0,t0:0,acc:0,laps:[]},
al:{h:7,m:30,tone:0,vol:3,f:0,edit:0,li:-1,list:[],snz:0},
todos:[],
notes:[],mails:MAILS,
hg:4,hsec:0,react:null,eat:0,loc:null,rv:4,cw:1,cp:1,cs:1,
mu:{i:0,play:0,vol:3,src:0,list:[],pos:0,cov:{}},cl:{q:"",a:"Frag mich was."},
pop:null,pill:null,pillT:0,lastAct:Date.now(),fld:null};
Object.assign(S,{th:0,cth:[],tprev:null,te:null,silent:0,top:0,qm:0,qsel:0,atab:0,ai:{keys:{},h:{}},clips:[],calc:{e:"",h:[]},tr:{a:0,b:1,q:"",out:""},rd:{t:"Willkommen im Reader. Hier kann Evil OS Texte vorlesen. Lade eine Textdatei oder kopiere eine Notiz hinein. Die Stimme kommt vom System. Lokale neuronale Stimmen folgen später.",i:0,play:0,rate:3,vi:0,title:"Beispieltext"}});
const KEYS=["th","cth","silent","atab","ai","clips","calc","tr","light","md","solar","wg","kb","acc","ct","ntab","dtab","wtab","todos","notes","mails","hg","loc","cl","rv","cw","cp","cs"];
let legacyNotionDemo;
function save(){try{const o={};KEYS.forEach(k=>o[k]=S[k]);Object.assign(o,{tm:{fm:S.tm.fm,bm:S.tm.bm,hb:S.tm.hb,n:S.tm.n},al:S.al.list,alt:S.al.tone,alv:S.al.vol,muv:S.mu.vol,mus:S.mu.src,chw:CHW,chd:CHD,w:W,rd:{t:S.rd.t.slice(0,300000),i:S.rd.i,rate:S.rd.rate,vi:S.rd.vi,title:S.rd.title},hts:Date.now()});if(legacyNotionDemo)Object.assign(o,legacyNotionDemo);localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
function load(){try{const j=JSON.parse(localStorage.getItem(LS)||"null");if(!j)return;if(j.nd)legacyNotionDemo={nd:j.nd,nt:j.nt};KEYS.forEach(k=>{if(j[k]!==undefined)S[k]=j[k]});
if(j.tm)Object.assign(S.tm,j.tm);if(j.al)S.al.list=j.al;if(j.alt!==undefined)S.al.tone=j.alt;if(j.alv)S.al.vol=j.alv;if(j.muv)S.mu.vol=j.muv;if(j.mus!==undefined)S.mu.src=j.mus;
if(j.chw)CHW.splice(0,CHW.length,...j.chw);if(j.chd)CHD.splice(0,CHD.length,...j.chd);if(j.w)Object.assign(W,j.w);if(j.rd)Object.assign(S.rd,j.rd);
const m=Math.min(1440,Math.floor((Date.now()-(j.hts||Date.now()))/60000));for(let i=0;i<m;i++)if(S.hg>0&&Math.random()<1/45)S.hg--}catch(e){}}
const mm=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"),p2=n=>String(n).padStart(2,"0"),lab=x=>typeof x==="function"?x():x;
const fmt=ms=>{const t=Math.floor(ms/100),s=Math.floor(t/10);return p2(Math.floor(s/60))+":"+p2(s%60)+"."+t%10},swT=()=>S.sw.acc+(S.sw.run?Date.now()-S.sw.t0:0);
const mood=()=>S.hg>=4?2:S.hg>=2?1:0,stars=()=>"★".repeat(S.hg)+"☆".repeat(5-S.hg);
const list=(arr,fn,off)=>arr.map((x,i)=>`<div class="row ${i+(off||0)===S.sel?"sel":""}" data-i="${i+(off||0)}">${fn(x,i)}</div>`).join("");
const mv=(d,n)=>{if(n)S.sel=(S.sel+d+n)%n};
const AR=(n,g)=>`<b class="ab" data-n="${n}">${g}</b>`;
const btn=(txt,attr,sel,icon)=>`<span class="btn ${sel?"sel":""}" ${attr}>${icon?ic(icon):""}${txt}</span>`;
const isM=t=>/^[♪▣]/.test(t),VOL=[.08,.2,.4,.7,1],bars5=n=>"▮".repeat(n)+"▯".repeat(5-n);
const sorted=()=>S.notes.map((n,i)=>[n,i]).sort((a,b)=>(b[0].pin||0)-(a[0].pin||0));
