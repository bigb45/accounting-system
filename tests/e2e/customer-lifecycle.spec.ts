import { expect, test } from "@playwright/test";
import { loginIfRequired } from "./helpers/auth";
import { isSafeTestDatabase, prisma, resetTestDatabase } from "./helpers/db";

test.skip(!isSafeTestDatabase(), "E2E tests require NODE_ENV=test and a local/test DATABASE_URL.");

test.beforeEach(async ({ page }) => {
  await resetTestDatabase();
  await loginIfRequired(page);
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

test("creates, searches, edits, and views a customer", async ({ page }) => {
  await page.goto("/customers/new");
  await page.getByTestId("customer-first-name").fill("ليان");
  await page.getByTestId("customer-last-name").fill("الاختبار");
  await page.getByTestId("customer-phone-number").fill("0501234567");
  await page.getByTestId("customer-submit").click();

  await expect(page).toHaveURL(/\/customers\/(?!new$)[^/]+$/);
  await expect(page.getByText("ليان الاختبار")).toBeVisible();

  const customerId = page.url().split("/").pop();
  expect(customerId).toBeTruthy();

  await page.goto("/customers?q=0501234567");
  await expect(page.getByText("ليان الاختبار")).toBeVisible();

  await page.goto(`/customers/${customerId}/edit`);
  await page.getByTestId("customer-last-name").fill("بعد التعديل");
  await page.getByTestId("customer-submit").click();

  await expect(page).toHaveURL(new RegExp(`/customers/${customerId}$`));
  await expect(page.getByText("ليان بعد التعديل")).toBeVisible();
});

test("filters customers with outstanding invoices", async ({ page }) => {
  const outstandingCustomer = await prisma.customer.create({
    data: {
      firstName: "عميل",
      lastName: "مستحق",
      phoneNumber: "0500000001",
      invoices: {
        create: {
          subtotal: 100,
          total: 100,
          amountPaid: 0,
          remainingBalance: 100,
        },
      },
    },
  });
  const paidCustomer = await prisma.customer.create({
    data: {
      firstName: "عميل",
      lastName: "مسدد",
      phoneNumber: "0500000002",
      invoices: {
        create: {
          subtotal: 100,
          total: 100,
          amountPaid: 100,
          remainingBalance: 0,
        },
      },
    },
  });

  await page.goto("/customers?filter=outstanding");

  await expect(page.getByText(`${outstandingCustomer.firstName} ${outstandingCustomer.lastName}`)).toBeVisible();
  await expect(page.getByText(`${paidCustomer.firstName} ${paidCustomer.lastName}`)).toBeHidden();
});

test("filters invoices by payment status", async ({ page }) => {
  await prisma.customer.create({
    data: {
      firstName: "فاتورة",
      lastName: "غير مدفوعة",
      phoneNumber: "0500000003",
      invoices: {
        create: {
          subtotal: 100,
          total: 100,
          amountPaid: 0,
          remainingBalance: 100,
        },
      },
    },
  });
  await prisma.customer.create({
    data: {
      firstName: "فاتورة",
      lastName: "جزئية",
      phoneNumber: "0500000004",
      invoices: {
        create: {
          subtotal: 100,
          total: 100,
          amountPaid: 40,
          remainingBalance: 60,
        },
      },
    },
  });
  await prisma.customer.create({
    data: {
      firstName: "فاتورة",
      lastName: "مدفوعة",
      phoneNumber: "0500000005",
      invoices: {
        create: {
          subtotal: 100,
          total: 100,
          amountPaid: 100,
          remainingBalance: 0,
        },
      },
    },
  });

  await page.goto("/invoices?status=unpaid");

  await expect(page.getByText("فاتورة غير مدفوعة")).toBeVisible();
  await expect(page.getByText("فاتورة جزئية")).toBeHidden();
  await expect(page.getByText("فاتورة مدفوعة")).toBeHidden();
});
