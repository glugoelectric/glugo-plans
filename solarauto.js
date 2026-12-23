"use strict";
/* GLugo Plans – solar numbers that fill themselves in: ridge setback, yearly production, array names, wind speed, usual racking. A number he types himself is never changed. */
const SA_WIND={'City of San Jose':95,'City of Stockton':95,'City of Turlock':95,'City of Tracy':93,'City of Modesto':93}; /* published by each city for homes (2025-2026) */
const SA_MAP={'City of Modesto':1}; /* not published by the city: this is the ASCE 7 map value there */
const SA_USE=['comb','rackN','mount','mspc','lag','gap','fireR','discN','genSock'],SA_NAME={genSock:'generation meter socket',comb:'combiner',rackN:'racking',mount:'roof attachment',mspc:'attachment spacing',lag:'lag screw',gap:'gap',fireR:'fire classification',discN:'disconnect'};
const SA_STD={rackN:'IronRidge XR100',mount:'IronRidge Comp Shingle Flashing FLSH-01-B1-US',lag:'5/16 x 4 in'}; /* his usual roof attachment for shingles, and its lag screw */
const SA_SOCK='100 A, 120/240 V, 1-phase, NEMA 3R, UL 414'; /* his usual size; MID asks for 3R and UL 414 */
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
/* the longest run from the peak down to the eave, flat, on the slopes that carry panels (all slopes if there are none) */
function saRun(){const f=sc().ppf,A=pvArrays(),R=S.p.items.filter(i=>i.t==='pvroof'),L=[],one=(it,k)=>{if(!it.net)return it.sh==='flat'?0:(+it.d||24)/2;const F=it.net.f[k];if(!F||F.dn==null)return 0;const V=rnLoc(it),t=F.dn*Math.PI/180,q=F.p.map(i=>V[i][0]*Math.cos(t)+V[i][1]*Math.sin(t));return Math.max(...q)-Math.min(...q)};
 const at=(it,x,y)=>{if(it.net)return rnFace(it,{x,y});const t=-(+it.r||0)*Math.PI/180,X=(x-it.x)/f,Y=(y-it.y)/f;return Math.abs(X*Math.cos(t)-Y*Math.sin(t))<=(+it.w||30)/2&&Math.abs(X*Math.sin(t)+Y*Math.cos(t))<=(+it.d||24)/2?0:-1};
 A.forEach(a=>R.forEach(it=>{const k=at(it,+a.x,+a.y);if(k>=0)L.push(one(it,k))}));if(!L.length)R.forEach(it=>it.net?it.net.f.forEach((F,k)=>{if(F.pt>=2)L.push(one(it,k))}):L.push(one(it,0)));return Math.max(0,...L)}
