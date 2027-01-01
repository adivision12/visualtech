import { useId, type ReactNode, type Ref } from "react";

type TextFieldProps = {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  help?: string;
  ref?: Ref<HTMLInputElement>;
  children?: ReactNode; // shown right after the error, such as a fix button
};

export function TextField({
  name,
  label,
  value,
  onChange,
  error,
  help,
  ref,
  children,
}: TextFieldProps) {
  // Next.js can keep the previous page hidden in the document, so a fixed id
  // could match an input on another lesson.
  const id = useId();
  const describedBy = [error && `${id}-error`, help && `${id}-help`]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        name={name}
        type="text"
        required
        autoComplete="off"
        enterKeyHint="go"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className="mt-2 block h-12 w-full rounded-xl border-2 border-line bg-surface px-3 text-lg tabular-nums aria-invalid:border-error"
      />
      {error && (
        <p id={`${id}-error`} className="mt-2 font-medium text-error">
          {error}
        </p>
      )}
      {children}
      {help && (
        <p id={`${id}-help`} className="mt-2 text-muted">
          {help}
        </p>
      )}
    </div>
  );
}
