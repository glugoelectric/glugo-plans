"use strict";
/* GLugo Plans – the menu on the drawing (right click, or press and hold on iPad), and what can be turned with the round arrow. */
/* centre, direction and distance of the round arrow; k is the field that holds the angle */
function turnGeo(it){if(!it||it.lock)return null;const u=upx(),f=sc().ppf,rad=(d,o)=>((+d||0)-o)*Math.PI/180,g=(cx,cy,R,o,k='r')=>({cx,cy,a:rad(it[k],o),R,o,k});
 switch(it.t){
 case 'img':return it.src==='builtin:car'?g(it.x+it.w/2,it.y+it.h/2,it.w/2+20*u,0):S.cropping===it.id?null:g(it.x+it.w/2,it.y+it.h/2,visBox(it).h/2+24*u,90);
 case 'sym':return it.k==='north'||it.ro?null:g(it.x,it.y,16*(+it.sz||1)+22*u,90);
 case 'text':{const L=String(it.s||'').split('\n'),w=Math.max(1,...L.map(l=>l.length))*(it.fs||10)*.58;return it.a==='start'?null:g(it.x,it.y,w/2+24*u,0,'rot')}
 case 'door':case 'win':return g(it.x,it.y,(+it.w||3)*f+22*u,0);
 case 'pvroof':case 'pvsite':return g(it.x,it.y,(+it.d||24)*f/2+26*u,90);
 case 'pvobs':return g(it.x,it.y,Math.max(12,(+it.d||0)*f/2)+22*u,90);
 case 'pvarr':return g(it.x,it.y,pvGeoArr(it).th/2+24*u,90);
 case 'pveqp':return g(it.x,it.y,14+24*u,90)}
 return null}
const nrm=a=>f2(((a+180)%360+360)%360-180);
/* turn to the walls of the house, keeping the nearest quarter turn */
function matchHouse(){const h=houseAng();if(h==null)return;snap();S.sel.forEach(id=>{const o=byId(id);if(!o||o.lock)return;
  if(o.t==='line'||o.t==='wall'){const cx=(o.x1+o.x2)/2,cy=(o.y1+o.y2)/2,L=Math.hypot(o.x2-o.x1,o.y2-o.y1)/2,c=Math.atan2(o.y2-o.y1,o.x2-o.x1)*180/Math.PI,a=(h+Math.round((c-h)/90)*90)*Math.PI/180;o.x1=f2(cx-L*Math.cos(a));o.y1=f2(cy-L*Math.sin(a));o.x2=f2(cx+L*Math.cos(a));o.y2=f2(cy+L*Math.sin(a));return}
  const q=turnGeo(o);if(q){const c=+o[q.k]||0;o[q.k]=nrm(h+Math.round((c-h)/90)*90)}});commit();renderPane()}

