import { expect, test } from "@playwright/test";

import {
  cleanupUserByEmail,
  createUserForLogin,
  disconnectTestDb
} from "./helpers/db";

const createdEmails: string[] = [];

test.describe.configure({ mode: "serial", timeout: 120_000 });

test.afterEach(async () => {
  for (const email of createdEmails.splice(0)) {
    await cleanupUserByEmail(email);
  }
});

test.afterAll(async () => {
  await disconnectTestDb();
});

test("login form redirects authenticated users to the dashboard", async ({
  page
}) => {
  const email = `pw-ui-login-${Date.now()}@example.com`;
  const password = "Password123!";
  createdEmails.push(email);

  await createUserForLogin({
    email,
    password
  });

  await page.goto("/login");
  await page.getByPlaceholder("Email").fill(email);
  await page.getByPlaceholder("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();

  await page.waitForURL("**/dashboard");
  await expect(page).toHaveURL(/\/dashboard$/);
});
