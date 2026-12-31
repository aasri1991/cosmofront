import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "يقدّم هذا الموقع محتويات وخدمات من أطراف ثالثة تضع أدوات تتبّع. لا يُحمَّل أي شيء دون موافقتك، ويمكنك تغيير رأيك في أي وقت.",
  accept: "قبول الكل",
  refuse: "رفض الكل",
  customize: "اختيار",
  save: "حفظ اختياراتي",
  manage: "إدارة ملفات تعريف الارتباط",
  purposes: {
    audience: "قياس الجمهور",
    marketing: "الإعلان والتسويق",
    media: "محتويات ووسائط من خدمات أطراف ثالثة",
  },
};

export const embed: EmbedWords = {
  play: "عرض المحتوى",
  notice: "هذا المحتوى مقدَّم من خدمة طرف ثالث، ولا يُستدعى إلا بعد نقرتك.",
};

export const comments: CommentWords = {
  placeholder: "اكتب تعليقًا…",
  send: "إرسال",
  reply: "رد",
  edit: "تعديل",
  delete: "حذف",
  cancel: "إلغاء",
  save: "حفظ",
  edited: "معدَّل",
  owner: "الكاتب",
  pending: "شكرًا! سيظهر تعليقك بعد الموافقة عليه.",
  toolbar: {
    label: "التنسيق",
    bold: "غامق",
    italic: "مائل",
    code: "رمز برمجي",
    quote: "اقتباس",
    list: "قائمة نقطية",
    orderedList: "قائمة مرقمة",
    link: "رابط",
    linkPrompt: "عنوان الرابط",
  },
  failures: {
    closed: "التعليقات مغلقة على هذا المقال.",
    missing: "هذا المقال أو التعليق لم يعد موجودًا.",
    empty: "اكتب شيئًا قبل الإرسال.",
    tooLong: "هذا التعليق طويل جدًا.",
    forbidden: "يمكنك تعديل تعليقاتك فقط.",
    rateLimited: "تعليقات كثيرة جدًا حاليًا. حاول لاحقًا.",
    invalid: "تعذّر إرسال التعليق. حاول مرة أخرى.",
    unauthorized: "تعذّر إرسال التعليق. حاول مرة أخرى.",
    unconfigured: "تعذّر إرسال التعليق. حاول مرة أخرى.",
    timeout: "تعذّر إرسال التعليق. حاول مرة أخرى.",
    network: "تعذّر إرسال التعليق. حاول مرة أخرى.",
    failed: "تعذّر إرسال التعليق. حاول مرة أخرى.",
  },
};
