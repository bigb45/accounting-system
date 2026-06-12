"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { t } from "@/lib/i18n";

function currentMonthValue() {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");

  return `${now.getFullYear()}-${month}`;
}

export function InvoiceExportForm() {
  const [month, setMonth] = useState(currentMonthValue);
  const [allInvoices, setAllInvoices] = useState(false);
  const href = useMemo(() => {
    if (allInvoices) {
      return "/api/export/invoices";
    }

    return `/api/export/invoices?month=${month}`;
  }, [allInvoices, month]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          {t("export.selectMonth")}
        </label>
        <Input
          type="month"
          value={month}
          disabled={allInvoices}
          onChange={(event) => setMonth(event.target.value)}
          data-testid="export-invoices-month"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-600">
        <input
          type="checkbox"
          checked={allInvoices}
          onChange={(event) => setAllInvoices(event.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary/50"
          data-testid="export-invoices-all"
        />
        {t("export.allInvoices")}
      </label>

      <a href={href} download data-testid="export-invoices-link">
        <Button className="w-full flex items-center gap-2" variant="outline">
          <Download size={16} />
          {allInvoices ? t("export.invoicesButton") : t("export.exportMonthButton")}
        </Button>
      </a>
    </div>
  );
}
