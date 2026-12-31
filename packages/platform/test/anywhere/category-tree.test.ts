import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  categoryTree,
  linkBlogEntries,
  resolveBlogAddress,
  type BlogCategory,
  type BlogLinks,
  type CategoryNode,
} from "../../esm/index.js";

type Shape = [id: string, children: Shape[]];

const category = (id: string, parentId: string | null): BlogCategory => ({
  id,
  parentId,
  name: `Category ${id}`,
  slug: id,
  path: [id],
  description: "",
  picture: null,
  depth: 0,
  position: 0,
  count: 0,
  seo: {},
});
const shapeOf = (nodes: CategoryNode[]): Shape[] => nodes.map((node) => [node.id, shapeOf(node.children)]);
const links: BlogLinks = (kind, slug) => `/${kind}/${slug}`;

test("each category stands under its parent, at any depth, in the order given", () => {
  const tree = categoryTree([
    category("news", null),
    category("local", "news"),
    category("street", "local"),
    category("world", "news"),
    category("guides", null),
  ]);
  assert.deepEqual(shapeOf(tree), [
    [
      "news",
      [
        ["local", [["street", []]]],
        ["world", []],
      ],
    ],
    ["guides", []],
  ]);
  assert.equal(tree[0]?.children[0]?.name, "Category local");
});

test("a child given before its parent still stands under it", () => {
  assert.deepEqual(shapeOf(categoryTree([category("local", "news"), category("news", null)])), [
    ["news", [["local", []]]],
  ]);
});

test("a category whose parent is not in the list stands at the top", () => {
  assert.deepEqual(shapeOf(categoryTree([category("local", "gone"), category("street", "local")])), [
    ["local", [["street", []]]],
  ]);
  assert.deepEqual(categoryTree([]), []);
});

test("the list it was given is left as it was", () => {
  const categories = [category("news", null), category("local", "news")];
  const before = structuredClone(categories);
  categoryTree(categories);
  assert.deepEqual(categories, before);
});

test("an address that is not an entry's is left as written", () => {
  for (const href of [
    "article:Hello",
    "article:a--b",
    "article:-a",
    "article:",
    "page:hello",
    "mailto:a@b.example",
    "#top",
  ]) {
    assert.equal(resolveBlogAddress(href, links), href);
  }
  assert.equal(resolveBlogAddress("category:how-to-2", links), "/category/how-to-2");
  assert.equal(
    resolveBlogAddress("author:ada", () => undefined),
    undefined,
  );
});

test("a text's links that name no entry are left as written", () => {
  for (const html of [
    '<a href="article:Hello">Hi</a>',
    '<a href="page:hello">Hi</a>',
    '<a href="article:a--b">Hi</a>',
  ]) {
    assert.equal(linkBlogEntries(html, links), html);
  }
});

test("a link to an entry keeps its title", () => {
  assert.equal(
    linkBlogEntries('<a href="article:hello" title="Say hi">Hi</a>', links),
    '<a href="/article/hello" title="Say hi">Hi</a>',
  );
});

test("several links of a text each take their address", () => {
  assert.equal(
    linkBlogEntries(
      '<a href="article:one"><em>One</em></a>, <a href="category:two">two</a>, <a href="article:one">one\nagain</a>',
      links,
    ),
    '<a href="/article/one"><em>One</em></a>, <a href="/category/two">two</a>, <a href="/article/one">one\nagain</a>',
  );
});

test("a link carrying other attributes is left alone", () => {
  for (const html of [
    '<a href="article:hello" target="_blank">Hi</a>',
    '<a class="button" href="article:hello">Hi</a>',
    '<a href="https://elsewhere.example">Hi</a>',
  ]) {
    assert.equal(linkBlogEntries(html, links), html);
  }
});
