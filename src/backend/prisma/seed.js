const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  await prisma.reservation.deleteMany();
  await prisma.parkingSpace.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash1 = await bcrypt.hash("password1", 10);
  const passwordHash2 = await bcrypt.hash("password2", 10);

  const user1 = await prisma.user.create({
    data: {
      buildingNumber: 1,
      roomNumber: 101,
      name: "Taro Yamada",
      passwordHash: passwordHash1,
      isFirstLogin: false,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      buildingNumber: 2,
      roomNumber: 202,
      name: "Hanako Suzuki",
      passwordHash: passwordHash2,
      isFirstLogin: false,
    },
  });

  const spaces = await prisma.parkingSpace.createMany({
    data: [
      { spaceNumber: "A1", available: true },
      { spaceNumber: "A2", available: true },
      { spaceNumber: "A3", available: true },
      { spaceNumber: "B1", available: true },
      { spaceNumber: "B2", available: true },
    ],
  });

  const a1 = await prisma.parkingSpace.findUnique({
    where: { spaceNumber: "A1" },
  });
  const a2 = await prisma.parkingSpace.findUnique({
    where: { spaceNumber: "A2" },
  });

  await prisma.reservation.createMany({
    data: [
      {
        parkingSpaceId: a1.id,
        userId: user1.id,
        carNumber: "1234",
        startAt: new Date("2026-06-10T09:00:00.000Z"),
        endAt: new Date("2026-06-10T12:00:00.000Z"),
        deletedAt: null,
      },
      {
        parkingSpaceId: a2.id,
        userId: user2.id,
        carNumber: "5678",
        startAt: new Date("2026-06-10T14:00:00.000Z"),
        endAt: new Date("2026-06-10T15:30:00.000Z"),
        deletedAt: null,
      },
    ],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
