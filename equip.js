"use strict";
/* GLugo Plans – equipment lists. Every list ends with "Add one not on the list"; what he adds is kept in the settings and offered on every job. */
const EVV='208/240 V AC, 1-phase, 60 Hz, no neutral',EVT='-22 to 122 °F';
EV_MDL.push(
 {k:'emc',n:'Emporia Classic (48 A)',c:'Emporia Classic EV Charger',a:[48,40,32,24,16],d:{part:'EMEVSE1',volt:EVV,range:'16 to 48 A, hardwired',kw:'11.5 kW at 48 A, 240 V',plug:'J1772 or NACS',cable:'25 ft',encl:'Type 4, indoor or outdoor',dim:'12.6 x 9.1 x 3.4 in',wt:'',temp:EVT,gf:'',term:'',list:'UL 2594, E528156',net:'Wi-Fi 2.4 GHz',max:48}},
 {k:'emp',n:'Emporia Pro (48 A)',c:'Emporia Pro EV Charger',d:{part:'',volt:EVV,range:'Up to 48 A, hardwired',kw:'11.5 kW at 48 A, 240 V',plug:'J1772 or NACS',cable:'25 ft',encl:'Type 4, indoor or outdoor',dim:'11.5 x 8.1 x 3.1 in',wt:'',temp:EVT,gf:'',term:'',list:'UL 2594, E528156',net:'Wi-Fi',max:48}},
 {k:'wpp',n:'Wallbox Pulsar Plus (48 A)',c:'Wallbox Pulsar Plus',d:{part:'PUP2',volt:EVV,range:'6 to 48 A',kw:'11.5 kW at 48 A, 240 V',plug:'J1772 or NACS',cable:'25 ft',encl:'Type 4, indoor or outdoor',dim:'7.8 x 7.9 x 3.9 in',wt:'4.4 lb without cable',temp:'-22 to 104 °F',gf:'Built in (CCID20)',term:'',list:'UL 2594, UL 2231',net:'Wi-Fi, Bluetooth',max:48}},
 {k:'enp',n:'Enphase IQ EV Charger 2 (48 A)',c:'Enphase IQ EV Charger 2',d:{part:'IQ-EVSE-NA-1060',volt:EVV,range:'6 to 48 A',kw:'11.5 kW at 48 A, 240 V',plug:'J1772 or NACS',cable:'25 ft',encl:'NEMA 4',dim:'14.5 x 9.8 x 4.6 in',wt:'24.2 lb',temp:'',gf:'',term:'',list:'UL certified',net:'Wi-Fi, Bluetooth',max:48}},
 {k:'aut',n:'Autel MaxiCharger Home (50 A)',c:'Autel MaxiCharger Home 50A',d:{part:'MC50AHI',volt:EVV,range:'6 to 50 A',kw:'12 kW at 50 A, 240 V',plug:'J1772',cable:'25 ft',encl:'NEMA 4',dim:'13.2 x 7.4 x 3.4 in',wt:'13 to 15.9 lb',temp:'-40 to 131 °F',gf:'Built in (20 mA CCID)',term:'',list:'UL 2594, UL 2231',net:'Wi-Fi, Bluetooth, Ethernet',max:50}},
 {k:'riv',n:'Rivian Wall Charger (48 A)',c:'Rivian Wall Charger',a:[48,40,32,24,20,16,12],d:{part:'',volt:EVV,range:'6 to 48 A',kw:'11.5 kW at 48 A, 240 V',plug:'J1772 or NACS',cable:'24 ft',encl:'Type 3R, indoor or outdoor',dim:'16.3 x 7.3 x 5.8 in',wt:'24.25 lb with cable',temp:EVT,gf:'Built in (CCID20)',term:'14 to 6 AWG copper',list:'UL 2594, UL 2231, E520745',net:'Wi-Fi 2.4 GHz',max:48}},
 {k:'fcp',n:'Ford Charge Station Pro (80 A)',c:'Ford Charge Station Pro',d:{part:'NLNL38-10C823',volt:'240 V AC, 1-phase, 60 Hz, no neutral',range:'Up to 80 A',kw:'19.2 kW at 80 A, 240 V',plug:'J1772 compatible',cable:'25 ft',encl:'NEMA 4, indoor or outdoor',dim:'23.4 x 12.7 x 6.9 in',wt:'25 lb',temp:'',gf:'Built in',term:'',list:'',net:'Wi-Fi, Bluetooth',max:80}},
 {k:'grz',n:'Grizzl-E Classic (40 A, plug-in)',c:'Grizzl-E Classic',a:[40,32,24,16],d:{part:'GR1',volt:EVV,range:'16 to 40 A',kw:'9.6 kW at 40 A, 240 V',plug:'J1772',cable:'24 ft',encl:'NEMA 4, indoor or outdoor',dim:'',wt:'',temp:EVT,gf:'Built in',term:'',list:'UL listed',net:'',max:40}},
 {k:'r1450',n:'NEMA 14-50 receptacle',c:'NEMA 14-50 receptacle',nt:1,a:[40,32,24],d:{part:'',volt:'120/240 V AC, 1-phase, 60 Hz, with neutral',range:'40 A continuous on a 50 A circuit',kw:'9.6 kW at 40 A, 240 V',plug:'NEMA 14-50R',cable:'',encl:'',dim:'',wt:'',temp:'',gf:'GFCI per CEC 625.54',term:'',list:'',net:'',max:40}},
 {k:'r650',n:'NEMA 6-50 receptacle',c:'NEMA 6-50 receptacle',a:[40,32,24],d:{part:'',volt:'240 V AC, 1-phase, 60 Hz, no neutral',range:'40 A continuous on a 50 A circuit',kw:'9.6 kW at 40 A, 240 V',plug:'NEMA 6-50R',cable:'',encl:'',dim:'',wt:'',temp:'',gf:'GFCI per CEC 625.54',term:'',list:'',net:'',max:40}});
{const R=(w,voc,vmp,isc,imp)=>({k:'recr'+w,n:`REC Alpha Pure-R ${w} (REC${w}AA PURE-R)`,d:{modN:`REC${w}AA PURE-R`,modW:w,voc,vmp,isc,imp,tc:-.24,fuse:25,modL:68.1,modWd:44,modLb:47.4}}),
  Q=(w,voc,vmp,isc,imp)=>({k:'qml'+w,n:`Qcells Q.PEAK DUO BLK ML-G10+ ${w}`,d:{modN:`Q.PEAK DUO BLK ML-G10+ ${w}`,modW:w,voc,vmp,isc,imp,tc:-.27,fuse:20,modL:74,modWd:41.1,modLb:48.5}}),
  I=(k,m,n,invVA,invA,perBr)=>({k,n:`Enphase ${n} (${m})`,d:{invN:'Enphase '+m,invVA,invA,invMax:60,invIsc:20,perBr}});
 PV_MODS.push(R(430,59.7,50.5,8.91,8.52),R(420,59.4,50,8.88,8.4),R(410,59.2,49.4,8.84,8.3),R(400,58.9,48.8,8.8,8.2),Q(410,45.37,37.64,11.2,10.89),Q(405,45.34,37.39,11.17,10.83),Q(400,45.3,37.13,11.14,10.77));
 PV_INV.push(I('iq8hc','IQ8HC-72-M-US','IQ8HC',380,1.58,10),I('iq8ac','IQ8AC-72-M-US','IQ8AC',349,1.45,11),I('iq8mc','IQ8MC-72-M-US','IQ8MC',320,1.33,12),I('iq8a','IQ8A-72-M-US','IQ8A',349,1.45,11),I('iq8m','IQ8M-72-M-US','IQ8M',325,1.35,11),I('iq8p','IQ8PLUS-72-M-US','IQ8+',290,1.21,13))}

