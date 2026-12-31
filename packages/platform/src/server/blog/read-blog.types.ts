import type {
  BlogArchiveList,
  BlogArticle,
  BlogArticleList,
  BlogAuthorList,
  BlogAuthorPage,
  BlogCategoryList,
  BlogCategoryPage,
  BlogComments,
} from "../../blog/blog.schema.ts";
import type { CommentQuery } from "./comments.ts";

export type BlogWantKind =
  | "article"
  | "articles"
  | "category"
  | "categories"
  | "author"
  | "authors"
  | "archive"
  | "comments";

// A page of the categories, the authors or the archive's months: 100 unless asked, at most 100.
export interface BlogListPage {
  page?: number;
  perPage?: number;
}

// `chain: "category"` takes the previous and next article within the main category and its subcategories; `comments`
// adds the first page of approved comments in this order. The article comes `moved` when the address read it by an old
// slug, or under `category` (the category slugs the address holds, top first) when that is not its main category
// today: the page redirects to the article's own address.
interface ArticleOptions {
  category?: readonly string[];
  chain?: "all" | "category";
  related?: number;
  comments?: NonNullable<CommentQuery["order"]>;
}
export interface ArticleListWant {
  page?: number;
  perPage?: number;
  // A category's articles include those of its subcategories, unless `exact`.
  category?: string;
  exact?: boolean;
  author?: string;
  featured?: boolean;
  year?: number;
  month?: number;
  exclude?: readonly string[];
  sort?: "newest" | "oldest" | "title" | "updated";
  // The relations each summary carries.
  include?: readonly ("authors" | "categories")[];
}
// The category comes `moved` when the address read it by an old slug, or under `parent` (the slugs of the categories
// the address holds above it, top first) when those are not its parents today.
interface CategoryOptions {
  parent?: readonly string[];
}

// What each kind of want may say beside its own key; a listing says it inside its own.
export interface BlogWantOptions {
  article: ArticleOptions;
  articles: ArticleListWant;
  category: CategoryOptions;
  categories: BlogListPage;
  author: Record<never, never>;
  authors: BlogListPage;
  archive: BlogListPage;
  comments: CommentQuery;
}

type WantKey = BlogWantKind | keyof ArticleOptions | keyof ArticleListWant | keyof CategoryOptions | keyof CommentQuery;
// A want names its kind by its one key: another kind's key or option is refused, so a want cannot pass for another.
type Alone<Want> = Want & { [Other in Exclude<WantKey, keyof Want>]?: never };

export type ArticleWant = Alone<{ article: string } & ArticleOptions>;
export type ArticlesWant = Alone<{ articles: ArticleListWant }>;
export type CategoryWant = Alone<{ category: string } & CategoryOptions>;
// `true` reads the first page.
export type CategoriesWant = Alone<{ categories: true | BlogListPage }>;
export type AuthorWant = Alone<{ author: string }>;
export type AuthorsWant = Alone<{ authors: true | BlogListPage }>;
export type ArchiveWant = Alone<{ archive: true | BlogListPage }>;
export type CommentsWant = Alone<{ comments: string } & CommentQuery>;

export type BlogWant =
  | ArticleWant
  | ArticlesWant
  | CategoryWant
  | CategoriesWant
  | AuthorWant
  | AuthorsWant
  | ArchiveWant
  | CommentsWant;

// Null where the blog has no such entry.
export type BlogAnswer<Want> = Want extends { article: string }
  ? BlogArticle | null
  : Want extends { articles: ArticleListWant }
    ? BlogArticleList
    : Want extends { category: string }
      ? BlogCategoryPage | null
      : Want extends { categories: true | BlogListPage }
        ? BlogCategoryList
        : Want extends { author: string }
          ? BlogAuthorPage | null
          : Want extends { authors: true | BlogListPage }
            ? BlogAuthorList
            : Want extends { archive: true | BlogListPage }
              ? BlogArchiveList
              : Want extends { comments: string }
                ? BlogComments | null
                : never;

export type BlogRead<Wants extends Record<string, BlogWant>> = {
  -readonly [Name in keyof Wants]: BlogAnswer<Wants[Name]>;
};
