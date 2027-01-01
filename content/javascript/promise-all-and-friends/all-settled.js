const load = (name, ms) =>
  new Promise((done) => setTimeout(done, ms, name));
const fail = (name, ms) =>
  new Promise((_, stop) => setTimeout(stop, ms, name));

async function run() {
  const a = load("A", 200);
  const b = fail("B", 100);
  const c = load("C", 300);
  try {
    const x = await Promise.allSettled([a, b, c]);
    console.log(x.length);
  } catch (name) {
    console.log("no " + name);
  }
}

run();
