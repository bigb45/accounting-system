import prisma from "@/lib/prisma";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PlusCircle, Archive, RotateCcw } from "lucide-react";
import { toggleServiceArchive } from "@/lib/actions/services";
import Link from "next/link";
import { formatCurrency } from "@/lib/format";
import { t } from "@/lib/i18n";

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t("services.title")}</h2>
          <p className="text-gray-500 text-sm">{t("services.subtitle")}</p>
        </div>
        <Link href="/services/new">
          <Button className="flex items-center gap-2">
            <PlusCircle size={18} />
            {t("services.newService")}
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("common.name")}</TableHead>
              <TableHead>{t("common.price")}</TableHead>
              <TableHead>{t("common.status")}</TableHead>
              <TableHead className="text-end">{t("common.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id} data-testid={`service-row-${service.id}`}>
                <TableCell className="font-medium">{service.name}</TableCell>
                <TableCell>{formatCurrency(service.currentPrice.toString())}</TableCell>
                <TableCell>
                  <Badge variant={service.active ? "success" : "danger"}>
                    {service.active ? t("status.active") : t("status.archived")}
                  </Badge>
                </TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end gap-2">
                    <Link href={`/services/${service.id}/edit`}>
                      <Button variant="outline" size="sm">{t("common.edit")}</Button>
                    </Link>
                    <form action={async () => {
                      "use server";
                      await toggleServiceArchive(service.id, service.active);
                    }}>
                      <Button 
                        variant={service.active ? "danger" : "outline"} 
                        size="sm"
                        className="flex items-center gap-1"
                        data-testid={`service-toggle-${service.id}`}
                      >
                        {service.active ? (
                          <><Archive size={14} /> {t("services.archive")}</>
                        ) : (
                          <><RotateCcw size={14} /> {t("services.restore")}</>
                        )}
                      </Button>
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {services.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                  {t("services.empty")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
