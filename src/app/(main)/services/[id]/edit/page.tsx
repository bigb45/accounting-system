import prisma from "@/lib/prisma";
import { ServiceForm } from "@/components/services/ServiceForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientEditWrapper } from "./ClientEditWrapper";
import { t } from "@/lib/i18n";
import { serializeServiceForClient } from "@/lib/serialize";

export default async function EditServicePage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params;
  const service = await prisma.service.findUnique({
    where: { id },
  });

  if (!service) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href="/services">
        <Button 
          variant="ghost" 
          className="flex items-center gap-2 -ms-2"
        >
          <ArrowRight size={18} />
          {t("common.backToServices")}
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>{t("services.editTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ClientEditWrapper service={serializeServiceForClient(service)} />
        </CardContent>
      </Card>
    </div>
  );
}
