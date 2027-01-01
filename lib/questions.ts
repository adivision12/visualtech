// A question before something happens: the learner says what comes next, then sees it.
export type Question = {
  text: string;
  options: string[];
  answer: string; // one of the options
  bubble?: string; // what the picture says meanwhile. Without it, the step before stays on screen
};

// By the index of the step that shows the answer.
export type Questions = Record<number, Question>;

const MOST = 4; // more would feel like an exam

type Option = string | number;

// Equal options become one, and numbers are put in order so their place tells nothing.
// Gives nothing when there is no real choice left, which the learner's own input can cause.
export function ask(text: string, options: Option[], answer: Option): Question | undefined {
  const different = [...new Set(options)];
  if (different.length < 2) return undefined;
  if (different.every((option) => typeof option === "number")) different.sort((a, b) => Number(a) - Number(b));
  return { text, options: different.map(String), answer: String(answer) };
}

// Keeps a few questions, spread over the whole run.
export function pickQuestions(all: [step: number, question: Question][]): Questions {
  if (all.length <= MOST) return Object.fromEntries(all);
  const picked = Array.from({ length: MOST }, (_, i) => Math.round((i * (all.length - 1)) / (MOST - 1)));
  // The same answer every time would be dull, so let in one that is different.
  const answerOf = (i: number) => all[i][1].answer;
  if (picked.every((i) => answerOf(i) === answerOf(picked[0]))) {
    const other = all.findIndex((_, i) => answerOf(i) !== answerOf(picked[0]));
    if (other >= 0) picked[picked.findIndex((i) => i > other)] = other;
  }
  return Object.fromEntries(picked.map((i) => all[i]));
}

// For steps that carry their own question. When there are enough, the first one is
// left out, so the learner sees an example before the first question.
export function collectQuestions(steps: { ask?: Question }[]): Questions {
  const all = steps.flatMap(({ ask }, i): [number, Question][] => (ask && i > 0 ? [[i, ask]] : []));
  const rest = all.slice(1);
  const isVaried = (list: typeof all) => new Set(list.map(([, { answer }]) => answer)).size > 1;
  return pickQuestions(rest.length > 1 && (isVaried(rest) || !isVaried(all)) ? rest : all);
}
