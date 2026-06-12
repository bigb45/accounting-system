import { expect, type Page } from "@playwright/test";

export async function loginIfRequired(page: Page) {
  await page.goto("/");

  if (page.url().includes("/login")) {
    const username = process.env.AUTH_USERNAME ?? "admin";
    const password = process.env.AUTH_PASSWORD ?? "test";

    await page.getByTestId("login-username").fill(username);
    await page.getByTestId("login-password").fill(password);
    await page.getByTestId("login-submit").click();
    await expect(page).not.toHaveURL(/\/login/);
  }
}
