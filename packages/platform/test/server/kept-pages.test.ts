import { strict as assert } from "node:assert";
import { test } from "node:test";

import { readPlatform } from "../../esm/server/api/read-platform.js";
import { collectPage, readBlog } from "../../esm/server/index.js";
import {
  entriesOf,
  isShared,
  lowerSharedAge,
  secondsUntil,
  sharedAgeOf,
  untilOf,
} from "../../esm/server/kept-pages/kept-pages.helpers.js";
import { defined, fieldsOf } from "./server.helpers.ts";

process.env["COSMOFRONT_BLOG_URL"] = "https://core.example/cosmofront/blog";
process.env["COSMOFRONT_BLOG_KEY"] = "site-key";

const SHARED = "public, max-age=0, s-maxage=2592000";
const HOUR_MS = 3_600_000;

// The platform's answers by address (`articleRead`, `LIST_READ`, or a bare path), each with the headers core sends; `calls` lists what the package asked.
const answers = new Map<string, Response | (() => Response | Promise<Response>)>();
const calls: { path: string; search: string; headers: Headers }[] = [];
globalThis.fetch = async (address, init) => {
  const url = new URL(String(address));
  calls.push({
    path: url.pathname,
    search: url.search,
    headers: new Headers(init?.headers),
  });
  const want = url.searchParams.get("want");
  const answer = answers.get(want === null ? url.pathname : `${url.pathname}?${want}`);
  if (answer === undefined) {
    return new Response("{}", { status: 404 });
  }
  return typeof answer === "function" ? answer() : answer.clone();
};

const READ = "/cosmofront/blog/v1/read";
const articleRead = (slug: string) => `${READ}?${JSON.stringify({ post: { article: slug } })}`;
const LIST_READ = `${READ}?${JSON.stringify({ list: { articles: { perPage: 2 } } })}`;
const readArticle = async (slug: string) => (await readBlog("en", { post: { article: slug } })).post;
const readList = async () => (await readBlog("en", { list: { articles: { perPage: 2 } } })).list;

const coreAnswer = (
  body: unknown,
  { entries, until, etag = '"1"' }: { entries?: string; until?: number; etag?: string } = {},
) =>
  Response.json(body, {
    headers: {
      etag,
      ...(entries === undefined ? {} : { "cosmofront-entries": entries }),
      ...(until === undefined ? {} : { "cosmofront-until": String(until) }),
    },
  });

const picture = null;
const summary = (id: string, slug: string) => ({
  id,
  locale: "en",
  slug,
  title: slug,
  subtitle: null,
  excerpt: "",
  cover: picture,
  state: "published",
  publishedAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  featured: false,
  words: 10,
  readingMinutes: 1,
  fields: {},
});
const article = (id: string, slug: string) => ({
  ...summary(id, slug),
  moved: false,
  authors: [],
  contributors: [],
  categories: [],
  blocks: [],
  toc: [],
  seo: {},
  translations: [],
  breadcrumbs: [],
  previous: null,
  next: null,
  related: [],
});
const listing = (...articles: unknown[]) => ({
  articles,
  page: 1,
  perPage: 10,
  total: articles.length,
  pages: 1,
});

const page = (cacheControl: string, body = "<html>page</html>") =>
  new Response(body, {
    status: 200,
    headers: { "cache-control": cacheControl, "content-type": "text/html" },
  });

// A page whose body is written while it streams, reading the blog as React does under a Suspense boundary.
function streamedPage(reads: (() => Promise<unknown>)[], cacheControl = SHARED) {
  const queue = [...reads];
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async pull(controller) {
      const next = queue.shift();
      if (next === undefined) {
        controller.close();
        return;
      }
      const shown = await next();
      controller.enqueue(encoder.encode(`<p>${shown}</p>`));
    },
  });
  return new Response(body, {
    status: 200,
    headers: { "cache-control": cacheControl },
  });
}

const sharedAgeIn = (response: Response) => sharedAgeOf(defined(response.headers.get("cache-control")));

const get = (path = "/blog") => new Request(`https://site.example${path}`);

test("case C30: a blog answer's entries and due time are remembered, and a 'not modified' answer carries them", async () => {
  const due = Date.now() + HOUR_MS;
  answers.set(
    articleRead("first"),
    coreAnswer({ post: { article: article("a1", "first") } }, { entries: "a1, c1 ,u1", until: due }),
  );
  const first = await collectPage(get("/blog/first"), async () => {
    await readArticle("first");
    return page(SHARED);
  });
  assert.equal(first.headers.get("x-cosmofront-entries"), "a1,c1,u1");
  assert.equal(sharedAgeIn(first), 3600);

  answers.set(articleRead("first"), () => new Response(null, { status: 304 }));
  const again = await collectPage(get("/blog/first"), async () => {
    const read = await readArticle("first");
    assert.equal(read?.id, "a1");
    return page(SHARED);
  });
  assert.equal(calls.at(-1)?.headers.get("if-none-match"), '"1"');
  assert.equal(again.headers.get("x-cosmofront-entries"), "a1,c1,u1");
  const seconds = sharedAgeIn(again);
  assert.ok(seconds !== undefined && seconds <= 3600 && seconds >= 3598, String(seconds));
});

