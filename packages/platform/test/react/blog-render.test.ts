import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import type { BlogLinks } from "../../esm/index.js";
import { Blog, Comments } from "../../esm/react/index.js";
import { BLOG_STYLE_ELEMENT } from "./blog-style.helpers.ts";

const links: BlogLinks = (kind, slug) => (kind === "author" ? undefined : `/${kind}/${slug}`);
const html = (block: { tag: string; html: string }, props: { className?: string } = {}) =>
  renderToStaticMarkup(
    createElement(Blog.Html, {
      block: { type: "html", ...block },
      links,
      ...props,
    }),
  );

test("a text block is its own element, the site's class on it", () => {
  assert.equal(
    html({ tag: "h2", html: '<h2 id="a&amp;b">Hi <em>there</em></h2>' }, { className: "title" }),
    '<h2 id="a&amp;b" class="title">Hi <em>there</em></h2>',
  );
  assert.equal(html({ tag: "hr", html: "<hr />" }, { className: "line" }), '<hr class="line"/>');
  assert.equal(
    html({
      tag: "p",
      html: '<p><a href="article:hello">Hi</a> <a href="author:me">me</a></p>',
    }),
    '<p><a href="/article/hello">Hi</a> me</p>',
  );
});

test("an element the package cannot take apart is shown as the platform wrote it", () => {
  const written = '<p data-kind="x">Hi</p>';
  assert.equal(html({ tag: "p", html: written }), `${BLOG_STYLE_ELEMENT}<div class="blog-html">${written}</div>`);
});

test("a commenter's name never becomes markup", () => {
  const comment = {
    html: "<p>Yes</p>",
    replyTo: { id: null, name: '<img src=x onerror="a()">&' },
  };
  assert.equal(
    renderToStaticMarkup(createElement(Comments.Body, { comment })),
    '<div class="comment-body"><p><span class="comment-mention">' +
      "@&#60;img src=x onerror=&#34;a()&#34;&#62;&#38;</span> Yes</p></div>",
  );
});
