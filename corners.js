"use strict";
/* GLugo Plans – a driveway (or a lot with a real outline) does not have to be square: drag its corners, add one, take one away. The shape is kept as parts of w and d, like the roof. */
const pcIs=i=>i&&i.t==='pvsite'&&(i.k==='drive'||(i.k==='lot'&&i.poly));
const PC_BOX=()=>[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
const pcPoly=i=>i.poly||PC_BOX();
/* seen as a roof piece, so the same corner tools work on it */
const pcNet=it=>{const v=pcPoly(it).map(q=>[...q]);return {x:it.x,y:it.y,r:it.r,w:+it.w||20,d:+it.d||20,net:{v,e:v.map((q,i)=>[i,(i+1)%v.length,'eave']),f:[]}}};
function pcPut(it,n){it.poly=n.net.v;if(it.k==='drive')delete it.hs}
/* a corner lines up with the driveway's other corners, or lands on a roof corner close by */
function pcDrag(it,i,P){const n=pcNet(it),u=9*upx(),R=rfPts().map(q=>[Math.hypot(q.x-P.x,q.y-P.y),q]).filter(q=>q[0]<u).sort((a,b)=>a[0]-b[0])[0];if(R){const f=sc().ppf,t=-(+it.r||0)*Math.PI/180,X=(R[1].x-it.x)/f,Y=(R[1].y-it.y)/f;n.net.v[i]=[(X*Math.cos(t)-Y*Math.sin(t))/n.w,(X*Math.sin(t)+Y*Math.cos(t))/n.d]}else rnDrag(n,i,P);pcPut(it,n)}
function pcNorm(it){if(!it.poly)return;const n=pcNet(it);if(rnNorm(n)){it.poly=n.net.v;it.x=n.x;it.y=n.y;it.w=n.w;it.d=n.d}}
function pcAdd(it,s){snap();const n=pcNet(it),v=n.net.v,a=v[s.e],b=v[(s.e+1)%v.length];v.splice(s.e+1,0,[a[0]+(b[0]-a[0])*s.t,a[1]+(b[1]-a[1])*s.t]);pcPut(it,n);commit()}
function pcDel(it,i){const n=pcNet(it);if(n.net.v.length<4){toast('It needs at least three corners.');return}snap();n.net.v.splice(i,1);pcPut(it,n);commit()}
const pcSquare=it=>{snap();delete it.poly;commit()};
document.addEventListener('DOMContentLoaded',()=>{const c0=commit;window.commit=()=>{S.p.items.forEach(i=>{if(pcIs(i))pcNorm(i)});c0()}});
const pcName=i=>i.t==='pvsite'?({drive:'Driveway',walk:'Sidewalk',street:'Street',lot:'Property line'})[i.k]:'';
