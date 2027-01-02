import type { useLessonPlayer } from "@/lib/use-lesson-player";
import { SpeedControl } from "./speed-control";

type PlayerControlsProps = Pick<
  ReturnType<typeof useLessonPlayer>,
  "index" | "isAtEnd" | "isPlaying" | "goTo" | "togglePlay" | "isWaiting" | "skip"
> & { stepCount: number };

const small =
  "flex h-11 items-center justify-center rounded-lg border border-line font-medium hover:bg-soft disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent";

// One row where there is room. Otherwise the slider stands above the buttons.
export function PlayerControls({ index, stepCount, isAtEnd, isPlaying, goTo, togglePlay, isWaiting, skip }: PlayerControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <label className="flex basis-full items-center gap-3 @lg:flex-1 @lg:basis-0">
        <span className="sr-only">Step</span>
        <input
          type="range"
          min={1}
          max={stepCount}
          value={index + 1}
          onChange={(event) => goTo(Number(event.target.value) - 1)}
          className="h-8 min-w-0 flex-1 accent-accent"
        />
        <span className="shrink-0 text-sm font-medium text-muted tabular-nums">
          {index + 1} / {stepCount}
        </span>
      </label>
      <div className="grid flex-1 grid-cols-3 gap-2 @lg:flex-none @lg:grid-cols-[4rem_5rem_4rem]">
        <button type="button" className={small} disabled={index === 0} onClick={() => goTo(index - 1)}>
          Back
        </button>
        <button type="button" className={isWaiting ? small : "button button-main px-2!"} onClick={togglePlay}>
          {isPlaying ? "Pause" : isAtEnd && !isWaiting ? "Replay" : "Play"}
        </button>
        <button type="button" className={small} disabled={isAtEnd && !isWaiting} onClick={() => (isWaiting ? skip() : goTo(index + 1))}>
          {isWaiting ? "Skip" : "Next"}
        </button>
      </div>
      <SpeedControl />
    </div>
  );
}
