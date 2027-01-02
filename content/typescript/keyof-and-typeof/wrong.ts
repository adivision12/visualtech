const prices = { tea: 3, coffee: 4, cake: 6 };

function priceOfAny(item: string) {
  return prices[item];
}

function priceOf(item: keyof typeof prices) {
  return prices[item];
}
priceOf("coffe");

function get<T, K extends keyof T>(obj: T, key: K) {
  return obj[key];
}
const user = { name: "Asha", age: 20 };
get(user, "city");
