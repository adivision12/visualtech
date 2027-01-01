import { bubbleSort } from "./algorithms/bubble-sort.ts";
import { countingSort } from "./algorithms/counting-sort.ts";
import { heapSort } from "./algorithms/heap-sort.ts";
import { insertionSort } from "./algorithms/insertion-sort.ts";
import { mergeSort } from "./algorithms/merge-sort.ts";
import { quickSort } from "./algorithms/quick-sort.ts";
import { radixSort } from "./algorithms/radix-sort.ts";
import { selectionSort } from "./algorithms/selection-sort.ts";

// The key is the last part of the lesson's URL
export const sortAlgorithms = {
  "bubble-sort": bubbleSort,
  "selection-sort": selectionSort,
  "insertion-sort": insertionSort,
  "merge-sort": mergeSort,
  "quick-sort": quickSort,
  "heap-sort": heapSort,
  "counting-sort": countingSort,
  "radix-sort": radixSort,
};

export type SortSlug = keyof typeof sortAlgorithms;