const EQ={
 brand:['Siemens','Square D QO','Square D Homeline','Eaton BR','Eaton CH','GE','Murray','Cutler-Hammer','ITE','Bryant','Challenger','Zinsco','Federal Pacific','Leviton'],
 loc:['outside of the garage','inside the garage','on a pedestal in the driveway','on the side of the house','on the front of the house','in the carport'],
 lmd:['Tesla Wall Connector power management with meter','Tesla Neurio energy meter','DCC-9 load control device','DCC-10 load control device','DCC-12 load control device','Wallbox Power Boost','Emporia load management','SPAN smart panel'],
 comb:['Enphase IQ Combiner 5','Enphase IQ Combiner 5C','Enphase IQ Combiner 4','Enphase IQ Combiner 4C'],
 disc:[['Eaton DG222URB','60 A'],['Square D DU222RB','60 A'],['Siemens LNF222RA','60 A'],['Eaton DG221URB','30 A'],['Square D DU221RB','30 A'],['Eaton DG223URB','100 A'],['Square D DU223RB','100 A']],
 gms:['Milbank U5929-XL, 100 A','Square D URTRS101B, 125 A','100 A, 120/240 V, 1-phase, NEMA 3R, UL 414','200 A, 120/240 V, 1-phase, NEMA 3R, UL 414'],
 rack:['IronRidge XR10','IronRidge XR100','Unirac SolarMount','SnapNrack Ultra Rail UR-40','SnapNrack Ultra Rail UR-60','EcoFasten ClickFit','K2 Systems CrossRail 44-X'],
 mount:['IronRidge Comp Shingle Flashing FLSH-01-B1-US','IronRidge FlashFoot2','IronRidge HUG','Unirac FlashLoc','EcoFasten GreenFasten GF1','S-5! ProteaBracket'],
 pitch:['Flat','2/12','3/12','4/12','5/12','6/12','7/12','8/12','9/12','10/12','12/12'],
 rafter:['2x4','2x4 truss','2x6','2x6 truss','2x8','2x10'],rspc:['12 in','16 in','24 in','32 in'],rspan:['6 ft','8 ft','10 ft','11 ft','12 ft','14 ft','16 ft'],
 mspc:['24 in','32 in','48 in','64 in','72 in'],lag:['5/16 x 3 in','5/16 x 3-1/2 in','5/16 x 4 in','5/16 x 4-1/2 in'],gap:['3 in','4 in','5 in','6 in'],fire:['Class A, Type 1','Class A, Type 2'],
 ail:['10,000 A','14,000 A','22,000 A','25,000 A','42,000 A'],
 jur:['City of San Jose','City of Sunnyvale','City of Santa Clara','City of Cupertino','City of Campbell','City of Saratoga','City of Los Gatos','City of Milpitas','City of Fremont','City of Mountain View','City of Palo Alto','City of Tracy','City of Manteca','City of Modesto','City of Stockton','City of Turlock','Santa Clara County','San Joaquin County','Stanislaus County']};
