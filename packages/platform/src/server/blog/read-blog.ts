import { z } from "zod";

import { readPlatform } from "../api/read-platform.ts";
import {
  ArchiveSchema,
  ArticleAnswerSchema,
  ArticleListSchema,
  AuthorAnswerSchema,
  AuthorsSchema,
  CategoriesSchema,
  CategoryPageSchema,
  CommentsSchema,
} from "../../blog/blog.schema.ts";
import { trailOf } from "./blog.helpers.ts";
import { BLOG_READ_MAX_WANTS, BLOG_WANT_KINDS, BLOG_WANT_NAME } from "./read-blog.constants.ts";
import type { BlogRead, BlogWant, BlogWantKind } from "./read-blog.types.ts";

const ANSWERS: { [Kind in BlogWantKind]: (answer: unknown) => unknown } = {
  article: (answer) => ArticleAnswerSchema.parse(answer).article,
  articles: (answer) => ArticleListSchema.parse(answer),
  category: (answer) => CategoryPageSchema.parse(answer),
  categories: (answer) => CategoriesSchema.parse(answer),
  author: (answer) => {
    const { author, moved } = AuthorAnswerSchema.parse(answer);
    return { ...author, moved };
  },
  authors: (answer) => AuthorsSchema.parse(answer),
  archive: (answer) => ArchiveSchema.parse(answer),
  comments: (answer) => CommentsSchema.parse(answer),
};

// A listing always answers; an entry the blog does not have answers null.
const ALWAYS_ANSWERED = new Set<BlogWantKind>(["articles", "categories", "authors", "archive"]);

// An article's `category` and a category's `parent` are slugs from the top, sent as one trail; a listing's `category`
// is one slug and stays one.
const asSent = (key: string, value: unknown): unknown =>
  (key === "category" || key === "parent") && Array.isArray(value)
    ? trailOf(value.filter((slug): slug is string => typeof slug === "string"))
    : value;

function kindOf(want: BlogWant): BlogWantKind {
  const kind = BLOG_WANT_KINDS.find((each) => each in want);
  if (kind === undefined) {
    throw new Error("A blog want names none of its kinds");
  }
  return kind;
}

// Everything a page shows of the blog in one request, each read under its name: share it through React's `cache`.
export function readBlog<const Wants extends Record<string, BlogWant>>(
  locale: string,
  wants: Wants,
): Promise<BlogRead<Wants>>;
export async function readBlog(locale: string, wants: Record<string, BlogWant>): Promise<Record<string, unknown>> {
  const names = Object.keys(wants);
  if (names.length === 0 || names.length > BLOG_READ_MAX_WANTS) {
    throw new Error(`A page reads 1 to ${String(BLOG_READ_MAX_WANTS)} things of the blog at once`);
  }
  const misnamed = names.find((name) => !BLOG_WANT_NAME.test(name));
  if (misnamed !== undefined) {
    throw new Error(`"${misnamed}" is not a name for a read: a letter, then up to 39 letters, digits or underscores`);
  }
  const answer = await readPlatform("/read", { locale, want: JSON.stringify(wants, asSent) });
  if (answer === undefined) {
    throw new Error("The blog answered nothing");
  }
  const answers = z.record(z.string(), z.unknown()).parse(answer);
  const read: Record<string, unknown> = {};
  for (const [name, want] of Object.entries(wants)) {
    const kind = kindOf(want);
    const found = answers[name];
    if (found === undefined || found === null) {
      if (ALWAYS_ANSWERED.has(kind)) {
        throw new Error(`The blog answered nothing for ${name}`);
      }
      read[name] = null;
      continue;
    }
    read[name] = ANSWERS[kind](found);
  }
  return read;
}
