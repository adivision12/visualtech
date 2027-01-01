import { CAPACITY, type Item, type State, type StructureName } from "./structures";

type ViewProps = Pick<State, "items" | "touched">;

const toneFor = (item: Item, touched: State["touched"]) =>
  item.id === touched?.id ? "piece-active" : "piece-idle";

const glide = "motion-safe:transition-transform motion-safe:duration-[calc(600ms*var(--pace,1))] motion-safe:ease-spring";

// The number that was just taken out leaves through the open end.
function Leaving({ items, touched, className }: ViewProps & { className: string }) {
  if (!touched || items.some(({ id }) => id === touched.id)) return null;
  return (
    <div key={touched.id} aria-hidden="true" className={`absolute ${className}`}>
      <div className="piece piece-active">{touched.value}</div>
    </div>
  );
}

function StackView({ items, touched }: ViewProps) {
  return (
    <div className="relative mx-auto mt-10 w-44 sm:w-52">
      <Leaving {...{ items, touched }} className="inset-x-3 -top-12 h-9 motion-safe:animate-[rise_700ms_var(--ease-spring)]" />
      <div
        role="img"
        aria-label={`Stack from top to bottom: ${items.map((i) => i.value).toReversed().join(", ") || "empty"}.`}
        className="relative rounded-b-2xl border-4 border-t-0 border-stage-line"
        style={{ height: `${CAPACITY * 2.7 + 0.75}rem` }}
      >
        {items.map((item, position) => (
          <div
            key={item.id}
            className="absolute inset-x-2 h-9"
            style={{ bottom: `${position * 2.7 + 0.5}rem` }}
          >
            <div
              className={`piece text-xl motion-safe:animate-[fall_600ms_var(--ease-spring)] ${toneFor(item, touched)}`}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>
      {items.length > 0 && (
        <div
          aria-hidden="true"
          className={`absolute right-full bottom-3 mr-3 flex h-9 items-center ${glide}`}
          style={{ transform: `translateY(${(items.length - 1) * -2.7}rem)` }}
        >
          <span className="rounded-full bg-pointer px-2.5 leading-6.5 font-semibold text-stage">top</span>
          <span className="h-0.5 w-4 bg-pointer" />
          <span className="-ml-2 size-2.5 rotate-45 border-t-3 border-r-3 border-pointer" />
        </div>
      )}
    </div>
  );
}

function QueueView({ items, touched }: ViewProps) {
  const width = `${100 / CAPACITY}%`;
  return (
    <div className="mx-auto mt-6 mb-4 max-w-2xl px-10 sm:px-16">
      <div
        role="img"
        aria-label={`Queue from front to back: ${items.map((i) => i.value).join(", ") || "empty"}.`}
        className="relative h-20 border-y-4 border-stage-line"
      >
        <Leaving {...{ items, touched }} className="inset-y-2 right-full w-10 motion-safe:animate-[exit-left_700ms_var(--ease-spring)] sm:w-14" />
        {items.map((item, position) => (
          <div
            key={item.id}
            className={`absolute inset-y-2 left-0 px-0.5 sm:px-1 ${glide}`}
            style={{ width, transform: `translateX(${position * 100}%)` }}
          >
            <div className={`piece text-xl motion-safe:animate-[enter-right_600ms_var(--ease-spring)] ${toneFor(item, touched)}`}>
              {item.value}
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="relative mt-2 h-16">
        {items.length > 0 &&
          [
            { name: "front", position: 0, line: 0 },
            { name: "back", position: items.length - 1, line: items.length === 1 ? 1 : 0 },
          ].map(({ name, position, line }) => (
            <div
              key={name}
              className={`absolute left-0 flex flex-col items-center ${glide}`}
              style={{ width, transform: `translateX(${position * 100}%)`, top: `${line * 1.75}rem` }}
            >
              {line === 0 && <span className="size-2.5 translate-y-1 rotate-45 border-t-3 border-l-3 border-pointer" />}
              <span className="rounded-full bg-pointer px-2 text-sm leading-6 font-semibold text-stage">{name}</span>
            </div>
          ))}
      </div>
    </div>
  );
}

export function StructureView({ name, state }: { name: StructureName; state: State }) {
  const View = name === "stack" ? StackView : QueueView;
  return <View items={state.items} touched={state.touched} />;
}
