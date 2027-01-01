import type { DsaContent } from "@/lib/dsa-content";
import type { Output } from "@/lib/output";
import { CodePanel } from "./code-panel";

// The first page of a DSA lesson: the code, how it works and what it costs.
export function AlgorithmFront({ code, how, costs, output }: Pick<DsaContent, "code" | "how" | "costs"> & { output?: Output }) {
  return (
    <div className="mt-6 grid items-start gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="min-w-0 overflow-clip rounded-xl bg-stage-deep">
        <CodePanel lines={code} output={output} />
      </div>
      <div className="flex flex-col gap-8">
        <section>
          <h2 className="text-2xl font-semibold">How it works</h2>
          <ol className="mt-4 space-y-4 text-lg">
            {how.map((step, index) => (
              <li key={step} className="flex gap-4">
                <span aria-hidden="true" className="number">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </section>
        <section>
          <h2 className="text-2xl font-semibold">Cost</h2>
          <dl className="mt-3 space-y-4">
            {costs.map(([label, value, meaning]) => (
              <div key={label}>
                <dt className="text-lg">
                  {label}: <span className="font-bold text-accent">{value}</span>
                </dt>
                <dd className="text-muted">{meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
