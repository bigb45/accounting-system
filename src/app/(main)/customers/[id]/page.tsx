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
import { 
  ArrowRight,
  User, 
  Phone, 
  Calendar, 
  FileText, 
  CreditCard,
  Plus
} from "lucide-react";
import Link from "next/link";
import { formatCurrency, formatDate, formatInvoiceNumber } from "@/lib/format";
import { t } from "@/lib/i18n";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      invoices: {
        orderBy: { invoiceDate: "desc" },
        include: { items: true }
      },
      subscriptions: {
        orderBy: { endDate: "desc" },
        include: { service: true }
      }
    }
  });

  if (!customer) {
    notFound();
  }

  const activeSubscriptions = customer.subscriptions.filter(sub => 
    sub.active && new Date(sub.endDate) >= new Date()
  );

  return (
    <div className="space-y-6">
      <Link href="/customers">
        <Button variant="ghost" className="flex items-center gap-2 -ms-2">
          <ArrowRight size={18} />
          {t("common.backToCustomers")}
        </Button>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Customer Info Card */}
        <Card className="md:col-span-1">
          <CardHeader className="border-b border-gray-100 pb-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <User size={24} />
              </div>
              <div>
                <CardTitle>{customer.firstName} {customer.lastName}</CardTitle>
                <p className="text-sm text-gray-500">{t("customers.customerId")} {customer.id.slice(-6).toUpperCase()}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Phone size={16} className="text-gray-400" />
              <span>{customer.phoneNumber}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar size={16} className="text-gray-400" />
              <span>{t("customers.joinedPrefix")} {formatDate(customer.createdAt)}</span>
            </div>
            <Link href={`/customers/${customer.id}/edit`} className="block pt-2">
              <Button variant="outline" size="sm" className="w-full">{t("customers.editProfile")}</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Subscriptions Card */}
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-md flex items-center gap-2">
              <CreditCard size={18} />
              {t("customers.activeSubscriptions")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeSubscriptions.length > 0 ? (
              <div className="space-y-3">
                {activeSubscriptions.map(sub => (
                  <div key={sub.id} className="flex justify-between items-center p-3 border rounded-md">
                    <div>
                      <p className="font-semibold text-sm">{sub.service.name}</p>
                      <p className="text-xs text-gray-500">
                        {formatDate(sub.startDate)} - {formatDate(sub.endDate)}
                      </p>
                    </div>
                    <Badge variant="success">{t("status.active")}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 py-4 italic">{t("customers.noActiveSubscriptions")}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Invoice History */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b border-gray-100">
          <CardTitle className="text-md flex items-center gap-2">
            <FileText size={18} />
            {t("customers.invoiceHistory")}
          </CardTitle>
          <Link href={`/invoices/new?customerId=${customer.id}`}>
            <Button size="sm" className="flex items-center gap-1">
              <Plus size={14} /> {t("customers.newInvoice")}
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.invoiceNumber")}</TableHead>
                <TableHead>{t("common.date")}</TableHead>
                <TableHead>{t("common.total")}</TableHead>
                <TableHead>{t("customers.paid")}</TableHead>
                <TableHead>{t("customers.balance")}</TableHead>
                <TableHead className="text-end">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customer.invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{formatInvoiceNumber(invoice.id)}</TableCell>
                  <TableCell>{formatDate(invoice.invoiceDate)}</TableCell>
                  <TableCell>{formatCurrency(invoice.total.toString())}</TableCell>
                  <TableCell>{formatCurrency(invoice.amountPaid.toString())}</TableCell>
                  <TableCell>
                    <span className={Number(invoice.remainingBalance) > 0 ? "text-danger-text font-semibold" : "text-success-text"}>
                      {formatCurrency(invoice.remainingBalance.toString())}
                    </span>
                  </TableCell>
                  <TableCell className="text-end">
                    <Link href={`/invoices/${invoice.id}`}>
                      <Button size="sm">{t("common.details")}</Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
              {customer.invoices.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500 italic">
                    {t("customers.noInvoices")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
