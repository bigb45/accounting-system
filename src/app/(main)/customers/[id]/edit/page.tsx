import prisma from "@/lib/prisma";
import { CustomerForm } from "@/components/customers/CustomerForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientEditCustomerWrapper } from "./ClientEditCustomerWrapper";
import { t } from "@/lib/i18n";

export default async function EditCustomerPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id },
  });

  if (!customer) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href={`/customers/${id}`}>
        <Button 
          variant="ghost" 
          className="flex items-center gap-2 -ms-2"
        >
          <ArrowRight size={18} />
          {t("common.backToProfile")}
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>{t("customers.editTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ClientEditCustomerWrapper customer={JSON.parse(JSON.stringify(customer))} />
        </CardContent>
      </Card>
    </div>
  );
}
