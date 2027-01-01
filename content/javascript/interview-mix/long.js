console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve()
  .then(() => console.log("C"))
  .then(() => console.log("E"));
new Promise((done) => {
  console.log("D");
  done();
});
console.log("F");
