import { resolveBlogAddress } from "../../../blog/links.ts";
import { joinClasses } from "../../react.helpers.ts";
import type { PieceProps } from "../blog.types.ts";

export function BlogButton({ block, links, className }: PieceProps<"button">) {
  const address = resolveBlogAddress(block.href, links);
  return address === undefined ? null : (
    <p className={joinClasses("blog-button", className)}>
      <a href={address}>{block.label}</a>
    </p>
  );
}
