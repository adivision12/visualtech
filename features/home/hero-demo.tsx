"use client";

import { useState } from "react";
import { Stage } from "@/features/stage/stage";
import { useStepPlayer } from "@/lib/use-step-player";
import type { HomeDemo } from "./demos";

// The real lesson drawings, playing on the home page.
export function HeroDemo({ demos }: { demos: HomeDemo[] }) {
  const [chosen, setChosen] = useState(0);
  return (
    <div>
      <div role="group" aria-label="Choose an example" className="mb-5 flex justify-center gap-1 sm:gap-2">
        {demos.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === chosen}
            onClick={() => setChosen(i)}
            className="min-h-11 rounded-xl px-2.5 text-sm font-semibold whitespace-nowrap text-stage-muted sm:px-4 sm:text-base hover:text-stage-ink aria-pressed:bg-stage-ink aria-pressed:text-stage"
          >
            {name}
          </button>
        ))}
      </div>
      <Demo key={chosen} scenes={demos[chosen].scenes} />
    </div>
  );
}

function Demo({ scenes }: Pick<HomeDemo, "scenes">) {
  const { index, isAtEnd, isPlaying, togglePlay } = useStepPlayer(scenes.length, 1700, true);
  return (
    <>
      <div className="min-h-88">
        <Stage scenes={scenes} index={index} />
      </div>
      <div className="mt-2 flex justify-center">
        <button type="button" onClick={togglePlay} className="min-h-11 rounded-xl border-2 border-stage-line px-6 font-semibold hover:bg-stage-deep">
          {isPlaying ? "Pause" : isAtEnd ? "Replay" : "Play"}
        </button>
      </div>
    </>
  );
}
