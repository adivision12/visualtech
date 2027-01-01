"use client";

import { useRef, useState } from "react";
import { TextField } from "@/components/text-field";
import { parseNumberList } from "@/lib/parse-numbers";

const MAX_VALUES = 8;

type SortInputFormProps = {
  initialValues: number[];
  checkInput?: (values: number[]) => string | undefined;
  onSort: (values: number[]) => void;
};

export function SortInputForm({
  initialValues,
  checkInput,
  onSort,
}: SortInputFormProps) {
  const [text, setText] = useState(initialValues.join(", "));
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = parseNumberList(text, MAX_VALUES);
    const problem = result.error ?? checkInput?.(result.values);
    setError(problem);
    if (problem) inputRef.current?.focus();
    else onSort(result.values);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-label="Your own array"
      className="mt-5 grid items-start gap-5 sm:grid-cols-[minmax(0,1fr)_auto]"
    >
      <TextField
        ref={inputRef}
        name="values"
        label="Array to sort"
        value={text}
        onChange={(newText) => {
          setText(newText);
          setError(undefined);
        }}
        error={error}
        help={`Up to ${MAX_VALUES} whole numbers, separated by commas or spaces.`}
      />
      <button
        type="submit"
        className="button button-main sm:mt-8"
      >
        Show steps
      </button>
    </form>
  );
}
