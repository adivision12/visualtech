export async function ask(path) {
  const url = `http://localhost:4000${path}`;
  const answer = await fetch(url);
  const { error } = await answer.json();
  console.log(answer.status, error);
}
