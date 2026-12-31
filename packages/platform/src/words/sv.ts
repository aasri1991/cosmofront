import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Den här webbplatsen erbjuder innehåll och tjänster från tredje part som sätter spårare. Inget laddas utan ditt samtycke, och du kan ändra dig när som helst.",
  accept: "Godkänn alla",
  refuse: "Avvisa alla",
  customize: "Välj",
  save: "Spara mina val",
  manage: "Hantera cookies",
  purposes: {
    audience: "Besöksmätning",
    marketing: "Reklam och marknadsföring",
    media: "Innehåll och media från tredjepartstjänster",
  },
};

export const embed: EmbedWords = {
  play: "Visa innehållet",
  notice: "Det här innehållet kommer från en tredjepartstjänst som anropas först efter ditt klick.",
};

export const comments: CommentWords = {
  placeholder: "Skriv en kommentar…",
  send: "Skicka",
  reply: "Svara",
  edit: "Redigera",
  delete: "Ta bort",
  cancel: "Avbryt",
  save: "Spara",
  edited: "redigerad",
  owner: "Författare",
  pending: "Tack! Din kommentar visas när den har godkänts.",
  toolbar: {
    label: "Formatering",
    bold: "Fetstil",
    italic: "Kursiv",
    code: "Kod",
    quote: "Citat",
    list: "Punktlista",
    orderedList: "Numrerad lista",
    link: "Länk",
    linkPrompt: "Länkadress",
  },
  failures: {
    closed: "Kommentarerna till den här artikeln är stängda.",
    missing: "Den här artikeln eller kommentaren finns inte längre.",
    empty: "Skriv något innan du skickar.",
    tooLong: "Den här kommentaren är för lång.",
    forbidden: "Du kan bara ändra dina egna kommentarer.",
    rateLimited: "För många kommentarer just nu. Försök igen senare.",
    invalid: "Kommentaren kunde inte skickas. Försök igen.",
    unauthorized: "Kommentaren kunde inte skickas. Försök igen.",
    unconfigured: "Kommentaren kunde inte skickas. Försök igen.",
    timeout: "Kommentaren kunde inte skickas. Försök igen.",
    network: "Kommentaren kunde inte skickas. Försök igen.",
    failed: "Kommentaren kunde inte skickas. Försök igen.",
  },
};
