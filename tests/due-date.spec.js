const { test, expect } = require("@playwright/test");

const key = "taskflow.board.v1";
test.use({ timezoneId: "America/Los_Angeles" });

test("create, edit and remove a date without shifting the day on reload", async ({ page }) => {
  await page.goto("/");
  const date = page.getByLabel("Termin (opcjonalnie)");
  const clear = page.getByRole("button", { name: "Wyczyść termin" });
  const save = page.getByRole("button", { name: "Zapisz zmiany" });
  const card = page.locator("li").filter({ hasText: "Przegląd" });
  const time = card.locator("time");

  await page.locator("#open-task").click();
  await page.locator("#task-title").fill("Przegląd");
  await date.fill("2028-02-29");
  await page.locator("#task-title").press("Enter");
  await expect(time).toBeVisible();
  await expect(time).toHaveText("29.02.2028");
  await page.reload();
  await expect(time).toHaveAttribute("datetime", "2028-02-29");
  await expect(time).toHaveText("29.02.2028");

  await card.locator(".edit-task").click();
  await expect(date).toHaveValue("2028-02-29");
  await date.fill("2028-03-01");
  await save.click();
  await card.dragTo(page.locator("section[aria-labelledby=done]"));
  await page.reload();
  await expect(page.locator("#done-list time:visible")).toHaveText("01.03.2028");

  await card.locator(".edit-task").click();
  await clear.click();
  await expect(date).toHaveValue("");
  await expect(date).toBeFocused();
  await page.getByRole("button", { name: "Anuluj" }).click();
  await expect(time).toHaveText("01.03.2028");
  await card.locator(".edit-task").click();
  await clear.click();
  await save.click();
  await page.reload();
  await expect(card).toBeVisible();
  await expect(card.locator(".due-date")).toBeHidden();
  await card.locator(".edit-task").click();
  await expect(date).toHaveValue("");
});

test("older tasks accept dates and new tasks do not inherit them", async ({ page }) => {
  const task = { title: "Plan", lang: "pl", priority: "low" };
  const board = { todo: [task], "in-progress": [], done: [] };
  await page.goto("/");
  await page.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [key, board]);
  await page.reload();
  await expect(page.locator("#storage-warning")).toBeHidden();
  await expect(page.locator(".due-date")).toBeHidden();
  await page.locator(".edit-task").click();
  const date = page.getByLabel("Termin (opcjonalnie)");
  await expect(date).toHaveValue("");
  await date.fill("2028-12-31");
  await page.getByRole("button", { name: "Zapisz zmiany" }).click();
  await page.locator("#open-task").click();
  await expect(date).toHaveValue("");
  await page.locator("#task-title").fill("Zakupy");
  await page.locator("#task-title").press("Enter");
  await page.reload();
  await expect(page.locator("li span")).toHaveText(["Zakupy", "Plan"]);
  await expect(page.locator("li").first().locator(".due-date")).toBeHidden();
  await expect(page.locator("li").last().locator("time")).toHaveText("31.12.2028");
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  expect(saved.todo[0]).not.toHaveProperty("dueDate");
  expect(saved.todo[1]).toEqual({ ...task, dueDate: "2028-12-31" });
});

test("an impossible saved date triggers recovery and protects the original board", async ({ page }) => {
  const task = { title: "Plan", lang: "pl", priority: "medium", dueDate: "2027-02-29" };
  const raw = JSON.stringify({ todo: [task], "in-progress": [], done: [] });
  await page.goto("/");
  await page.evaluate(([key, raw]) => localStorage.setItem(key, raw), [key, raw]);
  await page.reload();
  await expect(page.locator("#storage-warning")).toBeVisible();
  await page.locator("#open-task").click();
  await page.locator("#task-title").fill("Zakupy");
  await page.locator("#task-title").press("Enter");
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(raw);
});
