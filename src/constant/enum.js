export const REPAIR_REASON_LABELS = {
  repair: "Sửa chữa",
  maintenance: "Bảo dưỡng",
};

export const REPAIR_STATUS_LABELS = {
  pending: "Mới tiếp nhận",
  repairing: "Đang sửa chữa",
  maintenancing: "Đang bảo dưỡng",
  waiting_parts: "Chờ vật tư",
  completed: "Hoàn thành",
  returned: "Đã bàn giao",
};

export const REPAIR_STATUS_COLORS = {
  pending: "purple",
  repairing: "blue",
  maintenancing: "cyan",
  waiting_parts: "orange",
  completed: "green",
  returned: "default",
};

export const ACTIVE_REPAIR_STATUSES = /** @type {(keyof typeof REPAIR_STATUS_LABELS)[]} */ (
  Object.keys(REPAIR_STATUS_LABELS)
).filter((status) => status !== "returned");

export const reasonMap = {
  repair: {
    text: "Sửa chữa",
    color: "gold",
  },
  maintenance: {
    text: "Bảo dưỡng",
    color: "geekblue",
  },
  emergency: {
    text: "Đột xuất",
    color: "red",
  },
};
