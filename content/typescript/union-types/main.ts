function show(id: string | number) {
  return "No. " + id.toString();
}

console.log(show(7));
console.log(show("A7"));

type Size = "small" | "medium" | "large";

const prices = { small: 3, medium: 4, large: 5 };

function priceOf(size: Size) {
  return prices[size];
}

console.log(priceOf("medium"));
