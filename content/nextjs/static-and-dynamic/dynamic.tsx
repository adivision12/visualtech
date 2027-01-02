// app/page.tsx, with cookies
import { cookies } from "next/headers";

export default async function HomePage() {
  const store = await cookies();
  const name = store.get("name")?.value ?? "you";
  const time = new Date().toLocaleTimeString("en-GB");

  return (
    <main>
      <h1>Hello {name}</h1>
      <p>Made at {time}</p>
    </main>
  );
}
