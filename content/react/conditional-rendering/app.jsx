import { useState } from "react";

export default function App() {
  const [items, setItems] = useState([]);
  const add = () => setItems([...items, "Milk"]);
  const pay = () => setItems([]);
  console.log("value:", items.length && "shown");
  return (
    <main>
      <h1>Cart</h1>
      {items.length === 0 ? (
        <p>Nothing here yet</p>
      ) : (
        <p>Milk: {items.length}</p>
      )}
      {items.length && <p>Free delivery</p>}
      <button onClick={add}>Add milk</button>
      {items.length > 0 && (
        <button onClick={pay}>Pay</button>
      )}
    </main>
  );
}
