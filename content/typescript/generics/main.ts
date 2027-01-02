export function lastTwo<T>(items: T[]): T[] {
  return items.slice(-2);
}

const prices = lastTwo([3, 5, 9]);
const names = lastTwo(["Asha", "Ben", "Cleo"]);
console.log(prices[0].toFixed(2));
console.log(names[0].toUpperCase());

type HasLength = { length: number };
export function orElse<T extends HasLength>(a: T, b: T) {
  return a.length > 0 ? a : b;
}

const typed: string = "";
const shown = orElse(typed, "no name");
const list = orElse([7, 8], [0]);
console.log(shown);
console.log(list.length);
