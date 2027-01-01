import { list, number, object } from "../../lib/check.ts";
import { loadDsaContent } from "../../lib/dsa-content.ts";
import type { SearchContent, SearchMarks } from "./step.ts";

// Server only.
export const loadSearchContent = (): SearchContent =>
  loadDsaContent<SearchContent["example"], SearchMarks>("binary-search", {
    example: object({ values: list(number, 1), target: number }),
    marks: object({}, { low: number, high: number, mid: number }),
  });
