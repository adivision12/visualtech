new Promise((done) => {
  console.log("A");
  done();
}).then(() => console.log("C"));

console.log("B");
