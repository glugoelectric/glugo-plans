"use strict";
/* GLugo Plans – site visit list: what to find out before and at the house, with photos. Kept in the project (p.sv), so it is the same on the phone and the Mac. */
const svD=()=>{const p=S.p;p.sv=p.sv||{};p.sv.ck=p.sv.ck||{};p.sv.nt=p.sv.nt||{};p.sv.ph=p.sv.ph||{};return p.sv};
const svRefs=p=>Object.values(((p||S.p).sv||{}).ph||{}).flat().filter(r=>r&&r.k);
const svSel=(key,L,val,blank,un='')=>`<select data-svf="${key}" aria-label="${blank}"><option value="">${blank}</option>${(val&&!L.some(o=>String(o)===String(val))?[val,...L]:L).map(o=>`<option value="${esc(o)}"${String(o)===String(val)?' selected':''}>${esc(o)}${un}</option>`).join('')}</select>`;
const svNames=l=>[...(EQ[l]||[]).map(o=>Array.isArray(o)?o[0]:o),...eqMine(l)];
/* k: key, t: what, d: how, ph: wants a photo, c: words for the customer when he or she can send the photo safely from the ground */
function svPanelItems(pv){const v=pv?pvD():null;return [
 {k:'label',t:'Main panel label',d:'Brand, bus rating and main breaker size. The label is usually inside the door.',ph:1,c:'The label on your main electrical panel (open the door, please leave the metal cover on)',
  f:pv?()=>svSel('pv.mspN',svNames('brand'),v.mspN,'Brand')+svSel('pv.mspBus',[100,125,150,200,225,320,400],v.mspBus,'Bus amps',' A bus')+svSel('pv.mspMain',[60,70,100,125,150,175,200,225],v.mspMain,'Main breaker',' A main'):null,done:pv?()=>!!(String(v.mspN||'').trim()&&+v.mspBus&&+v.mspMain):null},
 {k:'open',t:'Breakers, and space for a new one',d:'Door open with all the breakers showing.',ph:1,c:'The same panel with the door open, so all the breakers show'},
 {k:'wall',t:'Wide photo of the wall around the main panel',d:pv?'Show about 6 ft on each side: room for the combiner and the disconnects, and the 3 ft clear space in front.':'Show about 6 ft on each side and the 3 ft clear space in front.',ph:1,c:'The wall around the panel, from about 10 feet back'}]}
