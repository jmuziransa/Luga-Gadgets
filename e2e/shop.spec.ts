import { expect, test, type Page } from "@playwright/test";

const noSidewaysScroll = (page: Page) =>
  expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test("public pages fit a phone screen", async ({ page }) => {
  for (const path of ["/", "/shop", "/cart", "/wishlist", "/contact", "/warranty"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await noSidewaysScroll(page);
  }
});

test("a product can be added to the cart", async ({ page }) => {
  await page.goto("/shop");
  await page.locator('a[href^="/product/"]:visible').first().click();
  await page.getByRole("button", { name: "Add to Cart" }).first().click();
  await page.goto("/cart");
  await expect(page.getByRole("button", { name: "Remove" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Order via WhatsApp" })).toBeVisible();
});

test("an enquiry is only marked replied after confirming", async ({ page, context }) => {
  await context.route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp" }));
  await page.goto("/contact");
  await page.locator('input[name="name"]').fill("Test Shopper");
  await page.locator('input[name="contact"]').fill("0772123456");
  await page.locator('[name="message"]').fill("Do you have this in blue?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Message sent")).toBeVisible();

  await page.goto("/admin/enquiries");
  await page.locator('input[name="password"]').fill("e2e-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: /Test Shopper/ }).click();
  const status = page.getByRole("combobox", { name: "Status" });
  await expect(status).toHaveValue("read");
  await page.getByRole("button", { name: "Reply", exact: true }).click();
  const popup = page.waitForEvent("popup");
  await page.getByRole("link", { name: /Send with WhatsApp/ }).click();
  await (await popup).close();
  await page.getByRole("button", { name: "Not yet" }).click();
  await expect(status).toHaveValue("read");

  const again = page.waitForEvent("popup");
  await page.getByRole("link", { name: /Send with WhatsApp/ }).click();
  await (await again).close();
  await page.getByRole("button", { name: "Yes, mark as replied" }).click();
  await expect(status).toHaveValue("replied");
  await noSidewaysScroll(page);
});
