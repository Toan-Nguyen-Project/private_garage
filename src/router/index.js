import { createRouter, createWebHashHistory } from "vue-router";
import NProgress from "nprogress";
import "nprogress/nprogress.css";

import Login from "../pages/Login.vue";
import Dashboard from "../pages/Dashboard.vue";
// import User from "../pages/User/User.vue";

NProgress.configure({ showSpinner: false });

const routes = [
  {
    path: "/",
    redirect: "/login",
  },
  {
    path: "/login",
    component: Login,
  },
  {
    path: "/dashboard",
    component: Dashboard,
    meta: { requiresAuth: true },
  },
  {
    path: "/units",
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        component: () => import("../pages/Unit/Unit.vue"),
      },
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
      {
        path: "",
        component: () => import("../pages/Material/Material.vue"),
      },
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
      {
        path: "",
        component: () => import("../pages/Repair/Repair.vue"),
      },
      {
        path: "create",
        component: () => import("../pages/Repair/RepairCreate.vue"),
      },
      {
        path: ":id/detail",
        component: () => import("../pages/Repair/RepairDetail.vue"),
      },
    ],
  },
  {
    path: "/vehicles",
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        component: () => import("../pages/Vehicle/Vehicle.vue"),
      },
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
    path: "/users",
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        component: () => import("../pages/User/User.vue"),
      },
      {
        path: "create",
        component: () => import("../pages/User/UserCreate.vue"),
      },
      // {
      //   path: ":id/edit",
      //   component: () => import("../pages/User/VehicleEdit.vue"),
      // },
    ],
  },
  {
    path: "/teams",
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        component: () => import("../pages/Team/Team.vue"),
      },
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

// ⚡ BẮT ĐẦU LOADING
router.beforeEach(async (to) => {
  NProgress.start();

  const userId = localStorage.getItem("userId");

  if (to.meta.requiresAuth) {
    if (!userId) {
      NProgress.done();
      return { path: "/login" };
    }

    const user = await window.api.getUserById(userId);

    if (!user) {
      localStorage.removeItem("userId");
      NProgress.done();
      return { path: "/login" };
    }
  }

  if (to.path === "/login" && userId) {
    NProgress.done();
    return { path: "/dashboard" };
  }

  return true;
});

// ✅ KẾT THÚC LOADING
router.afterEach(() => {
  NProgress.done();
});

export default router;
