"use strict";
/* GLugo Plans – Solar permit plan set.
   Loaded before the main script. PV-2 (roof plan) is the normal drawing sheet; the other sheets are in solar-sheets.js. */
const PV_MODS=[{k:'rec460',n:'REC Alpha Pure-RX 460 (REC460AA PURE-RX)',d:{modN:'REC460AA PURE-RX',modW:460,voc:65.8,vmp:54.9,isc:8.88,imp:8.38,tc:-.24,fuse:25,modL:68,modWd:47.4,modLb:50}}];
const PV_INV=[{k:'iq8x',n:'Enphase IQ8X (IQ8X-80-M-US)',d:{invN:'Enphase IQ8X-80-M-US',invVA:380,invA:1.58,invMax:79.5,invIsc:13,perBr:10}}];
const pvDef=()=>({owner:'',apn:'',jur:'City of Modesto',util:'MID',occ:'R-3 / U',stories:'1',n:20,mod:'rec460',...PV_MODS[0].d,inv:'iq8x',...PV_INV[0].d,
 comb:'Enphase IQ Combiner 5',lowC:-5,hiC:40,run:80,run2:10,brW:'10',outW:'',vdMax:2,
 mspN:'',mspBus:'',mspMain:'',ic:'bf',newMain:175,ail:'',genSock:'',discN:'',discA:'60',
 roof:'Composition shingle',layers:'1',pitch:'',rafter:'',rspc:'',rspan:'',rackN:'',mount:'',mspc:'',lag:'',gap:'',rackPsf:.5,roofA:'',ridge:'36',kwh:'',prod:'',fireR:'',wind:'',snow:'0',notes:'',
 ptype:'Single family residence',constr:'V-B',street:'',lotW:'',lotD:'',setF:'',setL:'',front:'B',drvW:18,drvO:0,vic:null,sat:null,specs:[]});
function pvD(p){p=p||S.p;if(!p.pv)p.pv=pvDef();else{const d=pvDef();for(const k in d)if(p.pv[k]===undefined)p.pv[k]=d[k]}return p.pv}
const pvUtil=u=>({MID:{n:'Modesto Irrigation District (MID)',disc:2,gen:1},'PG&E':{n:'Pacific Gas and Electric (PG&E)',disc:1,gen:0},TID:{n:'Turlock Irrigation District (TID)',disc:1,gen:0},other:{n:'Serving utility',disc:1,gen:0}}[u]||{n:'Serving utility',disc:1,gen:0});
const PVA90={14:25,12:30,10:40,8:55,6:75,4:95,3:115,2:130,1:145,'1/0':170,'2/0':195};
const pvAmb=c=>{const t=[[30,1],[35,.96],[40,.91],[45,.87],[50,.82],[55,.76],[60,.71],[65,.65],[70,.58]];const r=t.find(x=>c<=x[0]);return r?r[1]:.5};
const pvAdj=n=>n<=3?1:n<=6?.8:n<=9?.7:.5;
const tbd=(v,u='')=>String(v??'').trim()?String(v)+u:'TBD';

/* ---------- arrays on the roof plan ---------- */
function pvSkips(it){return new Set(String(it.skip||'').split(/[,;]+/).map(s=>s.trim()).filter(Boolean))}
function pvCount(it){const R=+it.rows||0,C=+it.cols||0,sk=pvSkips(it);let n=0;for(let r=1;r<=R;r++)for(let c=1;c<=C;c++)if(!sk.has(r+'-'+c))n++;return n}
function pvArrays(p){return (p||S.p).items.filter(i=>i.t==='pvarr'&&i.ex!=='1')}
function pvN(p){const a=pvArrays(p);return a.length?a.reduce((s,i)=>s+pvCount(i),0):+pvD(p).n||0}
const pvCos=s=>{const m=String(s||'').match(/([\d.]+)\s*(?:\/|:|in)\s*12/);const a=m?Math.atan(+m[1]/12):(parseFloat(s)||0)*Math.PI/180;return Math.cos(a)};
function pvArrPane(it){return `<p class="empty" style="font-size:12.5px">${pvCount(it)} panels here. ${pvN()} on the whole plan. Drag it into place on the roof.</p><div class="row">${F.num('Rows','rows',it.rows,1,1)}${F.num('Panels per row','cols',it.cols,1,1)}</div><div class="row">${F.sel('Panels','orient',it.orient||'P',[['P','Portrait'],['L','Landscape']])}${F.num('Turn (degrees)','r',it.r||0,1)}</div><div class="row">${F.text('Name','lab',it.lab||'')}${F.text('Roof pitch','pitch',it.pitch||'','e.g. 5/12')}</div><div class="row">${F.text('Faces (compass °)','az',it.az||'','e.g. 180 = south')}${F.sel('Status','ex',it.ex||'',[['','New'],['1','Existing']])}</div>${F.text('Leave out panels (row-panel)','skip',it.skip||'','e.g. 1-5, 2-5')}${F.num('Space between panels (in)','gap',it.gap??.75,.25,0)}`}