const SA_OH=2; /* eave overhang, ft */
const saTruss=v=>/truss/i.test(v.rafter||'');
function saSpan(){const v=pvD(),L=saRun();if(L<4)return '';return saTruss(v)?`Truss, about ${Math.round(2*(L-SA_OH))} ft wall to wall`:`${Math.round(L-SA_OH)} ft`}
/* ---------- racking numbers ---------- */
const saIR=v=>/^IronRidge XR(10|100|1000)$/.test(v.rackN||''),saFL=v=>/FLSH-0[12]-B1-US/.test(v.mount||'');
const SA_RISE={'IronRidge XR10':1.38,'IronRidge XR100':2.05}; /* in, side bolt to the top of the rail (IronRidge cut sheets) */
const SA_BOLT=1.78; /* in, bottom of the slot in the 3 in L-foot, LFT-FLSH03-B1-US */
const saHi=()=>{const v=pvD(),r=SA_RISE[v.rackN];return r&&saFL(v)?r+SA_BOLT:0}; /* lowest setting, top of the flashing to the bottom of the panel */
const saQ=n=>{const e=Math.round(n*8),w=Math.floor(e/8),f=e%8;return (w||!f?w:'')+(f?(w?'-':'')+(f%4===0?'1/2':f%2===0?f/2+'/4':f+'/8'):'')};
const SA_FT=v=>/^(rec460|recr|qml)/.test(v.mod||'')?'2':''; /* UL 61730 fire type on the maker's data sheet */
/* California solar toolkit, structural criteria Table 1 (4 psf or less), anchors staggered from row to row */
function saTab(){const v=pvD(),t=saTilt(v.pitch),s=pvIn(v.rspc);if(t==null||!s||![16,24,32].includes(s)||t>63)return 0;const flat=t<27;if(flat)return saTruss(v)?48:s===24?72:64;return Math.min(72,{16:32,24:48,32:64}[s])}
/* wind uplift on one attachment, lb: ASCE 7-16 29.4.4 at the worst roof corner (GCp -3.6), exposed edge 1.5, equalization .8, open ground, 30 ft high, 0.6W - 0.6D */
function saPull(sp){const v=pvD(),V=+v.wind||0,c=pvCalc();if(!V||!sp||!c.area)return 0;const p=.6*.00256*.98*.85*V*V*3.6*1.5*.8-.6*Math.min(4,c.psf);return p*Math.max(+v.modL||0,+v.modWd||0)/2*sp/144}
const SA_CAP=691; /* lb: 898 allowable in Douglas fir (IronRidge letter, Oct 4 2024) cut down for the softer spruce, x (.42/.50)^1.5 */
function saSpc(){const v=pvD(),t=saTab(),s=pvIn(v.rspc);if(!t||!saIR(v)||!saFL(v)||v.rackN==='IronRidge XR10')return '';for(let n=Math.floor(Math.min(48,t)/s)*s;n>=s;n-=s)if(saPull(n)<=SA_CAP)return n+' in';return ''}
const saOk=()=>{const v=pvD(),n=pvIn(v.mspc),t=saTab();return !!(n&&t&&n<=t&&saFL(v)&&+v.wind&&saPull(n)<=SA_CAP)};
/* ---------- what only he can check at the house ---------- */
const SA_CK=[['layer','One roof covering, no second layer of shingles'],['sound','Roof is sound: no damage, sag or cut framing'],['co','Smoke and CO alarms are there and working']];
const saCk=k=>(pvD().ck||{})[k]?true:null;
function saCkSet(k,on){const v=pvD();snap();v.ck={...(v.ck||{}),[k]:on?1:0};commit()}
/* every panel corner on the same slope as the middle of its array (half a foot of slack for the laser roof) */
function saFlat(){const A=pvArrays(),R=S.p.items.filter(i=>i.t==='pvroof'&&i.net);if(!A.length||!R.length)return null;const f=sc().ppf;for(const a of A){const it=[...R].reverse().find(i=>rnFace(i,{x:+a.x,y:+a.y})>=0);if(!it)return false;const k=rnFace(it,{x:+a.x,y:+a.y}),G=pvGeoArr(a),sk=pvSkips(a),t=(+a.r||0)*Math.PI/180,e=.5*f;for(let r=0;r<G.R;r++)for(let c=0;c<G.C;c++){if(sk.has((r+1)+'-'+(c+1)))continue;const x=-G.tw/2+c*(G.w+G.g),y=-G.th/2+r*(G.h+G.g);for(const [X,Y] of [[x+e,y+e],[x+G.w-e,y+e],[x+e,y+G.h-e],[x+G.w-e,y+G.h-e]])if(rnFace(it,{x:+a.x+X*Math.cos(t)-Y*Math.sin(t),y:+a.y+X*Math.sin(t)+Y*Math.cos(t)})!==k)return false}}return true}
/* spacing too far for the state table or the wind: the most it can be */
const saBad=()=>{const v=pvD(),n=pvIn(v.mspc),t=saTab();if(!n||!t||(n<=t&&!(saFL(v)&&saPull(n)>SA_CAP)))return '';return saSpc()||t+' in'};
/* he picked a spacing or gap himself and the calculation says something else */
const saDiff=()=>{const v=pvD(),L=[],s=saSpc(),g=saHi()?`${saQ(Math.round(saHi()*2)/2)} in`:'';if(s&&v.mspc&&pvIn(v.mspc)>pvIn(s))L.push(['mspc',s,'spacing']);if(g&&v.gap&&v.gap!==g)L.push(['gap',g,'gap']);return L};
/* the same spec sheet goes in again when the part is the same */
const saPart=t=>{const v=pvD();return ({'Solar Panel':v.modN,Microinverter:v.invN,'Rapid Shutdown':v.invN,Racking:v.rackN,'Roof Attachment':v.mount,'AC Combiner':v.comb,'AC Disconnect':v.discN,'Generation Meter Socket':v.genSock})[t]||''};
function saSpec(){const v=pvD(),no=v.spNo||{},L=pvLib(),h=new Set((v.specs||[]).map(s=>s.t)),add=[];PV_SPEC.forEach(t=>{const m=saPart(t);if(h.has(t)||!m||no[t]===m||(t==='Generation Meter Socket'&&!pvUtil(v.util).gen)||(t==='AC Disconnect'&&!pvUtil(v.util).disc))return;const r=L.find(x=>x.t===t&&x.m===m);if(r)add.push(JSON.parse(JSON.stringify(r)))});if(!add.length)return false;v.specs=[...(v.specs||[]),...add].sort(pvSpS);return true}
/* rails run across the rafters: an array laid the other way is turned, and every panel stays where it was */
function saTurn(){let n=0;pvArrays().forEach(a=>{const it=S.p.items.filter(i=>i.t==='pvroof'&&i.net).reverse().find(i=>rnFace(i,{x:+a.x,y:+a.y})>=0);if(!it)return;const F=it.net.f[rnFace(it,{x:+a.x,y:+a.y})];if(!F||F.dn==null||F.pt<1)return;const d=(((F.dn+(+it.r||0)-90-(+a.r||0))%180)+180)%180;if(d<60||d>120)return;const R=+a.rows||1,C=+a.cols||1;a.skip=[...pvSkips(a)].map(s=>s.split('-')).map(([r,c])=>`${C+1-c}-${r}`).join(', ');a.rows=C;a.cols=R;a.orient=a.orient==='L'?'P':'L';let k=(+a.r||0)+90;if(k>180)k-=360;a.r=Math.round(k*10)/10;n++});return n}
function saTag(t){const v=pvD(),s=(v.specs||[]).find(x=>x.t===t),m=saPart(t);if(!s||!m)return;s.m=m;const L=pvLib(),r=L.find(x=>x.t===t&&x.n===s.n);if(r){r.m=m;LS.set('glp.specs',L)}if(v.spNo)delete v.spNo[t];queueSave()}
/* everything, each time the plan changes */
function saSync(){if(!pvIs())return false;const v=pvD();let ch=false;if(saTurn()){ch=true;toast('Rails turned to run across the rafters. The panels stay in the same place.')}const c=pvCalc();
 if(c.nAr&&c.cov){const w=c.cov<=33?'18':'36',old=String(v.ridge);if(v.ridgeM!==1&&(old===String(v.ridgeA||'36'))&&old!==w){S.p.items.forEach(i=>{if(i.t==='pvroof'&&+i.rsb===+old)i.rsb=+w});v.ridge=w;ch=true}if(v.ridgeM!==1&&String(v.ridge)===w)v.ridgeA=w}
 {const A=pvArrays(),seen=new Set(),num=s=>{const m=String(s||'').trim().match(/^array\s*(\d+)$/i);return m?+m[1]:null},used=new Set(A.map(a=>num(a.lab)).filter(n=>n!=null));A.forEach(a=>{const n=num(a.lab);if(n==null)return;if(seen.has(n)){let k=1;while(used.has(k))k++;a.lab='Array '+k;used.add(k);seen.add(k);ch=true}else seen.add(n)})}
 {const p=saProd();if(p&&(String(v.prod??'').trim()===''||+v.prod===+v.prodA)&&+v.prod!==p){v.prod=v.prodA=p;ch=true}}
 {const w=SA_WIND[v.jur],now=String(v.wind??'').trim();if((now===''||now===String(v.windA||''))&&now!==String(w||'')&&(w||v.windA)){v.wind=w?String(w):'';v.windA=v.wind;ch=true}}
 const put=(k,x)=>{const n=String(v[k]??'').trim(),a=String(v[k+'A']??'');if((x||a)&&(n===''||(a&&n===a))&&n!==x){v[k]=v[k+'A']=x;ch=true}};
 if(pvUtil(v.util).disc){const a=String(v.discA||60);put('discN',{30:'Eaton DG221URB',60:'Eaton DG222URB',100:'Eaton DG223URB'}[a]||'')}
 put('genSock',!pvUtil(v.util).gen?'':c.req>100?SA_SOCK.replace('100 A','200 A'):SA_SOCK);
 /* lugs in a 200 A socket start at #6 */
 put('outW',pvUtil(v.util).gen&&/^200 A/.test(v.genSock||'')&&AWG.indexOf(c.minW)<AWG.indexOf('6')?'6':'');
 put('ail',v.util==='PG&E'&&+v.mspBus&&+v.mspBus<=225?'10,000 A':'');
 if(saSpec())ch=true;
 if(S.p.items.some(i=>i.t==='pvroof')){put('rspc','24 in');if(String(v.rspc)==='24 in')put('rafter','2x4 truss');put('rspan',saSpan());put('rackN',SA_STD.rackN);if(v.roof==='Composition shingle'){put('mount',SA_STD.mount);if(v.mount===SA_STD.mount)put('lag',SA_STD.lag)}put('mspc',saSpc());put('gap',saHi()?`${saQ(Math.round(saHi()*2)/2)} in`:'');put('fireR',saIR(v)&&SA_FT(v)?`Class A, Type ${SA_FT(v)}`:'')}
 S.p.items.forEach(i=>{if(i.t==='note'&&/CRC R324\.6/.test(i.body||'')){i.body=i.body.replace(/CRC R324\.6/g,'CRC R329.6');ch=true}});
 return ch}
