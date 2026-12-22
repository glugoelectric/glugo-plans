"use strict";
/* The feet, the wiring note and "fed from" follow the line that is drawn on the EV sheet. */
const RS_F=['fed','dist','distA','distL','subD','subDA','subL','fnd','runK','feedK'];
const rsGet=()=>{const E=S.p&&S.p.kind==='ev'&&S.p.ev;if(!E)return;const o={};RS_F.forEach(k=>{if(E[k]!==undefined)o[k]=E[k]});return o};
const rsPut=o=>{const E=S.p&&S.p.kind==='ev'&&S.p.ev;if(!E||!o)return false;RS_F.forEach(k=>{if(o[k]===undefined)delete E[k];else E[k]=o[k]});return true};
const rsOn=()=>S.p&&S.p.kind==='ev'&&S.p.set&&S.p.set.cl;
const rsTol=30,rsNear=(q,s)=>!!q&&!!s&&Math.hypot(q.x-s.x,q.y-s.y)<rsTol,rsEnds=r=>[r.pts[0],r.pts[r.pts.length-1]],rsTouch=(r,s)=>rsEnds(r).some(q=>rsNear(q,s));
const rsRuns=()=>S.p.items.filter(i=>i.t==='run'&&i.pts&&i.pts.length>1);
/* the line from the panel to the charger; two lines that meet count as one path */
function rsPath(){const R=rsRuns().filter(i=>!i.fd),p=psSrcSym(),e=psSym('evse');if(R.length<2)return R;const one=R.find(r=>rsTouch(r,p)&&rsTouch(r,e));if(one)return [one];
 const a=R.find(r=>rsTouch(r,p)),b=R.find(r=>rsTouch(r,e));return a&&b&&rsEnds(a).some(q=>rsEnds(b).some(w=>rsNear(q,w)))?[a,b]:[]}
const rsKey=L=>L.map(r=>r.pts.map(q=>Math.round(q.x)+','+Math.round(q.y)).join(' ')).join('|');
function rsSegD(q,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.y-a.y)*dy)/l)):0;return Math.hypot(q.x-a.x-t*dx,q.y-a.y-t*dy)}
/* a note that points at the line keeps pointing at it */
function rsAim(tag,L){const S1=L.flatMap(r=>r.pts.slice(1).map((q,i)=>[r.pts[i],q]));if(!S1.length)return;const m=S1.slice().sort((a,b)=>Math.hypot(b[0].x-b[1].x,b[0].y-b[1].y)-Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y))[0];
 S.p.items.forEach(i=>{if(i.t==='callout'&&i.tag===tag&&!S.sel.has(i.id)&&Math.min(...S1.map(s=>rsSegD({x:i.ax,y:i.ay},s[0],s[1])))>8){i.ax=f2((m[0].x+m[1].x)/2);i.ay=f2((m[0].y+m[1].y)/2)}})}
function rsToast(msg,label,fn){toast(msg);if(!label)return;const t=document.getElementById('toast'),b=document.createElement('button');b.type='button';b.textContent=label;b.className='btn sm pri';b.style.marginLeft='12px';b.onclick=()=>{fn();t.hidden=true};t.append(b);clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,8000)}
function rsUse(D,A,n){snap();S.p.ev[D]=S.p.ev[A]=n;psLive();queueSave();renderPane()}
/* a plan made before this: offer the fix, change nothing until he taps */
function rsOffer(){if(!rsOn()||S.p.ev.distL!==undefined||S.p.sheet.scale==='nts')return;const E=S.p.ev,pn=psSym('panel'),ev=psSym('evse');if(evSrc(E).sub&&!psSym('sub')&&pn&&ev&&rsRuns().some(r=>rsTouch(r,pn)&&rsTouch(r,ev))){rsToast('The line goes from the main panel to the charger, but the EV tab still says sub panel.','Fix it',()=>{snap();rsSync();renderPane()});return}
 const L=rsPath();if(!L.length||!L.some(r=>r.auto!==1))return;const n=L.reduce((t,r)=>t+psLen(r.pts),0),v=+E.dist||0;if(Math.abs(n-v)>=2)rsToast(`The drawing shows ${n} ft from the panel to the charger, the EV tab says ${v} ft.`,`Use ${n} ft`,()=>rsUse('dist','distA',n))}
/* a sub panel was added in the middle of a line he bent himself: the charger line starts at the sub panel */
function rsSub(){const s=psSym('sub'),e=psSym('evse'),c=rsPath()[0];if(!s||!e||!c||rsTouch(c,s))return;let P=c.pts.slice();if(rsNear(P[0],e))P.reverse();const i=P.findIndex(q=>rsNear(q,s));if(i>0&&i<P.length-1){P=P.slice(i);P[0]={x:s.x,y:s.y};c.pts=P}else c.pts=psRoute(s,e,1);S.p.ev.distL=0}
let rsBusy=false;
function rsSync(){if(rsBusy||!rsOn())return false;rsBusy=true;try{const E=S.p.ev,pn=psSym('panel'),ev=psSym('evse');let ch=false,msg=null;
 /* no sub panel on the sheet and the line goes from the main panel to the charger */
 if(evSrc(E).sub&&!psSym('sub')&&pn&&ev&&rsRuns().some(r=>rsTouch(r,pn)&&rsTouch(r,ev))){rsMain();msg=['The charger is now fed from the main panel.'];ch=true}
 const go=(L,key,D,A,K,what)=>{if(!L.length)return;const k=rsKey(L);if(E[key]!==k){rsAim(key==='runK'?'ev-cond':'ev-feed',L);E[key]=k;ch=true}
  if(S.p.sheet.scale==='nts')return;const n=L.reduce((t,r)=>t+psLen(r.pts),0),v=+E[D]||0,auto=!v||v===E[A];
  if(auto?n!==v:(E[K]!==undefined&&Math.abs(n-E[K])>=2)){E[D]=E[A]=n;ch=true;msg=auto?[(msg?msg[0]+' ':'')+`${what} is now ${n} ft.`]:[`${what} is now ${n} ft, from the drawing.`,`Keep ${v} ft`,()=>{E[D]=v;psLive();queueSave();renderPane()}];E[K]=n}
  else if(E[K]===undefined||auto){if(E[K]===undefined&&Math.abs(n-v)>=2&&L.some(q=>q.auto!==1)&&!msg)msg=[`The drawing shows ${n} ft, the EV tab says ${v} ft.`,`Use ${n} ft`,()=>rsUse(D,A,n)];E[K]=n}};
 go(rsPath(),'runK','dist','distA','distL',evSrc(E).sub?'Sub panel to charger':'Panel to charger');
 if(E.fed==='new')go(rsRuns().filter(i=>i.fd),'feedK','subD','subDA','subL','Main to sub panel');
 if(ch){psLive();queueSave();if(S.tab==='ev')renderPane()}
 if(msg){const st=psStale();if(!msg[1]&&st.length)rsToast(msg[0]+` ${st.map(l=>l.n).join(' and ')} has your own wording.`,'Update it',psSync);else rsToast(...msg)}
 return !!msg}finally{rsBusy=false}}
