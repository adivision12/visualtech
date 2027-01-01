Promise.resolve()
  .then(() => { throw new Error("no"); })
  .then(() => console.log("B"))
  .catch((error) => console.log(error.message))
  .then(() => console.log("C"));
