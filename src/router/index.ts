import { createRouter, createWebHashHistory, type RouteRecordRaw } from "vue-router";
import NProgress from "nprogress";
import "nprogress/nprogress.css";

import Login from "../pages/Login.vue";
import Dashboard from "../pages/Dashboard.vue";
import { findMenuEntry } from "../layouts/menu.ts";

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean;
    title?: string;
  }
}

const APP_TITLE = "Quản lý xe ra vào xưởng";

NProgress.configure({ showSpinner: false });

const routes: RouteRecordRaw[] = [
  { path: "/", redirect: "/login" },

  { path: "/login", component: Login, meta: { title: "Đăng nhập" } },

  {
    path: "/dashboard",
    component: Dashboard,
    meta: { requiresAuth: true },
  },

  {
    path: "/units",
    meta: { requiresAuth: true },
    children: [
      { path: "", component: () => import("../pages/Unit/Unit.vue") },
      {
        path: "create",
        component: () => import("../pages/Unit/UnitCreate.vue"),
        meta: { title: "Thêm đơn vị" },
      },
      {
        path: ":id/edit",
        component: () => import("../pages/Unit/UnitEdit.vue"),
        meta: { title: "Sửa đơn vị" },
      },
    ],
  },
  {
    path: "/repairs",
    meta: { requiresAuth: true },
    children: [
      { path: "", component: () => import("../pages/Repair/Repair.vue") },
      {
        path: "create",
        component: () => import("../pages/Repair/RepairCreate.vue"),
        meta: { title: "Tiếp nhận xe" },
      },
      {
        path: ":id/done",
        component: () => import("../pages/Repair/RepairDone.vue"),
        meta: { title: "Bàn giao xe" },
      },
      {
        path: ":id/view",
        component: () => import("../pages/Repair/RepairView.vue"),
        meta: { title: "Hồ sơ sửa chữa" },
      },
      {
        path: ":id",
        component: () => import("../pages/Repair/RepairDetail.vue"),
        meta: { title: "Cập nhật sửa chữa" },
      },
    ],
  },
  {
    path: "/histories",
    meta: { requiresAuth: true },
    children: [
      { path: "", component: () => import("../pages/History/History.vue") },
    ],
  },
  {
    path: "/reports",
    meta: { requiresAuth: true },
    children: [
      { path: "", component: () => import("../pages/Report/Report.vue") },
    ],
  },
  {
    path: "/vehicles",
    meta: { requiresAuth: true },
    children: [
      { path: "", component: () => import("../pages/Vehicle/Vehicle.vue") },
      {
        path: "create",
        component: () => import("../pages/Vehicle/VehicleCreate.vue"),
        meta: { title: "Thêm xe" },
      },
      {
        path: ":id/edit",
        component: () => import("../pages/Vehicle/VehicleEdit.vue"),
        meta: { title: "Sửa thông tin xe" },
      },
    ],
  },

  {
    path: "/backup",
    component: () => import("../pages/Backup/Backup.vue"),
    meta: { requiresAuth: true },
  },

  {
    path: "/change-password",
    component: () => import("../pages/ChangePassword.vue"),
    meta: { requiresAuth: true, title: "Đổi mật khẩu" },
  },

  {
    path: "/teams",
    meta: { requiresAuth: true },
    children: [
      { path: "", component: () => import("../pages/Team/Team.vue") },
      {
        path: "create",
        component: () => import("../pages/Team/TeamCreate.vue"),
        meta: { title: "Thêm thợ sửa chữa" },
      },
      {
        path: ":id/edit",
        component: () => import("../pages/Team/TeamEdit.vue"),
        meta: { title: "Sửa thợ sửa chữa" },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach(async (to) => {
  NProgress.start();

  const res = await window.api.getSession();
  const user = res.ok ? res.data : null;

  if (user) {
    localStorage.setItem("user", JSON.stringify(user));
  } else {
    localStorage.removeItem("user");
  }

  if (to.meta.requiresAuth && !user) {
    NProgress.done();
    return "/login";
  }

  if (to.path === "/login" && user) {
    NProgress.done();
    return "/dashboard";
  }

  return true;
});

router.afterEach((to) => {
  NProgress.done();

  const pageTitle = to.meta.title || findMenuEntry(to.path)?.item.label;
  document.title = pageTitle ? `${pageTitle} · ${APP_TITLE}` : APP_TITLE;
});

// Trang gọi API tự hiện thông báo lỗi; ở đây chỉ đưa người dùng về trang đăng nhập.
window.api.onUnauthenticated(() => {
  localStorage.removeItem("user");

  if (router.currentRoute.value.path !== "/login") {
    router.replace("/login");
  }
});

export default router;
