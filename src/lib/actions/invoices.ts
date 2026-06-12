"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { addMonths } from "date-fns";
import { t } from "@/lib/i18n";
import { Prisma } from "@prisma/client";
import { calculateInvoiceTotals, getSubscriptionMonths } from "@/lib/invoice-logic";

export async function createInvoice(data: {
  customerId: string;
  items: { serviceId: string; quantity: number; unitPrice: number; serviceName: string }[];
  discountAmount: number;
  discountReason?: string;
  amountPaid: number;
  notes?: string;
}) {
  const customer = await prisma.customer.findUnique({
    where: { id: data.customerId },
    select: { id: true },
  });

  if (!customer) {
    throw new Error("Customer not found");
  }

  const serviceIds = data.items.map((item) => item.serviceId);
  const services = await prisma.service.findMany({
    where: {
      id: { in: serviceIds },
      active: true,
    },
    select: {
      id: true,
      name: true,
      currentPrice: true,
    },
  });
  const servicesById = new Map(services.map((service) => [service.id, service]));

  const items = data.items.map((item) => {
    const service = servicesById.get(item.serviceId);

    if (!service) {
      throw new Error("Service not found or archived");
    }

    return {
      serviceId: service.id,
      serviceName: service.name,
      unitPrice: Number(service.currentPrice),
      quantity: item.quantity,
    };
  });
  const { subtotal, total, remainingBalance } = calculateInvoiceTotals(
    items,
    data.discountAmount,
    data.amountPaid,
  );

  const invoice = await prisma.$transaction(async (tx) => {
    // 1. Create the invoice
    const inv = await tx.invoice.create({
      data: {
        customerId: data.customerId,
        subtotal,
        discountAmount: data.discountAmount,
        discountReason: data.discountReason,
        total,
        amountPaid: data.amountPaid,
        remainingBalance,
        notes: data.notes,
        items: {
          create: items.map(item => ({
            serviceId: item.serviceId,
            serviceNameSnapshot: item.serviceName,
            unitPriceSnapshot: item.unitPrice,
            quantity: item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    // 2. Record initial payment if amountPaid > 0
    if (data.amountPaid > 0) {
      await tx.payment.create({
        data: {
          invoiceId: inv.id,
          amount: data.amountPaid,
          notes: "دفعة أولية",
        },
      });
    }

    // 3. Update Subscriptions based on items
    // Diet plans typically start from now and last for N months
    for (const item of items) {
      const months = getSubscriptionMonths(item.serviceName);

      if (months > 0) {
        const startDate = new Date();
        const endDate = addMonths(startDate, months * item.quantity);
        
        await tx.subscription.create({
          data: {
            customerId: data.customerId,
            serviceId: item.serviceId,
            startDate,
            endDate,
            active: true,
          }
        });
      }
    }

    return inv;
  });

  revalidatePath("/invoices");
  revalidatePath("/");
  revalidatePath(`/customers/${data.customerId}`);
  return { id: invoice.id };
}

export async function recordPayment(invoiceId: string, amount: number, notes?: string) {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error(t("errors.amountGreaterThanZero"));
  }

  const invoice = await prisma.$transaction(async (tx) => {
    const currentInvoice = await tx.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!currentInvoice) throw new Error(t("errors.invoiceNotFound"));

    const update = await tx.invoice.updateMany({
      where: {
        id: invoiceId,
        remainingBalance: {
          gte: amount,
        },
      },
      data: {
        amountPaid: {
          increment: amount,
        },
        remainingBalance: {
          decrement: amount,
        },
      },
    });

    if (update.count !== 1) {
      throw new Error("Payment exceeds remaining balance");
    }

    await tx.payment.create({
      data: {
        invoiceId,
        amount,
        notes,
      },
    });

    return currentInvoice;
  }, {
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  });

  revalidatePath(`/invoices/${invoiceId}`);
  revalidatePath("/invoices");
  revalidatePath("/");
  revalidatePath(`/customers/${invoice.customerId}`);
}
