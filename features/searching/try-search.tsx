"use client";

import { useMemo, useState } from "react";
import { PlayerControls } from "@/components/player-controls";
import { useLessonPlayer } from "@/lib/use-lesson-player";
import { createBinarySearchSteps } from "./binary-search";
import { askWhereNext } from "./questions";
import { SearchInputForm } from "./search-input-form";
import { SearchPanels } from "./search-panels";
import type { SearchContent } from "./step";

export function TrySearch({ content: { code, example } }: { content: SearchContent }) {
  const [{ values, target }, setSearch] = useState(example);
  const steps = useMemo(() => createBinarySearchSteps(values, target, code), [values, target, code]);
  const questions = useMemo(() => askWhereNext(steps, target), [steps, target]);
  const player = useLessonPlayer(steps.length, 2000, false, questions);

  return (
    <>
      <SearchInputForm
        initialValues={example.values}
        initialTarget={example.target}
        onSearch={(newValues, newTarget) => {
          setSearch({ values: newValues, target: newTarget });
          player.restart();
        }}
      />
      <SearchPanels code={code} values={values} target={target} steps={steps} index={player.shownIndex} answerAt={steps.length - 1} quiz={player.quiz}>
        <PlayerControls stepCount={steps.length} {...player} />
      </SearchPanels>
    </>
  );
}
