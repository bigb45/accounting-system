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

test("archives and restores a service", async ({ page }) => {
  await seedCustomer();
  const service = await seedService({
    name: "خدمة أرشفة للاختبار",
    currentPrice: 75,
  });

  await page.goto("/services");
  await expect(page.getByTestId(`service-row-${service.id}`)).toContainText("خدمة أرشفة للاختبار");

  await page.getByTestId(`service-toggle-${service.id}`).click();
  await expect(page.getByTestId(`service-row-${service.id}`)).toContainText(/مؤرشف|Archived/i);

  await page.goto("/invoices/new");
  await page.getByTestId("invoice-add-item").click();
  await expect(page.getByTestId("invoice-item-service-0")).not.toContainText("خدمة أرشفة للاختبار");

  await page.goto("/services");
  await page.getByTestId(`service-toggle-${service.id}`).click();
  await expect(page.getByTestId(`service-row-${service.id}`)).toContainText(/نشط|Active/i);
});
