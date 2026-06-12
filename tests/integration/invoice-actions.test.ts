import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { addMonths } from "date-fns";
import { createInvoice, recordPayment } from "@/lib/actions/invoices";
import { isSafeTestDatabase, prisma, resetTestDatabase } from "./db";

const describeIntegration = isSafeTestDatabase() ? describe : describe.skip;

describeIntegration("invoice actions", () => {
  beforeEach(async () => {
    await resetTestDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates invoice items, initial payment, and a subscription in one transaction", async () => {
    const customer = await prisma.customer.create({
      data: {
        firstName: "ليان",
        lastName: "اختبار",
        phoneNumber: "0500000000",
      },
    });
    const service = await prisma.service.create({
      data: {
        name: "خطة غذائية شهرية",
        currentPrice: 150,
      },
    });

    const invoice = await createInvoice({
      customerId: customer.id,
      items: [
        {
          serviceId: service.id,
          serviceName: "tampered name",
          unitPrice: 1,
          quantity: 2,
        },
      ],
      discountAmount: 25,
      amountPaid: 100,
      notes: "integration test",
    });

    const savedInvoice = await prisma.invoice.findUniqueOrThrow({
      where: { id: invoice.id },
      include: { items: true, payments: true, customer: true },
    });
    const subscription = await prisma.subscription.findFirstOrThrow({
      where: { customerId: customer.id, serviceId: service.id },
    });

    expect(Number(savedInvoice.subtotal)).toBe(300);
    expect(Number(savedInvoice.total)).toBe(275);
    expect(Number(savedInvoice.amountPaid)).toBe(100);
    expect(Number(savedInvoice.remainingBalance)).toBe(175);
    expect(savedInvoice.items[0].serviceNameSnapshot).toBe("خطة غذائية شهرية");
    expect(Number(savedInvoice.items[0].unitPriceSnapshot)).toBe(150);
    expect(savedInvoice.payments).toHaveLength(1);
    expect(subscription.endDate.getTime()).toBeGreaterThan(addMonths(subscription.startDate, 1).getTime());
  });

  it("rejects concurrent overpayment attempts", async () => {
    const customer = await prisma.customer.create({
      data: {
        firstName: "سارة",
        lastName: "اختبار",
        phoneNumber: "0501111111",
      },
    });
    const invoice = await prisma.invoice.create({
      data: {
        customerId: customer.id,
        subtotal: 100,
        total: 100,
        amountPaid: 0,
        remainingBalance: 100,
      },
    });

    const attempts = await Promise.allSettled([
      recordPayment(invoice.id, 75, "first"),
      recordPayment(invoice.id, 75, "second"),
    ]);
    const savedInvoice = await prisma.invoice.findUniqueOrThrow({
      where: { id: invoice.id },
      include: { payments: true },
    });

    expect(attempts.filter((attempt) => attempt.status === "fulfilled")).toHaveLength(1);
    expect(attempts.filter((attempt) => attempt.status === "rejected")).toHaveLength(1);
    expect(Number(savedInvoice.amountPaid)).toBe(75);
    expect(Number(savedInvoice.remainingBalance)).toBe(25);
    expect(savedInvoice.payments).toHaveLength(1);
  });
});
