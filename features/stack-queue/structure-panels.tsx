import type { ReactNode } from "react";
import { PlayerLayout, StageCaption } from "@/components/player-layout";
import type { Quiz } from "@/lib/use-lesson-player";
import { StructureView } from "./structure-view";
import { structures, type State, type StructureName } from "./structures";

type StructurePanelsProps = {
  name: StructureName;
  code: string[];
  state: State;
  allReasons?: string[];
  quiz?: Quiz;
  tabs?: ReactNode; // the chapters
  children?: ReactNode; // the player controls, when there is a player
};

// Two lines, for when the learner decides what happens next.
const reservedReason = ["-".repeat(60) + " " + "-".repeat(30)];

export function StructurePanels({ name, code, state, allReasons = reservedReason, quiz, tabs, children }: StructurePanelsProps) {
  const { exitName, exitIndex } = structures[name];
  const { items, line, result, reason } = state;

  return (
    <PlayerLayout
      stage={
        <>
          <StageCaption>{result}</StageCaption>
          <StructureView name={name} state={state} />
        </>
      }
      result={result}
      reason={reason}
      allReasons={allReasons}
      quiz={quiz}
      tabs={tabs}
      code={code}
      activeLine={line}
      variables={{
        size: items.length,
        [exitName]: items[exitIndex(items)]?.value ?? null,
      }}
    >
      {children}
    </PlayerLayout>
  );
}
