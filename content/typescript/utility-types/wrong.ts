type User = {
  id: number;
  name: string;
  password: string;
};
type Card = Pick<User, "id" | "name">;

function show(card: Card) {
  return card.name + card.password;
}

type Status = "open" | "paid" | "sent";

const labels: Record<Status, string> = {
  open: "Open",
  paid: "Paid",
};
