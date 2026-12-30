const { test, expect } = require("@playwright/test");

const key = "taskflow.board.v1";

test("a v0.5.0 board gets medium priorities without rewriting the original save on load", async ({ page }) => {
  const legacy = {
    todo: [{ title: "Starsze zadanie", lang: "pl" }],
    "in-progress": [],
    done: [{ title: "Old task", lang: "en" }]
  };
  await page.goto("/");
  await page.evaluate(([key, board]) => localStorage.setItem(key, JSON.stringify(board)), [key, legacy]);
  await page.reload();
  await expect(page.locator("#storage-warning")).toBeHidden();
  await expect(page.locator(".priority")).toHaveText(["Średni", "Średni"]);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(JSON.stringify(legacy));

  await page.locator("#todo-list .edit-task").click();
  await page.getByLabel("Priorytet", { exact: true }).selectOption({ label: "Niski" });
  await page.getByRole("button", { name: "Zapisz zmiany" }).click();
  await page.reload();
  await expect(page.locator(".priority")).toHaveText(["Niski", "Średni"]);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key)).toEqual({
    todo: [{ ...legacy.todo[0], priority: "low" }],
    "in-progress": [],
    done: [{ ...legacy.done[0], priority: "medium" }]
  });
});

test("priority survives a rename, move and reload, and search only checks titles", async ({ page }) => {
  await page.goto("/");
  const priority = page.getByLabel("Priorytet", { exact: true });
  const title = page.locator("#task-title");
  await page.locator("#open-task").click();
  await expect(priority).toHaveValue("medium");
  await priority.selectOption({ label: "Wysoki" });
  await title.fill("Raport");
  await title.press("Enter");
  await expect(page.locator("#todo-list .priority").first()).toHaveText("Wysoki");

  await page.locator("#todo-list .edit-task").first().click();
  await expect(priority).toHaveValue("high");
  await page.locator("#task-column").selectOption("done-list");
  await title.fill("Raport roczny");
  await title.press("Enter");
  await page.reload();
  const moved = page.locator("#done-list li").first();
  await expect(moved.locator("span")).toHaveText("Raport roczny");
  await expect(moved.locator(".priority")).toHaveText("Wysoki");
  await page.getByRole("searchbox").fill("wysoki");
  await expect(page.locator("main li:visible")).toHaveCount(0);
});

test("cancelling a priority edit leaves the card and the next form unchanged", async ({ page }) => {
  await page.goto("/");
  const priority = page.getByLabel("Priorytet", { exact: true });
  const first = page.locator("#todo-list li").first();
  await first.locator(".edit-task").click();
  await priority.selectOption("high");
  await page.keyboard.press("Escape");
  await expect(first.locator(".priority")).toHaveText("Średni");
  await page.locator("#open-task").click();
  await expect(priority).toHaveValue("medium");
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
});