/* ---------- the menu ---------- */
const DM=document.createElement('div');DM.id='dmenu';DM.className='dmenu';DM.hidden=true;DM.setAttribute('role','menu');
let dmAt=null;
const dmHide=()=>{DM.hidden=true};
/* runs the same command as the button in the Selection tab */
const dmAct=a=>{const b=document.createElement('button');b.dataset.act=a;b.hidden=true;const p=document.getElementById('pane');p.append(b);b.click();b.remove()};
const dmFocus=k=>{setTab('sel');focusField(k)};
const dmSet=fn=>{snap();S.sel.forEach(id=>{const o=byId(id);if(o)fn(o)});commit();renderPane()};
const DMR={}; /* commands of the open menu */
function dmHTML(it){let n=0;for(const k in DMR)delete DMR[k];
 const B=(l,fn,c='',keep)=>{const k='m'+(n++);DMR[k]={fn,keep};return `<button type="button" role="menuitem" class="${c}" data-m="${k}">${l}</button>`},R=(l,a)=>`<div class="dmr"><span>${l}</span>${a.join('')}</div>`,H='<hr>';
 if(!it)return [B('Add text here',()=>{snap();const o=addTo(S.p,{t:'text',x:f2(dmAt.x),y:f2(dmAt.y),s:'',fs:9,b:0});S.sel=new Set([o.id]);setTool('select');commit();setTab('sel',true);inlineEdit(o.id,1)}),
  B('Draw a line',()=>setTool('line')),B('Add a note with arrow',()=>setTool('callout')),H,B('Select several',()=>setTool('box')),B('Select all',()=>{S.sel=new Set(S.p.items.filter(i=>!i.lock).map(i=>i.id));render();renderPane()}),
  ...(S.clip&&S.clip.some(byId)?[B('Paste',()=>{S.sel=new Set(S.clip.filter(byId));dupSel(36)})]:[]),H,...(S.p.items.some(i=>i.t==='pvroof')?[B(S.xr?'Done with photo':'Check roof on the photo',()=>xrToggle())]:[]),B('Undo',undo),B('Fit the sheet',()=>{fit();render()})].join('');
 const L=[...S.sel].map(byId).filter(Boolean),many=L.length>1,all=t=>L.every(o=>t.includes(o.t)),any=t=>L.some(o=>t.includes(o.t)),T=it.t,lock=L.every(o=>o.lock),o=[`<div class="dmh">${many?L.length+' items':esc(T==='sym'?(SYM[it.k]||{}).n||'Symbol':T==='run'?rk(it).n:T==='img'&&it.src==='builtin:car'?'Car':pcName(it)||NAMES[T]||'Item')}</div>`];
 const lk=B(lock?'Unlock':'Lock in place',()=>dmSet(x=>{if(lock)delete x.lock;else x.lock=true}));
 if(lock)return o.join('')+lk+H+B('Delete',delSel,'red');
 if(!many){const E={text:['Edit text','s'],callout:['Edit text','s'],note:['Edit text','body'],sym:['Edit label','lab'],line:['Edit label','lab'],run:['Edit label','lab'],wire:['Edit label','lab'],dim:['Edit label','lab'],legend:['Edit title','title']}[T];if(E)o.push(B(E[0],()=>IK[T]?inlineEdit(it.id):dmFocus(E[1])));
  if(T==='sym'&&it.k!=='north')o.push(B('Change symbol…',()=>{setTab('sel');setTimeout(()=>{const s=document.querySelector('#pane .swap');if(s)s.scrollIntoView({block:'center'})},40)}));
  if(T==='pveqp'||(T==='sym'&&['panel','sub','evse'].includes(it.k)))o.push(B(it.est==='1'?'Location is confirmed':'Mark location as estimated',()=>dmSet(x=>{x.est=it.est==='1'?'0':'1'})))}
 if(all(['text','callout','note'])){const z=d=>()=>dmSet(x=>{x.fs=Math.max(5,(+x.fs||(x.t==='callout'?8:10))+d)});o.push(R('Text size',[B('A−',z(-1),'sq',1),B('A+',z(1),'sq',1),...(all(['text'])?[B('<b>B</b>',()=>{const b=!it.b;dmSet(x=>{x.b=b?1:0})},'sq'+(it.b?' on':''),1)]:[])]))}
 if(all(['sym']))o.push(R('Size',[[.8,'S'],[1,'M'],[1.3,'L'],[1.6,'XL']].map(([v,l])=>B(l,()=>dmSet(x=>{x.sz=v}),'sq'+((+it.sz||1)===v?' on':''),1))));
 if(all(['line']))o.push(`<div class="dml">${linePick(it)}</div>`);
 riMenu(L,B,R).forEach(q=>o.push(q));
 o.push(H);
 const turn=L.some(x=>turnGeo(x));if(turn)o.push(B('Turn 90°',()=>rotSel(90)));
 if((turn||any(['line','wall']))&&houseAng()!=null)o.push(B('Match the house',matchHouse));
 if(!many&&rnPlain(it)&&dmAt){const sp=rnSpot(rnSee(it),dmAt);o.push(sp&&sp.c==null?B('Add a corner here',()=>{snap();const was=S.undo[S.undo.length-1];rnMake(it);rnAdd(it,sp);S.undo.pop();S.undo[S.undo.length-1]=was;renderPane()}):B('Edit corners',()=>{snap();rnMake(it);commit();renderPane();toast('Drag a white dot to move a corner.')}))}
 if(!many&&it.net&&dmAt){const k=it.net.f.length>1?rnFace(it,dmAt):-1,sp=rnSpot(it,dmAt);if(!sp&&k>=0)o.push(B('Take this slope out',()=>{rnCut(it,k);renderPane()}));if(sp)o.push(sp.c!=null?B('Delete this corner',()=>rtDel(it,sp.c)):B('Add a corner here',()=>rnAdd(it,sp)))}
 if(!many&&pcIs(it)&&dmAt){const sp=rnSpot(pcNet(it),dmAt);if(sp)o.push(sp.c!=null?B('Delete this corner',()=>pcDel(it,sp.c)):B('Add a corner here',()=>pcAdd(it,sp)));if(it.k==='drive'&&it.poly)o.push(B('Make it square again',()=>pcSquare(it)))}
 if(!many&&it.net)o.push(B('Clean up this roof',()=>{rtMenu(it);renderPane()}));
 if(any(['pvroof']))o.push(B(S.xr?'Done with photo':'Check roof on the photo',()=>xrToggle()));
 if(!many){if(T==='door')o.push(B('Flip swing',()=>dmAct('flipd')));if(T==='wire')o.push(B('Flip arc',()=>dmAct('flip')),B('Straighten',()=>dmAct('straight')));if(T==='run'){const sp=dmAt&&rsCut(it,dmAt);o.push(R('Type',[['conduit','Conduit'],['mc','MC'],['nm','NM']].map(([k,l])=>B(l,()=>dmSet(x=>{x.kind=k;x.w=RUNK[k].w}),'sq'+((it.kind||'conduit')===k?' on':''),1))));if(sp)o.push(B('Split here',()=>rsSplit(it,sp)));o.push(B('Make corners square',()=>dmAct('square')))}
  if(T==='line')o.push(B('Turn into wall',()=>dmAct('towall')),B('Make bendable conduit',()=>dmAct('torun')));if(T==='wall')o.push(B('Turn into line',()=>dmAct('toline')));
  if(T==='img'&&it.src!=='builtin:car')o.push(B('Crop',()=>dmAct('imgcrop')),B('Straighten from a line',()=>dmAct('imgstraight')))}
 if(o[o.length-1]!==H)o.push(H);
 if(T!=='legend'||many)o.push(B('Duplicate',()=>dupSel()));
 o.push(B('Bring to front',()=>dmAct('front')),B('Send to back',()=>dmAct('back')),lk,B('Select several',()=>setTool('box')),H,B('Delete',delSel,'red'));return o.join('')}
