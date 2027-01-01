const load = (name, ms) =>
  new Promise((done) => {
    setTimeout(() => {
      console.log(name);
      done();
    }, ms);
  });

async function run() {
  await Promise.race([load("A", 300), load("B", 200)]);
  console.log("end");
}

run();
