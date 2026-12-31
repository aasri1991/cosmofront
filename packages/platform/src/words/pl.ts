import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Ta strona oferuje treści i usługi podmiotów trzecich, które umieszczają narzędzia śledzące. Nic nie jest wczytywane bez Twojej zgody, a decyzję możesz zmienić w każdej chwili.",
  accept: "Akceptuj wszystko",
  refuse: "Odrzuć wszystko",
  customize: "Wybierz",
  save: "Zapisz moje wybory",
  manage: "Zarządzaj plikami cookie",
  purposes: {
    audience: "Pomiar oglądalności",
    marketing: "Reklama i marketing",
    media: "Treści i multimedia z usług podmiotów trzecich",
  },
};

export const embed: EmbedWords = {
  play: "Pokaż treść",
  notice: "Ta treść pochodzi z usługi podmiotu trzeciego i jest wczytywana dopiero po Twoim kliknięciu.",
};

export const comments: CommentWords = {
  placeholder: "Napisz komentarz…",
  send: "Wyślij",
  reply: "Odpowiedz",
  edit: "Edytuj",
  delete: "Usuń",
  cancel: "Anuluj",
  save: "Zapisz",
  edited: "edytowano",
  owner: "Autor",
  pending: "Dziękujemy! Twój komentarz pojawi się po zatwierdzeniu.",
  toolbar: {
    label: "Formatowanie",
    bold: "Pogrubienie",
    italic: "Kursywa",
    code: "Kod",
    quote: "Cytat",
    list: "Lista punktowana",
    orderedList: "Lista numerowana",
    link: "Link",
    linkPrompt: "Adres linku",
  },
  failures: {
    closed: "Komentarze do tego artykułu są zamknięte.",
    missing: "Ten artykuł lub komentarz już nie istnieje.",
    empty: "Napisz coś przed wysłaniem.",
    tooLong: "Ten komentarz jest za długi.",
    forbidden: "Możesz zmieniać tylko własne komentarze.",
    rateLimited: "Zbyt wiele komentarzy w tej chwili. Spróbuj ponownie później.",
    invalid: "Nie udało się wysłać komentarza. Spróbuj ponownie.",
    unauthorized: "Nie udało się wysłać komentarza. Spróbuj ponownie.",
    unconfigured: "Nie udało się wysłać komentarza. Spróbuj ponownie.",
    timeout: "Nie udało się wysłać komentarza. Spróbuj ponownie.",
    network: "Nie udało się wysłać komentarza. Spróbuj ponownie.",
    failed: "Nie udało się wysłać komentarza. Spróbuj ponownie.",
  },
};