/* ---------- calculations ---------- */
function pvCalc(p){p=p||S.p;const v=pvD(p),n=pvN(p),per=Math.max(1,+v.perBr||1),ck=Math.max(1,Math.ceil(n/per)),A=+v.invA||0,U=pvUtil(v.util);
 const sizes=[];{let left=n,k=ck;while(k>0){const t=Math.ceil(left/k);sizes.push(t);left-=t;k--}}
 const mx=Math.max(0,...sizes),brI=mx*A,brReq=brI*1.25,amb=pvAmb(+v.hiC||30),ccc=2*ck,adj=pvAdj(ccc),brDer=(PVA90[v.brW]||40)*amb*adj,brCap=Math.min(brDer,A75[v.brW]||35);
 const out=n*A,req=out*1.25,brk=STD.find(s=>s>=req)||200;
 const minW=AWG.find(g=>PVA90[g]&&A75[g]>=req&&PVA90[g]*amb>=out&&brk<=nextStd(Math.min(A75[g],PVA90[g]*amb))&&(!CAP[g]||brk<=CAP[g]))||'2/0',ow=v.outW&&AWG.indexOf(v.outW)>=AWG.indexOf(minW)?v.outW:minW,g=egc(brk);
 const cond=(num,w,gr)=>{const a=num*(AREA[w]||.02)+AREA[gr],r=RACE.emt.s.slice(1).find(x=>x[1]>=a);return {size:r?r[0]:'larger',fill:r?a/(r[1]/.4)*100:0}};
 const c1=cond(2*ck,v.brW,egc(20)),c2=cond(3,ow,g),vd=(i,l,w)=>2*12.9*i*l/CM[w]/240*100,vd1=vd(brI,+v.run||0,v.brW),vd2=vd(out,+v.run2||0,ow);
 const bus=+v.mspBus||0,main=v.ic==='derate'?+v.newMain||0:+v.mspMain||0,lim=bus*1.2,known=bus>0&&main>0,busOk=v.ic==='tap'||!known||main+req<=lim;
 const vocC=(+v.voc||0)*(1+(+v.tc||0)/100*((+v.lowC||0)-25)),dc=n*(+v.modW||0)/1000,ac=n*(+v.invVA||0)/1000;
 const area=(+v.modL||0)*(+v.modWd||0)/144,psf=area?((+v.modLb||0)+2.4)/area+(+v.rackPsf||0):0,arrA=area*n,cov=+v.roofA?arrA/+v.roofA*100:0,off=+v.kwh&&+v.prod?+v.prod/+v.kwh*100:0;
 const nAr=pvArrays(p).length;
 return {v,n,ck,sizes,mx,brI,brReq,amb,ccc,adj,brDer,brCap,out,req,brk,minW,ow,g,c1,c2,vd1,vd2,bus,main,lim,known,busOk,vocC,dc,ac,area,psf,arrA,cov,off,U,nAr,
  vOk:vocC<=(+v.invMax||0),iOk:(+v.isc||0)<=(+v.invIsc||0),brOk:brReq<=20.001&&brCap>=20&&brI<=brDer}}
