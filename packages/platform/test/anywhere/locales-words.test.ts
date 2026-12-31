import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import { test } from "node:test";

import { LOCALES, type Words } from "../../esm/index.js";

test("every locale has its words, none empty", async () => {
  const files = readdirSync(new URL("../../esm/words/", import.meta.url)).filter((name) => name.endsWith(".js"));
  assert.deepEqual(files.map((name) => name.slice(0, -3)).sort(), [...LOCALES].sort());
  const english = await import("../../esm/words/en.js");
  const shape = (words: Words[keyof Words]) =>
    JSON.stringify(words, (_key, value: unknown) => (typeof value === "string" ? "" : value));
  for (const locale of LOCALES) {
    const words: Words = await import(`../../esm/words/${locale}.js`);
    assert.equal(shape(words.consent), shape(english.consent), locale);
    assert.equal(shape(words.embed), shape(english.embed), locale);
    assert.equal(shape(words.comments), shape(english.comments), locale);
    const strings: string[] = JSON.stringify([words.consent, words.embed, words.comments]).match(/"[^"]*"/g) ?? [];
    assert.ok(!strings.includes('""'), locale);
  }
});
