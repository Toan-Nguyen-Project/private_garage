export const REPAIR_REASON_LABELS = {
  repair: "Sửa chữa",
  scheduled_maintenance: "Bảo dưỡng định kỳ",
  emergency: "Đột xuất",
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
