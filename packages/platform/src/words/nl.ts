import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Deze site biedt inhoud en diensten van derden die trackers plaatsen. Er wordt niets geladen zonder uw toestemming, en u kunt op elk moment van gedachten veranderen.",
  accept: "Alles accepteren",
  refuse: "Alles weigeren",
  customize: "Kiezen",
  save: "Mijn keuzes opslaan",
  manage: "Cookies beheren",
  purposes: {
    audience: "Bezoekersmeting",
    marketing: "Reclame en marketing",
    media: "Inhoud en media van diensten van derden",
  },
};

export const embed: EmbedWords = {
  play: "Inhoud tonen",
  notice: "Deze inhoud komt van een dienst van derden, die pas na uw klik wordt aangeroepen.",
};

export const comments: CommentWords = {
  placeholder: "Schrijf een reactie…",
  send: "Versturen",
  reply: "Beantwoorden",
  edit: "Bewerken",
  delete: "Verwijderen",
  cancel: "Annuleren",
  save: "Opslaan",
  edited: "bewerkt",
  owner: "Auteur",
  pending: "Bedankt! Je reactie verschijnt zodra die is goedgekeurd.",
  toolbar: {
    label: "Opmaak",
    bold: "Vet",
    italic: "Cursief",
    code: "Code",
    quote: "Citaat",
    list: "Opsomming",
    orderedList: "Genummerde lijst",
    link: "Link",
    linkPrompt: "Linkadres",
  },
  failures: {
    closed: "Reacties op dit artikel zijn gesloten.",
    missing: "Dit artikel of deze reactie bestaat niet meer.",
    empty: "Schrijf iets voordat je verstuurt.",
    tooLong: "Deze reactie is te lang.",
    forbidden: "Je kunt alleen je eigen reacties wijzigen.",
    rateLimited: "Te veel reacties op dit moment. Probeer het later opnieuw.",
    invalid: "De reactie kon niet worden verstuurd. Probeer het opnieuw.",
    unauthorized: "De reactie kon niet worden verstuurd. Probeer het opnieuw.",
    unconfigured: "De reactie kon niet worden verstuurd. Probeer het opnieuw.",
    timeout: "De reactie kon niet worden verstuurd. Probeer het opnieuw.",
    network: "De reactie kon niet worden verstuurd. Probeer het opnieuw.",
    failed: "De reactie kon niet worden verstuurd. Probeer het opnieuw.",
  },
};
