import { useEffect, useState } from "react";
import { load } from "./server.js";

export default function App() {
  const [user, setUser] = useState("Asha");
  const [unsafe, setUnsafe] = useState("loading");
  const [safe, setSafe] = useState("loading");

  useEffect(() => {
    let ignore = false;
    load(user).then((photos) => {
      console.log(photos);
      setUnsafe(photos);
      if (!ignore) setSafe(photos);
    });
    return () => { ignore = true; };
  }, [user]);

  return (
    <main>
      <h1>{user}</h1>
      <p>Unsafe: {unsafe}</p>
      <p>Safe: {safe}</p>
      <div className="row">
        <button onClick={() => setUser("Asha")}>Asha</button>
        <button onClick={() => setUser("Ben")}>Ben</button>
      </div>
    </main>
  );
}
