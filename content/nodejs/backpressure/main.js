import { once } from "node:events";
import { Readable, Writable } from "node:stream";
import { pipeline } from "node:stream/promises";

const pages = [1, 2, 3, 4, 5, 6];
const openSlowDisk = () =>
  new Writable({
    objectMode: true, // count pages, not bytes
    highWaterMark: 3,
    write: (page, _, done) => setTimeout(done, 50),
  });

const first = openSlowDisk();
for (const page of pages) {
  console.log(page, first.write(page));
}
console.log("in memory:", first.writableLength);

const second = openSlowDisk();
for (const page of pages) {
  const hasRoom = second.write(page);
  if (!hasRoom) {
    console.log("full after", page);
    await once(second, "drain");
    console.log("drain");
  }
}

await pipeline(Readable.from(pages), openSlowDisk());
console.log("pipeline done");
