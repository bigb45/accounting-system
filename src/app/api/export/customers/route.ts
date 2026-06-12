import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { tm } from "@/lib/i18n";
import { buildCsv } from "@/lib/export-utils";

export async function GET() {
  const customers = await prisma.customer.findMany({
    orderBy: { lastName: "asc" },
  });

  const headers = tm("csv.customers");
  const rows = customers.map((c) => [
    c.id,
    c.firstName,
    c.lastName,
    c.phoneNumber,
    c.createdAt.toISOString(),
  ]);

  const csvContent = buildCsv(headers, rows);

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="customers.csv"',
    },
  });
}
