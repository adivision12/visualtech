// What a browser does with one cookie, in a few lines.
let saved = "";

export async function visit(method, path, cookie = saved) {
  const url = `http://localhost:4000${path}`;
  const headers = { cookie };
  const answer = await fetch(url, { method, headers });
  const [change] = answer.headers.getSetCookie();
  if (change) saved = change.split(";")[0];
  console.log(answer.status, await answer.text());
  return saved;
}
