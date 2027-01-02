import { useMemo, type ReactNode } from "react";
import { PlayerLayout } from "@/components/player-layout";
import { Stage } from "@/features/stage/stage";
import type { Quiz } from "@/lib/use-lesson-player";
import { BucketsView } from "./buckets-view";
import { describeStep, outputOf, toScenes } from "./scenes";
import type { SortAlgorithm, SortStep } from "./step";
import { TreeView } from "./tree-view";

type SortPanelsProps = {
  code: string[];
  algorithm: SortAlgorithm;
  steps: SortStep[];
  index: number;
  answerAt: number; // the step that gives the answer
  quiz?: Quiz;
  tabs?: ReactNode; // the chapters
  children: ReactNode; // the player controls
};

export function SortPanels({ code, algorithm, steps, index, answerAt, quiz, tabs, children }: SortPanelsProps) {
  const { showTree } = algorithm;
  const step = steps[index];
  const bubble = quiz?.question?.bubble;
  const scenes = useMemo(() => {
    const all = toScenes(steps);
    return bubble ? all.with(index, { ...all[index], bubble }) : all;
  }, [steps, bubble, index]);
  // Reserve space for the fullest bucket, so the buttons never move.
  const bucketRows = Math.max(
    ...steps.flatMap(({ buckets }) => buckets?.columns.map((c) => c.values.length) ?? []),
    0,
  );

  return (
    <PlayerLayout
      stage={
        <div className="flex flex-col gap-4">
          <Stage scenes={scenes} index={index} />
          {step.buckets && <BucketsView buckets={step.buckets} rows={bucketRows} />}
          {showTree && <TreeView step={step} />}
        </div>
      }
      result={bubble ?? describeStep(step)}
      reason={step.reason}
      quiz={quiz}
      tabs={tabs}
      allReasons={steps.map(({ reason }) => reason)}
      code={code}
      activeLine={step.line}
      variables={step.variables}
      output={outputOf(steps)}
      shownOutput={index >= answerAt ? 1 : 0}
      allVariables={steps.map(({ variables }) => variables)}
    >
      {children}
    </PlayerLayout>
  );
}
