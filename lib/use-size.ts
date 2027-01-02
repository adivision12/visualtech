import { useCallback, useState } from "react";

// The size an element has right now, in pixels. It is 0 until the page is laid out.
export function useSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const ref = useCallback((element: HTMLDivElement) => {
    const update = ({ width, height }: { width: number; height: number }) =>
      setSize((old) => (old.width === Math.floor(width) && old.height === Math.floor(height) ? old : { width: Math.floor(width), height: Math.floor(height) }));
    // Measured at once, so the first picture is never blank.
    update(element.getBoundingClientRect());
    const observer = new ResizeObserver(([entry]) => update(entry.contentRect));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}