test("case C30: the last good answer served while the platform fails still names its entries, and its page is kept a minute", async () => {
  answers.set(articleRead("second"), coreAnswer({ post: { article: article("a2", "second") } }, { entries: "a2" }));
  await readArticle("second");
  answers.set(articleRead("second"), () => new Response("down", { status: 503 }));
  const errors = console.error;
  console.error = () => undefined;
  const served = await collectPage(get("/blog/second"), async () => {
    await readArticle("second");
    return page(SHARED);
  }).finally(() => {
    console.error = errors;
  });
  assert.equal(served.headers.get("x-cosmofront-entries"), "a2");
  assert.equal(sharedAgeIn(served), 60);

  // The platform answers again: the page is kept as long as its route says.
  answers.set(articleRead("second"), coreAnswer({ post: { article: article("a2", "second") } }, { entries: "a2" }));
  const back = await collectPage(get("/blog/second"), async () => {
    await readArticle("second");
    return page(SHARED);
  });
  assert.equal(back.headers.get("cache-control"), SHARED);
});

test("case C30: a remembered answer never keeps a page past its next scheduled article", async () => {
  const due = Date.now() + 20_000;
  answers.set(
    articleRead("third"),
    coreAnswer({ post: { article: article("a3", "third") } }, { entries: "a3", until: due }),
  );
  await readArticle("third");
  answers.set(articleRead("third"), () => new Response("down", { status: 503 }));
  const errors = console.error;
  console.error = () => undefined;
  const served = await collectPage(get("/blog/third"), async () => {
    await readArticle("third");
    return page(SHARED);
  }).finally(() => {
    console.error = errors;
  });
  const seconds = sharedAgeIn(served);
  assert.ok(seconds !== undefined && seconds <= 20 && seconds >= 18, String(seconds));
});

test("case C31: reads made while the page streams are collected, every entry once", async () => {
  const soon = Date.now() + 90_000;
  const later = Date.now() + 2 * HOUR_MS;
  answers.set(
    articleRead("third"),
    coreAnswer({ post: { article: article("a3", "third") } }, { entries: "a3,c1", until: later }),
  );
  answers.set(
    LIST_READ,
    coreAnswer(
      { list: listing(summary("a4", "fourth"), summary("a3", "third")) },
      {
        entries: "a4,a3,c1",
        until: soon,
      },
    ),
  );
  const response = await collectPage(get("/blog/third"), async () => {
    const shown = await readArticle("third");
    return streamedPage([
      async () => defined(shown).title,
      // Started by a timer, as a deferred render is: it still belongs to this page.
      () => new Promise((resolve) => setTimeout(() => resolve(readList().then((list) => list.total)), 5)),
    ]);
  });
  assert.equal(await response.text(), "<p>third</p><p>2</p>");
  assert.equal(response.headers.get("x-cosmofront-entries"), "a3,c1,a4");
  const seconds = sharedAgeIn(response);
  assert.ok(seconds !== undefined && seconds >= 89 && seconds <= 90, String(seconds));
  assert.match(defined(response.headers.get("cache-control")), /^public, max-age=0, s-maxage=\d+$/);
});

test("case C31: two pages sharing one call each note what it showed, and a page notes nothing of another's reads", async () => {
  const { promise: held, resolve: release } = Promise.withResolvers<void>();
  answers.set(articleRead("shared"), async () => {
    await held;
    return coreAnswer({ post: { article: article("a5", "shared") } }, { entries: "a5" });
  });
  const before = calls.length;
  const pages = [1, 2].map(() =>
    collectPage(get("/blog/shared"), async () => {
      await readArticle("shared");
      return page(SHARED);
    }),
  );
  const alone = collectPage(get("/about"), async () => page(SHARED));
  release();
  const [first, second, other] = await Promise.all([...pages, alone]);
  assert.equal(calls.length - before, 1);
  assert.equal(first?.headers.get("x-cosmofront-entries"), "a5");
  assert.equal(second?.headers.get("x-cosmofront-entries"), "a5");
  assert.equal(other?.headers.get("x-cosmofront-entries"), null);
});

test("case C31: the keep time is lowered, never raised, and never under a second", async () => {
  answers.set(
    articleRead("due"),
    coreAnswer({ post: { article: article("a6", "due") } }, { entries: "a6", until: Date.now() - 5000 }),
  );
  const due = await collectPage(get("/blog/due"), async () => {
    await readArticle("due");
    return page(SHARED);
  });
  assert.equal(sharedAgeIn(due), 1);

  answers.set(
    articleRead("far"),
    coreAnswer({ post: { article: article("a7", "far") } }, { entries: "a7", until: Date.now() + 400 * 24 * HOUR_MS }),
  );
  const far = await collectPage(get("/blog/far"), async () => {
    await readArticle("far");
    return page("public, max-age=0, s-maxage=60");
  });
  assert.equal(far.headers.get("cache-control"), "public, max-age=0, s-maxage=60");
});

