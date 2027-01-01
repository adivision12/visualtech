import type { ReactNode } from "react";
import { PlayerLayout, StageCaption } from "@/components/player-layout";
import type { ListStep } from "./linked-list";
import { ListView } from "./list-view";

type ListPanelsProps = {
  steps: ListStep[];
  index: number;
  children: ReactNode; // the player controls
};

export function ListPanels({ steps, index, children }: ListPanelsProps) {
  const step = steps[index];
  const { result, reason, method, line, variables } = step;
  return (
    <PlayerLayout
      stage={
        <>
          <StageCaption>{result}</StageCaption>
          <ListView step={step} />
        </>
      }
      {...{ result, reason, variables }}
      code={method.lines}
      allReasons={steps.map(({ reason }) => reason)}
      activeLine={line}
      section={method.section}
      allVariables={steps.map(({ variables }) => variables)}
    >
      {children}
    </PlayerLayout>
  );
}
