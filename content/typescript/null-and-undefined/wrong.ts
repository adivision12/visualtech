type User = { name: string; points?: number };

function double(users: User[], name: string) {
  const user = users.find((u) => u.name === name);
  return user.points * 2;
}
