import { createRouter, createWebHashHistory } from "vue-router";
import NProgress from "nprogress";
import "nprogress/nprogress.css";

import Login from "../pages/Login.vue";
import Dashboard from "../pages/Dashboard.vue";

NProgress.configure({ showSpinner: false });

const routes = [
  { path: "/", redirect: "/login" },

  { path: "/login", component: Login },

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
      },
      {
        path: ":id/edit",
        component: () => import("../pages/Unit/UnitEdit.vue"),
      },
    ],
  },

  {
    path: "/materials",
    meta: { requiresAuth: true },
    children: [
      { path: "", component: () => import("../pages/Material/Material.vue") },
      {
        path: "create",
        component: () => import("../pages/Material/MaterialCreate.vue"),
      },
      {
        path: ":id/edit",
        component: () => import("../pages/Material/MaterialEdit.vue"),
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
      },
      {
        path: ":id/done",
        component: () => import("../pages/Repair/RepairDone.vue"),
      },
      {
        path: ":id/view",
        component: () => import("../pages/Repair/RepairView.vue"),
      },
      {
        path: ":id",
        component: () => import("../pages/Repair/RepairDetail.vue"),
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
      },
      {
        path: ":id/edit",
        component: () => import("../pages/Vehicle/VehicleEdit.vue"),
      },
    ],
  },

  {
    path: "/change-password",
    component: () => import("../pages/ChangePassword.vue"),
    meta: { requiresAuth: true },
  },

  {
    path: "/teams",
    meta: { requiresAuth: true },
    children: [
      { path: "", component: () => import("../pages/Team/Team.vue") },
      {
        path: "create",
        component: () => import("../pages/Team/TeamCreate.vue"),
      },
      {
        path: ":id/edit",
        component: () => import("../pages/Team/TeamEdit.vue"),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

/* =========================
   AUTH GUARD (FIXED)
========================= */
router.beforeEach((to) => {
  NProgress.start();

  const user = localStorage.getItem("user");

  // chưa login mà vào trang cần auth
  if (to.meta.requiresAuth && !user) {
    NProgress.done();
    return "/login";
  }

  // đã login mà vào login
  if (to.path === "/login" && user) {
    NProgress.done();
    return "/dashboard";
  }

  return true;
});

router.afterEach(() => {
  NProgress.done();
});

export default router;
