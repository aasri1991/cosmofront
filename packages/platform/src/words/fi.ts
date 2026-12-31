import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Tämä sivusto tarjoaa kolmansien osapuolten sisältöjä ja palveluja, jotka asettavat seurantatekniikoita. Mitään ei ladata ilman suostumustasi, ja voit muuttaa mielesi milloin tahansa.",
  accept: "Hyväksy kaikki",
  refuse: "Hylkää kaikki",
  customize: "Valitse",
  save: "Tallenna valintani",
  manage: "Hallinnoi evästeitä",
  purposes: {
    audience: "Kävijämittaus",
    marketing: "Mainonta ja markkinointi",
    media: "Kolmansien osapuolten palvelujen sisällöt ja media",
  },
};

export const embed: EmbedWords = {
  play: "Näytä sisältö",
  notice: "Tämän sisällön tarjoaa kolmannen osapuolen palvelu, joka ladataan vasta napsautuksesi jälkeen.",
};

export const comments: CommentWords = {
  placeholder: "Kirjoita kommentti…",
  send: "Lähetä",
  reply: "Vastaa",
  edit: "Muokkaa",
  delete: "Poista",
  cancel: "Peruuta",
  save: "Tallenna",
  edited: "muokattu",
  owner: "Kirjoittaja",
  pending: "Kiitos! Kommenttisi näkyy, kun se on hyväksytty.",
  toolbar: {
    label: "Muotoilu",
    bold: "Lihavointi",
    italic: "Kursivointi",
    code: "Koodi",
    quote: "Lainaus",
    list: "Luettelo",
    orderedList: "Numeroitu luettelo",
    link: "Linkki",
    linkPrompt: "Linkin osoite",
  },
  failures: {
    closed: "Tämän artikkelin kommentointi on suljettu.",
    missing: "Tätä artikkelia tai kommenttia ei enää ole.",
    empty: "Kirjoita jotain ennen lähettämistä.",
    tooLong: "Kommentti on liian pitkä.",
    forbidden: "Voit muuttaa vain omia kommenttejasi.",
    rateLimited: "Liian monta kommenttia juuri nyt. Yritä myöhemmin uudelleen.",
    invalid: "Kommenttia ei voitu lähettää. Yritä uudelleen.",
    unauthorized: "Kommenttia ei voitu lähettää. Yritä uudelleen.",
    unconfigured: "Kommenttia ei voitu lähettää. Yritä uudelleen.",
    timeout: "Kommenttia ei voitu lähettää. Yritä uudelleen.",
    network: "Kommenttia ei voitu lähettää. Yritä uudelleen.",
    failed: "Kommenttia ei voitu lähettää. Yritä uudelleen.",
  },
};
