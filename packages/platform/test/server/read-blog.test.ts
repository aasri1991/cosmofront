import { strict as assert } from "node:assert";
import { test } from "node:test";

import { trailOf } from "../../esm/server/blog/blog.helpers.js";
import { collectPage, readBlog, type BlogWant, type BlogWantKind } from "../../esm/server/index.js";
import { defined } from "./server.helpers.ts";

process.env["COSMOFRONT_BLOG_URL"] = "https://core.example/cosmofront/blog";
process.env["COSMOFRONT_BLOG_KEY"] = "site-key";

const calls: { url: URL; headers: Headers }[] = [];
let answer = () => Response.json({});
globalThis.fetch = async (address, init) => {
  calls.push({
    url: new URL(String(address)),
    headers: new Headers(init?.headers),
  });
  return answer();
};

const summary = (id: string, slug: string) => ({
  id,
  locale: "en",
  slug,
  title: slug,
  subtitle: null,
  excerpt: "",
  cover: null,
  state: "published",
  publishedAt: null,
  updatedAt: "2026-12-01T00:00:00.000Z",
  featured: false,
  words: 1,
  readingMinutes: 1,
  fields: {},
  ignoredByThisPackage: true,
});
const comments = {
  open: true,
  order: "newest",
  page: 1,
  perPage: 10,
  pages: 1,
  threads: 0,
  total: 0,
  comments: [],
};
const article = {
  ...summary("a1", "hello"),
  moved: false,
  authors: [],
  contributors: [{ name: "Paul Roy", role: "Photographs" }],
  categories: [],
  blocks: [{ type: "html", tag: "p", html: "Hi" }, { type: "hologram" }],
  toc: [],
  seo: {},
  translations: [],
  breadcrumbs: [],
  previous: null,
  next: null,
  related: [],
  comments,
};
const category = {
  id: "c1",
  slug: "advice",
  name: "Advice",
  path: ["advice"],
  description: "",
  picture: null,
  parentId: null,
  depth: 0,
  position: 0,
  count: 1,
  seo: {},
};
const author = {
  id: "u1",
  slug: "ana",
  name: "Ana",
  role: null,
  picture: null,
  bio: "",
  email: null,
  links: [],
  fields: {},
  count: 1,
};

test("case C36: one request answers every name the page gives, each parsed by its kind", async () => {
  answer = () =>
    Response.json(
      {
        post: { article },
        more: {
          articles: [summary("a2", "next")],
          page: 1,
          perPage: 3,
          total: 1,
          pages: 1,
        },
        section: { category, moved: false, ancestors: [], children: [] },
        sections: {
          categories: [category],
          page: 1,
          perPage: 100,
          total: 1,
          pages: 1,
        },
        writer: { author, moved: true },
        writers: { authors: [author], page: 2, perPage: 1, total: 2, pages: 2 },
        months: {
          months: [{ year: 2026, month: 12, count: 1 }],
          page: 1,
          perPage: 100,
          total: 1,
          pages: 1,
        },
        thread: comments,
      },
      { headers: { "cosmofront-entries": "a1,a2,c1,u1" } },
    );
  const wants = {
    post: {
      article: "hello",
      category: ["guides", "advice"],
      chain: "category",
      related: 3,
      comments: "newest",
    },
    more: {
      articles: {
        perPage: 3,
        exclude: ["hello"],
        include: ["authors"],
        featured: true,
      },
    },
    section: { category: "advice", parent: [] },
    sections: { categories: true },
    writer: { author: "ana" },
    writers: { authors: { page: 2, perPage: 1 } },
    months: { archive: true },
    thread: { comments: "a1", page: 2, perPage: 25, order: "oldest" },
  } satisfies Record<string, BlogWant>;
  const response = await collectPage(new Request("https://site.example/blog/hello"), async () => {
    const read = await readBlog("en", wants);
    assert.deepEqual(Object.keys(read), Object.keys(wants));
    assert.equal(read.post?.id, "a1");
    assert.deepEqual(read.post?.blocks, [{ type: "html", tag: "p", html: "Hi" }]);
    assert.equal(read.post?.comments?.open, true);
    assert.equal("ignoredByThisPackage" in defined(read.more.articles[0]), false);
    assert.equal(read.section?.category.slug, "advice");
    assert.equal(read.sections.categories[0]?.id, "c1");
    assert.deepEqual([read.writer?.slug, read.writer?.moved], ["ana", true]);
    assert.equal(read.writers.authors[0]?.id, "u1");
    assert.deepEqual([read.writers.page, read.writers.pages], [2, 2]);
    assert.deepEqual(read.months, {
      months: [{ year: 2026, month: 12, count: 1 }],
      page: 1,
      perPage: 100,
      total: 1,
      pages: 1,
    });
    assert.equal(read.thread?.order, "newest");
    return new Response("page", {
      headers: { "cache-control": "public, max-age=0, s-maxage=600" },
    });
  });
  assert.equal(calls.length, 1);
  const { url, headers } = defined(calls[0]);
  assert.equal(url.pathname, "/cosmofront/blog/v1/read");
  assert.equal(url.searchParams.get("locale"), "en");
  assert.deepEqual(JSON.parse(defined(url.searchParams.get("want"))), {
    ...wants,
    post: { ...wants.post, category: "guides/advice" },
    section: { category: "advice" },
  });
  assert.equal(headers.get("authorization"), "Bearer site-key");
  assert.equal(response.headers.get("x-cosmofront-entries"), "a1,a2,c1,u1");
});

