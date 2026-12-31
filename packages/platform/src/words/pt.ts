import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Este site oferece conteúdos e serviços de terceiros que instalam rastreadores. Nada é carregado sem o seu consentimento, e pode mudar de ideia a qualquer momento.",
  accept: "Aceitar tudo",
  refuse: "Recusar tudo",
  customize: "Escolher",
  save: "Guardar as minhas escolhas",
  manage: "Gerir cookies",
  purposes: {
    audience: "Medição de audiência",
    marketing: "Publicidade e marketing",
    media: "Conteúdos e media de serviços de terceiros",
  },
};

export const embed: EmbedWords = {
  play: "Mostrar o conteúdo",
  notice: "Este conteúdo é fornecido por um serviço de terceiros, chamado apenas após o seu clique.",
};

export const comments: CommentWords = {
  placeholder: "Escreva um comentário…",
  send: "Enviar",
  reply: "Responder",
  edit: "Editar",
  delete: "Excluir",
  cancel: "Cancelar",
  save: "Salvar",
  edited: "editado",
  owner: "Autor",
  pending: "Obrigado! Seu comentário aparecerá após a aprovação.",
  toolbar: {
    label: "Formatação",
    bold: "Negrito",
    italic: "Itálico",
    code: "Código",
    quote: "Citação",
    list: "Lista com marcadores",
    orderedList: "Lista numerada",
    link: "Link",
    linkPrompt: "Endereço do link",
  },
  failures: {
    closed: "Os comentários deste artigo estão encerrados.",
    missing: "Este artigo ou comentário não existe mais.",
    empty: "Escreva algo antes de enviar.",
    tooLong: "Este comentário é muito longo.",
    forbidden: "Você só pode alterar os seus próprios comentários.",
    rateLimited: "Muitos comentários no momento. Tente novamente mais tarde.",
    invalid: "Não foi possível enviar o comentário. Tente novamente.",
    unauthorized: "Não foi possível enviar o comentário. Tente novamente.",
    unconfigured: "Não foi possível enviar o comentário. Tente novamente.",
    timeout: "Não foi possível enviar o comentário. Tente novamente.",
    network: "Não foi possível enviar o comentário. Tente novamente.",
    failed: "Não foi possível enviar o comentário. Tente novamente.",
  },
};
