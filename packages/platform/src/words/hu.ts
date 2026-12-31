import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Ez a webhely harmadik felektől származó tartalmakat és szolgáltatásokat kínál, amelyek nyomkövetőket helyeznek el. Az Ön hozzájárulása nélkül semmi sem töltődik be, és döntését bármikor megváltoztathatja.",
  accept: "Összes elfogadása",
  refuse: "Összes elutasítása",
  customize: "Kiválasztás",
  save: "Választásaim mentése",
  manage: "Sütik kezelése",
  purposes: {
    audience: "Látogatottságmérés",
    marketing: "Hirdetés és marketing",
    media: "Harmadik féltől származó tartalmak és médiák",
  },
};

export const embed: EmbedWords = {
  play: "Tartalom megjelenítése",
  notice: "Ezt a tartalmat egy harmadik fél szolgáltatása biztosítja, és csak az Ön kattintása után töltődik be.",
};

export const comments: CommentWords = {
  placeholder: "Írjon hozzászólást…",
  send: "Küldés",
  reply: "Válasz",
  edit: "Szerkesztés",
  delete: "Törlés",
  cancel: "Mégse",
  save: "Mentés",
  edited: "szerkesztve",
  owner: "Szerző",
  pending: "Köszönjük! Hozzászólása jóváhagyás után jelenik meg.",
  toolbar: {
    label: "Formázás",
    bold: "Félkövér",
    italic: "Dőlt",
    code: "Kód",
    quote: "Idézet",
    list: "Felsorolás",
    orderedList: "Számozott lista",
    link: "Hivatkozás",
    linkPrompt: "Hivatkozás címe",
  },
  failures: {
    closed: "A cikkhez nem lehet több hozzászólást írni.",
    missing: "Ez a cikk vagy hozzászólás már nem létezik.",
    empty: "Írjon valamit a küldés előtt.",
    tooLong: "Ez a hozzászólás túl hosszú.",
    forbidden: "Csak a saját hozzászólásait módosíthatja.",
    rateLimited: "Most túl sok a hozzászólás. Próbálja újra később.",
    invalid: "A hozzászólást nem sikerült elküldeni. Próbálja újra.",
    unauthorized: "A hozzászólást nem sikerült elküldeni. Próbálja újra.",
    unconfigured: "A hozzászólást nem sikerült elküldeni. Próbálja újra.",
    timeout: "A hozzászólást nem sikerült elküldeni. Próbálja újra.",
    network: "A hozzászólást nem sikerült elküldeni. Próbálja újra.",
    failed: "A hozzászólást nem sikerült elküldeni. Próbálja újra.",
  },
};
