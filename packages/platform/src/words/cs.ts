import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Tento web nabízí obsah a služby třetích stran, které ukládají sledovací prvky. Bez vašeho souhlasu se nic nenačte a své rozhodnutí můžete kdykoli změnit.",
  accept: "Přijmout vše",
  refuse: "Odmítnout vše",
  customize: "Vybrat",
  save: "Uložit mé volby",
  manage: "Spravovat cookies",
  purposes: {
    audience: "Měření návštěvnosti",
    marketing: "Reklama a marketing",
    media: "Obsah a média ze služeb třetích stran",
  },
};

export const embed: EmbedWords = {
  play: "Zobrazit obsah",
  notice: "Tento obsah poskytuje služba třetí strany a načte se až po vašem kliknutí.",
};

export const comments: CommentWords = {
  placeholder: "Napište komentář…",
  send: "Odeslat",
  reply: "Odpovědět",
  edit: "Upravit",
  delete: "Smazat",
  cancel: "Zrušit",
  save: "Uložit",
  edited: "upraveno",
  owner: "Autor",
  pending: "Děkujeme! Váš komentář se zobrazí po schválení.",
  toolbar: {
    label: "Formátování",
    bold: "Tučné",
    italic: "Kurzíva",
    code: "Kód",
    quote: "Citace",
    list: "Odrážkový seznam",
    orderedList: "Číslovaný seznam",
    link: "Odkaz",
    linkPrompt: "Adresa odkazu",
  },
  failures: {
    closed: "Komentáře k tomuto článku jsou uzavřené.",
    missing: "Tento článek nebo komentář už neexistuje.",
    empty: "Před odesláním něco napište.",
    tooLong: "Tento komentář je příliš dlouhý.",
    forbidden: "Můžete měnit jen své vlastní komentáře.",
    rateLimited: "Příliš mnoho komentářů. Zkuste to později.",
    invalid: "Komentář se nepodařilo odeslat. Zkuste to znovu.",
    unauthorized: "Komentář se nepodařilo odeslat. Zkuste to znovu.",
    unconfigured: "Komentář se nepodařilo odeslat. Zkuste to znovu.",
    timeout: "Komentář se nepodařilo odeslat. Zkuste to znovu.",
    network: "Komentář se nepodařilo odeslat. Zkuste to znovu.",
    failed: "Komentář se nepodařilo odeslat. Zkuste to znovu.",
  },
};
