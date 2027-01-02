import type { Output } from "@/lib/output";
import type { Language } from "@/lib/program";

type OutputPanelProps = {
  output: Output;
  shown?: number; // how many lines the program has printed so far, or all of them
  language: Language;
};

// Python writes these three with a capital letter.
const pythonNames: Record<string, string> = { true: "True", false: "False", null: "None" };
const inLanguage = (text: string, language: Language) =>
  language === "python" ? text.replace(/"[^"]*"|\b(?:true|false|null)\b/g, (found) => pythonNames[found] ?? found) : text;

// Always under the code, but closed, because the learner may want to think first.
export function OutputPanel({ output: { input, lines }, shown = lines.length, language }: OutputPanelProps) {
  const sign = language === "python" ? "#" : "//";
  return (
    <section aria-label="Output" className="max-h-1/2 shrink-0 overflow-y-auto border-t-2 border-stage px-5 py-2">
      {input && (
        <dl className="mb-2">
          <dt className="font-semibold text-stage-muted">Input</dt>
          {input.map(([label, value]) => (
            <dd key={label} className="mt-1 leading-6 wrap-anywhere">
              <span className="text-stage-muted">{label}: </span>
              <span className="font-mono text-sm">{value}</span>
            </dd>
          ))}
        </dl>
      )}
      {/* It can be opened before React has started, and then it should stay open. */}
      <details className="group" suppressHydrationWarning>
        <summary className="-mx-2 flex min-h-11 w-fit cursor-pointer list-none items-center gap-2.5 rounded-lg px-2 font-semibold hover:bg-stage focus-visible:outline-3 focus-visible:outline-active [&::-webkit-details-marker]:hidden">
          <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 fill-active group-open:rotate-90 motion-safe:transition-transform">
            <path d="M2 0l9 6-9 6z" />
          </svg>
          <span className="group-open:hidden">Show output</span>
          <span className="hidden group-open:inline">Hide output</span>
        </summary>
        <ol className="pt-1 pb-2 font-mono text-sm leading-6">
          {lines.map(({ text, note, isError }, i) => (
            // What the program has not printed yet is there, but less bright.
            <li
              key={i}
              data-shown={i < shown || undefined}
              className={`flex flex-wrap gap-x-4 py-0.5 motion-safe:transition-opacity ${i < shown ? "" : "opacity-60"}`}
            >
              <span className={`font-bold wrap-anywhere ${isError ? "text-fail" : "text-done"}`}>{inLanguage(text, language)}</span>
              {note && (
                <span className="min-w-40 flex-1 text-stage-muted">
                  {sign} {note}
                </span>
              )}
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
