import type { CommentFailure } from "./blog/comments.types.ts";
import type { Purpose } from "./consent/store.ts";

// The fixed words of the platform's components, as the default word files carry them in each language. A site may
// write its own instead: every component takes its words as children or props.
export interface ConsentWords {
  // Why the banner asks, before the choices.
  text: string;
  accept: string;
  refuse: string;
  customize: string;
  save: string;
  // The button that opens the choices again, such as on the privacy page.
  manage: string;
  purposes: Record<Purpose, string>;
}

export interface EmbedWords {
  // The link that loads the third-party content, and the notice under it.
  play: string;
  notice: string;
}

export interface CommentWords {
  placeholder: string;
  send: string;
  reply: string;
  edit: string;
  delete: string;
  cancel: string;
  save: string;
  // Beside a comment changed after it showed.
  edited: string;
  // Beside the site owner's replies.
  owner: string;
  // After a send the owner reads first.
  pending: string;
  // The toolbar of a field that shows the formatting: its name, each button's, and the question its link button asks.
  toolbar: {
    label: string;
    bold: string;
    italic: string;
    code: string;
    quote: string;
    list: string;
    orderedList: string;
    link: string;
    linkPrompt: string;
  };
  failures: Record<CommentFailure, string>;
}

export interface Words {
  consent: ConsentWords;
  embed: EmbedWords;
  comments: CommentWords;
}
