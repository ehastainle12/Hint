/* H-Int Mobile : fonctionnement hors connexion + réception des fichiers partagés vers l'application */
const V="hint-mobile-1.0.0-2026-12-29",FILES=["./","index.html","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("hint-mobile-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
 if(r.method==="POST"&&u.pathname.endsWith("/share-target")){e.respondWith((async()=>{try{const fd=await r.formData(),c=await caches.open("hint-shared");let n=0;for(const f of fd.getAll("files")){if(f&&f.name!==undefined){await c.put(new Request("./shared/"+encodeURIComponent(f.name||("fichier"+n))),new Response(await f.text()));n++}}return Response.redirect("./index.html?shared="+n,303)}catch(x){return Response.redirect("./index.html",303)}})());return}
 if(r.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).then(x=>{if(x&&x.ok){const cp=x.clone();caches.open(V).then(c=>c.put(r,cp))}return x}).catch(()=>caches.match("index.html"))))});
