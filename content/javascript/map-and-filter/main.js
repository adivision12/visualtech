const prices = [5, 20, 30];
const big = prices.filter((n) => n > 10);
const half = big.map((n) => n / 2);

console.log(half.join(" "));
console.log(prices.length);
