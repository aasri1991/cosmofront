import { z } from "zod";

// The shapes the platform's blog answers in. They read what this package was written for and let through what the
// platform added since: a field it does not know is ignored, a block it does not know is left out.

const PictureSchema = z.object({
  src: z.string(),
  alt: z.string(),
  focus: z.tuple([z.number(), z.number()]).optional(),
  zoom: z.number().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});
const SeoSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  canonical: z.string().optional(),
  noindex: z.boolean().optional(),
});
const FieldValueSchema = z.union([z.string(), z.number(), z.boolean(), z.array(z.string())]);
const FieldsSchema = z.record(z.string(), z.unknown()).transform((fields) => {
  const known: Record<string, z.infer<typeof FieldValueSchema>> = {};
  for (const [name, value] of Object.entries(fields)) {
    const read = FieldValueSchema.safeParse(value);
    if (read.success) {
      known[name] = read.data;
    }
  }
  return known;
});
const CategoryRefSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  // The slugs from the top category down to this one.
  path: z.array(z.string()),
});
const AuthorRefSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  role: z.string().nullable(),
  picture: PictureSchema.nullable(),
});
// Credited beside the authors by name alone: no page, no slug, no picture.
const ContributorSchema = z.object({ name: z.string(), role: z.string().nullable() });

const SummarySchema = z.object({
  id: z.string(),
  locale: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string().nullable(),
  excerpt: z.string(),
  cover: PictureSchema.nullable(),
  // "draft", "scheduled" or "published"; only the draft site sees the first two.
  state: z.string(),
  publishedAt: z.string().nullable(),
  updatedAt: z.string(),
  featured: z.boolean(),
  words: z.number(),
  readingMinutes: z.number(),
  fields: FieldsSchema,
  // Only when the list asked for them with `include`.
  authors: z.array(AuthorRefSchema).optional(),
  // With the authors.
  contributors: z.array(ContributorSchema).optional(),
  categories: z.array(CategoryRefSchema).optional(),
});

export type BlogPicture = z.infer<typeof PictureSchema>;

export type BlogBlock =
  // One element of the text, sanitized: `tag` is its name (p, h2, h3, ul, ol, blockquote, pre, table, hr…).
  | { type: "html"; tag: string; html: string }
  | (BlogPicture & { type: "picture"; id: string | null; caption: string | null })
  | {
      type: "gallery";
      id: string;
      pictures: (BlogPicture & { id: string; caption: string | null })[];
    }
  | {
      type: "video";
      id: string;
      // The file to play by default; `sources` are a stored video's encoded files, largest first, at the site's own
      // paths (`/videos/<key>/<side>.mp4`).
      src: string;
      sources: { src: string; width: number; height: number }[];
      width: number | null;
      height: number | null;
      duration: number | null;
      poster: BlogPicture | null;
    }
  | { type: "file"; id: string; src: string; name: string }
  // `provider` names the host, such as "youtube", "vimeo", "maps" or "spotify".
  | { type: "embed"; provider: string; url: string; src: string }
  | { type: "button"; label: string; href: string }
  // `tone` is "info", "tip" or "warning" today.
  | { type: "callout"; tone: string; blocks: BlogBlock[] }
  | { type: "columns"; columns: BlogBlock[][] };

const KnownBlockSchema: z.ZodType<BlogBlock> = z.lazy(() =>
  z.union([
    z.object({ type: z.literal("html"), tag: z.string(), html: z.string() }),
    PictureSchema.extend({
      type: z.literal("picture"),
      id: z.string().nullable(),
      caption: z.string().nullable(),
    }),
    z.object({
      type: z.literal("gallery"),
      id: z.string(),
      pictures: z.array(PictureSchema.extend({ id: z.string(), caption: z.string().nullable() })),
    }),
    z.object({
      type: z.literal("video"),
      id: z.string(),
      src: z.string(),
      sources: z.array(z.object({ src: z.string(), width: z.number(), height: z.number() })),
      width: z.number().nullable(),
      height: z.number().nullable(),
      duration: z.number().nullable(),
      poster: PictureSchema.nullable(),
    }),
    z.object({ type: z.literal("file"), id: z.string(), src: z.string(), name: z.string() }),
    z.object({ type: z.literal("embed"), provider: z.string(), url: z.string(), src: z.string() }),
    z.object({ type: z.literal("button"), label: z.string(), href: z.string() }),
    z.object({ type: z.literal("callout"), tone: z.string(), blocks: BlocksSchema }),
    z.object({ type: z.literal("columns"), columns: z.array(BlocksSchema) }),
  ]),
);
// Read one by one: a kind of block the platform added after this package was written is left out, the rest shows.
const BlocksSchema: z.ZodType<BlogBlock[]> = z.array(z.unknown()).transform((blocks) =>
  blocks.flatMap((block) => {
    const read = KnownBlockSchema.safeParse(block);
    return read.success ? [read.data] : [];
  }),
);

