// Solutions written in different ways, right and wrong. The tests and the preview page use them.

export type Sample = { title: string; code: string; input: number[]; isRight: boolean };

const from = (title: string, isRight: boolean, input: number[], code: string): Sample => ({ title, isRight, input, code: code.trim() });

export const samples: Record<string, { title: string; samples: Sample[] }> = {
  "find-maximum": {
    title: "Find the maximum",
    samples: [
      from("With for...of", true, [7, 3, 12, 5], `
function findMaximum(values) {
  let largest = -Infinity;
  for (const value of values) {
    if (value > largest) {
      largest = value;
    }
  }
  return largest;
}`),
      from("Remembers the place", true, [7, 3, 12, 5], `
function findMaximum(values) {
  let place = 0;
  for (let i = 1; i < values.length; i++) {
    if (values[i] > values[place]) place = i;
  }
  return values[place];
}`),
      from("Two ends move together", true, [7, 3, 12, 5], `
function findMaximum(values) {
  let left = 0;
  let right = values.length - 1;
  while (left < right) {
    if (values[left] < values[right]) left++;
    else right--;
  }
  return values[left];
}`),
      from("Starts at 0", false, [-3, -1, -8], `
function findMaximum(values) {
  let largest = 0;
  for (let i = 0; i < values.length; i++) {
    if (values[i] > largest) {
      largest = values[i];
    }
  }
  return largest;
}`),
      from("Returns inside the loop", false, [4, 2, 9], `
function findMaximum(values) {
  let largest = values[0];
  for (let i = 1; i < values.length; i++) {
    largest = Math.max(largest, values[i]);
    return largest;
  }
}`),
    ],
  },
  "move-zeroes": {
    title: "Move zeroes to the end",
    samples: [
      from("Writes first, then fills", true, [0, 5, 0, 3], `
function moveZeroes(values) {
  let write = 0;
  for (const value of values) {
    if (value !== 0) {
      values[write] = value;
      write++;
    }
  }
  while (write < values.length) {
    values[write] = 0;
    write++;
  }
  return values;
}`),
      from("Swaps with a helper variable", true, [0, 5, 0, 3], `
function moveZeroes(values) {
  let slow = 0;
  for (let fast = 0; fast < values.length; fast++) {
    if (values[fast] === 0) continue;
    const temp = values[slow];
    values[slow] = values[fast];
    values[fast] = temp;
    slow++;
  }
  return values;
}`),
      from("Builds a second array", true, [0, 5, 0, 3], `
function moveZeroes(values) {
  const result = [];
  let zeroes = 0;
  for (let i = 0; i < values.length; i++) {
    if (values[i] === 0) zeroes++;
    else result.push(values[i]);
  }
  for (let i = 0; i < zeroes; i++) {
    result.push(0);
  }
  return result;
}`),
      from("Removes while walking", false, [0, 0, 4], `
function moveZeroes(values) {
  for (let i = 0; i < values.length - 1; i++) {
    if (values[i] === 0) {
      values.splice(i, 1);
      values.push(0);
    }
  }
  return values;
}`),
      from("Forgets to return", false, [0, 5], `
function moveZeroes(values) {
  let write = 0;
  for (let read = 0; read < values.length; read++) {
    if (values[read] !== 0) {
      [values[write], values[read]] = [values[read], values[write]];
      write++;
    }
  }
}`),
    ],
  },
  "maximum-subarray": {
    title: "Maximum subarray",
    samples: [
      from("Drops a negative sum", true, [-2, 4, -1, 3], `
function maxSubarray(values) {
  let best = values[0];
  let sum = 0;
  for (const value of values) {
    if (sum < 0) sum = 0;
    sum += value;
    if (sum > best) best = sum;
  }
  return best;
}`),
      from("Tries every start", true, [-2, 4, -1], `
function maxSubarray(values) {
  let best = -Infinity;
  for (let start = 0; start < values.length; start++) {
    let sum = 0;
    for (let end = start; end < values.length; end++) {
      sum += values[end];
      best = Math.max(best, sum);
    }
  }
  return best;
}`),
      from("Keeps every sum in a list", true, [-2, 4, -1, 3], `
function maxSubarray(values) {
  const sums = [values[0]];
  for (let i = 1; i < values.length; i++) {
    sums[i] = Math.max(values[i], sums[i - 1] + values[i]);
  }
  return Math.max(...sums);
}`),
      from("Best starts at 0", false, [-4, -2], `
function maxSubarray(values) {
  let best = 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum = Math.max(values[i], sum + values[i]);
    best = Math.max(best, sum);
  }
  return best;
}`),
      from("The loop never ends", false, [3, -5, 4], `
function maxSubarray(values) {
  let best = values[0];
  let sum = 0;
  let i = 0;
  while (i < values.length) {
    sum += values[i];
    if (sum < 0) {
      sum = 0;
      continue;
    }
    best = Math.max(best, sum);
    i++;
  }
  return best;
}`),
    ],
  },
};
