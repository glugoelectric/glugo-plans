"use strict";
/* GLugo Plans – real roof heights around a house from the USGS 3DEP laser survey (public data, read from the USGS cloud copy). */
const LD={base:'https://s3-us-west-2.amazonaws.com/usgs-lidar-public/',idx:null,lp:null,R:6378137};
const ldX=lon=>lon*Math.PI/180*LD.R,ldY=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*LD.R;
const ldPip=(R,x,y)=>{let c=false;for(let n=R.length/2,i=0,j=n-1;i<n;j=i++){const xi=R[2*i],yi=R[2*i+1],xj=R[2*j],yj=R[2*j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
async function ldGet(u,bin,ms=20000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error('survey '+r.status);return bin?await r.arrayBuffer():await r.json()}finally{clearTimeout(t)}}
/* surveys that cover the spot, newest first */
async function ldSets(lon,lat){if(!LD.idx)LD.idx=await ldGet('lib/lidar-ca.json?v=1');for(const e of [0,.004,.03]){const L=LD.idx.filter(s=>s[2].some(R=>[[0,0],[e,0],[-e,0],[0,e],[0,-e]].some(d=>ldPip(R,lon+d[0],lat+d[1]))));if(L.length)return L.map(s=>[s[0],s[1]])}return []}
function ldScript(){return LD.lp||(LD.lp=new Promise((ok,no)=>{const go=()=>createLazPerf({locateFile:f=>'lib/'+f}).then(ok,no);if(typeof createLazPerf!=='undefined')return go();const s=document.createElement('script');s.src='lib/laz-perf.js';s.onload=go;s.onerror=()=>no(Error('survey reader'));document.head.append(s)}).catch(e=>{LD.lp=null;throw e}))}
/* one compressed block -> points inside the box */
function ldRead(lp,buf,B,out){const D=new DataView(buf),fmt=D.getUint8(104)&63,len=D.getUint16(105,true),n=fmt>=6&&D.getUint8(25)>=4?Number(D.getBigUint64(247,true)):D.getUint32(107,true),s=[131,139,147,155,163,171].map(o=>D.getFloat64(o,true)),z=new lp.LASZip(),p=lp._malloc(buf.byteLength),q=lp._malloc(len);
 try{lp.HEAPU8.set(new Uint8Array(buf),p);z.open(p,buf.byteLength);const N=fmt>=6;for(let i=0;i<n;i++){z.getPoint(q);const H=lp.HEAPU8,V=lp.HEAP32,a=q>>2,x=V[a]*s[0]+s[3],y=V[a+1]*s[1]+s[4];if(x<B[0]||x>B[2]||y<B[1]||y>B[3])continue;const r=H[q+14];out.push([x,y,V[a+2]*s[2]+s[5],N?H[q+16]:H[q+15]&31,N?r&15:r&7,N?r>>4:(r>>3)&7])}}finally{lp._free(p);lp._free(q);z.delete()}}
/* all points within ft of a spot. x east, y south, z up, in feet from that spot. */
async function ldPoints(lon,lat,ft,say){const lp=await ldScript(),sets=await ldSets(lon,lat),k=.3048/Math.cos(lat*Math.PI/180),cx=ldX(lon),cy=ldY(lat),B=[cx-ft*k,cy-ft*k,cx+ft*k,cy+ft*k];let err=null;
 for(const [name,yr] of sets.slice(0,4)){try{const root=LD.base+name+'/',e=await ldGet(root+'ept.json');if(e.dataType!=='laszip')continue;const b=e.bounds,W=b[3]-b[0],hit=(d,x,y)=>{const s=W/2**d,x0=b[0]+x*s,y0=b[1]+y*s;return x0<B[2]&&x0+s>B[0]&&y0<B[3]&&y0+s>B[1]},K=[];
   const walk=async key=>{const h=await ldGet(root+'ept-hierarchy/'+key+'.json'),more=[];for(const id in h){const [d,x,y]=id.split('-').map(Number);if(!hit(d,x,y))continue;if(h[id]===-1){if(id!==key)more.push(id)}else if(h[id]>0)K.push([id,d,h[id]])}await Promise.all(more.map(walk))};await walk('0-0-0-0');
   if(!K.length)continue;const top=Math.max(...K.map(q=>q[1])),use=K.filter(q=>q[1]>=top-4).sort((p,q)=>q[1]-p[1]).slice(0,40);if(say)say(`Reading the roof from the ${yr} laser survey…`);const out=[];let i=0;
   await Promise.all([0,1,2,3,4,5].map(async()=>{while(i<use.length){const q=use[i++];ldRead(lp,await ldGet(root+'ept-data/'+q[0]+'.laz',true,40000),B,out)}}));
   if(out.length<ft*ft*.05)continue;const m=1/.3048;return {set:name,yr,P:out.map(p=>[(p[0]-cx)/k,-(p[1]-cy)/k,p[2]*m,p[3],p[4],p[5]]),blocks:use.length}}catch(x){console.warn(name,x);err=x}}
 if(err)throw err;return null}
