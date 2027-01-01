export type Answered = { question: string; answer: string };

export function QuestionsList({ items }: { items: Answered[] }) {
  return (
    <section aria-labelledby="questions" className="mx-auto grid w-full max-w-7xl gap-x-14 gap-y-6 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:py-20">
      <h2 id="questions" className="text-3xl font-semibold sm:text-4xl">
        Questions
      </h2>
      <div className="border-b border-line">
        {items.map(({ question, answer }) => (
          <details key={question} className="group border-t border-line">
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-4 py-3 text-lg font-medium hover:text-accent [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="text-2xl leading-none text-accent group-open:rotate-45 motion-safe:transition-transform">
                +
              </span>
              {question}
            </summary>
            <p className="max-w-[65ch] pb-5 pl-8 text-muted">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
