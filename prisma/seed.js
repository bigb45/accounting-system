"use strict";

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const services = [
    { name: "خطة غذائية شهرية", currentPrice: 150.0 },
    { name: "خطة غذائية لشهرين", currentPrice: 280.0 },
    { name: "خطة غذائية لثلاثة أشهر", currentPrice: 400.0 },
    { name: "قياس InBody", currentPrice: 50.0 },
  ];

  for (const service of services) {
    await prisma.service.create({
      data: service,
    });
  }

  console.log("تم إنشاء بيانات البذور بنجاح.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
