import type { Question, Questions } from "@/lib/questions";

// The answers stand beside the question where there is room.
export const asks = "flex flex-wrap items-center gap-x-5 gap-y-2.5 *:first:flex-[1_1_16rem] *:last:grow";

const option = "flex min-h-11 items-center justify-center rounded-lg border border-accent px-1 py-1 text-center sm:px-4 text-sm leading-tight font-semibold min-[375px]:text-base";

type QuestionOptionsProps = { question: Question; onChoose: (option: string) => void };

// Three long words do not fit beside each other on a phone.
function answers(options: string[]) {
  const isLong = options.length > 2 && options.some((text) => text.split(" ").some((word) => word.length > 9));
  return `grid auto-cols-fr grid-flow-col gap-2 sm:gap-3 ${isLong ? "max-sm:grid-flow-row" : ""}`;
}

export function QuestionOptions({ question: { options }, onChoose }: QuestionOptionsProps) {
  return (
    <div role="group" aria-label="Your answer" className={answers(options)}>
      {options.map((text) => (
        <button key={text} type="button" onClick={() => onChoose(text)} className={`${option} bg-tint text-accent hover:bg-accent hover:text-on-accent`}>
          {text}
        </button>
      ))}
    </div>
  );
}

type FeedbackProps = { isRight: boolean; answer: string };

export function Feedback({ isRight, answer }: FeedbackProps) {
  return (
    <strong className={`font-semibold ${isRight ? "text-accent" : ""}`}>
      {isRight ? "✓ You got it. " : `Not quite. The answer is: ${answer}. `}
    </strong>
  );
}

export function Score({ right, of }: { right: number; of: number }) {
  return (
    <p className="font-semibold text-accent">
      You predicted {right} of {of} right.
    </p>
  );
}

// Takes the same room as everything a quiz can show, so the buttons do not move.
export function QuizRoom({ questions, reasons }: { questions: Questions; reasons: string[] }) {
  const asked = Object.entries(questions);
  const last = reasons.length - 1;
  if (asked.length === 0) return null;
  return (
    <>
      {asked.map(([step, question]) => (
        <QuestionRoom key={step} {...question} />
      ))}
      {[...new Set([...asked.map(([step]) => Number(step)), last])].map((step) => (
        <div key={step} aria-hidden="true" className="invisible max-w-[65ch]">
          <p>
            {questions[step] && <Feedback isRight={false} answer={questions[step].answer} />}
            {reasons[step]}
          </p>
          {step === last && <Score right={asked.length} of={asked.length} />}
        </div>
      ))}
    </>
  );
}

function QuestionRoom({ text, options }: Question) {
  return (
    // On a phone it may take more, because the text stands at the bottom of the screen and grows upwards.
    <div aria-hidden="true" className={`invisible max-sm:hidden ${asks}`}>
      <p className="max-w-[65ch] font-semibold">{text}</p>
      <div className={answers(options)}>
        {options.map((text) => (
          <span key={text} className={option}>
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
