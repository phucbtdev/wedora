/** Lý do báo cáo và khoá thiệp. Mã lưu trong cơ sở dữ liệu nên không đổi mã đã dùng. */
export const reportReasons = {
  "lua-dao": "Lừa đảo hoặc xin tiền",
  "gia-mao": "Mạo danh người khác",
  "rieng-tu": "Dùng ảnh hoặc thông tin của người khác khi chưa được phép",
  "phan-cam": "Nội dung phản cảm hoặc xúc phạm",
  khac: "Lý do khác",
} as const;
export type ReportReason = keyof typeof reportReasons;
export const reasonKeys = Object.keys(reportReasons) as [ReportReason, ...ReportReason[]];
export const MAX_REPORT_NOTE = 500;

export const reasonLabel = (key: string): string => (Object.hasOwn(reportReasons, key) ? reportReasons[key as ReportReason] : reportReasons.khac);
