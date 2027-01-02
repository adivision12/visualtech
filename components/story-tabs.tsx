import type { Story } from "@/lib/story";
import type { useLessonPlayer } from "@/lib/use-lesson-player";

type StoryTabsProps = { chapters: Story<unknown>["chapters"]; player: Pick<ReturnType<typeof useLessonPlayer>, "index" | "goTo"> };

// The chapters of a lesson, above its picture.
export function StoryTabs({ chapters, player: { index, goTo } }: StoryTabsProps) {
  const current = chapters.findLast(({ start }) => start <= index);
  return (
    <ol className="-mb-px flex">
      {chapters.map((chapter) => (
        <li key={chapter.title}>
          <button
            type="button"
            aria-current={chapter === current ? "step" : undefined}
            onClick={() => goTo(chapter.start)}
            className="min-h-11 border-b-2 border-transparent px-2.5 font-medium whitespace-nowrap text-muted outline-offset-[-4px]! hover:text-ink aria-[current]:border-accent aria-[current]:text-ink sm:px-3"
          >
            {chapter.title}
          </button>
        </li>
      ))}
    </ol>
  );
}
