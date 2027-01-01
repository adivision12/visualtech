function remember(run) {
  return (n) => {
    const seen = {};
    seen[n] ??= run(n);
    return seen[n];
  };
}
const square = remember((n) => {
  console.log("work");
  return n * n;
});

console.log(square(4));
console.log(square(4));