EQ.jur[6]='Town of Los Gatos';
const ADD='__add',TXT='__txt';

/* ---------- his own items, kept with the settings ---------- */
const eqMine=l=>((SET.eq||{})[l]||[]);
const eqKey=x=>typeof x==='string'?x:x.k;
function eqAdd(l,x){const v=typeof x==='string'?x.trim():x;if(!v)return;if(typeof v==='string'&&[...(EQ[l]||[]).map(o=>Array.isArray(o)?o[0]:o),...eqMine(l)].some(o=>String(o).toLowerCase()===v.toLowerCase()))return;
 const E=SET.eq=SET.eq||{};E[l]=[...eqMine(l).filter(o=>eqKey(o)!==eqKey(v)),v];E.del=(E.del||[]).filter(d=>d!==l+'|'+eqKey(v));saveSet()}
function eqDel(l,k){const E=SET.eq||{};E[l]=eqMine(l).filter(o=>eqKey(o)!==k);E.del=[...(E.del||[]).filter(d=>d!==l+'|'+k),l+'|'+k];SET.eq=E;saveSet()}
/* two devices: keep what either one added, except what was removed */
function eqMerge(a,b){if(!a)return b;if(!b)return a;const del=[...new Set([...(a.del||[]),...(b.del||[])])],o={del};new Set([...Object.keys(a),...Object.keys(b)]).forEach(l=>{if(l==='del')return;const m=new Map();[...(b[l]||[]),...(a[l]||[])].forEach(x=>{if(!m.has(eqKey(x)))m.set(eqKey(x),x)});o[l]=[...m.values()].filter(x=>!del.includes(l+'|'+eqKey(x)))});return o}

