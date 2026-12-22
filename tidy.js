"use strict";
/* GLugo Plans – fixes capital letters when he leaves a box, so quick typing still prints right. Words he typed with capitals are never changed. */
const TD_W={thhn:'THHN',thwn:'THWN',xhhw:'XHHW',emt:'EMT',pvc:'PVC',rmc:'RMC',imc:'IMC',mc:'MC',nm:'NM',awg:'AWG',nema:'NEMA',ev:'EV',evse:'EVSE',evems:'EVEMS',gfci:'GFCI',afci:'AFCI',ul:'UL',ac:'AC',dc:'DC',pv:'PV',led:'LED',hvac:'HVAC',cec:'CEC',nec:'NEC',kw:'kW',kwh:'kWh',kva:'kVA',msp:'MSP',nacs:'NACS','wi-fi':'Wi-Fi',wifi:'Wi-Fi',romex:'Romex',
 tesla:'Tesla',siemens:'Siemens',homeline:'Homeline',qo:'QO',eaton:'Eaton',enphase:'Enphase',wallbox:'Wallbox',chargepoint:'ChargePoint',emporia:'Emporia',leviton:'Leviton',milbank:'Milbank',murray:'Murray',autel:'Autel',rivian:'Rivian',zinsco:'Zinsco',ironridge:'IronRidge',unirac:'Unirac',powerwall:'Powerwall',franklinwh:'FranklinWH'};
const capF=t=>String(t??'').replace(/^(\s*(?:\d+\.\s+)?)([a-z])/,(m,a,b)=>a+b.toUpperCase());
/* electrical words, 100a, 240v */
const tdE=t=>String(t??'').replace(/\bsquare d\b/g,'Square D').replace(/\bnm-b\b/g,'NM-B').replace(/\bthwn-2\b/g,'THWN-2').replace(/\bpg&e\b/g,'PG&E').replace(/\b(\d+)\s?a\b(?!\s+\d)/g,(m,n)=>m.includes(' ')?m:n+'A').replace(/\b(\d+)v\b/g,'$1V').replace(/[a-z][a-z-]*/g,(w,i,s)=>/[A-Za-z0-9'&]/.test(s[i-1]||'')||/[A-Z0-9']/.test(s[i+w.length]||'')?w:TD_W[w]||w);
/* names, streets and cities */
const tdN=t=>String(t??'').replace(/[a-z][a-z']*/g,(w,i,s)=>/[A-Za-z0-9']/.test(s[i-1]||'')||/[A-Z]/.test(s[i+w.length]||'')?w:/^(ca|n|s|e|w|nw|ne|sw|se)$/.test(w)?w.toUpperCase():/^(of|and|the)$/.test(w)&&i?w:w[0].toUpperCase()+w.slice(1)).replace(/\b([OD]')([a-z])(?=[a-z]{2})/g,(m,a,b)=>a+b.toUpperCase());
/* sentences */
const tdS=t=>tdE(t).split('\n').map(capF).join('\n').replace(/([.!?]\s+)([a-z])/g,(m,a,b,i,s)=>/\b(ft|in|no|approx|min|max|vs|e\.g|i\.e)$/i.test(s.slice(0,i))?m:a+b.toUpperCase());
/* the location is read in the middle of a sentence */
const tdL=t=>tdE(t).replace(/^\s*(Outside|Inside|On|In|At|By|Near|Next|Behind|Under|Above)\b/,m=>m.toLowerCase());
const tdP=t=>{const m=String(t??'').match(/^(.*?)(\s+-\s+.*)?$/s);return tdN(tdE(m[1]))+(m[2]?m[2].replace(/^(\s+-\s+)(.*)$/s,(q,a,b)=>a+capF(tdE(b))):'')};
const TD_K={'sh.addr':tdN,'pv.street':tdN,'st.owner':tdN,'pv.owner':tdN,'st.jur':tdN,'pv.jur':tdN,'sh.pname':tdP,'sh.title':t=>capF(tdE(t)),'e.loc':tdL,'st.scope':tdS,'pv.notes':tdS,s:tdS,body:tdS,title:t=>capF(tdE(t)),lab:t=>capF(tdE(t)),'g.prepared':tdN};
TD_K['e.charger']=t=>tdN(tdE(t));['e.lmdName','pv.mspN','pv.discN','pv.genSock','pv.rackN','pv.mount','pv.comb','pv.modN','pv.invN'].forEach(k=>TD_K[k]=t=>capF(tdE(t)));['e.panel','e.sub','e.subW'].forEach(k=>TD_K[k]=tdE);
const tdFor=k=>TD_K[k]||(/^e\.i_/.test(k)?t=>capF(tdE(t)):null);
document.addEventListener('DOMContentLoaded',()=>{
 const fix=(t,f)=>{if(!f||!/^(text|textarea)$/.test(t.type))return;const v=f(t.value);if(v!==t.value){t.value=v;t.dispatchEvent(new Event('input',{bubbles:true}))}};
 document.getElementById('pane').addEventListener('change',e=>{const t=e.target;if(t.dataset.k)fix(t,tdFor(t.dataset.k));else if(t.dataset.pbrand)t.value=tdN(tdE(t.value))},true);
 document.getElementById('modal').addEventListener('change',e=>{const t=e.target,k=t.dataset.lc||'';if(t.id==='ps_owner'||k==='customer')fix(t,tdN);else if(t.id==='ps_addr'||t.id==='g_addr')fix(t,tdN);else if(/\.n$/.test(k)||t.id==='g_charger')fix(t,q=>(k?capF:tdN)(tdE(q)))},true)});
