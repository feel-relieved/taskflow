const { test, expect } = require("@playwright/test");

test.use({ timezoneId: "Europe/Warsaw" });

async function addTask(page, title, date) {
  await page.locator("#open-task").click();
  await page.locator("#task-title").fill(title);
  await page.locator("#task-due-date").fill(date);
  await page.locator("#task-title").press("Enter");
  return page.locator("li").filter({ hasText: title });
}

test("dates follow local midnight without rewriting the saved board", async ({ page }) => {
  await page.clock.install({ time: new Date("2028-02-29T23:58:00+01:00") });
  await page.clock.pauseAt(new Date("2028-02-29T23:59:55+01:00"));
  await page.goto("/");
  const yesterday = await addTask(page, "Raport", "2028-02-28");
  const today = await addTask(page, "Zakupy", "2028-02-29");
  const tomorrow = await addTask(page, "Spotkanie", "2028-03-01");
  const readBoard = () => page.evaluate(() => localStorage.getItem("taskflow.board.v1"));
  const saved = await readBoard();
  await expect(yesterday.locator(".due-status")).toHaveText("Po terminie");
  await expect(today.locator(".due-status")).toHaveText("Dzisiaj");
  await expect(tomorrow.locator(".due-status")).toBeHidden();
  await expect(page.locator(".due-status:visible")).toHaveCount(2);

  // Midnight in Warsaw is still 23:00 UTC on the previous day.
  await page.clock.fastForward(5000);
  await expect(today.locator(".due-status")).toHaveText("Po terminie");
  await expect(tomorrow.locator(".due-status")).toHaveText("Dzisiaj");
  expect(await readBoard()).toBe(saved);
  await page.reload();
  await expect(tomorrow.locator(".due-status")).toHaveText("Dzisiaj");
  await expect(today.locator("time")).toHaveText("29.02.2028");
});

test("dragging and editing update the label without losing the date", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2028-03-01T12:00:00+01:00"));
  await page.goto("/");
  const card = await addTask(page, "Zakupy", "2028-02-29");
  const label = card.locator(".due-status");
  const edit = card.locator(".edit-task");
  const save = page.getByRole("button", { name: "Zapisz zmiany" });

  await card.dragTo(page.locator("section[aria-labelledby=done]"));
  await expect(label).toBeHidden();
  await expect(card.locator("time")).toHaveText("29.02.2028");
  await page.reload();
  await expect(label).toBeHidden();
  await card.dragTo(page.locator("section[aria-labelledby=in-progress]"));
  await expect(label).toHaveText("Po terminie");
  await edit.click();
  await page.locator("#task-due-date").fill("2028-03-01");
  await save.click();
  await expect(label).toHaveText("Dzisiaj");

  for (const column of ["done-list", "todo-list"]) {
    await edit.click();
    await page.locator("#task-column").selectOption(column);
    await save.click();
    await expect(label).toBeVisible({ visible: column !== "done-list" });
  }
  await edit.click();
  await page.locator("#clear-due-date").click();
  await save.click();
  await expect(label).toBeHidden();
  await expect(card.locator("time")).toBeHidden();
});

test("returning to a sleeping tab recalculates the date on a narrow board", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.clock.setFixedTime(new Date("2028-03-25T18:00:00+01:00"));
  await page.goto("/");
  const card = await addTask(page, "Przegląd", "2028-03-25");
  const label = card.locator(".due-status");
  await expect(label).toHaveText("Dzisiaj");
  await page.clock.setFixedTime(new Date("2028-03-27T09:00:00+02:00"));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(label).toHaveText("Po terminie");
  for (const width of [320, 801]) {
    await page.setViewportSize({ width, height: 700 });
    await expect(label).toBeInViewport({ ratio: 1 });
    await expect(card.locator("time")).toBeInViewport({ ratio: 1 });
    expect(await card.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  }
});
