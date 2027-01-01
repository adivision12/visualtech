import { useMemo, type ReactNode } from "react";
import { PlayerLayout } from "@/components/player-layout";
import { Stage } from "@/features/stage/stage";
import { toScenes } from "./scenes";
import type { Step } from "./step";

type SearchPanelsProps = {
  code: string[];
  values: number[];
  target: number;
  steps: Step[];
  index: number;
  children: ReactNode; // the player controls
};

export function SearchPanels({ code, values, target, steps, index, children }: SearchPanelsProps) {
  const { kind, low, high, mid, line, reason } = steps[index];
  const scenes = useMemo(() => toScenes(values, target, steps), [values, target, steps]);

  return (
    <PlayerLayout
      stage={<Stage scenes={scenes} index={index} />}
      result={scenes[index].bubble}
      reason={reason}
      allReasons={steps.map(({ reason }) => reason)}
      code={code}
      activeLine={line}
      allVariables={[{ target, low: 10, high: 10, mid: "none" }]}
      variables={kind === "note" ? {} : { target, low, high, mid }}
    >
      {children}
    </PlayerLayout>
  );
}
