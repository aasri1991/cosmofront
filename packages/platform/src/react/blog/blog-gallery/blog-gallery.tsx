import { joinClasses } from "../../react.helpers.ts";
import { GALLERY_GAP_REM, TEXT_COLUMN } from "../blog.constants.ts";
import { inGrid, share } from "../blog.helpers.ts";
import type { PieceProps } from "../blog.types.ts";
import { BlogFigure } from "../blog-figure/blog-figure.tsx";
import { BlogStyle } from "../blog-style/blog-style.tsx";

export const BlogGallery = ({ block, widths = TEXT_COLUMN, className }: PieceProps<"gallery">) => (
  <>
    <BlogStyle />
    <div className={joinClasses("blog-gallery", className)}>
      {block.pictures.map((picture) => (
        <BlogFigure
          key={picture.id}
          picture={picture}
          caption={picture.caption}
          widths={inGrid(widths, share(2, GALLERY_GAP_REM), share(3, GALLERY_GAP_REM))}
        />
      ))}
    </div>
  </>
);
