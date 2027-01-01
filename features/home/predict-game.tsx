"use client";

import Link from "next/link";
import { useState } from "react";
import { Guide } from "@/components/guide";

type Round = { picture: React.ReactNode; question: string; options: string[]; answer: string; why: string; lesson: { title: string; href: string } };

const code = "whitespace-pre-wrap rounded-lg bg-stage-deep px-4 py-4 font-mono text-[0.8125rem] leading-7 sm:px-5 sm:text-base sm:leading-8";

function Blocks({ values, active }: { values: (string | number)[]; active: number[] }) {
  return (
    <div className="flex justify-center gap-2 sm:gap-3">
      {values.map((value, i) => (
        <span key={i} className="h-13 w-13 sm:h-16 sm:w-16">
          <span className={`piece text-xl sm:text-2xl ${active.includes(i) ? "piece-active" : "piece-idle"}`}>{value}</span>
        </span>
      ))}
    </div>
  );
}

function Servers() {
  return (
    <div className="flex justify-center gap-3 sm:gap-5">
      {["Server 1", "Server 2", "Server 3"].map((name, i) => (
        <span key={name} className="h-20 w-22 sm:w-28">
          <span className={`piece flex-col px-1 text-sm sm:text-base ${i === 1 ? "piece-down" : "piece-done"}`}>
            {name}
            <span className="text-xs font-medium sm:text-sm">{i === 1 ? "stopped" : "healthy"}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

const rounds: Round[] = [
  {
    picture: <Blocks values={[4, 7, 2, 9, 5]} active={[1, 2]} />,
    question: "Bubble sort puts small numbers first. It looks at 7 and 2. What does it do?",
    options: ["Swap them", "Keep them"],
    answer: "Swap them",
    why: "7 is bigger and stands on the left, so the two change places.",
    lesson: { title: "Bubble sort", href: "/dsa/fundamentals/bubble-sort" },
  },
  {
    picture: (
      <pre className={code}>
        {'setTimeout(() => console.log("A"), 0);\nconsole.log("B");'}
      </pre>
    ),
    question: "The timer waits 0 ms. Which letter prints first?",
    options: ["A", "B"],
    answer: "B",
    why: "A timer always waits in a queue until the running code is finished, even with 0 ms.",
    lesson: { title: "Event loop", href: "/javascript/advanced/event-loop" },
  },
  {
    picture: <Servers />,
    question: "Server 2 stops. Where does the load balancer send the next request?",
    options: ["To server 2, it waits", "To server 1 or 3"],
    answer: "To server 1 or 3",
    why: "The load balancer checks who is healthy. Nobody using the app notices.",
    lesson: { title: "Load balancer", href: "/system-design/basics/load-balancer" },
  },
];

// Three small questions, one for each subject. This is how every lesson feels.
export function PredictGame() {
  const [round, setRound] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const { picture, question, options, answer, why, lesson } = rounds[round];
  const given = answers[round];
  const isRight = given === answer;
  const isLast = round === rounds.length - 1;
  const score = answers.filter((text, i) => text === rounds[i].answer).length;

  return (
    <div className="stage-floor min-w-0 rounded-xl p-5 sm:p-8">
      <p className="text-stage-muted">
        Question {round + 1} of {rounds.length}
      </p>
      <div className="mt-4 flex min-h-30 flex-col justify-center">{picture}</div>
      <div className="mt-5 flex items-start gap-3 border-t border-stage-line/40 pt-5">
        <Guide key={given ?? round} />
        {/* The longest text of all rounds keeps the room, so the buttons do not move. */}
        <div className="grid min-w-0 flex-1 pt-0.5 *:[grid-area:1/1] sm:text-lg">
          {rounds.flatMap((each) => [each.question, `Not this time: ${each.answer}. ${each.why}`]).map((text) => (
            <p key={text} aria-hidden="true" className="invisible">
              {text}
            </p>
          ))}
          <p role="status">
            {given === undefined ? (
              question
            ) : (
              <>
                <strong>{isRight ? "Yes! " : `Not this time: ${answer}. `}</strong>
                {why}
              </>
            )}
          </p>
        </div>
      </div>
      <div className="mt-5 min-h-25 sm:min-h-13">
        {given === undefined ? (
          <div role="group" aria-label="Your answer" className="grid grid-cols-2 gap-3">
            {options.map((text) => (
              <button
                key={text}
                type="button"
                onClick={() => setAnswers([...answers, text])}
                className="min-h-12 rounded-lg border border-stage-line px-2 py-1.5 leading-tight font-medium hover:border-active hover:bg-active/15"
              >
                {text}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex min-h-12 flex-wrap items-center gap-x-6 gap-y-2">
            {isLast ? (
              <>
                <p className="font-semibold">
                  {score} of {rounds.length} right.
                </p>
                <button type="button" onClick={() => { setRound(0); setAnswers([]); }} className="min-h-11 font-semibold underline underline-offset-4">
                  Play again
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setRound(round + 1)} className="min-h-11 rounded-lg bg-active px-5 font-medium text-on-piece hover:bg-[#85a8ff]">
                Next question
              </button>
            )}
            <Link href={lesson.href} className="inline-block py-2 font-semibold underline underline-offset-4">
              Lesson: {lesson.title}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
