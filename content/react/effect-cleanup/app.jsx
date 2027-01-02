import { useEffect, useState } from "react";
const messy = []; // only so that this demo can end

export default function App() {
  const [song, setSong] = useState("Jazz");
  useEffect(() => () => messy.forEach(clearInterval), []);
  return (
    <main>
      {song && <Radio song={song} />}
      <div className="row">
        <button onClick={() => setSong("Rock")}>Rock</button>
        <button onClick={() => setSong("")}>Off</button>
      </div>
    </main>
  );
}

function Radio({ song }) {
  useEffect(() => {
    const play = () => console.log("messy", song);
    messy.push(setInterval(play, 2000));
  }, [song]);

  useEffect(() => {
    const play = () => console.log("tidy", song);
    const id = setInterval(play, 2000);
    return () => clearInterval(id);
  }, [song]);
  return <h1>Playing {song}</h1>;
}
