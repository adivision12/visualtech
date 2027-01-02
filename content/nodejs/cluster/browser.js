// Every visit opens a new connection.
export async function visit(method, path) {
  const answer = await fetch(`http://localhost:4000${path}`, {
    method,
    headers: { connection: "close" },
  });
  console.log(await answer.text());
}
