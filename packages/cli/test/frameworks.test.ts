import { strict as assert } from "node:assert";
import { test } from "node:test";

import { FRAMEWORKS } from "../esm/frameworks/frameworks.constants.js";
import { FRAMEWORK_IDS, FRAMEWORK_NAMES, frameworkIn, frameworkNamed } from "../esm/frameworks/frameworks.helpers.js";

test("the frameworks are the three a site starts with, in the order they are offered", () => {
  assert.equal(FRAMEWORK_IDS, "next, tanstack-start, astro");
  assert.equal(FRAMEWORK_NAMES, "Next.js, TanStack Start, Astro");
  assert.equal(new Set(FRAMEWORKS.flatMap(({ packages }) => packages)).size, 4);
});

test("a framework is named by its id alone", () => {
  assert.equal(frameworkNamed(" Astro ")?.name, "Astro");
  assert.equal(frameworkNamed("tanstack-start")?.name, "TanStack Start");
  for (const id of ["Next.js", "vue", "", "constructor"]) assert.equal(frameworkNamed(id), undefined);
});

test("a project's framework is the one its package.json lists", () => {
  assert.equal(frameworkIn({ dependencies: { next: "16", react: "19" } })?.id, "next");
  assert.equal(frameworkIn({ devDependencies: { vinext: "1", next: "16" } })?.id, "next");
  assert.equal(frameworkIn({ dependencies: { "@tanstack/react-start": "1" } })?.id, "tanstack-start");
  assert.equal(frameworkIn({ dependencies: { react: "19" }, devDependencies: { astro: "7" } })?.id, "astro");
  assert.equal(frameworkIn({ dependencies: { react: "19" } }), undefined);
  assert.equal(frameworkIn({ dependencies: { next: "16", astro: "7" } }), undefined);
  assert.equal(frameworkIn({ dependencies: ["astro"], scripts: { astro: "astro" } }), undefined);
  assert.equal(frameworkIn({}), undefined);
});
