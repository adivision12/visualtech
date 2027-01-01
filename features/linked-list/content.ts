import { list, number, object, tuple } from "../../lib/check.ts";
import { loadDsaContent } from "../../lib/dsa-content.ts";
import type { LinkedListContent } from "./linked-list.ts";

// Server only.
export const loadLinkedListContent = (): LinkedListContent =>
  loadDsaContent<LinkedListContent["example"]>("linked-list", {
    example: object({ values: list(number, 1), insert: tuple([number, number]), delete: number }),
  });