function svList(){const kd=S.p.kind,G=[];
 if(kd==='pv'){const v=pvD(),U=pvUtil(v.util),mid=!!U.gen,sp=()=>{const h=new Set((v.specs||[]).map(s=>s.t));return PV_SPEC.filter(t=>!h.has(t)&&t!=='Rapid Shutdown'&&(t!=='Generation Meter Socket'||U.gen)&&(t!=='AC Disconnect'||U.disc))};
  G.push(['Before the estimate',[
   {k:'use',t:'12 months of power use',d:'From the bill. It decides how many panels.',ph:1,c:'Your last electric bill, the page with 12 months of use',f:()=>`<input data-svf="pv.kwh" type="number" inputmode="numeric" min="0" value="${esc(v.kwh??'')}" placeholder="kWh a year" aria-label="kWh a year">`,done:()=>+v.kwh>0},
   {k:'dish',t:'Things on the roof that must come off',d:'Satellite dish, antenna, old equipment. Ask if they are still used.'},
   {k:'shade',t:'Tree shade checked',d:'In OpenSolar, for each side of the roof.'},
   {k:'side',t:'Each side of the house and roof',d:'From the ground. Shows vents, chimney and shade.',ph:1,c:'Each side of the house from the ground, with the roof showing'}]],
  ['Main panel',[...svPanelItems(true),{k:'path',t:'Path for the conduit, roof to panel',d:'Where it comes down the wall and where it runs.',ph:1}]],
  ['Before the permit or on install day',[
   {k:'attic',t:'Roof framing, truss or rafter',d:'Not needed for the quote. An open garage ceiling usually shows it, so no attic. Metal plates at the joints means truss.',ph:1,c:'The garage ceiling from inside, looking up, if you can see the wood framing',f:()=>svSel('pv.rafter',svNames('rafter'),v.rafter,'Size')+svSel('pv.rspc',svNames('rspc'),v.rspc,'Spacing'),get:()=>!!v.frameOk,set:on=>{v.frameOk=on?1:0}},
   {k:'deck',t:'Roof boards are 7/16 in or thicker',d:'Look at the edge at a vent, or from the garage.'},
   {k:'layer',t:'One layer of shingles',d:'Look at the edge of the roof.',ph:1,get:()=>!!saCk('layer'),set:on=>{v.ck={...(v.ck||{}),layer:on?1:0}}},
   {k:'sound',t:'Roof is sound',d:'No damage, sag, leaks or cut framing.',ph:1,get:()=>!!saCk('sound'),set:on=>{v.ck={...(v.ck||{}),sound:on?1:0}}},
   {k:'co',t:'Smoke and CO alarms are there and working',get:()=>!!saCk('co'),set:on=>{v.ck={...(v.ck||{}),co:on?1:0}}}]],
  ['Power company and city',[
   {k:'ail',t:'Available fault current',d:`Ask ${v.util==='other'?'the power company':v.util} for this address.`,f:()=>svSel('pv.ail',svNames('ail'),v.ail,'Fault current'),done:()=>!!String(v.ail||'').trim()},
   ...(mid?[{k:'ring',t:'Solar meter socket they accept',d:'100 A? Ring or ringless? Bypass or not?'}]:[]),
   {k:'form',t:"City's own forms filled out",d:v.jur==='City of Modesto'?'Modesto has two: Eligibility and Structural Criteria.':'Ask the city which solar forms they want.'},
   {k:'spec',t:'Spec sheets added',d:sp().length?'Missing: '+sp().join(', '):'All added.',auto:1,done:()=>!sp().length}]])}
 else if(kd==='ev')G.push(['Ask the customer',[
   {k:'chg',t:'Charger model, and who buys it',d:'Or the car, if they have not picked a charger.'},
   {k:'loads',t:'Big electric loads',d:'AC, range, dryer, water heater, hot tub, pool, solar. For the load calculation.'}]],
  ['Main panel',svPanelItems(false)],
  ['Charger',[
   {k:'spot',t:'Where the charger goes',d:'And where the car parks and the charge port is.',ph:1,c:'The spot where you want the charger'},
   {k:'path',t:'Path from the panel to the charger',d:'Attic, crawlspace, garage or outside wall. Measure it.',ph:1,c:'The path from the panel to that spot'},
   {k:'sub',t:'Sub panel, if the charger feeds from it',d:'Label, breakers and the feeder breaker size.',ph:1}]],
  ['Power company and city',[{k:'ail',t:'Available fault current, if the city asks'},{k:'form',t:"City's own forms filled out"}]]);
 else if(kd==='pge'||kd==='svc')G.push(['Existing service',[...svPanelItems(false),
   {k:'mtr',t:'Meter number',ph:1,c:'Your electric meter, with the number showing'},
   {k:'feed',t:'How the service comes in',d:'Overhead: the pole and the weatherhead. Underground: the box and the riser.',ph:1,c:'Where the wires reach the house, and the nearest power pole'}]],
  ['New location',[
   {k:'new',t:'New panel location, if it moves',ph:1},
   {k:'gas',t:'Gas meter',d:'Measure from the gas meter to the panel.',ph:1,c:'Your gas meter'},
   {k:'clear',t:'Windows, doors, fences and driveway near the panel',ph:1},
   {k:'gnd',t:'Water pipe and ground rods',ph:1}]]);
 else G.push(['Ask the customer',[{k:'want',t:'List of rooms and what goes in each'},{k:'loads',t:'New big loads',d:'AC, range, water heater, EV charger.'}]],
  ['Main panel',svPanelItems(false)],
  ['Rooms',[{k:'rooms',t:'Each room',d:'All four walls and the ceiling.',ph:1,c:'Each room where you want work done'},{k:'access',t:'Attic and crawlspace access',ph:1},{k:'walls',t:'Walls open or closed',d:'Drywall, plaster or tile. Who patches?'}]]);
 return G}
