"use client";

import { Suspense, use, useMemo, useState } from "react";
import { PlayerControls } from "@/components/player-controls";
import { StoryTabs } from "@/components/story-tabs";
import { collectQuestions } from "@/lib/questions";
import { useLessonPlayer } from "@/lib/use-lesson-player";
import { useStoryPlayer } from "@/lib/use-story-player";
import { createLesson, createTraceStory, exampleOf, trace, type TraceContent, type TraceLesson } from "./lesson";
import type { TraceGroup } from "./lessons";
import { loadDefinition } from "./lessons/load";
import { exampleOutput, outputFor } from "./output";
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
  const output = useMemo(() => exampleOutput(lesson), [lesson]);
  const questions = useMemo(() => collectQuestions(story.steps), [story]);
  const player = useStoryPlayer(story, questions);

  return (
    <TracePanels lesson={lesson} steps={story.steps} index={player.shownIndex} output={output} answerAt={story.chapters[2].start - 1} quiz={player.quiz} tabs={<StoryTabs chapters={story.chapters} player={player} />}>
      <PlayerControls stepCount={story.steps.length} {...player} />
    </TracePanels>
  );
}

function Try({ lesson }: { lesson: TraceLesson }) {
  const [input, setInput] = useState(() => exampleOf(lesson));
  const { steps, output } = useMemo(() => {
    const played = trace(lesson, input);
    return { steps: played.steps, output: outputFor(lesson, input, played) };
  }, [lesson, input]);
  const questions = useMemo(() => collectQuestions(steps), [steps]);
  const player = useLessonPlayer(steps.length, 2200, false, questions);

  return (
    <>
      <TraceForm
        lesson={lesson}
        onRun={(newInput) => {
          setInput(newInput);
          player.restart();
        }}
      />
      <TracePanels lesson={lesson} steps={steps} index={player.shownIndex} output={output} answerAt={steps.length - 1} quiz={player.quiz}>
        <PlayerControls stepCount={steps.length} {...player} />
      </TracePanels>
    </>
  );
}
