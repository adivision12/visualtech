import type { useLessonPlayer } from "@/lib/use-lesson-player";
import { SpeedControl } from "./speed-control";

type PlayerControlsProps = Pick<
  ReturnType<typeof useLessonPlayer>,
  "index" | "isAtEnd" | "isPlaying" | "goTo" | "togglePlay" | "isWaiting" | "skip"
> & { stepCount: number };

const small =
  "flex h-12 items-center justify-center rounded-xl border border-line font-semibold hover:bg-soft disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent";

export function PlayerControls({
  index,
  stepCount,
  isAtEnd,
  isPlaying,
  goTo,
  togglePlay,
  isWaiting,
  skip,
}: PlayerControlsProps) {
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
          className="h-9 min-w-0 flex-1 accent-accent"
        />
      </label>
      {/* Side by side where there is room, otherwise the speed goes below. */}
      <div className="mt-2 flex flex-wrap gap-3">
        <div className="grid flex-[1_1_15rem] grid-cols-3 gap-3">
          <button type="button" className={small} disabled={index === 0} onClick={() => goTo(index - 1)}>
            Back
          </button>
          <button type="button" className={isWaiting ? small : "button button-main h-12 rounded-xl px-2!"} onClick={togglePlay}>
            {isPlaying ? "Pause" : isAtEnd && !isWaiting ? "Replay" : "Play"}
          </button>
          <button type="button" className={small} disabled={isAtEnd && !isWaiting} onClick={() => (isWaiting ? skip() : goTo(index + 1))}>
            {isWaiting ? "Skip" : "Next"}
          </button>
        </div>
        <SpeedControl />
      </div>
    </div>
  );
}
