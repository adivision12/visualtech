import { lazy, Suspense, useState } from "react";

// In your app: lazy(() => import("./chart.jsx"))
const Chart = lazy(async () => {
  console.log("loading chart.jsx");
  await new Promise((done) => setTimeout(done, 1500));
  console.log("chart.jsx is here");
  return { default: () => <p>Sales: 3, 5, 9 cups</p> };
});

const Loading = () => <p className="loading">Loading…</p>;

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <main>
      <h1>My shop</h1>
      <button onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? "Hide chart" : "Show chart"}
      </button>
      {isOpen && (
        <Suspense fallback={<Loading />}>
          <Chart />
        </Suspense>
      )}
    </main>
  );
}
