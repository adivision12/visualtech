import timers from "node:timers/promises";

function work(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {} // the thread is busy
}

async function reportAtOnce() {
  work(500);
  console.log("report 1 done");
}

async function reportInPieces() {
  for (let piece = 1; piece <= 5; piece++) {
    work(100);
    await timers.setImmediate(); // others may go
  }
  console.log("report 2 done");
}

setTimeout(() => console.log("hello Asha"), 100);
await reportAtOnce();
await timers.setTimeout(50);

setTimeout(() => console.log("hello Ben"), 150);
await reportInPieces();
