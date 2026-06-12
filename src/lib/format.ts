import { format } from "date-fns";
import { ar } from "date-fns/locale";

export function formatNumber(
  value: number | string,
  options?: Intl.NumberFormatOptions,
) {
  return new Intl.NumberFormat("ar-IL", {
    numberingSystem: "latn",
    ...options,
  }).format(Number(value));
}

export function formatCurrency(amount: number | string) {
  return new Intl.NumberFormat("ar-IL", {
    numberingSystem: "latn",
    style: "currency",
    currency: "ILS",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function formatDate(date: Date, pattern = "dd MMM yyyy") {
  return format(date, pattern, { locale: ar });
}

export function formatInvoiceNumber(id: string) {
  return `INV-${id.slice(-6).toUpperCase()}`;
}