function pvMissing(c){const v=c.v,m=[],need=(k,t)=>{if(!String(v[k]??'').trim())m.push(t)};
 if(!String(S.p.sheet.addr||'').trim())m.push('Property address (Sheet tab)');need('owner','Owner name');need('apn','Parcel number (APN)');need('mspN','Main panel brand / model');if(!c.known)m.push('Main panel bus rating and main breaker size');need('ail','Available fault current at the panel');if(c.U.disc)need('discN','AC disconnect model');if(c.U.gen)need('genSock','Generation meter socket model and amps');
 need('pitch','Roof pitch');need('rafter','Rafter or truss size');need('rspc','Rafter spacing');need('rspan','Rafter span');need('rackN','Racking brand / model');need('mount','Roof attachment model');need('mspc','Attachment spacing');need('lag','Lag screw size');need('gap','Gap between roof and panels');need('roofA','Total roof area');need('fireR','System fire classification');need('wind','Design wind speed');
 if(!S.p.items.some(i=>i.t==='line'||i.t==='wall'||i.t==='pvroof'))m.push('Roof on the plan');if(!S.p.items.some(i=>i.t==='pveqp'||i.pvq))m.push('Equipment on the plan');if(!+v.lotW||!+v.lotD)m.push('Lot size and setbacks');if(!v.vic||!v.sat)m.push('Maps for the cover');{const h=new Set((v.specs||[]).map(s=>s.t));const n=PV_SPEC.filter(t=>!h.has(t)&&t!=='Rapid Shutdown'&&(t!=='Generation Meter Socket'||c.U.gen)&&(t!=='AC Disconnect'||c.U.disc));if(n.length)m.push('Spec sheets: '+n.join(', '))}if(!c.nAr)m.push('Panels on the roof plan');if(c.U.gen||v.util==='MID'){need('kwh','Yearly power use');need('prod','Yearly solar production')}return m}
function pvWarn(c){const v=c.v,w=[];if(!c.n)w.push('No panels yet.');
 if(!c.vOk)w.push(`Cold panel voltage ${c.vocC.toFixed(1)}V is over the microinverter limit (${v.invMax}V).`);if(!c.iOk)w.push('Panel short circuit current is over the microinverter limit.');
 if(!c.brOk)w.push('Branch circuit does not pass at 20A. Use fewer per branch or larger wire.');
 if(!c.busOk)w.push(`Main panel does not pass the 120% rule: ${c.main} + ${c.req.toFixed(1)} is over ${c.lim.toFixed(0)}A. Use a smaller main breaker, a line side connection or a panel upgrade.`);
 if(v.ic==='bf'&&c.known&&c.busOk&&c.main+c.brk>c.lim)w.push('Passes on 125% of output current, but the breaker size is over the 120% space. Confirm with the city.');
 if(c.vd1+c.vd2>(+v.vdMax||2))w.push(`Voltage drop ${(c.vd1+c.vd2).toFixed(1)}% is over your ${v.vdMax||2}% limit.`);
 if(c.off>115&&v.util==='MID')w.push(`System makes ${c.off.toFixed(0)}% of yearly use. MID allows up to 115%.`);
 if(v.jur==='City of Modesto'){if(c.ac>10)w.push('Over 10 kW AC: not eligible for Modesto expedited review.');if(c.cov>50)w.push('Panels cover more than half the roof: not eligible for Modesto expedited review.');if(v.ic==='tap')w.push('Modesto expedited review wants a load side connection.')}
 if(c.psf>4)w.push('Over 4 psf: needs engineering.');return w}

