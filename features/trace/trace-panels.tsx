import { useMemo, type ReactNode } from "react";
import { PlayerLayout } from "@/components/player-layout";
import { buildTree } from "@/features/stage/decision-tree";
import { DecisionTreeView } from "@/features/stage/decision-tree-view";
import { Stage } from "@/features/stage/stage";
import type { Quiz } from "@/lib/use-lesson-player";
import type { TraceLesson, TraceStep } from "./lesson";
import { toScenes } from "./scenes";

type TracePanelsProps = {
  lesson: Pick<TraceLesson, "code" | "tree">;
  steps: TraceStep[];
  index: number;
  quiz?: Quiz;
  children: ReactNode; // the player controls
};

export function TracePanels({ lesson, steps, index, quiz, children }: TracePanelsProps) {
  const { code, tree: treeRow } = lesson;
  const step = steps[index];
  const { scenes, tree } = useMemo(() => {
    const scenes = toScenes(steps);
    const tree = treeRow === undefined ? null : buildTree(scenes, treeRow);
    if (!tree) return { scenes, tree };
    // The path through the tree already shows this row.
    return {
      scenes: scenes.map((scene) => ({ ...scene, rows: scene.rows.toSpliced(treeRow!, 1) })),
      tree,
    };
  }, [steps, treeRow]);

  return (
    <PlayerLayout
      stage={
        <>
          <Stage scenes={scenes} index={index} />
          {tree && <DecisionTreeView tree={tree} step={index} />}
        </>
      }
      result={step.result}
      reason={step.reason}
      quiz={quiz}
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
