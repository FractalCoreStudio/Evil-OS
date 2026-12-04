/* 52-tools: Rechner, Zwischenablage, Reader (Vorlesen), KI-Anbieter, Übersetzer */
/* Rechner */
function calcEval(src){const s=src.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/,/g,".").replace(/\s+/g,"");let i=0;const pk=()=>s[i];
function num(){const m=/^\d*\.?\d+/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return parseFloat(m[0])}
function atom(){if(pk()==="("){i++;const v=expr();if(pk()!==")")throw 0;i++;return v}if(pk()==="-"){i++;return -atom()}if(pk()==="+"){i++;return atom()}return num()}
function pw(){let v=atom();while(pk()==="^"){i++;v=Math.pow(v,atom())}return v}
function term(){let v=pw();while(pk()==="*"||pk()==="/"){const o=s[i++],r=pw();v=o==="*"?v*r:v/r}return v}
function expr(){let v=term();while(pk()==="+"||pk()==="-"){const o=s[i++],r=term();v=o==="+"?v+r:v-r}return v}
const r=expr();if(i<s.length)throw 0;return r}
const CKEYS=["7","8","9","÷","(","4","5","6","×",")","1","2","3","−","C","0",".","=","+","⌫"];
function calcPress(k){const c=S.calc;if(k==="C")c.e="";else if(k==="⌫")c.e=c.e.slice(0,-1);else if(k==="=")calcEnter();else c.e+=k}
function calcEnter(){const c=S.calc;try{const r=calcEval(c.e);if(!isFinite(r))throw 0;const out=String(Math.round(r*1e9)/1e9);c.h.unshift(c.e+" = "+out);c.h=c.h.slice(0,20);c.e=out}catch(x){notify({force:1,ico:"calc",t:"Ungültige Rechnung"})}}
/* Zwischenablage */
const clipSorted=()=>S.clips.slice().sort((a,b)=>(b.pin||0)-(a.pin||0));
function clipAdd(t){t=(t||"").trim();if(!t)return;S.clips=S.clips.filter(c=>c.t!==t);S.clips.unshift({t:t.slice(0,2000),pin:0});S.clips=S.clips.slice(0,60)}
function clipPaste(){if(!navigator.clipboard||!navigator.clipboard.readText){notify({force:1,ico:"clip",t:"Zwischenablage nicht verfügbar"});return}navigator.clipboard.readText().then(t=>{clipAdd(t);render()}).catch(()=>notify({force:1,ico:"clip",t:"Zugriff verweigert",x:"Freigabe erteilen"}))}
function clipCopy(c){if(navigator.clipboard)navigator.clipboard.writeText(c.t).then(()=>notify({force:1,ico:"clip",t:"Kopiert"})).catch(()=>notify({force:1,ico:"clip",t:"Kopieren nicht erlaubt"}))}
document.addEventListener("copy",()=>{const t=String(getSelection());if(t)clipAdd(t)});
/* Reader: Vorlesen mit Systemstimmen (lokale Stimmen bevorzugt). Lokale neuronale Modelle: siehe docs/ROADMAP.md */
const RS=[.7,.85,1.05,1.3,1.6];
function rdSent(){const r=S.rd;if(r._t!==r.t){r._t=r.t;r._s=r.t.split(/(?<=[.!?…])\s+|\n+/).map(x=>x.trim()).filter(Boolean)}return r._s}
function rdVoices(){const v=window.speechSynthesis?speechSynthesis.getVoices():[],de=v.filter(x=>/^de/i.test(x.lang));return(de.length?de:v).slice().sort((a,b)=>(b.localService?1:0)-(a.localService?1:0))}
function rdSpeak(){const r=S.rd,ss=rdSent();if(!window.speechSynthesis){notify({force:1,ico:"book",t:"Sprachausgabe nicht verfügbar"});r.play=0;return}speechSynthesis.cancel();if(!r.play||!ss[r.i])return;
const u=new SpeechSynthesisUtterance(ss[r.i]),vs=rdVoices(),v=vs[r.vi%Math.max(1,vs.length)];if(v){u.voice=v;u.lang=v.lang}u.rate=RS[r.rate-1];u.volume=S.silent?0:1;
u.onend=()=>{if(S.rd.play){S.rd.i++;if(S.rd.i>=rdSent().length){S.rd.play=0;S.rd.i=0}else rdSpeak();if(S.scr==="reader")render()}};speechSynthesis.speak(u)}
function rdToggle(){S.rd.play=S.rd.play?0:1;if(S.rd.play)rdSpeak();else if(window.speechSynthesis)speechSynthesis.cancel();render()}
function rdSkip(d){const ss=rdSent();S.rd.i=clamp(S.rd.i+d,0,Math.max(0,ss.length-1));if(S.rd.play)rdSpeak();render()}
async function rdLoad(file){const t=await file.text();Object.assign(S.rd,{t:t.slice(0,300000),i:0,play:0,title:file.name});if(window.speechSynthesis)speechSynthesis.cancel();render()}
/* KI-Anbieter. Keys liegen vorerst im localStorage (Ziel: OS-Schlüsselbund, siehe Roadmap). Endpunkte sind ungetestet. */
const AIP=[{n:"Claude",m:"claude-sonnet-5-5"},{n:"ChatGPT",m:"gpt-4o-mini"},{n:"Gemini",m:"gemini-2.0-flash"},{n:"Lokal",m:"llama3.2"}];
const aiNeedsKey=p=>p===0?!(window.claude&&claude.use)&&!S.ai.keys[0]:p===3?false:!S.ai.keys[p];
async function aiAsk(p,q){const k=S.ai.keys[p],m=AIP[p].m,msgs=[];(S.ai.h[p]||[]).slice(-7,-1).forEach(x=>{msgs.push({role:"user",content:x[0]},{role:"assistant",content:x[1]})});msgs.push({role:"user",content:q});
if(p===0){if(window.claude&&claude.use){const sm=await claude.use("sample");if(sm)return(await sm("Antworte auf Deutsch, kurz: "+q,{modelTier:"quick"})).text}
if(!k)throw "Kein API-Key";const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":k,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:m,max_tokens:800,messages:msgs})}).then(r=>r.json());if(r.error)throw r.error.message;return r.content.map(c=>c.text||"").join("")}
if(p===1){if(!k)throw "Kein API-Key";const r=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+k},body:JSON.stringify({model:m,messages:msgs})}).then(r=>r.json());if(r.error)throw r.error.message;return r.choices[0].message.content}
if(p===2){if(!k)throw "Kein API-Key";const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${k}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({contents:msgs.map(x=>({role:x.role==="user"?"user":"model",parts:[{text:x.content}]}))})}).then(r=>r.json());if(r.error)throw r.error.message;return r.candidates[0].content.parts.map(x=>x.text).join("")}
const r=await fetch("http://localhost:11434/api/chat",{method:"POST",body:JSON.stringify({model:m,messages:msgs,stream:false})}).then(r=>r.json());return r.message.content}
/* Übersetzer (MyMemory, ohne Key) */
const LG=[["de","Deutsch"],["en","English"],["es","Español"],["fr","Français"],["it","Italiano"],["ja","日本語"]];
async function trDo(q){S.tr.q=q;S.tr.out="…";render();try{const j=await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${LG[S.tr.a][0]}|${LG[S.tr.b][0]}`).then(r=>r.json());S.tr.out=j.responseData.translatedText}catch(e){S.tr.out="Offline: Übersetzungsdienst nicht erreichbar"}render();save()}
/* Einstellungen */
const SETG={0:"Stil",2:"Komfort",4:"Ton",10:"Konten",16:"Tests"},SET=["Modus","Theme","Stumm","Dock","Musikquelle","Klingelton-Lautstärke","Musik-Lautstärke","Eigener Ton: Wellenform","Eigener Ton: Tempo","Eigener Ton: Tonhöhe","WhatsApp","Discord","Gmail","Notion","Apple Music","SoundCloud","Test: Popup"],ACCK=["wa","dc","ml","nt","am","sc"],AV=k=>S.acc[k]?"Verbunden":"Getrennt";
const SETV=()=>[["Dunkel","Hell","Adaptiv"][S.md],allThemes()[S.th]?allThemes()[S.th].n:"–",S.silent?"An":"Aus",S.kb?"Ein":"Aus",["Lokal","Apple Music","SoundCloud"][S.mu.src],bars5(S.rv),bars5(S.mu.vol),["Sinus","Rechteck","Sägezahn"][S.cw],["langsam","mittel","schnell"][S.cs],["tief","mittel","hoch"][S.cp],AV("wa"),AV("dc"),AV("ml"),AV("nt"),AV("am"),AV("sc"),"▸"];
function chg(d){const i=S.sel;
if(i===0){S.md=(S.md+1)%3;applyMode();look()}else if(i===1)go("themes");else if(i===2){S.silent=S.silent?0:1;setVol()}else if(i===3){S.kb=S.kb?0:1;look()}
else if(i===4){musStop();S.mu.play=0;S.mu.src=(S.mu.src+d+3)%3;S.mu.i=0;S.mu.pos=0}
else if(i===5){S.rv=clamp(S.rv+d,1,5);setVol();playTone(0,S.rv,1)}else if(i===6){S.mu.vol=clamp(S.mu.vol+d,1,5);setVol()}
else if(i===7)S.cw=(S.cw+d+3)%3;else if(i===8)S.cs=(S.cs+d+3)%3;else if(i===9)S.cp=(S.cp+d+3)%3;
else if(i<16){const k=ACCK[i-10];S.acc[k]=S.acc[k]?0:1}
else if(i===16)setTimeout(()=>notify({full:1,kind:"msg",ico:"chat",t:"Lena",x:"Hast du kurz Zeit?",ol:"Öffnen",sr:["Schließen",noop],go:()=>{S.dtab=2;S.acc.wa=1;go("chat")}}),1200);
else if(i===17)notify({force:1,kind:"msg",ico:"chat",t:"Lena",x:"Hast du kurz Zeit?",go:()=>{S.dtab=2;S.acc.wa=1;go("chat")}});else playTone(6,S.rv,1)}
