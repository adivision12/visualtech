"use client";

import { useMemo, useState } from "react";
import { PlayerControls } from "@/components/player-controls";
import { useLessonPlayer } from "@/lib/use-lesson-player";
import { sortAlgorithms, type SortSlug } from "./algorithms";
import { SortInputForm } from "./sort-input-form";
import { SortPanels } from "./sort-panels";
import type { SortAlgorithm, SortContent } from "./step";

export function TrySorting({ slug, content }: { slug: SortSlug; content: SortContent }) {
  const algorithm: SortAlgorithm = sortAlgorithms[slug];
  const { createSteps, checkInput } = algorithm;
  const { code, example, tryExample = example } = content;
  const [values, setValues] = useState(tryExample.values);
  const steps = useMemo(() => createSteps(values, code), [createSteps, values, code]);
  const questions = useMemo(() => algorithm.askAbout?.(steps), [algorithm, steps]);
  const player = useLessonPlayer(steps.length, 1700, false, questions);

  return (
    <>
      <SortInputForm
        initialValues={tryExample.values}
        checkInput={checkInput}
        onSort={(newValues) => {
          setValues(newValues);
          player.restart();
        }}
      />
      <SortPanels code={code} algorithm={algorithm} steps={steps} index={player.shownIndex} answerAt={steps.length - 1} quiz={player.quiz}>
        <PlayerControls stepCount={steps.length} {...player} />
      </SortPanels>
    </>
  );
}
