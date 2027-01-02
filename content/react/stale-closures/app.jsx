import { useEffect, useState } from "react";

export default function App() {
  const [stuck, setStuck] = useState(0);
  const [fresh, setFresh] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      console.log("timer sees", stuck);
      setStuck(stuck + 1);
      setFresh((now) => now + 1);
    }, 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <main>
      <h1>Two counters</h1>
      <p>Stuck: {stuck}</p>
      <p>Fresh: {fresh}</p>
    </main>
  );
}
