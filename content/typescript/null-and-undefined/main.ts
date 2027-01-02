type User = { name: string; points?: number };

const users: User[] = [
  { name: "Asha", points: 5 },
  { name: "Ben", points: 0 },
];

function pointsOf(name: string) {
  const user = users.find((u) => u.name === name);
  const points = user?.points;
  return points ?? "none";
}

console.log(pointsOf("Asha"));
console.log(pointsOf("Cleo"));
console.log(pointsOf("Ben"));

const cleo = users.find((u) => u.name === "Cleo");
console.log(cleo!.points);
