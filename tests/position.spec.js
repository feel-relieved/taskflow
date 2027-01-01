const { test, expect } = require("@playwright/test");

test("reorder with the keyboard, return focus and keep the position on a rename", async ({ page }) => {
  await page.goto("/");
  const titles = page.locator("#todo-list li span");
  const [first, second] = await titles.allTextContents();
  const edit = page.getByRole("button", { name: `Edytuj zadanie „${first}”` });
  const position = page.getByLabel("Pozycja");
  await edit.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(position).toBeFocused();
  await expect(position).toHaveValue("1");
  await position.press("ArrowDown");
  await expect(position).toHaveValue("2");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Zapisz zmiany" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(edit).toBeFocused();
  await expect(titles).toHaveText([second, first]);

  await page.reload();
  await edit.press("Enter");
  await expect(position).toHaveValue("2");
  await page.locator("#task-title").fill("Nowa nazwa");
  await page.locator("#task-priority").selectOption("high");
  await page.locator("#task-title").press("Enter");
  await expect(titles).toHaveText([second, "Nowa nazwa"]);
});

test("cancel a move, then place the selected duplicate between hidden tasks", async ({ page }) => {
  const key = "taskflow.board.v1";
  const task = { title: "Plan", lang: "pl", priority: "high" };
  const duplicate = { ...task, priority: "low" };
  const other = { title: "Report", lang: "en", priority: "medium" };
  const board = { todo: [duplicate, task], "in-progress": [], done: [other, duplicate] };
  await page.goto("/");
  await page.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [key, board]);
  await page.reload();
  await page.locator("#priority-filter").selectOption("high");
  const edit = page.locator("li:visible .edit-task");
  const column = page.getByLabel("Kolumna", { exact: true });
  const position = page.getByLabel("Pozycja");
  await edit.click();
  await expect(position).toHaveValue("2");
  await column.selectOption("done-list");
  await expect(position).toHaveValue("1");
  await expect(position.locator("option")).toHaveText(["1 z 3", "2 z 3", "3 z 3"]);
  await expect(position).toHaveAccessibleDescription("Numeracja obejmuje też zadania ukryte przez filtry.");
  await position.selectOption("2");
  await page.keyboard.press("Escape");
  await expect(edit).toBeFocused();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key)).toEqual(board);

  await edit.click();
  await expect(column).toHaveValue("todo-list");
  await column.selectOption("in-progress-list");
  await expect(position.locator("option")).toHaveText(["1 z 1"]);
  await expect(page.locator("#position-hint")).toBeHidden();
  await column.selectOption("done-list");
  await position.selectOption("2");
  await page.getByRole("button", { name: "Zapisz zmiany" }).click();
  await expect(page.locator("#done-list .edit-task:visible")).toBeFocused();
  await expect(page.locator("#search-status")).toHaveText("1 z 4");
  await page.reload();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key)).toEqual({
    todo: [duplicate], "in-progress": [], done: [other, task, duplicate]
  });
});

test.describe("touch controls", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  test("choose the last position in another column on a narrow board", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("#in-progress-list li");
    const title = await card.locator("span").textContent();
    await card.locator(".edit-task").tap();
    await page.getByLabel("Kolumna", { exact: true }).selectOption("done-list");
    await page.getByLabel("Pozycja").selectOption("3");
    const dialog = page.getByRole("dialog");
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.getByRole("button", { name: "Zapisz zmiany" }).tap();
    await page.reload();
    await expect(page.locator("#done-list li span").last()).toHaveText(title);
    await expect(card).toHaveCount(0);
  });
});
