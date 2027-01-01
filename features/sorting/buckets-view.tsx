import type { Buckets } from "./step";

// `rows` keeps the height fixed while the buckets fill up.
export function BucketsView({ buckets, rows }: { buckets: Buckets; rows: number }) {
  const { title, columns } = buckets;

  return (
    <div>
      <p className="font-medium text-stage-muted">{title}</p>
      <div
        className="mt-2 grid mx-auto max-w-3xl gap-0.5 sm:gap-2"
        style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
      >
        {columns.map(({ label, values, active }) => (
          <div key={label} className="text-center">
            <div
              className={`flex flex-col-reverse gap-0.5 rounded-lg border-2 border-t-0 p-0.5 transition-colors duration-[calc(300ms*var(--pace,1))] ${
                active ? "border-active bg-active/15" : "border-stage-line"
              }`}
              style={{ height: `${rows * 2 + 0.5}rem` }}
            >
              {values.map((value, index) => (
                <div
                  key={index}
                  className={`flex h-[1.875rem] shrink-0 items-center justify-center rounded-sm text-xs font-semibold tabular-nums sm:text-base ${
                    active && index === values.length - 1
                      ? "pop bg-active text-on-piece"
                      : "bg-idle text-on-piece"
                  }`}
                >
                  {value}
                </div>
              ))}
            </div>
            <div className="mt-1 text-sm text-stage-muted tabular-nums">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
