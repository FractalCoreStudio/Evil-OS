/* 10-theme: Farbschemata. Ein Theme = Farbton (h), Sättigung (s), LED-Farbton (h2), optional ls (LED-Sättigung).
   Alle CSS-Variablen werden daraus berechnet, getrennt für Dunkel und Hell. */
const THEMES=[
 {n:"Grün",h:140,s:100,h2:95},{n:"Blau",h:222,s:100,h2:200},{n:"Pink",h:330,s:100,h2:320},{n:"Amber",h:38,s:100,h2:42},
 {n:"Violett",h:272,s:90,h2:285},{n:"Gameboy",h:72,s:55,h2:80},{n:"Cyber",h:190,s:100,h2:305},{n:"Sakura",h:345,s:70,h2:350},
 {n:"Lava",h:8,s:100,h2:25},{n:"Mono",h:0,s:0,h2:0,ls:0},
 {n:"Glas-Pink",h:190,s:80,h2:330,hs:330,ta:40,hh:330,hb:200,hj:330},{n:"Toxic",h:95,s:100,h2:300,hs:270,ta:60,hh:300,hb:95,hj:95},{n:"Solar Dämmerung",h:28,s:85,h2:350,hs:20,ta:70,hh:12,hb:30,hj:35,ro:30},{n:"Solar Mittag",h:195,s:70,h2:50,hs:200,ta:55,hh:190,hb:200,hj:205,ro:10}];
const allThemes=()=>THEMES.concat(S.cth);
const curTheme=()=>S.tprev||allThemes()[S.th]||THEMES[0];
function hsl2rgb(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return[Math.round(255*f(0)),Math.round(255*f(8)),Math.round(255*f(4))]}
const HS=(h,s,l,a)=>`hsl(${h} ${Math.round(s)}% ${l}%${a===undefined?"":" / "+a})`;
function themeVars0(t,L){const h=t.h,f=t.s/100,h2=t.h2,ls=t.ls===undefined?100:t.ls,v={};
 v["--led"]=hsl2rgb(h2,ls,L?42:64).join(",");
 if(L)Object.assign(v,{"--lcd-0":HS(h,28*f,80),"--lcd-1":HS(h,24*f,38),"--lcd-2":HS(h,32*f,16),"--lcd-3":HS(h,40*f,8),"--isl":HS(h,40*f,10),"--islc":HS(h,50*f,88),"--logo":HS(h,18*f,28),"--base":HS(h,15*f,60),"--pl1":HS(h,40*f,95,.55),"--pl2":HS(h,25*f,78,.5),"--pl3":HS(h,20*f,50,.58),"--rim":"rgba(255,255,255,.6)","--k1":HS(h,35*f,97),"--k2":HS(h,28*f,84),"--k3":HS(h,26*f,56),"--k4":HS(h,28*f,80),"--ksh":HS(h,40*f,26),"--gl1":HS(h,45*f,85,.88),"--gl2":HS(h,48*f,68,.9),"--gl3":HS(h,52*f,48,.92),"--gc":HS(h,60*f,15)});
 else Object.assign(v,{"--lcd-0":HS(h,50*f,10),"--lcd-1":HS(h,45*f,32),"--lcd-2":HS(h,52*f,64),"--lcd-3":HS(h,80*f,90),"--isl":HS(h,60*f,4),"--islc":HS(h,80*f,90),"--logo":HS(h,18*f,70),"--base":HS(h,40*f,6),"--pl1":HS(h,30*f,38,.5),"--pl2":HS(h,35*f,16,.58),"--pl3":HS(h,40*f,6,.7),"--rim":"rgba(255,255,255,.22)","--k1":HS(h,35*f,88),"--k2":HS(h,25*f,64),"--k3":HS(h,25*f,38),"--k4":HS(h,25*f,60),"--ksh":HS(h,40*f,14),"--gl1":HS(h,45*f,60,.8),"--gl2":HS(h,50*f,40,.85),"--gl3":HS(h,55*f,24,.9),"--gc":HS(h,70*f,95)});
 v["--a1"]=HS(h2,ls?90:0,95);v["--a2"]=HS(h2,ls?75:0,L?60:68);v["--a3"]=HS(h2,ls?70:0,L?40:42);return v}
