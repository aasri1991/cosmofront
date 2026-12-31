import * as en from "../../../words/en.ts";
import { EmbedFrame } from "../../embed/embed-frame/embed-frame.tsx";
import { EmbedNotice } from "../../embed/embed-notice/embed-notice.tsx";
import { EmbedPlay } from "../../embed/embed-play/embed-play.tsx";
import { EmbedRoot } from "../../embed/embed-root/embed-root.tsx";
import { joinClasses } from "../../react.helpers.ts";
import type { PieceProps } from "../blog.types.ts";
import { BlogStyle } from "../blog-style/blog-style.tsx";

export const BlogEmbed = ({ block, words = en.embed, className }: PieceProps<"embed">) => (
  <>
    <BlogStyle />
    <EmbedRoot
      src={block.src}
      title={block.provider}
      className={joinClasses("blog-embed", className)}
      data-provider={block.provider}
    >
      <div className="blog-embed-offer">
        <EmbedPlay>
          {words.play} · {block.provider}
        </EmbedPlay>
        <EmbedNotice>{words.notice}</EmbedNotice>
      </div>
      <EmbedFrame className="blog-embed-frame" />
    </EmbedRoot>
  </>
);
