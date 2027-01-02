interface Product {
  readonly id: number;
  title: string;
  price: number;
  note?: string;
}

const tea: Product = { id: 1, title: "Tea" };

const cup: Product = {
  id: 2,
  title: "Cup",
  prise: 5,
};

cup.id = 7;
