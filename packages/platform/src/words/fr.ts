import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Ce site propose des contenus et des services tiers qui déposent des traceurs. Rien n’est chargé sans votre accord, et vous pouvez changer d’avis à tout moment.",
  accept: "Tout accepter",
  refuse: "Tout refuser",
  customize: "Choisir",
  save: "Enregistrer mes choix",
  manage: "Gérer les cookies",
  purposes: {
    audience: "Mesure d’audience",
    marketing: "Publicité et marketing",
    media: "Contenus et médias de services tiers",
  },
};

export const embed: EmbedWords = {
  play: "Afficher le contenu",
  notice: "Ce contenu est fourni par un service tiers, appelé seulement après votre clic.",
};

export const comments: CommentWords = {
  placeholder: "Écrire un commentaire…",
  send: "Envoyer",
  reply: "Répondre",
  edit: "Modifier",
  delete: "Supprimer",
  cancel: "Annuler",
  save: "Enregistrer",
  edited: "modifié",
  owner: "Auteur",
  pending: "Merci ! Votre commentaire paraîtra une fois approuvé.",
  toolbar: {
    label: "Mise en forme",
    bold: "Gras",
    italic: "Italique",
    code: "Code",
    quote: "Citation",
    list: "Liste à puces",
    orderedList: "Liste numérotée",
    link: "Lien",
    linkPrompt: "Adresse du lien",
  },
  failures: {
    closed: "Les commentaires sont fermés sur cet article.",
    missing: "Cet article ou ce commentaire n’existe plus.",
    empty: "Écrivez quelque chose avant d’envoyer.",
    tooLong: "Ce commentaire est trop long.",
    forbidden: "Vous ne pouvez modifier que vos propres commentaires.",
    rateLimited: "Trop de commentaires pour le moment. Réessayez plus tard.",
    invalid: "Le commentaire n’a pas pu être envoyé. Réessayez.",
    unauthorized: "Le commentaire n’a pas pu être envoyé. Réessayez.",
    unconfigured: "Le commentaire n’a pas pu être envoyé. Réessayez.",
    timeout: "Le commentaire n’a pas pu être envoyé. Réessayez.",
    network: "Le commentaire n’a pas pu être envoyé. Réessayez.",
    failed: "Le commentaire n’a pas pu être envoyé. Réessayez.",
  },
};
