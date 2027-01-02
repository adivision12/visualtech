import { useState } from "react";

export default function App() {
  const [likes, setLikes] = useState(0);
  console.log("App");
  const like = () => setLikes(likes + 1);
  return (
    <main>
      <Title text="Beach" />
      <p>{likes > 1 ? "Popular" : "New"}</p>
      <button onClick={like}>Like</button>
      <Comments />
    </main>
  );
}

function Title({ text }) {
  console.log("Title");
  return <h1>{text}</h1>;
}

function Comments() {
  const [open, setOpen] = useState(false);
  console.log("Comments");
  const toggle = () => setOpen(!open);
  const label = open ? "Hide all" : "Show all";
  return <button onClick={toggle}>{label}</button>;
}
