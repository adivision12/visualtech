import { list, number, object, tuple } from "../../lib/check.ts";
import { loadDsaContent } from "../../lib/dsa-content.ts";
import type { SortSlug } from "./algorithms.ts";
import type { SortContent, SortMarks } from "./step.ts";

// Server only.
export const loadSortContent = (slug: SortSlug): SortContent =>
  loadDsaContent<SortContent["example"], SortMarks>(slug, {
    example: object({ values: list(number, 1) }),
    marks: object({}, { active: list(number), sorted: list(number), range: tuple([number, number]) }),
  });
