import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
async function register(page: Page, role: "consumer" | "farmer", name: string) {
  await page.goto("/register?role=" + role);
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page
    .getByLabel("Email", { exact: true })
    .fill(randomUUID() + "@example.test");
  await page.getByLabel("Password").fill(randomUUID());
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(
    page.getByRole("heading", { name: "Your profile" }),
  ).toBeVisible();
}
test("publish produce, order, arrange collection and review a purchase", async ({
  page,
  browser,
  baseURL,
}) => {
  const name = "Farm spinach " + randomUUID().slice(0, 7);
  await register(page, "farmer", "Field Grower");
  await page.goto("/add-product");
  await page.getByLabel("Product name").fill(name);
  await page
    .getByLabel("Description")
    .fill("Freshly picked spinach for collection.");
  await page.getByLabel("Category").selectOption("Vegetables");
  await page.getByLabel("Region").fill("Punjab");
  await page.getByLabel("Harvest date").fill("2026-12-03");
  await page.getByLabel("Price per unit").fill("32.50");
  await page.getByLabel("Available quantity").fill("2");
  await page.getByRole("button", { name: "Save listing" }).click();
  await expect(page.getByText(name, { exact: true })).toBeVisible();
  const consumer = await browser.newContext({ baseURL });
  try {
    const buyer = await consumer.newPage();
    await register(buyer, "consumer", "Field Buyer");
    await buyer.goto("/marketplace");
    await buyer.getByPlaceholder("Search for products...").fill(name);
    await buyer.getByRole("heading", { name, exact: true }).click();
    const detail = buyer.url();
    await buyer
      .getByRole("button", { name: "Save farmer", exact: true })
      .click();
    await expect(
      buyer.getByRole("button", { name: "Unsave farmer" }),
    ).toBeVisible();
    await buyer
      .getByRole("button", { name: "Add to cart", exact: true })
      .click();
    await expect(
      buyer.getByRole("link", { name: "Cart, 1 items" }),
    ).toBeVisible();
    await buyer.getByRole("link", { name: "View cart", exact: true }).click();
    await buyer.getByRole("link", { name: "Checkout", exact: true }).click();
    await buyer.getByRole("button", { name: "Place order" }).click();
    await expect(
      buyer.getByRole("heading", { name: "Orders", exact: true }),
    ).toBeVisible();
    await buyer.getByRole("button", { name: "Order messages" }).click();
    await buyer
      .getByLabel("Message", { exact: true })
      .fill("Can I collect this afternoon?");
    await buyer.getByRole("button", { name: "Send message" }).click();
    await expect(
      buyer.getByText("Can I collect this afternoon?", { exact: false }),
    ).toBeVisible();
    await page.goto("/orders");
    await page.getByRole("button", { name: "Order messages" }).click();
    await expect(
      page.getByText("Can I collect this afternoon?", { exact: false }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Mark collected" }).click();
    await expect(page.getByText(/· Collected/)).toBeVisible();
    await buyer.goto(detail);
    await buyer.getByLabel("Your review").fill("Fresh and easy to collect.");
    await buyer.getByRole("button", { name: "Save review" }).click();
    await expect(
      buyer.getByText("Fresh and easy to collect.", { exact: true }),
    ).toBeVisible();
  } finally {
    await consumer.close();
  }
});
test("all six languages change screen text and persist with the selected theme", async ({
  page,
}) => {
  await page.goto("/marketplace");
  await page.getByRole("button", { name: "Dark theme" }).click();
  const languages = [
    ["hi", "हिंदी", "बाज़ार"],
    ["mr", "मराठी", "बाजारपेठ"],
    ["ta", "தமிழ்", "சந்தை"],
    ["te", "తెలుగు", "మార్కెట్"],
    ["bn", "বাংলা", "বাজার"],
    ["en", "English", "Marketplace"],
  ];
  for (const [code, name, heading] of languages) {
    await page.locator("header button[aria-expanded]").first().click();
    await page.getByRole("button", { name, exact: true }).click();
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", code);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "Light theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("a visitor can publish a demo product and share it with a fresh browser", async ({
  page,
  browser,
  baseURL,
}) => {
  const name = "Practice millet " + randomUUID().slice(0, 8);
  await page.goto("/marketplace");
  await page.getByRole("link", { name: "Add New Product" }).click();
  await page.getByRole("button", { name: "Try as demo farmer" }).click();
  await page.getByLabel("Product name").fill(name);
  await page
    .getByLabel("Description")
    .fill("Practice harvest for the marketplace demo.");
  await page.getByLabel("Region").fill("Rajasthan");
  await page.getByLabel("Harvest date").fill("2026-12-01");
  await page.getByLabel("Price per unit").fill("44");
  await page.getByLabel("Available quantity").fill("7");
  await page.getByRole("button", { name: "Save listing" }).click();
  await page.getByRole("link", { name: "View listing" }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  const viewer = await browser.newContext({ baseURL });
  try {
    const fresh = await viewer.newPage();
    await fresh.goto("/marketplace");
    await fresh.getByPlaceholder("Search for products...").fill(name);
    const card = fresh
      .getByRole("article")
      .filter({ has: fresh.getByRole("heading", { name, exact: true }) });
    await expect(card.getByText("Demo listing", { exact: true })).toBeVisible();
    await page.goto("/inventory");
    await page.reload();
    await expect(page.getByText(name, { exact: true })).toBeVisible();
  } finally {
    await viewer.close();
  }
});
test("weather city selection survives reload and handles empty and failed searches", async ({
  page,
}) => {
  const city = { id: 1269515, label: "Jaipur, Rajasthan" };
  const forecast = {
    location: city.label,
    observedAt: "2026-12-01T13:15:00+05:30",
    current: {
      temperature: 26,
      humidity: 40,
      rainfall: 0,
      windSpeed: 8,
      condition: "Sunny",
    },
    forecast: Array.from({ length: 7 }, (_, i) => ({
      date: "2026-12-0" + (i + 1),
      high: 28,
      low: 15,
      condition: "Sunny",
      precipitation: 0,
    })),
    alerts: [],
    summary: { temperature: 22, rainfall: 0, sunny: 4, rainy: 0 },
  };
  await page.route("**/api/v1/weather?*", (route) =>
    route.fulfill({
      json: {
        data: {
          ...forecast,
          location: new URL(route.request().url()).searchParams.get("place")
            ? city.label
            : "Delhi, India",
        },
      },
    }),
  );
  let available = false;
  await page.route("**/api/v1/weather/locations?*", (route) => {
    const query = new URL(route.request().url()).searchParams.get("q");
    if (query === "Jaipur" && !available)
      return route.fulfill({
        status: 503,
        json: {
          error: {
            message: "City lookup is temporarily unavailable. Please retry.",
          },
        },
      });
    return route.fulfill({ json: { data: query === "Jaipur" ? [city] : [] } });
  });
  await page.goto("/weather");
  const input = page.getByRole("searchbox", { name: "Find an Indian city" }),
    search = page.getByRole("button", { name: "Search", exact: true });
  await input.fill("xyz");
  await search.click();
  await expect(
    page.getByText("No cities found. Try another spelling."),
  ).toBeVisible();
  await input.fill("Jaipur");
  await search.click();
  await expect(page.getByRole("alert")).toContainText(
    "City lookup is temporarily unavailable",
  );
  available = true;
  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByRole("button", { name: city.label }).click();
  await expect(
    page.getByRole("heading", { name: city.label, exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: city.label, exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(/IST/).filter({ hasText: "Open-Meteo" }),
  ).toBeVisible();
  await page.getByLabel("Weather location").selectOption("Delhi, India");
  await expect(
    page.getByRole("heading", { name: "Delhi, India", exact: true }),
  ).toBeVisible();
});
