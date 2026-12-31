import { createElement } from "react";

import { linkBlogEntries } from "../../../blog/links.ts";
import { joinClasses } from "../../react.helpers.ts";
import type { PieceProps } from "../blog.types.ts";
import { BlogStyle } from "../blog-style/blog-style.tsx";
import { ELEMENT, VOID_ELEMENT } from "./blog-html.constants.ts";
import { attributesOf } from "./blog-html.helpers.ts";

// One element of the text as its own tag, so the site styles it as a paragraph, a heading or a list: `className`
// lands on the element itself.
export function BlogHtml({ block, links, className }: PieceProps<"html">) {
  const html = linkBlogEntries(block.html, links);
  const lone = VOID_ELEMENT.exec(html)?.[1];
  if (lone !== undefined) {
    return createElement(lone.toLowerCase(), className === undefined ? {} : { className });
  }
  const match = ELEMENT.exec(html);
  const tag = match?.[1]?.toLowerCase();
  const attributes = attributesOf(match?.[2] ?? "");
  if (match === null || tag !== block.tag || attributes === undefined) {
    return (
      <>
        <BlogStyle />
        <div className={joinClasses("blog-html", className)} dangerouslySetInnerHTML={{ __html: html }} />
      </>
    );
  }
  const classes = joinClasses(attributes["className"], className);
  return createElement(tag, {
    ...attributes,
    ...(classes === undefined ? {} : { className: classes }),
    dangerouslySetInnerHTML: { __html: match[3] ?? "" },
  });
}
