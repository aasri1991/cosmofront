import type { ComponentPropsWithoutRef } from "react";

import type { BlogComment } from "../../blog/blog.schema.ts";
import { joinClasses } from "../react.helpers.ts";
import { htmlOf } from "./comments.helpers.ts";

// A comment's text as the platform cleaned it: paragraphs, inline formatting, quotes, lists, code and links.
function CommentBody({
  comment,
  className,
  ...props
}: Omit<ComponentPropsWithoutRef<"div">, "children" | "dangerouslySetInnerHTML"> & {
  comment: Pick<BlogComment, "html" | "replyTo">;
}) {
  return (
    <div
      {...props}
      className={joinClasses("comment-body", className)}
      dangerouslySetInnerHTML={{ __html: htmlOf(comment) }}
    />
  );
}

export const Comments = { Body: CommentBody };
