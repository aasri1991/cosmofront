import { TEXT_COLUMN } from "../blog.constants.ts";
import type { PieceProps } from "../blog.types.ts";
import { BlogFigure } from "../blog-figure/blog-figure.tsx";

export const BlogPicture = ({ block, widths = TEXT_COLUMN, className }: PieceProps<"picture">) => (
  <BlogFigure picture={block} widths={widths} caption={block.caption} className={className} />
);
