console.log("A");

Promise.resolve()
  .then(() => { throw new Error("no"); })
  .then(() => console.log("B"));
