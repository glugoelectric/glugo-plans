"use strict";
/* GLugo Plans – typing right on the drawing. Tap a selected label again (or double click any item) and type in place. */
const IK={text:'s',callout:'s',note:'body',sym:'lab',line:'lab',run:'lab',wire:'lab',dim:'lab'};
let IED=null;
function inlineEdit(id,isNew){inlineDone();const it=byId(id);if(!it||it.lock||!IK[it.t]||it.k==='north')return;const k=IK[it.t],u=upx(),el=cv.querySelector(`[data-id="${id}"]`),host=cv.parentElement,hr=host.getBoundingClientRect(),r=rect(),X=x=>r.left-hr.left+(x-S.view.x)/S.view.w*r.width,Y=y=>r.top-hr.top+(y-S.view.y)/S.view.h*r.height;
 const fs=Math.max(16,(+it.fs||(it.t==='text'?10:8))/u),t=document.createElement('textarea'),left=it.t==='callout'||it.t==='note'||it.a==='start';let x=it.x,y=it.y;
 if(k==='lab'){try{const b=el.getBBox();x=b.x+b.width/2;y=b.y+b.height/2}catch(e){}}
 t.className='ied';t.value=String(it[k]||'');t.placeholder=k==='lab'?'Label':'Type here';t.rows=1;t.spellcheck=true;t.setAttribute('aria-label','Text on the drawing');t.style.fontSize=fs+'px';if(it.b)t.style.fontWeight='700';if(!left)t.style.textAlign='center';
 const size=()=>{const L=(t.value||t.placeholder).split('\n'),note=it.t==='note',w=note?Math.max(200,(+it.w||300)/u):Math.max(90,Math.max(...L.map(l=>l.length))*fs*.62+26);t.style.width=w+'px';t.style.height='auto';t.style.height=Math.max(fs*1.3+10,t.scrollHeight+2)+'px';t.style.left=(left?X(x)-8:X(x)-w/2)+'px';t.style.top=(Y(y)-(k==='lab'?fs*.9:note?6:fs+5))+'px';if(it.t==='text'&&it.rot)t.style.transform=`rotate(${it.rot}deg)`};
 host.append(t);IED={t,id,k,was:it[k],isNew,snapped:!!isNew,undoN:S.undo.length};size();t.focus({preventScroll:true});t.select();
 t.oninput=()=>{const o=byId(id);if(!o)return;if(!IED.snapped){snap();IED.snapped=true}o[k]=t.value;size();const f=document.querySelector(`#pane [data-k="${k}"]`);if(f)f.value=t.value;scheduleRender();queueSave()};
 t.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();inlineDone(true)}else if(e.key==='Enter'&&!e.shiftKey&&it.t!=='note'){e.preventDefault();inlineDone()}};
 t.onblur=()=>inlineDone()}
function inlineDone(cancel){const E=IED;if(!E)return;IED=null;E.t.onblur=null;E.t.remove();const o=byId(E.id);if(!o)return;
 if(cancel&&!E.isNew)o[E.k]=E.was;else if(o[E.k]!==E.was)o[E.k]=tdFor(E.k)(o[E.k]);const empty=!String(o[E.k]||'').trim();
 if(empty&&E.isNew){S.p.items=S.p.items.filter(i=>i!==o);S.sel.delete(o.id);S.undo.pop()}
 else if(empty&&o.t==='callout')o[E.k]=E.was;
 else if(empty&&o.t==='text'){o[E.k]=E.was;S.sel=new Set([o.id]);if(E.snapped)S.undo.pop();delSel();return}
 commit()}
/* what was deleted, with a way back */
function delToast(L){const n=L.length,o=L[0],s=String(o.s||o.lab||'').split('\n')[0].slice(0,28),t=document.getElementById('toast');toast(n>1?`${n} items deleted`:s?`"${s}" deleted`:`${o.t==='sym'?(SYM[o.k]||{}).n||'Symbol':NAMES[o.t]||'Item'} deleted`);const b=document.createElement('button');b.type='button';b.textContent='Undo';b.className='btn sm pri';b.style.marginLeft='12px';b.onclick=()=>{undo();t.hidden=true};t.append(b);clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,8000)}
document.addEventListener('DOMContentLoaded',()=>{const c=document.getElementById('cv');if(!c)return;
 c.addEventListener('pointerdown',()=>inlineDone(),true);c.addEventListener('wheel',()=>inlineDone(),{passive:true});
 c.addEventListener('mousedown',e=>{if(IED)e.preventDefault()});addEventListener('pagehide',()=>{if(IED){inlineDone();saveProject()}});
 /* the drawing is redrawn on every tap, so a double click is counted here */
 let last={t:0,id:''};c.addEventListener('pointerup',e=>{if(!S.p||S.tool!=='select'||e.button!==0||IED||S.sel.size!==1)return;const id=[...S.sel][0],n=performance.now();if(last.id===id&&n-last.t<400&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<6){last={t:0,id:''};inlineEdit(id)}else last={t:n,id,x:e.clientX,y:e.clientY}})});
