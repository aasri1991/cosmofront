import type { BlogWantKind, BlogWantOptions } from "./read-blog.types.ts";

// The most reads one page asks for at once, and the names it may give them: the platform refuses others.
export const BLOG_READ_MAX_WANTS = 12;
export const BLOG_WANT_NAME = /^[A-Za-z][A-Za-z0-9_]{0,39}$/;

export const BLOG_WANT_OPTIONS = {
  article: ["category", "chain", "related", "comments"],
  articles: [
    "page",
    "perPage",
    "category",
    "exact",
    "author",
    "featured",
    "year",
    "month",
    "exclude",
    "sort",
    "include",
  ],
  category: ["parent"],
  categories: ["page", "perPage"],
  author: [],
  authors: ["page", "perPage"],
  archive: ["page", "perPage"],
  comments: ["page", "perPage", "order"],
} as const satisfies { [Kind in BlogWantKind]: readonly (keyof BlogWantOptions[Kind])[] };

// Checked in this order: an article's options share their names with two kinds.
export const BLOG_WANT_KINDS = Object.keys(BLOG_WANT_OPTIONS).filter(
  (kind): kind is BlogWantKind => kind in BLOG_WANT_OPTIONS,
);
