import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PaymentForm } from "@/components/invoices/PaymentForm";
import { PrintButton } from "@/components/invoices/PrintButton";
import { formatCurrency, formatDate, formatInvoiceNumber } from "@/lib/format";
import { t } from "@/lib/i18n";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      customer: true,
      items: true,
      payments: {
        orderBy: { paymentDate: "desc" }
      }
    }
  });

  if (!invoice) {
    notFound();
  }

  const balance = Number(invoice.remainingBalance);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/invoices">
          <Button variant="ghost" className="flex items-center gap-2 -ms-2">
            <ArrowRight size={18} />
            {t("common.backToInvoices")}
          </Button>
        </Link>
        <PrintButton />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="border-b border-gray-100">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t("common.invoice")}</p>
                  <CardTitle className="text-2xl mt-1">{formatInvoiceNumber(invoice.id)}</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">{formatDate(invoice.invoiceDate, "dd MMMM yyyy")}</p>
                </div>
                <Badge variant={balance === 0 ? "success" : "danger"} className="text-sm px-3 py-1">
                  {balance === 0 ? t("status.fullyPaid") : t("status.paymentDue")}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="mb-8 flex flex-col gap-6 md:flex-row md:justify-between">
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t("invoices.billedTo")}</h4>
                  <p className="font-bold text-lg">{invoice.customer.firstName} {invoice.customer.lastName}</p>
                  <p className="text-sm text-gray-500">{invoice.customer.phoneNumber}</p>
                </div>
                <div className="text-start md:text-end">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t("invoices.clinic")}</h4>
                  <p className="font-bold">{t("app.brandName")}</p>
                  <p className="text-sm text-gray-500">{t("invoices.clinicDescription")}</p>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("common.service")}</TableHead>
                    <TableHead className="text-center">{t("invoices.quantity")}</TableHead>
                    <TableHead className="text-end">{t("invoices.unitPrice")}</TableHead>
                    <TableHead className="text-end">{t("invoices.amount")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoice.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.serviceNameSnapshot}</TableCell>
                      <TableCell className="text-center">{item.quantity}</TableCell>
                      <TableCell className="text-end">{formatCurrency(item.unitPriceSnapshot.toString())}</TableCell>
                      <TableCell className="text-end font-semibold">
                        {formatCurrency(Number(item.unitPriceSnapshot) * item.quantity)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-8 flex justify-end">
                <div className="w-full space-y-2 md:w-64">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t("invoices.subtotal")}</span>
                    <span>{formatCurrency(invoice.subtotal.toString())}</span>
                  </div>
                  {Number(invoice.discountAmount) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">{t("invoices.discount")} ({invoice.discountReason || t("common.notAvailable")}):</span>
                      <span className="text-danger-text">-{formatCurrency(invoice.discountAmount.toString())}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>{t("invoices.total")}</span>
                    <span>{formatCurrency(invoice.total.toString())}</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium text-success-text">
                    <span>{t("invoices.amountPaid")}</span>
                    <span data-testid="invoice-amount-paid">{formatCurrency(invoice.amountPaid.toString())}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold border-t pt-1">
                    <span>{t("invoices.remainingBalance")}</span>
                    <span className={balance > 0 ? "text-danger-text" : "text-success-text"} data-testid="invoice-remaining-balance">
                      {formatCurrency(invoice.remainingBalance.toString())}
                    </span>
                  </div>
                </div>
              </div>

              {invoice.notes && (
                <div className="mt-8 pt-8 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t("invoices.notes")}</h4>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{invoice.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 no-print">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("invoices.recordPayment")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {balance > 0 ? (
                <>
                  <div className="rounded-md bg-white/70 p-3 text-sm font-semibold">
                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500">{t("invoices.remainingBalance")}</span>
                      <span className="text-danger-text">{formatCurrency(invoice.remainingBalance.toString())}</span>
                    </div>
                  </div>
                  <PaymentForm key={balance} invoiceId={invoice.id} remainingBalance={balance} />
                </>
              ) : (
                <div className="text-center py-4 bg-success-bg/30 text-success-text rounded-md text-sm font-semibold">
                  {t("invoices.fullyPaidMessage")}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">{t("invoices.paymentHistory")}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {invoice.payments.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {invoice.payments.map((payment) => (
                    <div key={payment.id} className="p-4 space-y-1">
                      <div className="flex justify-between items-center">
                        <p className="font-bold text-sm text-success-text">+ {formatCurrency(payment.amount.toString())}</p>
                        <p className="text-[10px] text-gray-400">{formatDate(payment.paymentDate, "dd MMM، HH:mm")}</p>
                      </div>
                      {payment.notes && <p className="text-[11px] text-gray-500 italic">{payment.notes}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 p-4 text-center">{t("invoices.noPayments")}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
