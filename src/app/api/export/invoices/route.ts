import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { tm } from "@/lib/i18n";
import { formatInvoiceNumber } from "@/lib/format";
import { buildCsv, parseMonthFilter } from "@/lib/export-utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const monthFilter = parseMonthFilter(searchParams.get("month"));

  const invoices = await prisma.invoice.findMany({
    where: monthFilter
      ? {
          invoiceDate: {
            gte: monthFilter.start,
            lte: monthFilter.end,
          },
        }
      : undefined,
    include: {
      customer: true,
    },
    orderBy: { invoiceDate: "desc" },
  });

  const headers = tm("csv.invoices");
  
  const rows = invoices.map((inv) => [
    formatInvoiceNumber(inv.id),
    `${inv.customer.firstName} ${inv.customer.lastName}`,
    inv.invoiceDate.toISOString(),
    inv.subtotal.toString(),
    inv.discountAmount.toString(),
    inv.total.toString(),
    inv.amountPaid.toString(),
    inv.remainingBalance.toString(),
  ]);

  const csvContent = buildCsv(headers, rows);

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${monthFilter ? `invoices-${monthFilter.label}` : "invoices"}.csv"`,
    },
  });
}
