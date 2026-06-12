import { expect, test } from "@playwright/test";
import { loginIfRequired } from "./helpers/auth";
import { isSafeTestDatabase, prisma, resetTestDatabase, seedCustomer, seedService } from "./helpers/db";

test.skip(!isSafeTestDatabase(), "E2E tests require NODE_ENV=test and a local/test DATABASE_URL.");

test.beforeEach(async ({ page }) => {
  await resetTestDatabase();
  await loginIfRequired(page);
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

test("creates an invoice, records a payment, and creates a monthly subscription", async ({ page }) => {
  const customer = await seedCustomer({
    firstName: "نور",
    lastName: "الفاتورة",
    phoneNumber: "0502222222",
  });
  const service = await seedService({
    name: "خطة غذائية شهرية",
    currentPrice: 150,
  });

  await page.goto("/invoices/new");
  await page.getByTestId("invoice-customer").fill("نور");
  await page.getByTestId(`invoice-customer-option-${customer.id}`).click();
  await page.getByTestId("invoice-add-item").click();
  await page.getByTestId("invoice-item-service-0").selectOption(service.id);
  await page.getByTestId("invoice-item-quantity-0").fill("2");
  await page.getByTestId("invoice-amount-paid").fill("100");
  await page.getByTestId("invoice-submit").click();

  await expect(page).toHaveURL(/\/invoices\/[^/]+$/);
  await expect(page.getByText("خطة غذائية شهرية")).toBeVisible();
  await expect(page.getByTestId("invoice-amount-paid")).toContainText("100");
  await expect(page.getByTestId("invoice-remaining-balance")).toContainText("200");

  await page.getByTestId("payment-amount").fill("");
  await expect(page.getByTestId("payment-amount")).toHaveValue("");
  await page.getByTestId("payment-amount").fill("200");
  await page.getByTestId("payment-notes").fill("دفعة إغلاق الاختبار");
  await page.getByTestId("payment-submit").click();

  await expect(page.getByTestId("toast-success")).toContainText("تم تسجيل الدفعة بنجاح");
  await expect(page.getByText("دفعة إغلاق الاختبار")).toBeVisible();
  await expect(page.getByTestId("invoice-remaining-balance")).toContainText("0");
  await expect(page.getByTestId("payment-form")).toBeHidden();

  await page.goto(`/customers/${customer.id}`);
  await expect(page.getByText("خطة غذائية شهرية")).toBeVisible();
});
