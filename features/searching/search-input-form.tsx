"use client";

import { useRef, useState } from "react";
import { TextField } from "@/components/text-field";
import {
  MAX_VALUES,
  parseSearchInput,
  type SearchInputErrors,
} from "./parse-search-input";

type SearchInputFormProps = {
  initialValues: number[];
  initialTarget: number;
  onSearch: (values: number[], target: number) => void;
};

export function SearchInputForm({
  initialValues,
  initialTarget,
  onSearch,
}: SearchInputFormProps) {
  const [valuesText, setValuesText] = useState(initialValues.join(", "));
  const [targetText, setTargetText] = useState(String(initialTarget));
  const [errors, setErrors] = useState<SearchInputErrors>({});
  const [sortedText, setSortedText] = useState<string>();
  const valuesRef = useRef<HTMLInputElement>(null);
  const targetRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = parseSearchInput(valuesText, targetText);

    if (result.ok) {
      setErrors({});
      setSortedText(undefined);
      onSearch(result.values, result.target);
      return;
    }

    setErrors(result.errors);
    setSortedText(result.sortedText);
    (result.errors.values ? valuesRef : targetRef).current?.focus();
  }

  function changeValues(text: string) {
    setValuesText(text);
    setErrors((current) => ({ ...current, values: undefined }));
    setSortedText(undefined);
  }

  function changeTarget(text: string) {
    setTargetText(text);
    setErrors((current) => ({ ...current, target: undefined }));
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-label="Your own search"
      className="mt-5 grid items-start gap-5 sm:grid-cols-[minmax(0,1fr)_9rem_auto]"
    >
      <TextField
        ref={valuesRef}
        name="values"
        label="Sorted array"
        value={valuesText}
        onChange={changeValues}
        error={errors.values}
        help={`Up to ${MAX_VALUES} whole numbers, separated by commas or spaces.`}
      >
        {sortedText && (
          <button
            type="button"
            onClick={() => {
              changeValues(sortedText);
              valuesRef.current?.focus();
            }}
            className="mt-1 py-2 font-medium underline underline-offset-4"
          >
            Sort it for me
          </button>
        )}
      </TextField>
      <TextField
        ref={targetRef}
        name="target"
        label="Number to find"
        value={targetText}
        onChange={changeTarget}
        error={errors.target}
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
