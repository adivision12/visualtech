import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  const [note, setNote] = useState("No cups yet");
  console.log("render with", count);

  const addPack = () => {
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setNote("Pack added");
    console.log("end of click");
  };
  return (
    <main>
      <h1>Cups: {count}</h1>
      <p>{note}</p>
      <button onClick={addPack}>Add 3 cups</button>
    </main>
  );
}