/* his last solar job with racking on it */
function saLast(){const P=LS.get('glp.index',[]).filter(x=>x.kind==='pv'&&(!S.p||x.id!==S.p.id)).sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,25).map(x=>LS.get('glp.p.'+x.id,null)).filter(p=>p&&p.pv&&String(p.pv.rackN||'').trim()),o={};if(P[0])SA_USE.forEach(k=>{const t=String(P[0].pv[k]??'').trim();if(t&&k!=='comb'&&t!==P[0].pv[k+'A'])o[k]=t});o._n=P[0]?P[0].name:'';return o}
const saBlank=()=>{const v=pvD(),l=saLast();return SA_USE.filter(k=>l[k]&&!String(v[k]??'').trim())};
function saUse(){const v=pvD(),l=saLast(),K=saBlank();if(!K.length)return;snap();K.forEach(k=>v[k]=l[k]);commit();renderPane();toast(`Filled in from ${l._n}: ${K.map(k=>SA_NAME[k]).join(', ')}. Check each one.`)}
function saFirst(){const v=pvD();if(v.saU||(String(v.rackN||'').trim()&&v.rackN!==v.rackNA)||!S.p.items.some(i=>i.t==='pvroof'))return;const l=saLast();if(!l.rackN)return;v.saU=1;SA_USE.forEach(k=>{const n=String(v[k]??'').trim();if(l[k]&&(!n||n===v[k+'A']))v[k]=l[k]});toast(`Racking filled in from ${l._n}. Check it for this job.`);return true}
/* the attic is a guess until he says it is right */
const saGuess=()=>{const v=pvD();return !v.frameOk&&!!v.rafterA&&v.rafter===v.rafterA};
const saSmall=()=>{const v=pvD();return !saTruss(v)&&/^2x4/.test(v.rafter||'')&&saRun()-SA_OH>9};
function saNote(){const v=pvD(),c=pvCalc(),L=[],au=t=>`<span>${t}</span>`;
 if(c.nAr&&c.cov)L.push(au('Ridge setback'),`<b>${esc(v.ridge)} in on each side. Panels cover ${c.cov.toFixed(1)}% of the roof (${c.cov<=33?'33% or less: 18 in':'over 33%: 36 in'})</b>`);
 if(v.outW&&v.outW===v.outWA)L.push(au('Why #6 wire'),`<b>The load only needs #${c.minW}, but lugs in a 200 A meter socket usually start at #6</b>`);
 if(+v.prodA&&+v.prod===+v.prodA){const per=v.prodA/Math.max(1,c.n);L.push(au('Yearly solar'),`<b>About ${(+v.prodA).toLocaleString('en-US')} kWh, before shade${+v.kwh?`. ${c.off.toFixed(0)}% of yearly use. 100% takes about ${Math.ceil(+v.kwh/per)} panels`:'. Enter the yearly use to compare'}</b>`)}
 else if(!c.nAr)L.push(au('Yearly solar'),'<b>Add the panels first</b>');
 if(saRun()>4)L.push(au('Peak to eave'),`<b>${saRun().toFixed(1)} ft flat, from the roof drawing (${SA_OH} ft overhang taken off for the span)</b>`);
 if(saHi()){const h=saHi();L.push(au('Panel height'),`<b>Bottom of the panels is about ${saQ(h)} in over the roof at the lowest setting, up to about 1 in more on the L-foot slot (2 in is the least allowed)</b>`)}
 {const n=pvIn(v.mspc),t=saTab();if(n&&t&&saFL(v)){const u=saPull(n);L.push(au('Attachments'),`<b${n>t||u>SA_CAP?' class="warn"':''}>Every ${n} in, staggered. State table allows ${t} in.${u?` Worst wind pull is ${Math.round(u)} lb each, good for ${SA_CAP} lb`:' Add the wind speed to check the pull'}</b>`)}}
 return L.join('')}
