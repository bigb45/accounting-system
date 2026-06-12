import { describe, expect, it } from "vitest";
import { calculateInvoiceTotals, getSubscriptionMonths } from "@/lib/invoice-logic";

describe("calculateInvoiceTotals", () => {
  it("calculates subtotal, total, and remaining balance", () => {
    expect(
      calculateInvoiceTotals(
        [
          { quantity: 2, unitPrice: 150 },
          { quantity: 1, unitPrice: 50 },
        ],
        25,
        100,
      ),
    ).toEqual({
      subtotal: 350,
      total: 325,
      remainingBalance: 225,
    });
  });

  it("floors totals at zero when the discount exceeds the subtotal", () => {
    expect(calculateInvoiceTotals([{ quantity: 1, unitPrice: 50 }], 75, 0)).toEqual({
      subtotal: 50,
      total: 0,
      remainingBalance: 0,
    });
  });

  it("rejects invalid invoice values", () => {
    expect(() => calculateInvoiceTotals([], 0, 0)).toThrow("at least one item");
    expect(() => calculateInvoiceTotals([{ quantity: 0, unitPrice: 10 }], 0, 0)).toThrow("Quantity");
    expect(() => calculateInvoiceTotals([{ quantity: 1, unitPrice: -1 }], 0, 0)).toThrow("Unit price");
    expect(() => calculateInvoiceTotals([{ quantity: 1, unitPrice: 10 }], -1, 0)).toThrow("Discount");
    expect(() => calculateInvoiceTotals([{ quantity: 1, unitPrice: 10 }], 0, 11)).toThrow("exceed");
  });
});

describe("getSubscriptionMonths", () => {
  it.each([
    ["خطة غذائية شهرية", 1],
    ["خطة غذائية لشهرين", 2],
    ["خطة غذائية لثلاثة أشهر", 3],
    ["monthly plan", 1],
    ["bi-monthly plan", 2],
    ["tri-monthly plan", 3],
    ["قياس InBody", 0],
  ])("maps %s to %i month(s)", (serviceName, months) => {
    expect(getSubscriptionMonths(serviceName)).toBe(months);
  });
});