// Readers' comments, as the platform cleaned them.
export const CommentSchema = z.object({
  id: z.string(),
  parentId: z.string().nullable(),
  author: z.object({ name: z.string(), id: z.string().nullable() }),
  // Written by the site's owner from the editor.
  owner: z.boolean(),
  // The reply a reply answers in its thread, shown as « @name » by `Comments.Body`; `id` is null once that reply is gone.
  replyTo: z.object({ id: z.string().nullable(), name: z.string() }).nullable(),
  // Cleaned by the platform: inline formatting, quotes, lists, code and links with `rel="nofollow ugc"`.
  html: z.string(),
  text: z.string(),
  // What the author wrote: the text a form opens on to edit it.
  markdown: z.string(),
  createdAt: z.string(),
  editedAt: z.string().nullable(),
});

// A reply with its first replies, as YouTube shows them: the third level takes none, its `replies` empty.
export const BranchSchema = CommentSchema.extend({
  replies: z.array(CommentSchema),
  replyCount: z.number(),
  moreReplies: z.number(),
});

// A top comment with its first replies, each with its own; `moreReplies` follow them, read with `listReplies`.
export const ThreadSchema = CommentSchema.extend({
  replies: z.array(BranchSchema),
  replyCount: z.number(),
  moreReplies: z.number(),
});

export const CommentsSchema = z.object({
  // Whether the article takes new comments: false once the owner closed it, or once it holds its 1,000 comments.
  open: z.boolean(),
  order: z.enum(["newest", "oldest"]),
  page: z.number(),
  perPage: z.number(),
  pages: z.number(),
  // The top comments, and every approved comment with the replies. A page holds `perPage` top comments.
  threads: z.number(),
  total: z.number(),
  comments: z.array(ThreadSchema),
});

const ArticleSchema = SummarySchema.extend({
  // The address read it by an old slug, or under a category that is not its main one: the page sends the visitor on.
  moved: z.boolean(),
  authors: z.array(AuthorRefSchema),
  contributors: z.array(ContributorSchema),
  categories: z.array(CategoryRefSchema),
  // The text in blocks; links to other entries keep their `kind:slug` address for the site's `links`.
  blocks: BlocksSchema,
  // The second and third level headings, whose ids the html blocks carry.
  toc: z.array(z.object({ id: z.string(), text: z.string(), level: z.number() })),
  seo: SeoSchema,
  translations: z.array(z.object({ locale: z.string(), slug: z.string(), title: z.string() })),
  // The main category and its ancestors, from the top.
  breadcrumbs: z.array(CategoryRefSchema),
  previous: SummarySchema.nullable(),
  next: SummarySchema.nullable(),
  related: z.array(SummarySchema),
  // Its first page of comments, when the read asked for them.
  comments: CommentsSchema.optional(),
});
const CategorySchema = CategoryRefSchema.extend({
  description: z.string(),
  picture: PictureSchema.nullable(),
  parentId: z.string().nullable(),
  depth: z.number(),
  position: z.number(),
  // Visible articles in the category and its subcategories.
  count: z.number(),
  seo: SeoSchema,
});
const AuthorSchema = AuthorRefSchema.extend({
  bio: z.string(),
  email: z.string().nullable(),
  links: z.array(z.object({ label: z.string(), url: z.string() })),
  fields: FieldsSchema,
  count: z.number(),
});

// The answers of the reads, each the same whether read alone or among a page's reads.
export const ArticleListSchema = z.object({
  articles: z.array(SummarySchema),
  page: z.number(),
  perPage: z.number(),
  total: z.number(),
  pages: z.number(),
});
export const ArticleAnswerSchema = z.object({ article: ArticleSchema });
export const CategoryPageSchema = z.object({
  category: CategorySchema,
  moved: z.boolean(),
  ancestors: z.array(CategoryRefSchema),
  children: z.array(CategorySchema),
});
const PagedSchema = z.object({
  page: z.number(),
  perPage: z.number(),
  total: z.number(),
  pages: z.number(),
});
export const CategoriesSchema = PagedSchema.extend({ categories: z.array(CategorySchema) });
export const AuthorAnswerSchema = z.object({ author: AuthorSchema, moved: z.boolean() });
export const AuthorsSchema = PagedSchema.extend({ authors: z.array(AuthorSchema) });
export const ArchiveSchema = PagedSchema.extend({
  months: z.array(z.object({ year: z.number(), month: z.number(), count: z.number() })),
});

export type ArticleSummary = z.infer<typeof SummarySchema>;
export type BlogArticle = z.infer<typeof ArticleSchema>;
export type BlogCategory = z.infer<typeof CategorySchema>;
export type BlogAuthor = z.infer<typeof AuthorSchema>;
export type CategoryNode = BlogCategory & { children: CategoryNode[] };
export type BlogArticleList = z.infer<typeof ArticleListSchema>;
export type BlogCategoryPage = z.infer<typeof CategoryPageSchema>;
export type BlogAuthorPage = BlogAuthor & { moved: boolean };
export type BlogArchiveMonth = z.infer<typeof ArchiveSchema>["months"][number];
export type BlogCategoryList = z.infer<typeof CategoriesSchema>;
export type BlogAuthorList = z.infer<typeof AuthorsSchema>;
export type BlogArchiveList = z.infer<typeof ArchiveSchema>;
export type BlogComment = z.infer<typeof CommentSchema>;
export type BlogThread = z.infer<typeof ThreadSchema>;
export type BlogBranch = z.infer<typeof BranchSchema>;
export type BlogComments = z.infer<typeof CommentsSchema>;
