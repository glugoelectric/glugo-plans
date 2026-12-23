"use strict";
/* GLugo Plans – solar numbers that fill themselves in: ridge setback, yearly production, array names, wind speed, usual racking. A number he types himself is never changed. */
const SA_WIND={'City of San Jose':95,'City of Stockton':95,'City of Turlock':95,'City of Tracy':93}; /* published by each city for homes (2025-2026) */
const SA_USE=['comb','rackN','mount','mspc','lag','gap','fireR','discN'],SA_NAME={comb:'combiner',rackN:'racking',mount:'roof attachment',mspc:'attachment spacing',lag:'lag screw',gap:'gap',fireR:'fire classification',discN:'disconnect'};
const saDay=[17,47,75,105,135,162,198,228,258,288,318,344],saLen=[31,28,31,30,31,30,31,31,30,31,30,31];
/* kWh a year from 1 kW of panels. sun: average kWh/m2 a day flat, by month. tilt from flat, az compass degrees. */
function saYield(lat,sun,tmp,tilt,az,tc){const R=Math.PI/180,L=lat*R,B=tilt*R,G=(az-180)*R;let tot=0;for(let m=0;m<12;m++){const n=saDay[m],d=23.45*R*Math.sin(R*360*(284+n)/365),ws=Math.acos(Math.max(-1,Math.min(1,-Math.tan(L)*Math.tan(d)))),H0=24/Math.PI*1.367*(1+.033*Math.cos(R*360*n/365))*(Math.cos(L)*Math.cos(d)*Math.sin(ws)+ws*Math.sin(L)*Math.sin(d)),K=Math.max(.2,Math.min(.8,sun[m]/H0)),Kd=ws<81.4*R?1.391-3.56*K+4.189*K*K-2.137*K**3:1.311-3.022*K+3.427*K*K-1.821*K**3,a=.409+.5016*Math.sin(ws-60*R),b=.6609-.4767*Math.sin(ws-60*R);
  let day=0;for(let h=-11.75;h<12;h+=.5){const w=h*15*R;if(Math.abs(w)>=ws)continue;const cz=Math.cos(L)*Math.cos(d)*Math.cos(w)+Math.sin(L)*Math.sin(d);if(cz<.03)continue;const rd=Math.PI/24*(Math.cos(w)-Math.cos(ws))/(Math.sin(ws)-ws*Math.cos(ws)),rt=rd*(a+b*Math.cos(w)),g=sun[m]*rt,df=Math.min(g,sun[m]*Kd*rd),bm=Math.max(0,g-df),
    ci=Math.sin(d)*Math.sin(L)*Math.cos(B)-Math.sin(d)*Math.cos(L)*Math.sin(B)*Math.cos(G)+Math.cos(d)*Math.cos(L)*Math.cos(B)*Math.cos(w)+Math.cos(d)*Math.sin(L)*Math.sin(B)*Math.cos(G)*Math.cos(w)+Math.cos(d)*Math.sin(B)*Math.sin(G)*Math.sin(w),
    I=bm*Math.max(0,ci)/Math.max(cz,.087)+df*(1+Math.cos(B))/2+g*.2*(1-Math.cos(B))/2,ce=tmp[m]+4+I*30;day+=I*.5*(1+(tc||-.3)/100*(ce-25))}tot+=day*saLen[m]}
 return tot*.86*.965*.95}
const saNum=v=>{const n=parseFloat(String(v??''));return isFinite(n)?n:null},saTilt=p=>{const m=String(p||'').match(/([\d.]+)\s*(?:\/|:|in)\s*12/);return m?Math.atan(+m[1]/12)*180/Math.PI:saNum(p)};
function saProd(){const v=pvD(),s=v.sun,A=pvArrays();if(!s||!A.length)return null;let t=0;for(const a of A){const az=saNum(a.az),ti=saTilt(a.pitch||v.pitch);if(az==null||ti==null)return null;t+=pvCount(a)*(+v.modW||0)/1000*saYield(s.lat,s.g,s.t,ti,az,+v.tc)}return Math.round(t/10)*10}
let saBusy='';
async function saSun(){const v=pvD(),p=S.p,o=v.org||v.geo;if(!o||o.lat==null)return;const at=o.lat.toFixed(2)+','+o.lon.toFixed(2);if(v.sun&&v.sun.at===at||saBusy===p.id+at)return;saBusy=p.id+at;try{const j=await (await fetch(`https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN,T2M&community=RE&longitude=${o.lon.toFixed(2)}&latitude=${o.lat.toFixed(2)}&format=JSON`)).json(),q=j.properties.parameter,M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],g=M.map(k=>q.ALLSKY_SFC_SW_DWN[k]),t=M.map(k=>q.T2M[k]);if(g.some(n=>!(n>.3&&n<12))||t.some(n=>!(n>-60&&n<60)))throw Error('sun data');pvD(p).sun={at,lat:+o.lat,g,t};if(S.p===p){commit();if(S.tab==='ev')renderPane()}}catch(e){console.warn('sun',e);setTimeout(()=>{if(saBusy===p.id+at)saBusy=''},60000)}}
/* everything, each time the plan changes */
function saSync(){if(!pvIs())return false;const v=pvD();let ch=false;const c=pvCalc();
 if(c.nAr&&c.cov){const w=c.cov<=33?'18':'36',old=String(v.ridge);if(v.ridgeM!==1&&(old===String(v.ridgeA||'36'))&&old!==w){S.p.items.forEach(i=>{if(i.t==='pvroof'&&+i.rsb===+old)i.rsb=+w});v.ridge=w;ch=true}if(v.ridgeM!==1&&String(v.ridge)===w)v.ridgeA=w}
 {const A=pvArrays(),seen=new Set(),num=s=>{const m=String(s||'').trim().match(/^array\s*(\d+)$/i);return m?+m[1]:null},used=new Set(A.map(a=>num(a.lab)).filter(n=>n!=null));A.forEach(a=>{const n=num(a.lab);if(n==null)return;if(seen.has(n)){let k=1;while(used.has(k))k++;a.lab='Array '+k;used.add(k);seen.add(k);ch=true}else seen.add(n)})}
 {const p=saProd();if(p&&(String(v.prod??'').trim()===''||+v.prod===+v.prodA)&&+v.prod!==p){v.prod=v.prodA=p;ch=true}}
 {const w=SA_WIND[v.jur],now=String(v.wind??'').trim();if((now===''||now===String(v.windA||''))&&now!==String(w||'')&&(w||v.windA)){v.wind=w?String(w):'';v.windA=v.wind;ch=true}}
 S.p.items.forEach(i=>{if(i.t==='note'&&/CRC R324\.6/.test(i.body||'')){i.body=i.body.replace(/CRC R324\.6/g,'CRC R329.6');ch=true}});
 return ch}
