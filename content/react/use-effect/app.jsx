import { useEffect, useState } from "react";

export default function App() {
  const [likes, setLikes] = useState(0);
  const [follows, setFollows] = useState(false);
  console.log("render");

  useEffect(() => console.log("effect 1"));
  useEffect(() => console.log("effect 2"), []);
  useEffect(() => {
    document.title = `♥ ${likes}`;
    console.log("effect 3");
  }, [likes]);

  const like = () => setLikes(likes + 1);
  return (
    <main>
      <h1>Likes: {likes}</h1>
      <div className="row">
        <button onClick={like}>Like</button>
        <button onClick={() => setFollows(!follows)}>
          {follows ? "Following" : "Follow"}
        </button>
      </div>
    </main>
  );
}
