/* RACING SEER: 圏外でも開けるように、アプリの中身を端末に置く。
   開くときは端末の中身をすぐ使い、裏で新しい版がないか確認する。
   index.html を差しかえるだけで更新が届く（このファイルの変更は不要） */
const C='racing-seer-1',F=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(f=>fetch(new Request(f,{cache:'reload'})).then(r=>{if(!r.ok)throw f;return c.put(f,r)})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('racing-seer-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const good=t=>t.includes('<title>RACING SEER</title>')&&t.trimEnd().endsWith('</html>');
let busy=null;
function check(){return busy=busy||(async()=>{try{const r=await fetch(new Request('index.html',{cache:'no-cache'}));if(!r.ok||r.redirected)return;const t=await r.clone().text();if(!good(t))return;const c=await caches.open(C),o=await c.match('index.html');if(o&&await o.text()===t)return;await c.put('index.html',r.clone());await c.put('./',r);(await self.clients.matchAll({type:'window'})).forEach(w=>w.postMessage('new'))}catch(e){}finally{busy=null}})()}
self.addEventListener('message',e=>{if(e.data==='check')e.waitUntil(check())});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 if(q.mode==='navigate'){e.respondWith(caches.open(C).then(c=>c.match('index.html')).then(r=>r||fetch(q)));e.waitUntil(new Promise(r=>setTimeout(r,1500)).then(check));return}
 e.respondWith(caches.open(C).then(c=>c.match(q,{ignoreSearch:true})).then(r=>r||fetch(q)))});
