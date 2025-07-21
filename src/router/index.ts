import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";
import { useUserStore } from "../stores/user";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/monitor/login",
    name: "Login",
    component: () => import("../views/Login.vue"),
    meta: { requiresAuth: false },
  },
  {
    path: "/monitor",
    name: "Layout",
    component: () => import("../views/Layout.vue"),
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        name: "Gis",
        component: () => import("../views/gis/GisPage.vue"),
        meta: { requiresAdmin: true },
      },
      {
        path: "alerts",
        name: "Alerts",
        component: () => import("../views/Alerts.vue"),
        meta: { requiresAdmin: true },
      },
      {
        path: "users",
        name: "Users",
        component: () => import("../views/Users.vue"),
        meta: { requiresAdmin: true },
      },
      {
        path: "imagedetect",
        name: "ImageDetect",
        component: () => import("../views/ImageDetect/ImageDetect.vue"),
        meta: { title: "图片检测" },
      },
      {
        path: "ctrl",
        name: "Video",
        component: () => import("../views/video/Video.vue"),
        meta: { title: "实时监控" },
      },
      {
        path: "alldata",
        name: "MonitorData",
        component: () => import("../views/Monitor.vue"),
        meta: { title: "数据概览" },
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/monitor",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  const token = localStorage.getItem("token");

  if (to.meta.requiresAuth && !token) {
    next("/monitor/login");
    return;
  }

  if (to.meta.requiresAdmin && userStore.userInfo?.admin === 0) {
    next("/monitor");
    return;
  }

  if (to.path === "/login" && token) {
    next("/monitor");
    return;
  }

  next();
});

export default router;
