import type { BlogCategory, CategoryNode } from "./blog.schema.ts";

export type BlogLinkKind = "article" | "category" | "author";

// The site's address of an entry a text links to as `article:slug`; undefined when the site has no such page.
export type BlogLinks = (kind: BlogLinkKind, slug: string) => string | undefined;

const BLOG_LINK = /^(article|category|author):([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const ENTRY_LINK = /<a href="((?:article|category|author):[a-z0-9-]+)"(?: title="[^"]*")?>([\s\S]*?)<\/a>/g;

function readBlogLink(href: string): { kind: BlogLinkKind; slug: string } | undefined {
  const match = BLOG_LINK.exec(href);
  const kind = match?.[1];
  const slug = match?.[2];
  if (slug === undefined || (kind !== "article" && kind !== "category" && kind !== "author")) {
    return undefined;
  }
  return { kind, slug };
}

// An address the blog gave, a link to one of its entries included.
export function resolveBlogAddress(href: string, links: BlogLinks): string | undefined {
  const link = readBlogLink(href);
  return link === undefined ? href : links(link.kind, link.slug);
}

// Written as the platform writes a text's own attributes, which the blog's pieces read back.
const escapeAttribute = (value: string): string =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

// The entries a text links to, given the site's addresses; a link to a page the site lacks keeps its words alone.
export function linkBlogEntries(html: string, links: BlogLinks): string {
  return html.replace(ENTRY_LINK, (whole, href: string, words: string) => {
    const address = resolveBlogAddress(href, links);
    // A function: a `$` in the address is not a pattern of `replace`.
    return address === undefined ? words : whole.replace(href, () => escapeAttribute(address));
  });
}

// The categories as a tree, for a menu: they come in that order already.
export function categoryTree(categories: BlogCategory[]): CategoryNode[] {
  const nodes = new Map(
    categories.map((category): [string, CategoryNode] => [category.id, { ...category, children: [] }]),
  );
  const roots: CategoryNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId === null ? undefined : nodes.get(node.parentId);
    if (parent === undefined) {
      roots.push(node);
    } else {
      parent.children.push(node);
    }
  }
  return roots;
}
