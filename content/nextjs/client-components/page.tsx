// app/shoes/page.tsx
import { Fold } from "./fold";
import { LikeButton } from "./like-button";

export default function Page() {
  return (
    <main>
      <h1>Red shoes</h1>
      <LikeButton likes={12} />
      <Fold>
        <Reviews />
      </Fold>
    </main>
  );
}

async function Reviews() {
  return <p>Great shoes, says Asha</p>;
}
