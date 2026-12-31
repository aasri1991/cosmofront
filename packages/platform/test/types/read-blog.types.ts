// Case C36, checked by the type checker before the tests run (`npm test`): never executed.
import type { BLOG_WANT_OPTIONS } from "../../esm/server/blog/read-blog.constants.js";
import type {
  BlogArchiveList,
  BlogArticle,
  BlogArticleList,
  BlogAuthorList,
  BlogAuthorPage,
  BlogCategoryList,
  BlogCategoryPage,
  BlogComments,
} from "../../esm/index.js";
import { readBlog, type BlogWantKind } from "../../esm/server/index.js";
import type { BlogWantOptions } from "../../esm/server/blog/read-blog.types.js";

type Equal<First, Second> =
  (<Probe>() => Probe extends First ? 1 : 2) extends <Probe>() => Probe extends Second ? 1 : 2 ? true : false;
const holds = <Claim extends true>(): Claim | undefined => undefined;

declare const slug: string;

async function everyKind() {
  const read = await readBlog("en", {
    post: { article: slug, comments: "newest", category: ["advice"], chain: "category", related: 3 },
    more: { articles: { perPage: 3, exclude: [slug], include: ["authors"] } },
    section: { category: "advice", parent: ["guides"] },
    sections: { categories: true },
    writer: { author: "ana" },
    writers: { authors: { page: 2, perPage: 10 } },
    months: { archive: { perPage: 12 } },
    thread: { comments: "a1", page: 2, perPage: 25, order: "oldest" },
  });
  holds<
    Equal<
      typeof read,
      {
        post: BlogArticle | null;
        more: BlogArticleList;
        section: BlogCategoryPage | null;
        sections: BlogCategoryList;
        writer: BlogAuthorPage | null;
        writers: BlogAuthorList;
        months: BlogArchiveList;
        thread: BlogComments | null;
      }
    >
  >();
  holds<
    Equal<keyof typeof read, "post" | "more" | "section" | "sections" | "writer" | "writers" | "months" | "thread">
  >();
  // @ts-expect-error a name the page did not ask for is not there
  void read.other;
  // @ts-expect-error an entry may be missing
  void read.post.title;
}

async function articlePage() {
  const { article, comments } = await readBlog("fr", {
    article: { article: slug, comments: "newest" },
    comments: { comments: "a1" },
  });
  holds<Equal<typeof article, BlogArticle | null>>();
  holds<Equal<typeof comments, BlogComments | null>>();
  holds<Equal<NonNullable<typeof article>["comments"], BlogComments | undefined>>();
}

function refused() {
  // @ts-expect-error a want of no known kind
  void readBlog("en", { post: { slug } });
  // @ts-expect-error a want names one kind
  void readBlog("en", { post: { article: slug, author: "ana" } });
  // @ts-expect-error an option of another kind
  void readBlog("en", { post: { article: slug, page: 2 } });
  // @ts-expect-error a listing's options go inside it
  void readBlog("en", { list: { articles: {}, perPage: 3 } });
  // @ts-expect-error an option's value has its read's type
  void readBlog("en", { list: { articles: { sort: "random" } } });
  // @ts-expect-error a first page is asked with true
  void readBlog("en", { all: { categories: false } });
  // @ts-expect-error a listing of categories takes a page, nothing else
  void readBlog("en", { all: { categories: { sort: "newest" } } });
}

// The options the parity test compares are every option the types take, and only those.
type Listed<Kind extends BlogWantKind> = (typeof BLOG_WANT_OPTIONS)[Kind][number];
holds<Equal<{ [Kind in BlogWantKind]: Listed<Kind> }, { [Kind in BlogWantKind]: keyof BlogWantOptions[Kind] }>>();

export { articlePage, everyKind, refused };
