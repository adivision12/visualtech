import { useState } from "react";

const turns = [
  <Player name="Asha" />,
  <Player name="Ben" />,
  <Player name="Cara" key="cara" />,
  <p>Pause</p>,
];

export default function App() {
  const [turn, setTurn] = useState(0);
  const next = () => setTurn((turn + 1) % 4);
  return (
    <main>
      {turns[turn]}
      <button onClick={next}>Next</button>
    </main>
  );
}

function Player({ name }) {
  const [points, setPoints] = useState(0);
  console.log(name, points);
  const add = () => setPoints(points + 1);
  return (
    <button onClick={add}>{name}: {points}</button>
  );
}
