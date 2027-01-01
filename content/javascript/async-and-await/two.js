async function show(name) {
  console.log(name + 1);
  await null;
  console.log(name + 2);
}

show("A");
show("B");
