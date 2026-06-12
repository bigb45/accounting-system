import prisma from "@/lib/prisma";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { t } from "@/lib/i18n";
import { serializeServiceForClient } from "@/lib/serialize";

export default async function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  const { customerId } = await searchParams;
  
  const customers = await prisma.customer.findMany({
    orderBy: { lastName: "asc" },
    select: { id: true, firstName: true, lastName: true }
  });

  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { name: "asc" }
  });
  const formServices = services.map(serializeServiceForClient);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/invoices">
        <Button variant="ghost" className="flex items-center gap-2 -ms-2">
          <ArrowRight size={18} />
          {t("common.backToInvoices")}
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>{t("invoices.createTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <InvoiceForm 
            customers={customers} 
            services={formServices} 
            initialCustomerId={customerId}
          />
        </CardContent>
      </Card>
    </div>
  );
}
