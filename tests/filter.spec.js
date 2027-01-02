const { test, expect } = require("@playwright/test");

const key = "taskflow.board.v1";
const board = {
  todo: [
    { title: "Raport za maj", lang: "pl", priority: "low" },
    { title: "Zakupy", lang: "pl", priority: "high" }
  ],
  "in-progress": [{ title: "Raport za czerwiec", lang: "pl", priority: "high" }],
  done: [{ title: "Raport za lipiec", lang: "pl", priority: "medium" }]
};

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(([key, board]) => localStorage.setItem(key, JSON.stringify(board)), [key, board]);
  await page.reload();
});

test("combine title and priority, then clear both by keyboard without rewriting storage", async ({ page }) => {
  const filter = page.getByRole("combobox", { name: "Filtruj według priorytetu" });
  const search = page.getByRole("searchbox");
  const visible = page.locator("main li:visible > span");
  const status = page.locator("#search-status");

  await expect(filter).toHaveValue("");
  await expect(visible).toHaveCount(4);
  await filter.press("End");
  await expect(filter).toHaveValue("high");
  await expect(visible).toHaveText(["Zakupy", "Raport za czerwiec"]);
  await search.fill("RAPORT");
  await expect(visible).toHaveText(["Raport za czerwiec"]);
  await expect(status).toHaveText("1 z 4");

  await search.press("Escape");
  await expect(filter).toHaveValue("high");
  await expect(visible).toHaveCount(2);
  await search.fill("lipiec");
  await expect(status).toHaveText("Brak wyników");
  await filter.press("Tab");
  await expect(page.getByRole("combobox", { name: "Filtruj według terminu" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Wyczyść filtry" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await expect(filter).toHaveValue("");
  await expect(visible).toHaveCount(4);
  await expect(status).toBeEmpty();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(JSON.stringify(board));
});

test("changing priority and deleting the last match keep hidden cards and focus the filter", async ({ page }) => {
  const filter = page.locator("#priority-filter");
  const status = page.locator("#search-status");
  await filter.selectOption("high");
  await page.locator("#todo-list li:visible .edit-task").click();
  await page.locator("#task-priority").selectOption("low");
  await page.getByRole("button", { name: "Zapisz zmiany" }).click();
  await expect(status).toHaveText("1 z 4");
  await expect(filter).toBeFocused();

  await page.locator("li:visible .delete-task").click();
  await page.locator("#confirm-delete").click();
  await expect(status).toHaveText("Brak wyników");
  await expect(filter).toBeFocused();
  await filter.selectOption("low");
  await expect(status).toHaveText("2 z 3");
  await page.reload();
  await expect(filter).toHaveValue("");
  await expect(page.locator("main li:visible > span")).toHaveText(["Raport za maj", "Zakupy", "Raport za lipiec"]);
});

test("a new matching task appears immediately on a narrow board", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.getByRole("searchbox").fill("plan");
  await page.locator("#priority-filter").selectOption("medium");
  await expect(page.locator("#search-status")).toHaveText("Brak wyników");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.locator("#open-task").click();
  await page.locator("#task-title").fill("Plan dnia");
  await page.locator("#task-title").press("Enter");
  await expect(page.locator("main li:visible > span")).toHaveText(["Plan dnia"]);
  await expect(page.locator("#search-status")).toHaveText("1 z 5");
});
