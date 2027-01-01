"use client";

import { useRef, useState } from "react";
import { TextField } from "@/components/text-field";
import type { Input, TraceLesson } from "./lesson";
import { formatField, helpFor, parseField } from "./parse-field";

type TraceFormProps = { lesson: TraceLesson; onRun: (input: Input) => void };

// Builds the form from the lesson's input description.
export function TraceForm({ lesson, onRun }: TraceFormProps) {
  const fields = Object.entries(lesson.input);
  const formRef = useRef<HTMLFormElement>(null);
  const [texts, setTexts] = useState(() =>
    Object.fromEntries(fields.map(([name, field]) => [name, formatField(field)])),
  );
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = fields.map(([name, field]) => [name, parseField(field, texts[name])] as const);
    const input = Object.fromEntries(parsed.map(([name, { value }]) => [name, value]));
    const problems = Object.fromEntries(parsed.map(([name, { error }]) => [name, error]));

    // Only check the inputs together once each one is fine by itself.
    if (!Object.values(problems).some(Boolean)) {
      problems[fields[0][0]] = lesson.check?.(input);
    }
    setErrors(problems);
    const wrong = fields.find(([name]) => problems[name]);
    if (wrong) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${wrong[0]}"]`)?.focus();
    } else {
      onRun(input);
    }
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      aria-label="Your own input"
      className="mt-5 flex flex-wrap items-start gap-5"
    >
      {fields.map(([name, field]) => (
        <div key={name} className={field.kind === "number" ? "w-full sm:w-44" : "min-w-0 flex-[1_1_14rem]"}>
          <TextField
            name={name}
            label={field.label}
            value={texts[name]}
            onChange={(value) => {
              setTexts((current) => ({ ...current, [name]: value }));
              setErrors({});
            }}
            error={errors[name]}
            help={helpFor(field)}
          />
        </div>
      ))}
      <button
        type="submit"
        className="button button-main max-sm:w-full sm:mt-8"
      >
        Show steps
      </button>
    </form>
  );
}
