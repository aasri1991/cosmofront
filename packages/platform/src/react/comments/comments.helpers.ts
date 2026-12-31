import type { BlogComment } from "../../blog/blog.schema.ts";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

// A reply to a reply opens on « @name », inside its first paragraph.
export const htmlOf = (comment: Pick<BlogComment, "html" | "replyTo">) => {
  if (comment.replyTo === null) return comment.html;
  const mention = `<span class="comment-mention">@${escapeHtml(comment.replyTo.name)}</span> `;
  if (comment.html.startsWith("<p>")) return `<p>${mention}${comment.html.slice(3)}`;
  return `${mention}${comment.html}`;
};
