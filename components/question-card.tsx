import type { Question, Questions } from "@/lib/questions";

const option = "flex min-h-12 items-center justify-center rounded-xl px-1 py-1 text-center text-sm leading-tight font-semibold min-[375px]:text-base";

type QuestionOptionsProps = { question: Question; onChoose: (option: string) => void };

// Three long words do not fit beside each other on a phone.
function answers(options: string[]) {
  const isLong = options.length > 2 && options.some((text) => text.split(" ").some((word) => word.length > 9));
  return `grid auto-cols-fr grid-flow-col gap-2 sm:gap-3 ${isLong ? "max-sm:grid-flow-row" : ""}`;
}

export function QuestionOptions({ question: { options }, onChoose }: QuestionOptionsProps) {
  return (
    <div role="group" aria-label="Your answer" className={`mt-3 ${answers(options)}`}>
      {options.map((text) => (
        <button key={text} type="button" onClick={() => onChoose(text)} className={`${option} bg-active text-on-piece shadow-[0_4px_0_#c47f06] hover:bg-[#ffc557] active:translate-y-0.75 active:shadow-[0_1px_0_#c47f06]`}>
          {text}
        </button>
      ))}
    </div>
  );
}

type FeedbackProps = { isRight: boolean; answer: string };

export function Feedback({ isRight, answer }: FeedbackProps) {
  return (
    <p className={`font-semibold ${isRight ? "text-accent" : ""}`}>
      {isRight ? "✓ You got it" : `Not quite. The answer is: ${answer}`}
    </p>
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
          {questions[step] && <Feedback isRight={false} answer={questions[step].answer} />}
          <p>{reasons[step]}</p>
          {step === last && <Score right={asked.length} of={asked.length} />}
        </div>
      ))}
    </>
  );
}

function QuestionRoom({ text, options }: Question) {
  return (
    <div aria-hidden="true" className="invisible">
      <p className="max-w-[65ch] font-semibold">{text}</p>
      <div className={`mt-3 pb-1 ${answers(options)}`}>
        {options.map((text) => (
          <span key={text} className={option}>
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
