import type { ThemeConfig } from "ant-design-vue/es/config-provider/context";

export const BRAND = {
  primary: "#556b2f",
  sider: "#1c2114",
  siderHover: "rgba(255, 255, 255, 0.07)",
};

export const appTheme: ThemeConfig = {
  token: {
    colorPrimary: BRAND.primary,
    colorLink: BRAND.primary,
    colorLinkHover: "#6b8540",
    colorBgLayout: "#f3f4ef",
    colorBorderSecondary: "#e6e8df",
    borderRadius: 8,
    fontFamily:
      "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif",
    fontSize: 14,
  },
  components: {
    Layout: {
      colorBgHeader: BRAND.sider,
      colorBgBody: "#f3f4ef",
      colorBgTrigger: "#151910",
    },
    Table: {
      colorFillAlter: "#f7f8f3",
    },
  },
};

export const siderTheme: ThemeConfig = {
  ...appTheme,
  components: {
    ...appTheme.components,
    Menu: {
      colorItemBg: BRAND.sider,
      colorSubItemBg: BRAND.sider,
      colorItemBgHover: BRAND.siderHover,
      colorItemBgSelected: BRAND.primary,
      colorItemText: "rgba(255, 255, 255, 0.72)",
      colorItemTextHover: "#ffffff",
      colorItemTextSelected: "#ffffff",
      colorGroupTitle: "rgba(255, 255, 255, 0.38)",
    },
  },
};
