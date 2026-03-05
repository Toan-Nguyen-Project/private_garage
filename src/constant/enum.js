export const REPAIR_REASON_LABELS = {
  repair: "Sửa chữa",
  maintenance: "Bảo dưỡng định kỳ",
  emergency: "Đột xuất",
};

export const REPAIR_STATUS_LABELS = {
  pending: "Mới tiếp nhận",
  assigned: "Đã phân công",
  repairing: "Đang sửa",
  waiting_parts: "Chờ phụ tùng",
  completed: "Sửa xong",
  returned: "Trả xe",
};

export const reasonMap = {
  repair: {
    text: "Sửa chữa",
    color: "red",
  },
  maintenance: {
    text: "Bảo dưỡng",
    color: "blue",
  },
  inspection: {
    text: "Kiểm tra",
    color: "green",
  },
  accident: {
    text: "Tai nạn",
    color: "volcano",
  },
  other: {
    text: "Khác",
    color: "default",
  },
};
