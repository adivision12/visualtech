import {
  startTransition, useOptimistic, useState,
} from "react";
const save = (name) => new Promise((answer) => {
  setTimeout(() => answer(name !== "cake"), 1500);
}); // the server has no cake

export default function App() {
  const [cart, setCart] = useState([]);
  const [error, setError] = useState("");
  const [shown, addShown] = useOptimistic(cart,
    (now, name) => [...now, `${name} (saving)`]);
  const add = (name) => startTransition(async () => {
    addShown(name);
    const isSaved = await save(name);
    console.log(name, isSaved ? "is saved" : "is refused");
    startTransition(() => {
      if (isSaved) setCart((now) => [...now, name]);
      setError(isSaved ? "" : `No ${name} left`);
    });
  });
  return (
    <main>
      <ul>{shown.map((name, i) => <li key={i}>{name}</li>)}</ul>
      <button onClick={() => add("tea")}>Add tea</button>
      <button onClick={() => add("cake")}>Add cake</button>
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
