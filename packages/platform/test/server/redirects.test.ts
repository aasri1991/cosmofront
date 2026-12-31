import { strict as assert } from "node:assert";
import { cpSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";

import * as platform from "../../esm/redirects/redirect-match.js";
import type { RedirectLine } from "../../esm/redirects/redirect-match.js";
import { resolveNotFoundRedirect, resolveRedirect } from "../../esm/server/index.js";
import { REDIRECT_CASES } from "./redirect-match.cases.ts";

const root = fileURLToPath(new URL("../..", import.meta.url));
const line = (from: string, to: string, status: RedirectLine["status"] = 301): RedirectLine => ({ from, to, status });

test("the matching answers what it answered when its cases were written", () => {
  for (const { lines, path, exact, pattern, redirect } of REDIRECT_CASES) {
    assert.deepEqual(platform.matchExact(lines, path) ?? null, exact, `matchExact ${path}`);
    assert.deepEqual(platform.matchPattern(lines, path) ?? null, pattern, `matchPattern ${path}`);
    assert.deepEqual(platform.matchRedirect(lines, path) ?? null, redirect, `matchRedirect ${path}`);
  }
});

const calls: string[] = [];
const draftList = [line("/draft-old", "/draft-new"), line("/old/*", "/new/:1", 302)];
globalThis.fetch = async (address) => {
  calls.push(String(address));
  return Response.json({ redirects: draftList }, { headers: { etag: '"1"' } });
};

const configure = (stage: string | undefined, key: string | undefined) => {
  for (const name of ["COSMOFRONT_STAGE", "COSMOFRONT_BLOG_URL", "COSMOFRONT_BLOG_KEY"]) {
    delete process.env[name];
  }
  if (stage !== undefined) process.env["COSMOFRONT_STAGE"] = stage;
  if (key !== undefined) {
    process.env["COSMOFRONT_BLOG_URL"] = "https://core.example/cosmofront/blog";
    process.env["COSMOFRONT_BLOG_KEY"] = key;
  }
};

const shippedCopy = mkdtempSync(join(root, ".test-shipped-"));
after(() => rmSync(shippedCopy, { recursive: true, force: true }));
const SHIPPED = [
  line("/en/my-slug-1", "/en/my-slug-2"),
  line("/blog/*", "/journal/:1"),
  line("/en/blog/*", "/en/journal/:1"),
  line("/es/*", "/"),
  line("/wp-content/uploads/prices.pdf", "/files/prices.pdf"),
  line("/wp-content/uploads/*", "/files/:1", 302),
  line("/blog/my-article.html", "/journal/my-article"),
];
cpSync(join(root, "esm"), join(shippedCopy, "esm"), { recursive: true });
const shippedFile = join(shippedCopy, "esm/redirects/shipped.js");
writeFileSync(`${shippedFile}.next`, `export const SHIPPED = ${JSON.stringify(SHIPPED)};\n`);
renameSync(`${shippedFile}.next`, shippedFile);
const live: typeof import("../../esm/server/index.js") = await import(join(shippedCopy, "esm/server/index.js"));

beforeEach(() => {
  calls.length = 0;
});

test("with no key, the placeholder answers and the platform is never asked", async () => {
  configure(undefined, undefined);
  assert.equal(await resolveRedirect("/draft-old"), undefined);
  assert.equal(await resolveNotFoundRedirect("/old/a"), undefined);
  configure("live", undefined);
  assert.equal(await resolveRedirect("/draft-old"), undefined);
  assert.deepEqual(calls, []);
});

test("case 6.1: a live site serves the copy shipped with its version and never asks the platform", async () => {
  configure("live", "live-key");
  assert.deepEqual(await live.resolveRedirect("/en/my-slug-1"), line("/en/my-slug-1", "/en/my-slug-2"));
  assert.equal(await live.resolveRedirect("/draft-old"), undefined);
  assert.equal(await resolveRedirect("/en/my-slug-1"), undefined);
  assert.deepEqual(calls, []);
});

test("case 6.2: a version answers with the list it was built with, whatever the platform holds now", async () => {
  configure("live", "live-key");
  assert.deepEqual(await live.resolveNotFoundRedirect("/blog/my-article"), line("/blog/*", "/journal/my-article"));
  assert.equal(await live.resolveNotFoundRedirect("/old/a"), undefined);
  assert.deepEqual(calls, []);
});

test("a draft with its key reads the platform's list once, then again only after a minute", async () => {
  configure("draft", "draft-key");
  assert.deepEqual(await live.resolveRedirect("/draft-old"), line("/draft-old", "/draft-new"));
  assert.deepEqual(await live.resolveNotFoundRedirect("/old/a/b"), line("/old/*", "/new/a/b", 302));
  assert.equal(await live.resolveRedirect("/en/my-slug-1"), undefined);
  assert.deepEqual(calls, ["https://core.example/cosmofront/blog/v1/redirects"]);
});

test("case 2.1: a `*` line moves a folder at any depth, the folder itself included, in each language", async () => {
  configure("live", "live-key");
  const to = async (path: string) => (await live.resolveNotFoundRedirect(path))?.to;
  assert.equal(await to("/blog"), "/journal");
  assert.equal(await to("/blog/"), "/journal");
  assert.equal(await to("/blog/mon-article"), "/journal/mon-article");
  assert.equal(await to("/blog/category/cars/page/2"), "/journal/category/cars/page/2");
  assert.equal(await to("/en/blog/my-article"), "/en/journal/my-article");
  assert.equal(await to("/blogs/a"), undefined);
  assert.equal(await live.resolveRedirect("/blog/mon-article"), undefined);
});

test("case 2.5: the feed moves with the folder's `*` line", async () => {
  configure("live", "live-key");
  assert.equal((await live.resolveNotFoundRedirect("/blog/rss.xml"))?.to, "/journal/rss.xml");
});

test("case 3.2: two folders moved by `*` lines, each address sent once and no further", () => {
  const lines = [line("/en/blog/*", "/blog/:1"), line("/blog/*", "/fr/blog/:1")];
  assert.equal(platform.matchPattern(lines, "/en/blog/news")?.to, "/blog/news");
  assert.equal(platform.matchPattern(lines, "/blog/actualites")?.to, "/fr/blog/actualites");
  assert.equal(platform.matchPattern(lines, "/fr/blog/actualites"), undefined);
  assert.equal(platform.matchExact(lines, "/blog/news"), undefined);
});

test("case 3.3: `/es/*` → `/` applies only where the site answered not found", async () => {
  configure("live", "live-key");
  assert.equal(await live.resolveRedirect("/es/mi-articulo"), undefined);
  assert.equal((await live.resolveNotFoundRedirect("/es/mi-articulo"))?.to, "/");
  assert.equal((await live.resolveNotFoundRedirect("/es"))?.to, "/");
});

test("case 5.3: an exact line matches letter for letter, a final slash forgiven, an old ending as its own line", async () => {
  configure("live", "live-key");
  const exact = [line("/blog/my-article", "/journal/my-article"), line("/blog/my-article.html", "/journal/my-article")];
  assert.equal(platform.matchExact(exact, "/blog/my-article/")?.to, "/journal/my-article");
  assert.equal(platform.matchExact(exact, "/Blog/My-Article"), undefined);
  assert.equal(platform.matchExact(exact, "/blog/my-article.html")?.to, "/journal/my-article");
  assert.equal((await live.resolveRedirect("/blog/my-article.html"))?.to, "/journal/my-article");
});

test("an encoded character is one address whatever the case of its letters", () => {
  const lines = [line("/caf%C3%A9", "/cafe"), line("/old/*", "/new/:1")];
  assert.equal(platform.matchExact(lines, "/caf%c3%a9")?.to, "/cafe");
  assert.equal(platform.matchPattern(lines, "/old/caf%c3%a9")?.to, "/new/caf%C3%A9");
  assert.equal(platform.matchExact([line("/a-b", "/x")], "/a%2db")?.to, "/x");
});

test("among `*` lines the more fixed parts win, then the longer fixed beginning, then the oldest", () => {
  for (const lines of [
    [line("/docs/*/x", "/narrow/:1"), line("/docs/*", "/wide/:1")],
    [line("/docs/*", "/wide/:1"), line("/docs/*/x", "/narrow/:1")],
  ]) {
    assert.equal(platform.matchPattern(lines, "/docs/a/x")?.to, "/narrow/a");
    assert.equal(platform.matchPattern(lines, "/docs/a/y")?.to, "/wide/a/y");
  }
  const tie = [line("/blog/*/*", "/many/:1/:2"), line("/blog/*", "/one/:1")];
  assert.equal(platform.matchPattern(tie, "/blog/x/y")?.to, "/many/x/y");
  assert.equal(platform.matchPattern([...tie].reverse(), "/blog/x/y")?.to, "/one/x/y");
});

test("case 5.4: an old file has its own line, and a `*` line catches the others", async () => {
  configure("live", "live-key");
  assert.deepEqual(
    await live.resolveRedirect("/wp-content/uploads/prices.pdf"),
    line("/wp-content/uploads/prices.pdf", "/files/prices.pdf"),
  );
  assert.deepEqual(
    await live.resolveNotFoundRedirect("/wp-content/uploads/2019/05/menu.pdf"),
    line("/wp-content/uploads/*", "/files/2019/05/menu.pdf", 302),
  );
});