/* his last solar job with racking on it */
function saLast(){const P=LS.get('glp.index',[]).filter(x=>x.kind==='pv'&&(!S.p||x.id!==S.p.id)).sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,25).map(x=>LS.get('glp.p.'+x.id,null)).filter(p=>p&&p.pv&&String(p.pv.rackN||'').trim()),o={};if(P[0])SA_USE.forEach(k=>{const t=String(P[0].pv[k]??'').trim();if(t&&k!=='comb')o[k]=t});o._n=P[0]?P[0].name:'';return o}
const saBlank=()=>{const v=pvD(),l=saLast();return SA_USE.filter(k=>l[k]&&!String(v[k]??'').trim())};
function saUse(){const v=pvD(),l=saLast(),K=saBlank();if(!K.length)return;snap();K.forEach(k=>v[k]=l[k]);commit();renderPane();toast(`Filled in from ${l._n}: ${K.map(k=>SA_NAME[k]).join(', ')}. Check each one.`)}
function saNote(){const v=pvD(),c=pvCalc(),L=[],au=t=>`<span>${t}</span>`;
 if(c.nAr&&c.cov)L.push(au('Ridge setback'),`<b>${esc(v.ridge)} in on each side. Panels cover ${c.cov.toFixed(1)}% of the roof (${c.cov<=33?'33% or less: 18 in':'over 33%: 36 in'})</b>`);
 if(+v.prodA&&+v.prod===+v.prodA){const per=v.prodA/Math.max(1,c.n);L.push(au('Yearly solar'),`<b>About ${(+v.prodA).toLocaleString('en-US')} kWh, before shade${+v.kwh?`. ${c.off.toFixed(0)}% of yearly use. 100% takes about ${Math.ceil(+v.kwh/per)} panels`:'. Enter the yearly use to compare'}</b>`)}
 else if(!c.nAr)L.push(au('Yearly solar'),'<b>Add the panels first</b>');
 return L.join('')}
document.addEventListener('DOMContentLoaded',()=>{const c0=commit;window.commit=()=>{saSync();c0();if(pvIs())saSun()};
 const r0=pvRes;window.pvRes=c=>r0(c).replace(/<\/b>(?=<span class="warn">|<\/div>)/,m=>m+saNote());
 const s0=pvSet;window.pvSet=(el,k)=>{if(k==='pv.ridge')pvD().ridgeM=1;s0(el,k);if(['pv.modW','pv.mod','pv.pitch','pv.jur','pv.roofA','pv.prod','pv.wind'].includes(k)&&el.tagName==='SELECT'&&saSync()){render();renderPane()}};
 const p0=pvPane;window.pvPane=()=>{const v=pvD(),K=saBlank(),wind=String(v.wind??'').trim();return p0().replace('<h5 id="pvh-roof">Roof and racking</h5>',m=>m+(K.length?`<div class="acts"><button type="button" class="btn sm pri" id="saUse">Fill in from my last solar job</button></div>`:'')).replace(/(<label[^>]*>(?:(?!<\/label>).)*data-k="pv\.wind"[\s\S]*?<\/div>)/,m=>m+(wind?(v.windA===wind?`<p class="empty" style="font-size:12px">Wind speed is the one ${esc(v.jur)} publishes for homes.</p>`:''):`<p class="empty" style="font-size:12px">Wind speed: ask the city, or look up the address free at <a href="https://ascehazardtool.org" target="_blank" rel="noopener">ascehazardtool.org</a> (Risk Category II).</p>`))};
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#saUse')&&pvIs())saUse()});
 const seen={};setInterval(()=>{if(!S.p||!pvIs()||seen[S.p.id])return;seen[S.p.id]=1;const n=S.undo.length;if(saSync()){commit();if(S.tab==='ev')renderPane()}saSun()},1200)});
