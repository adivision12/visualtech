import { setPredictionMode, usePredictionMode } from "@/lib/use-prediction-mode";

// Above the picture, so it is seen before the first question.
export function PredictionSwitch() {
  const isOn = usePredictionMode();
  return (
    <label title="Pauses so you can guess the next step" className="flex min-h-11 w-fit cursor-pointer items-center gap-2.5 px-1">
      <input type="checkbox" checked={isOn} onChange={(event) => setPredictionMode(event.target.checked)} className="size-4.5 shrink-0 accent-accent" />
      <span className="leading-snug">
        <span className="font-medium">Prediction mode</span>
        <span className="sr-only text-muted @3xl:not-sr-only @3xl:ml-2">Pauses so you can guess the next step</span>
      </span>
    </label>
  );
}
