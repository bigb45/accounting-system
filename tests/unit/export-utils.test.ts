import { describe, expect, it } from "vitest";
import { buildCsv, escapeCsvValue, parseMonthFilter } from "@/lib/export-utils";

describe("parseMonthFilter", () => {
  it("returns a date range for valid yyyy-MM values", () => {
    const filter = parseMonthFilter("2026-06");

    expect(filter?.label).toBe("2026-06");
    expect(filter?.start.getMonth()).toBe(5);
    expect(filter?.end.getMonth()).toBe(5);
  });

  it("rejects missing, malformed, and invalid months", () => {
    expect(parseMonthFilter(null)).toBeNull();
    expect(parseMonthFilter("2026-6")).toBeNull();
    expect(parseMonthFilter("2026-13")).toBeNull();
  });
});

describe("buildCsv", () => {
  it("quotes values, escapes quotes, prefixes a UTF-8 BOM, and protects formulas", () => {
    const csv = buildCsv(["name"], [['=cmd|" /C calc"!A0', 'quote " test']]);

    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain(`"'=cmd|"" /C calc""!A0"`);
    expect(csv).toContain(`"quote "" test"`);
  });
});

describe("escapeCsvValue", () => {
  it("handles nullish values", () => {
    expect(escapeCsvValue(null)).toBe(`""`);
    expect(escapeCsvValue(undefined)).toBe(`""`);
  });
});
