import { EmbedFrame } from "./embed-frame/embed-frame.tsx";
import { EmbedNotice } from "./embed-notice/embed-notice.tsx";
import { EmbedPlay } from "./embed-play/embed-play.tsx";
import { EmbedPoster } from "./embed-poster/embed-poster.tsx";
import { EmbedRoot } from "./embed-root/embed-root.tsx";

// Built here, outside the client module: a server component cannot dot into a client module's export.
export const Embed = {
  Root: EmbedRoot,
  Poster: EmbedPoster,
  Play: EmbedPlay,
  Notice: EmbedNotice,
  Frame: EmbedFrame,
};
