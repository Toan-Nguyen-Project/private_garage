import {
  DashboardOutlined,
  ToolOutlined,
  HistoryOutlined,
  BarChartOutlined,
  CarOutlined,
  ApartmentOutlined,
  TeamOutlined,
  DatabaseOutlined,
} from "@ant-design/icons-vue";

export const MENU_GROUPS = [
  {
    key: "overview",
    label: "Tổng quan",
    items: [{ key: "/dashboard", label: "Bảng điều khiển", icon: DashboardOutlined }],
  },
  {
    key: "operations",
    label: "Nghiệp vụ",
    items: [
      { key: "/repairs", label: "Xe trong xưởng", icon: ToolOutlined },
      { key: "/histories", label: "Lịch sử bàn giao", icon: HistoryOutlined },
      { key: "/reports", label: "Báo cáo thống kê", icon: BarChartOutlined },
    ],
  },
  {
    key: "catalog",
    label: "Danh mục",
    items: [
      { key: "/vehicles", label: "Xe", icon: CarOutlined },
      { key: "/units", label: "Đơn vị", icon: ApartmentOutlined },
      { key: "/teams", label: "Thợ sửa chữa", icon: TeamOutlined },
    ],
  },
  {
    key: "system",
    label: "Hệ thống",
    items: [{ key: "/backup", label: "Sao lưu dữ liệu", icon: DatabaseOutlined }],
  },
];

export type MenuItem = (typeof MENU_GROUPS)[number]["items"][number];

export function findMenuEntry(path: string) {
  for (const group of MENU_GROUPS) {
    const item = group.items.find(
      (entry) => path === entry.key || path.startsWith(`${entry.key}/`),
    );
    if (item) return { group, item };
  }
  return null;
}
