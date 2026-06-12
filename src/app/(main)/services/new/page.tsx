"use client";

import { ServiceForm } from "@/components/services/ServiceForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";

export default function NewServicePage() {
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
          <CardTitle>{t("services.createTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ServiceForm onSuccess={() => router.push("/services")} />
        </CardContent>
      </Card>
    </div>
  );
}
