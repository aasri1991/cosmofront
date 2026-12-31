import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { BLOG_STYLE } from "../../esm/react/blog/blog-style/blog-style.constants.js";
import { COLUMNS_GAP_REM, GALLERY_GAP_REM, GRID_FROM, GRID_MEDIA } from "../../esm/react/blog/blog.constants.js";

const SOURCES = fileURLToPath(new URL("../../src/react", import.meta.url));
const RULED = [
  "blog-columns",
  "blog-gallery",
  "blog-figure",
  "blog-video",
  "blog-html",
  "blog-embed",
  "blog-embed-offer",
  "blog-embed-frame",
];
const OWN_CLASS = /^(blog|comment)-[a-z]+(-[a-z]+)*$/;

const [everywhere = "", wide = ""] = BLOG_STYLE.split(`@media ${GRID_MEDIA} {`);
const ruleOf = (css: string, selector: string) =>
  css
    .split("\n")
    .find((line) => line.startsWith(`${selector} {`))
    ?.slice(selector.length + 1);

// Every class a source writes itself: in a `className`, in `joinClasses` or in markup. A key read between brackets
// (`attributes["className"]`) is no class.
function classesIn(source: string): string[] {
  const written = source.replace(/\["[^"]*"\]/g, "");
  const literals = [...written.matchAll(/class(?:Name)?="([^"]*)"/g)].map(([, classes = ""]) => classes);
  const expressions = [
    ...written.matchAll(/className=\{([^}]*)\}|className: ([^,}]*)|joinClasses\(([^)]*)\)/g),
  ].flatMap(([expression]) => [...expression.matchAll(/["'`]([^"'`]*)["'`]/g)].map(([, classes = ""]) => classes));
  return [...literals, ...expressions].flatMap((classes) => classes.split(/\s+/)).filter((name) => name !== "");
}

test("every class that needs a rule has one", () => {
  for (const name of RULED) {
    const selector = name === "blog-figure" ? ".blog-figure img" : `.${name}`;
    assert.match(ruleOf(everywhere, selector) ?? "", /^\{ .+; \}$/, name);
  }
});

test("the style sheet has rules for the package's own classes alone, under the site's", () => {
  assert.match(BLOG_STYLE, /^@layer base \{\n[\s\S]*\n\}$/);
  const named = new Set([...BLOG_STYLE.matchAll(/\.([a-z][a-z-]*)/g)].map(([, name = ""]) => name));
  assert.deepEqual([...named].sort(), [...RULED].sort());
});

test("the gaps are the ones the pictures' widths take off", () => {
  const gapOf = (selector: string) => /[ {]gap: ([\d.]+)rem;/.exec(ruleOf(everywhere, selector) ?? "")?.[1];
  assert.equal(gapOf(".blog-columns"), String(COLUMNS_GAP_REM));
  assert.equal(gapOf(".blog-gallery"), String(GALLERY_GAP_REM));
  assert.doesNotMatch(wide, /gap:/);
});

test("the grids change at the width the pictures' do, two to four columns side by side from there up", () => {
  assert.deepEqual(BLOG_STYLE.match(/@media [^{]*(?= \{)/g), [`@media ${GRID_MEDIA}`]);
  assert.equal(GRID_MEDIA, `(min-width: ${GRID_FROM / 16}rem)`);
  const tracksOf = (css: string, selector: string) =>
    /repeat\((\d), minmax\(0, 1fr\)\)/.exec(ruleOf(css, selector) ?? "")?.[1];
  assert.equal(tracksOf(everywhere, ".blog-columns"), undefined);
  assert.equal(tracksOf(everywhere, ".blog-gallery"), "2");
  assert.equal(tracksOf(wide, ".blog-gallery"), "3");
  for (const count of ["1", "2", "3", "4", "5"]) {
    const expected = ["2", "3", "4"].includes(count) ? count : undefined;
    assert.equal(tracksOf(wide, `.blog-columns[data-columns="${count}"]`), expected, count);
  }
});

test("a class is found wherever a source writes one", () => {
  const source = `<a className="grid gap-6" /><b className={joinClasses("w-full", className)} />
    <i className={wide ? "md:flex" : 'hidden'} /> { className: "p-4" } joinClasses(attributes["className"], "mt-2")
    '<span class="contents">'`;
  assert.deepEqual([...new Set(classesIn(source))].sort(), [
    "contents",
    "gap-6",
    "grid",
    "hidden",
    "md:flex",
    "mt-2",
    "p-4",
    "w-full",
  ]);
});

test("no source of the components writes a class that is not the package's own", () => {
  const files = readdirSync(SOURCES, { recursive: true, withFileTypes: true }).filter(
    (entry) => entry.isFile() && /\.tsx?$/.test(entry.name),
  );
  const written = new Set<string>();
  for (const file of files) {
    const address = join(file.parentPath, file.name);
    for (const name of classesIn(readFileSync(address, "utf8"))) {
      assert.match(name, OWN_CLASS, address);
      written.add(name);
    }
  }
  for (const name of [...RULED, "comment-body", "comment-mention"]) {
    assert.ok(written.has(name), `${name} was not found`);
  }
});
