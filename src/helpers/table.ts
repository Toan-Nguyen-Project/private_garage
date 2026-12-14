import type { TablePaginationConfig } from "ant-design-vue";
import type { SortOrder, SorterResult } from "ant-design-vue/es/table/interface";

export interface PageState {
  current: number;
  pageSize: number;
}

export interface SortState {
  field: string;
  order?: SortOrder;
}

export const paginationConfig = (total: number, { current, pageSize }: PageState) => ({
  total,
  current,
  pageSize,
  showSizeChanger: true,
  showTotal: (count: number) => `Tổng ${count} bản ghi`,
});

export const toSortOrder = (order: SortOrder | undefined) => (order === "ascend" ? "asc" : "desc");

export function applyTableChange(
  page: PageState,
  sort: SortState,
  pag: TablePaginationConfig,
  sorter: SorterResult | SorterResult[],
) {
  page.current = pag.current ?? page.current;
  page.pageSize = pag.pageSize ?? page.pageSize;

  const next = Array.isArray(sorter) ? sorter[0] : sorter;

  if (next?.field) {
    sort.field = String(next.field);
    sort.order = next.order;
  }
}
