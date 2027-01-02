import { memo, useCallback, useMemo, useState } from "react";

const Product = memo(function Product({ item, onAdd }) {
  console.log(item.name, "renders");
  return <button onClick={onAdd}>{item.name}</button>;
});

const jam = { name: "jam" };

export default function App() {
  const [count, setCount] = useState(0);
  const tea = useMemo(() => ({ name: "tea" }), []);
  const add = useCallback(() => setCount((n) => n + 1), []);
  return (
    <main>
      <h1>In cart: {count}</h1>
      <div className="row">
        <Product item={tea} onAdd={add} />
        <Product item={{ name: "milk" }} onAdd={add} />
        <Product
          item={jam}
          onAdd={() => setCount((n) => n + 1)}
        />
      </div>
    </main>
  );
}
