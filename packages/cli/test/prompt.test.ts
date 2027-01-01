import { strict as assert } from "node:assert";
import { test } from "node:test";

import { choiceLines, pickChoice } from "../esm/prompt/prompt.helpers.js";
import { askChoice, askText } from "../esm/prompt/prompt.js";
import { testMachine } from "./support/test-machine.ts";

const CHOICES = [
  { id: "next", name: "Next.js" },
  { id: "astro", name: "Astro" },
];

test("a choice is taken by its number, its id or its name, and an empty answer takes the first", () => {
  assert.deepEqual(choiceLines(CHOICES), ["  1. Next.js", "  2. Astro"]);
  for (const answer of ["2", " astro ", "ASTRO", "Astro"]) assert.equal(pickChoice(answer, CHOICES)?.id, "astro");
  assert.equal(pickChoice("", CHOICES)?.id, "next");
  for (const answer of ["0", "3", "nope", "1.", "constructor"]) assert.equal(pickChoice(answer, CHOICES), undefined);
  assert.equal(pickChoice("", []), undefined);
});

test("a line is asked again until it says something, unless one is proposed", async (context) => {
  const free = testMachine(context, {}, ["", "  ", " My site "]);
  assert.equal(await askText(free.machine, "Site name"), "My site");
  assert.deepEqual(free.asked, ["Site name: ", "Site name: ", "Site name: "]);

  const proposed = testMachine(context, {}, ["", "Other"]);
  assert.equal(await askText(proposed.machine, "Site name", "old-site"), "old-site");
  assert.equal(await askText(proposed.machine, "Site name", "old-site"), "Other");
  assert.deepEqual(proposed.asked, ["Site name [old-site]: ", "Site name [old-site]: "]);
});

test("a choice is listed once and asked again until the answer is one of them", async (context) => {
  const { machine, printed, asked } = testMachine(context, {}, ["nope", "2"]);
  assert.equal((await askChoice(machine, "Framework", CHOICES)).id, "astro");
  assert.deepEqual(printed, ["Framework:\n  1. Next.js\n  2. Astro"]);
  assert.deepEqual(asked, ["Number [1]: ", "Number [1]: "]);
});
