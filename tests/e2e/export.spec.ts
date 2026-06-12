import { expect, test } from "@playwright/test";
import { loginIfRequired } from "./helpers/auth";
import { isSafeTestDatabase, prisma, resetTestDatabase, seedCustomer } from "./helpers/db";

test.skip(!isSafeTestDatabase(), "E2E tests require NODE_ENV=test and a local/test DATABASE_URL.");

test.beforeEach(async ({ page }) => {
  await resetTestDatabase();
  await loginIfRequired(page);
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

test("downloads customer and invoice CSV exports", async ({ page, request }) => {
  const customer = await seedCustomer({
    firstName: "CSV",
    lastName: "اختبار",
    phoneNumber: "0503333333",
  });
  await prisma.invoice.create({
    data: {
      customerId: customer.id,
      subtotal: 50,
      total: 50,
      amountPaid: 0,
      remainingBalance: 50,
    },
  });

  await page.goto("/export");
  await expect(page.getByTestId("export-customers-link")).toHaveAttribute("href", "/api/export/customers");
  await expect(page.getByTestId("export-invoices-link")).toHaveAttribute("href", /\/api\/export\/invoices\?month=/);

  const customersResponse = await request.get("/api/export/customers");
  expect(customersResponse.headers()["content-type"]).toContain("text/csv");
  expect(await customersResponse.text()).toContain("0503333333");

  const invoicesResponse = await request.get("/api/export/invoices?month=2026-06");
  expect(invoicesResponse.headers()["content-disposition"]).toContain("invoices-2026-06");
  expect(invoicesResponse.headers()["content-type"]).toContain("text/csv");
});
