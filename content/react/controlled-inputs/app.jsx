import { useState } from "react";

export default function App() {
  const [city, setCity] = useState("Rome");
  const [code, setCode] = useState("");
  console.log("App renders");

  const typeCity = (event) => {
    console.log("typed", event.target.value);
  };
  const typeCode = (event) => {
    console.log("typed", event.target.value);
    setCode(event.target.value.toUpperCase());
  };
  const clear = () => setCode("");
  return (
    <main>
      <input value={city} onChange={typeCity} />
      <input placeholder="Coupon"
        value={code} onChange={typeCode} />
      <p>Your code: {code}</p>
      <button onClick={clear}>Clear</button>
    </main>
  );
}
