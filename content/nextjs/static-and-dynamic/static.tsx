// app/page.tsx
export default function HomePage() {
  const time = new Date().toLocaleTimeString("en-GB");

  return (
    <main>
      <h1>Hello</h1>
      <p>Made at {time}</p>
    </main>
  );
}
