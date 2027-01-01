import { useMemo, type ReactNode } from "react";
import { PlayerLayout } from "@/components/player-layout";
import { Stage } from "@/features/stage/stage";
import { BucketsView } from "./buckets-view";
import { describeStep, toScenes } from "./scenes";
import type { SortAlgorithm, SortStep } from "./step";
import { TreeView } from "./tree-view";

type SortPanelsProps = {
  code: string[];
  algorithm: SortAlgorithm;
  steps: SortStep[];
  index: number;
  children: ReactNode; // the player controls
};

export function SortPanels({ code, algorithm, steps, index, children }: SortPanelsProps) {
  const { showTree } = algorithm;
  const step = steps[index];
  const scenes = useMemo(() => toScenes(steps), [steps]);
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
      result={describeStep(step)}
      reason={step.reason}
      allReasons={steps.map(({ reason }) => reason)}
      code={code}
      activeLine={step.line}
      variables={step.variables}
      allVariables={steps.map(({ variables }) => variables)}
    >
      {children}
    </PlayerLayout>
  );
}