const svOn=i=>i.done?!!i.done()||(!i.auto&&!i.f&&!!svD().ck[i.k]):i.get?i.get():!!svD().ck[i.k];
const svCount=()=>{const L=svList().flatMap(g=>g[1]);return [L.filter(svOn).length,L.length]};
const svBtn=()=>{const [a,b]=svCount();return `<button type="button" class="btn sm pri" data-svopen="1">Site visit list (${a} of ${b})</button>`};
let svScroll=0;
function svRender(){const o=document.getElementById('sv');if(!o||o.hidden)return;const d=svD(),b=o.querySelector('.svb');svScroll=b?b.scrollTop:0;const [n,m]=svCount(),ask=svList().flatMap(g=>g[1]).some(i=>i.c&&!(d.ph[i.k]||[]).length);
 o.innerHTML=`<div class="svh"><button type="button" class="svx" data-sv="close" aria-label="Close">✕</button><button type="button" class="btn pri" data-sv="close">Done</button><span>${n} of ${m}</span></div>
 <div class="svb"><h3>Site visit list</h3><p class="svad">${esc([S.p.name,String(S.p.sheet.addr||'').split('\n')[0]].filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(', '))}</p>
 ${ask?`<button type="button" class="btn svask" data-sv="ask">Copy a text asking the customer for photos</button>`:''}
 ${svList().map(([g,L])=>`<h4>${g}</h4>${L.map(i=>{const on=svOn(i),P=d.ph[i.k]||[],lock=!!(i.done&&(i.f||i.auto)),note=d.nt[i.k]||'';return `<div class="svi${on?' ok':''}"><button type="button" class="svc" data-sv="${lock?'lock':'ck'}" data-k="${i.k}" role="checkbox" aria-checked="${on}" aria-label="${esc(i.t)}">${on?'✓':''}</button><div class="svt"><b>${esc(i.t)}</b>${i.d?`<small>${esc(i.d)}</small>`:''}${i.f?`<div class="svf">${i.f()}</div>`:''}
  ${P.length?`<div class="svp">${P.map((r,x)=>`<button type="button" data-sv="pic" data-k="${i.k}" data-i="${x}" aria-label="Photo ${x+1}"><img data-ref="${r.k}" alt=""></button>`).join('')}</div>`:''}
  <div class="sva">${i.ph?`<button type="button" class="btn sm" data-sv="add" data-k="${i.k}">${P.length?'Add another photo':'Add photo'}</button>`:''}<input class="svn" data-svn="${i.k}" value="${esc(note)}" placeholder="Note" aria-label="Note for ${esc(i.t)}"></div></div></div>`}).join('')}`).join('')}
 <button type="button" class="btn pri svend" data-sv="close">Done</button></div>`;
 o.querySelector('.svb').scrollTop=svScroll;svRefs().forEach(r=>pvLoad(r).then(u=>{if(u)o.querySelectorAll(`img[data-ref="${r.k}"]`).forEach(m=>m.src=u)}))}
function svOpen(){let o=document.getElementById('sv');if(!o){o=document.createElement('div');o.id='sv';o.setAttribute('role','dialog');o.setAttribute('aria-label','Site visit list');document.body.appendChild(o)}o.hidden=false;o.innerHTML='';document.body.classList.add('svon');svRender()}
function svClose(){const o=document.getElementById('sv');if(o){if(document.activeElement&&o.contains(document.activeElement))document.activeElement.blur();o.hidden=true}document.body.classList.remove('svon');renderPane();window.dispatchEvent(new Event('resize'))}
const svFind=k=>svList().flatMap(g=>g[1]).find(i=>i.k===k);
function svAdd(k){const p=S.p,f=document.createElement('input');f.type='file';f.accept='image/*';f.multiple=true;f.style.display='none';document.body.appendChild(f);f.onchange=async()=>{const L=[...f.files];f.remove();let n=0;for(const file of L){try{const r=await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('slow')),30000);loadImageFile(file,1600,false,(s,w,h)=>{clearTimeout(t);res([s,w,h])})}),ref=await pvPut(...r);if(S.p!==p)return;const d=svD();(d.ph[k]=d.ph[k]||[]).push(ref);n++;queueSave();svRender()}catch(e){console.warn('site photo',e);toast('One photo could not be read. Try it again.')}}
  const i=svFind(k);if(n&&i&&!i.done&&!i.get&&!svD().ck[k]){svD().ck[k]=1;queueSave();svRender()}};f.click()}
function svPic(k,x){const r=(svD().ph[k]||[])[x];if(!r)return;const w=document.createElement('div');w.id='svbig';w.innerHTML='<div class="svh"><button type="button" class="svx" data-b="x" aria-label="Close">✕</button><button type="button" class="btn pri" data-b="x">Done</button><button type="button" class="btn danger" data-b="del">Delete</button></div><img alt="">';document.getElementById('sv').appendChild(w);pvLoad(r).then(u=>{if(u)w.querySelector('img').src=u});
 w.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-b]');if(!b)return;if(b.dataset.b==='del'){if(!confirm('Delete this photo?'))return;svD().ph[k].splice(x,1);queueSave();w.remove();svRender();return}w.remove()}}
