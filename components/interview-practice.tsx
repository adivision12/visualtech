"use client";

import Link from "next/link";
import { useState } from "react";

export type PracticeQuestion = { question: string; answer: string; title: string; href: string };

// One question after the other, in a new order each time. The answer stays closed until you want it.
export function InterviewPractice({ questions }: { questions: PracticeQuestion[] }) {
  const [order, setOrder] = useState<number[]>([]);
  const [place, setPlace] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const start = () => {
    setOrder(shuffled(questions.length));
    setPlace(0);
    setIsOpen(false);
  };
  const next = () => {
    if (place + 1 === order.length) return start();
    setPlace(place + 1);
    setIsOpen(false);
  };

  if (order.length === 0) {
    return (
      <div className="stage-floor rounded-xl p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">Practise like in an interview</h2>
        <p className="mt-2 max-w-[60ch] text-stage-muted">You get one question at a time. Say your answer out loud, and then compare it with ours.</p>
        <button type="button" onClick={start} className="button button-main mt-6">
          Ask me a question
        </button>
      </div>
    );
  }

  const { question, answer, title, href } = questions[order[place]];
  return (
    <div className="stage-floor rounded-xl p-6 sm:p-8">
      <p className="text-sm text-stage-muted">
        Question {place + 1} of {order.length}
      </p>
      <h2 className="mt-2 max-w-[40ch] text-2xl leading-snug font-semibold" aria-live="polite">
        {question}
      </h2>
      {isOpen && (
        <>
          <p className="mt-4 max-w-[65ch] text-lg leading-relaxed">{answer}</p>
          <p className="mt-3 text-stage-muted">
            See it move:{" "}
            <Link href={href} className="text-stage-ink underline underline-offset-4">
              {title}
            </Link>
          </p>
        </>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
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
