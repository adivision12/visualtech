const prices = [5, 20, 10];
const top = prices.reduce((max, n) => (n > max ? n : max), 0);

console.log(top);
