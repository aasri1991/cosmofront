import type { BlogBlock as Block } from "../../../blog/blog.schema.ts";
import type { BlogOptions } from "../blog.types.ts";
import { BlogButton } from "../blog-button/blog-button.tsx";
import { BlogCallout } from "../blog-callout/blog-callout.tsx";
import { BlogColumns } from "../blog-columns/blog-columns.tsx";
import { BlogEmbed } from "../blog-embed/blog-embed.tsx";
import { BlogFile } from "../blog-file/blog-file.tsx";
import { BlogGallery } from "../blog-gallery/blog-gallery.tsx";
import { BlogHtml } from "../blog-html/blog-html.tsx";
import { BlogPicture } from "../blog-picture/blog-picture.tsx";
import { BlogVideo } from "../blog-video/blog-video.tsx";

// Any block with the piece of its type, the site's class handed on to it.
export function BlogBlock({ block, ...options }: BlogOptions & { block: Block; className?: string }) {
  switch (block.type) {
    case "html":
      return <BlogHtml block={block} {...options} />;
    case "picture":
      return <BlogPicture block={block} {...options} />;
    case "gallery":
      return <BlogGallery block={block} {...options} />;
    case "video":
      return <BlogVideo block={block} {...options} />;
    case "file":
      return <BlogFile block={block} {...options} />;
    case "embed":
      return <BlogEmbed block={block} {...options} />;
    case "button":
      return <BlogButton block={block} {...options} />;
    case "callout":
      return <BlogCallout block={block} {...options} />;
    case "columns":
      return <BlogColumns block={block} {...options} />;
  }
}
