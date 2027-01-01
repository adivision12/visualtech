import { list, number, object, oneOf } from "../../lib/check.ts";
import { loadDsaContent } from "../../lib/dsa-content.ts";
import type { StructureContent, StructureName } from "./structures.ts";

const action = oneOf("remove", "peek");

// Server only.
export const loadStructureContent = (name: StructureName): StructureContent =>
  loadDsaContent<StructureContent["example"]>(name, {
    example: object({ actions: list((value, place) => (typeof value === "number" ? number : action)(value, place), 1) }),
  });
