import { Revision } from "@/components/revision";
import { lessonLinks } from "@/lib/paths";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Revise today",
  description: "Finished lessons come back after 1, 3, 7 and 21 days, just before you forget them.",
  path: "/revise",
});

export default function RevisePage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="text-4xl font-semibold text-balance sm:text-5xl">Revise today</h1>
      <p className="mt-4 max-w-[60ch] text-lg text-muted">
        Finished lessons come back after 1, 3, 7 and 21 days. Open one, think before each step, and say whether you remember it.
      </p>
      <Revision lessons={lessonLinks} />
      <p className="mt-12 text-muted">Your progress is saved in this browser only. Nothing is sent to us.</p>
    </main>
  );
}
