import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Acest site oferă conținut și servicii terțe care plasează instrumente de urmărire. Nimic nu se încarcă fără acordul dumneavoastră și vă puteți răzgândi oricând.",
  accept: "Acceptă tot",
  refuse: "Refuză tot",
  customize: "Alege",
  save: "Salvează alegerile mele",
  manage: "Gestionează cookie-urile",
  purposes: {
    audience: "Măsurarea audienței",
    marketing: "Publicitate și marketing",
    media: "Conținut și media de la servicii terțe",
  },
};

export const embed: EmbedWords = {
  play: "Afișează conținutul",
  notice: "Acest conținut este furnizat de un serviciu terț, apelat numai după clicul dumneavoastră.",
};

export const comments: CommentWords = {
  placeholder: "Scrieți un comentariu…",
  send: "Trimiteți",
  reply: "Răspundeți",
  edit: "Editați",
  delete: "Ștergeți",
  cancel: "Anulați",
  save: "Salvați",
  edited: "editat",
  owner: "Autor",
  pending: "Mulțumim! Comentariul dvs. va apărea după aprobare.",
  toolbar: {
    label: "Formatare",
    bold: "Aldin",
    italic: "Cursiv",
    code: "Cod",
    quote: "Citat",
    list: "Listă cu marcatori",
    orderedList: "Listă numerotată",
    link: "Link",
    linkPrompt: "Adresa linkului",
  },
  failures: {
    closed: "Comentariile la acest articol sunt închise.",
    missing: "Acest articol sau comentariu nu mai există.",
    empty: "Scrieți ceva înainte de a trimite.",
    tooLong: "Acest comentariu este prea lung.",
    forbidden: "Puteți modifica doar propriile comentarii.",
    rateLimited: "Prea multe comentarii momentan. Încercați mai târziu.",
    invalid: "Comentariul nu a putut fi trimis. Încercați din nou.",
    unauthorized: "Comentariul nu a putut fi trimis. Încercați din nou.",
    unconfigured: "Comentariul nu a putut fi trimis. Încercați din nou.",
    timeout: "Comentariul nu a putut fi trimis. Încercați din nou.",
    network: "Comentariul nu a putut fi trimis. Încercați din nou.",
    failed: "Comentariul nu a putut fi trimis. Încercați din nou.",
  },
};
