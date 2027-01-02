import { useState } from "react";

export default function App() {
  const [seats, setSeats] = useState(1);
  console.log("App", seats);
  return (
    <main>
      <Picker seats={seats} onPick={setSeats} />
      <Price seats={seats} />
    </main>
  );
}

function Picker({ seats, onPick }) {
  console.log("Picker", seats);
  const more = () => onPick(seats + 1);
  return (
    <div className="row">
      <p>Seats: {seats}</p>
      <button onClick={more}>More</button>
    </div>
  );
}

function Price({ seats }) {
  console.log("Price", seats);
  return <p>Total: {seats * 8} euro</p>;
}
