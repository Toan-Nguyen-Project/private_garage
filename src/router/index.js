import { createRouter, createWebHashHistory } from "vue-router";

import Login from "../pages/Login.vue";
import Dashboard from "../pages/Dashboard.vue";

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
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const userId = localStorage.getItem("userId");

  // Route cần đăng nhập
  if (to.meta.requiresAuth) {
    if (!userId) {
      return { path: "/login" };
    }

    const user = await window.api.getUserById(userId);

    if (!user) {
      localStorage.removeItem("userId");
      return { path: "/login" };
    }
  }

  // Nếu đã login mà vào login page
  if (to.path === "/login" && userId) {
    return { path: "/dashboard" };
  }

  return true;
});

export default router;
