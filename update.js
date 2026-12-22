"use strict";
/* Tells the owner when a newer GLugo Plans is online. version.json and APP_VER in index.html go up together on every update. */
(function(){let last=0,bar=null;
 async function check(){if(!/^https?:$/.test(location.protocol)||bar||Date.now()-last<60000)return;last=Date.now();
  try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=+(await r.json()).v;if(v>window.APP_VER)show()}catch(e){}}
 function show(){bar=document.createElement('button');bar.type='button';bar.id='updBar';bar.textContent='New version ready. Tap to update.';
  bar.style.cssText='position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9999;background:#f2b705;color:#1c1a12;border:0;border-radius:12px;padding:13px 20px;font:700 15px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.4);cursor:pointer';
  bar.onclick=async()=>{bar.disabled=true;bar.textContent='Updating\u2026';try{if(typeof saveProject==='function')saveProject()}catch(e){}
   try{await fetch(location.pathname,{cache:'reload'})}catch(e){}
   location.reload()};document.body.appendChild(bar)}
 addEventListener('load',()=>setTimeout(check,1500));document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});addEventListener('focus',check);setInterval(check,15*60000)})();
