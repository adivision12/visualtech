import { useState } from "react";
import { Catch } from "./catch.jsx"; // shows an error

export default function App() {
  const [isVip, setVip] = useState(true);
  return (
    <main>
      <Catch><Wrong isVip={isVip} /></Catch>
      <Right isVip={isVip} />
      <button onClick={() => setVip(!isVip)}>VIP on/off</button>
    </main>
  );
}

function Wrong({ isVip }) {
  let points = 0;
  if (isVip) [points] = useState(100);
  const [name] = useState("Asha");
  console.log("name is", name);
  return <p>Wrong: {name}, {points} points</p>;
}

function Right({ isVip }) {
  const [points] = useState(100);
  const [name] = useState("Asha");
  return <p>Right: {name}, {isVip ? points : 0} points</p>;
}
