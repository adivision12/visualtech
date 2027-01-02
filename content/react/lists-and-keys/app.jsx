import { useState } from "react";

export default function App() {
  const [ids, setIds] = useState([102, 101]);
  const [byId, setById] = useState(false);
  const add = () => setIds([ids.length + 101, ...ids]);
  return (
    <main>
      {ids.map((id, index) => (
        <Order key={byId ? id : index} id={id} />
      ))}
      <button onClick={add}>New order</button>
      <button onClick={() => setById(!byId)}>
        key: {byId ? "id" : "index"}
      </button>
    </main>
  );
}

function Order({ id }) {
  const [packed, setPacked] = useState(false);
  if (packed) console.log("packed:", id);
  const flip = () => setPacked(!packed);
  return (
    <label>
      <input type="checkbox" checked={packed} onChange={flip} />
      Order {id}
    </label>
  );
}
