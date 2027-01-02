import { chooseSpeed, speeds, useSpeed } from "@/lib/use-speed";

export function SpeedControl() {
  const speed = useSpeed();
  return (
    <label className="relative flex items-center">
      <span className="sr-only">Speed</span>
      <select
        value={speed}
        onChange={(event) => chooseSpeed(speeds[event.target.selectedIndex])}
        className="h-11 cursor-pointer appearance-none rounded-lg border border-line bg-surface pr-7 pl-3 font-medium tabular-nums hover:bg-soft"
      >
        {speeds.map((option) => (
          <option key={option} value={option}>
            {option}×
          </option>
        ))}
      </select>
      <svg aria-hidden="true" viewBox="0 0 12 12" className="pointer-events-none absolute right-2.5 size-3 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 4.5L6 8l3.5-3.5" />
      </svg>
    </label>
  );
}
