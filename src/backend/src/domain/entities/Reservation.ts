/**
 * 予約エンティティ
 */
export type Reservation = {
  id: number;
  parkingSpaceId: number;
  userId: number;
  startAt: Date;
  endAt: Date;
  carNumber: string;
  createdAt: Date;
  // TODO: これなんだっけ？parkingSpaceIdとの違いは何？
  parkingSpaceNumber?: string;
};
