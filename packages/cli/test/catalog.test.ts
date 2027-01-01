import { strict as assert } from "node:assert";
import { existsSync, readFileSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { test, type TestContext } from "node:test";

import {
  catalogRefusal,
  copiedLines,
  foundLines,
  isInside,
  lackingPackages,
  packageNames,
  readFound,
  readPlaced,
} from "../esm/catalog/catalog.helpers.js";
import { catalog } from "../esm/catalog/catalog.js";
import { type Answer, signIn, siteFolder, testApp } from "./support/test-app.ts";
import { testMachine, writeFiles } from "./support/test-machine.ts";

const APP = "https://a.test";
const INTO = "src/components/home-hero";
const DESIGN = "/device/catalog/designs/hero-06";

const HIT = { id: "hero-06", name: "Bold opener", description: "Large words." };

const PLACED = {
  name: "Bold opener",
  files: [
    { path: `${INTO}/home-hero.tsx`, content: "main" },
    { path: `${INTO}/parts/line.tsx`, content: "line" },
  ],
  packages: ["motion"],
  exports: ["HomeHero"],
  uses: ["button", "badge"],
};

const asked = (status: number, body: unknown = {}): Answer => ({ status, body });

async function site(context: TestContext, answers: Record<string, Answer[]>) {
  const computer = testMachine(context);
  const app = await testApp(context, answers);
  await signIn(computer, app);
  siteFolder(computer, app);
  writeFiles(computer.machine.cwd, {
    "package.json": JSON.stringify({ devDependencies: { motion: "1.0.0" } }),
    "src/ui/button/button.tsx": "",
  });
  const run = (args: string[], type?: string) => catalog(computer.machine, app.address, args, type);
  return { ...computer, app, run, root: computer.machine.cwd };
}

test("what was found is told one line a design", () => {
  const close = { answers: [{ close: true, nearest: null, hits: [HIT, { id: "hero-01", description: "Plain." }] }] };
  assert.deepEqual(foundLines(readFound(close)), ["- hero-06 (Bold opener): Large words.", "- hero-01: Plain."]);
  assert.deepEqual(foundLines(readFound({ answers: [{ close: true, hits: [] }] })), [
    "The catalog holds no design of this type yet.",
  ]);
  assert.deepEqual(foundLines(readFound({ answers: [{ close: false, nearest: null, hits: [] }] })), [
    "Nothing in the catalog is close, and no type is near it.",
  ]);
  assert.deepEqual(foundLines(readFound({ answers: [{ close: false, nearest: "hero", hits: [HIT] }] })), [
    "Nothing in the catalog is close. The nearest type is hero; its designs:",
    "- hero-06 (Bold opener): Large words.",
  ]);
  assert.deepEqual(foundLines(readFound({})), ["No answer for this request."]);
});

test("a refusal is the app's own words, else the ones of its code", () => {
  assert.equal(catalogRefusal(APP, { status: 400, answer: { message: "No such type." } }), "No such type.");
  assert.equal(catalogRefusal(APP, { status: 400, answer: {} }), "The app refused this request.");
  assert.match(catalogRefusal(APP, { status: 404, answer: {} }), /^This site is not one of yours/);
  assert.match(catalogRefusal(APP, { status: 429, answer: {} }), /^Too many calls in a row/);
  assert.equal(
    catalogRefusal(APP, { status: 500, answer: {} }),
    `${APP} did not answer the catalog (500). Try again in a moment.`,
  );
});

test("a design's answer is read, and a file without a path or a content is refused", () => {
  assert.deepEqual(readPlaced(APP, {}), { name: undefined, files: [], packages: [], exports: [], uses: [] });
  assert.throws(() => readPlaced(APP, { files: [{ path: "a" }] }), /did not answer the catalog \(200\)/);
});

test("the small checks of a copy", () => {
  assert.equal(isInside("/site", "/site/src"), true);
  assert.equal(isInside("/site", "/site-2/src"), false);
  assert.equal(isInside("/site", "/site"), false);
  assert.deepEqual([...packageNames({ dependencies: { a: "1" }, devDependencies: { b: "1" } })], ["a", "b"]);
  assert.deepEqual([...packageNames(null)], []);
  assert.match(lackingPackages("hero-06", ["a"]), /needs a, .+ add it with/);
  assert.match(lackingPackages("hero-06", ["a", "b"]), /needs a, b, .+ add them with/);
  const bare = { design: { id: "hero-06" }, into: INTO, paths: ["a.tsx"], exports: [], uses: [], missing: [] };
  assert.deepEqual(copiedLines(bare).slice(0, -1), [`Copied hero-06 into ${INTO}:`, "- a.tsx"]);
});

test("a search sends the type, the words, or both", async (context) => {
  const found = asked(200, { answers: [{ close: true, nearest: null, hits: [HIT] }] });
  const { run, app, printed } = await site(context, { "/device/catalog/search": [found] });
  await run(["search", "bold", "opener"], "hero");
  await run(["search"], "hero");
  await run(["search", "bold"]);
  const held = { login: "ada", token: "token-1", site: "my-site" };
  assert.deepEqual(
    app.calls.map(({ body }) => body),
    [{ type: "hero", words: "bold opener" }, { type: "hero" }, { words: "bold" }].map((request) => ({
      ...held,
      requests: [request],
    })),
  );
  assert.equal(printed[0], "- hero-06 (Bold opener): Large words.");
});

test("a call that lacks its arguments is told how to write it", async (context) => {
  const { run, app } = await site(context, {});
  for (const args of [[], ["other"], ["search"], ["add"], ["add", "hero-06"]]) {
    await assert.rejects(run(args), /^Error: Usage: npx cosmofront catalog search/);
  }
  assert.deepEqual(app.calls, []);
});

test("a design is written into its folder, and what it needs is said", async (context) => {
  const { run, app, printed, root } = await site(context, { [DESIGN]: [asked(200, PLACED)] });
  await run(["add", "hero-06", INTO]);
  assert.equal(app.calls[0]?.body["into"], INTO);
  assert.equal(readFileSync(join(root, INTO, "home-hero.tsx"), "utf8"), "main");
  assert.equal(readFileSync(join(root, INTO, "parts/line.tsx"), "utf8"), "line");
  assert.deepEqual(printed[0]?.split("\n"), [
    `Copied hero-06 (Bold opener) into ${INTO}:`,
    `- ${INTO}/home-hero.tsx`,
    `- ${INTO}/parts/line.tsx`,
    "Its main file exports HomeHero.",
    "It draws with the site's own button, badge, imported from src/ui/button/button.tsx, src/ui/badge/badge.tsx.",
    "The site has no src/ui/badge/badge.tsx yet: write it first.",
    "Then adapt it to the site: its words into src/words/, its links to pages the site has, its pictures through Picture.",
  ]);
  await assert.rejects(run(["add", "hero-06", INTO]), /already holds files: copy the design into another folder/);
  assert.equal(app.calls.length, 1);
});

test("a folder outside the site, or a file, is refused before the app is asked", async (context) => {
  const { run, app, root, machine } = await site(context, {});
  symlinkSync(machine.home, join(root, "link"));
  for (const into of ["../other", ".", "/tmp", "link/other"]) {
    await assert.rejects(run(["add", "hero-06", into]), { message: `${into} is not a folder of the site.` });
  }
  await assert.rejects(run(["add", "hero-06", "package.json"]), {
    message: "package.json is a file of the site, not a folder.",
  });
  assert.deepEqual(app.calls, []);
});

test("a design that lacks a package, or that lands elsewhere, writes nothing", async (context) => {
  const elsewhere = { ...PLACED, files: [...PLACED.files, { path: "src/other.tsx", content: "" }] };
  const { run, root } = await site(context, {
    [DESIGN]: [asked(200, { ...PLACED, packages: ["motion", "lexical"] }), asked(200, elsewhere), asked(400)],
  });
  await assert.rejects(run(["add", "hero-06", INTO]), /^Error: hero-06 needs lexical, which this site does not have/);
  await assert.rejects(run(["add", "hero-06", INTO]), /placed hero-06 outside .+: nothing was written\.$/);
  await assert.rejects(run(["add", "hero-06", INTO]), { message: "The app refused this request." });
  assert.equal(existsSync(join(root, INTO)), false);
});

test("outside a site's folder nothing is copied", async (context) => {
  const { machine } = testMachine(context);
  await assert.rejects(
    catalog(machine, APP, ["add", "hero-06", INTO], undefined),
    /^Error: Run the command from a site/,
  );
});