/* ---------- Solar tab ---------- */
function pvPane(){const v=pvD(),c=pvCalc();const u=pvUtil(v.util),G=['8','6','4','3','2','1'];
 return `<p class="empty" style="font-size:13px">Fill this in. All sheets update by themselves. The drawing on the left is the site and roof plan.</p>
 <div class="acts"><button class="btn sm" data-act="pvtrace">Satellite picture to trace</button><button class="btn sm pri" data-act="pvroof">Add roof section</button><button class="btn sm pri" data-act="pvarr">Add panels</button><button class="btn sm" data-act="pvobs">Add vent, skylight, chimney</button><button class="btn sm" data-act="pveq">Add equipment</button><button class="btn sm" data-act="pvrun">Draw conduit</button><button class="btn sm" data-act="pvprev">Preview all sheets</button></div>
 <div id="pvres">${pvRes(c)}</div>
 <h5>Job</h5><div class="row">${F.text('Owner','pv.owner',v.owner)}${F.text('Parcel number (APN)','pv.apn',v.apn)}</div><div class="row">${F.text('City or county','pv.jur',v.jur)}${F.sel('Power company','pv.util',v.util,[['MID','MID (Modesto)'],['PG&E','PG&E'],['TID','TID (Turlock)'],['other','Other']])}</div>
 <div class="row">${F.num('Yearly use (kWh)','pv.kwh',v.kwh,100,0)}${F.num('Yearly solar (kWh)','pv.prod',v.prod,100,0)}</div>
 <h5>Panels</h5>${F.sel('Panel','pv.mod',v.mod,[...PV_MODS.map(m=>[m.k,m.n]),['other','Other (type from the spec sheet)']])}${F.text('Model','pv.modN',v.modN)}
 <div class="row">${F.num('Number of panels'+(c.nAr?' (from the plan)':''),'pv.n',c.nAr?c.n:v.n,1,0).replace('<input',c.nAr?'<input disabled':'<input')}${F.num('Watts each','pv.modW',v.modW,5,0)}</div>
 <div class="row">${F.num('Voc (V)','pv.voc',v.voc,.1,0)}${F.num('Isc (A)','pv.isc',v.isc,.01,0)}</div><div class="row">${F.num('Vmp (V)','pv.vmp',v.vmp,.1,0)}${F.num('Imp (A)','pv.imp',v.imp,.01,0)}</div>
 <div class="row">${F.num('Voc temp. %/°C','pv.tc',v.tc,.01)}${F.num('Weight (lb)','pv.modLb',v.modLb,1,0)}</div><div class="row">${F.num('Length (in)','pv.modL',v.modL,.1,0)}${F.num('Width (in)','pv.modWd',v.modWd,.1,0)}</div>
 <h5>Microinverters</h5>${F.sel('Microinverter','pv.inv',v.inv,[...PV_INV.map(m=>[m.k,m.n]),['other','Other (type from the spec sheet)']])}${F.text('Model','pv.invN',v.invN)}
 <div class="row">${F.num('Output (VA)','pv.invVA',v.invVA,1,0)}${F.num('Output (A)','pv.invA',v.invA,.01,0)}</div><div class="row">${F.num('Max DC volts','pv.invMax',v.invMax,.5,0)}${F.num('Max panel Isc (A)','pv.invIsc',v.invIsc,.5,0)}</div><div class="row">${F.num('Max per 20A branch','pv.perBr',v.perBr,1,1)}${F.text('Combiner','pv.comb',v.comb)}</div>
 <h5>Wiring</h5><div class="row">${F.num('Roof to combiner (ft)','pv.run',v.run,1,0)}${F.num('Combiner to main panel (ft)','pv.run2',v.run2,1,0)}</div><div class="row">${F.sel('Branch wire','pv.brW',v.brW,[['12','#12'],['10','#10'],['8','#8']])}${F.sel('Output wire','pv.outW',v.outW,[['','Auto (code min.)'],...G.map(g=>[g,'#'+g])])}</div>
 <div class="row">${F.num('Hottest design temp (°C)','pv.hiC',v.hiC,1)}${F.num('Record low temp (°C)','pv.lowC',v.lowC,1)}</div>
 <h5>Main panel</h5>${F.text('Brand / model','pv.mspN',v.mspN,'from the panel label')}<div class="row">${F.num('Bus rating (A)','pv.mspBus',v.mspBus,25,0)}${F.num('Main breaker (A)','pv.mspMain',v.mspMain,25,0)}</div>${F.sel('Connection','pv.ic',v.ic,[['bf','Backfeed breaker'],['derate','Smaller main breaker + backfeed breaker'],['tap','Line side connection']])}${v.ic==='derate'?F.num('New main breaker (A)','pv.newMain',v.newMain,25,0):''}${F.text('Available fault current','pv.ail',v.ail,'e.g. 10,000 A')}
 ${u.disc?`<div class="row">${F.text(u.disc>1?'AC disconnects (2) model':'AC disconnect model','pv.discN',v.discN)}${F.text('Disconnect amps','pv.discA',v.discA)}</div>`:''}${u.gen?F.text('Generation meter socket model and amps','pv.genSock',v.genSock):''}
 <h5>Roof and racking</h5><div class="row">${F.sel('Roof','pv.roof',v.roof,['Composition shingle','Tile','Metal','Flat'].map(x=>[x,x]))}${F.text('Pitch','pv.pitch',v.pitch,'e.g. 5/12')}</div><div class="row">${F.text('Rafter / truss size','pv.rafter',v.rafter,'e.g. 2x6')}${F.text('Rafter spacing','pv.rspc',v.rspc,'e.g. 24 in')}</div><div class="row">${F.text('Rafter span','pv.rspan',v.rspan,'e.g. 11 ft')}${F.num('Total roof area (sq ft)','pv.roofA',v.roofA,10,0)}</div>
 ${F.text('Racking brand / model','pv.rackN',v.rackN)}${F.text('Roof attachment model','pv.mount',v.mount)}<div class="row">${F.text('Attachment spacing','pv.mspc',v.mspc,'e.g. 48 in')}${F.text('Lag screw','pv.lag',v.lag,'size x length')}</div><div class="row">${F.text('Roof to panel gap','pv.gap',v.gap,'2 to 10 in')}${F.num('Racking weight (psf)','pv.rackPsf',v.rackPsf,.1,0)}</div><div class="row">${F.text('Fire classification','pv.fireR',v.fireR,'from the racking listing')}${F.text('Wind speed (mph)','pv.wind',v.wind)}</div><div class="row">${F.text('Ridge setback (in)','pv.ridge',v.ridge)}${F.text('Snow load (psf)','pv.snow',v.snow)}</div>
 ${pvLotPane()}${pvMapPane()}${pvSpecPane()}<h5>Other</h5><div class="row">${F.text('Construction type','pv.constr',v.constr)}${F.text('Stories','pv.stories',v.stories)}</div>${F.area('Extra notes for the cover sheet','pv.notes',v.notes,3)}`}
