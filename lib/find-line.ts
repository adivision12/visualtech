// Finds the 1-based number of the only code line containing `text`. It throws
// if the code changes and the text no longer matches exactly one line.
export function findLine(code: string[], text: string): number {
  const matches = code.flatMap((line, index) => (line.includes(text) ? [index + 1] : []));
  if (matches.length !== 1) {
    throw new Error(`Expected one line with "${text}", found ${matches.length}.`);
  }
  return matches[0];
}