/* ---------- the pick list ---------- */
const optH=(L,v)=>L.map(([a,b])=>`<option value="${esc(a)}"${String(a)===String(v)?' selected':''}>${esc(b)}</option>`).join('');
const selH=(label,key,list,inner,extra='')=>`<label class="fld"><span>${label}</span><select data-pk="${key}" data-list="${list}">${inner}</select>${extra}</label>`;
const rmH=(l,k)=>`<button type="button" class="pkrm" data-pa="rm" data-l="${l}" data-v="${esc(k)}">Remove from my list</button>`;
function PK(label,key,val,list,ph=''){val=String(val??'');const std=(EQ[list]||[]).map(o=>Array.isArray(o)?[o[0],`${o[0]} (${o[1]})`]:[o,o]),mine=eqMine(list).map(o=>[o,o]);
 if(S.pkOpen===key||(!std.length&&!mine.length))return `<div class="fld"><span>${label}</span><div class="pkown"><input data-k="${key}" data-own="${list}" value="${esc(val)}" placeholder="${esc(ph||'Type it')}" aria-label="${esc(label)}">${S.pkOpen===key?'<button type="button" class="btn sm pri" data-pa="done">Done</button>':''}</div></div>`;
 const known=[...std,...mine].some(o=>o[0]===val);
 return selH(label,key,list,(val?'':'<option value="" selected>Choose…</option>')+(val&&!known?optH([[val,val]],val):'')+optH(std,val)+(mine.length?`<optgroup label="Added by you">${optH(mine,val)}</optgroup>`:'')+`<option value="${ADD}">+ Add one not on the list…</option>`,mine.some(o=>o[0]===val)?rmH(list,val):'')}
/* plain choices with whatever is already typed kept as a choice; "Other size" opens a number box */
function PN(label,key,val,L,unit=' A',blank='Choose…',other=true){val=val==null?'':String(val);if(S.pkOpen===key)return `<div class="fld"><span>${label}</span><div class="pkown"><input data-k="${key}" data-num="1" type="number" min="0" inputmode="decimal" value="${esc(val)}" aria-label="${esc(label)}"><button type="button" class="btn sm pri" data-pa="done">Done</button></div></div>`;
 const O=L.map(o=>Array.isArray(o)?o:[o,o+unit]);if(val&&val!=='0'&&!O.some(o=>String(o[0])===val))O.unshift([val,val+unit]);
 return selH(label,key,'#',(blank!==''?`<option value=""${!val||val==='0'?' selected':''}>${blank}</option>`:'')+optH(O,val)+(other?`<option value="${ADD}">Other size…</option>`:''))}
/* models with specs: chargers, solar panels, microinverters */
const MD={chg:()=>EV_MDL,mod:()=>PV_MODS,inv:()=>PV_INV};
const mdAll=l=>[...MD[l](),...eqMine(l)];
const evMod=k=>mdAll('chg').find(m=>m.k===k);
function PM(label,key,val,list){const mine=eqMine(list),has=mdAll(list).some(m=>m.k===val);return selH(label,key,list,optH(MD[list]().map(m=>[m.k,m.n]),val)+(mine.length?`<optgroup label="Added by you">${optH(mine.map(m=>[m.k,m.n]),val)}</optgroup>`:'')+`<option value="other"${has?'':' selected'}>${has?'+ Add one not on the list…':'Not on the list (typed below)'}</option>`,mine.some(m=>m.k===val)?rmH(list,val):'')}
const saveBtn=(l,t)=>`<div class="acts"><button type="button" class="btn sm pri" data-pa="savem" data-l="${l}">Save to my ${t}</button></div><p class="empty" style="font-size:12px">Saving puts it in the list with these specs for the next job.</p>`;

