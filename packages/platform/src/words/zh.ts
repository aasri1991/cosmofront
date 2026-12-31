import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "本网站提供会设置跟踪器的第三方内容和服务。未经您的同意不会加载任何内容，您可以随时改变主意。",
  accept: "全部接受",
  refuse: "全部拒绝",
  customize: "选择",
  save: "保存我的选择",
  manage: "管理 Cookie",
  purposes: {
    audience: "受众统计",
    marketing: "广告与营销",
    media: "第三方服务的内容和媒体",
  },
};

export const embed: EmbedWords = {
  play: "显示内容",
  notice: "此内容由第三方服务提供，仅在您点击后才会调用。",
};

export const comments: CommentWords = {
  placeholder: "写下评论…",
  send: "发送",
  reply: "回复",
  edit: "编辑",
  delete: "删除",
  cancel: "取消",
  save: "保存",
  edited: "已编辑",
  owner: "作者",
  pending: "谢谢！您的评论审核通过后将会显示。",
  toolbar: {
    label: "格式",
    bold: "粗体",
    italic: "斜体",
    code: "代码",
    quote: "引用",
    list: "项目符号列表",
    orderedList: "编号列表",
    link: "链接",
    linkPrompt: "链接地址",
  },
  failures: {
    closed: "本文的评论已关闭。",
    missing: "该文章或评论已不存在。",
    empty: "请先写点内容再发送。",
    tooLong: "评论太长了。",
    forbidden: "您只能修改自己的评论。",
    rateLimited: "当前评论过多，请稍后再试。",
    invalid: "评论发送失败，请重试。",
    unauthorized: "评论发送失败，请重试。",
    unconfigured: "评论发送失败，请重试。",
    timeout: "评论发送失败，请重试。",
    network: "评论发送失败，请重试。",
    failed: "评论发送失败，请重试。",
  },
};
