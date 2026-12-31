import { joinClasses } from "../../react.helpers.ts";
import { posterOf } from "../blog.helpers.ts";
import type { PieceProps } from "../blog.types.ts";
import { BlogStyle } from "../blog-style/blog-style.tsx";

export const BlogVideo = ({ block, className }: PieceProps<"video">) => (
  <>
    <BlogStyle />
    <video
      className={joinClasses("blog-video", className)}
      controls
      preload="none"
      poster={block.poster === null ? undefined : posterOf(block.poster.src)}
      width={block.width ?? undefined}
      height={block.height ?? undefined}
    >
      {block.sources.length === 0 ? (
        <source src={block.src} />
      ) : (
        block.sources.map((source) => <source key={source.src} src={source.src} type="video/mp4" />)
      )}
    </video>
  </>
);
