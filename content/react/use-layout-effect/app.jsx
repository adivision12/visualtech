import { useEffect, useLayoutEffect } from "react";
import { useRef, useState } from "react";
import { fit } from "./fit.js";

export default function App() {
  const [isNext, setNext] = useState(false);
  return (
    <main>
      {isNext ? <Early /> : <Late />}
      <button onClick={() => setNext(true)}>Next guest</button>
    </main>
  );
}

function Late() {
  const [name, setName] = useState("Alexandra Papadopoulos");
  const badge = useRef(null);
  useEffect(() => setName(fit(badge.current)), []);
  return <h1 ref={badge}>{name}</h1>;
}

function Early() {
  const [name, setName] = useState("Maximilian Oberhausen");
  const badge = useRef(null);
  useLayoutEffect(() => setName(fit(badge.current)), []);
  return <h1 ref={badge}>{name}</h1>;
}
