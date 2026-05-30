/**
 * タイムライン表示用のDTO
 * 駐車スペースごとに、そのスペースの予約情報をまとめた構造
 */
export type TimelineReservationDto = {
  startTime: string;
  endTime: string;
  isMine: boolean;
};

/**
 * タイムラインスペースDTO
 * 駐車スペースのID、スペース番号、そしてそのスペースの予約情報のリストを含む
 */
export type TimelineSpaceDto = {
  // TODO: parkingSpaceIdとparkingSpaceNumberの違いってなんだっけ？
  parkingSpaceId: number;
  parkingSpaceNumber: string;
  reservations: TimelineReservationDto[];
};
