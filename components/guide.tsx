// The sign of our voice: the three bars of the logo. With a new `key` its bars grow again.
export function Guide({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`guide flex h-8 w-8 shrink-0 items-end justify-center gap-0.75 rounded-md bg-active/15 pb-2 ${className}`}>
      <span className="h-2 w-1 origin-bottom rounded-[1px] bg-active/60" />
      <span className="h-4 w-1 origin-bottom rounded-[1px] bg-active [animation-delay:60ms]" />
      <span className="h-3 w-1 origin-bottom rounded-[1px] bg-active/80 [animation-delay:120ms]" />
    </span>
  );
}
