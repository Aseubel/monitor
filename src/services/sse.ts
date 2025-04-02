import request from "@/utils/request";
import { useUserStore } from "@/stores/user";

let eventSource: EventSource | null = null;

/**
 * 订阅SSE事件
 * @param userId 用户ID
 * @param onMessage 消息处理回调函数
 * @param onError 错误处理回调函数
 */
export function subscribeToSSE(
  onMessage: (event: MessageEvent) => void,
  onError?: (error: Event) => void
) {
  const userStore = useUserStore();
  const userId = userStore.userInfo?.userId;

  if (!userId) {
    console.error("用户未登录，无法订阅SSE");
    return false;
  }

  // 如果已经存在连接，先关闭
  if (eventSource) {
    unsubscribeFromSSE();
  }

  // 创建SSE连接
  const token = localStorage.getItem("token");
  const url = `/api/sse/subscribe?userId=${userId}`;

  try {
    eventSource = new EventSource(url);

    // 设置事件监听器
    eventSource.onmessage = onMessage;

    eventSource.onerror = (error) => {
      console.error("SSE连接错误:", error);
      if (onError) {
        onError(error);
      }
      // 尝试重新连接
      unsubscribeFromSSE();
      setTimeout(() => {
        subscribeToSSE(onMessage, onError);
      }, 5000); // 5秒后重试
    };

    return true;
  } catch (error) {
    console.error("创建SSE连接失败:", error);
    return false;
  }
}

/**
 * 取消SSE订阅
 */
export function unsubscribeFromSSE() {
  if (eventSource) {
    eventSource.close();
    eventSource = null;

    // 通知服务器取消订阅
    const userStore = useUserStore();
    const userId = userStore.userInfo?.userId;

    if (userId) {
      request
        .delete(`/sse/unsubscribe`, {
          params: { userId },
        })
        .catch((error: unknown) => {
          console.error("取消SSE订阅失败:", error);
        });
    }

    return true;
  }
  return false;
}
