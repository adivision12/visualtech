const load = (name, ms) =>
  new Promise((done) => {
    setTimeout(() => {
      console.log(name);
      done();
    }, ms);
  });

async function run() {
  await load("A", 300);
  await load("B", 200);
  console.log("end");
}

run();
