const { test, expect } = require("@playwright/test");

test.use({ timezoneId: "Europe/Warsaw" });

const key = "taskflow.board.v1";
const board = {
  todo: [
    { title: "Raport A", lang: "pl", priority: "high", dueDate: "2028-02-29" },
    { title: "Raport B", lang: "pl", priority: "high", dueDate: "2028-03-01" },
    { title: "Raport C", lang: "pl", priority: "low", dueDate: "2028-03-01" },
    { title: "Plan", lang: "pl", priority: "medium" }
  ],
  "in-progress": [
    { title: "Zakupy", lang: "pl", priority: "high", dueDate: "2028-03-01" },
    { title: "Wyjazd", lang: "pl", priority: "medium", dueDate: "2028-03-02" }
  ],
  done: [{ title: "Raport D", lang: "pl", priority: "high", dueDate: "2028-02-28" }]
};

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2028-03-01T23:58:00+01:00") });
  await page.clock.pauseAt(new Date("2028-03-01T23:59:55+01:00"));
  await page.goto("/");
  await page.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [key, board]);
  await page.reload();
});

test("combine all three filters by keyboard and clear them on a narrow board", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const due = page.getByRole("combobox", { name: "Filtruj według terminu" });
  const priority = page.locator("#priority-filter");
  const search = page.getByRole("searchbox");
  const visible = page.locator("main li:visible > span");
  const status = page.locator("#search-status");

  await expect(due).toHaveValue("");
  await expect(visible).toHaveCount(7);
  await due.press("ArrowDown");
  await expect(visible).toHaveText(["Raport B", "Raport C", "Zakupy"]);
  await expect(status).toHaveText("3 z 7");
  await priority.press("End");
  await search.fill("raport");
  await expect(visible).toHaveText(["Raport B"]);
  await due.press("ArrowDown");
  await expect(visible).toHaveText(["Raport A"]);
  await expect(status).toHaveText("1 z 7");
  await search.fill("plan");
  await expect(status).toHaveText("Brak wyników");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await search.press("Escape");
  await expect(visible).toHaveText(["Raport A"]);
  await search.fill("raport");
  await due.press("Tab");
  await expect(page.getByRole("button", { name: "Wyczyść filtry" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await expect(priority).toHaveValue("");
  await expect(due).toHaveValue("");
  await expect(visible).toHaveCount(7);
  await expect(status).toBeEmpty();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key)).toEqual(board);
});

test("editing a date and moving a match by dialog return focus to the filter", async ({ page }) => {
  const due = page.locator("#due-filter");
  const save = page.getByRole("button", { name: "Zapisz zmiany" });
  await due.selectOption("overdue");
  await page.locator("li:visible .edit-task").click();
  await page.locator("#task-due-date").fill("2028-03-01");
  await save.click();
  await expect(due).toBeFocused();
  await expect(page.locator("#search-status")).toHaveText("Brak wyników");
  await due.selectOption("today");
  await expect(page.locator("li:visible")).toHaveCount(4);
  await page.getByRole("button", { name: "Edytuj zadanie „Raport A”" }).click();
  await page.locator("#task-column").selectOption("done-list");
  await save.click();
  await expect(due).toBeFocused();
  await expect(page.locator("#search-status")).toHaveText("3 z 7");
  await expect(page.locator("#done-list li:visible")).toHaveCount(0);
});

test("dragging to Done hides the card and reload keeps every task in order", async ({ page }) => {
  const due = page.locator("#due-filter");
  await due.selectOption("overdue");
  await page.locator("li:visible").dragTo(page.locator("section[aria-labelledby=done]"));
  await expect(page.locator("#search-status")).toHaveText("Brak wyników");
  await expect(page.locator("li:visible")).toHaveCount(0);
  await page.reload();
  await expect(due).toHaveValue("");
  await expect(page.locator("li:visible > span")).toHaveText([
    "Raport B", "Raport C", "Plan", "Zakupy", "Wyjazd", "Raport D", "Raport A"
  ]);
});

test("local midnight refreshes visible matches and restores focus", async ({ page }) => {
  const due = page.locator("#due-filter");
  await due.selectOption("today");
  await page.locator("li:visible .edit-task").first().focus();
  await page.clock.fastForward(5000);
  await expect(page.locator("li:visible > span")).toHaveText(["Wyjazd"]);
  await expect(due).toBeFocused();
  await expect(page.locator("#search-status")).toHaveText("1 z 7");
  await due.selectOption("overdue");
  await expect(page.locator("li:visible > span")).toHaveText(["Raport A", "Raport B", "Raport C", "Zakupy"]);
});
