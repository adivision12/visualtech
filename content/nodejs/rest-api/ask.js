const headers = { "Content-Type": "application/json" };

export async function ask(method, path, data) {
  const url = `http://localhost:4000${path}`;
  const body = JSON.stringify(data);
  const answer = await fetch(url, { method, headers, body });
  console.log(answer.status, await answer.text());
}
