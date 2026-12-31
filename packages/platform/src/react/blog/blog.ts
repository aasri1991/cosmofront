import { BlogBlock } from "./blog-block/blog-block.tsx";
import { BlogHtml } from "./blog-html/blog-html.tsx";
import { BlogRoot } from "./blog-root/blog-root.tsx";

// An article's blocks: the site writes the loop, so it can put its own content between two blocks or render a type
// with a component of its own. `Html` is the text's piece alone, for a class by tag.
export const Blog = {
  Root: BlogRoot,
  Block: BlogBlock,
  Html: BlogHtml,
};
