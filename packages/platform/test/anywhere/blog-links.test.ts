import { strict as assert } from "node:assert";
import { test } from "node:test";

import { linkBlogEntries, resolveBlogAddress, type BlogLinks } from "../../esm/index.js";

test("a text's links to entries take the site's addresses", () => {
  const links: BlogLinks = (kind, slug) => (kind === "author" ? undefined : `/${kind}/${slug}`);
  assert.equal(
    linkBlogEntries('<p><a href="article:hello">Hi</a> and <a href="author:me">me</a></p>', links),
    '<p><a href="/article/hello">Hi</a> and me</p>',
  );
  assert.equal(resolveBlogAddress("https://elsewhere.example", links), "https://elsewhere.example");
});

test("the site's address is written as an attribute: its marks escaped, a `$` left as it is", () => {
  const links: BlogLinks = (kind, slug) => `/${kind}?slug=${slug}&from="$&"<b>`;
  assert.equal(
    linkBlogEntries('<a href="article:hello" title="Hello">Hi</a>', links),
    '<a href="/article?slug=hello&amp;from=&quot;$&amp;&quot;&lt;b&gt;" title="Hello">Hi</a>',
  );
});