test("case C31: a page that reads no blog entry carries no entries header, and loses one it set itself", async () => {
  const response = await collectPage(get("/"), async () => {
    const answer = page(SHARED);
    answer.headers.set("x-cosmofront-entries", "forged");
    return answer;
  });
  assert.equal(response.headers.get("x-cosmofront-entries"), null);
  assert.equal(response.headers.get("cache-control"), SHARED);
  assert.equal(await response.text(), "<html>page</html>");
});

test("case C31: a page showing more entries than it may be labelled with is not kept", async () => {
  answers.set(articleRead("crowded"), coreAnswer({ post: { article: article("a10", "crowded") } }, { entries: "a10" }));
  answers.set(
    "/cosmofront/blog/v1/categories",
    coreAnswer({ categories: [] }, { entries: "*", until: Date.now() + HOUR_MS }),
  );
  const response = await collectPage(get("/blog/crowded"), async () => {
    await readArticle("crowded");
    await readPlatform("/categories", { locale: "en" });
    return page(SHARED);
  });
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal(response.headers.get("x-cosmofront-entries"), null);
  assert.equal(await response.text(), "<html>page</html>");
});

test("case C32: a private page, an error, a redirection and anything but a GET stream as they came", async () => {
  answers.set(
    articleRead("private"),
    coreAnswer({ post: { article: article("a8", "private") } }, { entries: "a8", until: Date.now() + 1000 }),
  );
  const kinds: [Request, () => Response][] = [
    [get("/account"), () => page("private, no-store")],
    [get("/account"), () => page("public, s-maxage=0")],
    [get("/account"), () => page("public, max-age=600")],
    [
      get("/gone"),
      () =>
        new Response("gone", {
          status: 404,
          headers: { "cache-control": SHARED },
        }),
    ],
    [
      get("/moved"),
      () =>
        new Response(null, {
          status: 308,
          headers: { location: "/", "cache-control": SHARED },
        }),
    ],
    [new Request("https://site.example/blog", { method: "POST", body: "x" }), () => page(SHARED)],
    [
      new Request("https://site.example/blog", { method: "HEAD" }),
      () => new Response(null, { headers: { "cache-control": SHARED } }),
    ],
    [get("/plain"), () => new Response("no header")],
  ];
  for (const [request, make] of kinds) {
    const made: Response[] = [];
    const response = await collectPage(request, async () => {
      await readArticle("private");
      const answer = make();
      made.push(answer);
      return answer;
    });
    assert.equal(response, made[0], `${request.method} ${request.url} ${made[0]?.headers.get("cache-control")}`);
    assert.equal(response.headers.get("x-cosmofront-entries"), null);
    assert.equal(response.bodyUsed, false);
  }
});

test("a read outside a page notes nothing and still answers", async () => {
  answers.set(
    "/cosmofront/blog/v1/articles/outside",
    coreAnswer({ article: article("a9", "outside") }, { entries: "a9" }),
  );
  const read = fieldsOf(await readPlatform("/articles/outside", { locale: "en" }));
  assert.equal(fieldsOf(read["article"])["id"], "a9");
});

test("the headers' values are read strictly", () => {
  assert.deepEqual(entriesOf(null), []);
  assert.deepEqual(entriesOf(" a , ,b,"), ["a", "b"]);
  assert.equal(untilOf(null), undefined);
  assert.equal(untilOf("1765000000000"), 1765000000000);
  assert.equal(untilOf("soon"), undefined);
  assert.equal(untilOf("-5"), undefined);
  assert.equal(untilOf("1e3"), undefined);
  assert.equal(untilOf("99999999999999999999"), undefined);
});

test("a shared answer is public with a shared age above 0", () => {
  assert.equal(isShared(SHARED), true);
  assert.equal(isShared("Public, S-MaxAge=10"), true);
  assert.equal(isShared("public, s-maxage=0"), false);
  assert.equal(isShared("public, max-age=60"), false);
  assert.equal(isShared("private, s-maxage=60"), false);
  assert.equal(isShared("public, no-store, s-maxage=60"), false);
  assert.equal(isShared("s-maxage=60"), false);
  assert.equal(isShared("public, s-maxage=soon"), false);
});

test("lowering the shared age touches that directive alone", () => {
  assert.equal(lowerSharedAge("public, max-age=0, s-maxage=2592000", 30), "public, max-age=0, s-maxage=30");
  assert.equal(lowerSharedAge("public,s-maxage=20,max-age=0", 30), "public, s-maxage=20, max-age=0");
  assert.equal(lowerSharedAge("public, S-MAXAGE=600", 30), "public, s-maxage=30");
  assert.equal(secondsUntil(10_500, 10_000), 1);
  assert.equal(secondsUntil(9_000, 10_000), 1);
  assert.equal(secondsUntil(70_001, 10_000), 61);
});