test("case C36: an entry the blog does not have answers null, a missing listing is an error", async () => {
  answer = () => Response.json({ post: null, writer: null, thread: null, section: null });
  const read = await readBlog("en", {
    post: { article: "gone" },
    writer: { author: "gone" },
    thread: { comments: "gone" },
    section: { category: "gone" },
  });
  assert.deepEqual(read, {
    post: null,
    writer: null,
    thread: null,
    section: null,
  });

  answer = () => Response.json({ list: null });
  await assert.rejects(readBlog("en", { list: { articles: {} } }), /nothing for list/);
});

test("case C36: no name, or more than the platform takes, is refused before any call", async () => {
  const before = calls.length;
  await assert.rejects(readBlog("en", {}), /1 to 12/);
  const many = Object.fromEntries(
    Array.from({ length: 13 }, (_, index): [string, BlogWant] => [`want${index}`, { archive: true }]),
  );
  await assert.rejects(readBlog("en", many), /1 to 12/);
  await assert.rejects(readBlog("en", { "my-post": { archive: true } }), /not a name/);
  await assert.rejects(readBlog("en", { _post: { archive: true } }), /not a name/);
  assert.equal(calls.length, before);
});

test("the same wants asked by two parts of a page share one call", async () => {
  const empty = { months: [], page: 1, perPage: 100, total: 0, pages: 0 };
  answer = () => Response.json({ months: empty }, { headers: { etag: '"7"' } });
  const before = calls.length;
  const [first, second] = await Promise.all([
    readBlog("fr", { months: { archive: true } }),
    readBlog("fr", { months: { archive: true } }),
  ]);
  assert.equal(calls.length - before, 1);
  assert.deepEqual(first, second);

  answer = () => new Response(null, { status: 304 });
  assert.deepEqual(await readBlog("fr", { months: { archive: true } }), {
    months: empty,
  });
  assert.equal(calls.at(-1)?.headers.get("if-none-match"), '"7"');
});

const wantsSent = (): unknown => JSON.parse(defined(defined(calls.at(-1)).url.searchParams.get("want")));

test("a trail is the slugs from the top joined by slashes, and nothing when there are none", () => {
  assert.equal(trailOf(["food", "cakes"]), "food/cakes");
  assert.equal(trailOf(["food"]), "food");
  assert.equal(trailOf([]), undefined);
  assert.equal(trailOf(undefined), undefined);
});

