import { useReducer } from "react";

function reducer(order, action) {
  console.log("reducer:", action.type);
  if (order.isPaid) return order;
  switch (action.type) {
    case "added":
      return { ...order, cups: order.cups + 1 };
    case "paid":
      return { ...order, isPaid: true };
    default:
      throw new Error("Unknown: " + action.type);
  }
}

export default function App() {
  const [order, dispatch] =
    useReducer(reducer, { cups: 0, isPaid: false });
  const add = () => dispatch({ type: "added" });
  const pay = () => dispatch({ type: "paid" });
  return (
    <main>
      <h1>Cups: {order.cups}</h1>
      <p>{order.isPaid ? "Paid" : "Open"}</p>
      <button onClick={add}>Add</button>
      <button onClick={pay}>Pay</button>
    </main>
  );
}
