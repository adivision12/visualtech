import { useState } from "react";

const newTask = (id) => ({ id, status: "open" });

export default function App() {
  const [list, setList] = useState([newTask(1)]);
  console.log("render", list.length);
  const push = () => {
    list.push(newTask(list.length + 1));
    setList(list);
    console.log("list has", list.length);
  };
  const add = () =>
    setList([...list, newTask(list.length + 1)]);
  const finish = () =>
    setList(list.with(0,
      { ...list[0], status: "done" }));
  return (
    <main>
      {list.map(({ id, status }) => (
        <p key={id}>Task {id}: {status}</p>
      ))}
      <div className="row">
        <button onClick={push}>Push</button>
        <button onClick={add}>Add</button>
        <button onClick={finish}>Finish</button>
      </div>
    </main>
  );
}
