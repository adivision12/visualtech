type User = {
  name: string;
  age: number;
  tags: string[];
};

type Touched<T> = { [K in keyof T]: boolean };
type Loose<T> = { [K in keyof T]?: T[K] };

const touched: Touched<User> = {
  name: true, age: false, tags: false,
};
const some: Loose<User> = { age: 20 };
console.log(touched.name, some.age);

type ItemOf<T> = T extends (infer I)[] ? I : T;
type Tag = ItemOf<string[]>;
type Age = ItemOf<number>;
type Both = ItemOf<string[] | number>;

type Search<T> = { [K in keyof T]?: ItemOf<T[K]> };
const search: Search<User> = { tags: "tea" };
console.log(search.tags);
