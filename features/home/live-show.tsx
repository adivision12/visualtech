"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Guide } from "@/components/guide";
import { JsPicture, pictureHeight } from "@/features/javascript/js-picture";
import type { JsStep } from "@/features/javascript/step";
import { Stage } from "@/features/stage/stage";
import { SystemDiagram } from "@/features/system/system-diagram";
import { createTourLayout } from "@/features/tour/layout";
import { TourPicture } from "@/features/tour/tour-picture";
import { useStepPlayer } from "@/lib/use-step-player";
import { useWidth } from "@/lib/use-width";
import type { Show } from "./shows";

type LiveShowProps = { shows: Show[]; hrefs: Record<string, string> };

// Real lessons that play by themselves, with a sentence that says why each step happens.
export function LiveShow({ shows, hrefs }: LiveShowProps) {
  const [chosen, setChosen] = useState(0);
  const show = shows[chosen];
  return (
    <div className="stage-floor min-w-0 overflow-clip rounded-xl">
      <div role="group" aria-label="Choose an example" className="flex border-b border-stage-line/40 px-2 max-[359px]:px-1 sm:px-4">
        {shows.map(({ slug, name }, i) => (
          <button
            key={slug}
            type="button"
            aria-pressed={i === chosen}
            onClick={() => setChosen(i)}
            className="-mb-px min-h-12 border-b-2 border-transparent px-2.5 text-sm font-medium whitespace-nowrap text-stage-muted outline-offset-[-4px]! hover:text-stage-ink aria-pressed:border-active aria-pressed:text-stage-ink max-[359px]:px-1.5 max-[359px]:text-[0.8125rem] sm:px-4"
          >
            {name}
          </button>
        ))}
      </div>
      <Playing key={show.slug} show={show} href={hrefs[show.slug]} />
    </div>
  );
}

// Long enough to read the sentence and to see the movement.
const timeFor = (text: string) => 1500 + text.length * 28;

function Playing({ show, href }: { show: Show; href: string }) {
  const { says, name } = show;
  const { index, isAtEnd, isPlaying, togglePlay } = useStepPlayer(says.length, (i) => timeFor(says[i]), true);
  return (
    <>
      <div className="flex min-h-88 flex-col justify-center px-4 pt-4 sm:px-6">
        {show.kind === "stage" && <Stage scenes={show.scenes} index={index} />}
        {show.kind === "system" && <SystemDiagram {...show.lesson} displays={show.displays} step={show.steps[index]} stepKey={index} />}
        {show.kind === "js" && <JsShow steps={show.steps} index={index} />}
        {show.kind === "tour" && <TourShow panels={show.panels} steps={show.steps} index={index} />}
      </div>
      <div className="mt-4 flex items-start gap-3 border-t border-stage-line/40 px-4 pt-4 sm:px-6">
        <Guide key={index} />
        {/* All sentences share one place, so the longest one decides the height. */}
        <div className="grid min-w-0 flex-1 pt-1">
          {says.map((text, i) => (
            <p key={i} aria-hidden={i !== index} className={`[grid-area:1/1] ${i === index ? "" : "invisible"}`}>
              {text}
            </p>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
        <button type="button" onClick={togglePlay} className="min-h-11 rounded-lg border border-stage-line px-5 font-medium hover:bg-stage-deep">
          {isPlaying ? "Pause" : isAtEnd ? "Replay" : "Play"}
        </button>
        <Link href={href} className="inline-block py-2 font-medium underline underline-offset-4">
          <span className="sr-only">{name}: </span>Open this lesson
        </Link>
      </div>
    </>
  );
}

function JsShow({ steps, index }: { steps: JsStep[]; index: number }) {
  const [measure, width] = useWidth();
  const height = useMemo(() => pictureHeight(steps, width || 300), [steps, width]);
  return (
    <div ref={measure} className="w-full" style={{ minHeight: height }}>
      {width > 0 && <JsPicture steps={steps} index={index} width={width} />}
    </div>
  );
}

function TourShow({ panels, steps, index }: Omit<Extract<Show, { kind: "tour" }>, "kind" | "slug" | "name" | "says"> & { index: number }) {
  const [measure, width] = useWidth();
  const height = useMemo(() => createTourLayout(panels, steps, width || 300).height, [panels, steps, width]);
  return (
    <div ref={measure} className="w-full" style={{ minHeight: height }}>
      {width > 0 && <TourPicture panels={panels} steps={steps} index={index} width={width} />}
    </div>
  );
}
