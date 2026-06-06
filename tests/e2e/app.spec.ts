import { expect, test } from "@playwright/test";

test("home upload surface and navigation render", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Free online PDF editor" })).toBeVisible();
  await expect(page.getByLabel("Upload files")).toBeVisible();
  await page.getByRole("link", { name: "Convert files" }).first().click();
  await page.waitForURL("**/converter");
  await expect(page.getByRole("heading", { name: "PDF converter" })).toBeVisible();
});

test("editor upload flow renders", async ({ page }) => {
  await page.goto("/editor");
  await expect(page.getByLabel("Upload files")).toBeVisible();
  await expect(page.getByText("Drop a PDF here, or choose a file")).toBeVisible();
});

test("converter flow exposes conversion and download states", async ({ page }) => {
  await page.goto("/converter");
  await expect(page.getByRole("tab", { name: "Convert to PDF" })).toBeVisible();
  await expect(page.getByTestId("convert-file")).toBeDisabled();
});
