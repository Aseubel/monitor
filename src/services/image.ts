import request from "@/utils/request"; // 假设你有一个封装好的请求工具
import type { AxiosProgressEvent } from "axios";

// 定义接口返回的基本结构
interface ApiResponse<T = any> {
  code: number;
  info: string;
  data: T;
}

// 上传图片接口返回数据结构 (根据 nong.md)
interface ImageUploadResponse {
  imageId: string;
  imageUrl: string;
}

// 未检测图片接口返回数据结构 (根据 nong.md)
interface UndetectedImageResponse {
  imageId: string;
  imageUrl: string;
  createTime: string;
}

// 执行检测接口返回数据结构 (根据 nong.md)
interface DetectResponse {
  originImageId: string;
  resultImageId: string | null;
  originUrl: string;
  resultUrl: string | null;
  hasVirus: boolean;
}

// 临时（实时）检测接口返回数据结构
interface TempDetectResponse {
  originImageId: string;
  resultImageId: string | null;
  originImage: string; // base64 编码
  resultImage: string | null; // base64 编码
  hasVirus: boolean;
  detectResults: DetectResult[]; // 检测结果数组
}

export interface DetectResult {
  classCode: number;
  className: string;
  confidence: number;
  bbox: number[];
}

/**
 * 上传图片
 * @param formData 包含 image, farm, area 的 FormData
 * @param onUploadProgress 上传进度回调
 */
export const uploadImage = (
  formData: FormData,
  onUploadProgress?: (event: AxiosProgressEvent) => void
): Promise<ApiResponse<ImageUploadResponse>> => {
  return request({
    url: "/image/upload",
    method: "post",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress, // 将进度回调传递给 axios
  });
};

/**
 * 查询未检测的图片
 * @param params 包含 farm 和 area
 */
export const fetchUndetectedImages = (params: {
  farm: string;
  area: string;
  startTime: string;
  endTime: string;
}): Promise<ApiResponse<UndetectedImageResponse[]>> => {
  return request({
    url: "/image/undetected",
    method: "get",
    params,
  });
};

/**
 * 执行检测
 * @param imageId 要检测的图片 ID
 */
export const executeDetection = (
  imageId: string
): Promise<ApiResponse<DetectResponse>> => {
  return request({
    url: "/image/execute",
    method: "post",
    // imageId 是 query 参数
    params: { imageId },
    // 注意：接口文档 POST /api/image/execute 的 imageId 是 query 参数，不是 body
  });
};

export const tempDetect = (
  formData: FormData,
  onUploadProgress?: (event: AxiosProgressEvent) => void
): Promise<ApiResponse<TempDetectResponse>> => {
  return request({
    url: "/image/detect/real-time",
    method: "post",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress, // 将进度回调传递给 axios
  });
};

// 如果需要查询所有图片的功能 (GET /api/image)
export const fetchAllImages = (params: {
  farm: string;
  area: string;
  type: number;
  startTime: string;
  endTime: string;
}): Promise<ApiResponse<ImageUploadResponse[][]>> => {
  return request({
    url: "/image",
    method: "get",
    params,
  });
};

export const CODE_PEST_NAME_MAP: Record<number, string> = {
  0: "未知",
  1: "叶瘤病(Leaf smut)",
  2: "细菌叶斑病(Bacteria Leaf Blight)",
  3: "褐斑病(Brown Spot)",
};
