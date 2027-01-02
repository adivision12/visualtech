import { useState } from "react";
import { Boundary } from "./boundary.jsx";

export default function App() {
  return (
    <main>
      <Cart />
      <Boundary><Reviews /></Boundary>
    </main>
  );
}

function Cart() {
  const [count, setCount] = useState(0);
  const pay = () => { throw new Error("No card"); };
  return (
    <div className="row">
      <p>In cart: {count}</p>
      <button onClick={() => setCount(count + 1)}>Add</button>
      <button onClick={pay}>Pay</button>
    </div>
  );
}

function Reviews() {
  const [list, setList] = useState(["Good tea"]);
  const load = () => setList(null); // a bad answer
  return <button onClick={load}>Reviews: {list.length}</button>;
}
