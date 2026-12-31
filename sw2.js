const BASE='/books/';
const T={woff2:'font/woff2',html:'text/html; charset=utf-8',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',svg:'image/svg+xml',pdf:'application/pdf',css:'text/css',js:'text/javascript',json:'application/json',webp:'image/webp',gif:'image/gif'};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
function getKey(n){return new Promise(ok=>{const o=indexedDB.open('lock',1);o.onupgradeneeded=()=>o.result.createObjectStore('k');o.onerror=()=>ok(null);o.onsuccess=()=>{const r=o.result.transaction('k').objectStore('k').get(n);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}})}
async function locked(why){const r=await fetch(BASE+'404.html',{cache:'no-cache'});return new Response(await r.text(),{headers:{'Content-Type':T.html,'x-why':why}})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(BASE)||/\/(sw2?\.js|keys\.json)$/.test(u.pathname))return;
 e.respondWith((async()=>{let p=u.pathname;const n=p.slice(BASE.length).split('/')[0];
  let key=await getKey(['many-roads','many-crowns','many-lights'].includes(n)?n:'home');if(!key)return locked('no saved key');
  if(!(key instanceof CryptoKey))key=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['decrypt']);if(p.endsWith('/'))p+='index.html';else if(!/\.[a-z0-9]+$/i.test(p))return Response.redirect(p+'/');
  const r=await fetch(p+'.enc',{cache:'no-cache'});if(!r.ok)return r.status===404?fetch(e.request):locked('download failed '+r.status);
  const d=new Uint8Array(await r.arrayBuffer());
  try{const out=await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},key,d.slice(12));
   return new Response(out,{headers:{'Content-Type':T[p.split('.').pop().toLowerCase()]||'application/octet-stream'}})}
  catch(x){return locked('saved key does not fit this file')}})())});
