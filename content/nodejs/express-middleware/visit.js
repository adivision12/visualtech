// Asks the server, and gives up after one second.
export async function visit(path) {
  const url = `http://localhost:4000${path}`;
  const signal = AbortSignal.timeout(1000);
  try {
    const answer = await fetch(url, { signal });
    console.log(answer.status, await answer.text());
  } catch (error) {
    console.log(error.name);
  }
}
