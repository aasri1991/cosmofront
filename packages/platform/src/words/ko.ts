import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "이 사이트는 추적기를 설치하는 제3자 콘텐츠와 서비스를 제공합니다. 동의 없이는 아무것도 불러오지 않으며, 언제든지 선택을 바꿀 수 있습니다.",
  accept: "모두 수락",
  refuse: "모두 거부",
  customize: "선택",
  save: "선택 저장",
  manage: "쿠키 관리",
  purposes: {
    audience: "방문자 측정",
    marketing: "광고 및 마케팅",
    media: "제3자 서비스의 콘텐츠 및 미디어",
  },
};

export const embed: EmbedWords = {
  play: "콘텐츠 표시",
  notice: "이 콘텐츠는 제3자 서비스가 제공하며, 클릭한 후에만 불러옵니다.",
};

export const comments: CommentWords = {
  placeholder: "댓글 쓰기…",
  send: "보내기",
  reply: "답글",
  edit: "수정",
  delete: "삭제",
  cancel: "취소",
  save: "저장",
  edited: "수정됨",
  owner: "작성자",
  pending: "감사합니다! 댓글은 승인 후 표시됩니다.",
  toolbar: {
    label: "서식",
    bold: "굵게",
    italic: "기울임꼴",
    code: "코드",
    quote: "인용",
    list: "글머리 기호 목록",
    orderedList: "번호 매기기 목록",
    link: "링크",
    linkPrompt: "링크 주소",
  },
  failures: {
    closed: "이 글의 댓글이 닫혔습니다.",
    missing: "이 글 또는 댓글이 더 이상 존재하지 않습니다.",
    empty: "보내기 전에 내용을 입력하세요.",
    tooLong: "댓글이 너무 깁니다.",
    forbidden: "내 댓글만 변경할 수 있습니다.",
    rateLimited: "지금은 댓글이 너무 많습니다. 나중에 다시 시도하세요.",
    invalid: "댓글을 보내지 못했습니다. 다시 시도하세요.",
    unauthorized: "댓글을 보내지 못했습니다. 다시 시도하세요.",
    unconfigured: "댓글을 보내지 못했습니다. 다시 시도하세요.",
    timeout: "댓글을 보내지 못했습니다. 다시 시도하세요.",
    network: "댓글을 보내지 못했습니다. 다시 시도하세요.",
    failed: "댓글을 보내지 못했습니다. 다시 시도하세요.",
  },
};
