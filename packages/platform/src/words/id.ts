import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Situs ini menawarkan konten dan layanan pihak ketiga yang memasang pelacak. Tidak ada yang dimuat tanpa persetujuan Anda, dan Anda dapat berubah pikiran kapan saja.",
  accept: "Terima semua",
  refuse: "Tolak semua",
  customize: "Pilih",
  save: "Simpan pilihan saya",
  manage: "Kelola cookie",
  purposes: {
    audience: "Pengukuran pengunjung",
    marketing: "Iklan dan pemasaran",
    media: "Konten dan media dari layanan pihak ketiga",
  },
};

export const embed: EmbedWords = {
  play: "Tampilkan konten",
  notice: "Konten ini disediakan oleh layanan pihak ketiga dan hanya dimuat setelah Anda mengeklik.",
};

export const comments: CommentWords = {
  placeholder: "Tulis komentar…",
  send: "Kirim",
  reply: "Balas",
  edit: "Ubah",
  delete: "Hapus",
  cancel: "Batal",
  save: "Simpan",
  edited: "diubah",
  owner: "Penulis",
  pending: "Terima kasih! Komentar Anda akan tampil setelah disetujui.",
  toolbar: {
    label: "Format",
    bold: "Tebal",
    italic: "Miring",
    code: "Kode",
    quote: "Kutipan",
    list: "Daftar berpoin",
    orderedList: "Daftar bernomor",
    link: "Tautan",
    linkPrompt: "Alamat tautan",
  },
  failures: {
    closed: "Komentar untuk artikel ini ditutup.",
    missing: "Artikel atau komentar ini sudah tidak ada.",
    empty: "Tulis sesuatu sebelum mengirim.",
    tooLong: "Komentar ini terlalu panjang.",
    forbidden: "Anda hanya dapat mengubah komentar Anda sendiri.",
    rateLimited: "Terlalu banyak komentar saat ini. Coba lagi nanti.",
    invalid: "Komentar tidak dapat dikirim. Coba lagi.",
    unauthorized: "Komentar tidak dapat dikirim. Coba lagi.",
    unconfigured: "Komentar tidak dapat dikirim. Coba lagi.",
    timeout: "Komentar tidak dapat dikirim. Coba lagi.",
    network: "Komentar tidak dapat dikirim. Coba lagi.",
    failed: "Komentar tidak dapat dikirim. Coba lagi.",
  },
};
