import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "This site offers third-party content and services that set trackers. Nothing loads without your consent, and you can change your mind at any time.",
  accept: "Accept all",
  refuse: "Refuse all",
  customize: "Choose",
  save: "Save my choices",
  manage: "Manage cookies",
  purposes: {
    audience: "Audience measurement",
    marketing: "Advertising and marketing",
    media: "Content and media from third-party services",
  },
};

export const embed: EmbedWords = {
  play: "Show the content",
  notice: "This content comes from a third-party service, called only after your click.",
};

export const comments: CommentWords = {
  placeholder: "Write a comment…",
  send: "Send",
  reply: "Reply",
  edit: "Edit",
  delete: "Delete",
  cancel: "Cancel",
  save: "Save",
  edited: "edited",
  owner: "Author",
  pending: "Thank you! Your comment will appear once approved.",
  toolbar: {
    label: "Formatting",
    bold: "Bold",
    italic: "Italic",
    code: "Code",
    quote: "Quote",
    list: "Bulleted list",
    orderedList: "Numbered list",
    link: "Link",
    linkPrompt: "Link address",
  },
  failures: {
    closed: "Comments are closed on this article.",
    missing: "This article or comment no longer exists.",
    empty: "Write something before sending.",
    tooLong: "This comment is too long.",
    forbidden: "You can only change your own comments.",
    rateLimited: "Too many comments for now. Try again later.",
    invalid: "The comment could not be sent. Try again.",
    unauthorized: "The comment could not be sent. Try again.",
    unconfigured: "The comment could not be sent. Try again.",
    timeout: "The comment could not be sent. Try again.",
    network: "The comment could not be sent. Try again.",
    failed: "The comment could not be sent. Try again.",
  },
};
