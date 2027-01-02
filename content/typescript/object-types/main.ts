interface Product {
  readonly id: number;
  title: string;
  price: number;
  note?: string;
}

const tea: Product = {
  id: 1, title: "Tea", price: 4,
};
console.log(tea.note);

type Priced = { price: number };
function showPrice(item: Priced) {
  return `${item.price} euros`;
}
const ticket = { price: 12, seat: "A4" };
console.log(showPrice(tea));
console.log(showPrice(ticket));

const open: { id: number } = tea;
open.id = 9;
console.log(tea.id);
