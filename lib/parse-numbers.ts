export const MIN_NUMBER = -99;
export const MAX_NUMBER = 999;

export function describeNumberProblem(text: string): string | undefined {
  if (!/^[+-]?\d+$/.test(text)) {
    return `"${text}" is not a whole number.`;
  }
  const number = Number(text);
  if (number < MIN_NUMBER || number > MAX_NUMBER) {
    return `${text} is out of range. Use numbers from ${MIN_NUMBER} to ${MAX_NUMBER}.`;
  }
}

// Reads "5, 2 8" as [5, 2, 8]. When `error` is set, ignore `values`.
export function parseNumberList(text: string, maxLength: number) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  const badPart = parts.find(describeNumberProblem);
  let error: string | undefined;

  if (parts.length === 0) {
    error = "Enter at least one number, for example 2, 5, 8.";
  } else if (badPart !== undefined) {
    error = describeNumberProblem(badPart);
  } else if (parts.length > maxLength) {
    error = `You entered ${parts.length} numbers. Use ${maxLength} or fewer so they fit on screen.`;
  }
  return { values: parts.map(Number), error };
}
