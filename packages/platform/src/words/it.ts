import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Questo sito offre contenuti e servizi di terze parti che installano tracker. Nulla viene caricato senza il tuo consenso e puoi cambiare idea in qualsiasi momento.",
  accept: "Accetta tutto",
  refuse: "Rifiuta tutto",
  customize: "Scegli",
  save: "Salva le mie scelte",
  manage: "Gestisci i cookie",
  purposes: {
    audience: "Misurazione del pubblico",
    marketing: "Pubblicità e marketing",
    media: "Contenuti e media di servizi di terze parti",
  },
};

export const embed: EmbedWords = {
  play: "Mostra il contenuto",
  notice: "Questo contenuto è fornito da un servizio di terze parti, richiamato solo dopo il tuo clic.",
};

export const comments: CommentWords = {
  placeholder: "Scrivi un commento…",
  send: "Invia",
  reply: "Rispondi",
  edit: "Modifica",
  delete: "Elimina",
  cancel: "Annulla",
  save: "Salva",
  edited: "modificato",
  owner: "Autore",
  pending: "Grazie! Il tuo commento apparirà una volta approvato.",
  toolbar: {
    label: "Formattazione",
    bold: "Grassetto",
    italic: "Corsivo",
    code: "Codice",
    quote: "Citazione",
    list: "Elenco puntato",
    orderedList: "Elenco numerato",
    link: "Link",
    linkPrompt: "Indirizzo del link",
  },
  failures: {
    closed: "I commenti su questo articolo sono chiusi.",
    missing: "Questo articolo o commento non esiste più.",
    empty: "Scrivi qualcosa prima di inviare.",
    tooLong: "Questo commento è troppo lungo.",
    forbidden: "Puoi modificare solo i tuoi commenti.",
    rateLimited: "Troppi commenti al momento. Riprova più tardi.",
    invalid: "Impossibile inviare il commento. Riprova.",
    unauthorized: "Impossibile inviare il commento. Riprova.",
    unconfigured: "Impossibile inviare il commento. Riprova.",
    timeout: "Impossibile inviare il commento. Riprova.",
    network: "Impossibile inviare il commento. Riprova.",
    failed: "Impossibile inviare il commento. Riprova.",
  },
};
