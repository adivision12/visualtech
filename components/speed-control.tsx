import { useId } from "react";
import { chooseSpeed, speeds, useSpeed } from "@/lib/use-speed";

export function SpeedControl() {
  const speed = useSpeed();
  const name = useId();
  return (
    <fieldset className="flex min-w-0 flex-[1_1_17rem] items-center rounded-xl bg-soft p-1">
      <legend className="sr-only">Speed</legend>
      <span aria-hidden="true" className="px-1 text-xs font-medium text-muted min-[375px]:px-2 min-[375px]:text-sm">
        Speed
      </span>
      {speeds.map((option) => (
        <label
          key={option}
          className="flex h-10 flex-auto cursor-pointer items-center justify-center rounded-lg px-0.5 text-xs font-semibold min-[375px]:px-1 min-[375px]:text-sm text-muted tabular-nums outline-offset-2 outline-accent hover:text-ink has-checked:bg-surface has-checked:text-ink has-focus-visible:outline-3"
        >
          <input
            type="radio"
            name={name}
            checked={option === speed}
            onChange={() => chooseSpeed(option)}
            className="sr-only"
          />
          {option}×
        </label>
      ))}
    </fieldset>
  );
}
