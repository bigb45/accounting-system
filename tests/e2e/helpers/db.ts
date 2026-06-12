import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export function isSafeTestDatabase() {
  const databaseUrl = process.env.DATABASE_URL ?? "";

  return (
    process.env.NODE_ENV === "test" &&
    (databaseUrl.includes("test") || process.env.ALLOW_TEST_DB_RESET === "true")
  );
}

export async function resetTestDatabase() {
  if (!isSafeTestDatabase()) {
    throw new Error("Refusing to reset a non-test database.");
  }

  await prisma.payment.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.service.deleteMany();
}

export async function seedCustomer(overrides: Partial<{
  firstName: string;
  lastName: string;
  phoneNumber: string;
}> = {}) {
  return prisma.customer.create({
    data: {
      firstName: overrides.firstName ?? "ليان",
      lastName: overrides.lastName ?? "اختبار",
      phoneNumber: overrides.phoneNumber ?? "0500000000",
    },
  });
}

export async function seedService(overrides: Partial<{
  name: string;
  currentPrice: number;
  active: boolean;
}> = {}) {
  return prisma.service.create({
    data: {
      name: overrides.name ?? "خطة غذائية شهرية",
      currentPrice: overrides.currentPrice ?? 150,
      active: overrides.active ?? true,
    },
  });
}