function pvRes(c){const w=pvWarn(c),m=pvMissing(c);return `<div class="res"><span>System</span><b>${c.dc.toFixed(2)} kW DC, ${c.ac.toFixed(2)} kW AC</b><span>Branches</span><b>${c.ck} (${c.sizes.join(' + ')} panels), 20A</b><span>Solar breaker</span><b>${c.brk}A (${c.out.toFixed(1)}A x 125% = ${c.req.toFixed(1)}A)</b><span>Output wire</span><b>#${c.ow} Cu, #${c.g} ground, ${c.c2.size} EMT</b><span>120% rule</span><b>${c.v.ic==='tap'?'Line side connection':!c.known?'Enter the main panel sizes':`${c.main} + ${c.req.toFixed(1)} = ${(c.main+c.req).toFixed(1)}A of ${c.lim.toFixed(0)}A`}</b><span>Voltage drop</span><b>${(c.vd1+c.vd2).toFixed(2)}%</b><span>Weight</span><b>${c.psf.toFixed(2)} psf</b>${w.map(t=>`<span class="warn">${esc(t)}</span>`).join('')}</div>${m.length?`<details${S.pvOpen?' open':''} id="pvMiss" style="margin:8px 0"><summary style="cursor:pointer;font-weight:700">Still needed: ${m.length} (prints as TBD)</summary><p class="empty" style="font-size:12.5px;margin:6px 0">${m.map(esc).join('<br>')}</p></details>`:'<p class="empty" style="font-size:12.5px">Nothing missing. Check every sheet before you submit.</p>'}`}
function pvSet(el,k){const v=pvD(),key=k.slice(3);v[key]=el.type==='number'?(el.value===''?'':parseFloat(el.value)||0):el.value;
 if(key==='mod'||key==='inv'){const r=(key==='mod'?PV_MODS:PV_INV).find(x=>x.k===v[key]);if(r)Object.assign(v,r.d)}
 render();queueSave();if(el.tagName==='SELECT'){renderPane();return}const r=document.getElementById('pvres');if(r){const d=document.getElementById('pvMiss');S.pvOpen=!!(d&&d.open);r.innerHTML=pvRes(pvCalc())}}

