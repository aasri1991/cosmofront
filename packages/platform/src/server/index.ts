// What reads the settings the platform hands a site, its keys included: the site's server only.
export { analyticsScript, type AnalyticsScript } from "./analytics/analytics.ts";
export {
  deleteAuthorComments,
  deleteComment,
  listComments,
  listReplies,
  postComment,
  updateComment,
  type BlogReplies,
  type CommentProof,
  type CommentQuery,
  type CommentResult,
  type NewComment,
} from "./blog/comments.ts";
export { readBlog } from "./blog/read-blog.ts";
export type {
  ArchiveWant,
  ArticleListWant,
  ArticlesWant,
  ArticleWant,
  AuthorsWant,
  AuthorWant,
  BlogAnswer,
  BlogListPage,
  BlogRead,
  BlogWant,
  BlogWantKind,
  CategoriesWant,
  CategoryWant,
  CommentsWant,
} from "./blog/read-blog.types.ts";
export { blogRss } from "./blog/rss.ts";
export { listBlogSlugs, type BlogSlugs } from "./blog/slugs.ts";
export { collectPage } from "./kept-pages/kept-pages.ts";
export {
  sendAuthMail,
  type AuthChangeEmailMail,
  type AuthCodeMail,
  type AuthLinkMail,
  type AuthMail,
  type AuthMailFailure,
  type AuthMailKind,
  type AuthMailResult,
  type AuthNoticeMail,
} from "./mail/auth-mail.ts";
export {
  sendMail,
  type FieldsMail,
  type HtmlMail,
  type MailFailure,
  type MailResult,
  type SiteMail,
} from "./mail/mail.ts";
export {
  subscribe,
  type NewsletterSignUp,
  type SubscribeFailure,
  type SubscribeResult,
} from "./newsletter/newsletter.ts";
export { resolveNotFoundRedirect, resolveRedirect, type Redirect } from "./redirects/redirects.ts";
export { uploadAddress } from "./uploads/upload-address.ts";
export { signVisitor } from "./visitor/visitor.ts";
