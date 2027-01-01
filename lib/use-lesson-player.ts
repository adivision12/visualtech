import { useState } from "react";
import type { Question, Questions } from "./questions";
import { usePredictionMode } from "./use-prediction-mode";
import { useSpeed } from "./use-speed";
import { useStepPlayer, type Delay } from "./use-step-player";

export type Quiz = {
  all: Questions;
  question?: Question; // waiting for an answer
  feedback?: { isRight: boolean; answer: string }; // on the step that shows the answer
  score?: { right: number; of: number }; // at the end
  choose: (option: string) => void;
};

const none: Questions = {};
const SKIPPED = "";

// Plays the steps of a lesson at the speed the learner chose, and waits at questions.
export function useLessonPlayer(stepCount: number, delay: Delay, startPlaying = false, questions = none) {
  const speed = useSpeed();
  const isOn = usePredictionMode();
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const isWaitingAt = (step: number) => isOn && step in questions && !(step in answers);

  const player = useStepPlayer(
    stepCount,
    (index) => (typeof delay === "function" ? delay(index) : delay) / speed,
    startPlaying,
    isWaitingAt,
  );
  const { index, isAtEnd } = player;
  const isWaiting = isWaitingAt(index);
  const question = questions[index];
  const answer = answers[index];
  const choose = (option: string) => setAnswers((current) => ({ ...current, [index]: option }));

  const given = Object.entries(answers).filter(([, option]) => option !== SKIPPED);
  const quiz: Quiz | undefined =
    Object.keys(questions).length > 0
      ? {
          all: isOn ? questions : none,
          question: isWaiting ? question : undefined,
          feedback: isOn && question && answer ? { isRight: answer === question.answer, answer: question.answer } : undefined,
          score:
            isOn && isAtEnd && !isWaiting && given.length > 0
              ? { right: given.filter(([step, option]) => questions[Number(step)]?.answer === option).length, of: given.length }
              : undefined,
          choose,
        }
      : undefined;

  return {
    ...player,
    // The step to draw. Until the answer is given, nothing may give it away.
    shownIndex: isWaiting && !question.bubble ? index - 1 : index,
    isWaiting,
    quiz,
    skip: () => choose(SKIPPED),
    togglePlay() {
      if (isWaiting) choose(SKIPPED);
      if (isWaiting && isAtEnd) return;
      if (isAtEnd) setAnswers({}); // a replay asks again
      player.togglePlay();
    },
    playFromStart() {
      setAnswers({});
      player.playFromStart();
    },
    // For new steps, such as the learner's own input.
    restart() {
      setAnswers({});
      player.goTo(0);
    },
  };
}
