import { prisma } from "@/infrastructure/prisma/client";
import {
  IParkingSpaceRepository,
  IReservationRepository,
} from "@/domain/repositories/ParkingRepository";
import { ParkingSpace } from "@/domain/entities/ParkingSpace";
import { Reservation } from "@/domain/entities/Reservation";

/**
 * 駐車スペースリポジトリ（Prisma実装）
 */
export const parkingSpaceRepository: IParkingSpaceRepository = {
  /**
   * 全ての駐車スペースを取得する
   * @returns 駐車スペースのリスト
   */
  findAllSpaces: async (): Promise<ParkingSpace[]> => {
    const spaces = await prisma.parkingSpace.findMany({
      orderBy: {
        id: "asc",
      },
    });

    return spaces.map((space) => ({
      id: Number(space.id),
      spaceNumber: space.spaceNumber,
      available: space.available,
      createdAt: space.createdAt,
    }));
  },
};

/**
 * 予約リポジトリ（Prisma実装）
 */
export const reservationRepository: IReservationRepository = {
  /**
   * 指定された期間と重複する予約を全て取得する
   * @param startAt 期間の開始日時
   * @param endAt 期間の終了日時
   * @returns 期間と重複する予約のリスト
   */
  findReservationsOverlappingPeriod: async (
    startAt: Date,
    endAt: Date,
  ): Promise<Reservation[]> => {
    const reservations = await prisma.reservation.findMany({
      // TODO: ロジックが正しいか見直す
      where: {
        deletedAt: null,
        AND: [
          {
            startAt: {
              lt: endAt,
            },
          },
          {
            endAt: {
              gt: startAt,
            },
          },
        ],
      },
      include: {
        parkingSpace: true,
      },
      orderBy: {
        startAt: "asc",
      },
    });

    return reservations.map((reservation) => ({
      id: Number(reservation.id),
      parkingSpaceId: Number(reservation.parkingSpaceId),
      userId: Number(reservation.userId),
      carNumber: reservation.carNumber,
      startAt: reservation.startAt,
      endAt: reservation.endAt,
      createdAt: reservation.createdAt,
      parkingSpaceNumber: reservation.parkingSpace.spaceNumber,
    }));
  },
};
