import prisma from "@/lib/prisma";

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

export { prisma };
