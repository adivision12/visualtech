import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  console.log("render", count);

  const addThree = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    console.log("after set", count);
    const later = () => console.log("later", count);
    setTimeout(later, 1000);
  };
  return (
    <main>
      <h1>Count: {count}</h1>
      <button onClick={addThree}>Add three</button>
    </main>
  );
}
