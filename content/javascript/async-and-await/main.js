async function show() {
  console.log("A");
  const x = await "B";
  console.log(x);
}

show();
console.log("C");
