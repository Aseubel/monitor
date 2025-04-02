import { defineStore } from "pinia";
import { ref, onUnmounted } from "vue";
import request from "@/utils/request";

interface UserInfo {
  id: number;
  userId: string;
  username: string;
  admin: number;
  areaId: number;
  isEnabled: boolean;
  areaName: string;
}

interface LoginResponse {
  code: number;
  info: string;
  data: string;
}

interface UserResponse {
  code: number;
  info: string;
  data: UserInfo;
}

export const useUserStore = defineStore("user", () => {
  const savedUserInfo = localStorage.getItem("userInfo");
  const userInfo = ref<UserInfo | null>(
    savedUserInfo ? JSON.parse(savedUserInfo) : null
  );
  const token = ref<string | null>(null);
  let refreshTokenTimer: ReturnType<typeof setInterval> | null = null;

  async function changeArea(areaId: number) {
    if (userInfo.value) {
      userInfo.value.areaId = areaId;
      localStorage.setItem("userInfo", JSON.stringify(userInfo.value));
    }
  }

  // 启动定时刷新token
  function startTokenRefresh() {
    if (refreshTokenTimer) return;
    refreshTokenTimer = setInterval(async () => {
      await refreshToken();
    }, 50 * 60 * 1000); // 50分钟
  }

  // 停止定时刷新
  function stopTokenRefresh() {
    if (refreshTokenTimer) {
      clearInterval(refreshTokenTimer);
      refreshTokenTimer = null;
    }
  }

  // 刷新token
  async function refreshToken() {
    try {
      const res = await request.get("/user/token/refresh");
      console.log(res);
      token.value = res.data;
      localStorage.setItem("token", res.data);
    } catch (error) {
      logout();
    }
  }

  async function login(username: string, password: string) {
    try {
      const params = {
        username: username,
        password: password,
      };
      const res = await request.post("/user/login", params);
      token.value = res.data;
      localStorage.setItem("token", res.data);
      await getUserInfo();
      startTokenRefresh(); // 登录成功后启动定时刷新
      return true;
    } catch (error) {
      return false;
    }
  }

  async function getUserInfo() {
    try {
      const res = await request.get("/user/info");
      userInfo.value = res.data;
      localStorage.setItem("userInfo", JSON.stringify(res.data));
    } catch (error) {
      // 错误已在请求拦截器中处理
    }
  }

  function logout() {
    stopTokenRefresh(); // 登出时停止定时刷新
    userInfo.value = null;
    token.value = null;
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");
  }

  // 组件卸载时清理定时器
  onUnmounted(() => {
    stopTokenRefresh();
  });

  return {
    userInfo,
    token,
    login,
    getUserInfo,
    logout,
    refreshToken,
    changeArea,
  };
});
