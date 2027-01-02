import { lastTwo, orElse } from "./main.ts";

function lastTwoAny(items: any[]) {
  return items.slice(-2);
}
lastTwoAny([3, 5, 9])[0].toUpperCase();
lastTwo([3, 5, 9])[0].toUpperCase();

function noLimit<T>(a: T, b: T) {
  return a.length > 0 ? a : b;
}

orElse(0, 5);
