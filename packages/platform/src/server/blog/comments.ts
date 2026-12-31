import { z } from "zod";

import {
  BranchSchema,
  CommentSchema,
  CommentsSchema,
  type BlogComment,
  type BlogComments,
} from "../../blog/blog.schema.ts";
import type { CommentFailure } from "../../blog/comments.types.ts";
import { recordOf } from "../api/api.helpers.ts";
import { callPlatform } from "../api/call-platform.ts";
import { readPlatform } from "../api/read-platform.ts";
import { settings } from "../settings/settings.ts";

// Readers' comments on the blog's articles, written in Markdown. Only the site's server calls these: the key never
// reaches a browser, and the site decides who its readers are (its own accounts, a name field, a captcha…).
const COMMENTS_API = "v1/comments";

const RepliesSchema = z.object({
  replies: z.array(BranchSchema),
  replyCount: z.number(),
  moreReplies: z.number(),
});
export type BlogReplies = z.infer<typeof RepliesSchema>;

export interface CommentQuery {
  page?: number;
  // 10 unless asked, at most 25.
  perPage?: number;
  order?: "newest" | "oldest";
}

// The approved comments of an article: a page of top comments, each with its first 3 replies, and each of those with
// its first 3; undefined when the site shows no article with this id.
export async function listComments(article: string, query: CommentQuery = {}): Promise<BlogComments | undefined> {
  const answer = await readPlatform("/comments", { article, ...query });
  return answer === undefined ? undefined : CommentsSchema.parse(answer);
}

// The next replies of a top comment or of one of its replies, after the last one the site shows (`after`: its id), 10
// unless `perPage` asks for up to 25; undefined when the site shows no such comment.
export async function listReplies(
  comment: string,
  query: { after?: string; perPage?: number } = {},
): Promise<BlogReplies | undefined> {
  const answer = await readPlatform(`/comments/${encodeURIComponent(comment)}/replies`, query);
  return answer === undefined ? undefined : RepliesSchema.parse(answer);
}

const FAILURES: readonly CommentFailure[] = [
  "closed",
  "missing",
  "empty",
  "tooLong",
  "forbidden",
  "rateLimited",
  "invalid",
  "unauthorized",
];

export type CommentResult =
  // `pending`: the owner reads it first, the site shows it once approved. `editKey`: handed back once for a comment
  // without an author id, the only way to edit or delete it; the site keeps it, such as in a cookie.
  | { ok: true; status: "pending" | "approved"; comment: BlogComment; editKey?: string }
  | { ok: false; reason: CommentFailure };

// Who may change a comment: the author id the site sent with it, or the key it was handed back.
export type CommentProof = { authorId: string } | { editKey: string };

const SentSchema = z.object({
  status: z.enum(["pending", "approved"]),
  comment: CommentSchema,
  editKey: z.string().optional(),
});

type Answer = { ok: true; status: number; body: unknown } | { ok: false; reason: CommentFailure };

async function send(method: "POST" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<Answer> {
  const call = await callPlatform(settings.blog(), method, `${COMMENTS_API}${path}`, body);
  if (!call.ok) {
    return call;
  }
  const { response, body: answer } = call;
  if (response.ok) {
    return { ok: true, status: response.status, body: answer };
  }
  const code = recordOf(answer)["error"];
  const known = FAILURES.find((failure) => failure === code);
  if (known !== undefined) {
    return { ok: false, reason: known };
  }
  console.error(`The comment call failed: the platform answered ${response.status}`, answer);
  return { ok: false, reason: "failed" };
}

function sent(answer: Answer): CommentResult {
  if (!answer.ok) {
    return answer;
  }
  const parsed = SentSchema.safeParse(answer.body);
  if (!parsed.success) {
    return { ok: false, reason: "failed" };
  }
  const { status, comment, editKey } = parsed.data;
  return { ok: true, status, comment, ...(editKey === undefined ? {} : { editKey }) };
}

export interface NewComment {
  // An article's `id`, as the blog reads give it.
  article: string;
  // The comment answered: replies go three levels deep, an answer to the third level joining it.
  parent?: string;
  // `id`: the site's own id for its reader, to let them edit and delete; left out, the answer holds an `editKey`.
  author: { name: string; id?: string };
  // Markdown: bold, italic, inline code, quotes, lists and links.
  text: string;
}

export async function postComment(comment: NewComment): Promise<CommentResult> {
  return sent(await send("POST", "", comment));
}

// An approved comment's new text waits for the owner when they read comments first: its approved text shows until then.
export async function updateComment(id: string, proof: CommentProof, text: string): Promise<CommentResult> {
  return sent(await send("PATCH", `/${encodeURIComponent(id)}`, { ...proof, text }));
}

// Its replies go with it.
export async function deleteComment(
  id: string,
  proof: CommentProof,
): Promise<{ ok: true } | { ok: false; reason: CommentFailure }> {
  const answer = await send("DELETE", `/${encodeURIComponent(id)}`, proof);
  return answer.ok ? { ok: true } : answer;
}

// Every comment a reader wrote, such as when they delete their account on the site.
export async function deleteAuthorComments(
  authorId: string,
): Promise<{ ok: true; deleted: number } | { ok: false; reason: CommentFailure }> {
  const answer = await send("DELETE", `?author=${encodeURIComponent(authorId)}`);
  if (!answer.ok) {
    return answer;
  }
  const parsed = z.object({ deleted: z.number() }).safeParse(answer.body);
  return parsed.success ? { ok: true, deleted: parsed.data.deleted } : { ok: false, reason: "failed" };
}