/* ---------- charger ---------- */
const EV_A=[80,64,50,48,40,32,28,24,20,16,12];
const evAmpList=(m,cur)=>{const mx=m&&m.d.max||80,L=(m&&m.a)||EV_A.filter(a=>a<=mx);return L.map(a=>[a,`${a} A, ${STD.find(s=>s>=a*1.25)} A breaker`])};
function evUse(e,k){const was=evMod(psMdl(e)),m=evMod(k);EV_F.forEach(([q])=>delete e['i_'+q]);delete e.i_max;e.mdl=m?k:'other';if(!m){e.charger='EV charger';return ''}
 e.charger=m.c;if(k[0]==='u'){EV_F.forEach(([q])=>{if(m.d[q])e['i_'+q]=m.d[q]})}
 const mx=m.d.max||0;let msg='';if(m.nt)e.neutral=true;else if(was&&was.nt)e.neutral=false;if(mx&&+e.amps>mx){e.amps=mx;msg=`Output set to ${mx} A, the most this one allows.`}
 if(+e.brk&&+e.brk<e.amps*1.25)e.brk='';return msg}
const psMdlBy=n=>{const t=String(n||'').trim().toLowerCase(),m=t&&mdAll('chg').find(x=>x.c.toLowerCase()===t);return m?m.k:''};

/* ---------- panels: size, brand and type make the words that print ---------- */
const PSZ=[100,125,150,200,225,320,400],SSZ=[60,70,100,125,150,200,225];
const isBrand=b=>[...EQ.brand,...eqMine('brand')].find(x=>x.toLowerCase()===String(b).toLowerCase());
function mainP(t){const m=String(t||'').trim().match(/^(\d{2,3})\s*A\s+(?:(.+?)\s+)?main panel$/i);if(!m)return null;const b=m[2]?isBrand(m[2]):'';return b==null?null:{A:m[1],b}}
const mainT=o=>`${o.A}A ${o.b?o.b+' ':''}main panel`;
function subP(t,A){t=String(t||'').trim();if(!t)return {A:'',b:'',k:'',n:''};const m=t.match(/^(?:(\d{2,3})\s*A\s+)?(?:(.+?)\s+)?sub ?panel(?:\s*,?\s*(main lugs|main breaker))?(?:\s*,?\s*(\d+) spaces)?$/i);if(!m)return null;const b=m[2]?isBrand(m[2]):'';return b==null?null:{A:m[1]||'',b,k:(m[3]||'').toLowerCase(),n:m[4]||''}}
const subT=(o,e)=>`${(A=>A?A+'A ':'')(o.A||subAmps(e))}${o.b?o.b+' ':''}sub panel${o.k?', '+o.k:''}${o.n?', '+o.n+' spaces':''}`;
const brandSel=(label,key,b)=>{if(S.pkOpen===key)return `<div class="fld"><span>${label}</span><div class="pkown"><input data-pbrand="${key}" placeholder="Brand" aria-label="${label}"><button type="button" class="btn sm pri" data-pa="brand" data-v="${key}">Done</button></div></div>`;const mine=eqMine('brand');
 return selH(label,key,'brand',optH([['','Not shown'],...EQ.brand.map(x=>[x,x])],b)+(mine.length?`<optgroup label="Added by you">${optH(mine.map(x=>[x,x]),b)}</optgroup>`:'')+`<option value="${ADD}">+ Add one not on the list…</option><option value="${TXT}">Type the whole description…</option>`,mine.includes(b)?rmH('brand',b):'')};
