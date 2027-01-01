const load = (name, ms) =>
  new Promise((done) => {
    setTimeout(() => {
      console.log(name);
      done();
    }, ms);
  });

async function run() {
  const a = load("A", 300);
  const b = load("B", 200);
  await a;
  await b;
  console.log("end");
}

run();
