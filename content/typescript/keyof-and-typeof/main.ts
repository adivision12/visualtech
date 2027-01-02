const prices = { tea: 3, coffee: 4, cake: 6 };

type Prices = typeof prices;
type Item = keyof Prices;

function priceOf(item: Item) {
  return prices[item];
}
console.log(priceOf("coffee"));

function get<T, K extends keyof T>(
  obj: T,
  key: K,
): T[K] {
  return obj[key];
}

const user = { name: "Asha", age: 20 };
const name = get(user, "name");
const age = get(user, "age");
console.log(name.toUpperCase(), age + 1);
