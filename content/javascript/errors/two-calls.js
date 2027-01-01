function outer() {
  console.log("A");
  inner();
  console.log("B");
}
function inner() {
  throw new Error("no");
}

try {
  outer();
} catch (error) {
  console.log(error.message);
}
