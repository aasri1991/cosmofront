import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Dette nettstedet tilbyr innhold og tjenester fra tredjeparter som setter sporingsverktøy. Ingenting lastes uten ditt samtykke, og du kan når som helst ombestemme deg.",
  accept: "Godta alle",
  refuse: "Avvis alle",
  customize: "Velg",
  save: "Lagre valgene mine",
  manage: "Administrer informasjonskapsler",
  purposes: {
    audience: "Måling av besøk",
    marketing: "Annonsering og markedsføring",
    media: "Innhold og medier fra tredjepartstjenester",
  },
};

export const embed: EmbedWords = {
  play: "Vis innholdet",
  notice: "Dette innholdet leveres av en tredjepartstjeneste og hentes først etter at du klikker.",
};

export const comments: CommentWords = {
  placeholder: "Skriv en kommentar…",
  send: "Send",
  reply: "Svar",
  edit: "Rediger",
  delete: "Slett",
  cancel: "Avbryt",
  save: "Lagre",
  edited: "redigert",
  owner: "Forfatter",
  pending: "Takk! Kommentaren din vises når den er godkjent.",
  toolbar: {
    label: "Formatering",
    bold: "Fet",
    italic: "Kursiv",
    code: "Kode",
    quote: "Sitat",
    list: "Punktliste",
    orderedList: "Nummerert liste",
    link: "Lenke",
    linkPrompt: "Lenkeadresse",
  },
  failures: {
    closed: "Kommentarene til denne artikkelen er stengt.",
    missing: "Denne artikkelen eller kommentaren finnes ikke lenger.",
    empty: "Skriv noe før du sender.",
    tooLong: "Denne kommentaren er for lang.",
    forbidden: "Du kan bare endre dine egne kommentarer.",
    rateLimited: "For mange kommentarer akkurat nå. Prøv igjen senere.",
    invalid: "Kommentaren kunne ikke sendes. Prøv igjen.",
    unauthorized: "Kommentaren kunne ikke sendes. Prøv igjen.",
    unconfigured: "Kommentaren kunne ikke sendes. Prøv igjen.",
    timeout: "Kommentaren kunne ikke sendes. Prøv igjen.",
    network: "Kommentaren kunne ikke sendes. Prøv igjen.",
    failed: "Kommentaren kunne ikke sendes. Prøv igjen.",
  },
};
