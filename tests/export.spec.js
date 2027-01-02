const { test, expect } = require("@playwright/test");
const { readFile } = require("node:fs/promises");

const key = "taskflow.board.v1";
test.use({ timezoneId: "Europe/Warsaw" });

test.beforeEach(async ({ page }) => {
  // The local filename should already use the next day after 23:00 UTC.
  await page.clock.setFixedTime(new Date("2028-02-29T23:15:00Z"));
});

async function downloadBackup(page, keyboard = false) {
  const button = page.getByRole("button", { name: "Eksportuj JSON" });
  if (keyboard) {
    await page.locator("#open-task").focus();
    await page.keyboard.press("Shift+Tab");
    await expect(button).toBeFocused();
  }
  const pending = page.waitForEvent("download");
  if (keyboard) await page.keyboard.press("Enter");
  else await button.click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("taskflow-2028-03-01.json");
  return JSON.parse(await readFile(await download.path(), "utf8"));
}

test("keyboard export includes filtered cards in order and leaves the board untouched", async ({ page }) => {
  const task = { title: 'Żółć "Łódź" 🌳', lang: "pl", priority: "high", dueDate: "2028-03-01" };
  const board = {
    todo: [task, { title: "Hidden", lang: "en", priority: "medium" }, task],
    "in-progress": [{ ...task, dueDate: "2028-02-29", priority: "low" }],
    done: [{ title: "Report", lang: "en", priority: "high", dueDate: "2027-12-31" }]
  };
  await page.goto("/");
  const original = JSON.stringify(board);
  await page.evaluate(([key, raw]) => localStorage.setItem(key, raw), [key, original]);
  await page.reload();
  const search = page.getByRole("searchbox");
  const priority = page.locator("#priority-filter");
  const due = page.locator("#due-filter");
  await search.fill("żółć");
  await priority.selectOption("high");
  await due.selectOption("today");
  await expect(page.locator("#search-status")).toHaveText("2 z 5");
  expect(await downloadBackup(page, true)).toEqual({ format: "taskflow", version: 1, board });
  await expect(page.locator("#export-board")).toBeFocused();
  await expect(search).toHaveValue("żółć");
  await expect(priority).toHaveValue("high");
  await expect(due).toHaveValue("today");
  await expect(page.locator("main li:visible > span")).toHaveText([task.title, task.title]);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
});

test("an empty board downloads with all three columns on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const board = { todo: [], "in-progress": [], done: [] };
  await page.evaluate(([key, board]) => localStorage.setItem(key, JSON.stringify(board)), [key, board]);
  await page.reload();
  await expect(page.locator("main li")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await downloadBackup(page)).toEqual({ format: "taskflow", version: 1, board });
  await expect(page.locator("main li")).toHaveCount(0);
});

test("a failed save still exports the latest changes and preserves the previous save", async ({ page }) => {
  await page.goto("/");
  const original = JSON.stringify({ todo: [], "in-progress": [], done: [] });
  await page.evaluate(([key, raw]) => localStorage.setItem(key, raw), [key, original]);
  await page.reload();
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {
      Storage.prototype.setItem = write;
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await page.locator("#open-task").click();
  await page.locator("#task-title").fill("Niezapisane");
  await page.locator("#task-title").press("Enter");
  await expect(page.locator("#storage-warning")).toBeVisible();
  expect((await downloadBackup(page)).board.todo).toEqual([
    { title: "Niezapisane", lang: "pl", priority: "medium" }
  ]);
  await expect(page.locator("#storage-warning")).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
});

test("export works when browser storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Blocked", "SecurityError"); }
    });
  });
  await page.goto("/");
  await page.locator("#open-task").click();
  await page.locator("#task-title").fill("Bez zapisu");
  await page.locator("#task-title").press("Enter");
  const { board } = await downloadBackup(page);
  expect(board.todo[0].title).toBe("Bez zapisu");
  expect(Object.values(board).flat()).toHaveLength(6);
  await expect(page.locator("#storage-warning")).toBeVisible();
});
