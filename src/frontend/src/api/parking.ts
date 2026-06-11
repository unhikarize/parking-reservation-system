import { apiClient } from "@/api/client";
import { DEFAULT_ERROR_MESSAGE } from "@/constants/messages";
import { ApiError } from "@/utils/ApiError";
import axios from "axios";

/**
 * タイムライン予約情報
 */
export interface TimelineReservation {
  startTime: string;
  endTime: string;
  isMine: boolean;
}

/**
 * タイムラインスペース情報
 */
export interface TimelineSpace {
  parkingSpaceId: number;
  parkingSpaceNumber: string;
  reservations: TimelineReservation[];
}

/**
 * タイムラインを取得する
 * @param date 日付 (YYYY-MM-DD形式)
 * @returns タイムラインスペース一覧
 * @throws Error エラーメッセージ
 */
export const getTimelineApi = async (
  date: string,
): Promise<TimelineSpace[]> => {
  try {
    const response = await apiClient.get<TimelineSpace[]>(
      `/api/parking-spaces/timeline?date=${encodeURIComponent(date)}`,
    );
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.data) {
      const responseData = error.response.data as {
        code?: string;
        message?: string;
      };
      if (responseData.code) {
        throw new ApiError(responseData.code, responseData.message);
      }
      if (responseData.message) {
        throw new Error(responseData.message);
      }
    }
    throw new Error(DEFAULT_ERROR_MESSAGE);
  }
};
