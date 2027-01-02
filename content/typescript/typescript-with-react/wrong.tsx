import { useState, type ChangeEvent } from "react";

type CardProps = { title: string };
function Card({ title }: CardProps) {
  return <h2>{title}</h2>;
}

type User = { name: string };
const asha: User = { name: "Asha" };

export default function App() {
  const [user, setUser] = useState(null);

  function change(event) {
    console.log(event.target.value);
  }
  function typed(event: ChangeEvent<HTMLInputElement>) {
    console.log(event.target.value);
  }

  return (
    <div onClick={() => setUser(asha)}>
      <Card />
      <input onChange={change} />
      <input onChange={typed} />
    </div>
  );
}
