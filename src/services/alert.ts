import request from "../utils/request";

// 警报通知接口
export interface AlertNotification {
  id: number;
  sensorId: number;
  sensorParamId: number;
  alertTime: string;
  status: number;
  areaId: number;
  sensorName: string;
  sensorParamName: string;
}

// 响应接口
export interface ApiResponse<T> {
  code: number;
  info: string;
  data: T;
}

/**
 * 获取警报列表
 * @param areaId 区域ID
 * @returns 警报列表
 */
export async function getAlerts(areaId?: number) {
  const params: Record<string, any> = {};
  if (areaId !== undefined) {
    params.areaId = areaId;
  }
  return request.get<AlertNotification[]>("/alert/list", {
    params,
  });
}

/**
 * 更新警报状态
 * @param alertId 警报ID
 * @param status 状态值（1-已完成）
 * @returns 操作结果
 */
export async function updateAlertStatus(alertId: number, status: number) {
  return request.put<ApiResponse<null>>(`/alert/${alertId}/status`, null, {
    params: { status },
  });
}
