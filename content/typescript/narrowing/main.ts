function label(price: string | number | null) {
  if (price === null) {
    return "free";
  }
  if (typeof price === "string") {
    return price.toUpperCase();
  }
  return price.toFixed(2);
}

console.log(label(null));
console.log(label("sold out"));
console.log(label(12.5));
