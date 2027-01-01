import type { Scene } from "../stage/scene.ts";
import type { TraceStep } from "./lesson.ts";

export const toScenes = (steps: TraceStep[]): Scene[] =>
  steps.map(({ rows, result }) => ({ rows, bubble: result }));
