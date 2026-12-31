import type { BlogLinks } from "../../blog/links.ts";
import type { BlogBlock } from "../../blog/blog.schema.ts";
import type { EmbedWords } from "../../words.types.ts";

export interface Width {
  media?: string;
  width: string;
}

type Of<Type extends BlogBlock["type"]> = Extract<BlogBlock, { type: Type }>;

// What every piece may be given: the site's address of a linked entry, the text column's width at each breakpoint
// (pictures are sized from it), and the words of a third-party content's play link.
export interface BlogOptions {
  links: BlogLinks;
  widths?: Width[];
  words?: EmbedWords;
}

export interface PieceProps<Type extends BlogBlock["type"]> extends BlogOptions {
  block: Of<Type>;
  className?: string;
}
