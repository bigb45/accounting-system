export type InvoiceLineInput = {
  quantity: number;
  unitPrice: number;
};

export type InvoiceTotals = {
  subtotal: number;
  total: number;
  remainingBalance: number;
};

function assertFiniteMoney(value: number, fieldName: string) {
  if (!Number.isFinite(value)) {
    throw new Error(`${fieldName} must be a finite number`);
  }
}

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateInvoiceTotals(
  items: InvoiceLineInput[],
  discountAmount: number,
  amountPaid: number,
): InvoiceTotals {
  if (items.length === 0) {
    throw new Error("Invoice must include at least one item");
  }

  if (discountAmount < 0) {
    throw new Error("Discount cannot be negative");
  }

  if (amountPaid < 0) {
    throw new Error("Payment cannot be negative");
  }

  assertFiniteMoney(discountAmount, "Discount");
  assertFiniteMoney(amountPaid, "Payment");

  const subtotal = roundMoney(
    items.reduce((acc, item) => {
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        throw new Error("Quantity must be at least 1");
      }

      if (item.unitPrice < 0) {
        throw new Error("Unit price cannot be negative");
      }

      assertFiniteMoney(item.unitPrice, "Unit price");

      return acc + item.quantity * item.unitPrice;
    }, 0),
  );

  const total = roundMoney(Math.max(0, subtotal - discountAmount));

  if (amountPaid > total) {
    throw new Error("Payment cannot exceed invoice total");
  }

  return {
    subtotal,
    total,
    remainingBalance: roundMoney(total - amountPaid),
  };
}

export function getSubscriptionMonths(serviceName: string) {
  const normalizedName = serviceName.toLowerCase();

  if (normalizedName.includes("tri-monthly") || normalizedName.includes("ثلاثة أشهر")) {
    return 3;
  }

  if (normalizedName.includes("bi-monthly") || normalizedName.includes("لشهرين")) {
    return 2;
  }

  if (normalizedName.includes("monthly") || normalizedName.includes("شهرية")) {
    return 1;
  }

  return 0;
}
