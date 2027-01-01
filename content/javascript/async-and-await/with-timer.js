const load = () =>
  new Promise((done) => setTimeout(() => done("tea"), 300));

async function show() {
  console.log("A");
  const x = await load();
  console.log(x);
}

show();
console.log("C");
