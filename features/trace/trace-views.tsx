"use client";

import { Suspense, use, useMemo, useState } from "react";
import { PlayerControls } from "@/components/player-controls";
import { StoryControls } from "@/components/story-controls";
import { useLessonPlayer } from "@/lib/use-lesson-player";
import { useStoryPlayer } from "@/lib/use-story-player";
import { createLesson, createTraceStory, exampleOf, trace, type TraceContent, type TraceLesson } from "./lesson";
import type { TraceGroup } from "./lessons";
import { loadDefinition } from "./lessons/load";
import { TraceForm } from "./trace-form";
import { TracePanels } from "./trace-panels";

type TraceViewProps = { view: "watch" | "try"; group: TraceGroup; slug: string; content: TraceContent };

export function TraceView(props: TraceViewProps) {
  return (
    <Suspense fallback={<p className="mt-8 text-lg text-muted">Loading the steps…</p>}>
      <LoadedTrace {...props} />
    </Suspense>
  );
}

function LoadedTrace({ view, group, slug, content }: TraceViewProps) {
  const definition = use(loadDefinition(group, slug));
  const lesson = useMemo(() => createLesson(definition, content), [definition, content]);
  return view === "watch" ? <Watch lesson={lesson} /> : <Try lesson={lesson} />;
}

function Watch({ lesson }: { lesson: TraceLesson }) {
  const story = useMemo(() => createTraceStory(lesson), [lesson]);
  const player = useStoryPlayer(story);

  return (
    <TracePanels lesson={lesson} steps={story.steps} index={player.index}>
      <StoryControls story={story} player={player} />
    </TracePanels>
  );
}

function Try({ lesson }: { lesson: TraceLesson }) {
  const [input, setInput] = useState(() => exampleOf(lesson));
  const { steps } = useMemo(() => trace(lesson, input), [lesson, input]);
  const player = useLessonPlayer(steps.length, 2200);

  return (
    <>
      <TraceForm
        lesson={lesson}
        onRun={(newInput) => {
          setInput(newInput);
          player.goTo(0);
        }}
      />
      <TracePanels lesson={lesson} steps={steps} index={player.index}>
        <PlayerControls stepCount={steps.length} {...player} />
      </TracePanels>
    </>
  );
}
