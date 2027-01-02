import { useMemo, type ReactNode } from "react";
import { PlayerLayout } from "@/components/player-layout";
import { Stage } from "@/features/stage/stage";
import { outputOf } from "./output";
import { toScenes } from "./scenes";
import type { Quiz } from "@/lib/use-lesson-player";
import type { Step } from "./step";

type SearchPanelsProps = {
  code: string[];
  values: number[];
  target: number;
  steps: Step[];
  index: number;
  answerAt: number; // the step that gives the answer
  quiz?: Quiz;
  tabs?: ReactNode; // the chapters
  children: ReactNode; // the player controls
};

export function SearchPanels({ code, values, target, steps, index, answerAt, quiz, tabs, children }: SearchPanelsProps) {
  const { kind, low, high, mid, line, reason } = steps[index];
  const scenes = useMemo(() => toScenes(values, target, steps), [values, target, steps]);

  return (
    <PlayerLayout
      stage={<Stage scenes={scenes} index={index} />}
      result={scenes[index].bubble}
      reason={reason}
      quiz={quiz}
      tabs={tabs}
      allReasons={steps.map(({ reason }) => reason)}
      code={code}
      activeLine={line}
      output={outputOf(values, target, steps[answerAt])}
      shownOutput={index >= answerAt ? 1 : 0}
      allVariables={[{ target, low: 10, high: 10, mid: "none" }]}
      variables={kind === "note" ? {} : { target, low, high, mid }}
    >
      {children}
    </PlayerLayout>
  );
}
