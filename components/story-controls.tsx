import type { Story } from "@/lib/story";
import type { useLessonPlayer } from "@/lib/use-lesson-player";
import { PlayerControls } from "./player-controls";

type StoryControlsProps = {
  story: Story<unknown>;
  player: ReturnType<typeof useLessonPlayer>;
};

export function StoryControls({ story: { steps, chapters }, player }: StoryControlsProps) {
  const current = chapters.findLast(({ start }) => start <= player.index);

  return (
    <div className="flex flex-col gap-4">
      <ol className="flex gap-1 rounded-xl bg-soft p-1">
        {chapters.map((chapter) => (
          <li key={chapter.title} className="flex-auto">
            <button
              type="button"
              aria-current={chapter === current ? "step" : undefined}
              onClick={() => player.goTo(chapter.start)}
              className="min-h-10 w-full rounded-lg px-1 text-sm font-medium whitespace-nowrap min-[375px]:text-base text-muted hover:text-ink aria-[current]:bg-surface aria-[current]:font-semibold aria-[current]:text-ink"
            >
              {chapter.title}
            </button>
          </li>
        ))}
      </ol>
      <PlayerControls stepCount={steps.length} {...player} />
    </div>
  );
}