function svAskText(){const d=svD(),L=svList().flatMap(g=>g[1]).filter(i=>i.c&&!(d.ph[i.k]||[]).length).map(i=>i.c),v=S.p.kind==='pv'?pvD():null,n=String((v&&v.owner)||'').trim().split(/\s+/)[0];return `Hi${n&&!/^test$/i.test(n)?' '+n:''}, this is GLugo Electric. To get your plans ready, can you please send us photos of:\n\n${L.map((t,i)=>`${i+1}. ${t}`).join('\n')}\n\nPlease take them from the ground. No need to climb or take any covers off. Thank you!`}
async function svAsk(){const t=svAskText();try{await navigator.clipboard.writeText(t);toast('Text copied. Paste it in your message to the customer.')}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();if(ok)toast('Text copied. Paste it in your message to the customer.');else prompt('Copy this text:',t)}}
document.addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent=`#sv{position:fixed;inset:0;z-index:300;background:var(--panel,#fff);color:inherit;display:flex;flex-direction:column}#sv[hidden]{display:none}body.svon>:not(#sv):not(#toast){display:none!important}#toast{z-index:400}@media(max-width:640px){.top .grp{flex-wrap:wrap}.top{max-width:100vw;box-sizing:border-box}}
.svh{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;border-bottom:1px solid var(--line)}.svh>:last-child{justify-self:end;font-size:13px}.svx{justify-self:start;width:44px;height:44px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:inherit;font-size:18px}.svh .btn{min-height:44px;padding:0 22px;font-size:15px}
.svb{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 14px calc(30px + env(safe-area-inset-bottom));max-width:720px;width:100%;margin:0 auto;box-sizing:border-box}.svb h3{margin:0;font-size:20px}.svad{margin:2px 0 12px;color:var(--mut);font-size:13px}.svb h4{margin:20px 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#0b8f47}.svask,.svend{width:100%;min-height:46px;font-size:15px}.svend{margin-top:22px}
.svi{display:flex;gap:12px;padding:11px 0;border-bottom:1px solid var(--line)}.svask{white-space:normal}.svc{flex:none;width:30px;height:30px;border-radius:8px;border:2px solid #9aa3ad;background:var(--panel2);color:#fff;font-size:18px;font-weight:700;line-height:1;padding:0}.svi.ok .svc{background:#0b8f47;border-color:#0b8f47}.svt{flex:1;min-width:0}.svt b{display:block;font-size:15px;line-height:1.3}.svt small{display:block;color:var(--mut);font-size:13px;line-height:1.4;margin-top:2px}
.svf{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.svf select,.svf input,.svn{font-size:16px;min-height:40px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:inherit;padding:0 8px;box-sizing:border-box}.svf select,.svf input{flex:1 1 120px;min-width:0;max-width:100%}.sva{display:flex;gap:8px;margin-top:8px;align-items:center}.sva .btn{flex:none;min-height:40px;font-size:14px}.svn{flex:1;min-width:0;width:100%}
.svp{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.svp button{padding:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;width:74px;height:74px;background:#ddd}.svp img{width:100%;height:100%;object-fit:cover;display:block}#svbig{position:absolute;inset:0;background:#111;color:#fff;display:flex;flex-direction:column}#svbig img{flex:1;min-height:0;width:100%;object-fit:contain}#svbig .svh{border-color:#333}#svbig .svx{background:#222;color:#fff}`;document.head.appendChild(st);
 const t=document.querySelector('[data-m="lc"]');if(t){const b=document.createElement('button');b.dataset.m='sv';b.textContent='Site visit list';b.addEventListener('click',()=>setTimeout(svOpen,0));t.before(b)}
 document.addEventListener('click',e=>{const q=e.target.closest&&e.target.closest('[data-svopen]');if(q){svOpen();return}const b=e.target.closest&&e.target.closest('#sv [data-sv]');if(!b)return;const a=b.dataset.sv,k=b.dataset.k;
  if(a==='close')return svClose();if(a==='ask')return svAsk();if(a==='add')return svAdd(k);if(a==='pic')return svPic(k,+b.dataset.i);
  if(a==='lock'){toast(svFind(k).auto?'This one checks itself when the spec sheets are added.':'Fill in the boxes and it checks itself.');return}
  if(a==='ck'){const i=svFind(k),on=!svOn(i);if(i.set){snap();i.set(on);commit()}else{svD().ck[k]=on?1:0;queueSave()}svRender()}});
 document.addEventListener('input',e=>{const n=e.target.dataset&&e.target.dataset.svn;if(n){svD().nt[n]=e.target.value;queueSave()}});
 document.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.svf;if(!f)return;const k=f.slice(3),v=pvD(),el=e.target;snap();v[k]=/^(kwh|mspBus|mspMain)$/.test(k)?(el.value===''?'':+el.value||0):el.value;if(k==='rafter'||k==='rspc')v.frameOk=0;commit();el.blur();setTimeout(svRender,120)});
 if(typeof pgPane==='function'){const g=pgPane;window.pgPane=()=>`<div class="acts" style="justify-content:center;margin-bottom:8px">${svBtn()}</div>`+g()}
 const o0=openProject;window.openProject=(...a)=>{const o=document.getElementById('sv');if(o)o.hidden=true;document.body.classList.remove('svon');return o0(...a)}});
