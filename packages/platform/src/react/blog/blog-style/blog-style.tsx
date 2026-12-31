import { BLOG_STYLE } from "./blog-style.constants.ts";

// The layout the pieces need, as plain CSS of the package's own: React puts it in the page once, however many pieces
// render it, so a site needs no line in its style sheet.
export const BlogStyle = () => (
  <style href="cosmofront-blog" precedence="cosmofront">
    {BLOG_STYLE}
  </style>
);
