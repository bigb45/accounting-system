"use client";

import { CustomerForm } from "@/components/customers/CustomerForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";

export default function NewCustomerPage() {
  const router = useRouter();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button 
        variant="ghost" 
        onClick={() => router.back()}
        className="flex items-center gap-2 -ms-2"
      >
        <ArrowRight size={18} />
        {t("common.back")}
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{t("customers.createTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <CustomerForm onSuccess={(customer) => router.push(`/customers/${customer.id}`)} />
        </CardContent>
      </Card>
    </div>
  );
}
