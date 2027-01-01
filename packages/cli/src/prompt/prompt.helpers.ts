import type { Choice } from "./prompt.types.ts";

export const choiceLines = (choices: readonly Choice[]): string[] =>
  choices.map(({ name }, index) => `  ${String(index + 1)}. ${name}`);

// By its number, its id or its name; an empty answer takes the first.
export function pickChoice<Picked extends Choice>(answer: string, choices: readonly Picked[]): Picked | undefined {
  const given = answer.trim().toLowerCase();
  if (given === "") return choices[0];
  return choices.find(
    ({ id, name }, index) => given === String(index + 1) || given === id || given === name.toLowerCase(),
  );
}