function dmShow(cx,cy){DM.hidden=false;const w=DM.offsetWidth,h=DM.offsetHeight;DM.style.left=Math.max(6,Math.min(innerWidth-w-6,cx+4))+'px';DM.style.top=Math.max(6,Math.min(innerHeight-h-6,cy+4))+'px'}
const dmDraw=()=>{const it=byId([...S.sel][0]);if(it)DM.innerHTML=dmHTML(it)};
function dmOpen(e,id){if(!S.p||S.cropping)return;S.draft=null;dmAt=toSheet(e);{const s=S.sel.size===1&&byId([...S.sel][0]);if(s&&(s.t==='pvroof'||pcIs(s))&&rnSpot(s.t==='pvroof'?rnSee(s):pcNet(s),dmAt))id=s.id}/* the edge of the selected shape wins over what lies on top */
 let it=id&&byId(id);
 if(it){if(!S.sel.has(id)){S.sel=new Set([id]);S.actV=null}render();setTab('sel',true)}else{S.sel.clear();render();renderPane()}
 DM.innerHTML=dmHTML(it);dmShow(e.clientX,e.clientY)}
document.addEventListener('DOMContentLoaded',()=>{document.body.append(DM);const cv=document.getElementById('cv');if(!cv)return;let lp=null;
 const idAt=t=>{const h=t.closest&&t.closest('[data-h]');if(h)return [...S.sel][0];const el=t.closest&&t.closest('[data-id]');return el?el.dataset.id:null},stop=()=>{if(lp){clearTimeout(lp.t);lp=null}};
 cv.addEventListener('contextmenu',e=>{e.preventDefault();if(!DM.hidden&&lp===null&&DM.dataset.hold)return;if(S.tool!=='select')setTool('select');dmOpen(e,idAt(e.target))});
 cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||S.tool!=='select'||!e.isPrimary){stop();return}const t=e.target;if(t.closest('[data-h],[data-tb]'))return;const at={clientX:e.clientX,clientY:e.clientY};stop();const was=S.sel.size===1?[...S.sel][0]:null;
  lp={x:e.clientX,y:e.clientY,t:setTimeout(()=>{lp=null;ptrReset();const h=t.closest('[data-id]'),w=was&&byId(was);if(w&&(w.t==='pvroof'||pcIs(w)))S.sel=new Set([was]);dmOpen(at,h?h.dataset.id:null);DM.dataset.hold='1'},550)}},true);
 addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>6)stop()},true);
 const up=()=>{stop();if(DM.dataset.hold)setTimeout(()=>{delete DM.dataset.hold},60)};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
 /* a tap outside only closes the menu */
 document.addEventListener('pointerdown',e=>{if(DM.hidden||DM.contains(e.target))return;dmHide();if(cv.contains(e.target)&&e.button===0){e.stopPropagation();e.preventDefault()}},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!DM.hidden){dmHide();e.stopPropagation()}},true);
 cv.addEventListener('wheel',dmHide,{passive:true});addEventListener('resize',dmHide);
 DM.addEventListener('contextmenu',e=>e.preventDefault());
 DM.addEventListener('click',e=>{if(DM.dataset.hold)return;const q=e.target.closest('[data-ls],[data-lc]');if(q){q.dataset.ls?lineSet('st',q.dataset.ls):lineSet('col',q.dataset.lc);dmDraw();return}
  const b=e.target.closest('[data-m]');if(!b)return;const c=DMR[b.dataset.m];if(!c)return;if(!c.keep)dmHide();c.fn();if(c.keep)dmDraw()})});
