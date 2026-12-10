
'use strict';

const scope = new URL(self.registration.scope);
const prefix = 'mi-control-docente-' + scope.href + '-';
const cacheName = prefix + 'G514-traslados-1';
const entries = [
  'index.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'recursos/tailwind-3.4.17.js',
  'recursos/lucide-0.468.0.js',
  'recursos/xlsx-0.20.3.js'
];
const assets = new Set(entries.map(path => new URL(path,scope).href));
const main = new URL('index.html',scope).href;

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(
    [...assets].map(url=>new Request(url,{cache:'reload'}))
  )));
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names = await caches.keys();
    await Promise.all(names.filter(name=>name.startsWith(prefix)&&name!==cacheName).map(name=>caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const {request} = event;
  if (request.method!=='GET') return;
  const url = new URL(request.url);
  url.search = '';
  const page = request.mode==='navigate' && (url.href===scope.href || url.href===main);
  if (!page && !assets.has(url.href)) return;
  event.respondWith((async()=>{
    const cache = await caches.open(cacheName);
    return await cache.match(page ? main : url.href) || fetch(request);
  })());
});

self.addEventListener('message',event=>{
  if (event.data!=='G513:estado' || !event.ports[0]) return;
  event.waitUntil((async()=>{
    const cache = await caches.open(cacheName);
    const files = await Promise.all([...assets].map(url=>cache.match(url)));
    event.ports[0].postMessage(files.every(Boolean));
  })());
});
