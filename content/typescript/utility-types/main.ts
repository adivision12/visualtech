type User = {
  id: number;
  name: string;
  password: string;
};

type Changes = Partial<User>;
type NewUser = Omit<User, "id">;
type Card = Pick<User, "id" | "name">;

const asha: User = {
  id: 1, name: "Asha", password: "x9",
};

function update(user: User, next: Changes): User {
  return { ...user, ...next };
}
const changed = update(asha, { name: "Asha K" });
console.log(changed.id, changed.name);

const card: Card = asha;
console.log(Object.keys(card).join(" "));
