import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Diese Website bietet Inhalte und Dienste von Drittanbietern, die Tracker setzen. Ohne Ihre Einwilligung wird nichts geladen, und Sie können Ihre Entscheidung jederzeit ändern.",
  accept: "Alle akzeptieren",
  refuse: "Alle ablehnen",
  customize: "Auswählen",
  save: "Auswahl speichern",
  manage: "Cookies verwalten",
  purposes: {
    audience: "Reichweitenmessung",
    marketing: "Werbung und Marketing",
    media: "Inhalte und Medien von Drittanbietern",
  },
};

export const embed: EmbedWords = {
  play: "Inhalt anzeigen",
  notice: "Dieser Inhalt stammt von einem Drittanbieter und wird erst nach Ihrem Klick geladen.",
};

export const comments: CommentWords = {
  placeholder: "Kommentar schreiben…",
  send: "Senden",
  reply: "Antworten",
  edit: "Bearbeiten",
  delete: "Löschen",
  cancel: "Abbrechen",
  save: "Speichern",
  edited: "bearbeitet",
  owner: "Autor",
  pending: "Danke! Ihr Kommentar erscheint, sobald er freigegeben ist.",
  toolbar: {
    label: "Formatierung",
    bold: "Fett",
    italic: "Kursiv",
    code: "Code",
    quote: "Zitat",
    list: "Aufzählung",
    orderedList: "Nummerierte Liste",
    link: "Link",
    linkPrompt: "Linkadresse",
  },
  failures: {
    closed: "Die Kommentare zu diesem Artikel sind geschlossen.",
    missing: "Dieser Artikel oder Kommentar existiert nicht mehr.",
    empty: "Schreiben Sie etwas, bevor Sie senden.",
    tooLong: "Dieser Kommentar ist zu lang.",
    forbidden: "Sie können nur Ihre eigenen Kommentare ändern.",
    rateLimited: "Zu viele Kommentare im Moment. Versuchen Sie es später erneut.",
    invalid: "Der Kommentar konnte nicht gesendet werden. Bitte erneut versuchen.",
    unauthorized: "Der Kommentar konnte nicht gesendet werden. Bitte erneut versuchen.",
    unconfigured: "Der Kommentar konnte nicht gesendet werden. Bitte erneut versuchen.",
    timeout: "Der Kommentar konnte nicht gesendet werden. Bitte erneut versuchen.",
    network: "Der Kommentar konnte nicht gesendet werden. Bitte erneut versuchen.",
    failed: "Der Kommentar konnte nicht gesendet werden. Bitte erneut versuchen.",
  },
};