const ownTxt=(label,key,v)=>`<div class="fld"><span>${label}</span><div class="pkown"><input data-k="${key}" value="${esc(v)}" aria-label="${label}"><button type="button" class="btn sm" data-pa="uselist" data-v="${key}">Use list</button></div></div>`;
function evMainH(e,n){const p=S.pkTxt==='e.panel'?null:mainP(e.panel);return p?`<div class="row">${PN(n+' size','x.mA',p.A,PSZ,' A','',false)}${brandSel(n+' brand','x.mB',p.b)}</div>`:ownTxt(n+' description','e.panel',e.panel)}
function evSubH(e){const nw=e.fed==='new',p=S.pkTxt==='e.sub'?null:subP(e.sub),n=nw?'New sub panel':'Sub panel';
 return (p?`<div class="row">${PN(n+' size','x.sA',p.A,SSZ,' A','Same as its breaker',false)}${brandSel(n+' brand','x.sB',p.b)}</div><div class="row">${selH('Type','x.sK','#',optH([['','Not shown'],['main lugs','Main lugs'],['main breaker','Main breaker']],p.k))}${PN('Spaces','x.sN',p.n,[8,12,16,20,24,30,40,42],' spaces','Not shown',false)}</div>`:ownTxt(n+' description','e.sub',e.sub||''))
  +`<div class="row">${PN('Breaker feeding it','e.subA',e.subA||'',[30,40,50,60,70,80,90,100,125,150,200])}${F.num(nw?'Other loads on it (A), if any':'Load already on it (A)','e.subLd',e.subLd??'',1,0)}</div>`}
const evSubSmall=e=>{const p=subP(e.sub),A=subAmps(e);return p&&+p.A&&A>+p.A?`<span class="warn">The ${A}A breaker is bigger than the ${p.A}A sub panel it feeds.</span>`:''};

/* ---------- choosing ---------- */
function pkStore(key,v){const [t,f]=[key.split('.')[0],key.slice(key.indexOf('.')+1)],P=S.p;
 if(t==='e')P.ev[f]=v;else if(t==='pv')pvD()[f]=v;else if(t==='st')psD()[f]=v}
const pkLoc=v=>{const e=S.p.ev;if(!EQ.loc.includes(v))return;e.outdoor=!/^inside/.test(v);e.mount=/pedestal/.test(v)?'pedestal':'wall'};
function pkDone(){if(S.p&&S.p.kind==='ev')psLive();render();queueSave();setTimeout(renderPane,0)}
function pkPick(key,v){const e=S.p.ev;
 if(v===TXT){S.pkTxt=key==='x.mB'?'e.panel':'e.sub';if(key==='x.sB'&&!e.sub)e.sub=subT(subP(''),e);S.pkOpen='';setTimeout(()=>{renderPane();focusField(S.pkTxt)},0);return}
 if(v===ADD){S.pkOpen=key;setTimeout(()=>{renderPane();setTimeout(()=>{const i=document.querySelector('#pane .pkown input[data-k="'+key+'"],#pane .pkown input[data-pbrand="'+key+'"]');if(i){i.focus();i.select()}},30)},0);return}
 snap();S.pkOpen='';
 if(key==='e.mdl'){const m=evUse(e,v);psD().cph=null;if(m)toast(m);if(v==='other'){S.evSp=true;pkDone();focusField('e.charger');return}pkDone();return}
 if(key==='pv.mod'||key==='pv.inv'){const l=key.slice(3),m=mdAll(l).find(x=>x.k===v),V=pvD();V[l]=v;if(m)Object.assign(V,m.d);else Object.keys((l==='mod'?PV_MODS:PV_INV)[0].d).forEach(q=>V[q]='');pkDone();if(!m)focusField(l==='mod'?'pv.modN':'pv.invN');return}
 if(key[0]==='x'){if(key[2]==='m'){const p=mainP(e.panel)||{A:'200',b:''};p[key[3]==='A'?'A':'b']=v;e.panel=mainT(p)}
  else{const p=subP(e.sub)||subP(''),f={A:'A',B:'b',K:'k',N:'n'}[key[3]];p[f]=v;e.sub=p.A||p.b||p.k||p.n?subT(p,e):''}pkDone();return}
 pkStore(key,['e.amps','e.subA','e.brk','pv.mspBus','pv.mspMain','pv.newMain'].includes(key)&&v!==''?+v:v);
 if(key==='e.amps'&&+e.brk&&+e.brk<v*1.25)e.brk='';if(key==='e.loc')pkLoc(v);if(key==='pv.discN'){const d=EQ.disc.find(o=>o[0]===v);if(d)pvD().discA=String(parseInt(d[1]))}
 pkDone()}
