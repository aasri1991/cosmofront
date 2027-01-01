import type { Machine } from "../machine/machine.types.ts";
import { choiceLines, pickChoice } from "./prompt.helpers.ts";
import type { Choice } from "./prompt.types.ts";

// One line, asked again until it is not empty; an empty answer takes the proposed one when there is one.
export async function askText(machine: Machine, question: string, proposed?: string): Promise<string> {
  const asked = proposed === undefined ? `${question}: ` : `${question} [${proposed}]: `;
  for (;;) {
    const answer = (await machine.askLine(asked)).trim();
    if (answer !== "") return answer;
    if (proposed !== undefined) return proposed;
  }
}

export async function askChoice<Picked extends Choice>(
  machine: Machine,
  question: string,
  choices: readonly Picked[],
): Promise<Picked> {
  machine.print([`${question}:`, ...choiceLines(choices)].join("\n"));
  for (;;) {
    const picked = pickChoice(await machine.askLine("Number [1]: "), choices);
    if (picked !== undefined) return picked;
  }
}
