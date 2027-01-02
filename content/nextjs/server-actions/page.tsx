// app/reviews/page.tsx
import { getReviews } from "@/lib/reviews";
import { addReview } from "./actions";

export default async function Page() {
  const reviews = await getReviews();
  return (
    <main>
      <h1>Reviews</h1>
      <ul>
        {reviews.map(({ id, text }) => (
          <li key={id}>{text}</li>
        ))}
      </ul>
      <form action={addReview}>
        <input name="text" placeholder="Your review" />
        <button>Send</button>
      </form>
    </main>
  );
}
