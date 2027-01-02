import { showPrice, visitAll } from "./main.ts";

showPrice("450");

const total: number = showPrice(450);

function print(
  item: string,
  place: number,
  all: string[],
) {
  console.log(item, place, all.length);
}
visitAll(["tea", "cup"], print);
