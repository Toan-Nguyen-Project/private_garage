export const paginationConfig = (total, { current, pageSize }) => ({
  total,
  current,
  pageSize,
  showSizeChanger: true,
  showTotal: (count) => `Tổng ${count} bản ghi`,
});
