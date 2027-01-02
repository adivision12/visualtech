import type { ReactNode } from "react";
import { PlayerLayout, StageCaption } from "@/components/player-layout";
import type { Quiz } from "@/lib/use-lesson-player";
import type { ListStep } from "./linked-list";
import { ListView } from "./list-view";

type ListPanelsProps = {
  steps: ListStep[];
  index: number;
  quiz?: Quiz;
  tabs?: ReactNode; // the chapters
  children: ReactNode; // the player controls
};

export function ListPanels({ steps, index, quiz, tabs, children }: ListPanelsProps) {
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
      {...{ result, reason, variables, quiz, tabs }}
      code={method.lines}
      codeRoom={Math.max(...steps.map(({ method }) => method.lines.length))}
      allReasons={steps.map(({ reason }) => reason)}
      activeLine={line}
      section={method.section}
      allVariables={steps.map(({ variables }) => variables)}
    >
      {children}
    </PlayerLayout>
  );
}
