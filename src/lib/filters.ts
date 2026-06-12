import type { Prisma } from "@prisma/client";

export const CUSTOMER_FILTERS = ["outstanding"] as const;
export const INVOICE_STATUS_FILTERS = ["unpaid", "partial", "paid"] as const;

export type CustomerFilter = (typeof CUSTOMER_FILTERS)[number];
export type InvoiceStatusFilter = (typeof INVOICE_STATUS_FILTERS)[number];
export type InvoiceStatus = InvoiceStatusFilter;

export function isCustomerFilter(filter?: string): filter is CustomerFilter {
  return CUSTOMER_FILTERS.includes(filter as CustomerFilter);
}

export function isInvoiceStatusFilter(status?: string): status is InvoiceStatusFilter {
  return INVOICE_STATUS_FILTERS.includes(status as InvoiceStatusFilter);
}

export function getInvoiceStatus(
  remainingBalance: number,
  total: number,
): InvoiceStatus {
  if (remainingBalance === 0) {
    return "paid";
  }

  return remainingBalance === total ? "unpaid" : "partial";
}

export function buildCustomerOutstandingFilter(
  filter?: string,
): Prisma.CustomerWhereInput | undefined {
  if (!isCustomerFilter(filter)) {
    return undefined;
  }

  return {
    invoices: {
      some: {
        remainingBalance: {
          gt: 0,
        },
      },
    },
  };
}

export function buildInvoiceStatusFilter(
  status?: string,
): Prisma.InvoiceWhereInput | undefined {
  if (!isInvoiceStatusFilter(status)) {
    return undefined;
  }

  if (status === "paid") {
    return { remainingBalance: 0 };
  }

  if (status === "unpaid") {
    return {
      amountPaid: 0,
      remainingBalance: {
        gt: 0,
      },
    };
  }

  return {
    amountPaid: {
      gt: 0,
    },
    remainingBalance: {
      gt: 0,
    },
  };
}