/* Kanäle: Display=h, Licht=h2, optional Gehäuse=hs, Transparenz=ta, Hörner=hh, Tasten=hb, Joystick=hj (fehlt ein Kanal, folgt er dem Standard) */
function themeVars(t,L){const v=themeVars0(t,L),w=o=>themeVars0(Object.assign({},t,o),L),cp=(q,ks)=>ks.forEach(k=>v[k]=q[k]);
 if(t.hs!==undefined)cp(w({h:t.hs}),["--pl1","--pl2","--pl3","--base","--rim"]);
 v["--hn1"]=v["--pl1"];v["--hn3"]=v["--pl3"];
 if(t.hh!==undefined){const q=w({h:t.hh});v["--hn1"]=q["--pl1"];v["--hn3"]=q["--pl3"]}
 if(t.hb!==undefined)cp(w({h:t.hb}),["--k1","--k2","--k3","--k4","--ksh","--gl1","--gl2","--gl3","--gc"]);
 cp(w({h2:t.hj===undefined?t.h:t.hj}),["--a1","--a2","--a3"]);v["--ro"]=String((t.ro||0)/100);if(t.hp!==undefined)cp(w({h:t.hp}),["--isl","--islc"]);
 const ta=t.ta===undefined?1:t.ta/100;if(ta<1)["--pl1","--pl2","--pl3","--hn1","--hn3"].forEach(k=>v[k]=v[k].replace(/\/ ([\d.]+)\)/,(m,a)=>"/ "+(a*ta).toFixed(2)+")"));
 return v}
function applyTheme(){const r=document.documentElement.style,v=themeVars(curTheme(),!!S.light);for(const k in v)r.setProperty(k,v[k])}
/* Theme-Editor */
function teOpen(idx){const base=idx>=0?allThemes()[idx]:{n:"Mein Theme",h:140,s:100,h2:95};S.te=Object.assign({},base,{idx:idx>=THEMES.length?idx:-1});S.tprev=S.te;applyTheme();go("themeedit")}
const TE_K=["ro","ta","h","s","h2","hs","hh","hb","hj","hp"];
function teAdj(row,d){const t=S.te,k=TE_K[row];if(k==="s")t.s=clamp(t.s+d*10,0,100);else if(k==="ro")t.ro=clamp((t.ro||0)+d*10,0,100);else if(k==="ta")t.ta=clamp((t.ta===undefined?100:t.ta)+d*10,10,100);
 else{const df=k==="hh"?(t.hs===undefined?t.h:t.hs):t.h,c=t[k]===undefined?df:t[k];t[k]=(c+d*5+360)%360}applyTheme()}
function teSet(row,f){const t=S.te,k=TE_K[row];S.sel=row;if(k==="s")t.s=Math.round(f*100);else if(k==="ro")t.ro=Math.round(f*100);else if(k==="ta")t.ta=clamp(Math.round(10+f*90),10,100);else t[k]=Math.round(f*360)%360;applyTheme()}
function teMarker(row){const t=S.te,k=TE_K[row],df={hs:t.h,hh:t.hs===undefined?t.h:t.hs,hb:t.h,hj:t.h,hp:t.h}[k],v=t[k]===undefined?(k==="ta"?100:k==="ro"?0:df):t[k];return k==="s"||k==="ro"?v:k==="ta"?(v-10)/90*100:v/360*100}
function teSync(){["hs","ta","hh","hb","hj","hp"].forEach(k=>delete S.te[k]);applyTheme()}
function teSave(){const t=Object.assign({},S.te,{n:S.te.n||"Eigenes Theme"});delete t.idx;if(S.te.idx>=THEMES.length)S.cth[S.te.idx-THEMES.length]=t;else{S.cth.push(t);S.te.idx=THEMES.length+S.cth.length-1}S.th=S.te.idx;S.tprev=null;applyTheme();save();notify({force:1,ico:"palette",t:"Theme gespeichert",x:t.n});backN()}
function teDel(){if(S.te.idx>=THEMES.length){S.cth.splice(S.te.idx-THEMES.length,1);S.th=0;S.tprev=null;applyTheme();save();backN()}}
