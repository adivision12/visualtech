import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-20 text-center">
      <h1 className="text-4xl font-semibold sm:text-5xl">Nothing at this index</h1>
      <p className="mt-3 max-w-[40ch] text-lg text-muted">This page does not exist, or it has moved. Search for a lesson at the top, or start again from home.</p>
      <Link href="/" className="button button-main mt-8">
        Go to the home page
      </Link>
    </main>
  );
}