test("an article's category and a category's parents are sent as trails, a listing's category as its one slug", async () => {
  answer = () => Response.json({ list: { articles: [], page: 2, perPage: 5, total: 5, pages: 1 } });
  const list = {
    page: 2,
    perPage: 5,
    category: "cakes",
    exact: true,
    author: "ana",
    featured: false,
    year: 2026,
    month: 12,
    exclude: ["a7", "a8"],
    sort: "updated",
    include: ["authors", "categories"],
  } as const;
  await readBlog("en", {
    post: { article: "crème/brûlée?", category: ["food", "cakes"] },
    bare: { article: "plain", category: [] },
    section: { category: "pâtes", parent: ["cuisine", "italie"] },
    top: { category: "cakes" },
    list: { articles: list },
  });
  assert.deepEqual(wantsSent(), {
    post: { article: "crème/brûlée?", category: "food/cakes" },
    bare: { article: "plain" },
    section: { category: "pâtes", parent: "cuisine/italie" },
    top: { category: "cakes" },
    list: { articles: list },
  });
});

test("an article, a category or an author says whether the address that read it is an old one", async () => {
  for (const moved of [true, false]) {
    answer = () =>
      Response.json({
        post: { article: { ...article, moved } },
        section: { category, moved, ancestors: [], children: [] },
        writer: { author, moved },
      });
    const read = await readBlog(moved ? "en" : "fr", {
      post: { article: "old" },
      section: { category: "old" },
      writer: { author: "old" },
    });
    assert.equal(read.post?.moved, moved);
    assert.deepEqual(read.section, { category, moved, ancestors: [], children: [] });
    assert.deepEqual(read.writer, { ...author, moved });
  }
});

test("the categories, the authors and the archive are read a page at a time, as the page asks", async () => {
  const paged = {
    sections: { categories: [category], page: 2, perPage: 10, total: 11, pages: 2 },
    writers: { authors: [author], page: 1, perPage: 100, total: 1, pages: 1 },
    months: { months: [], page: 3, perPage: 12, total: 25, pages: 3 },
  };
  answer = () => Response.json(paged);
  const wants = {
    sections: { categories: { page: 2, perPage: 10 } },
    writers: { authors: true },
    months: { archive: { page: 3, perPage: 12 } },
  } satisfies Record<string, BlogWant>;
  assert.deepEqual(await readBlog("en", wants), paged);
  assert.deepEqual(wantsSent(), wants);
});

const LISTINGS: BlogWant[] = [{ articles: {} }, { categories: true }, { authors: true }, { archive: true }];
const WANTS: Record<BlogWantKind, BlogWant> = {
  article: { article: "misshapen" },
  articles: { articles: {} },
  category: { category: "misshapen" },
  categories: { categories: true },
  author: { author: "misshapen" },
  authors: { authors: true },
  archive: { archive: true },
  comments: { comments: "misshapen" },
};

test("a listing of any kind the platform has nothing for is an error, and so is no answer at all", async () => {
  answer = () => Response.json({ list: null });
  for (const want of LISTINGS) {
    await assert.rejects(readBlog("xx", { list: want }), { message: "The blog answered nothing for list" });
  }
  answer = () => Response.json({}, { status: 404 });
  await assert.rejects(readBlog("xx", { post: { article: "gone" } }), { message: "The blog answered nothing" });
});

test("an answer of the wrong shape is refused, whatever its kind", async () => {
  answer = () => Response.json({ read: { unexpected: true } });
  for (const [kind, want] of Object.entries(WANTS)) {
    await assert.rejects(readBlog("zz", { read: want }), { name: "ZodError" }, kind);
  }
  answer = () => Response.json({ read: { categories: [category] } });
  await assert.rejects(readBlog("yy", { read: { categories: true } }), { name: "ZodError" });
  answer = () => Response.json("not names");
  await assert.rejects(readBlog("yy", { read: { article: "hello" } }), { name: "ZodError" });
});