/* the sub panel is gone: one line from the main panel to the charger, and his own bends stay */
function rsMain(){const E=S.p.ev,was=E.fed,pn=psSym('panel'),ev=psSym('evse'),R=rsRuns(),fd=R.find(i=>i.fd),un=q=>q.filter((a,i)=>!i||Math.hypot(a.x-q[i-1].x,a.y-q[i-1].y)>1);let keep=pn&&ev&&R.find(r=>rsTouch(r,pn)&&rsTouch(r,ev));
 if(!keep&&pn&&ev){const c=R.find(r=>!r.fd&&r.auto!==1&&rsTouch(r,ev));if(c){let P=c.pts.slice();if(rsNear(P[0],ev))P.reverse();if(fd){let Q=fd.pts.slice();if(!rsNear(Q[0],pn))Q.reverse();if(rsNear(Q[Q.length-1],P[0])&&rsNear(Q[0],pn))P=[...Q.slice(0,-1),...P]}
   if(!rsNear(P[0],pn))P=[...psRoute(pn,P[0]).slice(0,-1),...P];c.pts=un(P.map(q=>({x:q.x,y:q.y})));keep=c}}
 const auto=R.some(i=>i.auto);if(keep){delete keep.fd;if(keep.auto===1)keep.auto=2}
 E.fed='main';E.fnd=0;E.distL=0;S.p.items=S.p.items.filter(i=>i===keep||!(i.fd||i.tag==='ev-feed'||i.tag==='ev-main'||(i.t==='sym'&&i.k==='sub'&&(i.est==='1'||was==='new'))||(keep&&i.t==='run'&&i.auto)));
 if(pn){const t=S.p.items.find(i=>i.tag==='ev-panel');if(t){t.ax=pn.x+(t.x>pn.x?10:-10);t.ay=pn.y}if(!keep&&ev&&auto)psRunEv()}}
/* the line type and the MC note follow the wiring method */
function rsMethod(){if(!rsOn())return;const E=S.p.ev,I=S.p.items,m=E.method;if(E.methK!==m){const first=E.methK===undefined;E.methK=m;const k=m==='nm'?'nm':m==='mc'?'mc':'conduit';rsPath().forEach(r=>{if(!first||r.auto)r.kind=k})}
 const c=I.find(i=>i.t==='callout'&&i.tag==='ev-cond'),mc=I.filter(i=>i.t==='callout'&&i.tag==='ev-mc');if(m==='emtmc'){const L=rsPath();if(c&&!mc.length&&L.length&&!E.mcAdd){E.mcAdd=1;const P=L[0].pts,a=P[0],b=P[1],C=I.filter(i=>i.t==='callout'&&/^ev-/.test(i.tag||'')&&Math.abs(i.x-c.x)<60),y=Math.max(...C.map(i=>+i.y+(String(i.s).split('\n').length-1)*10));addTo(S.p,{t:'callout',tag:'ev-mc',x:c.x,y:f2(y+34),ax:f2((a.x*3+b.x)/4),ay:f2((a.y*3+b.y)/4),fs:8,s:''})}}
 else{delete E.mcAdd;mc.forEach(i=>{if(!String(i.s||'').trim()||i.gen===i.s)I.splice(I.indexOf(i),1)})}}
document.addEventListener('DOMContentLoaded',()=>{
 const o0=openProject;window.openProject=id=>{o0(id);setTimeout(rsOffer,600)};setTimeout(rsOffer,1500);
 const c0=commit,d0=delSel,l0=psLive,f0=psFed;
 window.commit=()=>{c0();rsSync()};
 window.psLive=()=>{rsMethod();l0()};
 window.psFed=v=>{if(v!=='main'||!rsOn()){f0(v);if(rsOn()&&v!=='main'){rsSub();psLive();commit();renderPane()}return}snap();rsMain();psLive();commit();renderPane()};
 window.delSel=()=>{const sub=rsOn()&&evSrc(S.p.ev).sub&&[...S.sel].some(i=>{const o=byId(i);return o&&o.t==='sym'&&o.k==='sub'});d0();if(sub&&!psSym('sub')){if(evSrc(S.p.ev).sub){rsMain();psLive();commit();renderPane()}rsToast(`Sub panel removed. The charger is now fed from the main panel, ${S.p.ev.dist} ft.`,'Undo',undo)}}});
