-- CreateTable
CREATE TABLE "ParkingSpace" (
    "id" BIGSERIAL NOT NULL,
    "spaceNumber" VARCHAR(10) NOT NULL,
    "available" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ParkingSpace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reservation" (
    "id" BIGSERIAL NOT NULL,
    "parkingSpaceId" BIGINT NOT NULL,
    "userId" BIGINT NOT NULL,
    "carNumber" VARCHAR(4) NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Reservation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ParkingSpace_spaceNumber_key" ON "ParkingSpace"("spaceNumber");

-- CreateIndex
CREATE INDEX "Reservation_parkingSpaceId_idx" ON "Reservation"("parkingSpaceId");

-- CreateIndex
CREATE INDEX "Reservation_userId_idx" ON "Reservation"("userId");

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_parkingSpaceId_fkey" FOREIGN KEY ("parkingSpaceId") REFERENCES "ParkingSpace"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Insert initial parking spaces
INSERT INTO "ParkingSpace" ("spaceNumber", "available", "createdAt") VALUES
('A1', true, CURRENT_TIMESTAMP),
('A2', true, CURRENT_TIMESTAMP),
('A3', true, CURRENT_TIMESTAMP),
('B1', true, CURRENT_TIMESTAMP),
('B2', true, CURRENT_TIMESTAMP);
