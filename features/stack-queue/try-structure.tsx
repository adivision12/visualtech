"use client";

import { useReducer, useRef, useState } from "react";
import { TextField } from "@/components/text-field";
import { describeNumberProblem } from "@/lib/parse-numbers";
import { StructurePanels } from "./structure-panels";
import {
  applyAction,
  createState,
  structures,
  type Action,
  type State,
  type StructureName,
} from "./structures";

export function TryStructure({ name, code }: { name: StructureName; code: string[] }) {
  const { addName, removeName } = structures[name];
  const [state, dispatch] = useReducer(
    (current: State, action: Action) => applyAction(name, current, action, code),
    name,
    () => createState(name, code),
  );
  const [text, setText] = useState("7");
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();
    const problem = value === "" ? "Enter a number to add." : describeNumberProblem(value);
    setError(problem);
    if (!problem) dispatch({ type: "add", value: Number(value) });
    // Selected text is replaced by typing, so adding several numbers is quick.
    inputRef.current?.select();
  }

  return (
    <>
      <div className="mt-5 flex flex-wrap items-start gap-x-8 gap-y-5">
        <form noValidate onSubmit={handleSubmit} className="flex items-start gap-3 max-sm:w-full">
          <div className="min-w-0 flex-1 sm:w-40 sm:flex-none">
            <TextField
              ref={inputRef}
              name="value"
              label="Number to add"
              value={text}
              onChange={(newText) => {
                setText(newText);
                setError(undefined);
              }}
              error={error}
            />
          </div>
          <button
            type="submit"
            className="button button-main mt-8"
          >
            {addName}
          </button>
        </form>
        <div className="flex gap-3 max-sm:w-full max-sm:*:flex-auto sm:mt-8">
          <button type="button" className="button" onClick={() => dispatch({ type: "remove" })}>
            {removeName}
          </button>
          <button type="button" className="button" onClick={() => dispatch({ type: "peek" })}>
            Peek
          </button>
          <button type="button" className="button" onClick={() => dispatch({ type: "reset" })}>
            Start again
          </button>
        </div>
      </div>

      <StructurePanels name={name} code={code} state={state} />
    </>
  );
}
