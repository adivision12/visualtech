import { useState } from "react";

function useToggle() {
  const [isOn, setOn] = useState(false);
  const toggle = () => setOn(!isOn);
  return [isOn, toggle];
}

function Menu() {
  const [isOpen, toggle] = useToggle();
  console.log("Menu:", isOpen);
  const text = isOpen ? "Close menu" : "Open menu";
  return <button onClick={toggle}>{text}</button>;
}

function Lamp() {
  const [isLit, toggle] = useToggle();
  console.log("Lamp:", isLit);
  const text = isLit ? "Light off" : "Light on";
  return <button onClick={toggle}>{text}</button>;
}

export default function App() {
  return <main><Menu /><Lamp /></main>;
}
