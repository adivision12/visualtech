import { useState } from "react";

export default function App() {
  console.log("App renders");
  return (
    <main>
      <h1>Shop</h1>
      <Counter />
    </main>
  );
}

function Counter() {
  const [count, setCount] = useState(0);
  console.log("Counter renders", count);
  return (
    <div className="row">
      <p>In cart: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Add
      </button>
    </div>
  );
}
