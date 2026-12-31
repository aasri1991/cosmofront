import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Bu site, izleyici yerleştiren üçüncü taraf içerik ve hizmetler sunar. Onayınız olmadan hiçbir şey yüklenmez ve fikrinizi istediğiniz zaman değiştirebilirsiniz.",
  accept: "Tümünü kabul et",
  refuse: "Tümünü reddet",
  customize: "Seç",
  save: "Seçimlerimi kaydet",
  manage: "Çerezleri yönet",
  purposes: {
    audience: "Kitle ölçümü",
    marketing: "Reklam ve pazarlama",
    media: "Üçüncü taraf hizmetlerden içerik ve medya",
  },
};

export const embed: EmbedWords = {
  play: "İçeriği göster",
  notice: "Bu içerik üçüncü taraf bir hizmet tarafından sağlanır ve yalnızca tıklamanızdan sonra çağrılır.",
};

export const comments: CommentWords = {
  placeholder: "Bir yorum yazın…",
  send: "Gönder",
  reply: "Yanıtla",
  edit: "Düzenle",
  delete: "Sil",
  cancel: "İptal",
  save: "Kaydet",
  edited: "düzenlendi",
  owner: "Yazar",
  pending: "Teşekkürler! Yorumunuz onaylandıktan sonra görünecek.",
  toolbar: {
    label: "Biçimlendirme",
    bold: "Kalın",
    italic: "İtalik",
    code: "Kod",
    quote: "Alıntı",
    list: "Madde işaretli liste",
    orderedList: "Numaralı liste",
    link: "Bağlantı",
    linkPrompt: "Bağlantı adresi",
  },
  failures: {
    closed: "Bu makale yorumlara kapalı.",
    missing: "Bu makale veya yorum artık mevcut değil.",
    empty: "Göndermeden önce bir şey yazın.",
    tooLong: "Bu yorum çok uzun.",
    forbidden: "Yalnızca kendi yorumlarınızı değiştirebilirsiniz.",
    rateLimited: "Şu anda çok fazla yorum var. Daha sonra tekrar deneyin.",
    invalid: "Yorum gönderilemedi. Tekrar deneyin.",
    unauthorized: "Yorum gönderilemedi. Tekrar deneyin.",
    unconfigured: "Yorum gönderilemedi. Tekrar deneyin.",
    timeout: "Yorum gönderilemedi. Tekrar deneyin.",
    network: "Yorum gönderilemedi. Tekrar deneyin.",
    failed: "Yorum gönderilemedi. Tekrar deneyin.",
  },
};
