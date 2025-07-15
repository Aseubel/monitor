import request from "@/utils/request";

// 传感器数据接口定义
export interface SensorData {
  id: null;
  sensorParamId: null;
  sensorId: null;
  value: number;
  updatedAt: string;
  sensorName: string;
  paramName: string;
  paramSign: string;
}

// API响应接口
export interface SensorDataResponse {
  code: number;
  info: string;
  data: Record<string, SensorData[]>;
}

/**
 * 获取实时传感器数据
 * @param areaId 区域ID
 * @returns Promise<Record<string, SensorData[]>>
 */
export const fetchSensorData = async (
  areaId: number
): Promise<Record<string, SensorData[]>> => {
  try {
    const params = { areaId };
    const result = await request.get<Record<string, SensorData[]>>(
      "/sensor/realtime",
      { params }
    );
    return result.data || {};
  } catch (error) {
    console.error("获取传感器数据失败:", error);
    throw error;
  }
};

/**
 * 判断是否为环境传感器
 * @param sensorName 传感器名称
 * @returns boolean
 */
export const isEnvironmentSensor = (sensorName: string): boolean => {
  return sensorName.includes("合一") || sensorName.includes("合1");
};

/**
 * 获取最后更新时间
 * @param data 传感器数据数组
 * @returns string
 */
export const getLastUpdateTime = (data: SensorData[]): string => {
  if (!data || !data.length) return "";
  return data[0].updatedAt;
};

/**
 * 获取参数颜色
 * @param paramName 参数名称
 * @returns string
 */
export const getParamColor = (paramName: string): string => {
  const colorMap: Record<string, string> = {
    温度: "#ff6b6b",
    湿度: "#4ecdc4",
    二氧化碳: "#45b7d1",
  };
  return colorMap[paramName] || "#409EFF";
};

// 区域ID常量
export const AREA_IDS = {
  PUNING: 32, // 普宁
  XINFENG: 31, // 新丰
  HENGLI: 30, // 横沥
} as const;
