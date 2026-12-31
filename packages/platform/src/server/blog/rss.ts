import { readBlog } from "./read-blog.ts";

const RSS_ARTICLES = 50;

// Everything but the characters XML 1.0 allows: one of them makes a reader refuse the whole feed.
const NOT_XML = /[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu;

const escapeXml = (text: string): string =>
  text.replace(NOT_XML, "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// A feed of the newest articles, each with its excerpt, for a route such as `/blog/rss.xml`.
export async function blogRss(options: {
  locale: string;
  title: string;
  description: string;
  // The site's public address, and the paths of the blog's home and of each article.
  origin: string;
  home: string;
  article: (slug: string) => string;
}): Promise<Response> {
  const absolute = (path: string) => escapeXml(new URL(path, options.origin).href);
  const { newest } = await readBlog(options.locale, { newest: { articles: { perPage: RSS_ARTICLES } } });
  const items = newest.articles.map((article) =>
    [
      "<item>",
      `<title>${escapeXml(article.title)}</title>`,
      `<link>${absolute(options.article(article.slug))}</link>`,
      `<guid isPermaLink="true">${absolute(options.article(article.slug))}</guid>`,
      `<description>${escapeXml(article.excerpt)}</description>`,
      article.publishedAt === null ? "" : `<pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>`,
      "</item>",
    ].join(""),
  );
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0"><channel>',
    `<title>${escapeXml(options.title)}</title>`,
    `<link>${absolute(options.home)}</link>`,
    `<description>${escapeXml(options.description)}</description>`,
    `<language>${escapeXml(options.locale)}</language>`,
    ...items,
    "</channel></rss>",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
