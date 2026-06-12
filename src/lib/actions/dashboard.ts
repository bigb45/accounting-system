import prisma from "@/lib/prisma";
import { 
  startOfDay, 
  endOfDay, 
  startOfMonth, 
  endOfMonth 
} from "date-fns";

export async function getDashboardStats() {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  // Revenue Today (Sum of payments made today)
  const paymentsToday = await prisma.payment.aggregate({
    where: {
      paymentDate: {
        gte: todayStart,
        lte: todayEnd,
      },
    },
    _sum: {
      amount: true,
    },
  });

  // Revenue This Month (Sum of payments made this month)
  const paymentsMonth = await prisma.payment.aggregate({
    where: {
      paymentDate: {
        gte: monthStart,
        lte: monthEnd,
      },
    },
    _sum: {
      amount: true,
    },
  });

  // Active Subscriptions Count
  const activeSubsCount = await prisma.subscription.count({
    where: {
      active: true,
      endDate: {
        gte: now,
      },
    },
  });

  // Outstanding Balances (Total remaining balance across all invoices)
  const outstandingInvoices = await prisma.invoice.aggregate({
    where: {
      remainingBalance: {
        gt: 0,
      },
    },
    _sum: {
      remainingBalance: true,
    },
  });

  // Customer Count
  const customerCount = await prisma.customer.count();

  // Revenue By Service (Based on InvoiceItems)
  // Since we don't track payments per item, we'll use the total potential revenue (Snapshot Price * Qty)
  // as the "Revenue by Service" metric, or we could join payments. 
  // Let's use the invoiced amount per service for the current month.
  const serviceStats = await prisma.invoiceItem.groupBy({
    by: ['serviceNameSnapshot'],
    where: {
      invoice: {
        invoiceDate: {
          gte: monthStart,
          lte: monthEnd,
        }
      }
    },
    _sum: {
      quantity: true,
      unitPriceSnapshot: true // This is just the unit price, we need sum(qty * price)
    }
  });

  // Manual calculation for total per service since Prisma groupBy _sum doesn't do cross-column math easily
  const itemsInMonth = await prisma.invoiceItem.findMany({
    where: {
      invoice: {
        invoiceDate: {
          gte: monthStart,
          lte: monthEnd,
        }
      }
    },
    select: {
      serviceNameSnapshot: true,
      quantity: true,
      unitPriceSnapshot: true
    }
  });

  const revenueByService: Record<string, number> = {};
  itemsInMonth.forEach(item => {
    const amount = Number(item.unitPriceSnapshot) * item.quantity;
    revenueByService[item.serviceNameSnapshot] = (revenueByService[item.serviceNameSnapshot] || 0) + amount;
  });

  return {
    revenueToday: Number(paymentsToday._sum.amount || 0),
    revenueMonth: Number(paymentsMonth._sum.amount || 0),
    activeSubscriptions: activeSubsCount,
    outstandingBalance: Number(outstandingInvoices._sum.remainingBalance || 0),
    customerCount,
    revenueByService: Object.entries(revenueByService).map(([name, value]) => ({ name, value }))
  };
}
