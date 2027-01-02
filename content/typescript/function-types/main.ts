export function showPrice(cents: number): string {
  return `${(cents / 100).toFixed(2)} euros`;
}

type Visit = (item: string, place: number) => void;

export function visitAll(
  items: string[],
  visit: Visit,
) {
  for (let i = 0; i < items.length; i++) {
    visit(items[i], i + 1);
  }
}

console.log(showPrice(450));

const cart = ["tea", "cup"];
visitAll(cart, (item, place) => {
  console.log(place, item);
});
visitAll(cart, (item) => console.log(item));

const bag: string[] = [];
visitAll(cart, (item) => bag.push(item));
console.log(bag.length);
