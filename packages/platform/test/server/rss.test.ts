import { strict as assert } from "node:assert";
import { after, before, test, type TestContext } from "node:test";

import { blogRss } from "../../esm/server/index.js";
import { defined } from "./server.helpers.ts";

const summary = {
  id: "a1",
  locale: "en",
  slug: "hello",
  title: "Hello",
  subtitle: null,
  excerpt: "First words",
  cover: null,
  state: "published",
  publishedAt: "2026-12-01T08:30:00.000Z",
  updatedAt: "2026-12-02T00:00:00.000Z",
  featured: false,
  words: 10,
  readingMinutes: 1,
  fields: {},
};

before(() => {
  process.env["COSMOFRONT_BLOG_URL"] = "https://core.example/blog";
  process.env["COSMOFRONT_BLOG_KEY"] = "blog-key";
});
after(() => {
  delete process.env["COSMOFRONT_BLOG_URL"];
  delete process.env["COSMOFRONT_BLOG_KEY"];
});

function answerWith(context: TestContext, articles: unknown[]) {
  const asked: { path: string; locale: string | null; want: unknown }[] = [];
  context.mock.method(globalThis, "fetch", async (address: string | URL) => {
    const { pathname, searchParams } = new URL(address);
    asked.push({
      path: pathname,
      locale: searchParams.get("locale"),
      want: JSON.parse(defined(searchParams.get("want"))),
    });
    return Response.json({
      newest: {
        articles,
        page: 1,
        perPage: 50,
        total: articles.length,
        pages: 1,
      },
    });
  });
  return asked;
}

const feed = (options: Partial<Parameters<typeof blogRss>[0]>) =>
  blogRss({
    locale: "en",
    title: "The blog",
    description: "News of the shop",
    origin: "https://site.example",
    home: "/blog",
    article: (slug) => `/blog/${slug}`,
    ...options,
  });

test("the feed names the blog and holds one item per article, with absolute links", async (context) => {
  const draft = {
    ...summary,
    id: "a2",
    slug: "later",
    title: "Later",
    excerpt: "",
    state: "draft",
    publishedAt: null,
  };
  const asked = answerWith(context, [summary, draft]);
  const response = await feed({});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/rss+xml; charset=utf-8");
  assert.equal(
    await response.text(),
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<rss version="2.0"><channel>',
      "<title>The blog</title>",
      "<link>https://site.example/blog</link>",
      "<description>News of the shop</description>",
      "<language>en</language>",
      "<item><title>Hello</title><link>https://site.example/blog/hello</link>" +
        '<guid isPermaLink="true">https://site.example/blog/hello</guid><description>First words</description>' +
        "<pubDate>Tue, 01 Dec 2026 08:30:00 GMT</pubDate></item>",
      "<item><title>Later</title><link>https://site.example/blog/later</link>" +
        '<guid isPermaLink="true">https://site.example/blog/later</guid><description></description></item>',
      "</channel></rss>",
    ].join("\n"),
  );
  assert.deepEqual(asked, [{ path: "/blog/v1/read", locale: "en", want: { newest: { articles: { perPage: 50 } } } }]);
});

test("the feed of a blog without articles is an empty channel", async (context) => {
  answerWith(context, []);
  const text = await (await feed({ locale: "fr" })).text();
  assert.ok(text.endsWith("<language>fr</language>\n</channel></rss>"), text);
});

test("the characters XML reserves are escaped in every text and link", async (context) => {
  answerWith(context, [{ ...summary, title: "Salt & <b>pepper</b>", excerpt: "1 < 2 && 3 > 2" }]);
  const response = await feed({
    locale: "de",
    title: "Tom & <Jerry>",
    description: "a > b & c",
    home: "/blog?lang=de&view=all",
    article: (slug) => `/blog?lang=de&article=${slug}`,
  });
  const text = await response.text();
  for (const line of [
    "<title>Tom &amp; &lt;Jerry&gt;</title>",
    "<link>https://site.example/blog?lang=de&amp;view=all</link>",
    "<description>a &gt; b &amp; c</description>",
    "<title>Salt &amp; &lt;b&gt;pepper&lt;/b&gt;</title>",
    "<link>https://site.example/blog?lang=de&amp;article=hello</link>",
    '<guid isPermaLink="true">https://site.example/blog?lang=de&amp;article=hello</guid>',
    "<description>1 &lt; 2 &amp;&amp; 3 &gt; 2</description>",
  ]) {
    assert.ok(text.includes(line), line);
  }
});

test("the characters XML forbids are removed, the others kept: tab, line ends and emoji included", async (context) => {
  const dirty = "\u0000One\u0008\u000B\u000C\u001F\t\uFFFE\n\uFFFF\r\uD83C \uDF89 \u{1F389} é\u0085 \uFFFD";
  const clean = "One\t\n\r  \u{1F389} é\u0085 \uFFFD";
  answerWith(context, [{ ...summary, title: dirty, excerpt: `${dirty}<` }]);
  const text = await (await feed({ locale: "es", title: `${dirty}&`, description: dirty })).text();
  for (const line of [
    `<title>${clean}&amp;</title>`,
    `<description>${clean}</description>\n`,
    `<item><title>${clean}</title>`,
    `<description>${clean}&lt;</description><pubDate>`,
  ]) {
    assert.ok(text.includes(line), JSON.stringify(line));
  }
});
