import { useState } from "react";

export default function App() {
  const [likes, setLikes] = useState(0);
  const save = () => console.log("saved", likes);
  return (
    <main>
      <p>Likes: {likes}</p>
      <div className="row">
        <button onClick={save()}>Wrong</button>
        <button onClick={save}>Right</button>
        <Like onLike={() => setLikes(likes + 1)} />
      </div>
    </main>
  );
}

function Like({ onLike }) {
  return <button onClick={onLike}>Like</button>;
}
