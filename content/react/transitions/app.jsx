import { memo, useState, useTransition } from "react";

export default function App() {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();
  const type = ({ target }) => {
    setText(target.value);
    startTransition(() => setSearch(target.value));
  };
  return (
    <main>
      <input placeholder="Order" value={text} onChange={type} />
      {isPending && <p className="loading">Searching…</p>}
      <Orders find={search} />
    </main>
  );
}

const ids = Array.from({ length: 300 }, (_, i) => `${i}`);
const Orders = memo(function Orders({ find }) {
  if (!find) return <p>Type a number up to 299</p>;
  console.log("list for", find);
  return ids.map((id) => <Row key={id} id={id} find={find} />);
});
function Row({ id, find }) {
  const end = performance.now() + 2;
  while (performance.now() < end); // slow on purpose
  return id === find && <p>Order {id} is on its way</p>;
}
