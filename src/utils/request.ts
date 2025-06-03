import axios from "axios";
import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { ElMessage } from "element-plus";

// 创建axios实例
const request: AxiosInstance = axios.create({
  baseURL: "/api",
  timeout: 30 * 1000, // 请求超时时间 30s
  headers: {
    "Content-Type": "application/json;charset=utf-8",
  },
});

// 请求拦截器
request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse) => {
    const { data } = response;
    // console.log(data);
    if (data.code === 200) {
      return data;
    } else if (data.code === 401) {
      ElMessage.error(data.info || "登录过期，请重新登录");
      localStorage.removeItem("token");
      window.location.href = "/login";
      return Promise.reject(new Error(data.info || "登录过期，请重新登录"));
    } else {
      ElMessage.error(data.info || "请求失败");
      return Promise.reject(new Error(data.info || "请求失败"));
    }
  },
  (error) => {
    const data = error.response.data;
    if (error.response) {
      // 服务器返回了错误状态码
      if (error.response.status === 401) {
        ElMessage.error(data.info || "登录过期，请重新登录");
        // localStorage.removeItem("token");
        // window.location.href = "/login";
      } else {
        ElMessage.error(error.response.data?.info || "请求失败");
      }
    } else {
      ElMessage.error(error.message || "网络错误");
    }
    return Promise.reject(error);
  }
);

export default request;
