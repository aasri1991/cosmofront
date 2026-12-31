import { joinClasses } from "../../react.helpers.ts";
import type { PieceProps } from "../blog.types.ts";

export const BlogFile = ({ block, className }: PieceProps<"file">) => (
  <p className={joinClasses("blog-file", className)}>
    <a href={block.src} download>
      {block.name}
    </a>
  </p>
);
