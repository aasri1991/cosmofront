import type { CommentWords, ConsentWords, EmbedWords } from "../words.types.ts";

export const consent: ConsentWords = {
  text: "Trang web này cung cấp nội dung và dịch vụ của bên thứ ba có đặt công cụ theo dõi. Không có gì được tải khi chưa có sự đồng ý của bạn, và bạn có thể thay đổi lựa chọn bất cứ lúc nào.",
  accept: "Chấp nhận tất cả",
  refuse: "Từ chối tất cả",
  customize: "Lựa chọn",
  save: "Lưu lựa chọn của tôi",
  manage: "Quản lý cookie",
  purposes: {
    audience: "Đo lường lượt truy cập",
    marketing: "Quảng cáo và tiếp thị",
    media: "Nội dung và phương tiện từ dịch vụ bên thứ ba",
  },
};

export const embed: EmbedWords = {
  play: "Hiển thị nội dung",
  notice: "Nội dung này do một dịch vụ bên thứ ba cung cấp và chỉ được tải sau khi bạn nhấp.",
};

export const comments: CommentWords = {
  placeholder: "Viết bình luận…",
  send: "Gửi",
  reply: "Trả lời",
  edit: "Sửa",
  delete: "Xóa",
  cancel: "Hủy",
  save: "Lưu",
  edited: "đã sửa",
  owner: "Tác giả",
  pending: "Cảm ơn bạn! Bình luận sẽ hiển thị sau khi được duyệt.",
  toolbar: {
    label: "Định dạng",
    bold: "In đậm",
    italic: "In nghiêng",
    code: "Mã",
    quote: "Trích dẫn",
    list: "Danh sách dấu đầu dòng",
    orderedList: "Danh sách đánh số",
    link: "Liên kết",
    linkPrompt: "Địa chỉ liên kết",
  },
  failures: {
    closed: "Bài viết này đã đóng bình luận.",
    missing: "Bài viết hoặc bình luận này không còn tồn tại.",
    empty: "Hãy viết gì đó trước khi gửi.",
    tooLong: "Bình luận này quá dài.",
    forbidden: "Bạn chỉ có thể thay đổi bình luận của mình.",
    rateLimited: "Có quá nhiều bình luận lúc này. Hãy thử lại sau.",
    invalid: "Không thể gửi bình luận. Hãy thử lại.",
    unauthorized: "Không thể gửi bình luận. Hãy thử lại.",
    unconfigured: "Không thể gửi bình luận. Hãy thử lại.",
    timeout: "Không thể gửi bình luận. Hãy thử lại.",
    network: "Không thể gửi bình luận. Hãy thử lại.",
    failed: "Không thể gửi bình luận. Hãy thử lại.",
  },
};