document.addEventListener('DOMContentLoaded',()=>{const c0=commit;window.commit=()=>{saSync();c0();if(pvIs())saSun()};
 const r0=pvRes;window.pvRes=c=>r0(c).replace(/<\/b>(?=<span class="warn">|<\/div>)/,m=>m+saNote());
 const m0=pvMissing;window.pvMissing=c=>{const m=m0(c);{const n=SA_CK.filter(([k])=>!saCk(k)).length;if(n)m.push(`${n} site check${n>1?'s':''} (Solar tab, Check on site)`)}return m};
 const k0=pkPick;window.pkPick=(k,v)=>{k0(k,v);if(pvIs()&&/^pv\./.test(k)&&!S.pkOpen){saSync();commit();renderPane()}};
 const s0=pvSet;window.pvSet=(el,k)=>{if(k==='pv.ridge')pvD().ridgeM=1;s0(el,k);if(['pv.modW','pv.mod','pv.pitch','pv.jur','pv.roofA','pv.prod','pv.wind','pv.rafter','pv.rspc'].includes(k)&&el.tagName==='SELECT'&&saSync()){render();renderPane()}};
 const p0=pvPane;window.pvPane=()=>{const v=pvD(),K=saBlank(),df=saDiff(),wind=String(v.wind??'').trim(),fr=saSmall()?`<p class="warn" style="font-size:12.5px">A plain 2x4 rafter cannot span ${Math.round(saRun()-SA_OH)} ft. This is most likely a truss.</p><div class="acts"><button type="button" class="btn sm pri" id="saTr">Make it a 2x4 truss</button></div>`:saGuess()?`<p class="empty" style="font-size:12.5px">${esc(v.rafter)} at ${esc(v.rspc)} is the usual framing for these houses. Fine for the quote. Check it from the garage or on install day, then tap Confirm.</p><div class="acts"><button type="button" class="btn sm pri" id="saFr">Confirm the framing</button></div>`:'';return p0().replace('<h5 id="pvh-spec">',m=>`<h5 id="pvh-ck">Check on site</h5>${SA_CK.map(([k,t])=>`<label class="sack"><input type="checkbox" data-sack="${k}"${saCk(k)?' checked':''}><span>${t}</span></label>`).join('')}`+m).replace('<h5 id="pvh-roof">Roof and racking</h5>',m=>m+fr+(df.length?`<p class="warn" style="font-size:12.5px">${df.map(([k,x,n])=>`Your ${n} is ${esc(v[k])}. The calculation gives ${x}.`).join(' ')}</p><div class="acts"><button type="button" class="btn sm pri" id="saCalc">Use ${df.map(d=>d[1]+' '+d[2]).join(' and ')}</button></div>`:'')).replace('<h5 id="pvh-roof">Roof and racking</h5>',m=>m+(K.length?`<div class="acts"><button type="button" class="btn sm pri" id="saUse">Fill in from my last solar job</button></div>`:'')).replace(/(<label[^>]*>(?:(?!<\/label>).)*data-k="pv\.wind"[\s\S]*?<\/div>)/,m=>m+(wind?(v.windA===wind?`<p class="empty" style="font-size:12px">${SA_MAP[v.jur]?'Wind speed is from the ASCE 7 map for this city. The city can ask for a higher one.':`Wind speed is the one ${esc(v.jur)} publishes for homes.`}</p>`:''):`<p class="empty" style="font-size:12px">Wind speed: ask the city, or look up the address free at <a href="https://ascehazardtool.org" target="_blank" rel="noopener">ascehazardtool.org</a> (Risk Category II).</p>`))};
 document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#saUse,#saTr,#saFr,#saCalc');if(!t||!pvIs())return;if(t.id==='saUse')return saUse();snap();const v=pvD();if(t.id==='saCalc')saDiff().forEach(([k,x])=>v[k]=v[k+'A']=x);else if(t.id==='saTr'){v.rafter='2x4 truss';if(!/truss/i.test(v.rspan||''))v.rspan=v.rspanA=''}else v.frameOk=1;commit();renderPane()});
 const d0=pvSpecDel;window.pvSpecDel=t=>{const v=pvM(),n=(v.specs||[]).length;d0(t);if(pvIs()&&(v.specs||[]).length<n){v.spNo={...(v.spNo||{}),[t]:saPart(t)};queueSave()}};
 const f0=pvSpecFile;window.pvSpecFile=async(t,file)=>{await f0(t,file);if(pvIs())saTag(t)};
 const a0=pvAct;window.pvAct=(a,t)=>{a0(a,t);if(a==='pvspr'&&pvIs())saTag(t)};
 document.addEventListener('change',e=>{const c=e.target;if(c.dataset&&c.dataset.sack&&pvIs()){saCkSet(c.dataset.sack,c.checked);renderPane()}});
 {const st=document.createElement('style');st.textContent='.sack{display:flex;gap:10px;align-items:center;min-height:38px;padding:4px 0;border-bottom:1px solid var(--line);font-size:13px;cursor:pointer}.sack input{width:20px;height:20px;flex:none;accent-color:#0b8f47}#pvBody .ckhit{cursor:pointer}#pvBody .ckhit[data-on="0"]{fill:rgba(242,183,5,.22)}#pvBody .ckhit:hover{fill:rgba(242,183,5,.34)}';document.head.appendChild(st)}
 document.getElementById('pvBody').addEventListener('click',async e=>{const c=e.target.closest&&e.target.closest('[data-ck]');if(!c||!pvIs())return;const k=c.dataset.ck,L=[...document.querySelectorAll('#pvBody>svg')],sv=c.closest('#pvBody>svg'),i=L.indexOf(sv);if(k==='fixsp'){const v=pvD(),x=saBad();if(!x||!confirm(`Change the attachment spacing from ${v.mspc} to ${x}?`))return;snap();v.mspc=v.mspcA=x;commit();if(S.tab==='ev')renderPane();return openPreview(S.pvLc)}saCkSet(k,c.dataset.on!=='1');const G=asCopy(S.copy,setPages)||[];if(!G[i])return;const d=document.createElement('div');d.innerHTML=G[i];const n=d.querySelector('svg');n.style.cssText=sv.style.cssText;sv.replaceWith(n);if(S.tab==='ev')renderPane()});
 const seen={};setInterval(()=>{if(!S.p||!pvIs()||seen[S.p.id])return;seen[S.p.id]=1;const f1=saFirst();if(saSync()||f1){commit();if(S.tab==='ev')renderPane()}saSun()},1200)});
