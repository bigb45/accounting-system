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
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";

export default async function SubscriptionsPage() {
  const now = new Date();
  
  const subscriptions = await prisma.subscription.findMany({
    include: {
      customer: true,
      service: true
    },
    orderBy: { endDate: "desc" }
  });

  const activeSubs = subscriptions.filter(s => s.active && new Date(s.endDate) >= now);
  const expiredSubs = subscriptions.filter(s => !s.active || new Date(s.endDate) < now);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold">{t("subscriptions.title")}</h2>
        <p className="text-gray-500 text-sm">{t("subscriptions.subtitle")}</p>
      </div>

      <section className="space-y-4">
        <h3 className="text-lg font-bold flex items-center gap-2">
          {t("subscriptions.active")}
          <Badge variant="success">{activeSubs.length}</Badge>
        </h3>
        <div className="bg-white rounded-lg border border-gray-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.customer")}</TableHead>
                <TableHead>{t("common.service")}</TableHead>
                <TableHead>{t("subscriptions.startDate")}</TableHead>
                <TableHead>{t("subscriptions.endDate")}</TableHead>
                <TableHead>{t("common.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeSubs.map((sub) => (
                <TableRow key={sub.id}>
                  <TableCell className="font-medium">
                    {sub.customer.firstName} {sub.customer.lastName}
                  </TableCell>
                  <TableCell>{sub.service.name}</TableCell>
                  <TableCell>{formatDate(sub.startDate)}</TableCell>
                  <TableCell>{formatDate(sub.endDate)}</TableCell>
                  <TableCell>
                    <Badge variant="success">{t("status.active")}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              {activeSubs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-500 italic">
                    {t("subscriptions.noActive")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-lg font-bold text-gray-400">{t("subscriptions.pastExpired")}</h3>
        <div className="bg-white rounded-lg border border-gray-200 opacity-70">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.customer")}</TableHead>
                <TableHead>{t("common.service")}</TableHead>
                <TableHead>{t("subscriptions.startDate")}</TableHead>
                <TableHead>{t("subscriptions.endDate")}</TableHead>
                <TableHead>{t("common.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expiredSubs.map((sub) => (
                <TableRow key={sub.id}>
                  <TableCell className="font-medium">
                    {sub.customer.firstName} {sub.customer.lastName}
                  </TableCell>
                  <TableCell>{sub.service.name}</TableCell>
                  <TableCell>{formatDate(sub.startDate)}</TableCell>
                  <TableCell>{formatDate(sub.endDate)}</TableCell>
                  <TableCell>
                    <Badge variant="danger">{t("status.expired")}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              {expiredSubs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-500 italic">
                    {t("subscriptions.noExpired")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}
