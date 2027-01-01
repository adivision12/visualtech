import { setPredictionMode, usePredictionMode } from "@/lib/use-prediction-mode";

// Above the picture, so it is seen before the first question.
export function PredictionSwitch() {
  const isOn = usePredictionMode();
  return (
    <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={isOn}
        onChange={(event) => setPredictionMode(event.target.checked)}
        className="size-5 shrink-0 accent-accent"
      />
      <span className="leading-snug">
        <span className="font-semibold">Prediction mode</span>{" "}
        <span className="text-muted max-sm:block">Pauses so you can guess the next step</span>
      </span>
    </label>
  );
}
