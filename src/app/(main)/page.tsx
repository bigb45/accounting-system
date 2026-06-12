import { getDashboardStats } from "@/lib/actions/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  Banknote,
  CreditCard,
  Users,
  Clock,
  TrendingUp,
} from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/Table";
import { formatCurrency, formatNumber } from "@/lib/format";
import { t } from "@/lib/i18n";

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text-main">{t("dashboard.title")}</h2>
        <p className="text-gray-500 text-sm">{t("dashboard.subtitle")}</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title={t("dashboard.revenueToday")}
          value={formatCurrency(stats.revenueToday)}
          icon={<Banknote className="text-primary" size={24} />}
          description={t("dashboard.collectedToday")}
        />
        <StatCard 
          title={t("dashboard.revenueMonth")}
          value={formatCurrency(stats.revenueMonth)}
          icon={<TrendingUp className="text-primary" size={24} />}
          description={t("dashboard.collectedMonth")}
        />
        <StatCard 
          title={t("dashboard.outstandingBalances")}
          value={formatCurrency(stats.outstandingBalance)}
          icon={<Clock className="text-danger-text" size={24} />}
          description={t("dashboard.unpaidAmount")}
          valueClassName="text-danger-text"
        />
        <StatCard 
          title={t("dashboard.activeSubscriptions")}
          value={formatNumber(stats.activeSubscriptions)}
          icon={<CreditCard className="text-primary" size={24} />}
          description={t("dashboard.activePlans")}
        />
        <StatCard 
          title={t("dashboard.customerCount")}
          value={formatNumber(stats.customerCount)}
          icon={<Users className="text-primary" size={24} />}
          description={t("dashboard.registeredPatients")}
        />
      </div>

      <div>
        {/* Revenue by Service Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-md">{t("dashboard.monthlyRevenueByService")}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("common.service")}</TableHead>
                  <TableHead className="text-end">{t("dashboard.invoicedAmount")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.revenueByService.map((service) => (
                  <TableRow key={service.name}>
                    <TableCell className="font-medium">{service.name}</TableCell>
                    <TableCell className="text-end font-bold">{formatCurrency(service.value)}</TableCell>
                  </TableRow>
                ))}
                {stats.revenueByService.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center py-8 text-gray-400 italic">
                      {t("dashboard.noServiceData")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}

function StatCard({ 
  title, 
  value, 
  icon, 
  description, 
  valueClassName = "" 
}: { 
  title: string; 
  value: string; 
  icon: React.ReactNode; 
  description: string;
  valueClassName?: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{title}</p>
            <p className={`text-2xl font-bold ${valueClassName}`}>{value}</p>
          </div>
          <div className="bg-gray-50 p-2 rounded-md">
            {icon}
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-4 flex items-center gap-1">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
