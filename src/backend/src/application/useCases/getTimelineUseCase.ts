import { TimelineSpaceDto } from "@/application/dto/TimelineDto";
import {
  IParkingSpaceRepository,
  IReservationRepository,
} from "@/domain/repositories/ParkingRepository";

/**
 * タイムライン表示を担当するユースケース
 * 指定された日付に対して、全ての駐車スペースとそのスペースの予約情報を取得し、
 * 予約情報には、現在のユーザーの予約かどうかのフラグも含める
 */
export class GetTimelineUseCase {
  constructor(
    private readonly parkingSpaceRepository: IParkingSpaceRepository,
    private readonly reservationRepository: IReservationRepository,
  ) {}

  /**
   * 指定された日付から、その日の0時から24時までの期間を表すDateオブジェクトを生成する
   * @param date YYYY-MM-DD形式の日付文字列
   * @return その日の開始日時と終了日時を含むオブジェクト
   * @throws dateクエリパラメータがない、形式が不正、または無効な日付の場合にエラーをスローする
   */
  private buildDayRange(date: string): { startAt: Date; endAt: Date } {
    if (!date) {
      throw new Error("date query parameter is required");
    }

    // TODO: ここでやるのが妥当？
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      throw new Error("date query parameter must be in YYYY-MM-DD format");
    }

    const startAt = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(startAt.getTime())) {
      throw new Error("Invalid date");
    }

    const endAt = new Date(startAt);
    endAt.setUTCDate(endAt.getUTCDate() + 1);

    return { startAt, endAt };
  }

  /**
   * タイムラインデータを取得する
   * @param date YYYY-MM-DD形式の日付文字列
   * @param currentUserId 現在のユーザーID（オプション）
   * @return タイムラインスペースのリスト
   */
  async execute(
    date: string,
    currentUserId?: number,
  ): Promise<TimelineSpaceDto[]> {
    const { startAt, endAt } = this.buildDayRange(date);

    const [parkingSpaces, reservations] = await Promise.all([
      this.parkingSpaceRepository.findAllSpaces(),
      this.reservationRepository.findReservationsOverlappingPeriod(
        startAt,
        endAt,
      ),
    ]);

    // TODO: この辺のロジックも見直す
    const reservationsBySpace = new Map<number, typeof reservations>();
    for (const reservation of reservations) {
      const list = reservationsBySpace.get(reservation.parkingSpaceId) ?? [];
      list.push(reservation);
      reservationsBySpace.set(reservation.parkingSpaceId, list);
    }

    return parkingSpaces.map((space) => ({
      parkingSpaceId: space.id,
      parkingSpaceNumber: space.spaceNumber,
      reservations:
        reservationsBySpace.get(space.id)?.map((reservation) => ({
          startTime: reservation.startAt.toISOString(),
          endTime: reservation.endAt.toISOString(),
          isMine:
            currentUserId !== undefined && reservation.userId === currentUserId,
        })) ?? [],
    }));
  }
}
