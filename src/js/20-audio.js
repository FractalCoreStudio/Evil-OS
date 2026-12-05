/* 20-audio: Klingeltöne, Musik-Engine (Synth + lokale Dateien), ID3-Tags, Cover, Visualizer */
/* Audio */
let AC=null,MG=null,AN=null,SG=null,toneT=0,toneBus=null;
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();AN=AC.createAnalyser();AN.fftSize=256;MG=AC.createGain();SG=AC.createGain();MG.connect(AN);AN.connect(AC.destination);SG.connect(AC.destination);setVol()}if(AC.state==="suspended")AC.resume();return AC}
function setVol(){if(!AC)return;const m=S.silent?0:1;MG.gain.value=VOL[S.mu.vol-1]*m;SG.gain.value=VOL[S.rv-1]*m}
function seqOf(i){if(i===6){const b=TONES[0];return{w:["sine","square","sawtooth"][S.cw],bpm:[90,130,180][S.cs],seq:b[3].map(n=>[n[0]?n[0]+[-7,0,7][S.cp]:0,n[1]])}}const t=TONES[i];return{w:t[1],bpm:t[2],seq:t[3]}}
function stopTone(){clearInterval(toneT);toneT=0;if(toneBus&&AC){const b=toneBus;b.gain.setTargetAtTime(0,AC.currentTime,.03);setTimeout(()=>{try{b.disconnect()}catch(e){}},400);toneBus=null}}
function playTone(i,vi,once){stopTone();const a=ac();if(!a)return;const t=seqOf(i),bus=a.createGain();bus.gain.value=VOL[vi-1];bus.connect(SG);toneBus=bus;const len=t.seq.reduce((s,n)=>s+n[1],0)*60/t.bpm;
const cycle=()=>{let at=a.currentTime+.05;t.seq.forEach(([m,b])=>{const d=b*60/t.bpm;if(m){const o=a.createOscillator(),e=a.createGain();o.type=t.w;o.frequency.value=440*2**((m-69)/12);e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(.3,at+.01);e.gain.exponentialRampToValueAtTime(.001,at+d*.95);o.connect(e);e.connect(bus);o.start(at);o.stop(at+d)}at+=d})};
cycle();if(!once)toneT=setInterval(cycle,len*1000);else setTimeout(stopTone,len*1000+300)}
/* Musik */
let mTick=0,mBus=null,mNext=0,mFile=null;
const mlist=()=>S.mu.src===0&&S.mu.list.length?S.mu.list:MTR;
const cur=()=>mlist()[S.mu.i%mlist().length];
function musStop(){clearInterval(mTick);mTick=0;if(mBus&&AC){const b=mBus;b.gain.setTargetAtTime(0,AC.currentTime,.03);setTimeout(()=>{try{b.disconnect()}catch(e){}},300);mBus=null}if(mFile)mFile.pause()}
function musPlay(){const a=ac();if(!a)return;musStop();const tr=cur();S.mu.play=1;
if(tr.url){if(!tr.el){tr.el=new Audio(tr.url);tr.el.crossOrigin="anonymous";try{a.createMediaElementSource(tr.el).connect(MG)}catch(e){}tr.el.onended=()=>musNext()}mFile=tr.el;tr.el.play().catch(()=>{});return}
mBus=a.createGain();mBus.gain.value=.5;mBus.connect(MG);const bd=60/tr.bpm,t0=a.currentTime-S.mu.pos;mNext=Math.floor(S.mu.pos/bd);
const tick=()=>{S.mu.pos=a.currentTime-t0;if(S.mu.pos>=tr.dur){musNext();return}while(mNext*bd+t0<a.currentTime+.4){const b=mNext,at=Math.max(a.currentTime,t0+b*bd),root=tr.root[(b>>2)%4],n=root+tr.arp[b%tr.arp.length]+12;
const o=a.createOscillator(),e=a.createGain();o.type=tr.w;o.frequency.value=440*2**((n-69)/12);e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(.22,at+.01);e.gain.exponentialRampToValueAtTime(.001,at+bd*.9);o.connect(e);e.connect(mBus);o.start(at);o.stop(at+bd);
if(b%2===0){const o2=a.createOscillator(),e2=a.createGain();o2.type="sine";o2.frequency.value=440*2**((root-12-69)/12);e2.gain.setValueAtTime(0,at);e2.gain.linearRampToValueAtTime(.4,at+.02);e2.gain.exponentialRampToValueAtTime(.001,at+bd*1.8);o2.connect(e2);e2.connect(mBus);o2.start(at);o2.stop(at+bd*2)}mNext++}};
tick();mTick=setInterval(tick,100)}
function musPause(){S.mu.play=0;if(mFile&&cur().url){mFile.pause();return}musStop()}
function musToggle(){S.mu.play?musPause():musPlay()}
function musNext(d){const was=S.mu.play;musStop();S.mu.i=(S.mu.i+(d||1)+mlist().length)%mlist().length;S.mu.pos=0;S.mu.play=0;if(was||d===undefined)musPlay()}
function musPos(){const tr=cur();return tr.el&&tr.url?tr.el.currentTime:S.mu.pos}
function musDur(){const tr=cur();return tr.el&&tr.url&&isFinite(tr.el.duration)?tr.el.duration:tr.dur||180}
function volStep(d){S.mu.vol=Math.max(1,Math.min(5,S.mu.vol+d));setVol();notify({force:1,ico:"vol",t:"Lautstärke",b:S.mu.vol,bm:5});render()}
function dec(u){const e=u[0],b=u.subarray(1);try{return new TextDecoder(e===1?"utf-16":e===3?"utf-8":"iso-8859-1").decode(b).replace(/\0/g,"")}catch(x){return""}}
async function readTags(file){const buf=await file.slice(0,2000000).arrayBuffer(),v=new DataView(buf),u=new Uint8Array(buf),o={t:file.name.replace(/\.[^.]+$/,""),a:"Lokal",img:null};
if(u[0]===73&&u[1]===68&&u[2]===51){const ver=u[3],sz=((u[6]&127)<<21)|((u[7]&127)<<14)|((u[8]&127)<<7)|(u[9]&127);let p=10;const end=Math.min(10+sz,buf.byteLength);
while(p+10<end){const id=String.fromCharCode(u[p],u[p+1],u[p+2],u[p+3]),fs=ver===4?(((u[p+4]&127)<<21)|((u[p+5]&127)<<14)|((u[p+6]&127)<<7)|(u[p+7]&127)):v.getUint32(p+4);if(!fs||!/^[A-Z0-9]{4}$/.test(id))break;const d=p+10;
if(id==="TIT2"){o.t=dec(u.subarray(d,d+fs))||o.t}else if(id==="TPE1"){o.a=dec(u.subarray(d,d+fs))||o.a}
else if(id==="APIC"){const enc=u[d];let q=d+1;while(u[q])q++;q+=2;if(enc===0||enc===3){while(u[q])q++;q++}else{while(!(u[q]===0&&u[q+1]===0))q+=2;q+=2}o.img=new Blob([u.subarray(q,d+fs)])}p=d+fs}}return o}
async function addFiles(files){for(const f of files){const tg=await readTags(f),tr={t:tg.t,a:tg.a,url:URL.createObjectURL(f),seed:S.mu.list.length+5};
if(tg.img){try{const bm=await createImageBitmap(tg.img),c=document.createElement("canvas");c.width=c.height=56;const x=c.getContext("2d");x.drawImage(bm,0,0,56,56);const d=x.getImageData(0,0,56,56).data,l=new Uint8Array(3136);for(let i=0;i<3136;i++)l[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];tr.lum=l}catch(e){}}
S.mu.list.push(tr)}S.mu.src=0;render()}
const B4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],cv=()=>{const st=getComputedStyle(document.body),g=k=>st.getPropertyValue(k).trim();return[g("--lcd-0"),g("--lcd-1"),g("--lcd-2"),g("--lcd-3")]};
function drawCover(el,tr){if(!el)return;const c=el.getContext("2d"),[c0,c1,c2]=cv();for(let y=0;y<56;y++)for(let x=0;x<56;x++){let l;if(tr.lum)l=tr.lum[y*56+x]/255;else{const s=tr.seed||1,xx=Math.min(x,55-x),a=Math.sin(xx*.35*s+y*.21)+Math.sin(y*.3+s)+Math.cos((xx+y)*.18*s);l=.5+a/6}
const th=(B4[y&3][x&3]+.5)/16;c.fillStyle=l>th+.25?c2:l>th-.1?c1:c0;c.fillRect(x,y,1,1)}}
let vzA=null;
/* Visualizer + Licht-Effekt: drei Frequenzbänder (Bass/Mitten/Höhen) steuern --bass/--mid/--high */
function viz(){if(!AN)return;if(!vzA)vzA=new Uint8Array(AN.frequencyBinCount);AN.getByteFrequencyData(vzA);
const band=(a,b)=>{let s=0;for(let i=a;i<b;i++)s+=vzA[i];return Math.min(1,s/(b-a)/255*1.6)},on=S.mu.play&&!S.silent,r=document.documentElement.style;
r.setProperty("--bass",(on?band(0,3):0).toFixed(2));r.setProperty("--mid",(on?band(3,24):0).toFixed(2));r.setProperty("--high",(on?band(24,80):0).toFixed(2));
const draw=(el,n,H)=>{if(!el)return;const c=el.getContext("2d"),[c0,c1,c2]=cv(),W2=el.width,bw=W2/n;c.fillStyle=c0;c.fillRect(0,0,W2,H);for(let i=0;i<n;i++){const v=on?vzA[Math.min(Math.floor(Math.pow(i/n,1.6)*70)+1,127)]/255:.04,h=Math.max(2,v*H);for(let y=0;y<h;y+=3){c.fillStyle=y>H*.7?c2:c1;c.fillRect(i*bw+1,H-y-2,Math.max(1,bw-2),2)}}};
draw($("vz"),20,34);$("xv")&&draw($("xv"),16,22)}

function uiClick(k){const a=ac();if(!a||S.silent||!SG)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type="square";o.frequency.setValueAtTime(k==="row"?520:k==="dock"?980:760,t);o.frequency.exponentialRampToValueAtTime(k==="row"?380:560,t+.05);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g);g.connect(SG);o.start(t);o.stop(t+.07)}

function musSeek(f){const d=musDur();if(!d)return;const tr=cur();if(tr.el&&tr.url){tr.el.currentTime=f*d}else{const was=S.mu.play;musStop();S.mu.pos=f*d;S.mu.play=0;if(was)musPlay()}}
