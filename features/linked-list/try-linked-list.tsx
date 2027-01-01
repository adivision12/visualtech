"use client";

import { useMemo, useRef, useState } from "react";
import { PlayerControls } from "@/components/player-controls";
import { TextField } from "@/components/text-field";
import { describeNumberProblem } from "@/lib/parse-numbers";
import { useLessonPlayer } from "@/lib/use-lesson-player";
import {
  createStartStep,
  deleteSteps,
  describePositionProblem,
  insertSteps,
  readList,
  readMethods,
  type LinkedListContent,
} from "./linked-list";
import { ListPanels } from "./list-panels";

export function TryLinkedList({ content: { code, example } }: { content: LinkedListContent }) {
  const methods = useMemo(() => readMethods(code), [code]);
  const createStart = () => [createStartStep(example.values, methods)];
  const [steps, setSteps] = useState(createStart);
  const [valueText, setValueText] = useState("7");
  const [positionText, setPositionText] = useState("2");
  const [errors, setErrors] = useState<{ value?: string; position?: string }>({});
  const valueRef = useRef<HTMLInputElement>(null);
  const positionRef = useRef<HTMLInputElement>(null);
  const { playFromStart, ...player } = useLessonPlayer(steps.length, 1800);
  // The last step holds the finished list, even while an earlier one is shown.
  const list = readList(steps.at(-1)!);

  function run(action: "insert" | "delete") {
    const value = valueText.trim();
    const valueProblem =
      value === "" ? "Enter a number to insert." : describeNumberProblem(value);
    const problems = {
      value: action === "insert" ? valueProblem : undefined,
      position: describePositionProblem(action, positionText, list.length),
    };
    setErrors(problems);
    if (problems.value || problems.position) {
      (problems.value ? valueRef : positionRef).current?.focus();
      return;
    }

    const position = Number(positionText);
    setSteps(
      action === "insert"
        ? insertSteps(list, position, Number(value), methods)
        : deleteSteps(list, position, methods),
    );
    playFromStart();
  }

  function startAgain() {
    setSteps(createStart());
    setErrors({});
    player.goTo(0);
  }

  return (
    <>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          run("insert");
        }}
        className="mt-5 flex flex-wrap items-start gap-x-3 gap-y-5"
      >
        <div className="min-w-0 flex-1 sm:w-36 sm:flex-none">
          <TextField
            ref={valueRef}
            name="value"
            label="Number"
            value={valueText}
            onChange={(text) => {
              setValueText(text);
              setErrors((current) => ({ ...current, value: undefined }));
            }}
            error={errors.value}
          />
        </div>
        <div className="min-w-0 flex-1 sm:w-36 sm:flex-none">
          <TextField
            ref={positionRef}
            name="position"
            label="Position"
            value={positionText}
            onChange={(text) => {
              setPositionText(text);
              setErrors((current) => ({ ...current, position: undefined }));
            }}
            error={errors.position}
          />
        </div>
        <div className="flex gap-3 max-sm:w-full max-sm:*:flex-auto sm:mt-8">
          <button
            type="submit"
            className="button button-main"
          >
            Insert
          </button>
          <button type="button" className="button" onClick={() => run("delete")}>
            Delete
          </button>
          <button type="button" className="button" onClick={startAgain}>
            Start again
          </button>
        </div>
      </form>

      <ListPanels steps={steps} index={player.index}>
        {steps.length > 1 && <PlayerControls stepCount={steps.length} {...player} />}
      </ListPanels>
    </>
  );
}
