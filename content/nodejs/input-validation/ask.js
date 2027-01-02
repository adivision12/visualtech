const method = "POST";
const headers = { "Content-Type": "application/json" };

export async function ask(path, data) {
  const url = `http://localhost:4000${path}`;
  const body = JSON.stringify(data);
  const answer = await fetch(url, { method, headers, body });
  const { errors, name, isAdmin } = await answer.json();
  if (!errors) console.log(name, "is admin:", isAdmin);
  errors?.forEach((text) => console.log(answer.status, text));
}
