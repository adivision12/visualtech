export default function App() {
  const title = <h1>Inbox</h1>;
  console.log(typeof title);

  const badge = <Badge count={2} />;
  console.log("badge is ready");

  const look = () => {
    console.log(typeof title.type);
    console.log(typeof badge.type);
  };
  return (
    <main>
      {title}
      {badge}
      <button onClick={look}>Look inside</button>
    </main>
  );
}

function Badge({ count }) {
  console.log("Badge runs");
  return <p>{count} new</p>;
}
