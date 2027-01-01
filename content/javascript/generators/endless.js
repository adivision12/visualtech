function* ids() {
  let id = 1;
  while (true) yield id++;
}

const it = ids();
console.log(it.next().value);
console.log(it.next().value);
console.log(it.next().value);
