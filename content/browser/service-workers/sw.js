const VERSION = "v1";
const files = ["/", "/page.js", "/logo.svg"];

self.addEventListener("install", (event) => {
  console.log("install", VERSION);
  const save = async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(files);
  };
  event.waitUntil(save());
});

self.addEventListener("activate", (event) => {
  console.log("activate", VERSION);
  const clean = async () => {
    const names = await caches.keys();
    const old = names.filter((name) => name !== VERSION);
    await Promise.all(old.map((name) => caches.delete(name)));
  };
  event.waitUntil(clean());
});

self.addEventListener("fetch", (event) => {
  const answer = async () =>
    (await caches.match(event.request)) ??
    fetch(event.request);
  event.respondWith(answer());
});
