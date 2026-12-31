import { joinClasses } from "../../react.helpers.ts";
import type { PieceProps } from "../blog.types.ts";
import { BlogBlock } from "../blog-block/blog-block.tsx";

export const BlogCallout = ({ block, className, ...options }: PieceProps<"callout">) => (
  <aside className={joinClasses("blog-callout", className)} data-tone={block.tone}>
    {block.blocks.map((child, index) => (
      <BlogBlock key={index} block={child} {...options} />
    ))}
  </aside>
);
