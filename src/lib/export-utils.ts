import { endOfMonth, isValid, parse, startOfMonth } from "date-fns";

const CSV_INJECTION_PREFIXES = ["=", "+", "-", "@", "\t", "\r"];

export function parseMonthFilter(month: string | null) {
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return null;
  }

  const parsed = parse(month, "yyyy-MM", new Date());

  if (!isValid(parsed)) {
    return null;
  }

  return {
    start: startOfMonth(parsed),
    end: endOfMonth(parsed),
    label: month,
  };
}

export function escapeCsvValue(value: unknown) {
  const rawValue = String(value ?? "");
  const safeValue = CSV_INJECTION_PREFIXES.some((prefix) => rawValue.startsWith(prefix))
    ? `'${rawValue}`
    : rawValue;

  return `"${safeValue.replaceAll('"', '""')}"`;
}

export function buildCsv(headers: string[], rows: unknown[][]) {
  const lines = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => row.map(escapeCsvValue).join(",")),
  ];

  // UTF-8 BOM keeps Arabic text readable in Excel.
  return `\uFEFF${lines.join("\n")}`;
}
