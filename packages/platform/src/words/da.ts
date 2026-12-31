import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Dette websted tilbyder indhold og tjenester fra tredjeparter, der sætter sporingsteknologier. Intet indlæses uden dit samtykke, og du kan når som helst ændre mening.",
  accept: "Accepter alle",
  refuse: "Afvis alle",
  customize: "Vælg",
  save: "Gem mine valg",
  manage: "Administrer cookies",
  purposes: {
    audience: "Måling af besøgende",
    marketing: "Annoncering og markedsføring",
    media: "Indhold og medier fra tredjepartstjenester",
  },
};

export const embed: EmbedWords = {
  play: "Vis indholdet",
  notice: "Dette indhold leveres af en tredjepartstjeneste, som først kaldes efter dit klik.",
};

export const comments: CommentWords = {
  placeholder: "Skriv en kommentar…",
  send: "Send",
  reply: "Svar",
  edit: "Rediger",
  delete: "Slet",
  cancel: "Annuller",
  save: "Gem",
  edited: "redigeret",
  owner: "Forfatter",
  pending: "Tak! Din kommentar vises, når den er godkendt.",
  toolbar: {
    label: "Formatering",
    bold: "Fed",
    italic: "Kursiv",
    code: "Kode",
    quote: "Citat",
    list: "Punktliste",
    orderedList: "Nummereret liste",
    link: "Link",
    linkPrompt: "Linkadresse",
  },
  failures: {
    closed: "Kommentarerne til denne artikel er lukket.",
    missing: "Denne artikel eller kommentar findes ikke længere.",
    empty: "Skriv noget, før du sender.",
    tooLong: "Denne kommentar er for lang.",
    forbidden: "Du kan kun ændre dine egne kommentarer.",
    rateLimited: "For mange kommentarer lige nu. Prøv igen senere.",
    invalid: "Kommentaren kunne ikke sendes. Prøv igen.",
    unauthorized: "Kommentaren kunne ikke sendes. Prøv igen.",
    unconfigured: "Kommentaren kunne ikke sendes. Prøv igen.",
    timeout: "Kommentaren kunne ikke sendes. Prøv igen.",
    network: "Kommentaren kunne ikke sendes. Prøv igen.",
    failed: "Kommentaren kunne ikke sendes. Prøv igen.",
  },
};
