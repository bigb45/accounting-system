import prisma from "@/lib/prisma";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { FilterPills } from "@/components/ui/FilterPills";
import { Input } from "@/components/ui/Input";
import { PlusCircle, Search, FileText } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatDate, formatInvoiceNumber } from "@/lib/format";
import {
  buildInvoiceStatusFilter,
  getInvoiceStatus,
  isInvoiceStatusFilter,
} from "@/lib/filters";
import { t } from "@/lib/i18n";
import type { Prisma } from "@prisma/client";

function buildInvoiceSearchFilter(query: string): Prisma.InvoiceWhereInput {
  return {
    OR: [
      { customer: { firstName: { contains: query, mode: "insensitive" } } },
      { customer: { lastName: { contains: query, mode: "insensitive" } } },
      { id: { contains: query, mode: "insensitive" } },
    ],
  };
}

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q, status } = await searchParams;
  const activeStatus = isInvoiceStatusFilter(status) ? status : undefined;
  const filters = [
    q ? buildInvoiceSearchFilter(q) : undefined,
    buildInvoiceStatusFilter(activeStatus),
  ].filter(Boolean) as Prisma.InvoiceWhereInput[];
  const where = filters.length > 0 ? { AND: filters } : undefined;

  const invoices = await prisma.invoice.findMany({
    where,
    include: {
      customer: true
    },
    orderBy: { invoiceDate: "desc" }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t("invoices.title")}</h2>
          <p className="text-gray-500 text-sm">{t("invoices.subtitle")}</p>
        </div>
        <Link href="/invoices/new">
          <Button className="flex items-center gap-2">
            <PlusCircle size={18} />
            {t("invoices.newInvoice")}
          </Button>
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-sm items-center gap-2">
          <form className="relative flex-1" action="/invoices" method="GET">
            {activeStatus && <input type="hidden" name="status" value={activeStatus} />}
            <Search className="absolute inset-s-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              name="q"
              placeholder={t("invoices.searchPlaceholder")}
              defaultValue={q}
              className="ps-10"
            />
          </form>
        </div>
        <FilterPills
          basePath="/invoices"
          paramName="status"
          active={activeStatus}
          options={[
            { value: "", label: t("filters.all") },
            { value: "unpaid", label: t("status.unpaid") },
            { value: "partial", label: t("status.partial") },
            { value: "paid", label: t("status.paid") },
          ]}
          preserveParams={{ q }}
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("common.invoiceNumber")}</TableHead>
              <TableHead>{t("common.customer")}</TableHead>
              <TableHead>{t("common.date")}</TableHead>
              <TableHead>{t("common.total")}</TableHead>
              <TableHead>{t("customers.balance")}</TableHead>
              <TableHead>{t("common.status")}</TableHead>
              <TableHead className="text-end">{t("common.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => {
              const balance = Number(invoice.remainingBalance);
              const invoiceStatus = getInvoiceStatus(balance, Number(invoice.total));
              
              return (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{formatInvoiceNumber(invoice.id)}</TableCell>
                  <TableCell>{invoice.customer.firstName} {invoice.customer.lastName}</TableCell>
                  <TableCell>{formatDate(invoice.invoiceDate)}</TableCell>
                  <TableCell>{formatCurrency(invoice.total.toString())}</TableCell>
                  <TableCell className={balance > 0 ? "text-danger-text font-semibold" : ""}>
                    {formatCurrency(invoice.remainingBalance.toString())}
                  </TableCell>
                  <TableCell>
                    <Badge variant={invoiceStatus === "paid" ? "success" : invoiceStatus === "partial" ? "outline" : "danger"}>
                      {invoiceStatus === "paid" ? t("status.paid") : invoiceStatus === "partial" ? t("status.partial") : t("status.unpaid")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-end">
                    <Link href={`/invoices/${invoice.id}`}>
                      <Button variant="outline" size="sm">{t("invoices.viewDetails")}</Button>
                    </Link>
                  </TableCell>
                </TableRow>
              );
            })}
            {invoices.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                  {q || activeStatus ? t("invoices.noMatches") : t("invoices.empty")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
