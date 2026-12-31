import { strict as assert } from "node:assert";
import { test } from "node:test";

import { matchPattern } from "../../esm/redirects/redirect-match.js";

const seeded = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
};

const pickWith =
  (random: () => number) =>
  (values: string[]): string => {
    const value = values[Math.floor(random() * values.length)];
    assert.ok(value !== undefined);
    return value;
  };

test("a redirection found never leads to another site, whatever was caught", () => {
  const random = seeded(7);
  const pick = pickWith(random);
  const HOSTILE = ["", "evil.example", "%5Cevil.example", "..", "%2e%2e", "@evil.example", ":1", "a"];
  for (let round = 0; round < 3000; round += 1) {
    const path = `/old/${Array.from({ length: 1 + Math.floor(random() * 4) }, () => pick(HOSTILE)).join("/")}`;
    const to = matchPattern([{ from: "/old/*", to: pick(["/:1", "/new/:1", "/:1/x"]), status: 301 }], path)?.to;
    if (to === undefined) continue;
    assert.ok(to.startsWith("/") && !to.startsWith("//") && !to.includes("\\"), `${path} → ${to}`);
    assert.equal(new URL(to, "https://site.example").origin, "https://site.example", `${path} → ${to}`);
  }
});
