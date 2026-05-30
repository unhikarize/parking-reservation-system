import { ParkingSpace } from "@/domain/entities/ParkingSpace";
import { Reservation } from "@/domain/entities/Reservation";

/**
 * 駐車スペースリポジトリインターフェース
 * 駐車スペースに関連するデータアクセスを抽象化するためのインターフェース
 */
export interface IParkingSpaceRepository {
  /**
   * 全ての駐車スペースを取得する
   * @returns 駐車スペースのリスト
   */
  findAllSpaces(): Promise<ParkingSpace[]>;
}

/**
 * 予約リポジトリインターフェース
 * 予約に関連するデータアクセスを抽象化するためのインターフェース
 */
export interface IReservationRepository {
  /**
   * 指定された期間と重複する予約を全て取得する
   * @param startAt 期間の開始日時
   * @param endAt 期間の終了日時
   * @returns 期間と重複する予約のリスト
   */
  findReservationsOverlappingPeriod(
    startAt: Date,
    endAt: Date,
  ): Promise<Reservation[]>;
}
