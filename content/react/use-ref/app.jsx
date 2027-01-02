import { useRef, useState } from "react";

export default function App() {
  const [shown, setShown] = useState(0);
  const box = useRef(0);
  const field = useRef(null);
  console.log("render");

  const count = () => {
    box.current = box.current + 1;
    console.log("box has", box.current);
  };
  const show = () => setShown(box.current);
  const goToField = () => {
    field.current.focus();
    console.log("focus:", document.activeElement.tagName);
  };
  return (
    <main>
      <h1>Page: {shown}</h1>
      <div className="row">
        <button onClick={count}>Count</button>
        <button onClick={show}>Show</button>
      </div>
      <input ref={field} placeholder="Your name" />
      <button onClick={goToField}>Go to field</button>
    </main>
  );
}
