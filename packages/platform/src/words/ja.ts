import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "このサイトでは、トラッカーを設置する第三者のコンテンツやサービスを利用しています。同意なしに読み込まれることはなく、いつでも選択を変更できます。",
  accept: "すべて許可",
  refuse: "すべて拒否",
  customize: "選択する",
  save: "選択を保存",
  manage: "Cookie を管理",
  purposes: {
    audience: "アクセス解析",
    marketing: "広告とマーケティング",
    media: "第三者サービスのコンテンツとメディア",
  },
};

export const embed: EmbedWords = {
  play: "コンテンツを表示",
  notice: "このコンテンツは第三者のサービスによって提供され、クリックした後にのみ読み込まれます。",
};

export const comments: CommentWords = {
  placeholder: "コメントを書く…",
  send: "送信",
  reply: "返信",
  edit: "編集",
  delete: "削除",
  cancel: "キャンセル",
  save: "保存",
  edited: "編集済み",
  owner: "投稿者",
  pending: "ありがとうございます。コメントは承認後に表示されます。",
  toolbar: {
    label: "書式",
    bold: "太字",
    italic: "斜体",
    code: "コード",
    quote: "引用",
    list: "箇条書き",
    orderedList: "番号付きリスト",
    link: "リンク",
    linkPrompt: "リンク先のアドレス",
  },
  failures: {
    closed: "この記事へのコメントは締め切られています。",
    missing: "この記事またはコメントはもう存在しません。",
    empty: "送信する前に何か書いてください。",
    tooLong: "コメントが長すぎます。",
    forbidden: "変更できるのは自分のコメントだけです。",
    rateLimited: "現在コメントが多すぎます。しばらくしてからお試しください。",
    invalid: "コメントを送信できませんでした。もう一度お試しください。",
    unauthorized: "コメントを送信できませんでした。もう一度お試しください。",
    unconfigured: "コメントを送信できませんでした。もう一度お試しください。",
    timeout: "コメントを送信できませんでした。もう一度お試しください。",
    network: "コメントを送信できませんでした。もう一度お試しください。",
    failed: "コメントを送信できませんでした。もう一度お試しください。",
  },
};
