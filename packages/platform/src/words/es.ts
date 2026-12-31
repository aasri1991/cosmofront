import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Este sitio ofrece contenidos y servicios de terceros que instalan rastreadores. Nada se carga sin su consentimiento y puede cambiar de opinión en cualquier momento.",
  accept: "Aceptar todo",
  refuse: "Rechazar todo",
  customize: "Elegir",
  save: "Guardar mis preferencias",
  manage: "Gestionar las cookies",
  purposes: {
    audience: "Medición de audiencia",
    marketing: "Publicidad y marketing",
    media: "Contenidos y medios de servicios de terceros",
  },
};

export const embed: EmbedWords = {
  play: "Mostrar el contenido",
  notice: "Este contenido lo proporciona un servicio de terceros, al que solo se llama tras su clic.",
};

export const comments: CommentWords = {
  placeholder: "Escribe un comentario…",
  send: "Enviar",
  reply: "Responder",
  edit: "Editar",
  delete: "Eliminar",
  cancel: "Cancelar",
  save: "Guardar",
  edited: "editado",
  owner: "Autor",
  pending: "¡Gracias! Tu comentario aparecerá cuando se apruebe.",
  toolbar: {
    label: "Formato",
    bold: "Negrita",
    italic: "Cursiva",
    code: "Código",
    quote: "Cita",
    list: "Lista con viñetas",
    orderedList: "Lista numerada",
    link: "Enlace",
    linkPrompt: "Dirección del enlace",
  },
  failures: {
    closed: "Los comentarios de este artículo están cerrados.",
    missing: "Este artículo o comentario ya no existe.",
    empty: "Escribe algo antes de enviar.",
    tooLong: "Este comentario es demasiado largo.",
    forbidden: "Solo puedes cambiar tus propios comentarios.",
    rateLimited: "Demasiados comentarios por ahora. Inténtalo más tarde.",
    invalid: "No se pudo enviar el comentario. Inténtalo de nuevo.",
    unauthorized: "No se pudo enviar el comentario. Inténtalo de nuevo.",
    unconfigured: "No se pudo enviar el comentario. Inténtalo de nuevo.",
    timeout: "No se pudo enviar el comentario. Inténtalo de nuevo.",
    network: "No se pudo enviar el comentario. Inténtalo de nuevo.",
    failed: "No se pudo enviar el comentario. Inténtalo de nuevo.",
  },
};
