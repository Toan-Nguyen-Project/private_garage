export const formatDate = (date) => {
  if (!date) return "-";

  const d = new Date(date);

  if (isNaN(d.getTime())) return "-";

  return d.toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
};
