const { test, expect } = require("@playwright/test");

test("search filters all columns by title and clearing restores the original order", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "Szukaj zadań" });
  const titles = page.locator("main li:visible > span");
  const original = await titles.allTextContents();
  const status = page.locator("#search-status");

  await search.fill("  BoArD  ");
  await expect(titles).toHaveText(["Check the board on mobile", "Build the board in HTML"]);
  await expect(status).toHaveText("2 z 5");
  await search.fill("README");
  await expect(titles).toHaveText(["Write the README"]);
  await search.fill("Edytuj");
  await expect(titles).toHaveCount(0);
  await expect(status).toHaveText("Brak wyników");

  await search.press("Escape");
  await expect(search).toHaveValue("");
  await expect(titles).toHaveText(original);
  await expect(status).toBeEmpty();
  expect(await page.evaluate(() => localStorage.getItem("taskflow.board.v1"))).toBeNull();
});

test("changes on a filtered board preserve hidden cards across reloads", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("searchbox");
  const visible = page.locator("main li:visible");
  const title = page.locator("#task-title");
  const original = await page.locator("main li > span").allTextContents();

  await search.fill("ŻÓŁ");
  await page.locator("#open-task").click();
  await title.fill("Żółty notes");
  await title.press("Enter");
  await expect(visible).toHaveCount(1);

  await visible.locator(".edit-task").click();
  await page.locator("#task-column").selectOption("done-list");
  await title.press("Enter");
  await expect(page.locator("#done-list li:visible > span")).toHaveText("Żółty notes");
  await visible.locator(".edit-task").click();
  await title.fill("Zielony notes");
  await title.press("Enter");
  await expect(visible).toHaveCount(0);
  await expect(search).toBeFocused();

  await search.fill("notes");
  await visible.locator(".delete-task").click();
  await page.locator("#confirm-delete").click();
  await expect(search).toBeFocused();
  await expect(page.locator("#search-status")).toHaveText("Brak wyników");
  await page.reload();
  await expect(search).toHaveValue("");
  await expect(page.locator("main li:visible > span")).toHaveText(original);
});

test("the clear button restores the board on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const search = page.getByRole("searchbox");
  await search.fill("brak dopasowania");
  await expect(page.locator("#search-status")).toHaveText("Brak wyników");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole("button", { name: "Wyczyść wyszukiwanie" }).click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await expect(page.locator("main li:visible")).toHaveCount(5);
});
