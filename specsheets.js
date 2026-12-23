'use strict';
/* Maker's own spec sheets for the solar parts. get:1 = the maker lets the app load the PDF; the rest open in a new tab to be saved.
   m = model picked in the app, id = words in the PDF or its name (letters and digits only), pg = pages that go in the plan set */
const SK=[
 {t:'Solar Panel',m:/^REC4[567]0AA PURE-RX/i,u:'https://www.recgroup.com/sites/default/files/2025-04/Web_DS_REC%20Alpha%20Pure-RX_EN%20US_042025.pdf',pg:'1-2',id:/ALPHAPURERX|AAPURERX/},
 {t:'Microinverter',m:/IQ8X-80/i,u:'https://enphase.com/download/iq8x-microinverter-data-sheet',pg:'2-3',id:/IQ8XMICROINVERTER|IQ8X80MUS/},
 {t:'Racking',m:/IronRidge XR100/i,u:'https://files.ironridge.com/pitched-roof-mounting/resources/cutsheets/IronRidge_Cut_Sheet_XR100_Rail_US.pdf',pg:'1',id:/XR100RAIL/,get:1},
 {t:'Roof Attachment',m:/FLSH-0\d-B1-US/i,u:'https://files.ironridge.com/pitched-roof-mounting/resources/cutsheets/IronRidge_Cut_Sheet_Comp_Shingle_Flashing_US.pdf',pg:'1-2',id:/COMPSHINGLEFLASHING/,get:1},
 {t:'AC Combiner',m:/IQ Combiner 5C?$/i,u:'https://enphase.com/download/iq-combiner-5-data-sheet',pg:'2-3',id:/IQCOMBINER55C/},
 {t:'AC Disconnect',m:/DG222URB/i,u:'https://www.eaton.com/us/en-us/skuPage.DG222URB.pdf',pg:'1-2',id:/DG222URB/},
 {t:'Generation Meter Socket',m:/^100 A/,u:'https://www.milbankworks.com/specsheets/1142547_SS.pdf',pg:'1-2',id:/U5929XL|1142547/,note:'Ask the utility first'}];
const skHas=t=>(pvM().specs||[]).some(s=>s.t===t),skFor=t=>pvIs()?SK.find(k=>k.t===t&&k.m.test(saPart(t))):null;
const skUsed=t=>t==='Generation Meter Socket'?!!pvUtil(pvD().util).gen:t==='AC Disconnect'?!!pvUtil(pvD().util).disc||!!pvD().discN:true;
const skLeft=()=>SK.filter(k=>skFor(k.t)===k&&skUsed(k.t)&&!skHas(k.t));
/* the button for a part that has no sheet yet */
const skBtn=t=>{const k=skFor(t);return !k?'':k.get?`<button type="button" class="btn sm pri" data-sk="${t}">Get</button>`:`<a class="btn sm pri" style="text-decoration:none;color:inherit;min-height:0" href="${k.u}" target="_blank" rel="noopener">Open PDF</a>`};
function skTop(){if(!pvIs())return '';const L=skLeft(),g=L.filter(k=>k.get).length,o=L.length-g;if(!L.length)return '';return `<p class="empty" style="font-size:12.5px">${g?'Tap Get and the sheet goes in by itself. ':''}${o?'For the others, tap Open PDF and save the file. Then tap Add saved PDFs and pick them all together. The app puts each one in its place.':''}</p>${o?'<div class="acts"><button type="button" class="btn sm pri" data-sk="*">Add saved PDFs</button></div>':''}`}
async function skText(file){let s=file.name||'';try{const d=await(await pvPdfLib()).getDocument({data:await file.arrayBuffer()}).promise;for(let i=1;i<=Math.min(3,d.numPages);i++)s+=' '+(await(await d.getPage(i)).getTextContent()).items.map(x=>x.str).join('')}catch(e){console.warn(e)}return s.toUpperCase().replace(/[^A-Z0-9]/g,'')}
async function skGet(t){const k=skFor(t);if(!k||!k.get)return;toast('Getting the PDF from the maker…');try{const r=await fetch(k.u);if(!r.ok)throw Error(r.status);const f=new File([await r.blob()],decodeURIComponent(k.u.split('/').pop()),{type:'application/pdf'});f.skPg=k.pg;await pvSpecFile(t,f)}catch(e){console.warn(e);toast('The maker did not send it. The PDF is opening so you can save it.');window.open(k.u,'_blank','noopener')}}
async function skFiles(L){const no=[],ok=[];for(const f of L){const s=await skText(f),k=SK.find(k=>k.id.test(s)&&skFor(k.t)===k);if(!k){no.push(f.name);continue}f.skPg=k.pg;await pvSpecFile(k.t,f);if(skHas(k.t))ok.push(k.t)}
 renderPane();if(no.length)alert(`${ok.length?`Added: ${ok.join(', ')}.\n\n`:''}These do not match a part on this job:\n${no.join('\n')}\n\nTap Add next to the part to put one in by hand.`);else toast(`${ok.length} spec sheet${ok.length===1?'':'s'} added.`)}
function skPick(){const f=document.createElement('input');f.type='file';f.multiple=true;f.accept='application/pdf,.pdf';f.style.display='none';document.body.appendChild(f);f.onchange=()=>{const L=[...f.files];f.remove();if(L.length)skFiles(L)};f.click()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sk]');if(b)b.dataset.sk==='*'?skPick():skGet(b.dataset.sk)});