function pkBrand(key){const i=document.querySelector(`#pane input[data-pbrand="${key}"]`),b=i&&i.value.trim();S.pkOpen='';if(!b){renderPane();return}eqAdd('brand',b);pkPick(key,isBrand(b)||b)}
function pkSaveModel(l){const k='u'+Date.now().toString(36);let x;
 if(l==='chg'){const e=S.p.ev,f=psInf(e),c=String(e.charger||'').trim();if(!c||c==='EV charger'){toast('Type the charger name first.');focusField('e.charger');return}const d={};EV_F.forEach(([q])=>d[q]=f[q]||'');d.max=+e.amps||0;const r=String(d.range).match(/(\d+)\s*A?\s*$/)||String(d.range).match(/to\s*(\d+)/);if(r)d.max=Math.max(d.max,+r[1]);
  x={k,n:c,c,d,...(e.neutral?{nt:1}:{})};snap();eqAdd('chg',x);e.mdl=k;const v=psD();if(v.cph){const L=LS.get('glp.chph',{});L[k]=v.cph;LS.set('glp.chph',L)}}
 else{const V=pvD(),nk=l==='mod'?'modN':'invN',n=String(V[nk]||'').trim(),src=PV_MODS.concat(PV_INV).some(m=>m.d[nk]===n);if(!n||src){toast('Type the new model name first.');focusField('pv.'+nk);return}const nd=(l==='mod'?['modW','voc','vmp','isc','imp','tc','modL','modWd','modLb']:['invVA','invA','invMax','invIsc','perBr']).find(q=>!+V[q]);if(nd){toast('Fill in the specs from the spec sheet first.');focusField('pv.'+nd);return}const d={};Object.keys((l==='mod'?PV_MODS:PV_INV)[0].d).forEach(q=>d[q]=V[q]);x={k,n,d};snap();eqAdd(l,x);V[l]=k}
 toast('Saved to your list.');pkDone()}
document.addEventListener('DOMContentLoaded',()=>{const P=document.getElementById('pane');
 P.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.pk){t.blur();pkPick(t.dataset.pk,t.value);return}
  if(t.dataset.own){eqAdd(t.dataset.own,t.value)}});
 P.addEventListener('keydown',ev=>{if(ev.key!=='Enter')return;const t=ev.target;if(t.dataset.pbrand){ev.preventDefault();pkBrand(t.dataset.pbrand)}else if(t.closest&&t.closest('.pkown')&&S.pkOpen){ev.preventDefault();t.blur();S.pkOpen='';renderPane()}});
 P.addEventListener('toggle',ev=>{const k=ev.target.dataset&&ev.target.dataset.keep;if(k)S[k]=ev.target.open},true);
 P.addEventListener('click',ev=>{const b=ev.target.closest('[data-pa]');if(!b)return;ev.preventDefault();ev.stopPropagation();const a=b.dataset.pa,v=b.dataset.v;
  if(a==='done'){S.pkOpen='';renderPane()}else if(a==='brand')pkBrand(v);else if(a==='savem')pkSaveModel(b.dataset.l);
  else if(a==='uselist'){const e=S.p.ev;S.pkTxt='';if(v==='e.panel'){if(!mainP(e.panel)){if(!confirm(`Replace "${e.panel}" with a panel from the list?`)){return}snap();e.panel=mainT({A:(String(e.panel).match(/\d{3}/)||['200'])[0],b:''})}}else if(!subP(e.sub)){if(!confirm(`Replace "${e.sub}" with a panel from the list?`))return;snap();e.sub=''}pkDone()}
  else if(a==='rm'){const l=b.dataset.l,m=eqMine(l).find(o=>eqKey(o)===v);if(m&&confirm(`Remove ${m.n||m} from your list? This job keeps it.`)){eqDel(l,v);if(l==='chg'&&S.p.ev.mdl===v){S.p.ev.mdl='other'}['mod','inv'].forEach(q=>{if(l===q&&pvD()[q]===v)pvD()[q]='other'});pkDone()}}})});
