import { useState } from "react";

export default function App() {
  const [cups, setCups] = useState(1);
  console.log("App", cups);
  return (
    <main>
      <h1>Tea shop</h1>
      <input placeholder="Your name" />
      <Order cups={cups} />
      <button onClick={() => setCups(cups + 1)}>
        More
      </button>
    </main>
  );
}

function Order({ cups }) {
  console.log("Order", cups);
  return <p>Cups: {cups}</p>;
}
