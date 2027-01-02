type User = {
  name: string;
  age: number;
  tags: string[];
};

type Touched<T> = { [K in keyof T]: boolean };

const touched: Touched<User> = {
  name: true, age: false,
};

type ItemOf<T> = T extends (infer I)[] ? I : T;
type Search<T> = { [K in keyof T]?: ItemOf<T[K]> };
const search: Search<User> = { tags: ["tea"] };
