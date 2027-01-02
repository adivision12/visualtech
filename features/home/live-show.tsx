"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Guide } from "@/components/guide";
import { JsPicture, pictureHeight } from "@/features/javascript/js-picture";
import { createLayout } from "@/features/stage/layout";
import { Stage } from "@/features/stage/stage";
import { createSystemLayout } from "@/features/system/layout";
import { SystemDiagram } from "@/features/system/system-diagram";
import { createTourLayout } from "@/features/tour/layout";
import { TourPicture } from "@/features/tour/tour-picture";
import { useStepPlayer } from "@/lib/use-step-player";
import { useSize } from "@/lib/use-size";
import type { Show } from "./shows";

type LiveShowProps = { shows: Show[]; hrefs: Record<string, string> };

const TALL = 400; // on a phone, a picture that is higher than this leaves out its console
const WIDE = 480; // from here on, all examples take the same room, so nothing jumps when one is chosen

function heightOf(show: Show, width: number) {
  switch (show.kind) {
    case "stage":
      return createLayout(show.scenes, width).height;
    case "system":
      return createSystemLayout(show.lesson, show.displays, width).height;
    case "js":
      return pictureHeight(show.steps, width);
    case "tour":
      return createTourLayout(show.panels, tourStepsFor(show, width), width).height;
  }
}

function tourStepsFor({ panels, steps }: Extract<Show, { kind: "tour" }>, width: number) {
  const isTall = width < WIDE && createTourLayout(panels, steps, width).height > TALL;
  return isTall ? steps.map((step) => ({ ...step, prints: [] })) : steps;
}

// Real lessons that play by themselves, with a sentence that says why each step happens.
export function LiveShow({ shows, hrefs }: LiveShowProps) {
  const [chosen, setChosen] = useState(0);
  const [measure, { width, height }] = useSize();
  const show = shows[chosen];
  // Before the width is known, the usual one of a phone and the one of a laptop keep the right room.
  const [small, large] = useMemo(() => {
    const roomAt = (width: number, some: Show[]) => Math.ceil(Math.max(...some.map((one) => heightOf(one, width))));
    if (width === 0) return [roomAt(303, [shows[0]]), roomAt(555, shows)];
    const own = roomAt(width, width < WIDE ? [show] : shows);
    return [own, own];
  }, [shows, show, width]);
  return (
    // On a laptop it fills the first window. The title and the air around it need 10rem.
    <div className="stage-floor flex min-w-0 flex-col overflow-clip rounded-xl lg:min-h-[min(100svh-10rem,38rem)]">
      <div className="flex items-center justify-between border-b border-stage-line/40 pr-5 xl:pr-6">
        <div role="group" aria-label="Choose an example" className="flex px-2 max-[359px]:px-1 sm:px-3">
          {shows.map(({ slug, name }, i) => (
            <button
              key={slug}
              type="button"
              aria-pressed={i === chosen}
              onClick={() => setChosen(i)}
              className="-mb-px min-h-12 border-b-2 border-transparent px-2.5 text-sm font-medium whitespace-nowrap text-stage-muted outline-offset-[-4px]! hover:text-stage-ink aria-pressed:border-active aria-pressed:text-stage-ink max-[359px]:px-1.5 max-[359px]:text-[0.8125rem] sm:px-3"
            >
              {name}
            </button>
          ))}
        </div>
        <LessonLink show={show} href={hrefs[show.slug]} className="text-sm max-sm:hidden" />
      </div>
      <Playing key={show.slug} show={show} href={hrefs[show.slug]}>
        {(index) => (
          <div ref={measure} className="relative min-h-(--small) flex-1 lg:min-h-(--large)" style={{ "--small": `${small}px`, "--large": `${large}px` } as CSSProperties}>
            {/* It does not push its frame, so the frame can also become smaller again. */}
            <div className="absolute inset-0 flex flex-col justify-center">{width > 0 && <Picture show={show} index={index} width={width} height={height} />}</div>
          </div>
        )}
      </Playing>
    </div>
  );
}

function LessonLink({ show, href, className }: { show: Show; href: string; className: string }) {
  return (
    <Link href={href} className={`inline-block py-2 font-medium whitespace-nowrap underline underline-offset-4 ${className}`}>
      <span className="sr-only">{show.name}: </span>Open this lesson
    </Link>
  );
}

// Long enough to read the sentence and to see the movement.
const timeFor = (text: string) => 1500 + text.length * 28;

function Playing({ show, href, children }: { show: Show; href: string; children: (index: number) => ReactNode }) {
  const { says } = show;
  const { index, isAtEnd, isPlaying, togglePlay } = useStepPlayer(says.length, (i) => timeFor(says[i]), true);
  const action = isPlaying ? "Pause" : isAtEnd ? "Replay" : "Play";
  return (
    <>
      <div className="flex flex-1 flex-col p-4 sm:px-5 xl:px-6">{children(index)}</div>
      <div className="flex items-start gap-3 border-t border-stage-line/40 px-4 py-3.5 max-sm:flex-wrap sm:px-5 xl:px-6">
        <div className="max-sm:hidden">
          <Guide key={index} />
        </div>
        {/* All sentences share one place, so the longest one decides the height. */}
        <div className="grid min-w-0 flex-1 leading-6 max-sm:basis-full sm:pt-1">
          {says.map((text, i) => (
            <p key={i} aria-hidden={i !== index} className={`[grid-area:1/1] ${i === index ? "" : "invisible"}`}>
              {text}
            </p>
          ))}
        </div>
        <button type="button" aria-label={action} title={action} onClick={togglePlay} className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-stage-line hover:bg-stage-deep">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 fill-current">
            <path d={signs[action]} />
          </svg>
        </button>
        <LessonLink show={show} href={href} className="ml-auto sm:hidden" />
      </div>
    </>
  );
}

const signs = {
  Pause: "M5 3.5h3.2v13H5zM11.8 3.5H15v13h-3.2z",
  Play: "M6 3.2v13.6L16.5 10z",
  Replay: "M10 3.2V.6L5.6 4.1 10 7.6V5a5.2 5.2 0 1 1-5.2 5.2H3A7 7 0 1 0 10 3.2z",
};

function Picture({ show, index, width, height }: { show: Show; index: number; width: number; height: number }) {
  switch (show.kind) {
    case "stage":
      return <Stage scenes={show.scenes} index={index} />;
    case "system":
      return <SystemDiagram {...show.lesson} displays={show.displays} step={show.steps[index]} stepKey={index} />;
    case "js":
      return <JsPicture steps={show.steps} index={index} width={width} />;
    case "tour":
      return <TourPicture panels={show.panels} steps={tourStepsFor(show, width)} index={index} width={width} room={height} />;
  }
}
