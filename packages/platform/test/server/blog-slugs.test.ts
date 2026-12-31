import { strict as assert } from "node:assert";
import { after, before, test, type TestContext } from "node:test";

import { listBlogSlugs } from "../../esm/server/index.js";

const WRITTEN = "2026-12-01T00:00:00.000Z";

before(() => {
  process.env["COSMOFRONT_BLOG_URL"] = "https://core.example/blog";
  process.env["COSMOFRONT_BLOG_KEY"] = "blog-key";
});
after(() => {
  delete process.env["COSMOFRONT_BLOG_URL"];
  delete process.env["COSMOFRONT_BLOG_KEY"];
});

// Every read of the test gets this answer; the addresses asked are in the list returned.
function answerWith(context: TestContext, body: unknown, status = 200) {
  const asked: { path: string; query: Record<string, string> }[] = [];
  context.mock.method(globalThis, "fetch", async (address: string | URL) => {
    const { pathname, searchParams } = new URL(address);
    asked.push({ path: pathname, query: Object.fromEntries(searchParams) });
    return Response.json(body, { status });
  });
  return asked;
}

test("every address of the blog is listed for one language", async (context) => {
  const slugs = {
    articles: [{ slug: "hello", publishedAt: null, updatedAt: WRITTEN }],
    categories: [{ slug: "cakes", path: ["food", "cakes"] }],
    authors: [{ slug: "ada" }],
  };
  const asked = answerWith(context, slugs);
  assert.deepEqual(await listBlogSlugs("en"), slugs);
  assert.deepEqual(asked, [{ path: "/blog/v1/slugs", query: { locale: "en" } }]);
});

test("addresses the platform has nothing for, or of the wrong shape, are an error", async (context) => {
  answerWith(context, {}, 404);
  await assert.rejects(listBlogSlugs("xx"), { message: "The blog answered nothing" });
  answerWith(context, { unexpected: true });
  await assert.rejects(listBlogSlugs("zz"), { name: "ZodError" });
});
