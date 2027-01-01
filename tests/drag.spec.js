const { test, expect } = require("@playwright/test");

const key = "taskflow.board.v1";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("drop between cards, then return a card to an empty column", async ({ page }) => {
  const active = page.locator("#in-progress-list li");
  const done = page.locator("#done-list li");
  const [first, last] = await done.locator("span").allTextContents();
  const title = await active.locator("span").textContent();

  await active.locator("span").dragTo(done.last(), { targetPosition: { x: 30, y: 8 } });
  await expect(done.locator("span")).toHaveText([first, title, last]);
  await expect(active).toHaveCount(0);
  await page.reload();
  await expect(done.locator("span")).toHaveText([first, title, last]);

  await done.nth(1).dragTo(page.locator("section[aria-labelledby=in-progress]"));
  await expect(active.locator("span")).toHaveText(title);
  await expect(done.locator("span")).toHaveText([first, last]);
  await expect(page.locator(".dragging, .drop-target")).toHaveCount(0);
  await active.locator(".edit-task").click();
  await expect(page.locator("#task-column")).toHaveValue("in-progress-list");
});

test("reorder in both directions and persist the order", async ({ page }) => {
  const tasks = page.locator("#todo-list li");
  const titles = tasks.locator("span");
  const [first, last] = await titles.allTextContents();
  await tasks.first().dragTo(tasks.last().locator(".priority"));
  await expect(titles).toHaveText([last, first]);
  await page.reload();
  await expect(titles).toHaveText([last, first]);
  await tasks.last().dragTo(tasks.first(), { targetPosition: { x: 30, y: 8 } });
  await expect(titles).toHaveText([first, last]);
});

test("move the selected duplicate through filters without losing hidden tasks", async ({ page }) => {
  const high = { title: "Plan", lang: "pl", priority: "high" };
  const duplicate = { ...high, priority: "low" };
  const other = { title: "Report", lang: "en", priority: "high" };
  const board = { todo: [duplicate, high], "in-progress": [], done: [other, duplicate] };
  await page.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [key, board]);
  await page.reload();
  await page.getByRole("searchbox").fill("plan");
  await page.locator("#priority-filter").selectOption("high");
  await page.locator("#todo-list li:visible").dragTo(page.locator("#done"));
  await expect(page.locator("#done-list li:visible > span")).toHaveText(["Plan"]);
  await expect(page.locator("#search-status")).toHaveText("1 z 4");
  await page.reload();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key)).toEqual({
    todo: [duplicate], "in-progress": [], done: [other, duplicate, high]
  });
});

test("Escape and dropping outside the board cancel a drag without saving", async ({ page }) => {
  const initial = await page.locator("main li span").allTextContents();
  for (const cancel of ["Escape", "outside"]) {
    await page.locator("#in-progress-list li span").hover();
    await page.mouse.down();
    await page.locator("#done").hover();
    await page.locator("#done").hover();
    await expect(page.locator(".drop-target")).toHaveAttribute("aria-labelledby", "done");
    if (cancel === "Escape") await page.keyboard.press("Escape");
    else await page.locator("h1").hover();
    await page.mouse.up();
    await expect(page.locator(".dragging, .drop-target")).toHaveCount(0);
    await expect(page.locator("main li span")).toHaveText(initial);
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
  }
});

test("ignore external drops and keep hidden neighbors in place on a no-op drop", async ({ page }) => {
  const item = page.locator("#todo-list li").first();
  const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
  await page.locator("#done").dispatchEvent("dragover", { dataTransfer });
  await page.locator("#done").dispatchEvent("drop", { dataTransfer });
  await dataTransfer.dispose();
  await expect(page.locator(".drop-target")).toHaveCount(0);

  const titles = await page.locator("#todo-list li span").allTextContents();
  await page.getByRole("searchbox").fill(titles[0]);
  await item.dragTo(page.locator("#todo"));
  await page.locator("#clear-search").click();
  await expect(page.locator("#todo-list li span")).toHaveText(titles);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
});
