/* 50-weather: Wetter (Open-Meteo, Standort, Ansichten) */
/* Wetter */
const WCD=c=>c===0?"klar":c<4?"wolkig":c<50?"Nebel":c<70?"Regen":c<80?"Schnee":c<90?"Schauer":"Gewitter";
async function wxFetch(lat,lon,name){W.src="Lade…";render();try{const f=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto&forecast_days=7`).then(r=>r.json());
const q=await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide`).then(r=>r.json()).catch(()=>null),c=f.current,hi=f.hourly.time.findIndex(t=>t>=c.time);
Object.assign(W,{t:Math.round(c.temperature_2m),ft:Math.round(c.apparent_temperature),h:c.relative_humidity_2m,c:WCD(c.weather_code),w:Math.round(c.wind_speed_10m),hi:Math.round(f.daily.temperature_2m_max[0]),lo:Math.round(f.daily.temperature_2m_min[0]),uv:Math.round(f.daily.uv_index_max[0]),sr:f.daily.sunrise[0].slice(11),ss:f.daily.sunset[0].slice(11),hp:f.hourly.precipitation_probability.slice(hi,hi+12),ht:f.hourly.temperature_2m.slice(hi,hi+12).map(Math.round),dd:f.daily.time.map((d,i)=>[i?["So","Mo","Di","Mi","Do","Fr","Sa"][new Date(d).getDay()]:"Heute",Math.round(f.daily.temperature_2m_max[i]),Math.round(f.daily.temperature_2m_min[i])])});
W.aq=q&&q.current?{aqi:Math.round(q.current.european_aqi),p25:Math.round(q.current.pm2_5),p10:Math.round(q.current.pm10),o3:Math.round(q.current.ozone),no2:Math.round(q.current.nitrogen_dioxide)}:null;
if(name)W.place=name;else{try{const g=await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=de`).then(r=>r.json());W.place=g.city||g.locality||"Dein Standort"}catch(e){W.place="Dein Standort"}}
W.src="Live";W.ok=1}catch(e){W.src=W.ok?"Offline · letzter Wetterstand":"Wetter derzeit nicht verfügbar"}save();render()}
function wxLocate(){W.tried=1;const old=()=>{if(S.loc)wxFetch(S.loc.lat,S.loc.lon,S.loc.name);else{W.src="Standort nicht verfügbar. Suche nach deinem Ort.";render()}};
if(!navigator.geolocation){old();return}W.src="Suche Standort…";render();navigator.geolocation.getCurrentPosition(p=>{S.loc={lat:p.coords.latitude,lon:p.coords.longitude,ts:Date.now()};save();wxFetch(S.loc.lat,S.loc.lon)},old,{timeout:8000})}
async function wxSearch(n){try{const g=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(n)}&count=1&language=de`).then(r=>r.json()),r=g.results&&g.results[0];if(!r){W.src="Ort nicht gefunden";render();return}S.loc={lat:r.latitude,lon:r.longitude,name:r.name,ts:Date.now()};S.wcity=0;wxFetch(r.latitude,r.longitude,r.name)}catch(e){W.src="Offline: Suche nicht möglich";render()}}
const aqL=a=>a<20?"sehr gut":a<40?"gut":a<60?"mäßig":a<80?"schlecht":"sehr schlecht";
const hbar=(v,max,l)=>`<div style="display:inline-block;width:8.2%;text-align:center;vertical-align:bottom"><div style="height:${Math.max(3,v/max*58)}px;background:var(--lcd-2);margin:0 3px;border-radius:3px 3px 0 0"></div><div style="font-size:.7em">${l}</div></div>`;
const MORE=["Stündlich","7 Tage","UV-Index","Wind","Sonne","Ort suchen"];
function wxR(){const m=S.wmore;let h="";
const locationControls=`<div class="connection-actions"><button class="screen-button" data-weather="search">Ort suchen</button><button class="screen-button" data-weather="locate">Standort verwenden</button></div>`;
const city=S.wcity?`<input class="fld" id="fCity" aria-label="Ort" placeholder="Ort suchen, Enter" autocomplete="off">`:"";
if(!W.ok)return `<div class="connection-card"><p>${W.src==="Demo"?"Wähle einen Ort für dein Wetter-Widget.":esc(W.src)}</p>${locationControls}${city}</div>`;
if(m<0){if(S.wtab===0)h=`<div class="two" style="grid-template-columns:170px 1fr"><div><div class="big" style="font-size:4em">${W.t}°</div><div class="c">${W.c}</div></div><div>${ic("loc",16)} ${esc(W.place)}<br>Gefühlt ${W.ft}° · Luftfeuchte ${W.h}%<br>Wind ${W.w} km/h · Hoch ${W.hi}° / Tief ${W.lo}°<div class="dim">${esc(W.src)}</div></div></div>`;
else if(S.wtab===1){const sum=W.hp.slice(0,6).reduce((a,b)=>a+b,0)/6;h=`<div class="sec">Regenwahrscheinlichkeit, nächste 12 Stunden</div><div style="height:78px;white-space:nowrap">${W.hp.map((v,i)=>hbar(v,100,v+"")).join("")}</div><div class="c">Ø nächste 6 Std: ${Math.round(sum)}% · ${W.hp[0]>50?"Jetzt Regen möglich":"Aktuell trocken"}</div>`}
else if(!W.aq)h=`<p>Luftqualität derzeit nicht verfügbar.</p>`;
else h=`<div class="two" style="grid-template-columns:170px 1fr"><div><div class="big" style="font-size:3.4em">${W.aq.aqi}</div><div class="c">${aqL(W.aq.aqi)}</div></div><div>Feinstaub PM2.5: ${W.aq.p25} µg/m³<br>Feinstaub PM10: ${W.aq.p10} µg/m³<br>Ozon: ${W.aq.o3} µg/m³ · NO₂: ${W.aq.no2} µg/m³<div class="dim">Europäischer Luftqualitätsindex</div></div></div>`}
else if(m===0)h=`<div class="sec">Stündlich</div>`+W.ht.slice(0,6).map((t,i)=>`<div class="row"><span>${i?"+"+i+" Std":"Jetzt"}</span><span>${t}° · ${W.hp[i]}% Regen</span></div>`).join("");
else if(m===1)h=W.dd.map(d=>`<div class="row"><span>${d[0]}</span><span>${d[1]}° / ${d[2]}°</span></div>`).join("");
else if(m===2)h=`<div class="big">${W.uv}</div><div class="c">UV-Index heute · ${W.uv<3?"niedrig":W.uv<6?"mittel":W.uv<8?"hoch":"sehr hoch"}</div>`;
else if(m===3)h=`<div class="big">${W.w}</div><div class="c">km/h Wind · ${W.w<12?"leicht":W.w<30?"mäßig":"stark"}</div>`;
else h=`<div class="big" style="font-size:2.4em">${W.sr} ↑ ${W.ss} ↓</div><div class="c">Sonnenauf- und -untergang</div>`;
return h+locationControls+city}
