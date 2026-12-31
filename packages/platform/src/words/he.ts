import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "אתר זה מציע תכנים ושירותים של צדדים שלישיים המציבים רכיבי מעקב. דבר אינו נטען ללא הסכמתך, וניתן לשנות את ההחלטה בכל עת.",
  accept: "קבלת הכול",
  refuse: "דחיית הכול",
  customize: "בחירה",
  save: "שמירת הבחירות שלי",
  manage: "ניהול עוגיות",
  purposes: {
    audience: "מדידת קהל",
    marketing: "פרסום ושיווק",
    media: "תכנים ומדיה משירותים של צדדים שלישיים",
  },
};

export const embed: EmbedWords = {
  play: "הצגת התוכן",
  notice: "תוכן זה מסופק על ידי שירות של צד שלישי, ונטען רק לאחר הלחיצה.",
};

export const comments: CommentWords = {
  placeholder: "כתבו תגובה…",
  send: "שליחה",
  reply: "להגיב",
  edit: "עריכה",
  delete: "מחיקה",
  cancel: "ביטול",
  save: "שמירה",
  edited: "נערך",
  owner: "הכותב",
  pending: "תודה! התגובה שלך תופיע לאחר אישור.",
  toolbar: {
    label: "עיצוב",
    bold: "מודגש",
    italic: "נטוי",
    code: "קוד",
    quote: "ציטוט",
    list: "רשימת תבליטים",
    orderedList: "רשימה ממוספרת",
    link: "קישור",
    linkPrompt: "כתובת הקישור",
  },
  failures: {
    closed: "התגובות לכתבה זו סגורות.",
    missing: "הכתבה או התגובה הזו כבר לא קיימת.",
    empty: "כתבו משהו לפני השליחה.",
    tooLong: "התגובה ארוכה מדי.",
    forbidden: "אפשר לשנות רק את התגובות שלך.",
    rateLimited: "יותר מדי תגובות כרגע. נסו שוב מאוחר יותר.",
    invalid: "לא ניתן היה לשלוח את התגובה. נסו שוב.",
    unauthorized: "לא ניתן היה לשלוח את התגובה. נסו שוב.",
    unconfigured: "לא ניתן היה לשלוח את התגובה. נסו שוב.",
    timeout: "לא ניתן היה לשלוח את התגובה. נסו שוב.",
    network: "לא ניתן היה לשלוח את התגובה. נסו שוב.",
    failed: "לא ניתן היה לשלוח את התגובה. נסו שוב.",
  },
};
