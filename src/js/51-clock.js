/* 51-clock: Wecker, Timer, Stoppuhr */
/* Uhr */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function dgS(f,sel,val,data){return`<span class="dg ${sel?"on":""}" data-f="${f}">${sel?'<span class="ua" data-n="up">▲</span>':""}${val}${sel?'<span class="da" data-n="dn">▼</span>':""}</span>`}
function alR(){const a=S.al,t=Math.floor(a.m/10),o=a.m%10,sel=f=>a.li<0&&a.f===f;
return`<div class="big al">${dgS(0,sel(0),p2(a.h))}:${dgS(1,sel(1),t)}${dgS(2,sel(2),o)}</div><div class="c" style="line-height:2.2">${dgS(3,sel(3),"Ton: "+TONES[a.tone][0])} ${dgS(4,sel(4),"Vol "+bars5(a.vol))} ${btn("Wecker",'data-f="5"',sel(5),"plus")}</div>`+
(a.list.length?`<div class="sec">Aktive Wecker</div>`+a.list.map((x,i)=>`<div class="row ${a.li===i?"sel":""}" data-ai="${i}"><span>${p2(x.h)}:${p2(x.m)} · ${TONES[x.tone||0][0]} · ${bars5(x.vol||3)}</span><span>${x.on?"An":"Aus"}</span></div>`).join(""):"")}
function alAdj(d){const a=S.al,t=Math.floor(a.m/10),o=a.m%10;if(a.f===0)a.h=(a.h+d+24)%24;else if(a.f===1)a.m=((t+d+6)%6)*10+o;else if(a.f===2)a.m=t*10+((o+d+10)%10);else if(a.f===3){a.tone=(a.tone+d+7)%7;playTone(a.tone,a.vol,1)}else if(a.f===4){a.vol=clamp(a.vol+d,1,5);playTone(a.tone,a.vol,1)}}
function alAdd(){const a=S.al;a.list.push({h:a.h,m:a.m,on:1,tone:a.tone,vol:a.vol});a.edit=0;a.f=0;notify({force:1,ico:"alarm",t:"Wecker aktiv",x:p2(a.h)+":"+p2(a.m)})}
function tmR(){const t=S.tm;
if(t.act)return`<div class="c">${t.brk?"Pause":"Fokus"} · Runden ${t.n}</div><div class="big" style="font-size:4.2em">${mm(t.left)}</div><div class="c">${btn(t.run?"Pause":"Weiter",'data-n="ok"',0,t.run?"pause":"play")}${btn("Stopp",'data-tm="stop"',0)}</div>`;
const sel=f=>S.tm.fs===f;
return`<div class="big al">${dgS(0,sel(0),p2(t.fm))}<span style="font-size:.4em"> min Fokus</span></div><div class="c" style="line-height:2.2">${t.hb?dgS(1,sel(1),p2(t.bm))+" min Pause "+btn("✕",'data-tm="nobreak"'):btn("Pause",'data-f="1"',sel(1),"plus")} ${btn("Start",'data-f="2"',sel(2),"play")}</div>`}
function tmAdj(d){const t=S.tm;if(t.fs===0)t.fm=clamp(t.fm+d,1,180);else if(t.fs===1&&t.hb)t.bm=clamp(t.bm+d,0,60)}
function tmStart(){
  const t=S.tm;
  Object.assign(t,{act:1,run:1,brk:0,left:t.fm*60,end:Date.now()+t.fm*60000});
}
function tmToggle(){
  const t=S.tm;
  if(!t.act){tmStart();return}
  if(t.run)t.left=Math.max(1,Math.ceil((t.end-Date.now())/1000));
  else t.end=Date.now()+t.left*1000;
  t.run=!t.run;
}
function tmStop(){Object.assign(S.tm,{act:0,run:0,brk:0,left:0,end:0})}
function tmTick(){
  const t=S.tm;
  if(!t.act||!t.run)return false;
  t.left=Math.max(0,Math.ceil((t.end-Date.now())/1000));
  if(t.left)return false;
  playTone(0,S.rv,1);
  if(t.brk){
    tmStop();
    notify({kind:"timer",ico:"timer",t:"Pause vorbei",ol:"OK"});
  } else {
    t.n++;
    feed();
    if(t.hb&&t.bm>0){
      Object.assign(t,{brk:1,left:t.bm*60,end:Date.now()+t.bm*60000});
      notify({kind:"timer",ico:"timer",t:"Fokus geschafft",x:"Pause "+t.bm+" Min",ol:"OK",go:()=>openT("clock:1")});
    } else {
      tmStop();
      notify({kind:"timer",ico:"timer",t:"Fokus geschafft",x:"Gut gemacht",ol:"OK"});
    }
  }
  return true;
}
function swR(){return`<div class="big" style="font-size:4em">${fmt(swT())}</div><div class="c">${btn(S.sw.run?"Stopp":"Start",'data-n="ok"',0,S.sw.run?"pause":"play")}${btn("Runde",'data-sw="lap"')}${btn("Reset",'data-sw="reset"')}</div>`+S.sw.laps.slice(0,3).map((l,i)=>`<div class="row"><span>Runde ${S.sw.laps.length-i}</span><span>${fmt(l)}</span></div>`).join("")}
function clockOk(){const a=S.al,t=S.tm;
if(S.ct===0){if(a.li>=0){const x=a.list[a.li];if(x)x.on=!x.on}else if(a.f===5)alAdd();else a.edit=!a.edit}
else if(S.ct===1){if(t.act)tmToggle();else if(t.fs===2)tmStart();else if(t.fs===1&&!t.hb){t.hb=1;t.bm=t.bm||5;t.edit=1}else t.edit=!t.edit}
else{if(S.sw.run){S.sw.acc=swT();S.sw.run=0}else{S.sw.t0=Date.now();S.sw.run=1}}}
function clockNav(x,y){const a=S.al,t=S.tm;
if(S.ct===0){if(a.li>=0){if(y<0)a.li=a.li>0?a.li-1:-1;else if(y>0&&a.li<a.list.length-1)a.li++;return}
if(a.edit){if(y)alAdj(-y);if(x)a.f=clamp(a.f+x,0,5);return}if(x)a.f=clamp(a.f+x,0,5);else if(y>0&&a.list.length)a.li=0}
else if(S.ct===1){if(t.act)return;if(t.edit){if(y)tmAdj(-y);if(x)t.fs=clamp(t.fs+x,0,2);return}if(x)t.fs=clamp(t.fs+x,0,2)}
else{if(y<0&&S.sw.run)S.sw.laps.unshift(swT());if(y>0&&!S.sw.run){S.sw.acc=0;S.sw.laps=[]}}}
