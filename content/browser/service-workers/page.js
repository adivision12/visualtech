const workers = navigator.serviceWorker;

await workers.register("/sw.js");
await workers.ready; // one version is active now

console.log("worker:", workers.controller !== null);
