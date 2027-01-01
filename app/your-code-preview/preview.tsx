"use client";

import { useMemo, useState } from "react";
import { PlayerControls } from "@/components/player-controls";
import { TracePanels } from "@/features/trace/trace-panels";
import type { TraceStep } from "@/features/trace/lesson";
import { draw } from "@/features/your-code/draw";
import { CodeError } from "@/features/your-code/instrument";
import { record, show } from "@/features/your-code/recorder";
import { samples } from "@/features/your-code/samples";
import { useLessonPlayer } from "@/lib/use-lesson-player";

type Try = { code: string; input: number[] };
type Result = { steps: TraceStep[]; isRight: boolean; answer: string; expected: string } | { error: string };

function run({ code, input }: Try, shownCode: string): Result {
  const expected = record(shownCode, [input]).answer;
  try {
    const recording = record(code, [input]);
    const isRight = recording.outcome === "finished" && show(recording.answer) === show(expected);
    return {
      steps: draw(recording, isRight ? undefined : { answer: expected }),
      isRight,
      answer: recording.outcome === "finished" ? `returned ${show(recording.answer)}` : recording.outcome === "stopped" ? "never finished" : "stopped with an error",
      expected: show(expected),
    };
  } catch (error) {
    return { error: error instanceof CodeError ? `Line ${error.line}: ${error.message}` : String(error) };
  }
}

const choice = (isChosen: boolean) =>
  `min-h-11 rounded-xl border-2 px-3.5 py-1.5 text-left font-medium ${isChosen ? "border-active bg-active text-on-piece" : "border-line hover:bg-soft"}`;

export function Preview({ shownCode }: { shownCode: Record<string, string> }) {
  const [slug, setSlug] = useState(Object.keys(samples)[0]);
  const [current, setCurrent] = useState<Try>(samples[slug].samples[0]);
  const [code, setCode] = useState(current.code);
  const [numbers, setNumbers] = useState(current.input.join(", "));
  const result = useMemo(() => run(current, shownCode[slug]), [current, shownCode, slug]);

  function open(newSlug: string, sample: Try) {
    setSlug(newSlug);
    setCurrent(sample);
    setCode(sample.code);
    setNumbers(sample.input.join(", "));
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = numbers.split(",").map(Number).filter((value) => !Number.isNaN(value)).slice(0, 8);
    setCurrent({ code, input: input.length ? input : [1] });
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">Preview: drawing code we have never seen</h1>
      <p className="mt-3 max-w-[65ch] text-lg text-muted">
        Everything on the stage comes from the code alone. Pick a solution, or change the code below and run it.
      </p>

      <div className="mt-6 flex flex-wrap gap-2.5" role="group" aria-label="Lesson">
        {Object.entries(samples).map(([name, { title, samples: list }]) => (
          <button key={name} type="button" aria-pressed={name === slug} className={choice(name === slug)} onClick={() => open(name, list[0])}>
            {title}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2.5" role="group" aria-label="Solution">
        {samples[slug].samples.map((sample) => (
          <button key={sample.title} type="button" aria-pressed={sample === current} className={choice(sample === current)} onClick={() => open(slug, sample)}>
            {sample.isRight ? "✓" : "✗"} {sample.title}
          </button>
        ))}
      </div>

      {"error" in result ? (
        <p role="alert" className="mt-6 text-lg font-semibold">This code cannot run. {result.error}</p>
      ) : (
        <>
          <p className="mt-6 text-lg font-semibold">
            {result.isRight ? `✓ Right for [${current.input.join(", ")}]: ${result.expected}` : `✗ Wrong for [${current.input.join(", ")}]. Expected ${result.expected}, this code ${result.answer}.`}
          </p>
          <Player key={`${current.code} ${current.input}`} code={current.code} steps={result.steps} />
        </>
      )}

      <form onSubmit={handleSubmit} className="mt-8 grid max-w-3xl gap-4">
        <h2 className="text-2xl font-semibold">Try your own code</h2>
        <label className="grid gap-1.5 font-medium">
          Code for {samples[slug].title}
          <textarea
            value={code}
            onChange={(event) => setCode(event.target.value)}
            spellCheck={false}
            rows={14}
            className="rounded-xl border border-line bg-surface p-4 font-mono text-sm leading-6"
          />
        </label>
        <label className="grid gap-1.5 font-medium">
          Array, up to 8 numbers
          <input value={numbers} onChange={(event) => setNumbers(event.target.value)} className="h-12 rounded-xl border border-line bg-surface px-4" />
        </label>
        <button type="submit" className="button button-main justify-self-start">Run this code</button>
      </form>
    </main>
  );
}

function Player({ code, steps }: { code: string; steps: TraceStep[] }) {
  const player = useLessonPlayer(steps.length, 2000);
  const lesson = useMemo(() => ({ code: code.split("\n") }), [code]);
  return (
    <TracePanels lesson={lesson} steps={steps} index={player.index}>
      <PlayerControls stepCount={steps.length} {...player} />
    </TracePanels>
  );
}
