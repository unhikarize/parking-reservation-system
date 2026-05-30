import { GetTimelineUseCase } from "@/application/useCases/getTimelineUseCase";
import { AuthRequest } from "@/presentation/middlewares/authMiddleware";
import { HTTP_STATUS } from "@/shared/constants/httpStatus";
import { Response } from "express";

/**
 * 駐車スペースのタイムラインを取得するコントローラ
 * 指定された日付に対して、全ての駐車スペースとそのスペースの予約情報を取得する
 * 予約情報には、現在のユーザーの予約かどうかのフラグも含める
 */
export class ParkingController {
  constructor(private readonly getTimelineUseCase: GetTimelineUseCase) {}

  /**
   * タイムラインデータを取得するエンドポイント
   * クエリパラメータのdateで指定された日付のタイムラインを返す
   * ユーザーが認証されている場合は、そのユーザーの予約かどうかのフラグも含める
   * @param req HTTPリクエスト
   * @param res HTTPレスポンス
   * @returns void
   */
  async getTimeline(req: AuthRequest, res: Response): Promise<void> {
    try {
      const date = String(req.query.date ?? "");
      const userId = req.user?.userId;

      const result = await this.getTimelineUseCase.execute(date, userId);

      res.status(HTTP_STATUS.OK).json(result);
    } catch (error) {
      // TODO: エラーハンドリングはここでする必要ないのか？
      throw error;
    }
  }
}
