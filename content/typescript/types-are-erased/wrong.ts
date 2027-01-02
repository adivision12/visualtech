interface User {
  name: string;
}

class Cart {
  items: string[] = [];
}

function describe(value: unknown) {
  if (value instanceof Cart) return "a cart";
  if (value instanceof User) return "a user";
  return "something else";
}
