import { joinClasses } from "../../react.helpers.ts";
import { COLUMNS_GAP_REM, TEXT_COLUMN } from "../blog.constants.ts";
import { inGrid, share } from "../blog.helpers.ts";
import type { PieceProps } from "../blog.types.ts";
import { BlogBlock } from "../blog-block/blog-block.tsx";
import { BlogStyle } from "../blog-style/blog-style.tsx";

export function BlogColumns({ block, className, widths = TEXT_COLUMN, ...options }: PieceProps<"columns">) {
  const count = block.columns.length;
  // One column below `md`; side by side from it up, for two to four of them.
  const sideBySide = count >= 2 && count <= 4;
  const columnWidths = sideBySide ? inGrid(widths, (width) => width, share(count, COLUMNS_GAP_REM)) : widths;
  return (
    <>
      <BlogStyle />
      <div className={joinClasses("blog-columns", className)} data-columns={count}>
        {block.columns.map((column, index) => (
          <div key={index}>
            {column.map((child, childIndex) => (
              <BlogBlock key={childIndex} block={child} widths={columnWidths} {...options} />
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
