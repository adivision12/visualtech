"use client";

import Link from "next/link";
import { useState } from "react";

export type PracticeQuestion = { question: string; answer: string; title: string; href: string };

// One question after the other, in a new order each time. The answer stays closed until you want it.
export function InterviewPractice({ questions }: { questions: PracticeQuestion[] }) {
  // The page is built with the first question, and the others follow in a random order.
  const [order, setOrder] = useState<number[]>([0]);
  const [place, setPlace] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const next = () => {
    const isLast = place + 1 === questions.length;
    if (place === 0) setOrder([order[0], ...shuffled(questions.length).filter((i) => i !== order[0])]);
    if (isLast) setOrder(shuffled(questions.length));
    setPlace(isLast ? 0 : place + 1);
    setIsOpen(false);
  };

  const { question, answer, title, href } = questions[order[place]];
  return (
    // Room for a question with its answer, so the buttons stay in their place.
    <div className="stage-floor flex flex-col rounded-xl p-5 sm:min-h-118 sm:p-7">
      <div className="border-b border-stage-line/40 pb-4">
        <h2 className="text-xl font-semibold">Practise like in an interview</h2>
        <p className="mt-1 text-stage-muted">Say your answer out loud, and then compare it with ours.</p>
      </div>
      <p className="mt-5 text-sm text-stage-muted">
        Question {place + 1} of {questions.length}
      </p>
      <h3 className="mt-1 max-w-[40ch] text-2xl leading-snug font-semibold" aria-live="polite">
        {question}
      </h3>
      {isOpen && (
        <>
          <p className="mt-3 max-w-[65ch] text-lg leading-relaxed">{answer}</p>
          <p className="mt-3 text-stage-muted">
            See it move:{" "}
            <Link href={href} className="text-stage-ink underline underline-offset-4">
              {title}
            </Link>
          </p>
        </>
      )}
      <div className="mt-auto flex flex-wrap gap-3 pt-6">
        {!isOpen && (
          <button type="button" onClick={() => setIsOpen(true)} className="button button-main">
            Show the answer
          </button>
        )}
        <button type="button" onClick={next} className={isOpen ? "button button-main" : "min-h-11 rounded-lg border border-stage-line px-5 font-medium hover:bg-stage-deep"}>
          Next question
        </button>
      </div>
    </div>
  );
}

function shuffled(length: number) {
  const order = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
