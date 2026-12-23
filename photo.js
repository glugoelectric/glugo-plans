"use strict";
/* GLugo Plans – see the satellite photo clearly while fitting the roof. Screen only, nothing here prints. */
const xrPhoto=()=>S.p&&S.p.items.find(i=>i.pvsat);
const xrOn=ex=>!ex&&!S._pvm&&!!S.xr&&!!xrPhoto();
const XR_T=['pvroof','wall'];
function xrRoof(it){const f=sc().ppf,u=upx(),w=(+it.w||30)*f,d=(+it.d||24)*f,q=d/2,flat=it.sh==='flat',hip=it.sh==='hip'&&w>d&&!it.jn,e=hip?w/2-d/2:w/2,L=it.jn==='L'&&!flat,R=it.jn&&!L&&!flat,
  box=`M${f2(-w/2)},${f2(-q)}H${f2(w/2)}`+(R?`L${f2(w/2+q)},0L${f2(w/2)},${f2(q)}`:`V${f2(q)}`)+`H${f2(-w/2)}`+(L?`L${f2(-w/2-q)},0`:'')+'Z',
  rid=flat?'':`M${f2(L?-w/2-q:-e)},0H${f2(R?w/2+q:e)}`+(hip?`M${f2(-w/2)},${f2(-q)}L${f2(-e)},0L${f2(-w/2)},${f2(q)}M${f2(w/2)},${f2(-q)}L${f2(e)},0L${f2(w/2)},${f2(q)}`:''),
  P=(p,c,n,da)=>p?`<path d="${p}" fill="none" stroke="${c}" stroke-width="${n*u}" stroke-linejoin="round"${da?` stroke-dasharray="${da*u} ${da*.7*u}"`:''}/>`:'';
 return `<g data-id="${it.id}"><g transform="translate(${f2(it.x)} ${f2(it.y)}) rotate(${+it.r||0})"><path d="${box}" fill="transparent"/>${P(rid,'rgba(0,0,0,.55)',3.4)+P(rid,'#39e6ff',1.6,7)+P(box,'rgba(0,0,0,.6)',4)+P(box,'#ffe600',1.8)}</g></g>`}
function xrBtn(){const b=document.getElementById('zXr');if(!b)return;b.hidden=!(xrPhoto()&&S.p.items.some(i=>i.t==='pvroof'));b.classList.toggle('pri',!!S.xr);b.textContent=S.xr?'Done with photo':'Check roof'}
/* a plan from before gets the sharper photo once, only when the photo was never moved by hand */
function xrSharp(){const p=xrPhoto();if(p&&!p.hd&&p.x===M&&p.y===M&&!p.r&&!p.crop&&p.w===DX2-M)pvTrace(true)}
function xrToggle(on){S.xr=on===undefined?!S.xr:!!on;if(S.xr&&!xrPhoto()){pvTrace().then(()=>{if(!xrPhoto())S.xr=false;render()});return}
 if(S.xr){S.sel=new Set([...S.sel].filter(i=>{const o=byId(i);return o&&XR_T.includes(o.t)}));if(S.tool!=='select')setTool('select');xrSharp();toast('Only the photo and the roof lines. Yellow is the edge, blue is the ridge.')}
 render();renderPane()}
document.addEventListener('DOMContentLoaded',()=>{const z=document.querySelector('.zoomctl');if(z){const b=document.createElement('button');b.type='button';b.id='zXr';b.className='btn sm';b.hidden=true;b.onclick=()=>xrToggle();z.prepend(b)}
 const r0=render,o0=openProject,d0=dupSel;window.render=()=>{r0();xrBtn()};window.openProject=id=>{S.xr=false;o0(id)};
 /* a copied group of panels gets the next array number */
 window.dupSel=o=>{const had=new Set(S.p?S.p.items.map(i=>i.id):[]);d0(o);if(!S.p)return;let ch=0;S.p.items.forEach(i=>{if(had.has(i.id)||i.t!=='pvarr'||i.ex==='1'||!/^array \d+$/i.test(i.lab||''))return;const n=Math.max(0,...S.p.items.filter(q=>q!==i&&q.t==='pvarr').map(q=>+((q.lab||'').match(/^array (\d+)$/i)||[])[1]||0));i.lab='Array '+(n+1);ch=1});if(ch){render();queueSave();renderPane()}};
 xrBtn()});
/* a solar plan that still has the plain outline is offered the laser roof, once each time it opens */
document.addEventListener('DOMContentLoaded',()=>{const seen={};setInterval(()=>{if(!S.p||seen[S.p.id]||!pvIs()||!document.getElementById('modal').hidden)return;const R=S.p.items.filter(i=>i.t==='pvroof');if(!R.length||!psAddr())return;seen[S.p.id]=1;if(!R.some(i=>i.net))rsToast('This roof is only the plain outline.','Get the real roof',()=>pvHouse())},1500)});
