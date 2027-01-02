import { useState } from "react";

export default function App() {
  const [guests, setGuests] = useState(2);
  return (
    <main>
      <Item name="plate" amount={guests} />
      <Item name="glass" amount={guests * 2} />
      <button onClick={() => setGuests(guests + 1)}>
        Add a guest
      </button>
    </main>
  );
}

function Item({ name, amount }) {
  console.log(name, amount);
  const drop = () => {
    amount = amount - 1;
    console.log(name, amount);
  };
  return (
    <div className="row">
      <p>{name}: {amount}</p>
      <button onClick={drop}>Break a {name}</button>
    </div>
  );
}