/* ---------- sheets ---------- */
function pvNo(i){const m=String(S.p.sheet.no||'PV-2').match(/^(.*?)(\d+)(\D*)$/);return m?m[1]+Math.max(1,(+m[2]-2+i))+m[3]:'PV-'+i}
const T_=(s,x,y,fs=9.5,b,a='start',col)=>`<text x="${f2(x)}" y="${f2(y)}" font-size="${fs}" text-anchor="${a}" fill="${col||'#000'}" stroke="none"${b?' font-weight="bold"':''}>${esc(s)}</text>`;
const R_=(x,y,w,h,f='none',s='#000',sw=.9)=>`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const L_=(d,sw=1,dash,col='#000')=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
function pvFrame(i,inner,title){return `<g font-family="${FONT}"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>${inner}<rect x="${M}" y="${M}" width="${W-2*M}" height="${H-2*M}" fill="none" stroke="#000" stroke-width="1.5"/>${titleBlock(true,{title:title||PV_T[i-1],no:pvNo(i),scale:'N/A'})}</g>`}
function pvPara(lines,x,y,w,fs=9.5,lh){lh=lh||fs*1.38;let o='';lines.forEach(t=>wrap(t,Math.floor(w/(fs*.5))).forEach((l,i)=>{o+=T_(l,x+(i?10:0),y,fs);y+=lh}));return [o,y]}
function pvTable(x,y,cols,rows,o={}){const fs=o.fs||9.5,rh=o.rh||fs*1.75,W_=cols.reduce((a,b)=>a+b,0);let s='';if(o.title){s+=T_(o.title,x,y-6,11,1)}
 rows.forEach((r,ri)=>{const cells=r.map((t,i)=>wrap(String(t),Math.max(4,Math.floor((cols[i]-10)/(fs*.51))))),h=Math.max(rh,Math.max(...cells.map(c=>c.length))*fs*1.25+fs*.6),hd=o.head&&ri===0;if(hd)s+=R_(x,y,W_,h,'#e6e8eb','none',0);let cx=x;cells.forEach((c,i)=>{c.forEach((t,j)=>s+=T_(t,cx+5,y+fs*1.2+j*fs*1.25,fs,hd||(o.b0&&i===0),'start',t==='TBD'?'#c00000':''));cx+=cols[i]});s+=L_(`M${x},${f2(y+h)}h${W_}`,.5,'','#777');y+=h});
 let cx=x;const y0=o._y0;s+=R_(x,y0??0,0,0,'none','none',0);return [s,y]}
function pvBox(x,y,cols,rows,o={}){const [s,y2]=pvTable(x,y,cols,rows,o);let v='',cx=x;cols.slice(0,-1).forEach(c=>{cx+=c;v+=L_(`M${f2(cx)},${f2(y)}V${f2(y2)}`,.5,'','#777')});return [s+v+R_(x,y,cols.reduce((a,b)=>a+b,0),y2-y),y2]}

function pvS4(){const c=pvCalc(),v=c.v,x=40,xr=520,ok=b=>b?'OK':'DOES NOT PASS';let o=T_('ELECTRICAL CALCULATIONS',x,50,15,1),s,y;
 [s,y]=pvBox(x,88,[250,190],[['Model',v.modN],['Power (STC)',v.modW+' W'],['Voc / Vmp',`${v.voc} V / ${v.vmp} V`],['Isc / Imp',`${v.isc} A / ${v.imp} A`],['Voc temperature coefficient',v.tc+' %/°C'],['Size / weight',`${v.modL} x ${v.modWd} in / ${v.modLb} lb`]],{title:'SOLAR PANEL',b0:1});o+=s;
 [s,y]=pvBox(x,y+32,[250,190],[['Model',v.invN],['Continuous output',`${v.invVA} VA, ${v.invA} A at 240 V`],['Maximum DC input',v.invMax+' V'],['Maximum panel Isc',v.invIsc+' A'],['Maximum per 20 A branch',v.perBr]],{title:'MICROINVERTER',b0:1});o+=s;
 [s,y]=pvBox(x,y+32,[330,110],[[`Voc at ${v.lowC} °C: ${v.voc} x (1 + ${(v.tc/100).toFixed(4)} x (${v.lowC} - 25))`,`${c.vocC.toFixed(1)} V`],[`Microinverter limit ${v.invMax} V`,ok(c.vOk)],[`Panel Isc ${v.isc} A, limit ${v.invIsc} A`,ok(c.iOk)]],{title:'DC CHECK (CEC 690.7)'});o+=s;
 [s,y]=pvBox(x,y+32,[330,110],[[`Panel and microinverter weight: (${v.modLb} + 2.4 lb) / ${c.area.toFixed(1)} sq ft + ${v.rackPsf} psf racking`,`${c.psf.toFixed(2)} psf`],['Array area',`${c.arrA.toFixed(0)} sq ft`],['Share of total roof area',c.cov?c.cov.toFixed(0)+' %':'TBD']],{title:'ROOF LOAD AND COVERAGE'});o+=s;
 [s,y]=pvBox(xr,88,[330,120],[[`Largest branch: ${c.mx} x ${v.invA} A`,`${c.brI.toFixed(1)} A`],['x 125 % (CEC 690.8)',`${c.brReq.toFixed(1)} A`],['Overcurrent device','20 A 2-pole'],[`#${v.brW} THWN-2 at 90 °C`,`${PVA90[v.brW]} A`],[`Ambient ${v.hiC} °C factor`,c.amb],[`${c.ccc} current-carrying conductors factor`,c.adj],['Ampacity after correction',`${c.brDer.toFixed(1)} A`],['Result',ok(c.brOk)]],{title:'BRANCH CIRCUITS (JUNCTION BOX TO COMBINER)'});o+=s;
 [s,y]=pvBox(xr,y+32,[330,120],[[`Total output: ${c.n} x ${v.invA} A`,`${c.out.toFixed(1)} A`],['x 125 % (CEC 690.8)',`${c.req.toFixed(1)} A`],['Overcurrent device (next standard size)',`${c.brk} A 2-pole`],[`#${c.ow} THWN-2: 75 °C terminals / 90 °C x ${c.amb}`,`${A75[c.ow]} A / ${(PVA90[c.ow]*c.amb).toFixed(1)} A`],['Equipment ground (CEC 250.122)',`#${c.g} Cu`],['Raceway fill',`${c.c2.size} EMT, ${c.c2.fill.toFixed(0)} %`]],{title:'SOLAR OUTPUT CIRCUIT (COMBINER TO MAIN PANEL)'});o+=s;
 [s,y]=pvBox(xr,y+32,[330,120],v.ic==='tap'?[['Line side connection (CEC 705.11). Busbar rule does not apply.','OK']]:!c.known?[['Busbar rating x 120 %','TBD'],['Main breaker + 125 % of output '+c.req.toFixed(1)+' A','TBD'],['Result','TBD']]:[[`Busbar ${c.bus} A x 120 %`,`${c.lim.toFixed(0)} A`],[`Main breaker ${c.main} A + 125 % of output ${c.req.toFixed(1)} A`,`${(c.main+c.req).toFixed(1)} A`],['Result',ok(c.busOk)]],{title:'MAIN PANEL (CEC 705.12, 120 % RULE)'});o+=s;
 [s,y]=pvBox(xr,y+32,[330,120],[[`Branch: ${c.brI.toFixed(1)} A, ${v.run} ft, #${v.brW}`,c.vd1.toFixed(2)+' %'],[`Output: ${c.out.toFixed(1)} A, ${v.run2} ft, #${c.ow}`,c.vd2.toFixed(2)+' %'],['Total, not counting the cable under the panels',(c.vd1+c.vd2).toFixed(2)+' %']],{title:'VOLTAGE DROP'});o+=s;return pvFrame(7,o)}

document.addEventListener('DOMContentLoaded',()=>document.getElementById('pane').addEventListener('change',e=>{if(['rows','cols','skip'].includes(e.target.dataset.k)&&S.tab==='sel'){const it=byId([...S.sel][0]);if(it&&it.t==='pvarr')setTimeout(renderPane,0)}}));
document.addEventListener('DOMContentLoaded',()=>document.getElementById('pane').addEventListener('click',e=>{const b=e.target.closest('[data-act^="pv"]');if(b){e.stopPropagation();pvAct(b.dataset.act,b.dataset.t)}}));
