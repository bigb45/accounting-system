import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function assertSafeDatabase() {
  const databaseUrl = process.env.DATABASE_URL ?? "";
  const allowed = process.env.ALLOW_LOAD_SEED === "true";
  const safeUrl = databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1") || databaseUrl.includes("test");

  if (!allowed && !safeUrl) {
    throw new Error("Refusing to seed load data outside localhost/test. Set ALLOW_LOAD_SEED=true to override.");
  }
}

function chunk<T>(items: T[], size: number) {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks;
}

async function createManyInBatches<T>(
  items: T[],
  createMany: (batch: T[]) => Promise<unknown>,
) {
  for (const batch of chunk(items, 500)) {
    await createMany(batch);
  }
}

async function main() {
  assertSafeDatabase();

  const customerCount = Number(process.env.LOAD_CUSTOMERS ?? 5_000);
  const invoiceCount = Number(process.env.LOAD_INVOICES ?? 10_000);

  await prisma.payment.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.service.deleteMany();

  const services = await prisma.service.createManyAndReturn({
    data: [
      { name: "خطة غذائية شهرية", currentPrice: 150 },
      { name: "خطة غذائية لشهرين", currentPrice: 280 },
      { name: "خطة غذائية لثلاثة أشهر", currentPrice: 400 },
      { name: "قياس InBody", currentPrice: 50 },
    ],
  });

  const customers = Array.from({ length: customerCount }, (_, index) => ({
    firstName: `عميل${index}`,
    lastName: `اختبار${index % 100}`,
    phoneNumber: `059${String(index).padStart(7, "0")}`,
  }));

  await createManyInBatches(customers, (batch) => prisma.customer.createMany({ data: batch }));

  const savedCustomers = await prisma.customer.findMany({
    select: { id: true },
    orderBy: { createdAt: "asc" },
  });
  const invoices = Array.from({ length: invoiceCount }, (_, index) => {
    const total = 50 + (index % 8) * 25;
    const paid = index % 3 === 0 ? total : Math.floor(total / 2);

    return {
      customerId: savedCustomers[index % savedCustomers.length].id,
      subtotal: total,
      discountAmount: 0,
      total,
      amountPaid: paid,
      remainingBalance: total - paid,
    };
  });

  await createManyInBatches(invoices, (batch) => prisma.invoice.createMany({ data: batch }));

  const savedInvoices = await prisma.invoice.findMany({
    select: { id: true, total: true, amountPaid: true },
    orderBy: { createdAt: "asc" },
  });
  const invoiceItems = savedInvoices.map((invoice, index) => {
    const service = services[index % services.length];

    return {
      invoiceId: invoice.id,
      serviceId: service.id,
      serviceNameSnapshot: service.name,
      unitPriceSnapshot: service.currentPrice,
      quantity: 1,
    };
  });
  const payments = savedInvoices
    .filter((invoice) => Number(invoice.amountPaid) > 0)
    .map((invoice) => ({
      invoiceId: invoice.id,
      amount: invoice.amountPaid,
      notes: "load seed payment",
    }));

  await createManyInBatches(invoiceItems, (batch) => prisma.invoiceItem.createMany({ data: batch }));
  await createManyInBatches(payments, (batch) => prisma.payment.createMany({ data: batch }));

  const raceInvoice = await prisma.invoice.create({
    data: {
      customerId: savedCustomers[0].id,
      subtotal: 100,
      total: 100,
      amountPaid: 0,
      remainingBalance: 100,
    },
  });

  console.log(`Seeded ${customerCount} customers and ${invoiceCount} invoices.`);
  console.log(`Race invoice ID: ${raceInvoice.id}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
