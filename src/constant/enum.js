export const REPAIR_REASON_LABELS = {
  repair: "Sửa chữa",
  maintenance: "Bảo dưỡng định kỳ",
  emergency: "Đột xuất",
};

export const REPAIR_STATUS_LABELS = {
  pending: "Mới tiếp nhận",
  waiting_parts: "Chờ vật tư",
  repairing: "Đang sửa chửa",
  maintenancing: "Đang bảo dưỡng",
  completed: "Hoàn thành",
  returned: "Bàn giao",
};

export const reasonMap = {
  repair: {
    text: "Sửa chữa",
    color: "yellow",
  },
  maintenance: {
    text: "Bảo dưỡng",
    color: "blue",
  },
  emergency: {
    text: "Đột xuất",
    color: "red",
  },
};
