import type { useStepPlayer } from "@/lib/use-step-player";

type PlayerControlsProps = Pick<
  ReturnType<typeof useStepPlayer>,
  "index" | "isAtEnd" | "isPlaying" | "goTo" | "togglePlay" | "speed" | "setSpeed"
> & { stepCount: number };

const speeds = [1, 1.5, 2, 0.5];

const small =
  "flex h-12 items-center justify-center rounded-xl border-2 border-line font-semibold hover:bg-soft disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent";

export function PlayerControls({
  index,
  stepCount,
  isAtEnd,
  isPlaying,
  goTo,
  togglePlay,
  speed,
  setSpeed,
}: PlayerControlsProps) {
  const nextSpeed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
  return (
    <div>
      <label className="flex items-center gap-4">
        <span className="shrink-0 font-medium tabular-nums">
          Step {index + 1} of {stepCount}
        </span>
        <input
          type="range"
          min={1}
          max={stepCount}
          value={index + 1}
          onChange={(event) => goTo(Number(event.target.value) - 1)}
          className="h-6 min-w-0 flex-1 accent-accent"
        />
      </label>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" className={`${small} flex-1`} disabled={index === 0} onClick={() => goTo(index - 1)}>
          Back
        </button>
        <button type="button" className="button button-main flex-1" onClick={togglePlay}>
          {isPlaying ? "Pause" : isAtEnd ? "Replay" : "Play"}
        </button>
        <button type="button" className={`${small} flex-1`} disabled={isAtEnd} onClick={() => goTo(index + 1)}>
          Next
        </button>
        <button
          type="button"
          className={`${small} w-14 shrink-0 tabular-nums`}
          aria-label={`Speed ${speed}, change to ${nextSpeed}`}
          onClick={() => setSpeed(nextSpeed)}
        >
          {speed}×
        </button>
      </div>
    </div>
  );
}
