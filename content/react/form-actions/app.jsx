import { useActionState } from "react";

async function join(before, form) {
  const name = form.get("name");
  console.log("join gets", name);
  await new Promise((done) => setTimeout(done, 1500));
  if (name.length < 3) return { error: "Too short", name };
  return { done: `Welcome, ${name}` };
}

export default function App() {
  const [result, action, isPending] = useActionState(join, {});
  return (
    <form action={action}>
      <h1>Join the club</h1>
      <input name="name" placeholder="Name"
        defaultValue={result.name} />
      <button disabled={isPending}>
        {isPending ? "Sending…" : "Send"}
      </button>
      {result.error && <p role="alert">{result.error}</p>}
      {result.done && <p>{result.done}</p>}
    </form>
  );
}
