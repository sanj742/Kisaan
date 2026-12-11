import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
test("farmer can register, reload a session, sign out and sign back in", async ({
  page,
}) => {
  const email = randomUUID() + "@example.test",
    password = randomUUID();
  await page.goto("/");
  await page.getByRole("link", { name: "Join as Farmer" }).click();
  await expect(page.getByLabel("Account type")).toHaveValue("farmer");
  await page.getByLabel("Name", { exact: true }).fill("Field Test Farmer");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText(email, { exact: false })).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Your profile" }),
  ).toBeVisible();
  await page.goto("/dashboard");
  await expect(page.getByText("Top Performing Products")).toBeVisible();
  await page.goto("/profile");
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { name: "Your profile" }),
  ).toBeVisible();
});
test("all six screens support direct navigation; marketplace filters and cart count still work", async ({
  page,
}) => {
  for (const [route, heading] of [
    ["/", "Connecting Farmers to Consumers"],

    ["/weather", "Weather Dashboard"],
    ["/schemes", "Government Schemes"],
    ["/banking", "Banking Services"],
    ["/marketplace", "Marketplace"],
  ]) {
    await page.goto(route);
    await expect(
      page.getByRole("heading", { name: new RegExp(heading) }).first(),
    ).toBeVisible();
  }
  await page.getByPlaceholder("Search for products...").fill("Tomatoes");
  await expect(page.getByText("Showing 1 of 1 products")).toBeVisible();
  const button = page.getByRole("button", {
    name: "Add Organic Tomatoes to cart",
  });
  await button.focus();
  await button.press("Enter");
  await expect(page.getByRole("link", { name: "Cart, 1 items" })).toBeVisible();
  await page.getByPlaceholder("Search for products...").fill("no such harvest");
  await expect(page.getByText("No products found")).toBeVisible();
});
