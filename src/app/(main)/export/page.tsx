import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Download, Users, FileText } from "lucide-react";
import { t } from "@/lib/i18n";
import { InvoiceExportForm } from "@/components/export/InvoiceExportForm";

export default function ExportPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t("export.title")}</h2>
        <p className="text-gray-500 text-sm">{t("export.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-md flex items-center gap-2">
              <Users size={18} />
              {t("common.customers")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-500">
              {t("export.customersDescription")}
            </p>
            <a href="/api/export/customers" download data-testid="export-customers-link">
              <Button className="w-full flex items-center gap-2" variant="outline">
                <Download size={16} />
                {t("export.customersButton")}
              </Button>
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-md flex items-center gap-2">
              <FileText size={18} />
              {t("common.invoices")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-500">
              {t("export.invoicesDescription")}
            </p>
            <InvoiceExportForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
