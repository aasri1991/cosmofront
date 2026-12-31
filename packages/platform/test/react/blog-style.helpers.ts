import { strict as assert } from "node:assert";

import { BLOG_STYLE } from "../../esm/react/blog/blog-style/blog-style.constants.js";

// The style sheet as React writes it, ahead of the markup.
export const BLOG_STYLE_ELEMENT = `<style data-precedence="cosmofront" data-href="cosmofront-blog">${BLOG_STYLE}</style>`;

// The markup of a piece that needs the style sheet, which must be there once and first.
export function styled(html: string): string {
  assert.ok(html.startsWith(BLOG_STYLE_ELEMENT), html.slice(0, 200));
  const markup = html.slice(BLOG_STYLE_ELEMENT.length);
  assert.ok(!markup.includes("<style"), "a second style sheet");
  return markup;
}
