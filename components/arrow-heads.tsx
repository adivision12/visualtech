const fills = {
  line: "fill-stage-line",
  trail: "fill-active",
  done: "fill-done",
  ink: "fill-stage-ink",
  pointer: "fill-pointer",
};

// The arrowheads every drawing uses, once per page. A line picks one by its id.
export function ArrowHeads() {
  return (
    <svg aria-hidden="true" className="absolute size-0">
      <defs>
        {Object.entries(fills).map(([name, fill]) => (
          <marker key={name} id={`arrow-${name}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" className={fill} />
          </marker>
        ))}
      </defs>
    </svg>
  );
}
