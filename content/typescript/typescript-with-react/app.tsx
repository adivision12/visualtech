import { useState, type ReactNode } from "react";

type CardProps = {
  title: string;
  children: ReactNode;
};
function Card({ title, children }: CardProps) {
  return <div><h2>{title}</h2>{children}</div>;
}

type User = { name: string };

export default function App() {
  const [text, setText] = useState("");
  const [user, setUser] = useState<User | null>(null);

  return (
    <Card title="Who are you?">
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button onClick={() => setUser({ name: text })}>
        Save
      </button>
      <p>{user?.name ?? "Nobody"}</p>
    </Card>
  );
}
