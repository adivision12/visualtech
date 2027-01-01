"use client";

import { useMemo } from "react";
import { useWidth } from "@/lib/use-width";
import { createLayout } from "./layout.ts";
import type { Scene } from "./scene.ts";
import { SceneView } from "./scene-view";
import { trackBlocks } from "./track.ts";

// Plays a list of scenes: it measures the room it has and draws one step of them.
export function Stage({ scenes, index }: { scenes: Scene[]; index: number }) {
  const [measure, width] = useWidth();
  const blocks = useMemo(() => trackBlocks(scenes), [scenes]);
  const layout = useMemo(() => (width > 0 ? createLayout(scenes, width) : null), [scenes, width]);

  return (
    <div ref={measure} className={`w-full ${layout ? "" : "min-h-72"}`}>
      {layout && (
        <SceneView
          layout={layout.at(index)}
          previous={index > 0 ? layout.at(index - 1) : undefined}
          blocks={blocks[index]}
          previousBlocks={blocks[index - 1]}
          bubble={scenes[index].bubble}
          stepKey={index}
          size={{ width, height: layout.height }}
        />
      )}
    </div>
  );
}
