/**
 * 駐車スペースエンティティ
 */
export type ParkingSpace = {
  id: number;
  spaceNumber: string;
  available: boolean;
  createdAt: Date;
};
