"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

export function PrintButton() {
  return (
    <Button
      type="button"
      variant="outline"
      className="flex items-center gap-2"
      onClick={() => window.print()}
    >
      <Printer size={18} />
      {t("invoices.print")}
    </Button>
  );
}
