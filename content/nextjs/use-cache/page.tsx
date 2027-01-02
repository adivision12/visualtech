// app/search/page.tsx
import { Suspense } from "react";
import { search } from "./search";

type Props = { searchParams: Promise<{ q: string }> };

export default function SearchPage(props: Props) {
  return (
    <Suspense fallback={<p>Searching…</p>}>
      <Results {...props} />
    </Suspense>
  );
}

async function Results({ searchParams }: Props) {
  const { q } = await searchParams;
  const names = await search(q);

  return names.map((name) => <p key={name}>{name}</p>);
}
